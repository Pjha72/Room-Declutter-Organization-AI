import express, { Request, Response } from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment variables.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON with large payloads (for high-res room photos)
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ limit: "25mb", extended: true }));

  // API Health Check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API: Analyze Room Photo
  app.post("/api/analyze-room", async (req: Request, res: Response) => {
    try {
      const {
        image,
        roomType = "other",
        focusGoal = "deep_declutter",
        organizingStyle = "practical_methodical",
        customNotes = "",
        model = "gemini-3.1-pro-preview",
      } = req.body;

      if (!image) {
        return res.status(400).json({ error: "No room image provided" });
      }

      const ai = getGeminiClient();

      // Parse image MIME type and base64
      let mimeType = "image/jpeg";
      let base64Data = image;

      if (image.startsWith("data:")) {
        const match = image.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          mimeType = match[1];
          base64Data = match[2];
        }
      }

      const promptText = `
You are a World-Class Professional Home Organizer and Decluttering Specialist (trained in KonMari method, 5S workplace efficiency, minimalist spatial design, and ergonomics).

Analyze this room photo thoroughly and provide a structured, actionable, and compassionate decluttering and organization plan.

Room Context:
- Specified Room Type: ${roomType}
- Desired Focus / Goal: ${focusGoal}
- Organizing Philosophy / Style: ${organizingStyle}
- User Notes / Constraints: ${customNotes || "None provided"}

TASK:
1. Assess the room's current state: Clutter score (0-100 where 100 is pristine order, 0 is extreme chaos), Clutter rating, Flow score (0-100), and estimated time to organize.
2. Identify specific Clutter Hotspots / Zones in the photo. For each zone, provide approximate normalized bounding box coordinates [ymin, xmin, ymax, xmax] on a scale of 0 to 1000 representing its location in the image.
3. Formulate a phased, step-by-step decluttering roadmap with realistic estimated times and practical pro-tips.
4. Create an item triage matrix (Keep, Donate, Discard, Relocate) identifying concrete objects visible in the image.
5. Provide specific smart storage & container recommendations with estimated budget and DIY alternatives.
6. Provide spatial flow, aesthetic styling, and daily habit tips to keep it clutter-free permanently.

Output strictly valid JSON conforming to the following structure:
{
  "roomName": "Descriptive title of the space (e.g. 'Compact Home Office & Desk Area')",
  "clutterScore": 42,
  "clutterRating": "Moderate", // "Minimal" | "Moderate" | "High" | "Extreme"
  "summary": "Detailed, encouraging summary of what is seen in the space, key clutter culprits, and potential after transformation.",
  "flowScore": 55,
  "estimatedMinutesToOrganize": 45,
  "detectedZones": [
    {
      "id": "zone-1",
      "name": "Desk Surface Clutter",
      "severity": "Critical", // "Critical" | "Moderate" | "Minor"
      "box2d": [200, 300, 700, 800], // [ymin, xmin, ymax, xmax] in 0-1000 scale
      "itemsIdentified": ["loose papers", "coffee mug", "tangled cables", "empty boxes"],
      "quickFix": "Gather all paper into one single tray and relocate the mug.",
      "solution": "Establish active vs archive zones; install a cable spine under the desktop."
    }
  ],
  "stepByStepPlan": [
    {
      "id": "step-1",
      "phase": "Phase 1: Clear & Category Sort",
      "title": "Clear the Primary Surface",
      "description": "Remove all non-essential items from the main surface and group similar items together in laundry baskets or bins.",
      "estimatedMinutes": 10,
      "category": "Clear", // "Clear" | "Sort" | "Purge" | "Contain" | "Style"
      "tip": "Do not decide on individual papers yet—focus purely on grouping like with like."
    }
  ],
  "triageMatrix": {
    "keep": [
      { "item": "Laptop & Monitor", "destination": "Centered on ergonomic riser", "tip": "Wipe down with microfiber cloth" }
    ],
    "donate": [
      { "item": "Duplicate stationary / books", "conditionRule": "Unused for 6+ months", "suggestedCharity": "Local library or school" }
    ],
    "discard": [
      { "item": "Old receipts, expired pens", "disposalMethod": "Recycle paper, trash dried pens", "reason": "No longer functional" }
    ],
    "relocate": [
      { "item": "Dishware / cups", "targetRoom": "Kitchen", "reason": "Belongs in kitchen sink/dishwasher" }
    ]
  },
  "storageRecommendations": [
    {
      "id": "storage-1",
      "productType": "Under-desk cable management tray",
      "purpose": "Hides power strips and dangling wires",
      "estimatedCost": "$15 - $25",
      "priority": "High", // "High" | "Medium" | "Low"
      "diyAlternative": "Use binder clips or zip ties attached to desk leg",
      "placement": "Underside rear of desk"
    }
  ],
  "aestheticAndHabitTips": [
    "Follow the 'One Touch Rule': don't put it down, put it away.",
    "Perform a 3-minute evening 'Closing Shift' reset so tomorrow starts fresh.",
    "Introduce vertical storage to keep horizontal surfaces at least 60% clear."
  ]
}
`;

      const chosenModel = model || "gemini-3.1-pro-preview";

      let responseText = "";
      try {
        const result = await ai.models.generateContent({
          model: chosenModel,
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: promptText,
                },
              ],
            },
          ],
          config: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        });
        responseText = result.text || "{}";
      } catch (err: any) {
        console.warn(`Primary model ${chosenModel} call failed, trying fallback model gemini-3.5-flash:`, err?.message);
        // Fallback model
        const fallbackResult = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: promptText,
                },
              ],
            },
          ],
          config: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        });
        responseText = fallbackResult.text || "{}";
      }

      // Clean response text if wrapped in markdown codeblocks
      let cleanJson = responseText.trim();
      if (cleanJson.startsWith("```json")) {
        cleanJson = cleanJson.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```/, "").replace(/```$/, "").trim();
      }

      const parsedData = JSON.parse(cleanJson);
      return res.json(parsedData);
    } catch (error: any) {
      console.error("Error analyzing room photo:", error);
      return res.status(500).json({
        error: error.message || "Failed to analyze room image. Please verify your GEMINI_API_KEY.",
      });
    }
  });

  // API: Multi-turn Chat with Decluttering Coach
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const {
        messages,
        roomContext,
        persona = "marie_kondo",
        model = "gemini-3.5-flash",
      } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const ai = getGeminiClient();

      let personaInstruction = "";
      if (persona === "marie_kondo") {
        personaInstruction = `You are a gentle, mindful organizing coach inspired by the KonMari philosophy. You believe in sparking joy, treating spaces with gratitude, thanking items before letting them go, and organizing by category rather than location. You speak warmly, supportively, and calmly.`;
      } else if (persona === "ruthless_minimalist") {
        personaInstruction = `You are a direct, pragmatic Minimalist Decluttering Coach. You challenge excessive attachments to material objects, encourage 80/20 living, the '20/20 rule' (if you can replace it in 20 min for under $20, let it go), and removing visual noise. You are sharp, motivating, and action-oriented.`;
      } else if (persona === "practical_organizer") {
        personaInstruction = `You are an expert Professional Organizer focusing on sustainable systems, zoning, containment, clear labeling, and ergonomic workflows. You give practical step-by-step measurements, product recommendations (bins, tension rods, drawer dividers), and 5S methodology.`;
      } else {
        personaInstruction = `You are an Interior Stylist & Decluttering Coach. You balance functional organization with aesthetic beauty, Feng Shui, color harmony, negative space, lighting, and cozy ambient living.`;
      }

      const systemInstruction = `
${personaInstruction}

You are helping a homeowner declutter and organize their room.
Current Room Context:
${roomContext ? JSON.stringify(roomContext, null, 2) : "No room photo uploaded yet."}

Guidelines:
- Give concise, ultra-practical, structured advice with bullet points where helpful.
- Suggest concrete micro-actions the user can do in 5-15 minutes.
- If asked about specific items or clutter zones, refer to the room context if available.
- Always provide 2-3 short, relevant follow-up action prompts the user might want to ask next in a JSON footer or list.
`;

      // Convert messages to Gemini format
      const formattedContents = messages.map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      const chosenModel = model || "gemini-3.5-flash";

      const result = await ai.models.generateContent({
        model: chosenModel,
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = result.text || "I'm here to help you organize your space! What area shall we focus on?";

      return res.json({
        content: replyText,
      });
    } catch (error: any) {
      console.error("Error in chat endpoint:", error);
      return res.status(500).json({
        error: error.message || "Chat failed. Please verify your GEMINI_API_KEY.",
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
