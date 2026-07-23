# PDF Insight AI

PDF Insight AI is a personal full-stack AI project that allows users to upload a PDF file and automatically generate document analysis, FAQs, and Mermaid diagrams.

## Features

- Upload PDF files
- Extract text from PDFs
- Generate AI-powered document analysis
- Generate summaries and key points
- Generate FAQs from the document
- Generate Mermaid diagrams
- Render Mermaid diagrams visually
- Search and filter FAQs
- Download analysis as JSON
- Download FAQs as text
- Download Mermaid diagrams as Markdown
- Save analysis history using localStorage
- View and delete previous analysis history

## Tech Stack

### Frontend

- React
- TypeScript
- Tailwind CSS
- React Router
- Axios
- Mermaid.js
- Lucide React

### Backend

- Node.js
- Express.js
- Multer
- pdf-parse
- Gemini API
- dotenv
- CORS
- LangChain
- MemoryVectorStore
- Google Generative AI Embeddings

## Project Structure

```text
pdf-insight-ai/
├── client/
│   └── src/
│       ├── pages/
│       │   ├── Home.tsx
│       │   ├── Upload.tsx
│       │   ├── Dashboard.tsx
│       │   └── History.tsx
│       └── services/
│           └── api.ts
│
├── server/
│   ├── routes/
│   │   └── analyze.js
│   ├── services/
│   │   ├── pdfService.js
│   │   └── aiService.js
│   ├── uploads/
│   ├── .env.example
│   └── server.js
│
└── README.md


- Chat with uploaded PDF using LangChain RAG
- Ask document-based questions
- Retrieve relevant document chunks using embeddings
- Show source snippets for chatbot answers


## Chat with PDF using LangChain RAG

This project includes a document chatbot using LangChain and RAG.

RAG stands for Retrieval Augmented Generation. Instead of sending the full document to the AI every time, the backend splits the PDF text into smaller chunks, creates embeddings, stores them in an in-memory vector store, and retrieves only the most relevant chunks when the user asks a question.

### RAG Flow

```text
User uploads PDF
→ Backend extracts PDF text
→ Text is split into chunks
→ Chunks are converted into embeddings
→ Chunks are stored in MemoryVectorStore
→ User asks a question
→ Relevant chunks are retrieved
→ Gemini generates an answer using document context