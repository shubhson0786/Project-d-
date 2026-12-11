const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ["ADD", "WITHDRAW", "BUY", "SELL"], required: true },
  amount: { type: Number, min: 1, required: true },
  method: { type: String, enum: ["RAZORPAY", "BANK", "PAPER", "DEMO_QR", "TRADE"] },
  symbol: String,
  qty: Number,
  requestId: String,
  paymentId: String,
  orderId: String,
  createdAt: { type: Date, default: Date.now },
});

const fundAccountSchema = new mongoose.Schema({
  accountKey: { type: String, unique: true, required: true },
  balance: { type: Number, min: 0, default: 0 },
  balancePaise: { type: Number, min: 0, validate: Number.isSafeInteger },
  realizedProfitPaise: { type: Number, default: 0 },
  usedMargin: { type: Number, min: 0, default: 0 },
  transactions: { type: [transactionSchema], default: [] },
}, { timestamps: true });

const paymentOrderSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  razorpayOrderId: { type: String, unique: true, required: true },
  amount: { type: Number, min: 1, required: true },
  currency: { type: String, default: "INR" },
  status: { type: String, enum: ["CREATED", "PAID"], default: "CREATED" },
  paymentId: { type: String, sparse: true, unique: true },
}, { timestamps: true });

// Full, append-only history. The account document keeps only the most recent entries for
// display, so it cannot grow toward MongoDB's 16 MB document limit.
const fundTransactionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  type: { type: String, enum: ["ADD", "WITHDRAW", "BUY", "SELL"], required: true },
  amountPaise: { type: Number, min: 1, required: true, validate: Number.isSafeInteger },
  method: { type: String, enum: ["RAZORPAY", "BANK", "PAPER", "DEMO_QR", "TRADE"] },
  symbol: String,
  qty: Number,
  requestId: String,
  paymentId: String,
  orderId: String,
}, { timestamps: true, collection: "fund_transactions" });
fundTransactionSchema.index({ userId: 1, createdAt: -1 });
const RECENT_TRANSACTIONS = 100;

const FundAccount = mongoose.models.FundAccount || mongoose.model("FundAccount", fundAccountSchema);
const FundTransaction = mongoose.models.FundTransaction || mongoose.model("FundTransaction", fundTransactionSchema);

// $push spec that adds an entry to the account's recent list and trims it.
const pushRecent = entry => ({ transactions: { $each: [{ ...entry, createdAt: entry.createdAt || new Date() }], $slice: -RECENT_TRANSACTIONS } });
// Records the entry in the full history; pass the same session as the balance update.
const appendLedger = (userId, entry, session) => FundTransaction.create([{ userId, ...entry, amountPaise: Math.round(entry.amount * 100) }], { session });
const PaymentOrder = mongoose.models.PaymentOrder || mongoose.model("PaymentOrder", paymentOrderSchema);

// Demo QR adds virtual funds with no payment. Only offered in razorpay_test mode when explicitly enabled.
const demoQrEnabled = () => process.env.ALLOW_DEMO_QR_DEPOSITS === "true";

const responseAccount = (account) => ({
  balance: (account.balancePaise == null ? Math.round(account.balance * 100) : account.balancePaise) / 100,
  realizedProfit: (account.realizedProfitPaise || 0) / 100,
  paymentMode: process.env.PAYMENT_MODE === "razorpay_test" ? "razorpay_test" : "paper",
  demoQrEnabled: demoQrEnabled(),
  usedMargin: account.usedMargin,
  transactions: account.transactions.slice(-20).reverse(),
});

module.exports = { FundAccount, FundTransaction, PaymentOrder, responseAccount, demoQrEnabled, pushRecent, appendLedger };
