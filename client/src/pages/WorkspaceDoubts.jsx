import ChatPanel from '../components/ChatPanel';
import { useWorkspace } from './WorkspaceLayout';

export default function WorkspaceDoubts() {
  const { messages, chatLoading, handleChatSend } = useWorkspace();

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-slate-950/35 p-5 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">Doubt Mode</p>
        <h3 className="mt-2 text-2xl font-semibold text-white">Get explanations that are easier to follow</h3>
        <p className="mt-3 max-w-3xl text-sm text-slate-300">
          Ask for simple language, real-life examples, comparisons, step-by-step breakdowns, and table summaries from your uploaded material.
        </p>
      </section>
      <ChatPanel messages={messages} onSend={handleChatSend} loading={chatLoading} />
    </div>
  );
}
