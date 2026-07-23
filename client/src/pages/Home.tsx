import { Link } from "react-router-dom";
import { FileText, Upload, Brain, HelpCircle, Workflow ,MessageCircle,} from "lucide-react";

function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <FileText size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold">PDF Insight AI</h1>
              <p className="text-xs text-slate-500">
                Personal AI Document Analyzer
              </p>
            </div>
          </div>

          <Link
            to="/upload"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Upload PDF
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-16">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
              AI Powered PDF Analysis
            </span>

            <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-950 md:text-5xl">
              Analyze PDFs and generate insights instantly.
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Upload a PDF and generate document analysis, summaries, FAQs,
              and Mermaid diagrams using an AI API.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/upload"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                <Upload size={18} />
                Upload PDF
              </Link>

              <Link
  to="/history"
  className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
>
  View History
</Link>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="rounded-2xl border border-dashed border-blue-300 bg-blue-50 p-10 text-center">
              <Upload className="mx-auto text-blue-600" size={44} />
              <h3 className="mt-4 text-xl font-bold">Upload your PDF</h3>
              <p className="mt-2 text-sm text-slate-600">
                Upload a PDF and get analysis, FAQs, and diagrams in one place.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<Brain size={24} />}
            title="Document Analysis"
            description="Extract summary, purpose, key points, risks, and action items."
          />

          <FeatureCard
            icon={<HelpCircle size={24} />}
            title="FAQ Generation"
            description="Generate useful questions and answers from the uploaded PDF."
          />

          <FeatureCard
            icon={<Workflow size={24} />}
            title="Mermaid Diagrams"
            description="Create flowcharts, process diagrams, and concept maps."
          />
          <FeatureCard
  icon={<MessageCircle size={24} />}
  title="Chat with PDF"
  description="Ask questions from the uploaded document using LangChain RAG."
/>
        </section>
      </main>
    </div>
  );
}

type FeatureCardProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
        {icon}
      </div>
      <h3 className="mt-5 text-lg font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

export default Home;