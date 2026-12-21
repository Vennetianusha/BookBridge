import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  BookOpen,
  Clock,
  CheckCircle2,
  Flag,
  ArrowLeft,
  Lock,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR, getStatusMeta } from '../utils/formatters';

export default function AdminPage() {
  const { user, isAdmin, openAuthModal, backendOnline, logout } = useAuth();
  const {
    listings,
    users,
    transactions,
    reports,
    adminUpdateListingStatus,
    adminToggleUserStatus,
    adminResolveReport,
  } = useMarketplace();

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg max-w-md w-full p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-emerald-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900">Admin Access Required</h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            {user
              ? `You are signed in as ${user.name} (${user.role}). Only administrators can access moderation and platform analytics.`
              : 'This route is protected by role-based access control. Sign in with an ADMIN account to continue.'}
          </p>
          {!backendOnline && (
            <p className="text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded-lg px-3 py-2">
              In Demo Mode, click Login and choose <strong>Demo Admin</strong> (<code>admin@bookbridge.local</code>).
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              onClick={() => openAuthModal('login', 'Sign in with an ADMIN account to access the console.')}
              className="flex-1 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-xl transition"
            >
              Admin Sign In
            </button>
            <Link
              to="/"
              className="flex-1 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold rounded-xl transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalStudents = users.filter((u) => u.role === 'STUDENT').length;
  const availableCount = listings.filter((l) => l.status === 'AVAILABLE').length;
  const reservedCount = listings.filter((l) => l.status === 'RESERVED').length;
  const completedCount = transactions.filter((t) => t.status === 'COMPLETED').length;
  const openReportsCount = reports.filter((r) => r.status === 'OPEN').length;

  // Simple category breakdown for visual bar chart
  const categoryCounts = listings.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  const categoryEntries = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(...categoryEntries.map(([, c]) => c), 1);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-navy-950 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-display text-base font-extrabold leading-tight">BookBridge Admin Console</h1>
              <p className="text-[11px] text-slate-400">
                {backendOnline ? 'Live Backend API' : 'Demo Mode — Local Browser Data'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Marketplace
            </Link>
            <button
              onClick={logout}
              className="px-3 py-1.5 text-xs font-semibold bg-navy-800 hover:bg-navy-700 rounded-lg transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[
            { label: 'Students', value: totalStudents, icon: Users, color: 'text-sky-600 bg-sky-50' },
            { label: 'Total Listings', value: listings.length, icon: BookOpen, color: 'text-navy-700 bg-navy-50' },
            { label: 'Available', value: availableCount, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Reserved', value: reservedCount, icon: Clock, color: 'text-amber-600 bg-amber-50' },
            { label: 'Completed', value: completedCount, icon: ShieldCheck, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'Open Reports', value: openReportsCount, icon: Flag, color: 'text-rose-600 bg-rose-50' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 ${color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-display text-2xl font-extrabold text-navy-900">{value}</p>
              <p className="text-xs text-slate-500 font-medium">{label}</p>
            </div>
          ))}
        </section>

        {/* Chart + Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="font-display text-base font-bold text-navy-900 mb-4">Listings by Category</h2>
            <div className="space-y-3">
              {categoryEntries.map(([cat, count]) => (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{cat}</span>
                    <span className="font-bold text-navy-900">{count}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-navy-800 to-emerald-500 rounded-full"
                      style={{ width: `${(count / maxCat) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="font-display text-base font-bold text-navy-900 mb-4">Reported Listings</h2>
            <div className="space-y-3">
              {reports.length === 0 ? (
                <p className="text-xs text-slate-400">No reports submitted.</p>
              ) : (
                reports.map((rep) => (
                  <div key={rep.id} className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-navy-900">{rep.listingTitle}</p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          rep.status === 'OPEN' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{rep.reason}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400">Reported by {rep.reporterName}</span>
                      {rep.status === 'OPEN' && (
                        <button
                          onClick={() => adminResolveReport(rep.id)}
                          className="text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-navy-900">Registered Users</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">College</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3 font-semibold text-navy-900">{u.name}</td>
                    <td className="px-6 py-3 text-slate-600 text-xs">{u.email}</td>
                    <td className="px-6 py-3 text-slate-600 text-xs">{u.college}</td>
                    <td className="px-6 py-3 text-xs font-bold">{u.role}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.status === 'SUSPENDED'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {u.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => adminToggleUserStatus(u.id)}
                          className="text-xs font-semibold text-navy-700 hover:text-rose-600 transition"
                        >
                          {u.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* All Listings Moderation Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-navy-900">All Book Listings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Book</th>
                  <th className="px-6 py-3">Seller</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((item) => {
                  const meta = getStatusMeta(item.status);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3 font-semibold text-navy-900">{item.title}</td>
                      <td className="px-6 py-3 text-xs text-slate-600">{item.sellerName}</td>
                      <td className="px-6 py-3 text-xs font-bold">{item.listingType}</td>
                      <td className="px-6 py-3 text-xs font-semibold">
                        {item.listingType === 'EXCHANGE' ? 'Swap' : formatINR(item.sellingPrice)}
                      </td>
                      <td className="px-6 py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.classes}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right">
                        {item.status === 'REMOVED' ? (
                          <button
                            onClick={() => adminUpdateListingStatus(item.id, 'AVAILABLE')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Restore
                          </button>
                        ) : (
                          <button
                            onClick={() => adminUpdateListingStatus(item.id, 'REMOVED')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
