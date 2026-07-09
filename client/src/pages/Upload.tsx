import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  UploadCloud,
  X,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { analyzePdf } from "../services/api";

function Upload() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const validateAndSetFile = (file: File) => {
  if (file.type !== "application/pdf") {
    setError("Only PDF files are allowed.");
    setSelectedFile(null);
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    setError("PDF size should be less than 10MB.");
    setSelectedFile(null);
    return;
  }

  setError("");
  setAnalysisResult(null);
  setSelectedFile(file);
};

const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];

  if (!file) return;

  validateAndSetFile(file);
};
const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
  event.preventDefault();
  setIsDragging(true);
};

const handleDragLeave = () => {
  setIsDragging(false);
};

const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
  event.preventDefault();
  setIsDragging(false);

  const file = event.dataTransfer.files?.[0];

  if (!file) return;

  validateAndSetFile(file);
};

  const removeFile = () => {
    setSelectedFile(null);
    setError("");
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please upload a PDF file first.");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setAnalysisResult(null);
    setLoadingMessage("Uploading PDF...");

    const messages = [
      "Uploading PDF...",
      "Extracting document text...",
      "Analyzing content with AI...",
      "Generating FAQs...",
      "Creating Mermaid diagrams...",
      "Preparing result...",
    ];

    let index = 0;

    const intervalId = window.setInterval(() => {
      index = (index + 1) % messages.length;
      setLoadingMessage(messages[index]);
    }, 1800);

    try {
      const result = await analyzePdf(selectedFile);

      window.clearInterval(intervalId);

      setLoadingMessage("Analysis completed successfully.");
      setAnalysisResult(result);

      localStorage.setItem("pdfAnalysisResult", JSON.stringify(result));

const historyItem = {
  id: Date.now().toString(),
  fileName: result.fileInfo?.fileName || selectedFile.name,
  createdAt: new Date().toLocaleString(),
  result,
};

const existingHistory = JSON.parse(
  localStorage.getItem("pdfAnalysisHistory") || "[]"
);

localStorage.setItem(
  "pdfAnalysisHistory",
  JSON.stringify([historyItem, ...existingHistory])
);

navigate("/dashboard");
    } catch (err: any) {
      window.clearInterval(intervalId);

      const message =
        err.response?.data?.message ||
        "Something went wrong while analyzing the document.";

      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fileSizeInMB = selectedFile
    ? (selectedFile.size / (1024 * 1024)).toFixed(2)
    : "";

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
              <p className="text-xs text-slate-500">Upload Document</p>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-6 py-14">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-950">
            Upload your PDF
          </h2>
          <p className="mt-3 text-slate-600">
            Select a PDF file to generate document analysis, FAQs, and Mermaid
            diagrams.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <label
  htmlFor="pdf-upload"
  onDragOver={handleDragOver}
  onDragLeave={handleDragLeave}
  onDrop={handleDrop}
  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition ${
    isDragging
      ? "border-blue-600 bg-blue-100"
      : "border-blue-300 bg-blue-50 hover:bg-blue-100"
  }`}
>
            <UploadCloud size={48} className="text-blue-600" />

            <h3 className="mt-4 text-xl font-bold">Choose PDF File</h3>

            <p className="mt-2 text-sm text-slate-600">
  Drag and drop your PDF here, or click to browse
</p>

            <p className="mt-1 text-xs text-slate-500">
              Maximum file size: 10MB
            </p>

            <input
              id="pdf-upload"
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
              disabled={isAnalyzing}
            />
          </label>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {selectedFile && (
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <FileText size={24} />
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900">
                    {selectedFile.name}
                  </h4>
                  <p className="text-sm text-slate-500">{fileSizeInMB} MB</p>
                </div>
              </div>

              <button
                onClick={removeFile}
                disabled={isAnalyzing}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>
          )}

          {isAnalyzing && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
              <Loader2 className="animate-spin" size={22} />
              <p className="font-medium">{loadingMessage}</p>
            </div>
          )}

          {analysisResult && (
            <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle size={22} />
                <h3 className="font-bold">Analysis completed</h3>
              </div>

              <p className="mt-3 text-sm text-green-800">
                Your PDF was analyzed successfully. In the next step, we will
                create a dashboard page to display this result beautifully.
              </p>

              <div className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-700">
                <p>
                  <strong>File:</strong> {analysisResult.fileInfo?.fileName}
                </p>
                <p>
                  <strong>Pages:</strong> {analysisResult.fileInfo?.pages}
                </p>
                <p>
                  <strong>Words:</strong> {analysisResult.fileInfo?.wordCount}
                </p>
                <p>
                  <strong>FAQs Generated:</strong>{" "}
                  {analysisResult.faqs?.length || 0}
                </p>
                <p>
                  <strong>Diagrams Generated:</strong>{" "}
                  {analysisResult.mermaidDiagrams?.length || 0}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isAnalyzing && <Loader2 className="animate-spin" size={18} />}
            {isAnalyzing ? "Analyzing..." : "Analyze Document"}
          </button>
        </div>
      </main>
    </div>
  );
}

export default Upload;