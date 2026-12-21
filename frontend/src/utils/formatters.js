export function formatINR(amount) {
  if (amount === 0 || amount === '0' || amount === null || amount === undefined) {
    return 'Free';
  }
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function getDiscountPercent(originalPrice, sellingPrice) {
  if (!originalPrice || !sellingPrice || sellingPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function getListingTypeMeta(type) {
  switch (type) {
    case 'DONATE':
      return { label: 'Donate', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'EXCHANGE':
      return { label: 'Exchange', classes: 'bg-amber-50 text-amber-700 border-amber-200' };
    case 'SELL':
    default:
      return { label: 'Sell', classes: 'bg-navy-50 text-navy-800 border-navy-200' };
  }
}

export function getStatusMeta(status) {
  switch (status) {
    case 'RESERVED':
      return { label: 'Reserved', classes: 'bg-amber-100 text-amber-800' };
    case 'SOLD':
      return { label: 'Sold', classes: 'bg-slate-200 text-slate-700' };
    case 'DONATED':
      return { label: 'Donated', classes: 'bg-emerald-100 text-emerald-800' };
    case 'EXCHANGED':
      return { label: 'Exchanged', classes: 'bg-indigo-100 text-indigo-800' };
    case 'REMOVED':
      return { label: 'Removed', classes: 'bg-rose-100 text-rose-700' };
    case 'AVAILABLE':
    default:
      return { label: 'Available', classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80' };
  }
}

export function formatShortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function timeRemaining(expiresAt) {
  if (!expiresAt) return '';
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hrs}h ${mins}m left`;
}
