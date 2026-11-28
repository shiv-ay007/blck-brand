import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingCart, X, ArrowUpRight, Home } from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';
import { useCart } from '../../context/CartContext.jsx';

const menuItems = [
  { label: 'Home', to: '/', tag: 'ARCHIVE ENTRY' },
  { label: 'Collections', to: '/collections', tag: 'LIMITED EDITIONS' },
  { label: 'Shop All', to: '/shop', tag: 'FULL CATALOGUE' },
  { label: 'About', to: '/about', tag: 'THE MANIFESTO' },
  { label: 'Contact', to: '/contact', tag: 'DIRECT DISPATCH' },
];

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === '/';
  const { itemCount, setDrawerOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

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
  }, [pathname]);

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
    if (query.trim()) {
      navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
    }
  };

  // Header appearance: completely transparent fixed floating navbar
  const headerThemeClasses = 'bg-transparent border-transparent text-white';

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
                    <span className="flex items-center gap-1.5 px-3 sm:px-4">
                      <span className="text-[#068F8F] text-[9px]">◆</span>
                      <span>Cash on delivery</span>
                    </span>
                    <span className="flex items-center gap-1.5 px-3 sm:px-4">
                      <span className="text-[#068F8F] text-[9px]">◆</span>
                      <span>Worldwide shipping</span>
                    </span>
                    <span className="flex items-center gap-1.5 px-3 sm:px-4">
                      <span className="text-[#068F8F] text-[9px]">◆</span>
                      <span>Same / next day delivery</span>
                    </span>
                    <span className="flex items-center gap-1.5 px-3 sm:px-4">
                      <span className="text-[#068F8F] text-[9px]">◆</span>
                      <span>7 days easy returns / exchange</span>
                    </span>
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
          {/* Left: Interactive Hamburger + BLCK Logo Capsule Pill in #068F8F */}
          <div className="flex items-center gap-3 sm:gap-4 md:gap-5 z-10">
            <div
              className="group relative flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-white shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer overflow-hidden"
            >
              {/* Subtle liquid shimmer light reflection on hover */}
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

              {/* Hamburger Button on Left with 90-degree rotate animation */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="flex items-center justify-center p-0.5 text-inherit transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110 cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu size={18} strokeWidth={2} />
              </button>

              <span
                className="w-px h-3.5 sm:h-4 bg-white/40 transition-colors duration-300"
                aria-hidden="true"
              />

              {/* Attached BLCK Logo with hover scale and brightness */}
              <Link
                to="/"
                className="flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:brightness-125"
                aria-label="BLCK Home"
              >
                <img
                  src="/assets/blck-wordmark.png"
                  alt="BLCK"
                  className="h-3.5 sm:h-4 md:h-4.5 object-contain filter brightness-0 invert transition-transform duration-300"
                />
              </Link>
            </div>

            {/* Desktop Navigation Link: COLLECTIONS & Home in #068F8F */}
            <div className="hidden md:flex items-center gap-2.5 text-[11px] font-bold tracking-[0.14em] uppercase text-white">
              <NavLink
                to="/collections"
                className={({ isActive }) =>
                  `px-4 py-1.5 sm:py-2 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-white shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300 hover:scale-105 active:scale-95 whitespace-nowrap cursor-pointer ${
                    isActive ? 'ring-2 ring-white/60' : ''
                  }`
                }
              >
                COLLECTIONS
              </NavLink>

              <Link
                to="/"
                title="Home"
                aria-label="Go to Home"
                className="p-2 sm:p-2.5 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-white shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
              >
                <Home size={15} strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Right Navigation: Fixed Floating Search & Trolley Cart Pill in #068F8F */}
          <div className="flex items-center gap-2 sm:gap-3 z-10 flex-shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full border border-[#068F8F] bg-[#068F8F] hover:bg-[#057d7d] text-white shadow-[0_4px_18px_rgba(6,143,143,0.45)] hover:shadow-[0_0_25px_rgba(6,143,143,0.7)] transition-all duration-300">
              <button
                type="button"
                className="p-1 hover:opacity-85 hover:scale-110 transition-all cursor-pointer text-white"
                aria-label="Search products"
                onClick={() => setSearchOpen((val) => !val)}
              >
                <Search size={17} strokeWidth={1.8} />
              </button>

              <span className="w-px h-3.5 bg-white/40" aria-hidden="true" />

              <button
                type="button"
                className="relative p-1 flex items-center gap-1.5 hover:opacity-85 hover:scale-105 transition-all cursor-pointer text-white"
                aria-label={`Open cart with ${itemCount} items`}
                onClick={() => setDrawerOpen(true)}
              >
                <ShoppingCart size={18} strokeWidth={1.8} />
                <span className="text-[10px] sm:text-[11px] font-bold font-mono bg-black/85 text-white px-1.5 py-0.2 rounded-full min-w-[18px] text-center shadow-xs">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>
        </nav>

        {/* Dropdown Search Bar */}
        {searchOpen && (
          <form
            onSubmit={runSearch}
            className="w-full mt-2 border-t border-b px-4 sm:px-6 md:px-16 py-3 sm:py-4 flex items-center gap-3 sm:gap-4 animate-in slide-in-from-top-2 duration-200 bg-[#031d24]/98 backdrop-blur-xl border-[#028f99]/30 text-white shadow-xl pointer-events-auto"
          >
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH DROPS, SOCKS, APPAREL..."
              className="w-full bg-transparent text-xs sm:text-sm md:text-base font-bold tracking-wider outline-none placeholder-white/40 text-white font-mono"
              aria-label="Search query"
            />
            <button
              type="submit"
              className="p-1 hover:text-[#028f99] transition-colors text-white"
              aria-label="Submit search"
            >
              <ArrowUpRight size={18} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1 hover:text-[#028f99] transition-colors text-white/70"
              aria-label="Close search"
            >
              <X size={17} />
            </button>
          </form>
        )}
      </header>

      {/* Fullscreen Luxury Streetwear Menu Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-[100] bg-[#020d11]/98 text-white flex flex-col justify-between p-4 sm:p-6 md:px-12 md:py-6 lg:py-8 backdrop-blur-3xl overflow-y-auto scrollbar-none transition-all duration-300 animate-in fade-in"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 70% 60% at 75% 50%, rgba(6, 143, 143, 0.16) 0%, transparent 70%), radial-gradient(circle at 15% 25%, rgba(6, 143, 143, 0.08) 0%, transparent 40%)',
          }}
        >
          {/* Top Bar */}
          <div className="max-w-[1460px] w-full mx-auto flex items-center justify-between pb-3 md:pb-4 border-b border-white/10 flex-shrink-0">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center group transition-transform duration-300 hover:scale-105"
            >
              <img
                src="/assets/blck-wordmark.png"
                alt="BLCK"
                className="h-5 md:h-6 object-contain brightness-0 invert group-hover:brightness-125 transition-all"
              />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="group flex items-center gap-2.5 text-xs font-bold font-mono tracking-widest uppercase px-4 py-2 border border-[#068F8F]/50 bg-[#068F8F]/15 hover:bg-[#068F8F] text-white rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(6,143,143,0.3)] hover:shadow-[0_0_25px_rgba(6,143,143,0.6)] cursor-pointer"
              aria-label="Close menu"
            >
              <span className="text-white/80 group-hover:text-white transition-colors">CLOSE</span>
              <span className="w-5 h-5 rounded-full bg-white/10 group-hover:bg-white group-hover:text-black flex items-center justify-center transition-all duration-300 group-hover:rotate-90">
                <X size={12} strokeWidth={2.5} />
              </span>
            </button>
          </div>

          {/* Center Content Grid */}
          <div className="max-w-[1460px] w-full mx-auto py-6 sm:py-8 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center flex-1 my-auto">
            {/* Left Nav Column: Sleek Streetwear Navigation Links */}
            <div className="lg:col-span-7 flex flex-col gap-1 sm:gap-2">
              {menuItems.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="group relative flex items-center justify-between py-2.5 sm:py-3.5 border-b border-white/10 hover:border-[#068F8F]/60 transition-all duration-300 overflow-hidden"
                >
                  {/* Subtle hover accent bar */}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#068F8F] group-hover:w-full transition-all duration-500" />

                  <div className="flex items-baseline gap-3 sm:gap-5 md:gap-6">
                    <span className="text-[11px] sm:text-xs md:text-sm font-mono font-bold text-white/30 group-hover:text-[#068F8F] transition-colors duration-300">
                      0{index + 1}
                    </span>
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                      <span className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] xl:text-[48px] font-extrabold tracking-tight uppercase group-hover:translate-x-2 transition-transform duration-300 leading-none">
                        {item.label}
                      </span>
                      <span className="text-[9px] sm:text-[10px] md:text-[11px] font-mono tracking-widest text-[#068F8F] opacity-0 group-hover:opacity-100 sm:-translate-x-2 group-hover:translate-x-2 transition-all duration-300">
                        // {item.tag}
                      </span>
                    </div>
                  </div>

                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white/10 group-hover:border-[#068F8F] group-hover:bg-[#068F8F]/20 flex items-center justify-center transition-all duration-300 flex-shrink-0">
                    <ArrowUpRight
                      size={18}
                      className="text-white/40 group-hover:text-[#068F8F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
                    />
                  </div>
                </NavLink>
              ))}
            </div>

            {/* Right Column: Minimal Animated Streetwear Emblem Only */}
            <div className="lg:col-span-5 flex items-center justify-center lg:pl-10 lg:border-l lg:border-white/10 py-6 sm:py-8 lg:py-0">
              {/* Minimal Animated Geometric Orbital Emblem */}
              <div className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 flex items-center justify-center">
                {/* Outer rotating dashed ring */}
                <div className="absolute inset-0 rounded-full border border-dashed border-[#068F8F]/40 animate-menu-orbit pointer-events-none" />

                {/* Middle counter-rotating precision ring with orbital tick dots */}
                <div className="absolute inset-3 sm:inset-4 rounded-full border border-[#068F8F]/25 animate-menu-orbit-reverse pointer-events-none">
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#068F8F] shadow-[0_0_12px_#068F8F]" />
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#068F8F]/70" />
                  <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#068F8F]/70" />
                  <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#068F8F]/70" />
                </div>

                {/* Rotating Circular Typography Badge (SVG) */}
                <svg
                  className="absolute inset-1.5 sm:inset-2 w-[calc(100%-12px)] sm:w-[calc(100%-16px)] h-[calc(100%-12px)] sm:h-[calc(100%-16px)] animate-menu-orbit pointer-events-none select-none"
                  viewBox="0 0 200 200"
                >
                  <path
                    id="circlePath"
                    d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0"
                    fill="none"
                  />
                  <text className="text-[7.5px] font-mono tracking-[0.24em] fill-white/60 uppercase">
                    <textPath href="#circlePath" startOffset="0%">
                      ✦ BLCK ARCHIVE ✦ NEW DELHI ✦ NO RESTOCKS ✦ EST. 2026 ✦
                    </textPath>
                  </text>
                </svg>

                {/* Center Core: Glowing Disc with Official BLCK Logo */}
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-[#068F8F]/30 via-[#03232b] to-[#01141a] border border-[#068F8F]/60 flex items-center justify-center animate-menu-pulse p-4 sm:p-5 shadow-[0_0_45px_rgba(6,143,143,0.55)]">
                  <img
                    src="/assets/blck-wordmark.png"
                    alt="BLCK"
                    className="w-16 sm:w-20 md:w-24 object-contain brightness-0 invert drop-shadow-[0_0_14px_rgba(6,143,143,0.9)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Footer Bar */}
          <div className="max-w-[1460px] w-full mx-auto pt-3 md:pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 text-[9px] sm:text-[10px] md:text-xs font-mono tracking-widest text-white/40 flex-shrink-0">
            <span>BLCK™ — CRAFTED TO STAND APART</span>
            <div className="flex items-center gap-6">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#068F8F] transition-colors"
              >
                INSTAGRAM ↗
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#068F8F] transition-colors"
              >
                TWITTER ↗
              </a>
              <a
                href="https://whatsapp.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#068F8F] transition-colors"
              >
                WHATSAPP ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
