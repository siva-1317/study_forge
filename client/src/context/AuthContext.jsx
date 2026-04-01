import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const rawUser = localStorage.getItem('user');
    return rawUser ? JSON.parse(rawUser) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.getProfile();
        setUser((currentUser) => ({
          ...currentUser,
          ...data,
          token: currentUser?.token,
        }));
      } catch (error) {
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const persistUser = (nextUser) => {
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const login = async (payload) => {
    const { data } = await api.login(payload);
    persistUser(data);
  };

  const register = async (payload) => {
    const { data } = await api.register(payload);
    persistUser(data);
  };

  const saveSettings = async (settings) => {
    const { data } = await api.updateSettings(settings);
    setUser((currentUser) => {
      const nextUser = {
        ...currentUser,
        settings: data.settings,
      };
      localStorage.setItem('user', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, saveSettings }}>
      {children}
    </AuthContext.Provider>
  );
}
