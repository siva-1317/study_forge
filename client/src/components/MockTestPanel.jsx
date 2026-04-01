import { Clock3, LoaderCircle, NotebookText } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function MockTestPanel({ tests, activeTest, onSelectTest, onGenerate, onSubmit, generating, submitting, result }) {
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(8);
  const [answers, setAnswers] = useState({});

  const selectedTest = useMemo(() => activeTest || tests[0] || null, [activeTest, tests]);

  const handleGenerate = async (event) => {
    event.preventDefault();
    await onGenerate({ topic, numQuestions, timeLimit: 20 });
    setAnswers({});
  };

  const handleSubmit = async () => {
    if (!selectedTest) return;

    const payload = Object.entries(answers).map(([questionIndex, answer]) => ({
      questionIndex,
      answer,
    }));

    await onSubmit(selectedTest._id, payload);
  };

  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-950/35 p-5 backdrop-blur">
      <div className="flex flex-col gap-5 xl:flex-row">
        <div className="xl:w-80">
          <p className="text-xs uppercase tracking-[0.3em] text-amber-200">Mock Tests</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Create exam-style assessments</h3>
          <form onSubmit={handleGenerate} className="mt-5 space-y-3">
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Topic focus or leave empty"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-200/40"
            />
            <input
              type="number"
              min="4"
              max="20"
              value={numQuestions}
              onChange={(event) => setNumQuestions(Number(event.target.value))}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-amber-200/40"
            />
            <button
              type="submit"
              disabled={generating}
              className="w-full rounded-2xl bg-amber-200 px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-amber-100 disabled:opacity-60"
            >
              {generating ? 'Generating...' : 'Generate test'}
            </button>
          </form>

          <div className="mt-5 space-y-3">
            {tests.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                No tests yet. Generate one from the current study material.
              </div>
            ) : (
              tests.map((test) => (
                <button
                  type="button"
                  key={test._id}
                  onClick={() => onSelectTest?.(test)}
                  className={`block w-full rounded-2xl border p-4 text-left ${
                    selectedTest?._id === test._id ? 'border-amber-200/40 bg-amber-200/10' : 'border-white/10 bg-white/5'
                  }`}
                >
                  <p className="text-sm font-medium text-white">{test.title}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {test.questions.length} questions • {test.timeLimit || 20} mins
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-amber-200">{test.status}</p>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 rounded-[1.75rem] border border-white/10 bg-white/5 p-4">
          {generating && !selectedTest ? (
            <div className="flex min-h-[320px] items-center justify-center text-slate-400">
              <LoaderCircle className="animate-spin" />
            </div>
          ) : selectedTest ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/50 px-3 py-2 text-xs uppercase tracking-[0.2em] text-slate-300">
                  <NotebookText size={14} />
                  {selectedTest.title}
                </div>
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/50 px-3 py-2 text-xs uppercase tracking-[0.2em] text-slate-300">
                  <Clock3 size={14} />
                  {selectedTest.timeLimit || 20} min
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {selectedTest.questions.map((question, index) => (
                  <div key={`${selectedTest._id}-${index}`} className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-medium text-white">{index + 1}. {question.questionText}</p>
                      <span className="text-xs uppercase tracking-[0.2em] text-amber-200">
                        {question.type} • {question.marks} marks
                      </span>
                    </div>

                    {question.type === 'MCQ' ? (
                      <div className="mt-4 space-y-2">
                        {question.options?.map((option) => (
                          <label key={option} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                            <input
                              type="radio"
                              name={`question-${index}`}
                              value={option}
                              checked={answers[index] === option}
                              onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))}
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <textarea
                        rows="4"
                        value={answers[index] || ''}
                        onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))}
                        placeholder="Write your answer here..."
                        className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-200/40"
                      />
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="mt-5 rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-amber-100 disabled:opacity-60"
              >
                {submitting ? 'Evaluating...' : 'Submit test'}
              </button>

              {result && (
                <div className="mt-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4">
                  <p className="text-sm font-medium text-white">
                    Score: {result.score}/{result.totalMarks} ({result.percentage}%)
                  </p>
                  <p className="mt-2 text-sm text-slate-200">{result.feedback}</p>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[320px] items-center justify-center rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/30 p-8 text-center text-sm text-slate-400">
              Generate a mock test to start timed practice for this subject.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
