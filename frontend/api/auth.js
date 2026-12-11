const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mongoose = require("mongoose");

let connectionPromise;
const connectDatabase = () => {
  if (!process.env.MONGO_URL) throw new Error("MONGO_URL is not configured");
  // Already connected, e.g. by the dashboard APIs when both share one mongoose in Express.
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  if (!connectionPromise) connectionPromise = mongoose.connect(process.env.MONGO_URL).catch(error => { connectionPromise = undefined; throw error; });
  return connectionPromise;
};

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  resetCodeHash: { type: String, default: null },
  resetCodeExpires: { type: Date, default: null },
  resetAttempts: { type: Number, default: 0 },
  // Bumped on password reset so every earlier session token stops working.
  sessionVersion: { type: Number, default: 0 },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

const { sign } = require("../lib/auth");
const sendAuthenticated = (res, status, user) => {
  res.setHeader("Cache-Control", "no-store");
  const profile = { sub: String(user._id), name: user.name, email: user.email, sv: user.sessionVersion || 0 };
  return res.status(status).json({ user: { name: user.name, email: user.email }, handoff: sign(profile, "handoff", 60000) });
};

const hashResetCode = (email, code) => crypto.createHmac("sha256", process.env.SESSION_SECRET).update(`${email}:${code}`).digest("hex");
const sameHash = (a, b) => typeof a === "string" && typeof b === "string" && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const MAX_RESET_ATTEMPTS = 5;
const RESET_WINDOW_MS = 10 * 60 * 1000;
const RESET_UNAVAILABLE = "Password reset by email is not available on this site yet. Please contact support to recover your account.";
const RESET_REQUESTED = "If an account exists for this email, a reset code has been sent. It expires in 10 minutes.";
// Compared against when no user matches, so a missing account takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync("stashflow-timing-equaliser", 12);
// The code is never returned in production. With no email delivery configured, local
// development can opt in to seeing it on screen by setting SHOW_DEMO_RESET_CODE=true.
const showDemoResetCode = () => process.env.SHOW_DEMO_RESET_CODE === "true" && process.env.NODE_ENV !== "production";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const action = String(req.body?.action || "").toUpperCase();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const name = String(req.body?.name || "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (["REGISTER", "LOGIN"].includes(action) && (password.length < 8 || Buffer.byteLength(password, "utf8") > 72)) {
    return res.status(400).json({ error: "Enter a valid email and a password of at least 8 characters." });
  }

  try {
    await connectDatabase();
    // No email provider is wired up yet. Without a way to deliver codes, never store one and
    // never accept one: a stored but undelivered code could only be guessed by an attacker.
    // This is a site-wide fact (it does not depend on the account), so emails cannot be enumerated.
    if (action === "REQUEST_RESET" && !showDemoResetCode()) return res.json({ message: RESET_UNAVAILABLE, delivery: "none" });
    if (action === "RESET_PASSWORD" && !showDemoResetCode()) return res.status(503).json({ error: RESET_UNAVAILABLE });

    if (action === "REQUEST_RESET") {
      const resetCode = crypto.randomInt(100000, 1000000).toString();
      const now = new Date();
      // Attempts are counted per 10-minute window, not per code: requesting a new code
      // inside an active window keeps the attempt count and expiry, so repeated requests
      // cannot reset the 5-guess limit.
      const windowActive = { $gt: ["$resetCodeExpires", now] };
      const result = await User.collection.updateOne({ email }, [{ $set: {
        resetCodeHash: hashResetCode(email, resetCode),
        resetAttempts: { $cond: [windowActive, "$resetAttempts", 0] },
        resetCodeExpires: { $cond: [windowActive, "$resetCodeExpires", new Date(now.getTime() + RESET_WINDOW_MS)] },
      } }]);
      // Same response whether or not the account exists.
      return res.json({ message: RESET_REQUESTED, delivery: "screen", ...(result.matchedCount ? { resetCode } : {}) });
    }

    if (action === "RESET_PASSWORD") {
      const resetCode = String(req.body?.resetCode || "").trim();
      const newPassword = String(req.body?.newPassword || "");
      if (!/^\d{6}$/.test(resetCode) || newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) return res.status(400).json({ error: "Enter the 6-digit code and a password of 8 to 72 characters." });
      // Count the attempt atomically before checking, so parallel guesses cannot exceed the limit.
      const user = await User.findOneAndUpdate(
        { email, resetCodeHash: { $ne: null }, resetCodeExpires: { $gt: new Date() }, resetAttempts: { $lt: MAX_RESET_ATTEMPTS } },
        { $inc: { resetAttempts: 1 } },
        { new: true },
      );
      if (!user || !sameHash(user.resetCodeHash, hashResetCode(email, resetCode))) {
        // Keep the expiry so the window (and its attempt count) stays locked until it ends.
        if (user && user.resetAttempts >= MAX_RESET_ATTEMPTS) await User.updateOne({ _id: user._id }, { resetCodeHash: null });
        return res.status(400).json({ error: "This reset code is incorrect or has expired. After 5 wrong attempts, wait 10 minutes and request a new code." });
      }
      await User.updateOne({ _id: user._id }, { passwordHash: await bcrypt.hash(newPassword, 12), resetCodeHash: null, resetCodeExpires: null, resetAttempts: 0, $inc: { sessionVersion: 1 } });
      return res.json({ message: "Password updated. You have been signed out everywhere; log in with your new password." });
    }

    if (action === "REGISTER") {
      if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Enter your full name." });
      const exists = await User.exists({ email });
      if (exists) return res.status(409).json({ error: "An account already exists. Please log in." });
      const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
      return sendAuthenticated(res, 201, user);
    }

    if (action === "LOGIN") {
      const user = await User.findOne({ email });
      const matches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
      if (!user || !matches) {
        return res.status(401).json({ error: "Incorrect email or password." });
      }
      return sendAuthenticated(res, 200, user);
    }

    return res.status(400).json({ error: "Choose login or registration." });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ error: "An account already exists. Please log in." });
    console.error("Authentication error", error);
    return res.status(500).json({ error: "Authentication is temporarily unavailable." });
  }
};
