import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient, checkBackendHealth } from '../services/api';
import { loadDemoStore, nextId, saveDemoStore } from '../services/demoStore';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);
const USER_KEY = 'bookbridge_user';
const TOKEN_KEY = 'bookbridge_token';

export function AuthProvider({ children }) {
  const { showToast } = useToast();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [backendOnline, setBackendOnline] = useState(false);
  const [checkingBackend, setCheckingBackend] = useState(true);
  const [authModal, setAuthModal] = useState({
    open: false,
    mode: 'login',
    reason: '',
    onSuccess: null,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      const online = await checkBackendHealth();
      if (!active) return;
      setBackendOnline(online);
      setCheckingBackend(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistSession = useCallback((userData, token) => {
    setUser(userData);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal({ open: false, mode: 'login', reason: '', onSuccess: null });
  }, []);

  const openAuthModal = useCallback((mode = 'login', reason = '', onSuccess = null) => {
    setAuthModal({ open: true, mode, reason, onSuccess });
  }, []);

  /**
   * Action gating helper:
   * If authenticated, executes immediately.
   * Otherwise opens Login/Register modal and resumes the exact action after success.
   */
  const requireAuth = useCallback(
    (reason, actionFn) => {
      if (user) {
        actionFn(user);
        return true;
      }
      openAuthModal('login', reason, actionFn);
      return false;
    },
    [user, openAuthModal]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();

      if (backendOnline) {
        const res = await apiClient.post('/auth/login', { email: cleanEmail, password });
        const { token, user: loggedUser } = res.data;
        persistSession(loggedUser, token);
        showToast(`Welcome back, ${loggedUser.name}!`, 'success');
        const callback = authModal.onSuccess;
        closeAuthModal();
        if (callback) setTimeout(() => callback(loggedUser), 60);
        return loggedUser;
      }

      // Demo mode login (clearly labeled as local session)
      const store = loadDemoStore();
      let found = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!found) {
        throw new Error(
          'Backend is offline. Use a demo account email (e.g. aarav@student.bookbridge.local) or register a new demo student account.'
        );
      }
      if (found.status === 'SUSPENDED') {
        throw new Error('This account has been suspended by an administrator.');
      }
      persistSession(found, `demo-token-${found.id}`);
      showToast(`Signed in to Demo Mode as ${found.name}. Actions are stored locally.`, 'info');
      const callback = authModal.onSuccess;
      closeAuthModal();
      if (callback) setTimeout(() => callback(found), 60);
      return found;
    },
    [backendOnline, persistSession, showToast, authModal.onSuccess, closeAuthModal]
  );

  const register = useCallback(
    async (payload) => {
      const cleanEmail = payload.email.trim().toLowerCase();

      if (backendOnline) {
        const res = await apiClient.post('/auth/register', { ...payload, email: cleanEmail });
        const { token, user: newUser } = res.data;
        persistSession(newUser, token);
        showToast(`Account created! Welcome to BookBridge, ${newUser.name}.`, 'success');
        const callback = authModal.onSuccess;
        closeAuthModal();
        if (callback) setTimeout(() => callback(newUser), 60);
        return newUser;
      }

      // Demo mode registration
      const store = loadDemoStore();
      if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error('An account with this email already exists in Demo Mode.');
      }
      const newUser = {
        id: nextId(store.users),
        name: payload.name.trim(),
        email: cleanEmail,
        role: 'STUDENT',
        college: payload.college.trim(),
        city: payload.city.trim(),
        department: payload.department?.trim() || 'General',
        semester: payload.semester?.trim() || '1st Semester',
        status: 'ACTIVE',
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      store.users.push(newUser);
      saveDemoStore(store);
      persistSession(newUser, `demo-token-${newUser.id}`);
      showToast(`Demo account created for ${newUser.name} (local browser session).`, 'info');
      const callback = authModal.onSuccess;
      closeAuthModal();
      if (callback) setTimeout(() => callback(newUser), 60);
      return newUser;
    },
    [backendOnline, persistSession, showToast, authModal.onSuccess, closeAuthModal]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    showToast('You have been signed out.', 'info');
  }, [showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        backendOnline,
        checkingBackend,
        authModal,
        openAuthModal,
        closeAuthModal,
        requireAuth,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
