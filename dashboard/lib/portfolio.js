const { Holding, Order } = require("./trading-models");
const { quotes } = require("./market");
async function portfolio(userId) {
  const [holdings, openSells] = await Promise.all([
    Holding.find({ userId }).lean(),
    Order.find({ userId, mode: "SELL", status: { $in: ["OPEN", "PARTIALLY_FILLED"] } }).lean(),
  ]);
  // Shares already listed for sale are still owned but cannot be listed again.
  const listed = new Map();
  for (const order of openSells || []) listed.set(order.name, (listed.get(order.name) || 0) + order.qty - (order.filledQty || 0));
  const prices = new Map(quotes().map(item => [item.name, item]));
  return holdings.filter(item => item.qty > 0).map(item => {
    const cost = item.costBasisPaise ?? Math.round((item.avg || 0) * item.qty * 100);
    const market = prices.get(item.name);
    const price = market?.price ?? cost / item.qty / 100;
    return { ...item, avg: cost / item.qty / 100, price, costBasis: cost / 100, currentValue: Math.round(price * 100) * item.qty / 100, net: cost ? `${((price * item.qty * 100 / cost - 1) * 100).toFixed(2)}%` : "0.00%", day: market?.percent || "0.00%", product: "DELIVERY", listedQty: Math.min(item.qty, listed.get(item.name) || 0), availableQty: Math.max(0, item.qty - (listed.get(item.name) || 0)), quoteSource: market ? "SIMULATED" : "UNAVAILABLE" };
  });
}
module.exports = { portfolio };
