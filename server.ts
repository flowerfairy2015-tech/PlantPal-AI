import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const PORT = 3000;

let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in the Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();

  // Allow larger payloads for camera/image upload base64 strings
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // API endpoint for analyzing plant images
  app.post("/api/analyze-plant", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "No image data was provided. Please take a photo or select an image file." });
      }

      // Prepare image data for Gemini API
      let mimeType = "image/jpeg";
      let base64Data = image;

      if (image.startsWith("data:")) {
        const matches = image.match(/^data:([^;]+);base64,(.*)$/);
        if (matches && matches.length === 3) {
          mimeType = matches[1];
          base64Data = matches[2];
        }
      }

      const ai = getGeminiClient();

      const imagePart = {
        inlineData: {
          mimeType,
          data: base64Data,
        }
      };

      const textPart = {
        text: "Identify this plant from the image. Provide its common and scientific name, confidence level (percentage), watering needs, sunlight requirements, 3 to 5 clear care instructions, and one interesting fact."
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [imagePart, textPart],
        config: {
          systemInstruction: "You are PlantPal AI, an expert botanist and horticulturist. Your role is to accurately identify plants from images and provide clear, practical, and highly helpful care guides. Always return a perfectly structured JSON response matching the requested schema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              plantName: {
                type: Type.STRING,
                description: "The common name of the plant, followed by its scientific name in parentheses, e.g. Monstera Deliciosa (Monstera deliciosa)"
              },
              confidence: {
                type: Type.STRING,
                description: "Your confidence level in this identification as a percentage, e.g. 95%"
              },
              wateringNeeds: {
                type: Type.STRING,
                description: "A short, actionable instruction regarding the plant's watering schedule and indicators, e.g. Water when the top 2 inches of soil are dry (about once a week)."
              },
              sunlightRequirements: {
                type: Type.STRING,
                description: "Detailed but concise sunlight preference, e.g. Bright, indirect sunlight. Avoid direct midday sun to prevent leaf scorching."
              },
              careInstructions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of 3 to 5 clear, bulleted, practical care guidelines or tips specifically for this plant."
              },
              interestingFact: {
                type: Type.STRING,
                description: "One engaging, short, fascinating botanical, historical, or cultural fact about this plant."
              }
            },
            required: ["plantName", "confidence", "wateringNeeds", "sunlightRequirements", "careInstructions", "interestingFact"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Received an empty response from the Gemini AI analysis engine.");
      }

      const parsedResult = JSON.parse(responseText.trim());
      return res.json(parsedResult);

    } catch (error: any) {
      console.error("Plant analysis failed:", error);
      const errorMessage = error.message || "An unexpected error occurred during plant identification.";
      return res.status(500).json({ error: errorMessage });
    }
  });

  // Serve static assets or set up Vite Dev Server Middleware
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
    console.log(`Server starting on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server startup error:", err);
});
