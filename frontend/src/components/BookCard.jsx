import { Heart, MapPin, Eye, ArrowRightLeft, Gift, ShoppingBag } from 'lucide-react';
import { formatINR, getDiscountPercent, getListingTypeMeta, getStatusMeta } from '../utils/formatters';

export default function BookCard({ book, wishlisted, onViewDetails, onReserve, onToggleWishlist }) {
  const typeMeta = getListingTypeMeta(book.listingType);
  const statusMeta = getStatusMeta(book.status);
  const discount = getDiscountPercent(book.originalPrice, book.sellingPrice);
  const isAvailable = book.status === 'AVAILABLE';

  const actionLabel =
    book.listingType === 'DONATE'
      ? 'Request'
      : book.listingType === 'EXCHANGE'
      ? 'Exchange'
      : 'Reserve';

  const ActionIcon =
    book.listingType === 'DONATE'
      ? Gift
      : book.listingType === 'EXCHANGE'
      ? ArrowRightLeft
      : ShoppingBag;

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Cover Container */}
      <div
        onClick={() => onViewDetails(book)}
        className="relative bg-slate-100 h-56 flex items-center justify-center p-4 cursor-pointer overflow-hidden"
      >
        <img
          src={book.image || '/images/placeholders/book-placeholder.svg'}
          alt={book.title}
          onError={(e) => {
            e.currentTarget.src = '/images/placeholders/book-placeholder.svg';
          }}
          className="h-full w-auto max-w-full object-contain rounded-md shadow-md group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />

        {/* Top-left type badge */}
        <span
          className={`absolute top-3 left-3 px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${typeMeta.classes}`}
        >
          {typeMeta.label}
        </span>

        {/* Wishlist button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(book);
          }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm transition ${
            wishlisted
              ? 'bg-rose-50 text-rose-500 border border-rose-200'
              : 'bg-white/90 text-slate-400 hover:text-rose-500 border border-slate-200/70'
          }`}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Discount badge */}
        {discount > 0 && book.listingType === 'SELL' && (
          <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold shadow-sm">
            {discount}% OFF
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-semibold text-navy-600 uppercase tracking-wide truncate">
            {book.category}
          </span>
          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${statusMeta.classes}`}>
            {statusMeta.label}
          </span>
        </div>

        <h3
          onClick={() => onViewDetails(book)}
          className="font-display font-bold text-navy-900 text-[15px] leading-snug line-clamp-2 cursor-pointer hover:text-emerald-700 transition"
        >
          {book.title}
        </h3>

        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
          {book.author}
          {book.edition ? ` • ${book.edition}` : ''}
        </p>

        <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-600">
          <span className="px-2 py-0.5 bg-slate-100 rounded-md font-medium">{book.condition}</span>
          <span className="inline-flex items-center gap-1 truncate text-slate-500">
            <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
            <span className="truncate">{book.city}</span>
          </span>
        </div>

        {/* Price Row */}
        <div className="mt-auto pt-3.5 flex items-baseline gap-2 border-t border-slate-100">
          <span
            className={`text-lg font-extrabold ${
              book.listingType === 'DONATE'
                ? 'text-emerald-600'
                : book.listingType === 'EXCHANGE'
                ? 'text-amber-600'
                : 'text-navy-900'
            }`}
          >
            {book.listingType === 'EXCHANGE'
              ? 'Swap'
              : formatINR(book.sellingPrice)}
          </span>
          {book.originalPrice > 0 && book.listingType === 'SELL' && (
            <span className="text-xs text-slate-400 line-through">
              {formatINR(book.originalPrice)}
            </span>
          )}
          <span className="ml-auto text-[11px] text-slate-400 truncate max-w-[110px]">
            {book.college?.split(' ')[0]}
          </span>
        </div>

        {/* Buttons */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => onViewDetails(book)}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 text-navy-800 hover:bg-slate-50 transition"
          >
            <Eye className="w-3.5 h-3.5" />
            Details
          </button>
          <button
            onClick={() => onReserve(book)}
            disabled={!isAvailable}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-semibold rounded-lg transition ${
              isAvailable
                ? 'bg-navy-900 text-white hover:bg-navy-800'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <ActionIcon className="w-3.5 h-3.5" />
            {isAvailable ? actionLabel : statusMeta.label}
          </button>
        </div>
      </div>
    </article>
  );
}
