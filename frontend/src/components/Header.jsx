import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Search,
  PlusCircle,
  User,
  LogOut,
  Heart,
  Inbox,
  MessageSquare,
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({
  searchQuery = '',
  onSearchChange,
  onOpenSellModal,
  onOpenActivity,
  wishlistCount = 0,
  incomingCount = 0,
}) {
  const { user, isAuthenticated, isAdmin, backendOnline, openAuthModal, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSellClick = () => {
    setMobileOpen(false);
    setDropdownOpen(false);
    onOpenSellModal?.();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center shadow-sm group-hover:bg-navy-800 transition">
              <BookOpen className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="leading-tight">
              <span className="font-display text-lg font-extrabold tracking-tight text-navy-900">
                Book<span className="text-emerald-600">Bridge</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-500 -mt-0.5 tracking-wide">
                Reuse Books. Share Knowledge.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/" className={`hover:text-navy-900 transition ${isHome ? 'text-navy-900 font-semibold' : ''}`}>
              Home
            </Link>
            <a href="/#browse-books" className="hover:text-navy-900 transition">
              Browse Books
            </a>
            <button onClick={handleSellClick} className="hover:text-navy-900 transition">
              Sell a Book
            </button>
            <a href="/#how-it-works" className="hover:text-navy-900 transition">
              How It Works
            </a>
          </nav>

          {/* Compact Header Search */}
          {isHome && onSearchChange && (
            <div className="hidden md:flex flex-1 max-w-xs lg:max-w-sm relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search title, author, ISBN..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-100 border border-transparent rounded-full focus:bg-white focus:border-navy-300 focus:ring-2 focus:ring-navy-100 outline-none transition"
              />
            </div>
          )}

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {!backendOnline && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80"
                title="Running with local mock catalog data because the Spring Boot backend is not connected."
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Demo Data
              </span>
            )}

            {!isAuthenticated ? (
              <>
                <button
                  onClick={() => openAuthModal('login', 'Sign in to reserve, sell, donate, or exchange books.')}
                  className="px-3.5 py-1.5 text-sm font-semibold text-navy-800 hover:bg-slate-100 rounded-lg transition"
                >
                  Login
                </button>
                <button
                  onClick={() => openAuthModal('register', 'Create your free student account to get started.')}
                  className="px-3.5 py-1.5 text-sm font-semibold bg-navy-900 text-white hover:bg-navy-800 rounded-lg shadow-sm transition"
                >
                  Register
                </button>
                <Link
                  to="/admin"
                  className="p-2 text-slate-400 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition"
                  title="Admin Portal"
                  aria-label="Admin Portal"
                >
                  <ShieldCheck className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSellClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg shadow-sm transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  List Book
                </button>

                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen((o) => !o)}
                    className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-semibold text-navy-900 max-w-[110px] truncate">
                      {user.name?.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200/80 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-sm font-bold text-navy-900 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.college}</p>
                      </div>

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenActivity?.('listings');
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                      >
                        <Package className="w-4 h-4 text-navy-600" />
                        My Listings
                      </button>
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenActivity?.('requests');
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2.5">
                          <Inbox className="w-4 h-4 text-navy-600" />
                          Requests & Handovers
                        </span>
                        {incomingCount > 0 && (
                          <span className="px-1.5 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-700 rounded-full">
                            {incomingCount}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenActivity?.('wishlist');
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="w-4 h-4 text-rose-500" />
                          Wishlist
                        </span>
                        {wishlistCount > 0 && (
                          <span className="text-xs font-semibold text-slate-500">{wishlistCount}</span>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenActivity?.('messages');
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                      >
                        <MessageSquare className="w-4 h-4 text-sky-600" />
                        Messages
                      </button>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-left text-sm font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Console
                        </Link>
                      )}

                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            logout();
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 py-4 space-y-3">
            {isHome && onSearchChange && (
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search title, author, ISBN..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 rounded-lg outline-none focus:ring-2 focus:ring-navy-200"
                />
              </div>
            )}
            <div className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              <Link to="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50">
                Home
              </Link>
              <a href="/#browse-books" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50">
                Browse Books
              </a>
              <button onClick={handleSellClick} className="text-left px-3 py-2 rounded-lg hover:bg-slate-50">
                Sell a Book
              </button>
              <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50">
                How It Works
              </a>
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-500">
                Admin Portal
              </Link>
            </div>
            {!isAuthenticated ? (
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('login', 'Sign in to continue.');
                  }}
                  className="flex-1 py-2 text-sm font-semibold border border-slate-200 rounded-lg text-navy-900"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('register', 'Create your student account.');
                  }}
                  className="flex-1 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg"
                >
                  Register
                </button>
              </div>
            ) : (
              <div className="space-y-1 pt-2 border-t border-slate-100">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenActivity?.('requests');
                  }}
                  className="w-full px-3 py-2 text-left text-sm font-semibold text-navy-900 rounded-lg hover:bg-slate-50 flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  {user.name} — Activity & Messages
                </button>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-rose-600 rounded-lg hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
