import { GoogleGenAI } from "@google/genai";
import { POST_CATEGORIES } from "../constants/categories.js";

const TAGGING_MODEL = "gemini-3.5-flash-lite";
const TAGGING_TIMEOUT_MS = 8000;
const MAX_TAGS = 8;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    tags: {
      type: "array",
      items: { type: "string" },
      description: "5 to 8 concise lowercase searchable keywords describing the photo.",
    },
    category: {
      type: "string",
      enum: POST_CATEGORIES,
      description: "Best single matching category for this photo.",
    },
  },
  required: ["tags", "category"],
};

const PROMPT = [
  "Analyze this photograph for a minimalist photography archive.",
  "Return concise lowercase searchable tags (subjects, mood, lighting, color palette, style — 1 to 2 words each, no hashtags).",
  `Pick the single best category from: ${POST_CATEGORIES.join(", ")}.`,
].join(" ");

function sanitizeTags(rawTags) {
  if (!Array.isArray(rawTags)) return [];

  const cleaned = rawTags
    .map((tag) =>
      String(tag || "")
        .trim()
        .toLowerCase()
        .replace(/^#+/, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter((tag) => tag.length >= 2 && tag.length <= 24);

  return [...new Set(cleaned)].slice(0, MAX_TAGS);
}

/**
 * Generates searchable tags and a suggested category from an uploaded image buffer.
 * Always resolves safely so uploads never fail if GEMINI_API_KEY is missing, slow, or rate-limited.
 */
export async function generateImageMetadata(buffer, mimeType = "image/jpeg") {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !buffer) {
    return { tags: [], category: null };
  }

  let timeoutId;
  try {
    const ai = new GoogleGenAI({ apiKey });
    const base64Image = buffer.toString("base64");

    const aiPromise = ai.interactions.create({
      model: TAGGING_MODEL,
      store: false,
      input: [
        { type: "text", text: PROMPT },
        {
          type: "image",
          data: base64Image,
          mime_type: mimeType,
        },
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RESPONSE_SCHEMA,
      },
    });

    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error("AI tagging timeout")), TAGGING_TIMEOUT_MS);
    });

    const interaction = await Promise.race([aiPromise, timeoutPromise]);
    const rawText = interaction?.output_text;
    if (!rawText) return { tags: [], category: null };

    const parsed = JSON.parse(rawText);
    const tags = sanitizeTags(parsed?.tags);
    const suggestedCategory =
      typeof parsed?.category === "string" &&
      POST_CATEGORIES.includes(parsed.category.trim().toLowerCase())
        ? parsed.category.trim().toLowerCase()
        : null;

    return { tags, category: suggestedCategory };
  } catch (error) {
    console.error("AI Auto-Tagging Error:", error.message || error);
    return { tags: [], category: null };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
