const documentStores = new Map();

const createDocumentId = () => {
  return `doc_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
};

const getEmbeddings = async () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in .env file.");
  }

  // Force LangChain to use the same Gemini API key
  process.env.GOOGLE_API_KEY = apiKey.trim();

  const { GoogleGenerativeAIEmbeddings } = await import("@langchain/google-genai");

  return new GoogleGenerativeAIEmbeddings({
    apiKey: apiKey.trim(),
    model: process.env.EMBEDDING_MODEL || "gemini-embedding-001",
  });
};

const indexDocumentForChat = async (pdfText, fileName) => {
  try {
    const { RecursiveCharacterTextSplitter } = await import(
      "@langchain/textsplitters"
    );

    const { MemoryVectorStore } = await import(
      "@langchain/classic/vectorstores/memory"
    );

    const embeddings = await getEmbeddings();

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 150,
    });

    const docs = await splitter.createDocuments([pdfText]);

    const documentsWithMetadata = docs.map((doc, index) => ({
      pageContent: doc.pageContent,
      metadata: {
        chunkIndex: index + 1,
        fileName,
      },
    }));

    const vectorStore = await MemoryVectorStore.fromDocuments(
      documentsWithMetadata,
      embeddings
    );

    const documentId = createDocumentId();

    documentStores.set(documentId, {
      vectorStore,
      fileName,
      createdAt: new Date().toISOString(),
      chunkCount: documentsWithMetadata.length,
    });

    console.log(`RAG index created for ${fileName}`);
    console.log(`Document ID: ${documentId}`);
    console.log(`Chunks: ${documentsWithMetadata.length}`);

    return {
      documentId,
      chunkCount: documentsWithMetadata.length,
    };
  } catch (error) {
    console.error("RAG indexing error:", error);
    throw new Error(error.message || "Failed to create RAG index.");
  }
};

const buildChatPrompt = (question, context) => {
  return `
You are a helpful PDF document chatbot.

Answer the user's question using ONLY the document context below.

Rules:
- Do not use outside knowledge.
- If the answer is not available in the context, say:
  "I could not find this information in the uploaded document."
- Keep the answer clear and simple.
- If useful, answer in bullet points.
- Do not mention that you are using chunks.

Document Context:
${context}

User Question:
${question}
`;
};

const askDocumentQuestion = async ({ documentId, question }) => {
  try {
    if (!documentId) {
      throw new Error("documentId is required.");
    }

    if (!question || !question.trim()) {
      throw new Error("Question is required.");
    }

    const storeData = documentStores.get(documentId);

    if (!storeData) {
      throw new Error(
        "Document chat session not found. Please upload and analyze the PDF again."
      );
    }

    const relevantDocs = await storeData.vectorStore.similaritySearch(
      question,
      4
    );

    if (!relevantDocs || relevantDocs.length === 0) {
      return {
        answer: "I could not find this information in the uploaded document.",
        sources: [],
      };
    }

    const context = relevantDocs
      .map((doc, index) => {
        return `Source ${index + 1}:\n${doc.pageContent}`;
      })
      .join("\n\n");

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = buildChatPrompt(question, context);

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
      },
    });

    const answer =
      typeof response.text === "function" ? response.text() : response.text;

    return {
      answer,
      sources: relevantDocs.map((doc) => ({
        chunkIndex: doc.metadata?.chunkIndex,
        fileName: doc.metadata?.fileName,
        preview: doc.pageContent.slice(0, 250),
      })),
    };
  } catch (error) {
    console.error("RAG chat error:", error);
    throw new Error(error.message || "Failed to answer document question.");
  }
};

module.exports = {
  indexDocumentForChat,
  askDocumentQuestion,
};