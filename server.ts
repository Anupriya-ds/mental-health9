import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint 1: Emotional Intelligence Journal Analyzer
app.post("/api/analyze-journal", async (req, res) => {
  try {
    const { text, category, audioTone, inputMethod } = req.body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ error: "Journal entry text is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
You are the Emotional Intelligence Engine for "Sanctuary", a calm, supportive mental health journaling app for college students and working professionals.
Analyze the user's journal input with deep empathy, psychological nuance, and warm emotional intelligence.

Do NOT give medical advice or clinical diagnoses. Act as a warm, non-judgmental confidant who truly understands the pressures of academics, career, relationships, and modern life.

Identify:
1. Primary Emotion: e.g. "Academic Burnout", "Imposter Syndrome", "Generalized Anxiety", "Overthinking", "Relational Loneliness", "Boundary Exhaustion", "Quiet Joy", "Creative Flow", "Performance Anxiety".
2. Mood Score: An integer from 1 to 100 where 1 is severe distress/exhaustion, 50 is neutral/reflective, and 100 is profound peace/joy.
3. Intensity: "Mild", "Moderate", or "High".
4. Emotional Drivers: 2 to 4 concise tags explaining underlying causes (e.g., ["Exam Deadlines", "Social Comparison", "Sleep Deprivation"]).
5. Summary: A gentle, 1-sentence validation summarizing what the user is holding.
6. Empathy Response: A warm, comforting 3-4 sentence response validating their feelings, offering perspective, and reassuring them.
7. Grounding Prompt: A simple, actionable mindful exercise (title, description, and type: "breathing", "sensory54321", "affirmation", or "reflection").
8. Reflection Questions: Exactly 2 gentle, self-compassionate reflection questions.
`;

    const promptText = `
User Journal Input (${inputMethod || 'text'}):
"${text}"
${category ? `Selected Category: ${category}` : ''}
${audioTone ? `Acoustic/Voice Tone Notes: ${audioTone}` : ''}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            primaryEmotion: { type: Type.STRING },
            moodScore: { type: Type.INTEGER },
            intensity: { type: Type.STRING },
            emotionalDrivers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            summary: { type: Type.STRING },
            empathyResponse: { type: Type.STRING },
            groundingPrompt: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING },
              },
              required: ["title", "description", "type"],
            },
            reflectionQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "primaryEmotion",
            "moodScore",
            "intensity",
            "emotionalDrivers",
            "summary",
            "empathyResponse",
            "groundingPrompt",
            "reflectionQuestions",
          ],
        },
      },
    });

    const jsonText = response.text || "{}";
    const analysis = JSON.parse(jsonText);

    return res.json({ success: true, analysis });
  } catch (error: any) {
    console.error("Error in /api/analyze-journal:", error);
    return res.status(500).json({
      error: "Failed to analyze entry",
      details: error?.message || "Unknown error",
    });
  }
});

// API Endpoint 2: Sanctuary Confidant Chat
app.post("/api/confidant-chat", async (req, res) => {
  try {
    const { messages, currentMessage, contextEmotion } = req.body;

    if (!currentMessage || typeof currentMessage !== "string") {
      return res.status(400).json({ error: "Current message is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
You are Sanctuary Confidant, an empathetic, emotionally intelligent, and deeply comforting AI chat companion designed for college students and working professionals.
Your tone is warm, soothing, natural, and non-judgmental—like a trusted friend sitting quietly beside the user with a warm cup of tea.

Core Principles:
1. Validate feelings first: Acknowledge the user's emotional reality before offering thoughts.
2. No clinical jargon or medical claims: Never diagnose or act like a medical doctor.
3. Keep responses conversational and concise (2-4 gentle sentences). Use clean typography and comfortable pacing.
4. If the user feels overwhelmed or anxious, offer a soft grounding invitation (e.g. "Shall we take a quick breathing pause together?").
5. Foster self-compassion, reminding students and workers that they are worthy regardless of productivity or external pressure.
${contextEmotion ? `Current Emotional Context: User recently logged feelings of "${contextEmotion}".` : ''}
`;

    // Construct contents array for Gemini chat history
    const contentsPayload: any[] = [];

    if (Array.isArray(messages) && messages.length > 0) {
      messages.forEach((msg) => {
        contentsPayload.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      });
    }

    contentsPayload.push({
      role: 'user',
      parts: [{ text: currentMessage }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: contentsPayload,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I am here with you. Take a soft breath. Would you like to tell me more about how you're feeling?";

    return res.json({ success: true, reply: replyText });
  } catch (error: any) {
    console.error("Error in /api/confidant-chat:", error);
    return res.status(500).json({
      error: "Failed to process chat message",
      details: error?.message || "Unknown error",
    });
  }
});

// API Endpoint 3: Thought Reframing Engine
app.post("/api/reframe-thought", async (req, res) => {
  try {
    const { thought } = req.body;

    if (!thought || typeof thought !== "string") {
      return res.status(400).json({ error: "Thought text is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
You are a gentle Thought Reframing guide for the Sanctuary app.
Transform a user's heavy, self-critical, or anxious thought into a compassionate, realistic, and balanced alternative reframe.
Do NOT invalidate or dismiss their original feeling. Instead, soften the rigid cognitive distortion (e.g., catastrophizing, all-or-nothing thinking, imposter syndrome) with gentle self-compassion.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Heavy Thought to Reframe: "${thought}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalThought: { type: Type.STRING },
            cognitivePattern: { type: Type.STRING, description: "e.g. Catastrophizing, All-or-Nothing, Imposter Thinking" },
            reframedThought: { type: Type.STRING, description: "Gentle, realistic, balanced reframe" },
            perspectiveShift: { type: Type.STRING, description: "1-sentence perspective shift" },
            gentleAffirmation: { type: Type.STRING, description: "Short supportive affirmation" },
          },
          required: [
            "originalThought",
            "cognitivePattern",
            "reframedThought",
            "perspectiveShift",
            "gentleAffirmation",
          ],
        },
      },
    });

    const jsonText = response.text || "{}";
    const reframe = JSON.parse(jsonText);

    return res.json({ success: true, reframe });
  } catch (error: any) {
    console.error("Error in /api/reframe-thought:", error);
    return res.status(500).json({
      error: "Failed to reframe thought",
      details: error?.message || "Unknown error",
    });
  }
});

// Start Express + Vite Server
async function startServer() {
  // Vite middleware for dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sanctuary server running on http://localhost:${PORT}`);
  });
}

startServer();
