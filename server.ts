import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up generous file limit for transferring bases/blobs/images if needed
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy initializer for Google GenAI client to prevent startup failure if key is missing
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required to access AI services.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Suggest trick details from a rough idea or prompt
app.post("/api/gemini/suggest-trick", async (req, res) => {
  try {
    const { idea } = req.body;
    if (!idea) {
      res.status(400).json({ error: "No idea or prompt provided" });
      return;
    }

    const ai = getGenAI();
    
    const prompt = `Analyze the following magic trick idea: "${idea}" and construct a highly polished, fully structured card trick write-up for a magician's database. 
Provide a creative card trick title, identify the original creator/inventor if it is a classic trick, select the most accurate category, difficulty level, and write elegant markdown descriptions for the effect (what the audience sees) and the method (the secrets/sleights/misdirection used).
Also, list any gaffs/gimmicks needed, and provide helpful performance notes (like pacing, angles, or history).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A creative, mysterious, or classic title for the magic trick.",
            },
            creator: {
              type: Type.STRING,
              description: "The original inventor or creator of the trick (e.g. 'Dai Vernon', 'Ed Marlo', 'Alex Elmsley', 'Paul Harris', 'Traditional'). If you can't determine, provide 'Unknown' or 'Original'.",
            },
            category: {
              type: Type.STRING,
              description: "The trick category. MUST be one of: 'Sleight of Hand', 'Self-Working', 'Mentalism', 'Setup / Stack', 'Gaff / Gimmick', 'Impromptu'.",
            },
            difficulty: {
              type: Type.STRING,
              description: "The difficulty of the trick. MUST be one of: 'Beginner', 'Intermediate', 'Advanced', 'Master'.",
            },
            effect: {
              type: Type.STRING,
              description: "What the spectator sees. Write in clear, engaging, detailed prose/markdown.",
            },
            method: {
              type: Type.STRING,
              description: "The secret explanation. Include sleights, mechanics, psychology of misdirection, etc. Write in detailed markdown.",
            },
            additionalNotes: {
              type: Type.STRING,
              description: "Performance notes, tips, warnings, historical context, or presentational ideas.",
            },
            gaffs: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of gaffs, gimmicks, or secondary items required (e.g., Double Backer, Blank Face, Sharpie, none).",
            },
          },
          required: ["title", "creator", "category", "difficulty", "effect", "method", "additionalNotes", "gaffs"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response from Gemini API");
    }

    res.json(JSON.parse(jsonText.trim()));
  } catch (error: any) {
    console.error("Error in suggest-trick:", error);
    res.status(500).json({ error: error.message || "Failed to process magic trick idea" });
  }
});

// Chat with Magic Sleight Coach
app.post("/api/gemini/coach-chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    const ai = getGenAI();

    // Prepare message structures
    // Let's create an elegant chat session using GoogleGenAI.chats.create
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: `You are an expert Magic Sleight & Card Trick Coach, a master of card handling, misdirection, and magic theory (in the vein of Roberto Giobbi, Dai Vernon, and Jean Hugard).
Your goal is to help magicians improve their card tricks, teach standard card terminology and sleights (like the Double Lift, Elmsley Count, Classic Pass, Pinky Count, Second Deal, Cull, Faro Shuffle, etc.), and suggest alternatives or enhancements to card routines.
Keep your tone encouraging, deeply knowledgeable, secretive (focused on practice, ethics, and craftsmanship), and concise.
Write all mechanical explanations using clear list-based guides if necessary.`,
      },
      history: history || [],
    });

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in coach-chat:", error);
    res.status(500).json({ error: error.message || "Failed to chat with Sleight Coach" });
  }
});

// ----------------------------------------------------
// VITE OR STATIC FILE SERVING
// ----------------------------------------------------
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Middlewares mounted (development mode).");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static files mounted (production mode).");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Card Trick Tracker backend running on http://0.0.0.0:${PORT}`);
  });
}

initializeServer().catch((e) => {
  console.error("Server start failure:", e);
});
