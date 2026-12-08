const { requireActiveUser } = require("../lib/session-guard");
const Razorpay = require("razorpay");
const { connectDatabase } = require("../lib/database");
const { PaymentOrder } = require("../lib/funds");
const { paise } = require("../lib/accounts");

module.exports = async function handler(req, res) {
  const user = await requireActiveUser(req, res);
  if (!user) return;
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (process.env.PAYMENT_MODE !== "razorpay_test" || !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")) return res.status(503).json({ error: "Razorpay test payments are not enabled. Use paper deposits." });
  let amountPaise;
  try { amountPaise = paise(req.body?.amount); }
  catch (error) { return res.status(error.status || 400).json({ error: error.message }); }
  const amount = amountPaise / 100;
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return res.status(503).json({ error: "Razorpay test keys are not configured." });
  }

  try {
    await connectDatabase();
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `fund_${Date.now()}`,
      notes: { purpose: "Add funds" },
    });
    await PaymentOrder.create({ userId: user.sub, razorpayOrderId: order.id, amount, currency: order.currency });
    return res.status(201).json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error("Razorpay order error", error);
    return res.status(500).json({ error: "Could not start the Razorpay payment." });
  }
};
