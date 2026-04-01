import { ArrowRight, BookText, Files, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SubjectCard({ subject }) {
  return (
    <Link
      to={`/workspace/${subject._id}/study`}
      className="group rounded-[2rem] border border-white/10 bg-white/5 p-5 transition hover:-translate-y-1 hover:border-emerald-300/30 hover:bg-white/10"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/80">Subject</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">{subject.name}</h3>
          <p className="mt-3 line-clamp-2 text-sm text-slate-400">
            {subject.description || 'A dedicated workspace for contextual tutoring, revision, and test generation.'}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-cyan-200">
          <BookText size={20} />
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <div className="flex items-center gap-2 text-slate-300">
            <Files size={16} />
            <span className="text-sm">Files</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-white">{subject.stats?.fileCount || 0}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <div className="flex items-center gap-2 text-slate-300">
            <Sparkles size={16} />
            <span className="text-sm">Knowledge Size</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-white">
            {Math.max(1, Math.round((subject.stats?.totalCharacters || 0) / 1000))}k
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm text-slate-300 transition group-hover:text-white">
        <span>Open workspace</span>
        <ArrowRight size={16} />
      </div>
    </Link>
  );
}
