const express = require("express");
const router = express.Router();
const { db } = require("../firebase");
const { runRuleEngine } = require("../engine/ruleEngine");

// POST /api/inventory
router.post("/", async (req, res) => {
  try {
    const { item, value, quantity, last_sold_date } = req.body;

    if (!item || item.trim() === "") {
      return res.status(400).json({ error: "Item name is required." });
    }
    if (!value || isNaN(value) || Number(value) <= 0) {
      return res.status(400).json({ error: "Value must be a positive number." });
    }
    if (!quantity || isNaN(quantity) || Number(quantity) < 0) {
      return res.status(400).json({ error: "Quantity must be non-negative." });
    }
    if (!last_sold_date) {
      return res.status(400).json({ error: "Last sold date is required." });
    }

    const doc = {
      item: item.trim(),
      value: Number(value),
      quantity: Number(quantity),
      last_sold_date, // YYYY-MM-DD string
      timestamp: new Date().toISOString(),
    };

    await db.collection("inventory").add(doc);

    // Trigger rule engine to catch idle inventory
    const insights = await runRuleEngine();

    res.status(201).json({ message: "Inventory item recorded.", insights });
  } catch (err) {
    console.error("POST /inventory error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/inventory
router.get("/", async (req, res) => {
  try {
    const snap = await db
      .collection("inventory")
      .orderBy("timestamp", "desc")
      .get();

    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json(data);
  } catch (err) {
    console.error("GET /inventory error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
