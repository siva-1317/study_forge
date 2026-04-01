import { LoaderCircle, Orbit, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchSubjects } from '../api';
import SubjectCard from '../components/SubjectCard';

export default function Dashboard() {
  const { openCreateModal, theme } = useOutletContext();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        setLoading(true);
        const { data } = await fetchSubjects();
        setSubjects(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load subjects');
      } finally {
        setLoading(false);
      }
    };

    loadSubjects();
  }, []);

  return (
    <div className="space-y-6 pb-10">
      <section className={`rounded-[2.2rem] border p-6 backdrop-blur xl:p-8 ${
        theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white/75'
      }`}>
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-200">Dashboard</p>
        <div className="mt-4 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 className={`text-3xl font-semibold md:text-4xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Build one workspace per subject</h2>
            <p className={`mt-3 max-w-3xl text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
              Create a fresh subject workspace from here, then open it in study mode, doubt mode, or test mode.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className={`rounded-[1.8rem] border px-5 py-4 ${
              theme === 'dark' ? 'border-white/10 bg-slate-950/45' : 'border-slate-200 bg-slate-50'
            }`}>
              <p className={`text-xs uppercase tracking-[0.25em] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Active subjects</p>
              <p className={`mt-2 text-3xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{subjects.length}</p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-[1.4rem] bg-emerald-200 px-5 py-4 text-sm font-medium text-slate-950 transition hover:bg-emerald-100"
            >
              <Plus size={16} />
              Create workspace
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-[1.6rem] border border-rose-300/20 bg-rose-300/10 px-5 py-4 text-sm text-rose-100">
          {error}
        </div>
      )}

      {loading ? (
        <div className={`flex min-h-[280px] items-center justify-center rounded-[2rem] border ${
          theme === 'dark' ? 'border-white/10 bg-white/5 text-slate-300' : 'border-slate-200 bg-white/75 text-slate-600'
        }`}>
          <LoaderCircle className="animate-spin" />
        </div>
      ) : subjects.length === 0 ? (
        <div className={`rounded-[2rem] border border-dashed p-10 text-center ${
          theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-slate-300 bg-white/75'
        }`}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-300/10 text-emerald-100">
            <Orbit />
          </div>
          <h3 className={`mt-5 text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>No workspaces yet</h3>
          <p className={`mt-3 text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Create a workspace from the dashboard button, then upload notes and start studying in separate modes.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard key={subject._id} subject={subject} />
          ))}
        </div>
      )}
    </div>
  );
}
