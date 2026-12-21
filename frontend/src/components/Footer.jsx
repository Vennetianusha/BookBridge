import { Link } from 'react-router-dom';
import { BookOpen, Github, Mail, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 mt-16 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-navy-800 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="font-display text-lg font-extrabold text-white">
                Book<span className="text-emerald-400">Bridge</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Reuse Books. Share Knowledge. Connecting nearby students to buy, sell, donate, and exchange pre-owned academic textbooks affordably.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="/#browse-books" className="hover:text-emerald-400 transition">Browse Books</a></li>
              <li><a href="/#categories" className="hover:text-emerald-400 transition">Categories</a></li>
              <li><a href="/#how-it-works" className="hover:text-emerald-400 transition">How It Works</a></li>
              <li><Link to="/admin" className="hover:text-emerald-400 transition inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Information</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="/#impact" className="hover:text-emerald-400 transition">About BookBridge</a></li>
              <li><span className="text-slate-500">Privacy Policy (MVP)</span></li>
              <li><span className="text-slate-500">Terms of Reuse</span></li>
              <li><span className="text-slate-500">No Online Payment Gateway</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Connect</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>contact@bookbridge.example</span>
              </li>
              <li>
                <a
                  href="https://github.com/Vennetianusha/BookBridge"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-emerald-400 transition"
                >
                  <Github className="w-4 h-4 text-emerald-400" />
                  <span>GitHub Repository</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} BookBridge. Built as a B.Tech CSE Java Full Stack Portfolio MVP.</p>
          <p>Sample data shown when backend API is offline.</p>
        </div>
      </div>
    </footer>
  );
}
