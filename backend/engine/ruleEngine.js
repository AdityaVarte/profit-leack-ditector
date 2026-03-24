const { db } = require("../firebase");

// ─── Helpers ─────────────────────────────────────────────────────────────────

function calcPriorityScore(impact, urgency) {
  return parseFloat((impact * urgency).toFixed(2));
}

function calcConfidence(dataPoints, trendStable) {
  // More data points + stable trend = higher confidence
  const dataPart = Math.min(dataPoints / 10, 0.7); // max 0.7 from data count
  const trendPart = trendStable ? 0.3 : 0.1;
  return parseFloat((dataPart + trendPart).toFixed(2));
}

// ─── Duplicate Prevention ─────────────────────────────────────────────────────

async function isDuplicate(message) {
  const snap = await db
    .collection("insights")
    .orderBy("timestamp", "desc")
    .limit(1)
    .get();
  if (snap.empty) return false;
  const last = snap.docs[0].data();
  return last.message === message;
}

// ─── Save Insight ─────────────────────────────────────────────────────────────

async function saveInsight(insight) {
  if (await isDuplicate(insight.message)) return null;
  const ref = await db.collection("insights").add({
    ...insight,
    timestamp: new Date().toISOString(),
  });
  return ref.id;
}

// ─── Rule 1: High Expense ─────────────────────────────────────────────────────

async function ruleHighExpense(recentTx) {
  const revenues = recentTx
    .filter((t) => t.type === "revenue")
    .reduce((s, t) => s + t.amount, 0);
  const expenses = recentTx
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  if (revenues === 0) return null;
  const threshold = 0.7 * revenues;
  if (expenses <= threshold) return null;

  const loss = parseFloat((expenses - threshold).toFixed(2));
  const impact = Math.min(loss / revenues, 1); // normalised
  const urgency = 0.9; // high urgency
  const confidence = calcConfidence(recentTx.length, true);

  return {
    message: "High expense detected: expenses exceed 70% of revenue",
    cause: `Expenses (₹${expenses.toFixed(0)}) are dangerously high vs revenue (₹${revenues.toFixed(0)})`,
    action: "Audit and cut non-essential expenses immediately",
    loss_amount: loss,
    priority_score: calcPriorityScore(impact, urgency),
    confidence,
    priority_label: "HIGH",
  };
}

// ─── Rule 2: Revenue Drop ─────────────────────────────────────────────────────

async function ruleRevenueDrop(recentTx) {
  const revenues = recentTx
    .filter((t) => t.type === "revenue")
    .map((t) => t.amount);

  if (revenues.length < 3) return null;

  const half = Math.floor(revenues.length / 2);
  const olderAvg =
    revenues.slice(0, half).reduce((s, v) => s + v, 0) / half;
  const newerAvg =
    revenues.slice(half).reduce((s, v) => s + v, 0) /
    (revenues.length - half);

  if (newerAvg >= olderAvg) return null;

  const loss = parseFloat((olderAvg - newerAvg).toFixed(2));
  const drop = (olderAvg - newerAvg) / olderAvg;
  const impact = Math.min(drop, 1);
  const urgency = 0.7;
  const confidence = calcConfidence(revenues.length, false);

  return {
    message: "Revenue drop detected: recent revenue below previous average",
    cause: `Revenue fell from avg ₹${olderAvg.toFixed(0)} → ₹${newerAvg.toFixed(0)}`,
    action: "Review sales channels, promotions, and customer retention tactics",
    loss_amount: loss,
    priority_score: calcPriorityScore(impact, urgency),
    confidence,
    priority_label: drop > 0.3 ? "HIGH" : "MEDIUM",
  };
}

// ─── Rule 3: Idle Inventory ───────────────────────────────────────────────────

async function ruleIdleInventory() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoff = thirtyDaysAgo.toISOString().split("T")[0]; // YYYY-MM-DD

  const snap = await db
    .collection("inventory")
    .where("last_sold_date", "<=", cutoff)
    .get();

  if (snap.empty) return null;

  let totalLoss = 0;
  const items = [];
  snap.forEach((doc) => {
    const d = doc.data();
    const itemLoss = (d.value || 0) * (d.quantity || 0);
    totalLoss += itemLoss;
    items.push(d.item || "Unknown item");
  });

  if (totalLoss === 0) return null;

  const impact = Math.min(totalLoss / 50000, 1);
  const urgency = 0.6;
  const confidence = calcConfidence(snap.size, true);

  return {
    message: `Idle inventory detected: ${snap.size} item(s) unsold for 30+ days`,
    cause: `Items not sold: ${items.slice(0, 3).join(", ")}`,
    action: "Run promotions, discount, or liquidate slow-moving stock",
    loss_amount: parseFloat(totalLoss.toFixed(2)),
    priority_score: calcPriorityScore(impact, urgency),
    confidence,
    priority_label: totalLoss > 10000 ? "HIGH" : "MEDIUM",
  };
}

// ─── Main Runner ──────────────────────────────────────────────────────────────

async function runRuleEngine() {
  // Fetch last 5 transactions
  const snap = await db
    .collection("transactions")
    .orderBy("timestamp", "desc")
    .limit(5)
    .get();

  const recentTx = snap.docs.map((d) => d.data());
  const results = [];

  const [highExpense, revenueDrop, idleInventory] = await Promise.all([
    ruleHighExpense(recentTx),
    ruleRevenueDrop(recentTx),
    ruleIdleInventory(),
  ]);

  for (const insight of [highExpense, revenueDrop, idleInventory]) {
    if (!insight) continue;
    const savedId = await saveInsight(insight);
    results.push({ ...insight, saved: savedId !== null, id: savedId });
  }

  // Sort by priority_score descending, return top 3
  results.sort((a, b) => b.priority_score - a.priority_score);
  return results.slice(0, 3);
}

module.exports = { runRuleEngine };
