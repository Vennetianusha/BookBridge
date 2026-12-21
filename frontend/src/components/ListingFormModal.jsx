import { useEffect, useState } from 'react';
import { X, Upload, BookPlus } from 'lucide-react';
import { CATEGORIES, CONDITIONS, COURSES, LISTING_TYPES } from '../data/mockBooks';

const LOCAL_COVER_OPTIONS = [
  { label: 'Default Cover', path: '/images/placeholders/book-placeholder.svg' },
  { label: 'Algorithms', path: '/images/books/algorithms.svg' },
  { label: 'Operating Systems', path: '/images/books/operating-systems.svg' },
  { label: 'DBMS', path: '/images/books/database-systems.svg' },
  { label: 'Computer Networks', path: '/images/books/computer-networks.svg' },
  { label: 'Discrete Math', path: '/images/books/discrete-mathematics.svg' },
  { label: 'Digital Logic', path: '/images/books/digital-logic.svg' },
  { label: 'Thermodynamics', path: '/images/books/thermodynamics.svg' },
  { label: 'Structural Analysis', path: '/images/books/structural-analysis.svg' },
  { label: 'Java Programming', path: '/images/books/java-complete.svg' },
  { label: 'Python', path: '/images/books/python-crash.svg' },
  { label: 'GATE CS', path: '/images/books/gate-cs.svg' },
];

export default function ListingFormModal({ open, editingBook, currentUser, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    edition: '',
    category: 'Computer Science',
    course: 'B.Tech CSE',
    semester: '3rd Semester',
    condition: 'Good',
    originalPrice: '',
    sellingPrice: '',
    listingType: 'SELL',
    college: currentUser?.college || '',
    city: currentUser?.city || '',
    description: '',
    conditionNotes: '',
    image: LOCAL_COVER_OPTIONS[0].path,
  });

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title || '',
        author: editingBook.author || '',
        isbn: editingBook.isbn || '',
        edition: editingBook.edition || '',
        category: editingBook.category || 'Computer Science',
        course: editingBook.course || 'B.Tech CSE',
        semester: editingBook.semester || '3rd Semester',
        condition: editingBook.condition || 'Good',
        originalPrice: editingBook.originalPrice ?? '',
        sellingPrice: editingBook.sellingPrice ?? '',
        listingType: editingBook.listingType || 'SELL',
        college: editingBook.college || currentUser?.college || '',
        city: editingBook.city || currentUser?.city || '',
        description: editingBook.description || '',
        conditionNotes: editingBook.conditionNotes || '',
        image: editingBook.image || LOCAL_COVER_OPTIONS[0].path,
      });
    } else if (open) {
      setForm({
        title: '',
        author: '',
        isbn: '',
        edition: '',
        category: 'Computer Science',
        course: 'B.Tech CSE',
        semester: '3rd Semester',
        condition: 'Good',
        originalPrice: '',
        sellingPrice: '',
        listingType: 'SELL',
        college: currentUser?.college || 'Aditya Engineering College',
        city: currentUser?.city || 'Rajahmundry',
        description: '',
        conditionNotes: '',
        image: LOCAL_COVER_OPTIONS[0].path,
      });
    }
  }, [editingBook, open, currentUser]);

  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      originalPrice: Number(form.originalPrice || 0),
      sellingPrice: form.listingType === 'SELL' ? Number(form.sellingPrice || 0) : 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        <div className="sticky top-0 z-10 bg-navy-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookPlus className="w-5 h-5 text-emerald-400" />
            <h2 className="font-display text-lg font-bold">
              {editingBook ? 'Edit Book Listing' : 'List a Book on BookBridge'}
            </h2>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white p-1" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Book Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Data Structures Using C"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:border-navy-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Author *</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                placeholder="e.g., Reema Thareja"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-navy-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Edition</label>
              <input
                type="text"
                value={form.edition}
                onChange={(e) => setForm({ ...form, edition: e.target.value })}
                placeholder="e.g., 2nd Edition"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-navy-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ISBN (optional)</label>
              <input
                type="text"
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                placeholder="978..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-navy-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Listing Type *</label>
              <select
                value={form.listingType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    listingType: e.target.value,
                    sellingPrice: e.target.value === 'SELL' ? form.sellingPrice : 0,
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none bg-white focus:border-navy-400"
              >
                {LISTING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === 'DONATE' ? 'DONATE (Free)' : t === 'EXCHANGE' ? 'EXCHANGE (Swap)' : 'SELL'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none bg-white"
              >
                {CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course *</label>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none bg-white"
              >
                {COURSES.filter((c) => c !== 'All Courses').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
              <input
                type="text"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                placeholder="e.g., 3rd Semester"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Condition *</label>
              <select
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none bg-white"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Original Price (₹)</label>
              <input
                type="number"
                min="0"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                placeholder="e.g., 850"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Selling Price (₹) {form.listingType !== 'SELL' && '(₹0 for Donate/Exchange)'}
              </label>
              <input
                type="number"
                min="0"
                disabled={form.listingType !== 'SELL'}
                required={form.listingType === 'SELL'}
                value={form.listingType === 'SELL' ? form.sellingPrice : 0}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                placeholder="e.g., 320"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">College *</label>
              <input
                type="text"
                required
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Share helpful details about markings, chapters covered, or preferred exchange books..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none resize-none focus:border-navy-400"
              />
            </div>

            {/* Cover Selector / Upload */}
            <div className="sm:col-span-2 flex flex-col sm:flex-row gap-4 items-start bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <img
                src={form.image}
                alt="Cover preview"
                className="w-16 h-22 object-cover rounded-md shadow-sm border border-slate-200 bg-white shrink-0"
              />
              <div className="flex-1 space-y-2 w-full">
                <label className="block text-xs font-semibold text-slate-700">
                  Choose Local Demo Cover or Upload Photo
                </label>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={LOCAL_COVER_OPTIONS.some((o) => o.path === form.image) ? form.image : ''}
                    onChange={(e) => e.target.value && setForm({ ...form, image: e.target.value })}
                    className="flex-1 min-w-[160px] px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white outline-none"
                  >
                    <option value="">Custom uploaded image</option>
                    {LOCAL_COVER_OPTIONS.map((opt) => (
                      <option key={opt.path} value={opt.path}>{opt.label}</option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-100 transition">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition"
            >
              {editingBook ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
