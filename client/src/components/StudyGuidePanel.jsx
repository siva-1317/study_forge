import { LoaderCircle, NotebookPen } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function StudyGuidePanel({ studyGuide, onGenerate, loading }) {
  const [topic, setTopic] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onGenerate({ topic });
  };

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-950/35 p-5 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">Study Guide</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Generate revision notes from your files</h3>
        </div>
        {loading ? <LoaderCircle className="animate-spin text-emerald-200" /> : <NotebookPen className="text-emerald-200" />}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 md:flex-row">
        <input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="Optional topic focus, for example Electrostatics or OSI model"
          className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-300/40"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-2xl bg-emerald-200 px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-emerald-100 disabled:opacity-60"
        >
          Generate
        </button>
      </form>

      <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        {studyGuide ? (
          <div className="prose prose-invert max-w-none prose-p:text-sm prose-p:leading-7 prose-li:text-slate-200 prose-td:border prose-td:border-white/10 prose-td:px-3 prose-td:py-2 prose-th:border prose-th:border-white/10 prose-th:bg-white/5 prose-th:px-3 prose-th:py-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {studyGuide}
            </ReactMarkdown>
          </div>
        ) : (
          <p className="text-sm leading-7 text-slate-200">
            No study guide yet. Generate one after uploading material to this subject.
          </p>
        )}
      </div>
    </section>
  );
}
