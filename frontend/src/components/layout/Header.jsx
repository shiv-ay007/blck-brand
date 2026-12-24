import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingCart, Bookmark, User, X, ArrowUpRight, Home } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsUserAuthenticated } from '../../store/authSlice.js';
import BrandLogo from '../common/BrandLogo.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useGetCategoriesWithProductsQuery } from '../../store/api/catalogApi.js';

const menuItems = [
  { label: 'Home', to: '/', tag: 'ARCHIVE ENTRY' },
  { label: 'Shop All', to: '/shop', tag: 'FULL CATALOGUE' },
  { label: 'About Us', to: '/about', tag: 'THE MANIFESTO' },
  { label: 'Contact', to: '/contact', tag: 'DIRECT DISPATCH' },
];

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === '/';
  const { itemCount, setDrawerOpen } = useCart();
  const { wishlistCount, setWishlistDrawerOpen } = useWishlist();
  const isAuthenticated = useSelector(selectIsUserAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const [query, setQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');

  const { data: categoriesRes } = useGetCategoriesWithProductsQuery();
  const collections = (categoriesRes?.data || []).map((col) => ({
    id: col._id,
    name: col.name,
  }));

  // Handle scroll state for transparent / solid navbar
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 35);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setMobileActionsOpen(false);
  }, [pathname]);

  // Close mobile user actions popover on outside click
  useEffect(() => {
    if (!mobileActionsOpen) return undefined;
    const handleOutside = (event) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setMobileActionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [mobileActionsOpen]);

  // Lock body scroll and listen for Escape key when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
        setMobileActionsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const runSearch = (event) => {
    event.preventDefault();
    const nextParams = new URLSearchParams();
    if (query.trim()) nextParams.set('q', query.trim());
    if (searchCategory !== 'all') nextParams.set('cat', searchCategory);
    if (nextParams.toString()) {
      navigate(`/shop?${nextParams.toString()}`);
      setSearchOpen(false);
    }
  };

  // Header appearance: completely transparent fixed floating navbar
  const headerThemeClasses = 'bg-transparent border-transparent text-white';

  const tickerPoints = [
    'Same Day Dispatch',
    '7 Days Easy Return',
    'Online Support',
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 pointer-events-none ${headerThemeClasses}`}
      >
        {/* Top Slim Announcement Ticker Bar (Right to Left slide) */}
        <div className="w-full bg-[#040d12]/95 backdrop-blur-md border-b border-white/10 h-7 overflow-hidden flex items-center pointer-events-auto select-none">
          <div className="flex w-max animate-[ticker_48s_linear_infinite] hover:[animation-play-state:paused]">
            {[0, 1].map((copyIndex) => (
              <div key={copyIndex} className="flex items-center shrink-0">
                {Array.from({ length: 4 }).map((_, repeatIndex) => (
                  <div
                    key={repeatIndex}
                    className="flex items-center text-white/80 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.14em] whitespace-nowrap"
                  >
                    {tickerPoints.map((point, pIdx) => (
                      <span key={pIdx} className="flex items-center gap-1.5 px-3 sm:px-4">
                        <span className="text-[#068F8F] text-[9px]">◆</span>
                        <span>{point}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <nav
          className="relative max-w-[1460px] w-full px-3.5 sm:px-6 md:px-10 lg:px-12 mx-auto pt-2 sm:pt-3 flex items-center justify-between pointer-events-auto"
          aria-label="Main navigation"
        >
          {/* Left: Interactive Hamburger + BLCK Logo Capsule Pill in #068F8F (Black Text & Icons) */}
          <div className="flex items-center gap-3 sm:gap-4 md:gap-5 z-10">
            <div
              className="group relative flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-black shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer overflow-hidden"
            >
              {/* Subtle liquid shimmer light reflection on hover */}
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

              {/* Hamburger Button on Left with 90-degree rotate animation (Pure Black) */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="flex items-center justify-center p-0.5 text-black transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110 cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu size={18} strokeWidth={2.2} className="text-black" />
              </button>

              <span
                className="w-px h-3.5 sm:h-4 bg-black/40 transition-colors duration-300"
                aria-hidden="true"
              />

              {/* Attached BLCK Logo with hover scale (Pure Black) */}
              <Link
                to="/"
                className="flex items-center justify-center transition-all duration-300 group-hover:scale-105"
                aria-label="BLCK Home"
              >
                <img
                  src="/assets/blck-wordmark.png"
                  alt="BLCK"
                  className="h-3.5 sm:h-4 md:h-4.5 object-contain filter brightness-0 transition-transform duration-300"
                />
              </Link>
            </div>

            {/* Desktop Navigation Link: Home Icon (Collections removed per user request) */}
            <div className="hidden md:flex items-center gap-2.5">
              <Link
                to="/"
                title="Home"
                aria-label="Go to Home"
                className="p-2 sm:p-2.5 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-black shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
              >
                <Home size={15} strokeWidth={2.2} className="text-black" />
              </Link>
            </div>
          </div>

          {/* Right Navigation: Desktop Full Pill + Mobile User-Icon Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 z-10 flex-shrink-0">
            {/* Desktop & Tablet Full Pill */}
            <div className="hidden md:flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-black shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300">
              <button
                type="button"
                className="p-1 hover:opacity-85 hover:scale-110 transition-all cursor-pointer text-black"
                aria-label="Search products"
                onClick={() => setSearchOpen((val) => !val)}
              >
                <Search size={17} strokeWidth={2.2} className="text-black" />
              </button>

              <span className="w-px h-3.5 bg-black/40" aria-hidden="true" />

              <button
                type="button"
                className="relative p-1 flex items-center gap-1 hover:opacity-85 hover:scale-105 transition-all cursor-pointer text-black"
                aria-label={`Open wishlist with ${wishlistCount} saved items`}
                onClick={() => setWishlistDrawerOpen(true)}
              >
                <Bookmark
                  size={17}
                  strokeWidth={2.2}
                  className="text-black"
                  fill={wishlistCount > 0 ? 'currentColor' : 'none'}
                />
                <span className="text-[10px] sm:text-[11px] font-bold font-mono bg-black/85 text-white px-1.5 py-0.2 rounded-full min-w-[18px] text-center shadow-xs">
                  {wishlistCount}
                </span>
              </button>

              <span className="w-px h-3.5 bg-black/40" aria-hidden="true" />

              <button
                type="button"
                className="relative p-1 flex items-center gap-1.5 hover:opacity-85 hover:scale-105 transition-all cursor-pointer text-black"
                aria-label={`Open cart with ${itemCount} items`}
                onClick={() => setDrawerOpen(true)}
              >
                <ShoppingCart size={18} strokeWidth={2.2} className="text-black" />
                <span className="text-[10px] sm:text-[11px] font-bold font-mono bg-black/85 text-white px-1.5 py-0.2 rounded-full min-w-[18px] text-center shadow-xs">
                  {itemCount}
                </span>
              </button>

              <span className="w-px h-3.5 bg-black/40" aria-hidden="true" />

              <button
                type="button"
                className="relative p-1 flex items-center hover:opacity-85 hover:scale-105 transition-all cursor-pointer text-black"
                aria-label={isAuthenticated ? `Profile (${currentUser?.firstName || 'Account'})` : 'Profile & Sign In'}
                title={isAuthenticated ? `Signed in as ${currentUser?.name || currentUser?.firstName}` : 'Profile / Sign In'}
                onClick={() => navigate('/profile')}
              >
                <User size={18} strokeWidth={2.2} className="text-black" />
                {isAuthenticated && (
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black" />
                )}
              </button>
            </div>

            {/* Phone View Only: Single User Icon Button that opens Search, Wishlist, Cart & Profile menu */}
            <div ref={mobileMenuRef} className="relative flex md:hidden">
              <button
                type="button"
                onClick={() => setMobileActionsOpen((val) => !val)}
                aria-label="Open account, search, wishlist and bag menu"
                aria-expanded={mobileActionsOpen}
                className="relative w-10 h-10 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-black shadow-[0_4px_18px_rgba(6,143,143,0.45)] flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              >
                <User size={18} strokeWidth={2.3} className="text-black" />
                {isAuthenticated && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-black" />
                )}
              </button>

              {mobileActionsOpen && (
                <div className="absolute right-0 top-[calc(100%+10px)] w-56 rounded-2xl bg-[#031d24]/98 backdrop-blur-xl border border-[#068F8F]/40 shadow-2xl p-2 flex flex-col gap-1 text-white z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileActionsOpen(false);
                      setSearchOpen((val) => !val);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Search size={15} className="text-[#7CC5BE]" />
                      Search
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileActionsOpen(false);
                      setWishlistDrawerOpen(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Bookmark
                        size={15}
                        className="text-[#7CC5BE]"
                        fill={wishlistCount > 0 ? 'currentColor' : 'none'}
                      />
                      Wishlist
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#068F8F] text-black">
                      {wishlistCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileActionsOpen(false);
                      setDrawerOpen(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <ShoppingCart size={15} className="text-[#7CC5BE]" />
                      My Bag
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#068F8F] text-black">
                      {itemCount}
                    </span>
                  </button>

                  <div className="h-px bg-white/10 my-0.5" aria-hidden="true" />

                  <button
                    type="button"
                    onClick={() => {
                      setMobileActionsOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#068F8F]/20 hover:bg-[#068F8F]/35 border border-[#068F8F]/35 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#7CC5BE] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <User size={15} />
                      {isAuthenticated
                        ? currentUser?.firstName || 'My Profile'
                        : 'Profile / Sign In'}
                    </span>
                    {isAuthenticated && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Dropdown Search Bar with Category Filter */}
        {searchOpen && (
          <div className="w-full mt-2 border-t border-b px-4 sm:px-6 md:px-16 py-3 sm:py-4 flex flex-col gap-3 animate-in slide-in-from-top-2 duration-200 bg-[#031d24]/98 backdrop-blur-xl border-[#028f99]/30 text-white shadow-xl pointer-events-auto">
            <form onSubmit={runSearch} className="flex items-center gap-3 sm:gap-4">
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                aria-label="Filter search by category"
                className="bg-[#062b34] border border-[#0f4a54] rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#7CC5BE] outline-none cursor-pointer flex-shrink-0"
              >
                <option value="all">All Categories</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH DROPS, SOCKS, COLORS..."
                className="w-full bg-transparent text-xs sm:text-sm md:text-base font-bold tracking-wider outline-none placeholder-white/40 text-white font-mono"
                aria-label="Search query"
              />
              <button
                type="submit"
                className="p-1 hover:text-[#028f99] transition-colors text-white cursor-pointer"
                aria-label="Submit search"
              >
                <ArrowUpRight size={18} strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 hover:text-[#028f99] transition-colors text-white/70 cursor-pointer"
                aria-label="Close search"
              >
                <X size={17} />
              </button>
            </form>

            {/* Quick Category Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/45 mr-1">
                CATEGORIES:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchCategory('all');
                  navigate('/shop');
                  setSearchOpen(false);
                }}
                className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                  searchCategory === 'all'
                    ? 'bg-[#068F8F] text-white border-[#068F8F]'
                    : 'bg-white/5 text-white/75 border-white/15 hover:border-[#7CC5BE] hover:text-white'
                }`}
              >
                All
              </button>
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => {
                    setSearchCategory(col.id);
                    const nextParams = new URLSearchParams();
                    nextParams.set('cat', col.id);
                    if (query.trim()) nextParams.set('q', query.trim());
                    navigate(`/shop?${nextParams.toString()}`);
                    setSearchOpen(false);
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                    searchCategory === col.id
                      ? 'bg-[#068F8F] text-white border-[#068F8F]'
                      : 'bg-white/5 text-white/75 border-white/15 hover:border-[#7CC5BE] hover:text-white'
                  }`}
                >
                  {col.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Sleek Side Slide-Over Menu Drawer (Website remains visible in background, smooth luxury open & close) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMenuOpen(false)}
      >
        {/* Slide-over Drawer Panel */}
        <div
          className={`relative w-full max-w-[380px] sm:max-w-[420px] h-full bg-[#041a20]/96 backdrop-blur-2xl border-r border-[#0f4a54] text-white flex flex-col justify-between p-6 sm:p-8 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] select-none overflow-y-auto scrollbar-none ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundImage:
              'radial-gradient(ellipse 80% 50% at 20% 30%, rgba(6, 143, 143, 0.15) 0%, transparent 70%)',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
            {/* Top Bar: Brand Logo & Close Button */}
            <div className="flex items-center justify-between pb-5 border-b border-white/10 flex-shrink-0">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center group transition-transform duration-300 hover:scale-105"
              >
                <img
                  src="/assets/blck-wordmark.png"
                  alt="BLCK"
                  className="h-5 sm:h-6 object-contain brightness-0 invert"
                />
              </Link>

              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="group flex items-center gap-2 text-xs font-bold font-mono tracking-wider uppercase px-3 py-1.5 border border-[#068F8F]/40 bg-[#068F8F]/10 hover:bg-[#068F8F] text-white rounded-full transition-all duration-300 cursor-pointer"
                aria-label="Close menu"
              >
                <span className="text-white/80 group-hover:text-white transition-colors text-[11px]">CLOSE</span>
                <span className="w-4.5 h-4.5 rounded-full bg-white/10 group-hover:bg-white group-hover:text-black flex items-center justify-center transition-all duration-300">
                  <X size={11} strokeWidth={2.5} />
                </span>
              </button>
            </div>

            {/* Menu Links (Clean list without numbers) */}
            <div className="py-6 sm:py-8 flex flex-col gap-2 flex-1 my-auto">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-[#7CC5BE] mb-2">
                NAVIGATION
              </span>
              {menuItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="group relative flex items-center justify-between py-3 px-3 rounded-xl hover:bg-white/5 border-b border-white/5 hover:border-[#068F8F]/40 transition-all duration-200"
                >
                  <div className="flex flex-col">
                    <span className="text-xl sm:text-2xl font-bold tracking-tight uppercase group-hover:text-[#7CC5BE] group-hover:translate-x-1.5 transition-all duration-200">
                      {item.label}
                    </span>
                    <span className="text-[10px] font-mono tracking-wider text-white/40 group-hover:text-[#7CC5BE]/80 transition-colors mt-0.5">
                      {item.tag}
                    </span>
                  </div>

                  <div className="w-7 h-7 rounded-full bg-white/5 group-hover:bg-[#068F8F] group-hover:text-white flex items-center justify-center transition-all duration-200">
                    <ArrowUpRight
                      size={14}
                      className="text-white/40 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    />
                  </div>
                </NavLink>
              ))}
            </div>

            {/* Bottom Footer Details */}
            <div className="pt-5 border-t border-white/10 flex flex-col gap-4 flex-shrink-0 text-xs font-mono">
              <a
                href="https://wa.me/919899733351"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-[#068F8F]/15 border border-[#068F8F]/30 hover:bg-[#068F8F] text-white transition-all group no-underline"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] text-[#7CC5BE] group-hover:text-white uppercase tracking-wider font-bold">
                    VIP Concierge
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5">
                    Connect on WhatsApp
                  </span>
                </div>
                <ArrowUpRight size={15} className="text-[#7CC5BE] group-hover:text-white" />
              </a>

              <div className="flex items-center justify-between text-[10px] text-white/40 tracking-wider">
                <span>BLCK™ 2026 ARCHIVE</span>
                <div className="flex items-center gap-3">
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-[#7CC5BE] transition-colors">
                    IG ↗
                  </a>
                  <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-[#7CC5BE] transition-colors">
                    X ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}
