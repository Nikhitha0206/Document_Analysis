import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Clock, Trash2, Eye } from "lucide-react";

function History() {
  const navigate = useNavigate();

  const [history, setHistory] = useState<any[]>(() => {
  return JSON.parse(localStorage.getItem("pdfAnalysisHistory") || "[]");
});

  const openAnalysis = (item: any) => {
    localStorage.setItem("pdfAnalysisResult", JSON.stringify(item.result));
    navigate("/dashboard");
  };
  const deleteHistoryItem = (id: string) => {
  const confirmDelete = confirm("Delete this analysis from history?");
  if (!confirmDelete) return;

  const updatedHistory = history.filter((item: any) => item.id !== id);

  setHistory(updatedHistory);
  localStorage.setItem("pdfAnalysisHistory", JSON.stringify(updatedHistory));
};
  const clearHistory = () => {
  const confirmClear = confirm("Are you sure you want to clear all history?");
  if (!confirmClear) return;

  localStorage.removeItem("pdfAnalysisHistory");
  setHistory([]);
};

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <FileText size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold">PDF Insight AI</h1>
              <p className="text-xs text-slate-500">Analysis History</p>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-950">
              Analysis History
            </h2>
            <p className="mt-2 text-slate-600">
              View your previously analyzed PDF documents.
            </p>
          </div>

          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 size={17} />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <FileText className="mx-auto text-slate-400" size={48} />
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              No history found
            </h3>
            <p className="mt-2 text-slate-500">
              Analyze a PDF first to see it here.
            </p>

            <Link
              to="/upload"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Upload PDF
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item: any) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <FileText size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-950">
                      {item.fileName}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                      <Clock size={15} />
                      {item.createdAt}
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      FAQs: {item.result?.faqs?.length || 0} | Diagrams:{" "}
                      {item.result?.mermaidDiagrams?.length || 0}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => openAnalysis(item)}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Eye size={17} />
                  View Analysis
                </button>
                <button
    onClick={() => deleteHistoryItem(item.id)}
    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
  >
    <Trash2 size={17} />
    Delete
  </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default History;