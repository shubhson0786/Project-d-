const crypto = require("crypto");
const { sign, verify, cookie, readSession } = require("../lib/auth");
const { requireActiveUser, sessionIsCurrent, revokeSession } = require("../lib/session-guard");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "POST") {
    const user = verify(req.body?.handoff, "handoff");
    if (!user) return res.status(401).json({ error: "Login link expired. Please log in again." });
    let current;
    try {
      current = await sessionIsCurrent(user);
    } catch (error) {
      console.error("Session check failed", error.message);
      return res.status(503).json({ error: "Could not verify your session. Please try again." });
    }
    if (!current) return res.status(401).json({ error: "Login link expired. Please log in again." });
    // sid identifies this login so logout can end it on the server, not only in this browser.
    res.setHeader("Set-Cookie", cookie(sign({ sub: user.sub, sid: crypto.randomUUID(), name: current.name ?? user.name, email: current.email ?? user.email, sv: user.sv || 0 }, "session", 604800000)));
    return res.json({ user: { id: user.sub, name: current.name ?? user.name, email: current.email ?? user.email } });
  }
  if (req.method === "DELETE") {
    // Logout always clears the cookie, even when the session already expired or was revoked.
    try { await revokeSession(readSession(req)); }
    catch (error) {
      console.error("Session revocation failed", error.message);
      return res.status(503).json({ error: "Could not sign out. Please retry." });
    }
    res.setHeader("Set-Cookie", cookie("", 0));
    return res.json({ ok: true });
  }
  const user = await requireActiveUser(req, res);
  if (!user) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  return res.json({ user: { id: user.sub, name: user.name, email: user.email } });
};
