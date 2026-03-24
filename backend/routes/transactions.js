const express = require("express");
const router = express.Router();
const { db } = require("../firebase");
const { runRuleEngine } = require("../engine/ruleEngine");

// POST /api/transactions
router.post("/", async (req, res) => {
  try {
    const { type, amount, category } = req.body;

    // Validation
    if (!type || !["revenue", "expense"].includes(type)) {
      return res.status(400).json({ error: "Invalid type. Must be 'revenue' or 'expense'." });
    }
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ error: "Amount must be a positive number." });
    }
    if (!category || category.trim() === "") {
      return res.status(400).json({ error: "Category is required." });
    }

    const doc = {
      type,
      amount: Number(amount),
      category: category.trim(),
      timestamp: new Date().toISOString(),
    };

    await db.collection("transactions").add(doc);

    // Trigger rule engine after every transaction
    const insights = await runRuleEngine();

    res.status(201).json({ message: "Transaction recorded.", insights });
  } catch (err) {
    console.error("POST /transactions error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/transactions
router.get("/", async (req, res) => {
  try {
    const snap = await db
      .collection("transactions")
      .orderBy("timestamp", "desc")
      .limit(50)
      .get();

    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json(data);
  } catch (err) {
    console.error("GET /transactions error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
