const express = require("express");
const router = express.Router();
const { db } = require("../firebase");
const { getCategoryBreakdown } = require("../engine/categoryAnalysis");

// GET /api/insights
router.get("/", async (req, res) => {
  try {
    const snap = await db
      .collection("insights")
      .orderBy("timestamp", "desc")
      .limit(20)
      .get();

    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json(data);
  } catch (err) {
    console.error("GET /insights error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/insights/categories — category breakdown
router.get("/categories", async (req, res) => {
  try {
    const breakdown = await getCategoryBreakdown();
    res.json(breakdown);
  } catch (err) {
    console.error("GET /insights/categories error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
