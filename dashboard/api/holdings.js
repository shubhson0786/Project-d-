const { requireActiveUser } = require("../lib/session-guard");
const { connectDatabase } = require("../lib/database");
const { portfolio } = require("../lib/portfolio");
const { settleDueOrders } = require("../lib/trading");
module.exports = async (req, res) => {
  const user = await requireActiveUser(req, res); if (!user) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try { await connectDatabase(); await settleDueOrders(user.sub); return res.json(await portfolio(user.sub)); }
  catch (error) { console.error(error.message); return res.status(500).json({ error: "Could not load portfolio." }); }
};
