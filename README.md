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