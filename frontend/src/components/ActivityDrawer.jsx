import { useState, useEffect } from 'react';
import {
  X,
  Package,
  Inbox,
  Heart,
  MessageSquare,
  Check,
  Clock,
  Send,
  Trash2,
  Pencil,
  CalendarPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR, getStatusMeta, timeRemaining } from '../utils/formatters';

export default function ActivityDrawer({ open, initialTab = 'requests', onClose, onEditListing, onOpenBook }) {
  const { user } = useAuth();
  const {
    listings,
    requests,
    transactions,
    conversations,
    messages,
    wishlistIds,
    deleteListing,
    acceptRequest,
    rejectRequest,
    confirmHandover,
    requestExtension,
    toggleWishlist,
    sendMessage,
  } = useMarketplace();

  const [tab, setTab] = useState(initialTab);
  const [activeConvoId, setActiveConvoId] = useState(null);
  const [draftMsg, setDraftMsg] = useState('');

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open || !user) return null;

  const myListings = listings.filter((l) => l.sellerId === user.id);
  const incomingRequests = requests.filter((r) => r.sellerId === user.id);
  const myRequests = requests.filter((r) => r.buyerId === user.id);
  const myTransactions = transactions.filter((t) => t.buyerId === user.id || t.sellerId === user.id);
  const myWishlistedBooks = listings.filter((l) => wishlistIds.includes(l.id));
  const myConvos = conversations.filter((c) => c.participantIds.includes(user.id));

  const selectedConvo = myConvos.find((c) => c.id === activeConvoId) || myConvos[0] || null;
  const convoMessages = selectedConvo ? messages.filter((m) => m.conversationId === selectedConvo.id) : [];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!selectedConvo || !draftMsg.trim()) return;
    sendMessage(selectedConvo.id, draftMsg);
    setDraftMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-navy-900 text-white flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">My BookBridge Activity</h2>
            <p className="text-xs text-slate-300">{user.name} • {user.college}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 border-b border-slate-200 text-xs font-semibold">
          {[
            { id: 'requests', label: 'Requests', icon: Inbox },
            { id: 'listings', label: 'My Books', icon: Package },
            { id: 'wishlist', label: 'Wishlist', icon: Heart },
            { id: 'messages', label: 'Messages', icon: MessageSquare },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
                tab === id
                  ? 'border-emerald-600 text-navy-900 bg-slate-50/70'
                  : 'border-transparent text-slate-500 hover:text-navy-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* REQUESTS & TRANSACTIONS */}
          {tab === 'requests' && (
            <>
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Active Reservations & Handovers ({myTransactions.length})
                </h3>
                {myTransactions.length === 0 ? (
                  <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-4 border border-slate-100">
                    No active reservations yet. When a seller accepts a request, the 48-hour handover tracker appears here.
                  </p>
                ) : (
                  myTransactions.map((tx) => {
                    const isBuyer = tx.buyerId === user.id;
                    const iConfirmed = isBuyer ? tx.buyerConfirmed : tx.sellerConfirmed;
                    const otherConfirmed = isBuyer ? tx.sellerConfirmed : tx.buyerConfirmed;
                    const iExtended = isBuyer ? tx.extensionRequestedByBuyer : tx.extensionRequestedBySeller;

                    return (
                      <div key={tx.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-white shadow-sm">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-navy-900">{tx.listingTitle}</p>
                            <p className="text-xs text-slate-500">
                              {isBuyer ? `Seller: ${tx.sellerName}` : `Buyer: ${tx.buyerName}`} •{' '}
                              {tx.listingType === 'EXCHANGE' ? 'Exchange' : formatINR(tx.amount)}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              tx.status === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : tx.status === 'EXPIRED'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>

                        {tx.status === 'RESERVED' && (
                          <>
                            <div className="flex items-center justify-between text-xs text-slate-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-1.5">
                              <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                                <Clock className="w-3.5 h-3.5" />
                                {timeRemaining(tx.expiresAt)}
                              </span>
                              <span>
                                Buyer: {tx.buyerConfirmed ? '✓' : 'Pending'} • Seller: {tx.sellerConfirmed ? '✓' : 'Pending'}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => confirmHandover(tx.id)}
                                disabled={iConfirmed}
                                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-semibold rounded-lg transition ${
                                  iConfirmed
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                                {iConfirmed
                                  ? otherConfirmed
                                    ? 'Completed'
                                    : 'Confirmed (Waiting)'
                                  : 'Confirm Handover'}
                              </button>

                              {!tx.extensionUsed && (
                                <button
                                  onClick={() => requestExtension(tx.id)}
                                  disabled={iExtended}
                                  className="inline-flex items-center gap-1 py-1.5 px-3 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                  <CalendarPlus className="w-3.5 h-3.5" />
                                  {iExtended ? 'Ext. Requested' : '+24h Ext'}
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </section>

              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Incoming Requests ({incomingRequests.length})
                </h3>
                {incomingRequests.length === 0 ? (
                  <p className="text-xs text-slate-400">No incoming requests on your listings.</p>
                ) : (
                  incomingRequests.map((req) => (
                    <div key={req.id} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-navy-900">{req.listingTitle}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {req.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        From <strong>{req.buyerName}</strong>: “{req.message}”
                      </p>
                      {req.offeredBook && (
                        <p className="text-xs text-amber-800 bg-amber-50 rounded-lg px-2.5 py-1.5 border border-amber-100">
                          Exchange Offer: <strong>{req.offeredBook.title}</strong> ({req.offeredBook.condition})
                        </p>
                      )}
                      {req.status === 'PENDING' && (
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => acceptRequest(req.id)}
                            className="flex-1 py-1.5 text-xs font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800"
                          >
                            Accept & Reserve 48h
                          </button>
                          <button
                            onClick={() => rejectRequest(req.id)}
                            className="flex-1 py-1.5 text-xs font-semibold border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </section>

              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  My Sent Requests ({myRequests.length})
                </h3>
                {myRequests.length === 0 ? (
                  <p className="text-xs text-slate-400">You have not requested any books yet.</p>
                ) : (
                  myRequests.map((req) => (
                    <div key={req.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-navy-900 truncate">{req.listingTitle}</p>
                        <p className="text-xs text-slate-500">To {req.sellerName} • {req.listingType}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
                        {req.status}
                      </span>
                    </div>
                  ))
                )}
              </section>
            </>
          )}

          {/* MY LISTINGS */}
          {tab === 'listings' && (
            <div className="space-y-3">
              {myListings.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">You haven&apos;t listed any books yet.</p>
              ) : (
                myListings.map((book) => {
                  const meta = getStatusMeta(book.status);
                  return (
                    <div key={book.id} className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-white">
                      <img
                        src={book.image || '/images/placeholders/book-placeholder.svg'}
                        alt={book.title}
                        className="w-12 h-16 object-cover rounded-md shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-navy-900 truncate">{book.title}</p>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${meta.classes}`}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {book.listingType === 'EXCHANGE' ? 'Exchange' : formatINR(book.sellingPrice)} • {book.condition}
                        </p>
                        {book.status === 'AVAILABLE' && (
                          <div className="flex gap-3 mt-2 text-xs font-semibold">
                            <button
                              onClick={() => onEditListing?.(book)}
                              className="inline-flex items-center gap-1 text-navy-700 hover:text-navy-900"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              onClick={() => deleteListing(book.id)}
                              className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* WISHLIST */}
          {tab === 'wishlist' && (
            <div className="space-y-3">
              {myWishlistedBooks.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">Your wishlist is empty.</p>
              ) : (
                myWishlistedBooks.map((book) => (
                  <div key={book.id} className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-white items-center">
                    <img
                      src={book.image || '/images/placeholders/book-placeholder.svg'}
                      alt={book.title}
                      onClick={() => {
                        onClose();
                        onOpenBook?.(book);
                      }}
                      className="w-12 h-16 object-cover rounded-md cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        onClick={() => {
                          onClose();
                          onOpenBook?.(book);
                        }}
                        className="text-sm font-bold text-navy-900 truncate cursor-pointer hover:text-emerald-700"
                      >
                        {book.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {book.listingType === 'EXCHANGE' ? 'Exchange' : formatINR(book.sellingPrice)} • {book.city}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleWishlist(book.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                      title="Remove from wishlist"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MESSAGES */}
          {tab === 'messages' && (
            <div className="flex flex-col h-full min-h-[320px]">
              {myConvos.length === 0 ? (
                <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-5 border border-slate-100 text-center">
                  Messaging unlocks automatically after a book request is accepted.
                </p>
              ) : (
                <>
                  <div className="flex gap-2 overflow-x-auto pb-3 border-b border-slate-100">
                    {myConvos.map((c) => {
                      const otherId = c.participantIds.find((id) => id !== user.id);
                      const otherName = c.participants?.[otherId] || 'Student';
                      return (
                        <button
                          key={c.id}
                          onClick={() => setActiveConvoId(c.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border transition ${
                            selectedConvo?.id === c.id
                              ? 'bg-navy-900 text-white border-navy-900'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {otherName} • {c.listingTitle.slice(0, 14)}…
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex-1 py-4 space-y-2.5 overflow-y-auto">
                    {convoMessages.map((m) => {
                      const mine = m.senderId === user.id;
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                              mine
                                ? 'bg-navy-900 text-white rounded-br-sm'
                                : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                            }`}
                          >
                            {!mine && <p className="font-bold text-[10px] text-emerald-700 mb-0.5">{m.senderName}</p>}
                            <p>{m.body}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={handleSendMessage} className="pt-2 border-t border-slate-100 flex gap-2">
                    <input
                      type="text"
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder="Write a message about handover..."
                      className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-navy-400"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                      aria-label="Send message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
