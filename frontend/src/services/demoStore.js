import { DEMO_USERS, MOCK_BOOKS, MOCK_REPORTS } from '../data/mockBooks';

const STORE_KEY = 'bookbridge_demo_store_v1';

function seedStore() {
  const now = new Date();
  const reservedAt = new Date(now.getTime() - 6 * 3600 * 1000).toISOString();
  const expiresAt = new Date(now.getTime() + 42 * 3600 * 1000).toISOString();

  return {
    users: DEMO_USERS,
    listings: MOCK_BOOKS,
    wishlists: {},
    requests: [
      {
        id: 501,
        listingId: 23,
        listingTitle: 'Introduction to Automata Theory',
        buyerId: 1,
        buyerName: 'Aarav Sharma',
        sellerId: 4,
        sellerName: 'Sneha Nair',
        listingType: 'SELL',
        message: 'Hi Sneha! Can we meet near the central library tomorrow afternoon?',
        status: 'ACCEPTED',
        createdAt: reservedAt,
      },
    ],
    exchanges: [],
    transactions: [
      {
        id: 701,
        listingId: 23,
        listingTitle: 'Introduction to Automata Theory',
        requestId: 501,
        buyerId: 1,
        buyerName: 'Aarav Sharma',
        sellerId: 4,
        sellerName: 'Sneha Nair',
        listingType: 'SELL',
        amount: 350,
        status: 'RESERVED',
        reservedAt,
        expiresAt,
        buyerConfirmed: false,
        sellerConfirmed: false,
        extensionRequestedByBuyer: false,
        extensionRequestedBySeller: false,
        extensionUsed: false,
      },
    ],
    conversations: [
      {
        id: 801,
        listingId: 23,
        listingTitle: 'Introduction to Automata Theory',
        participantIds: [1, 4],
        participants: { 1: 'Aarav Sharma', 4: 'Sneha Nair' },
        updatedAt: reservedAt,
      },
    ],
    messages: [
      {
        id: 901,
        conversationId: 801,
        senderId: 4,
        senderName: 'Sneha Nair',
        body: 'Request accepted! Let us meet outside the CSE block at 4:30 PM.',
        createdAt: reservedAt,
      },
    ],
    reports: MOCK_REPORTS,
    notifications: [],
  };
}

export function loadDemoStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const seeded = seedStore();
      localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return expireOverdueReservations(parsed);
  } catch {
    return seedStore();
  }
}

export function saveDemoStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
  return store;
}

/**
 * Automatically cancels expired pending reservations and returns
 * the listing back to AVAILABLE without requiring manual seller action.
 */
export function expireOverdueReservations(store) {
  const now = Date.now();
  let changed = false;

  for (const tx of store.transactions) {
    if (tx.status === 'RESERVED' && tx.expiresAt && new Date(tx.expiresAt).getTime() <= now) {
      tx.status = 'EXPIRED';
      const listing = store.listings.find((l) => l.id === tx.listingId);
      if (listing && listing.status === 'RESERVED') {
        listing.status = 'AVAILABLE';
      }
      const req = store.requests.find((r) => r.id === tx.requestId);
      if (req && req.status === 'ACCEPTED') {
        req.status = 'EXPIRED';
      }
      changed = true;
    }
  }

  if (changed) {
    saveDemoStore(store);
  }
  return store;
}

export function resetDemoStore() {
  const seeded = seedStore();
  saveDemoStore(seeded);
  return seeded;
}

export function nextId(items) {
  if (!items || items.length === 0) return 1;
  return Math.max(...items.map((i) => Number(i.id) || 0)) + 1;
}
