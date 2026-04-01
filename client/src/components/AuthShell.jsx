import { BrainCircuit, Sparkles } from 'lucide-react';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.16),_transparent_28%),radial-gradient(circle_at_bottom,_rgba(14,165,233,0.2),_transparent_35%),linear-gradient(180deg,_#06101c_0%,_#0c1524_100%)] px-4 py-8 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 backdrop-blur-xl md:p-12">
          <div className="flex items-center gap-3 text-emerald-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-300/15">
              <BrainCircuit />
            </div>
            <span className="text-xs uppercase tracking-[0.35em]">Study Forge</span>
          </div>
          <h1 className="mt-8 max-w-xl text-4xl font-semibold leading-tight md:text-5xl">
            Turn scattered study files into a live tutor workspace.
          </h1>
          <p className="mt-5 max-w-xl text-base text-slate-300">
            Upload lecture notes, diagrams, and past papers. Study Forge keeps each subject separate, answers questions with context, and builds mock tests from your own material.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              'Subject-wise workspaces',
              'Persistent AI chat memory',
              'Exam-focused study guides',
              'Mock tests with evaluation',
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-200">
                  <Sparkles size={16} />
                </div>
                <p className="text-sm text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2.5rem] border border-white/10 bg-slate-950/55 p-8 backdrop-blur-xl md:p-10">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">{subtitle}</p>
          <h2 className="mt-3 text-3xl font-semibold">{title}</h2>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-slate-400">{footer}</div>
        </section>
      </div>
    </div>
  );
}
