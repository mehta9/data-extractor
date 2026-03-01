// app.js
const express = require("express");
const extractRoute = require("./project/routes/extract");

const app = express();

// Global middleware
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/api", extractRoute);

module.exports = app;