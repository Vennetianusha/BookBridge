import { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  PlusCircle,
  SlidersHorizontal,
  BookOpen,
  Users,
  RefreshCw,
  Leaf,
  Wallet,
  Share2,
  Library,
  X,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BookCard from '../components/BookCard';
import BookDetailsModal from '../components/BookDetailsModal';
import ListingFormModal from '../components/ListingFormModal';
import ActivityDrawer from '../components/ActivityDrawer';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { CATEGORIES, CONDITIONS, COURSES } from '../data/mockBooks';

export default function HomePage() {
  const { user, requireAuth, backendOnline } = useAuth();
  const {
    listings,
    requests,
    wishlistIds,
    isWishlisted,
    toggleWishlist,
    createListing,
    updateListing,
    createBookRequest,
    reportListing,
  } = useMarketplace();

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedCity, setSelectedCity] = useState('All');
  const [maxPrice, setMaxPrice] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  // Modals / Drawers
  const [activeBook, setActiveBook] = useState(null);
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [activityDrawer, setActivityDrawer] = useState({ open: false, tab: 'requests' });

  const cities = useMemo(() => {
    const unique = Array.from(new Set(listings.map((b) => b.city).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [listings]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return listings
      .filter((b) => b.status !== 'REMOVED')
      .filter((b) => {
        if (!q) return true;
        return (
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          (b.isbn || '').toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.course.toLowerCase().includes(q) ||
          b.college.toLowerCase().includes(q) ||
          b.city.toLowerCase().includes(q)
        );
      })
      .filter((b) => selectedCategory === 'All Categories' || b.category === selectedCategory)
      .filter((b) => selectedCourse === 'All Courses' || b.course === selectedCourse)
      .filter((b) => selectedCondition === 'All' || b.condition === selectedCondition)
      .filter((b) => selectedType === 'ALL' || b.listingType === selectedType)
      .filter((b) => selectedCity === 'All' || b.city === selectedCity)
      .filter((b) => {
        if (maxPrice === 'ALL') return true;
        return b.sellingPrice <= Number(maxPrice);
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return (a.sellingPrice || 0) - (b.sellingPrice || 0);
        if (sortBy === 'price-desc') return (b.sellingPrice || 0) - (a.sellingPrice || 0);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [
    listings,
    searchQuery,
    selectedCategory,
    selectedCourse,
    selectedCondition,
    selectedType,
    selectedCity,
    maxPrice,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedCourse('All Courses');
    setSelectedCondition('All');
    setSelectedType('ALL');
    setSelectedCity('All');
    setMaxPrice('ALL');
    setSortBy('newest');
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategory !== 'All Categories' ||
    selectedCourse !== 'All Courses' ||
    selectedCondition !== 'All' ||
    selectedType !== 'ALL' ||
    selectedCity !== 'All' ||
    maxPrice !== 'ALL';

  const handleOpenSell = () => {
    requireAuth('Sign in or register to list your textbook on BookBridge.', () => {
      setEditingBook(null);
      setSellModalOpen(true);
    });
  };

  const handleReserveClick = (book) => {
    requireAuth(`Please login to request or reserve "${book.title}".`, () => {
      setActiveBook(book);
    });
  };

  const handleToggleWishlist = (book) => {
    requireAuth(`Sign in to save "${book.title}" to your wishlist.`, () => {
      toggleWishlist(book.id);
    });
  };

  const handleSubmitRequest = ({ listing, message, offeredBook }) => {
    requireAuth(`Login to continue with "${listing.title}".`, async () => {
      await createBookRequest({ listing, message, offeredBook });
      setActiveBook(null);
    });
  };

  const handleReport = (listing, reason) => {
    requireAuth('Please sign in to submit a listing report.', () => {
      reportListing(listing, reason);
    });
  };

  const handleSaveListing = async (payload) => {
    if (editingBook) {
      await updateListing(editingBook.id, payload);
      setEditingBook(null);
    } else {
      await createListing(payload);
    }
  };

  const incomingCount = user
    ? requests.filter((r) => r.sellerId === user.id && r.status === 'PENDING').length
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSellModal={handleOpenSell}
        onOpenActivity={(tab) => setActivityDrawer({ open: true, tab })}
        wishlistCount={wishlistIds.length}
        incomingCount={incomingCount}
      />

      {/* HERO SECTION */}
      <section className="relative bg-white border-b border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
                <Leaf className="w-3.5 h-3.5" />
                Student-to-Student Academic Book Reuse
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-navy-900 tracking-tight leading-[1.1]">
                Give Your Books a <span className="text-emerald-600">Second Life.</span>
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Buy affordable textbooks, sell books you no longer need, or share knowledge by donating and exchanging academic books with nearby students.
              </p>

              {/* Hero Search */}
              <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search book title, author, ISBN, or subject..."
                    className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-navy-400 focus:ring-2 focus:ring-navy-100 outline-none transition"
                  />
                </div>
                <a
                  href="#browse-books"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-xl shadow-sm transition shrink-0"
                >
                  Explore Books
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={handleOpenSell}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-navy-900 text-sm font-semibold transition"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  List Your Book
                </button>
                <span className="text-xs text-slate-500">
                  Browse freely without login • Sign in only to reserve or list
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-100 aspect-[16/10]">
                <img
                  src="/images/banners/hero-books.jpg"
                  alt="Neatly stacked academic textbooks on a minimalist student desk"
                  onError={(e) => {
                    e.currentTarget.src = '/images/banners/hero-books.svg';
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-white/95 backdrop-blur-md rounded-xl px-4 py-2.5 shadow-lg border border-slate-200/70 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-navy-900">
                      {listings.filter((b) => b.status === 'AVAILABLE').length} Textbooks Ready Now
                    </p>
                    <p className="text-slate-500">
                      {backendOnline ? 'Live database catalog' : 'Demo catalog • Local offline images'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES STRIP */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  document.getElementById('browse-books')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                  active
                    ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-navy-300 hover:text-navy-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* BROWSE BOOKS SECTION */}
      <main id="browse-books" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
              Browse Academic Books
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Showing <strong className="text-navy-800">{filteredBooks.length}</strong> textbook
              {filteredBooks.length === 1 ? '' : 's'}
              {!backendOnline && ' (Demo Data)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick listing type pills */}
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'SELL', label: 'Sell' },
                { id: 'DONATE', label: 'Donate' },
                { id: 'EXCHANGE', label: 'Exchange' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedType(t.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                    selectedType === t.id
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl outline-none focus:border-navy-400"
              aria-label="Sort books"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <button
              onClick={() => setShowFilters((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition ${
                showFilters
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 shadow-sm">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Course</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 outline-none"
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Condition</label>
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 outline-none"
              >
                <option value="All">All Conditions</option>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 outline-none"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Max Price</label>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 outline-none"
              >
                <option value="ALL">Any Price</option>
                <option value="0">Free / Exchange Only</option>
                <option value="300">Up to ₹300</option>
                <option value="500">Up to ₹500</option>
                <option value="700">Up to ₹700</option>
              </select>
            </div>
          </div>
        )}

        {hasActiveFilters && (
          <div className="mb-5 flex items-center gap-2 text-xs">
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 font-semibold transition"
            >
              <X className="w-3 h-3" />
              Clear all filters
            </button>
          </div>
        )}

        {/* Book Grid */}
        {filteredBooks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-display text-lg font-bold text-navy-900">No matching books found</h3>
            <p className="text-sm text-slate-500">Try clearing your filters or searching with a broader term.</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                wishlisted={isWishlisted(book.id)}
                onViewDetails={(b) => setActiveBook(b)}
                onReserve={handleReserveClick}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </main>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white border-y border-slate-200/80 py-14 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-display text-3xl font-extrabold text-navy-900">How BookBridge Works</h2>
            <p className="text-sm text-slate-500 mt-2">
              Simple, transparent campus textbook reuse — with 48-hour reservations and dual handover confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Find a Book',
                desc: 'Browse and search affordable textbooks by title, author, ISBN, course, or city without creating an account.',
                icon: Search,
              },
              {
                step: '02',
                title: 'Connect with Students',
                desc: 'Sign in to reserve, request a donation, or propose an exchange. Once accepted, coordinate campus handover via messages.',
                icon: Users,
              },
              {
                step: '03',
                title: 'Reuse and Save',
                desc: 'Meet on campus and both confirm handover. Listings automatically update to Sold, Donated, or Exchanged.',
                icon: RefreshCw,
              },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-navy-900 text-emerald-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-200">{step}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-navy-900">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IMPACT SECTION */}
      <section id="impact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
        <div className="rounded-3xl bg-navy-900 text-white p-8 sm:p-12 overflow-hidden relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-3">
                Demo Goals • Why BookBridge Matters
              </span>
              <h2 className="font-display text-3xl font-extrabold">Affordable Learning. Zero Wasted Books.</h2>
            </div>
            <p className="text-xs text-slate-400 max-w-xs">
              Metrics below reflect illustrative demo catalog values, not live platform-wide totals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Wallet, title: 'Affordable Learning', text: 'Save up to 50–70% compared to retail textbook prices (sample catalog savings).' },
              { icon: Leaf, title: 'Reduced Textbook Waste', text: 'Extend the academic lifecycle of every printed engineering edition.' },
              { icon: Share2, title: 'Student-to-Student Sharing', text: 'Zero middlemen—direct peer exchanges and free donations on campus.' },
              { icon: Library, title: 'Reuse of Resources', text: 'Organized by semester, course, and ISBN for rapid discovery.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-navy-800/70 border border-navy-700 p-5 space-y-2.5">
                <Icon className="w-6 h-6 text-emerald-400" />
                <h3 className="font-display font-bold text-base">{title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      {/* Modals & Drawers */}
      <BookDetailsModal
        book={activeBook}
        wishlisted={activeBook ? isWishlisted(activeBook.id) : false}
        currentUser={user}
        onClose={() => setActiveBook(null)}
        onToggleWishlist={handleToggleWishlist}
        onSubmitRequest={handleSubmitRequest}
        onReport={handleReport}
      />

      <ListingFormModal
        open={sellModalOpen}
        editingBook={editingBook}
        currentUser={user}
        onClose={() => {
          setSellModalOpen(false);
          setEditingBook(null);
        }}
        onSave={handleSaveListing}
      />

      <ActivityDrawer
        open={activityDrawer.open}
        initialTab={activityDrawer.tab}
        onClose={() => setActivityDrawer({ open: false, tab: 'requests' })}
        onEditListing={(book) => {
          setActivityDrawer({ open: false, tab: 'listings' });
          setEditingBook(book);
          setSellModalOpen(true);
        }}
        onOpenBook={(book) => setActiveBook(book)}
      />
    </div>
  );
}
