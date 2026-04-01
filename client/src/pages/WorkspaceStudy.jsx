import StudyGuidePanel from '../components/StudyGuidePanel';
import { useWorkspace } from './WorkspaceLayout';

export default function WorkspaceStudy() {
  const { subject, guideLoading, handleGenerateGuide } = useWorkspace();

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-6 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">Study Mode</p>
        <h3 className="mt-2 text-3xl font-semibold text-white">Full concept learning screen</h3>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">
          Stay focused on the concept itself. Use the upload icon in the header to add more files, then generate revision content with examples, tables, and comparisons.
        </p>
      </div>

      <div className="mx-auto w-full max-w-5xl">
        <StudyGuidePanel
          studyGuide={subject.lastStudyGuide}
          onGenerate={handleGenerateGuide}
          loading={guideLoading}
        />
      </div>
    </section>
  );
}
