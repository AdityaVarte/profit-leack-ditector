const { db } = require("../firebase");

async function getCategoryBreakdown() {
  const snap = await db
    .collection("transactions")
    .where("type", "==", "expense")
    .get();

  if (snap.empty) return [];

  const totals = {};
  let grandTotal = 0;

  snap.forEach((doc) => {
    const { category, amount } = doc.data();
    const cat = category || "Uncategorised";
    totals[cat] = (totals[cat] || 0) + amount;
    grandTotal += amount;
  });

  if (grandTotal === 0) return [];

  const breakdown = Object.entries(totals)
    .map(([category, total]) => ({
      category,
      total: parseFloat(total.toFixed(2)),
      percentage: parseFloat(((total / grandTotal) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.total - a.total);

  return breakdown;
}

module.exports = { getCategoryBreakdown };
