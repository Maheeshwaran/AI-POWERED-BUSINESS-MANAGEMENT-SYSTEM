import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialize Gemini client to prevent crashing on boot if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please add it via Secrets Panel in Google AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // 1. AI Strategic Chat Consultant
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const client = getGeminiClient();

      // System instruction sets the persona and operational boundaries
      const systemInstruction = 
        `You are a top-tier Principal Enterprise Strategist, Business Development Director, and Startup Advisor. ` +
        `Your expertise covers corporate finance, growth hacking, supply chain planning, fundraising strategy, and SWOT mechanics. ` +
        `Provide realistic, concrete, data-backed suggestions without generic business platitudes. ` +
        `Structure your answers cleanly in highly readable format with bullet points or clear sections. Keep formatting clean.`;

      // Build chat inputs from history
      // Note: we can use multiple contents or format as a structured prompt
      // For chats, we can construct the dialogue directly in the request
      let formattedPrompt = `${systemInstruction}\n\n`;
      if (history && Array.isArray(history)) {
        history.forEach((msg: any) => {
          const sender = msg.role === "user" ? "Client" : "Consultant";
          formattedPrompt += `${sender}: ${msg.content}\n`;
        });
      }
      formattedPrompt += `Client: ${message}\nConsultant:`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedPrompt,
      });

      const reply = response.text || "I was unable to formulate a strategy. Please refine your inputs.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Gemini Chat Error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during intelligence modeling." });
    }
  });

  // 2. AI Document & Pitch Deck Builder
  app.post("/api/gemini/generate-doc", async (req, res) => {
    try {
      const { companyName, industry, stage, docType, customDetails } = req.body;

      if (!companyName || !industry || !docType) {
        return res.status(400).json({ error: "Company name, industry, and document type are required inputs." });
      }

      const client = getGeminiClient();

      const prompt = `Write a comprehensive, professional draft for a "${docType}" for the following company:
- Company Name: ${companyName}
- Industry: ${industry}
- Stage of Business: ${stage}
- Extra Context/Details: ${customDetails || "None provided"}

The output must be a highly detailed executive document. Focus on concrete strategies, target market positioning, potential operational risks, and funding or monetization tactics. Format the document beautifully using standard Markdown headers, lists, and tables where applicable to make it look highly professional. Include draft placeholder fields [like this] where the client can input specific numbers.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ document: response.text || "Draft compilation failed. Check parameters and try again." });
    } catch (error: any) {
      console.error("Doc Gen Error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during document construction." });
    }
  });

  // 3. AI Financial Projection Auditor
  app.post("/api/gemini/analyze-financials", async (req, res) => {
    try {
      const { initialCash, monthlyRevenue, monthlyExpenses, growthRate, runwayMonths, projections } = req.body;

      const client = getGeminiClient();

      const prompt = `Perform an AI financial audit and strategy review based on these parameters and forecast projections:
- Initial Cash Reserve: $${initialCash}
- Baseline Monthly Revenue: $${monthlyRevenue}
- Baseline Monthly Expenses: $${monthlyExpenses}
- Compounded Monthly Revenue Growth Rate: ${growthRate}%
- Timeline Selected: ${runwayMonths} months

Here are the projected monthly steps (cash and revenue):
${JSON.stringify(projections, null, 2)}

Provide a strict, professional financial advisory review. Address:
1. **Cash Flow and Runway Health**: Evaluate the risk of default or bankruptcy based on the current burn rate and cumulative reserves. Identify the exact month of maximum danger.
2. **Growth Viability**: Assess if a ${growthRate}% monthly compounded rate is realistic for a typical business in this sector and suggest key acquisition channels to de-risk this path.
3. **Strategic Expense Optimizations**: Specify typical cost savings (e.g., tech stack consolidation, remote staffing adjustments, leverage ratios) to extend the runway.
4. **Fundraising Guidelines**: Recommend if current indicators warrant raises (Seed, Venture Debt, or bootstrapping) and the suggested raise target.

Format the output using clear, elegant Markdown layout.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ analysis: response.text || "Analysis complete but no advisory document generated." });
    } catch (error: any) {
      console.error("Financial audit error:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during financial analysis." });
    }
  });

  // Vite Integration & Static Asset Management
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
    console.log(`AI Business Hub backend actively running on port ${PORT}`);
  });
}

startServer();
