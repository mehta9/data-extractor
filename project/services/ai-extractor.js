require("dotenv").config();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { z } = require("zod");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Reuse model (singleton pattern)
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash-lite",
  generationConfig: {
    temperature: 0,
    responseMimeType: "application/json"
  }
});

// Strict schema validation
const personSchema = z.object({
  name: z.string().nullable(),
  age: z.number().nullable()
}).strict();

/**
 * Public function used by routes
 */
async function extractPersonData(text) {
  if (!text || typeof text !== "string") {
    throw new Error("INVALID_INPUT");
  }

  const basePrompt = buildPrompt(text);

  try {
    return await runExtraction(basePrompt);
  } catch (err) {

    // Retry once with stronger correction instruction
    const retryPrompt = buildRetryPrompt(text);

    try {
      return await runExtraction(retryPrompt);
    } catch (retryErr) {
      throw new Error("AI_EXTRACTION_FAILED");
    }
  }
}

/**
 * Core extraction logic
 */
async function runExtraction(prompt) {
  const result = await model.generateContent(prompt);
  const responseText = result.response.text();

  const parsed = JSON.parse(responseText);
  const validated = personSchema.parse(parsed);

  return validated;
}

/**
 * Base prompt
 */
function buildPrompt(text) {
  return `
You are a data extraction engine.

Extract:
- name (string)
- age (number)

Rules:
- Return STRICT JSON only.
- No explanation.
- If missing, return null.
- Output must be valid JSON.

Input:
${text}
`;
}

/**
 * Retry prompt
 */
function buildRetryPrompt(text) {
  return `
Your previous response did not match the required JSON schema.

Return STRICT JSON only.

Schema:
{
  "name": string | null,
  "age": number | null
}

No explanation. No markdown. No extra text.

Input:
${text}
`;
}

module.exports = {
  extractPersonData
};