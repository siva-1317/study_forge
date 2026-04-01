import { FolderPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function CreateWorkspaceModal({ open, onClose, onCreate, loading, theme = 'dark' }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm({ name: '', description: '' });
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const cardClasses = theme === 'dark'
    ? 'border-white/10 bg-[#091423] text-white'
    : 'border-slate-200 bg-white text-slate-900';

  const inputClasses = theme === 'dark'
    ? 'border-white/10 bg-white/5 text-white placeholder:text-slate-500 focus:border-emerald-300/40'
    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-emerald-400/50';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await onCreate(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create workspace');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className={`w-full max-w-xl rounded-[2rem] border p-6 shadow-2xl ${cardClasses}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-300/15 text-emerald-100">
              <FolderPlus />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">Workspace</p>
              <h3 className={`mt-1 text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Create a new subject workspace</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition ${
              theme === 'dark'
                ? 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <input
            required
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            placeholder="Physics, Networking, Maths..."
            className={`w-full rounded-2xl border px-4 py-3 outline-none ${inputClasses}`}
          />
          <textarea
            rows="5"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Add syllabus scope, semester, and what kind of help you want in this workspace..."
            className={`w-full rounded-2xl border px-4 py-3 outline-none ${inputClasses}`}
          />
          {error && <p className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">{error}</p>}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-2xl border px-5 py-3 text-sm transition ${
                theme === 'dark'
                  ? 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl bg-emerald-200 px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-emerald-100 disabled:opacity-60"
            >
              {loading ? 'Creating...' : 'Create workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
