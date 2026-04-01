import { Bot, LoaderCircle, SendHorizonal, User2 } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function MessageBody({ content }) {
  return (
    <div className="prose prose-invert max-w-none prose-p:text-sm prose-p:leading-7 prose-strong:text-white prose-headings:text-white prose-li:text-slate-200 prose-td:border prose-td:border-white/10 prose-td:px-3 prose-td:py-2 prose-th:border prose-th:border-white/10 prose-th:bg-white/5 prose-th:px-3 prose-th:py-2 prose-code:rounded prose-code:bg-white/10 prose-code:px-1 prose-code:py-0.5 prose-code:text-cyan-100">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-3 whitespace-pre-wrap text-sm leading-7 text-slate-200 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="mb-3 list-disc space-y-2 pl-5 text-sm text-slate-200">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3 list-decimal space-y-2 pl-5 text-sm text-slate-200">{children}</ol>,
          table: ({ children }) => <div className="my-4 overflow-x-auto"><table className="min-w-full border-collapse text-sm">{children}</table></div>,
          blockquote: ({ children }) => <blockquote className="border-l-2 border-cyan-300/40 pl-4 italic text-slate-300">{children}</blockquote>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function ChatPanel({ messages, onSend, loading }) {
  const [message, setMessage] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (!message.trim() || loading) return;
    const current = message;
    setMessage('');
    await onSend(current);
  };

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-950/35 p-5 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">AI Tutor</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Clear, structured help from this workspace</h3>
        </div>
        {loading && <LoaderCircle className="animate-spin text-cyan-200" />}
      </div>

      <div className="mt-5 max-h-[560px] space-y-4 overflow-y-auto pr-2">
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-400">
            Ask for beginner explanations, real-life examples, tables, comparisons, formulas, or diagram-style breakdowns.
          </div>
        ) : (
          messages.map((item, index) => (
            <div
              key={`${item.role}-${index}`}
              className={`rounded-2xl border p-4 ${
                item.role === 'assistant'
                  ? 'border-cyan-300/15 bg-cyan-300/5'
                  : 'border-white/10 bg-white/5'
              }`}
            >
              <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400">
                {item.role === 'assistant' ? <Bot size={14} /> : <User2 size={14} />}
                <span>{item.role === 'assistant' ? 'Study Forge' : 'You'}</span>
              </div>
              {item.role === 'assistant' ? (
                <MessageBody content={item.content} />
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">{item.content}</p>
              )}
            </div>
          ))
        )}
      </div>

      <form onSubmit={submit} className="mt-5 flex gap-3">
        <textarea
          rows="3"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Example: explain TCP vs UDP with a table, real-life examples, and exam keywords..."
          className="min-h-[88px] flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40"
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendHorizonal size={18} />
        </button>
      </form>
    </section>
  );
}
