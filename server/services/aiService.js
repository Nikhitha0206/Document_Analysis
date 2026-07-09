const buildAnalysisPrompt = (pdfText) => {
  return `
You are an expert document analysis assistant.

Analyze the following PDF text and return ONLY valid JSON.
Do not include markdown.
Do not include explanation outside JSON.
Do not wrap the JSON inside triple backticks.

Generate:
1. Document analysis
2. Summary
3. Key topics
4. Important points
5. FAQs
6. Mermaid diagrams

The Mermaid code should be valid, simple, and renderable.

Return JSON only using this structure:

{
  "analysis": {
    "title": "",
    "documentType": "",
    "shortSummary": "",
    "detailedSummary": "",
    "keyTopics": [],
    "importantPoints": [],
    "targetAudience": "",
    "purpose": "",
    "importantDates": [],
    "entities": [],
    "risks": [],
    "actionItems": [],
    "conclusion": ""
  },
  "faqs": [
    {
      "question": "",
      "answer": "",
      "category": "",
      "difficulty": ""
    }
  ],
  "mermaidDiagrams": [
    {
      "diagramTitle": "",
      "diagramType": "Flowchart",
      "mermaidCode": "",
      "shortExplanation": ""
    },
    {
      "diagramTitle": "",
      "diagramType": "Process Diagram",
      "mermaidCode": "",
      "shortExplanation": ""
    },
    {
      "diagramTitle": "",
      "diagramType": "Mindmap",
      "mermaidCode": "",
      "shortExplanation": ""
    }
  ]
}

Rules:
- Generate 10 to 15 FAQs.
- Difficulty must be Basic, Medium, or Advanced.
- Mermaid diagram 1 should be flowchart TD.
- Mermaid diagram 2 should be flowchart LR.
- Mermaid diagram 3 should be mindmap.
- Keep Mermaid node text short.
- Do not use unsupported Mermaid syntax.

PDF Text:
${pdfText}
`;
};

const cleanJsonResponse = (text) => {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
};

const analyzeWithAI = async (pdfText) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing in .env file.");
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const limitedText = pdfText.slice(0, 15000);
    const prompt = buildAnalysisPrompt(limitedText);

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    });

    const rawText =
      typeof response.text === "function" ? response.text() : response.text;

    const cleanedText = cleanJsonResponse(rawText);

    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("AI analysis error:", error);
    throw new Error(
      error.message || "Something went wrong while analyzing with AI."
    );
  }
};

module.exports = {
  analyzeWithAI,
};