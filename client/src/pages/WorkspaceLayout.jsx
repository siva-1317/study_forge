import { ArrowLeft, BookCopy, BrainCircuit, ChevronRight, Files, MessageSquareWarning, Upload, X } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { deleteSubjectFile, fetchChatHistory, fetchSubject, fetchTests, generateStudyGuide, generateTest, sendChatMessage, submitTest, uploadFile } from '../api';

const WorkspaceContext = createContext(null);

export function useWorkspace() {
  return useContext(WorkspaceContext);
}

const tabs = [
  { to: 'study', label: 'Study Mode', icon: BrainCircuit },
  { to: 'doubts', label: 'Doubt Mode', icon: MessageSquareWarning },
  { to: 'tests', label: 'Test Mode', icon: BookCopy },
];

export default function WorkspaceLayout() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [subject, setSubject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [tests, setTests] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [guideLoading, setGuideLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState('');

  const loadWorkspace = async () => {
    try {
      setLoading(true);
      const [{ data: subjectData }, { data: history }, { data: testData }] = await Promise.all([
        fetchSubject(subjectId),
        fetchChatHistory(subjectId),
        fetchTests(subjectId),
      ]);
      setSubject(subjectData);
      setMessages(history);
      setTests(testData);
      setActiveTest(testData[0] || null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load this workspace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [subjectId]);

  const handleUpload = async (file) => {
    try {
      setUploading(true);
      setError('');
      const formData = new FormData();
      formData.append('file', file);
      await uploadFile(subjectId, formData);
      await loadWorkspace();
    } catch (err) {
      setError(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleChatSend = async (message) => {
    try {
      setChatLoading(true);
      setMessages((current) => [...current, { role: 'user', content: message }]);
      const { data } = await sendChatMessage(subjectId, message);
      setMessages(data.chat.messages);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send message');
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateGuide = async (payload) => {
    try {
      setGuideLoading(true);
      const { data } = await generateStudyGuide(subjectId, payload);
      setSubject((current) => ({ ...current, lastStudyGuide: data.studyGuide }));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to generate study guide');
    } finally {
      setGuideLoading(false);
    }
  };

  const handleGenerateTest = async (payload) => {
    try {
      setTestLoading(true);
      const { data } = await generateTest(subjectId, payload);
      setTests((current) => [data, ...current]);
      setActiveTest(data);
      setResult(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to generate test');
    } finally {
      setTestLoading(false);
    }
  };

  const handleSubmitTest = async (testId, answers) => {
    try {
      setSubmitLoading(true);
      const { data } = await submitTest(subjectId, testId, answers);
      setResult(data);
      await loadWorkspace();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit test');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      setDeletingFileId(fileId);
      await deleteSubjectFile(subjectId, fileId);
      await loadWorkspace();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete file');
    } finally {
      setDeletingFileId('');
    }
  };

  const stats = useMemo(() => {
    if (!subject) return [];
    return [
      { label: 'Files', value: subject.files?.length || 0 },
      { label: 'Chunks', value: `${Math.max(1, Math.round((subject.stats?.totalCharacters || 0) / 1000))}k` },
      { label: 'Tests', value: tests.length },
    ];
  }, [subject, tests]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center rounded-[2rem] border border-white/10 bg-white/5 text-slate-300">
        Loading workspace...
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="rounded-[2rem] border border-rose-300/20 bg-rose-300/10 p-6 text-rose-100">
        Workspace not found.
      </div>
    );
  }

  const contextValue = {
    subject,
    messages,
    tests,
    activeTest,
    result,
    error,
    uploading,
    chatLoading,
    guideLoading,
    testLoading,
    submitLoading,
    deletingFileId,
    setActiveTest,
    handleUpload,
    handleDeleteFile,
    handleChatSend,
    handleGenerateGuide,
    handleGenerateTest,
    handleSubmitTest,
  };

  return (
    <WorkspaceContext.Provider value={contextValue}>
      <div className="grid gap-6 pb-10 xl:grid-cols-[92px_minmax(0,1fr)]">
        <aside className="group hidden rounded-[2rem] border border-white/10 bg-slate-950/35 p-3 backdrop-blur xl:block">
          <div className="flex h-full flex-col">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-100">
              <Files size={20} />
            </div>
            <div className="space-y-3 overflow-hidden transition-all duration-300 group-hover:w-[21rem] group-hover:pr-2">
              {(subject.files || []).length === 0 ? (
                <div className="w-0 overflow-hidden group-hover:w-[19rem]">
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                    Upload documents to see them here.
                  </div>
                </div>
              ) : (
                subject.files.map((file) => (
                  <div key={file._id} className="w-0 overflow-hidden group-hover:w-[19rem]">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">{file.name}</p>
                          <p className="mt-1 text-xs text-slate-400">{file.type}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteFile(file._id)}
                          disabled={deletingFileId === file._id}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-rose-400/10 hover:text-rose-100 disabled:opacity-50"
                          title="Delete file"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <section className="rounded-[2.2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft size={16} />
                  Back to workspaces
                </button>

                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-cyan-200">Workspace</p>
                  <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">{subject.name}</h2>
                  <p className="mt-3 max-w-3xl text-sm text-slate-300">
                    {subject.description || 'Study, clear doubts, and practice tests in separate focused pages.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {stats.map((item) => (
                  <div key={item.label} className="rounded-[1.4rem] border border-white/10 bg-slate-950/45 px-5 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                    <p className="mt-1 text-2xl font-semibold text-white">{item.value}</p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-200 text-slate-950 transition hover:bg-emerald-100 disabled:opacity-60"
                  disabled={uploading}
                  title="Upload file"
                >
                  <Upload size={18} />
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) handleUpload(file);
                    event.target.value = '';
                  }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {tabs.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive ? 'bg-emerald-200 text-slate-950 shadow-[0_12px_30px_rgba(167,243,208,0.22)]' : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={16} />
                  {label}
                  <ChevronRight size={14} />
                </NavLink>
              ))}
            </div>
          </section>

          {error && (
            <div className="rounded-[1.6rem] border border-rose-300/20 bg-rose-300/10 px-5 py-4 text-sm text-rose-100">
              {error}
            </div>
          )}

          <Outlet />
        </div>
      </div>
    </WorkspaceContext.Provider>
  );
}
