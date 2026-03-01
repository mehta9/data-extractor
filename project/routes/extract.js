const express = require("express");
const { extractPersonData } = require("../services/ai-extractor");

const router = express.Router();

router.post("/extract", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const result = await extractPersonData(text);
    return res.json(result);

  } catch (error) {

    if (error.message === "RATE_LIMIT") {
      return res.status(429).json({ error: "Rate limit exceeded" });
    }

    return res.status(500).json({ error: "Extraction failed" });
  }
});

module.exports = router;