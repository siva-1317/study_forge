import MockTestPanel from '../components/MockTestPanel';
import { useWorkspace } from './WorkspaceLayout';

export default function WorkspaceTests() {
  const {
    tests,
    activeTest,
    result,
    testLoading,
    submitLoading,
    setActiveTest,
    handleGenerateTest,
    handleSubmitTest,
  } = useWorkspace();

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-slate-950/35 p-5 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.3em] text-amber-200">Test Mode</p>
        <h3 className="mt-2 text-2xl font-semibold text-white">Practice with timed questions from your own notes</h3>
        <p className="mt-3 max-w-3xl text-sm text-slate-300">
          Generate short-answer, long-answer, and MCQ tests based on the material inside this workspace, then submit for quick evaluation.
        </p>
      </section>
      <MockTestPanel
        tests={tests}
        activeTest={activeTest}
        onSelectTest={setActiveTest}
        onGenerate={handleGenerateTest}
        onSubmit={handleSubmitTest}
        generating={testLoading}
        submitting={submitLoading}
        result={result}
      />
    </div>
  );
}
