const mongoose = require("mongoose");
const { requireUser, cookie } = require("./auth");
const { connectDatabase } = require("./database");

// Logged-out session IDs, kept until the token would have expired anyway.
let revocationIndex;
function revokedSessions() {
  const collection = mongoose.connection.collection("revoked_sessions");
  if (!revocationIndex) revocationIndex = collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(error => { revocationIndex = undefined; throw error; });
  return collection;
}

// Ends one session (this device) until its token expires. Tokens issued before session IDs
// existed carry no sid; they cannot be revoked individually and simply expire.
async function revokeSession(claims) {
  if (!claims?.sid) return;
  await connectDatabase();
  const collection = revokedSessions();
  await revocationIndex;
  await collection.updateOne({ _id: claims.sid }, { $setOnInsert: { userId: claims.sub, expiresAt: new Date(claims.exp) } }, { upsert: true });
}

// The user's current name and email when the token was issued for the user's current session
// version and has not been logged out; otherwise null. A password reset bumps the version,
// which ends every session issued before it.
async function sessionIsCurrent(claims) {
  await connectDatabase();
  const [user, revoked] = await Promise.all([
    mongoose.connection.collection("users").findOne(
      { _id: new mongoose.Types.ObjectId(claims.sub) },
      { projection: { sessionVersion: 1, name: 1, email: 1 } },
    ),
    claims.sid ? revokedSessions().findOne({ _id: claims.sid }, { projection: { _id: 1 } }) : null,
  ]);
  if (!user || revoked || (user.sessionVersion || 0) !== (claims.sv || 0)) return null;
  return { name: user.name, email: user.email };
}

// requireUser plus a database check that the session has not been revoked. The returned
// name and email come from the database, so profile edits show up without a new login.
async function requireActiveUser(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  let current;
  try {
    current = await sessionIsCurrent(user);
  } catch (error) {
    console.error("Session check failed", error.message);
    res.status(503).json({ error: "Could not verify your session. Please try again." });
    return null;
  }
  if (current) return { ...user, name: current.name ?? user.name, email: current.email ?? user.email };
  res.setHeader("Set-Cookie", cookie("", 0));
  res.status(401).json({ error: "Your session has ended. Please log in again." });
  return null;
}

module.exports = { requireActiveUser, sessionIsCurrent, revokeSession };
