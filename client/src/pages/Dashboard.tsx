import { useEffect, useMemo, useState, useRef } from "react";
import mermaid from "mermaid";
import { Link } from "react-router-dom";
import {
  FileText,
  HelpCircle,
  Network,
  ClipboardList,
  Download,
  Copy,
  Search,
  ChevronDown,
  Home,
  History,
  Upload,
  MessageCircle,
Send,
Bot,
User,
Loader2,
} from "lucide-react";
import { askPdfQuestion } from "../services/api";
type TabType = "overview" | "details" | "faqs" | "diagrams" | "export"| "chat";

function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [faqSearch, setFaqSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const result = useMemo(() => {
    const storedResult = localStorage.getItem("pdfAnalysisResult");
    return storedResult ? JSON.parse(storedResult) : null;
  }, []);
  const [chatQuestion, setChatQuestion] = useState("");
const [isChatLoading, setIsChatLoading] = useState(false);
const [chatMessages, setChatMessages] = useState<
  {
    role: "user" | "assistant";
    content: string;
    sources?: any[];
  }[]
>([]);
const chatEndRef = useRef<HTMLDivElement | null>(null);
const sampleQuestions = [
  "What is this document about?",
  "What are the key points?",
  "Summarize this document.",
  "What are the important skills or topics mentioned?",
];
useEffect(() => {
  chatEndRef.current?.scrollIntoView({
    behavior: "smooth",
  });
}, [chatMessages, isChatLoading]);
  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <FileText className="mx-auto text-blue-600" size={48} />
          <h2 className="mt-4 text-2xl font-bold">No analysis found</h2>
          <p className="mt-3 text-slate-600">
            Please upload and analyze a PDF first.
          </p>
          <Link
            to="/upload"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Upload PDF
          </Link>
        </div>
      </div>
    );
  }

  const { fileInfo, analysis, faqs, mermaidDiagrams } = result;
  const isChatAvailable = Boolean(result?.documentId);
  const filteredFaqs = (faqs || []).filter((faq: any) => {
  const searchText = faqSearch.toLowerCase();

  const matchesSearch =
    faq.question?.toLowerCase().includes(searchText) ||
    faq.answer?.toLowerCase().includes(searchText) ||
    faq.category?.toLowerCase().includes(searchText);

  const matchesDifficulty =
    difficultyFilter === "All" || faq.difficulty === difficultyFilter;

  return matchesSearch && matchesDifficulty;
});
  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied successfully!");
  };
  const getSafeFileName = () => {
  return (
    fileInfo?.fileName
      ?.replace(/\.pdf$/i, "")
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase() || "pdf_analysis"
  );
};

const downloadFile = (
  content: string,
  fileName: string,
  contentType: string
) => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
};

const downloadJson = () => {
  downloadFile(
    JSON.stringify(result, null, 2),
    `${getSafeFileName()}_analysis.json`,
    "application/json"
  );
};

const downloadFaqs = () => {
  const faqText = (faqs || [])
    .map(
      (faq: any, index: number) =>
        `Q${index + 1}: ${faq.question}\nAnswer: ${faq.answer}\nCategory: ${
          faq.category
        }\nDifficulty: ${faq.difficulty}`
    )
    .join("\n\n");

  downloadFile(faqText, `${getSafeFileName()}_faqs.txt`, "text/plain");
};
const handleAskQuestion = async () => {
  if (!chatQuestion.trim()) return;

  if (!result?.documentId) {
    alert("Document chat is not available. Please upload and analyze the PDF again.");
    return;
  }

  const userQuestion = chatQuestion.trim();

  setChatMessages((prev) => [
    ...prev,
    {
      role: "user",
      content: userQuestion,
    },
  ]);

  setChatQuestion("");
  setIsChatLoading(true);

  try {
    const response = await askPdfQuestion(result.documentId, userQuestion);

    setChatMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: response.answer,
        sources: response.sources || [],
      },
    ]);
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "Something went wrong while asking the document.";

    setChatMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: message,
      },
    ]);
  } finally {
    setIsChatLoading(false);
  }
};
const handleSampleQuestion = (question: string) => {
  setChatQuestion(question);
};
const clearChat = () => {
  setChatMessages([]);
  setChatQuestion("");
};
const downloadMermaid = () => {
  const mermaidText = (mermaidDiagrams || [])
    .map(
      (diagram: any, index: number) =>
        `# ${index + 1}. ${diagram.diagramTitle}\n\nType: ${
          diagram.diagramType
        }\n\nExplanation:\n${
          diagram.shortExplanation
        }\n\n\`\`\`mermaid\n${diagram.mermaidCode}\n\`\`\``
    )
    .join("\n\n---\n\n");

  downloadFile(
    mermaidText,
    `${getSafeFileName()}_mermaid_diagrams.md`,
    "text/markdown"
  );
};

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
  <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
    <div className="flex items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
        <FileText size={22} />
      </div>

      <div>
        <h1 className="text-xl font-bold">PDF Insight AI</h1>
        <p className="text-xs text-slate-500">Analysis Dashboard</p>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <Link
        to="/"
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
      >
        <Home size={17} />
        Home
      </Link>

      <Link
        to="/history"
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
      >
        <History size={17} />
        History
      </Link>

      <Link
        to="/upload"
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        <Upload size={17} />
        Analyze New PDF
      </Link>
    </div>
  </div>
</nav>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-blue-600">Analyzed Document</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">
            {fileInfo?.fileName}
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <StatCard label="Pages" value={fileInfo?.pages || 0} />
            <StatCard label="Words" value={fileInfo?.wordCount || 0} />
            <StatCard label="Reading Time" value={fileInfo?.readingTime || "-"} />
            <StatCard label="FAQs" value={faqs?.length || 0} />
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <TabButton
            label="Overview"
            active={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
          />
          <TabButton
            label="Detailed Analysis"
            active={activeTab === "details"}
            onClick={() => setActiveTab("details")}
          />
          <TabButton
            label="FAQs"
            active={activeTab === "faqs"}
            onClick={() => setActiveTab("faqs")}
          />
          <TabButton
            label="Mermaid Diagrams"
            active={activeTab === "diagrams"}
            onClick={() => setActiveTab("diagrams")}
          />
          <TabButton
  label="Chat with PDF"
  active={activeTab === "chat"}
  onClick={() => setActiveTab("chat")}
/>
          <TabButton
  label="Export"
  active={activeTab === "export"}
  onClick={() => setActiveTab("export")}
/>
        </div>

        {activeTab === "overview" && (
          <section className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-blue-600">
                <ClipboardList size={22} />
                <h3 className="font-bold">Short Summary</h3>
              </div>
              <p className="mt-4 leading-7 text-slate-700">
                {analysis?.shortSummary}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">Document Type</h3>
              <p className="mt-3 text-slate-700">{analysis?.documentType}</p>

              <h3 className="mt-6 font-bold">Target Audience</h3>
              <p className="mt-3 text-slate-700">{analysis?.targetAudience}</p>
            </div>

            <div className="lg:col-span-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">Key Topics</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                {(analysis?.keyTopics || []).map((topic: string, index: number) => (
                  <span
                    key={index}
                    className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">Important Points</h3>
              <ul className="mt-4 space-y-3">
                {(analysis?.importantPoints || []).map(
                  (point: string, index: number) => (
                    <li
                      key={index}
                      className="rounded-xl bg-slate-50 px-4 py-3 text-slate-700"
                    >
                      {point}
                    </li>
                  )
                )}
              </ul>
            </div>
          </section>
        )}

        {activeTab === "details" && (
          <section className="grid gap-6 lg:grid-cols-2">
            <InfoCard title="Document Title" value={analysis?.title} />
            <InfoCard title="Purpose" value={analysis?.purpose} />
            <InfoCard
              title="Detailed Summary"
              value={analysis?.detailedSummary}
              large
            />
            <ListCard title="Entities" items={analysis?.entities || []} />
            <ListCard title="Important Dates" items={analysis?.importantDates || []} />
            <ListCard title="Risks or Concerns" items={analysis?.risks || []} />
            <ListCard title="Action Items" items={analysis?.actionItems || []} />
            <InfoCard title="Conclusion" value={analysis?.conclusion} large />
          </section>
        )}

        {activeTab === "faqs" && (
  <section>
    <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-4 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />
          <input
            type="text"
            value={faqSearch}
            onChange={(e) => setFaqSearch(e.target.value)}
            placeholder="Search FAQs by question, answer, or category..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm outline-none focus:border-blue-400 focus:bg-white"
          />
        </div>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:bg-white"
        >
          <option value="All">All Difficulty</option>
          <option value="Basic">Basic</option>
          <option value="Medium">Medium</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        Showing {filteredFaqs.length} of {faqs?.length || 0} FAQs
      </p>
    </div>

    {filteredFaqs.map((faq: any, index: number) => {
  const isOpen = openFaqIndex === index;

  return (
    <div
      key={index}
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <button
        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
        className="flex w-full items-start justify-between gap-4 p-5 text-left"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <HelpCircle size={20} />
          </div>

          <div>
            <h3 className="font-bold text-slate-950">
              {index + 1}. {faq.question}
            </h3>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {faq.category}
              </span>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                {faq.difficulty}
              </span>
            </div>
          </div>
        </div>

        <ChevronDown
          size={22}
          className={`mt-1 shrink-0 text-slate-500 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-slate-100 px-5 pb-5 pl-[68px]">
          <p className="pt-4 leading-7 text-slate-700">{faq.answer}</p>
        </div>
      )}
    </div>
  );
})}
  </section>
)}

        {activeTab === "diagrams" && (
          <section className="space-y-6">
            {(mermaidDiagrams || []).map((diagram: any, index: number) => (
              <div
                key={index}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <Network size={21} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-950">
                        {diagram.diagramTitle}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {diagram.diagramType}
                      </p>
                    </div>
                  </div>
                
                  <button
                    onClick={() => copyText(diagram.mermaidCode)}
                    className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Copy size={16} />
                    Copy
                  </button>
                </div>

                <p className="mb-4 text-slate-700">
                  {diagram.shortExplanation}
                </p>

                <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                     <MermaidRenderer code={diagram.mermaidCode} />
                </div>

{/* Mermaid code preview hidden for cleaner UI.
    Keep this block if you want to show Mermaid code later.

<pre className="overflow-x-auto rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-100">
  <code>{diagram.mermaidCode}</code>
</pre>

*/}
              </div>
            ))}
          </section>
        )}
        {activeTab === "chat" && (
  <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
    <div className="border-b border-slate-200 p-6">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
        <MessageCircle size={23} />
      </div>

      <div>
        <h3 className="text-xl font-bold text-slate-950">Chat with PDF</h3>
        <p className="text-sm text-slate-500">
          Ask questions based on the uploaded document.
        </p>
      </div>
    </div>

    {chatMessages.length > 0 && (
      <button
        onClick={clearChat}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
      >
        Clear Chat
      </button>
    )}
  </div>
</div>

    <div className="min-h-[420px] space-y-5 p-6">
      {chatMessages.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
          <Bot className="text-blue-600" size={48} />
          <h4 className="mt-4 text-xl font-bold text-slate-950">
            Ask anything from your PDF
          </h4>
          <p className="mt-2 max-w-md text-slate-500">
            Example: What is this document about? What are the key points?
            What skills are mentioned?
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
  {sampleQuestions.map((question, index) => (
    <button
      key={index}
      onClick={() => handleSampleQuestion(question)}
      className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
    >
      {question}
    </button>
  ))}
</div>
        </div>
      ) : (
        chatMessages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Bot size={18} />
              </div>
            )}

            <div
              className={`max-w-2xl rounded-2xl px-5 py-4 ${
                message.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              <p className="whitespace-pre-wrap leading-7">{message.content}</p>

              {message.sources && message.sources.length > 0 && (
                <div className="mt-4 rounded-xl bg-white p-3 text-sm text-slate-600">
                  <p className="mb-2 font-semibold text-slate-800">
                    Source snippets:
                  </p>

                  <div className="space-y-2">
                    {message.sources.map((source: any, sourceIndex: number) => (
                      <div
                        key={sourceIndex}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                      >
                        <p className="font-medium">
                          Chunk {source.chunkIndex}
                        </p>
                        <p className="mt-1 text-xs leading-5">
                          {source.preview}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {message.role === "user" && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
                <User size={18} />
              </div>
            )}
          </div>
        ))
      )}

      {isChatLoading && (
        <div className="flex items-center gap-3 text-blue-700">
          <Loader2 className="animate-spin" size={20} />
          <p className="font-medium">Searching document...</p>
        </div>
      )}
      <div ref={chatEndRef} />
    </div>

    <div className="border-t border-slate-200 p-5">
      <div className="flex gap-3">
        <input
          type="text"
          value={chatQuestion}
          disabled={!isChatAvailable || isChatLoading}
          onChange={(e) => setChatQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAskQuestion();
            }
          }}
          placeholder="Ask a question from this PDF..."
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:bg-white"
        />

        <button
          onClick={handleAskQuestion}
          disabled={!isChatAvailable || !chatQuestion.trim() || isChatLoading}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isChatLoading ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Send size={18} />
          )}
          Ask
        </button>
      </div>
    </div>
  </section>
)}
    {activeTab === "export" && (
  <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
    <ExportCard
      title="Download JSON"
      description="Download complete analysis result as a JSON file."
      buttonText="Download JSON"
      onClick={downloadJson}
    />

    <ExportCard
      title="Download FAQs"
      description="Download generated questions and answers as a text file."
      buttonText="Download FAQs"
      onClick={downloadFaqs}
    />

    <ExportCard
      title="Download Mermaid"
      description="Download Mermaid diagram code as a markdown file."
      buttonText="Download Mermaid"
      onClick={downloadMermaid}
    />

    <ExportCard
      title="Copy Result"
      description="Copy the complete AI analysis result to clipboard."
      buttonText="Copy Full Result"
      onClick={() => copyText(JSON.stringify(result, null, 2))}
    />
  </section>
)}
        
      </main>
    </div>
  );
}

type StatCardProps = {
  label: string;
  value: string | number;
};

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
    </div>
  );
}

type TabButtonProps = {
  label: string;
  active: boolean;
  onClick: () => void;
};

function TabButton({ label, active, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
        active
          ? "bg-blue-600 text-white shadow-sm"
          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );
}

type InfoCardProps = {
  title: string;
  value: string;
  large?: boolean;
};

function InfoCard({ title, value, large }: InfoCardProps) {
  return (
    <div
      className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-sm ${
        large ? "lg:col-span-2" : ""
      }`}
    >
      <h3 className="font-bold text-slate-950">{title}</h3>
      <p className="mt-4 leading-7 text-slate-700">{value || "Not available"}</p>
    </div>
  );
}

type ListCardProps = {
  title: string;
  items: string[];
};

function ListCard({ title, items }: ListCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-bold text-slate-950">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.length > 0 ? (
          items.map((item, index) => (
            <li
              key={index}
              className="rounded-xl bg-slate-50 px-4 py-3 text-slate-700"
            >
              {item}
            </li>
          ))
        ) : (
          <li className="text-slate-500">Not available</li>
        )}
      </ul>
    </div>
  );
}
type MermaidRendererProps = {
  code: string;
};

function MermaidRenderer({ code }: MermaidRendererProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current || !code) return;

      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: "default",
          securityLevel: "loose",
        });

        const diagramId = `mermaid-${Date.now()}-${Math.floor(
          Math.random() * 10000
        )}`;

        const { svg } = await mermaid.render(diagramId, code);

        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (error) {
        console.error("Mermaid render error:", error);

        if (containerRef.current) {
          containerRef.current.innerHTML = `
            <div style="color:#b91c1c; font-weight:600;">
              Unable to render Mermaid diagram.
            </div>
          `;
        }
      }
    };

    renderDiagram();
  }, [code]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-[220px] items-center justify-center overflow-x-auto"
    />
  );
}
type ExportCardProps = {
  title: string;
  description: string;
  buttonText: string;
  onClick: () => void;
};

function ExportCard({
  title,
  description,
  buttonText,
  onClick,
}: ExportCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
        <Download size={22} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-950">{title}</h3>

      <p className="mt-2 min-h-[50px] text-sm leading-6 text-slate-600">
        {description}
      </p>

      <button
        onClick={onClick}
        className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        {buttonText}
      </button>
    </div>
  );
}

export default Dashboard;