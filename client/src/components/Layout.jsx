import {
  BookOpenText,
  BrainCircuit,
  LogOut,
  Moon,
  PanelLeftOpen,
  PanelsTopLeft,
  Settings as SettingsIcon,
  SunMedium,
} from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createSubject } from '../api';
import CreateWorkspaceModal from './CreateWorkspaceModal';

const navItems = [
  { to: '/dashboard', label: 'Workspaces', icon: PanelsTopLeft },
  { to: '/settings', label: 'Tutor Settings', icon: SettingsIcon },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('study-forge-theme') || 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('study-forge-theme', theme);
  }, [theme]);

  const surfaceClasses = useMemo(() => ({
    shell: theme === 'dark'
      ? 'min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.18),_transparent_35%),linear-gradient(180deg,_#07111f_0%,_#0d1b2a_100%)] text-slate-100'
      : 'min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.10),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_30%),linear-gradient(180deg,_#eff6ff_0%,_#dbeafe_100%)] text-slate-900',
    sidebar: theme === 'dark'
      ? 'border-white/10 bg-slate-950/75'
      : 'border-slate-300/70 bg-white/85',
    hero: theme === 'dark'
      ? 'border-emerald-300/20 bg-gradient-to-br from-emerald-300/15 via-transparent to-cyan-300/10'
      : 'border-emerald-400/20 bg-gradient-to-br from-emerald-100 via-white to-cyan-100',
    subCard: theme === 'dark'
      ? 'border-white/10 bg-white/5'
      : 'border-slate-200 bg-slate-50/90',
    logout: theme === 'dark'
      ? 'border-white/10 bg-white/5 text-slate-200 hover:bg-rose-400/10 hover:text-white'
      : 'border-slate-200 bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-600',
    activeNav: theme === 'dark'
      ? 'bg-emerald-200 !text-slate-950 shadow-[0_10px_30px_rgba(167,243,208,0.25)]'
      : 'bg-slate-900 !text-white shadow-[0_10px_30px_rgba(15,23,42,0.18)]',
    inactiveNav: theme === 'dark'
      ? 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
      : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    profileIcon: theme === 'dark'
      ? 'bg-cyan-400/15 text-cyan-100'
      : 'bg-cyan-100 text-cyan-700',
    heroIcon: theme === 'dark'
      ? 'bg-emerald-300/15 text-emerald-200'
      : 'bg-emerald-100 text-emerald-700',
  }), [theme]);

  const openCreateModal = () => setShowCreateModal(true);
  const inWorkspace = location.pathname.startsWith('/workspace/');

  const createWorkspace = async (payload) => {
    setCreating(true);
    try {
      const { data } = await createSubject(payload);
      setShowCreateModal(false);
      window.location.href = `/workspace/${data._id}/study`;
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={surfaceClasses.shell}>
      <div className="mx-auto flex min-h-screen gap-4 px-4 py-4 md:px-6">
        {!inWorkspace && (
        <aside className={`${sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 md:translate-x-0 md:opacity-100'} fixed inset-y-4 left-4 z-30 w-[290px] rounded-[2rem] border p-5 backdrop-blur-xl transition md:sticky md:top-4 md:h-[calc(100vh-2rem)] md:w-80 ${surfaceClasses.sidebar}`}>
          <div className={`rounded-[1.5rem] border p-5 ${surfaceClasses.hero}`}>
            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${surfaceClasses.heroIcon}`}>
              <BrainCircuit />
            </div>
            <p className={`text-xs uppercase tracking-[0.35em] ${theme === 'dark' ? 'text-emerald-200/80' : 'text-emerald-700'}`}>Study Forge</p>
            <h1 className={`mt-2 text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Your AI subject studio</h1>
            <p className={`mt-3 text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
              Organized workspaces, guided studying, clearer doubts, and exam practice from your own material.
            </p>
          </div>

          <div className="mt-6 space-y-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive ? surfaceClasses.activeNav : surfaceClasses.inactiveNav
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm transition ${surfaceClasses.subCard} ${theme === 'dark' ? 'text-slate-200 hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'}`}
          >
            {theme === 'dark' ? <SunMedium size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          </button>

          <div className={`mt-6 rounded-[1.5rem] border p-4 ${surfaceClasses.subCard}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${surfaceClasses.profileIcon}`}>
                <BookOpenText size={20} />
              </div>
              <div>
                <p className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.name}</p>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{user?.email}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm transition ${surfaceClasses.logout}`}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </aside>
        )}

        <div className="flex-1">
          {!inWorkspace && (
          <div className="mb-4 md:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen((value) => !value)}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition ${surfaceClasses.subCard} ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}
            >
              <PanelLeftOpen size={18} />
            </button>
          </div>
          )}

          <main>
            <Outlet context={{ openCreateModal, theme }} />
          </main>
        </div>
      </div>

      <CreateWorkspaceModal
        open={showCreateModal}
        loading={creating}
        onClose={() => setShowCreateModal(false)}
        onCreate={createWorkspace}
        theme={theme}
      />
    </div>
  );
}
