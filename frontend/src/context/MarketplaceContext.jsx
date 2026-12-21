import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import { loadDemoStore, nextId, saveDemoStore } from '../services/demoStore';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const MarketplaceContext = createContext(null);

export function MarketplaceProvider({ children }) {
  const { user, backendOnline } = useAuth();
  const { showToast } = useToast();
  const [store, setStore] = useState(() => loadDemoStore());
  const [loading, setLoading] = useState(false);

  const syncDemo = useCallback((updater) => {
    setStore((prev) => {
      const cloned = JSON.parse(JSON.stringify(prev));
      updater(cloned);
      saveDemoStore(cloned);
      return cloned;
    });
  }, []);

  const refreshListings = useCallback(async () => {
    if (!backendOnline) {
      setStore(loadDemoStore());
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.get('/listings');
      if (Array.isArray(res.data)) {
        setStore((prev) => ({ ...prev, listings: res.data }));
      }
    } catch {
      // Gracefully keep current or demo listings
    } finally {
      setLoading(false);
    }
  }, [backendOnline]);

  useEffect(() => {
    refreshListings();
  }, [refreshListings]);

  const isWishlisted = useCallback(
    (listingId) => {
      if (!user) return false;
      const list = store.wishlists[user.id] || [];
      return list.includes(listingId);
    },
    [store.wishlists, user]
  );

  const toggleWishlist = useCallback(
    async (listingId) => {
      if (!user) return;
      if (backendOnline) {
        try {
          if (isWishlisted(listingId)) {
            await apiClient.delete(`/wishlist/${listingId}`);
          } else {
            await apiClient.post(`/wishlist/${listingId}`);
          }
        } catch {
          showToast('Could not sync wishlist with server.', 'error');
          return;
        }
      }
      const already = isWishlisted(listingId);
      syncDemo((draft) => {
        const current = draft.wishlists[user.id] || [];
        draft.wishlists[user.id] = already
          ? current.filter((id) => id !== listingId)
          : [...current, listingId];
      });
      showToast(
        already ? 'Removed from wishlist.' : 'Added to wishlist.',
        already ? 'info' : 'success'
      );
    },
    [backendOnline, isWishlisted, showToast, syncDemo, user]
  );

  const createListing = useCallback(
    async (payload) => {
      if (!user) return;
      const sellingPrice = payload.listingType === 'SELL' ? Number(payload.sellingPrice || 0) : 0;

      if (backendOnline) {
        const res = await apiClient.post('/listings', { ...payload, sellingPrice });
        setStore((prev) => ({ ...prev, listings: [res.data, ...prev.listings] }));
        showToast('Book listing published!', 'success');
        return res.data;
      }

      const newListing = {
        id: nextId(store.listings),
        bookId: nextId(store.listings) + 100,
        title: payload.title.trim(),
        author: payload.author.trim(),
        isbn: payload.isbn?.trim() || '',
        edition: payload.edition?.trim() || 'Standard Edition',
        category: payload.category,
        course: payload.course,
        semester: payload.semester || 'General',
        condition: payload.condition,
        conditionNotes: payload.conditionNotes?.trim() || payload.description?.trim() || 'Pre-owned student textbook.',
        originalPrice: Number(payload.originalPrice || 0),
        sellingPrice,
        listingType: payload.listingType,
        status: 'AVAILABLE',
        college: payload.college.trim(),
        city: payload.city.trim(),
        sellerId: user.id,
        sellerName: user.name,
        sellerDepartment: `${user.department || 'Student'} • ${user.semester || ''}`,
        image: payload.image || '/images/placeholders/book-placeholder.svg',
        description: payload.description?.trim() || 'Pre-owned academic textbook available for student reuse.',
        createdAt: new Date().toISOString(),
      };

      syncDemo((draft) => {
        draft.listings.unshift(newListing);
      });
      showToast('Listing added in Demo Mode (stored locally in your browser).', 'info');
      return newListing;
    },
    [backendOnline, showToast, store.listings, syncDemo, user]
  );

  const updateListing = useCallback(
    async (listingId, payload) => {
      if (!user) return;
      const sellingPrice = payload.listingType === 'SELL' ? Number(payload.sellingPrice || 0) : 0;

      if (backendOnline) {
        const res = await apiClient.put(`/listings/${listingId}`, { ...payload, sellingPrice });
        setStore((prev) => ({
          ...prev,
          listings: prev.listings.map((l) => (l.id === listingId ? res.data : l)),
        }));
        showToast('Listing updated.', 'success');
        return;
      }

      syncDemo((draft) => {
        const idx = draft.listings.findIndex((l) => l.id === listingId);
        if (idx === -1) return;
        if (draft.listings[idx].sellerId !== user.id && user.role !== 'ADMIN') return;
        draft.listings[idx] = { ...draft.listings[idx], ...payload, sellingPrice };
      });
      showToast('Listing updated in Demo Mode.', 'info');
    },
    [backendOnline, showToast, syncDemo, user]
  );

  const deleteListing = useCallback(
    async (listingId) => {
      if (!user) return;
      if (backendOnline) {
        await apiClient.delete(`/listings/${listingId}`);
        setStore((prev) => ({ ...prev, listings: prev.listings.filter((l) => l.id !== listingId) }));
        showToast('Listing removed.', 'success');
        return;
      }
      syncDemo((draft) => {
        const target = draft.listings.find((l) => l.id === listingId);
        if (!target) return;
        if (target.sellerId !== user.id && user.role !== 'ADMIN') return;
        draft.listings = draft.listings.filter((l) => l.id !== listingId);
      });
      showToast('Listing deleted in Demo Mode.', 'info');
    },
    [backendOnline, showToast, syncDemo, user]
  );

  const createBookRequest = useCallback(
    async ({ listing, message, offeredBook }) => {
      if (!user) return;
      if (listing.sellerId === user.id) {
        showToast('You cannot request or reserve your own book listing.', 'error');
        return;
      }
      if (listing.status !== 'AVAILABLE') {
        showToast('This listing is no longer available.', 'error');
        return;
      }

      const duplicate = store.requests.some(
        (r) => r.listingId === listing.id && r.buyerId === user.id && r.status === 'PENDING'
      );
      if (duplicate) {
        showToast('You already have a pending request for this book.', 'info');
        return;
      }

      if (backendOnline) {
        if (listing.listingType === 'EXCHANGE' && offeredBook) {
          await apiClient.post('/exchange-requests', {
            listingId: listing.id,
            offeredTitle: offeredBook.title,
            offeredAuthor: offeredBook.author,
            offeredCondition: offeredBook.condition,
            notes: message,
          });
        } else {
          await apiClient.post('/book-requests', { listingId: listing.id, message });
        }
        showToast('Request sent to the seller!', 'success');
        return;
      }

      syncDemo((draft) => {
        const reqId = nextId(draft.requests);
        draft.requests.unshift({
          id: reqId,
          listingId: listing.id,
          listingTitle: listing.title,
          buyerId: user.id,
          buyerName: user.name,
          sellerId: listing.sellerId,
          sellerName: listing.sellerName,
          listingType: listing.listingType,
          message: message || 'Interested in this book. When can we meet?',
          offeredBook: offeredBook || null,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        });
      });
      showToast(
        listing.listingType === 'EXCHANGE'
          ? 'Demo Mode: Exchange proposal saved locally (not sent to a live server).'
          : 'Demo Mode: Book request saved locally (no live transaction created).',
        'info'
      );
    },
    [backendOnline, showToast, store.requests, syncDemo, user]
  );

  const acceptRequest = useCallback(
    async (requestId) => {
      if (!user) return;
      const req = store.requests.find((r) => r.id === requestId);
      if (!req || req.sellerId !== user.id) {
        showToast('Only the listing owner can accept this request.', 'error');
        return;
      }

      if (backendOnline) {
        await apiClient.put(`/book-requests/${requestId}/accept`);
        showToast('Request accepted. Listing reserved for 48 hours.', 'success');
        refreshListings();
        return;
      }

      syncDemo((draft) => {
        const targetReq = draft.requests.find((r) => r.id === requestId);
        const listing = draft.listings.find((l) => l.id === targetReq.listingId);
        if (!listing || listing.status !== 'AVAILABLE') return;

        targetReq.status = 'ACCEPTED';
        listing.status = 'RESERVED';

        // Reject other pending requests on this listing
        for (const r of draft.requests) {
          if (r.listingId === listing.id && r.id !== requestId && r.status === 'PENDING') {
            r.status = 'REJECTED';
          }
        }

        const now = new Date();
        const expiresAt = new Date(now.getTime() + 48 * 3600 * 1000).toISOString();

        draft.transactions.unshift({
          id: nextId(draft.transactions),
          listingId: listing.id,
          listingTitle: listing.title,
          requestId: targetReq.id,
          buyerId: targetReq.buyerId,
          buyerName: targetReq.buyerName,
          sellerId: targetReq.sellerId,
          sellerName: targetReq.sellerName,
          listingType: listing.listingType,
          amount: listing.sellingPrice || 0,
          status: 'RESERVED',
          reservedAt: now.toISOString(),
          expiresAt,
          buyerConfirmed: false,
          sellerConfirmed: false,
          extensionRequestedByBuyer: false,
          extensionRequestedBySeller: false,
          extensionUsed: false,
        });

        const existingConvo = draft.conversations.find(
          (c) =>
            c.listingId === listing.id &&
            c.participantIds.includes(targetReq.buyerId) &&
            c.participantIds.includes(targetReq.sellerId)
        );
        if (!existingConvo) {
          draft.conversations.unshift({
            id: nextId(draft.conversations),
            listingId: listing.id,
            listingTitle: listing.title,
            participantIds: [targetReq.buyerId, targetReq.sellerId],
            participants: {
              [targetReq.buyerId]: targetReq.buyerName,
              [targetReq.sellerId]: targetReq.sellerName,
            },
            updatedAt: now.toISOString(),
          });
        }
      });
      showToast('Demo Mode: Request accepted & reserved for 48 hours. Messaging unlocked!', 'success');
    },
    [backendOnline, refreshListings, showToast, store.requests, syncDemo, user]
  );

  const rejectRequest = useCallback(
    async (requestId) => {
      if (!user) return;
      const req = store.requests.find((r) => r.id === requestId);
      if (!req || req.sellerId !== user.id) {
        showToast('Only the listing owner can reject this request.', 'error');
        return;
      }
      if (backendOnline) {
        await apiClient.put(`/book-requests/${requestId}/reject`);
        showToast('Request declined.', 'info');
        return;
      }
      syncDemo((draft) => {
        const target = draft.requests.find((r) => r.id === requestId);
        if (target) target.status = 'REJECTED';
      });
      showToast('Request declined.', 'info');
    },
    [backendOnline, showToast, store.requests, syncDemo, user]
  );

  const confirmHandover = useCallback(
    async (transactionId) => {
      if (!user) return;
      if (backendOnline) {
        await apiClient.post(`/transactions/${transactionId}/confirm-handover`);
        showToast('Handover confirmation recorded.', 'success');
        refreshListings();
        return;
      }

      let completedType = null;
      syncDemo((draft) => {
        const tx = draft.transactions.find((t) => t.id === transactionId);
        if (!tx || tx.status !== 'RESERVED') return;
        if (tx.buyerId === user.id) tx.buyerConfirmed = true;
        if (tx.sellerId === user.id) tx.sellerConfirmed = true;

        if (tx.buyerConfirmed && tx.sellerConfirmed) {
          tx.status = 'COMPLETED';
          tx.completedAt = new Date().toISOString();
          const listing = draft.listings.find((l) => l.id === tx.listingId);
          if (listing) {
            listing.status =
              tx.listingType === 'DONATE'
                ? 'DONATED'
                : tx.listingType === 'EXCHANGE'
                ? 'EXCHANGED'
                : 'SOLD';
            completedType = listing.status;
          }
        }
      });

      if (completedType) {
        showToast(`Both students confirmed! Listing automatically marked as ${completedType}.`, 'success');
      } else {
        showToast('Your handover confirmation is recorded. Waiting for the other student.', 'info');
      }
    },
    [backendOnline, refreshListings, showToast, syncDemo, user]
  );

  const requestExtension = useCallback(
    (transactionId) => {
      if (!user) return;
      let extended = false;
      syncDemo((draft) => {
        const tx = draft.transactions.find((t) => t.id === transactionId);
        if (!tx || tx.status !== 'RESERVED' || tx.extensionUsed) return;
        if (tx.buyerId === user.id) tx.extensionRequestedByBuyer = true;
        if (tx.sellerId === user.id) tx.extensionRequestedBySeller = true;

        if (tx.extensionRequestedByBuyer && tx.extensionRequestedBySeller) {
          tx.expiresAt = new Date(new Date(tx.expiresAt).getTime() + 24 * 3600 * 1000).toISOString();
          tx.extensionUsed = true;
          extended = true;
        }
      });
      if (extended) {
        showToast('Both participants agreed! Reservation extended by 24 hours.', 'success');
      } else {
        showToast('24-hour extension requested. Waiting for the other student to agree.', 'info');
      }
    },
    [showToast, syncDemo, user]
  );

  const sendMessage = useCallback(
    async (conversationId, body) => {
      if (!user || !body.trim()) return;
      if (backendOnline) {
        await apiClient.post(`/conversations/${conversationId}/messages`, { body: body.trim() });
      }
      syncDemo((draft) => {
        draft.messages.push({
          id: nextId(draft.messages),
          conversationId,
          senderId: user.id,
          senderName: user.name,
          body: body.trim(),
          createdAt: new Date().toISOString(),
        });
        const convo = draft.conversations.find((c) => c.id === conversationId);
        if (convo) convo.updatedAt = new Date().toISOString();
      });
    },
    [backendOnline, syncDemo, user]
  );

  const reportListing = useCallback(
    (listing, reason) => {
      if (!user) return;
      syncDemo((draft) => {
        draft.reports.unshift({
          id: nextId(draft.reports),
          listingId: listing.id,
          listingTitle: listing.title,
          reporterName: user.name,
          reason: reason.trim(),
          status: 'OPEN',
          createdAt: new Date().toISOString(),
        });
      });
      showToast('Report submitted for admin review.', 'info');
    },
    [showToast, syncDemo, user]
  );

  // Admin actions
  const adminUpdateListingStatus = useCallback(
    async (listingId, status) => {
      if (!user || user.role !== 'ADMIN') return;
      if (backendOnline) {
        await apiClient.put(`/admin/listings/${listingId}/status`, { status });
      }
      syncDemo((draft) => {
        const listing = draft.listings.find((l) => l.id === listingId);
        if (listing) listing.status = status;
      });
      showToast(`Listing status updated to ${status}.`, 'success');
    },
    [backendOnline, showToast, syncDemo, user]
  );

  const adminToggleUserStatus = useCallback(
    (targetUserId) => {
      if (!user || user.role !== 'ADMIN') return;
      syncDemo((draft) => {
        const target = draft.users.find((u) => u.id === targetUserId);
        if (target && target.role !== 'ADMIN') {
          target.status = target.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
        }
      });
      showToast('User account status updated.', 'success');
    },
    [showToast, syncDemo, user]
  );

  const adminResolveReport = useCallback(
    (reportId) => {
      if (!user || user.role !== 'ADMIN') return;
      syncDemo((draft) => {
        const report = draft.reports.find((r) => r.id === reportId);
        if (report) report.status = 'RESOLVED';
      });
      showToast('Report marked as resolved.', 'success');
    },
    [showToast, syncDemo, user]
  );

  return (
    <MarketplaceContext.Provider
      value={{
        listings: store.listings,
        users: store.users,
        requests: store.requests,
        transactions: store.transactions,
        conversations: store.conversations,
        messages: store.messages,
        reports: store.reports,
        wishlistIds: user ? store.wishlists[user.id] || [] : [],
        loading,
        refreshListings,
        isWishlisted,
        toggleWishlist,
        createListing,
        updateListing,
        deleteListing,
        createBookRequest,
        acceptRequest,
        rejectRequest,
        confirmHandover,
        requestExtension,
        sendMessage,
        reportListing,
        adminUpdateListingStatus,
        adminToggleUserStatus,
        adminResolveReport,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used within MarketplaceProvider');
  return ctx;
}
