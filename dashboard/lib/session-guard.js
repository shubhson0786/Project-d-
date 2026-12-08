const mongoose = require("mongoose");
const { requireUser, cookie } = require("./auth");
const { connectDatabase } = require("./database");

// True when the token was issued for the user's current session version. A password
// reset bumps the version, which ends every session issued before it.
async function sessionIsCurrent(claims) {
  await connectDatabase();
  const user = await mongoose.connection.collection("users").findOne(
    { _id: new mongoose.Types.ObjectId(claims.sub) },
    { projection: { sessionVersion: 1 } },
  );
  return Boolean(user) && (user.sessionVersion || 0) === (claims.sv || 0);
}

// requireUser plus a database check that the session has not been revoked.
async function requireActiveUser(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  try {
    if (await sessionIsCurrent(user)) return user;
  } catch (error) {
    console.error("Session check failed", error.message);
    res.status(503).json({ error: "Could not verify your session. Please try again." });
    return null;
  }
  res.setHeader("Set-Cookie", cookie("", 0));
  res.status(401).json({ error: "Your session has ended. Please log in again." });
  return null;
}

module.exports = { requireActiveUser, sessionIsCurrent };
