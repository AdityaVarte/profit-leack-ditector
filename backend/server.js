require("dotenv").config();
const express = require("express");
const cors = require("cors");

const transactionsRouter = require("./routes/transactions");
const inventoryRouter = require("./routes/inventory");
const insightsRouter = require("./routes/insights");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/transactions", transactionsRouter);
app.use("/api/inventory", inventoryRouter);
app.use("/api/insights", insightsRouter);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`✅  Profit Leak Detector backend running on http://localhost:${PORT}`);
});
