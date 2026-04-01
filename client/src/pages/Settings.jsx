import { Globe2, Layers3, Save, ScrollText } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, saveSettings } = useAuth();
  const [form, setForm] = useState({
    explanationStyle: user?.settings?.explanationStyle || 'Intermediate',
    depthPreference: user?.settings?.depthPreference || 'Balanced',
    languagePreference: user?.settings?.languagePreference || 'English',
    outputFormat: user?.settings?.outputFormat || 'Bullet Points',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await saveSettings(form);
      setMessage('Tutor settings updated successfully.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      key: 'explanationStyle',
      label: 'Explanation style',
      icon: ScrollText,
      options: ['Beginner', 'Intermediate', 'Exam-Focused'],
    },
    {
      key: 'depthPreference',
      label: 'Depth preference',
      icon: Layers3,
      options: ['Quick', 'Balanced', 'Deep'],
    },
    {
      key: 'languagePreference',
      label: 'Language',
      icon: Globe2,
      options: ['English', 'Hindi', 'Tamil', 'Telugu'],
    },
    {
      key: 'outputFormat',
      label: 'Output format',
      icon: Save,
      options: ['Summary', 'Bullet Points', 'Detailed'],
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <section className="rounded-[2.2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-200">Settings</p>
        <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Customize how your tutor behaves</h2>
        <p className="mt-3 max-w-3xl text-sm text-slate-300">
          These preferences shape explanations, revision notes, and exam-focused responses across every subject workspace.
        </p>
      </section>

      <form onSubmit={handleSave} className="grid gap-6 md:grid-cols-2">
        {fields.map(({ key, label, icon: Icon, options }) => (
          <div key={key} className="rounded-[2rem] border border-white/10 bg-slate-950/35 p-6 backdrop-blur">
            <div className="flex items-center gap-3 text-cyan-100">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/10">
                <Icon size={18} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">{label}</p>
                <h3 className="mt-1 text-lg font-semibold text-white">{form[key]}</h3>
              </div>
            </div>
            <div className="mt-5 grid gap-3">
              {options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, [key]: option }))}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                    form[key] === option
                      ? 'border-emerald-300/30 bg-emerald-300/10 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-2xl bg-white px-6 py-3 text-sm font-medium text-slate-950 transition hover:bg-emerald-200 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save preferences'}
          </button>
          {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
        </div>
      </form>
    </div>
  );
}
