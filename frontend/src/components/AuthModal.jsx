import { useState, useEffect } from 'react';
import { X, Lock, Mail, User, GraduationCap, MapPin, ShieldCheck, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModal, closeAuthModal, login, register, backendOnline } = useAuth();
  const [mode, setMode] = useState(authModal.mode || 'login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: 'Aditya Engineering College',
    city: 'Rajahmundry',
    department: 'CSE',
    semester: '4th Semester',
  });

  useEffect(() => {
    if (authModal.open) {
      setMode(authModal.mode || 'login');
      setError('');
    }
  }, [authModal.open, authModal.mode]);

  if (!authModal.open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        if (!form.name.trim() || !form.college.trim() || !form.city.trim()) {
          throw new Error('Please fill in all required student profile fields.');
        }
        if (form.password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await register(form);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFillDemo = (email) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password: 'demo-password' }));
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-navy-900 px-6 py-5 text-white flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">
              {mode === 'login' ? 'Sign in to BookBridge' : 'Join BookBridge'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              {authModal.reason || 'Login is required to reserve, message, or list books.'}
            </p>
          </div>
          <button
            onClick={closeAuthModal}
            className="text-slate-300 hover:text-white p-1 rounded-lg transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 text-sm font-semibold">
          <button
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-3 transition ${
              mode === 'login' ? 'text-navy-900 border-b-2 border-emerald-600 bg-slate-50/60' : 'text-slate-500'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-3 transition ${
              mode === 'register' ? 'text-navy-900 border-b-2 border-emerald-600 bg-slate-50/60' : 'text-slate-500'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 max-h-[75vh] overflow-y-auto">
          {!backendOnline && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800 space-y-2">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  <strong>Demo Mode:</strong> Backend API is offline. Sign-in uses local browser sessions only.
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pl-6">
                <button
                  type="button"
                  onClick={() => quickFillDemo('aarav@student.bookbridge.local')}
                  className="px-2 py-1 bg-white border border-amber-300 rounded-md font-semibold hover:bg-amber-100 transition"
                >
                  Student: Aarav
                </button>
                <button
                  type="button"
                  onClick={() => quickFillDemo('priya@student.bookbridge.local')}
                  className="px-2 py-1 bg-white border border-amber-300 rounded-md font-semibold hover:bg-amber-100 transition"
                >
                  Student: Priya
                </button>
                <button
                  type="button"
                  onClick={() => quickFillDemo('admin@bookbridge.local')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-amber-300 rounded-md font-semibold hover:bg-amber-100 transition"
                >
                  <ShieldCheck className="w-3 h-3" /> Demo Admin
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Ananya Krishnan"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 focus:ring-2 focus:ring-navy-100 outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 focus:ring-2 focus:ring-navy-100 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 focus:ring-2 focus:ring-navy-100 outline-none"
              />
            </div>
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">College</label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={form.college}
                      onChange={(e) => setForm({ ...form, college: e.target.value })}
                      className="w-full pl-9 pr-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full pl-9 pr-2.5 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 outline-none"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                  <input
                    type="text"
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-navy-900 hover:bg-navy-800 text-white font-semibold rounded-lg text-sm shadow-sm transition disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In & Continue'
              : 'Create Student Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
