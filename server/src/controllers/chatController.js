const Category = require("../models/Category");
const { buildSystemInstruction } = require("../utils/aiPrompt");

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_MESSAGES = 10;
const MAX_LENGTH = 1000;

// A simple limit: 20 messages per user every 10 minutes, to protect the free quota
const recentCalls = new Map();
const CALL_LIMIT = 20;
const WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(userId) {
  const now = Date.now();
  const calls = (recentCalls.get(userId) || []).filter((time) => now - time < WINDOW_MS);

  if (calls.length >= CALL_LIMIT) {
    recentCalls.set(userId, calls);
    return true;
  }

  calls.push(now);
  recentCalls.set(userId, calls);
  return false;
}

// Checks the chat history sent by the browser and turns it into Gemini's format.
// Returns { contents } or { error }.
function buildContents(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { error: "Please type a message" };
  }

  const contents = [];

  for (const message of messages.slice(-MAX_MESSAGES)) {
    if (!message || typeof message.text !== "string") {
      return { error: "Invalid message" };
    }
    if (message.role !== "user" && message.role !== "assistant") {
      return { error: "Invalid message" };
    }

    const text = message.text.trim();

    if (!text) {
      return { error: "Please type a message" };
    }
    if (text.length > MAX_LENGTH) {
      return { error: `Messages can be at most ${MAX_LENGTH} characters long` };
    }

    // Gemini calls the assistant "model"
    contents.push({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text }],
    });
  }

  // The conversation must start and end with the customer's message
  while (contents.length > 0 && contents[0].role !== "user") {
    contents.shift();
  }
  if (contents.length === 0 || contents[contents.length - 1].role !== "user") {
    return { error: "Invalid conversation" };
  }

  return { contents };
}

async function sendMessage(req, res) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ message: "The assistant is not set up yet" });
    }

    const userId = String(req.user.id || req.user.sub);

    if (isRateLimited(userId)) {
      return res.status(429).json({
        message: "You are sending messages very quickly. Please wait a few minutes.",
      });
    }

    const { contents, error } = buildContents(req.body.messages);
    if (error) {
      return res.status(400).json({ message: error });
    }

    // The AI gets the real, current categories and prices
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    const systemInstruction = buildSystemInstruction(categories);

    const model = process.env.GEMINI_MODEL || "gemini-helium";

    const response = await fetch(`${GEMINI_URL}/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
      }),
      // Do not wait forever if Gemini is slow
      signal: AbortSignal.timeout(25000),
    });

    const data = await response.json();

    if (!response.ok) {
      // The details go to the server terminal, the customer gets a simple message
      console.log("Gemini error:", response.status, data.error?.message);

      if (response.status === 429) {
        return res.status(429).json({
          message: "The assistant is very busy right now. Please try again in a minute.",
        });
      }

      return res.status(502).json({
        message: "The assistant could not answer right now. Please try again later.",
      });
    }

    // Join the text parts of the first answer
    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text)
      .filter(Boolean)
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({
        message: "I could not answer that. Please try asking in a different way.",
      });
    }

    res.json({ reply });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return res.status(504).json({ message: "The assistant took too long to answer. Please try again." });
    }

    console.log("Chat error:", error.message);
    res.status(500).json({ message: "Something went wrong with the assistant" });
  }
}

module.exports = { sendMessage };