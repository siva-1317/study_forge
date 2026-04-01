import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';
import WorkspaceLayout from './pages/WorkspaceLayout';
import WorkspaceStudy from './pages/WorkspaceStudy';
import WorkspaceDoubts from './pages/WorkspaceDoubts';
import WorkspaceTests from './pages/WorkspaceTests';
import './App.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07111f] text-white flex items-center justify-center">
        <div className="flex items-center gap-4 rounded-full border border-white/10 bg-white/5 px-6 py-4 backdrop-blur">
          <span className="h-3 w-3 animate-pulse rounded-full bg-cyan-400" />
          <span className="text-sm uppercase tracking-[0.3em] text-slate-300">Loading Study Forge</span>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={(
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            )}
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="workspace/:subjectId" element={<WorkspaceLayout />}>
              <Route index element={<Navigate to="study" replace />} />
              <Route path="study" element={<WorkspaceStudy />} />
              <Route path="doubts" element={<WorkspaceDoubts />} />
              <Route path="tests" element={<WorkspaceTests />} />
            </Route>
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
