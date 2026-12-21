import { useState } from 'react';
import {
  X,
  MapPin,
  GraduationCap,
  Heart,
  Flag,
  CheckCircle2,
  ArrowRightLeft,
  Gift,
  ShoppingBag,
  User,
  Info,
} from 'lucide-react';
import {
  formatINR,
  getDiscountPercent,
  getListingTypeMeta,
  getStatusMeta,
  formatShortDate,
} from '../utils/formatters';

export default function BookDetailsModal({
  book,
  wishlisted,
  currentUser,
  onClose,
  onToggleWishlist,
  onSubmitRequest,
  onReport,
}) {
  const [message, setMessage] = useState('');
  const [showExchangeFields, setShowExchangeFields] = useState(false);
  const [offeredBook, setOfferedBook] = useState({
    title: '',
    author: '',
    condition: 'Good',
  });
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');

  if (!book) return null;

  const typeMeta = getListingTypeMeta(book.listingType);
  const statusMeta = getStatusMeta(book.status);
  const discount = getDiscountPercent(book.originalPrice, book.sellingPrice);
  const isAvailable = book.status === 'AVAILABLE';
  const isOwner = currentUser && currentUser.id === book.sellerId;

  const handlePrimaryAction = () => {
    if (book.listingType === 'EXCHANGE' && !showExchangeFields) {
      setShowExchangeFields(true);
      return;
    }
    onSubmitRequest({
      listing: book,
      message: message.trim(),
      offeredBook: book.listingType === 'EXCHANGE' ? offeredBook : null,
    });
    setMessage('');
    setShowExchangeFields(false);
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    onReport(book, reportReason);
    setReportReason('');
    setShowReportForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${typeMeta.classes}`}>
              {typeMeta.label}
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${statusMeta.classes}`}>
              {statusMeta.label}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onToggleWishlist(book)}
              className={`p-2 rounded-lg border transition ${
                wishlisted
                  ? 'bg-rose-50 border-rose-200 text-rose-500'
                  : 'border-slate-200 text-slate-400 hover:text-rose-500'
              }`}
              title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
              aria-label="Close book details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 p-6">
          {/* Cover Column */}
          <div className="md:col-span-2 flex flex-col items-center">
            <div className="w-full bg-slate-100 rounded-2xl p-5 flex items-center justify-center">
              <img
                src={book.image || '/images/placeholders/book-placeholder.svg'}
                alt={book.title}
                onError={(e) => {
                  e.currentTarget.src = '/images/placeholders/book-placeholder.svg';
                }}
                className="w-48 sm:w-52 h-auto rounded-lg shadow-lg object-contain"
              />
            </div>

            {/* Seller Public Card */}
            <div className="w-full mt-4 rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Listed By</p>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-navy-900 text-white font-bold text-sm flex items-center justify-center">
                  {book.sellerName?.charAt(0) || <User className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900 truncate">{book.sellerName || 'Verified Student'}</p>
                  <p className="text-xs text-slate-500 truncate">{book.sellerDepartment || book.course}</p>
                </div>
              </div>
              <div className="text-xs text-slate-600 space-y-1 pt-1">
                <p className="flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-navy-600 shrink-0" />
                  <span className="truncate">{book.college}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{book.city}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Details Column */}
          <div className="md:col-span-3 flex flex-col space-y-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                {book.category}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-navy-900 leading-tight mt-1">
                {book.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                by <span className="font-semibold text-slate-800">{book.author}</span>
                {book.edition ? ` • ${book.edition}` : ''}
              </p>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-3 py-3 border-y border-slate-100">
              <span
                className={`text-3xl font-extrabold ${
                  book.listingType === 'DONATE'
                    ? 'text-emerald-600'
                    : book.listingType === 'EXCHANGE'
                    ? 'text-amber-600'
                    : 'text-navy-900'
                }`}
              >
                {book.listingType === 'EXCHANGE' ? 'Open for Exchange' : formatINR(book.sellingPrice)}
              </span>
              {book.originalPrice > 0 && book.listingType === 'SELL' && (
                <>
                  <span className="text-sm text-slate-400 line-through">{formatINR(book.originalPrice)}</span>
                  {discount > 0 && (
                    <span className="px-2 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 rounded-md">
                      Save {discount}%
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <span className="text-slate-400 block">Condition</span>
                <span className="font-bold text-navy-900">{book.condition}</span>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <span className="text-slate-400 block">Course / Semester</span>
                <span className="font-bold text-navy-900">
                  {book.course} • {book.semester}
                </span>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <span className="text-slate-400 block">ISBN</span>
                <span className="font-mono font-semibold text-navy-900">{book.isbn || 'Not provided'}</span>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <span className="text-slate-400 block">Posted On</span>
                <span className="font-bold text-navy-900">{formatShortDate(book.createdAt)}</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Description & Condition Notes</h4>
              <p className="text-sm text-slate-700 leading-relaxed">{book.description}</p>
              {book.conditionNotes && (
                <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-lg px-3 py-2 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{book.conditionNotes}</span>
                </p>
              )}
            </div>

            {/* Optional request message / exchange fields */}
            {isAvailable && !isOwner && (
              <div className="space-y-3 pt-1">
                {showExchangeFields && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-amber-800">Offer Your Book for Exchange</p>
                    <input
                      type="text"
                      placeholder="Offered book title *"
                      value={offeredBook.title}
                      onChange={(e) => setOfferedBook({ ...offeredBook, title: e.target.value })}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-amber-200 rounded-lg outline-none focus:border-amber-400"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Author"
                        value={offeredBook.author}
                        onChange={(e) => setOfferedBook({ ...offeredBook, author: e.target.value })}
                        className="px-3 py-1.5 text-sm bg-white border border-amber-200 rounded-lg outline-none"
                      />
                      <select
                        value={offeredBook.condition}
                        onChange={(e) => setOfferedBook({ ...offeredBook, condition: e.target.value })}
                        className="px-3 py-1.5 text-sm bg-white border border-amber-200 rounded-lg outline-none"
                      >
                        <option>Like New</option>
                        <option>Good</option>
                        <option>Fair</option>
                      </select>
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Optional note to the student (e.g., preferred campus meetup spot)..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-navy-400 focus:ring-2 focus:ring-navy-100"
                />

                <button
                  onClick={handlePrimaryAction}
                  disabled={showExchangeFields && !offeredBook.title.trim()}
                  className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
                >
                  {book.listingType === 'DONATE' ? (
                    <>
                      <Gift className="w-4 h-4 text-emerald-400" />
                      Request Donated Book
                    </>
                  ) : book.listingType === 'EXCHANGE' ? (
                    <>
                      <ArrowRightLeft className="w-4 h-4 text-amber-300" />
                      {showExchangeFields ? 'Submit Exchange Proposal' : 'Propose Book Exchange'}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      Reserve This Book
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span>
                    Physical campus handover only — no online payment gateway. Reservations auto-expire in 48 hours if unconfirmed.
                  </span>
                </p>
              </div>
            )}

            {isOwner && (
              <div className="rounded-xl bg-navy-50 border border-navy-100 px-4 py-3 text-xs text-navy-800 font-medium">
                This is your listing. Manage edits, deletions, and incoming requests from your account menu.
              </div>
            )}

            {!isAvailable && (
              <div className="rounded-xl bg-slate-100 border border-slate-200 px-4 py-3 text-xs text-slate-600 font-medium">
                This copy is currently <strong>{statusMeta.label}</strong> and cannot accept new requests.
              </div>
            )}

            {/* Report */}
            <div className="pt-2 flex justify-end">
              {!showReportForm ? (
                <button
                  onClick={() => setShowReportForm(true)}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report listing
                </button>
              ) : (
                <form onSubmit={handleReportSubmit} className="w-full flex gap-2">
                  <input
                    type="text"
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Reason for reporting..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-rose-300"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                  >
                    Submit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReportForm(false)}
                    className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
