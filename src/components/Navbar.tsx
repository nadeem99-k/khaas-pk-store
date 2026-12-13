import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  PackageSearch,
  Menu,
  X,
  Globe,
  Truck,
  ChevronDown,
  ChevronRight,
  Home,
  Store,
  Gift,
  Compass,
  ShieldCheck,
  Phone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link, useRouter } from '../context/RouterContext';
import { CATEGORIES, FREE_DELIVERY_THRESHOLD_PKR } from '../data/storeData';
import { formatPrice, USD_RATE } from '../utils/currency';
import { trackEvent } from '../utils/analytics';

export const Navbar: React.FC = () => {
  const {
    products,
    cartCount,
    wishlist,
    currency,
    setCurrency,
    searchQuery,
    setSearchQuery,
    setIsCartOpen,
  } = useStore();
  const { pathname, navigate, isActive } = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(true);
  const [desktopShopHover, setDesktopShopHover] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setDesktopShopHover(false);
  }, [pathname]);

  // Listen for custom open-menu event from MobileBottomNav
  useEffect(() => {
    const onOpenMenu = (e: Event) => {
      const detail = (e as CustomEvent<{ focusSearch?: boolean }>).detail;
      setMobileMenuOpen(true);
      if (detail?.focusSearch) {
        setTimeout(() => mobileSearchRef.current?.focus(), 180);
      }
    };
    window.addEventListener('khaas:open-mobile-menu', onOpenMenu);
    return () => window.removeEventListener('khaas:open-mobile-menu', onOpenMenu);
  }, []);

  // Lock document + body scroll & Escape key when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const scrollY = window.scrollY;
    const prevBodyStyle = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      overflow: document.body.style.overflow,
    };
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.position = prevBodyStyle.position;
      document.body.style.top = prevBodyStyle.top;
      document.body.style.left = prevBodyStyle.left;
      document.body.style.right = prevBodyStyle.right;
      document.body.style.overflow = prevBodyStyle.overflow;
      window.scrollTo(0, scrollY);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  const searchResults =
    searchQuery.trim().length > 0
      ? products
          .filter((p) => {
            const q = searchQuery.toLowerCase();
            return (
              p.name.toLowerCase().includes(q) ||
              p.originCity.toLowerCase().includes(q) ||
              p.categoryLabel.toLowerCase().includes(q) ||
              p.artisanWorkshop.toLowerCase().includes(q) ||
              p.urduTag.toLowerCase().includes(q)
            );
          })
          .slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    if (q) trackEvent('search', { search_term: q });
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-[#0B5D3B] text-white text-[11px] sm:text-xs py-2 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 font-medium min-w-0">
            <Truck className="w-3.5 h-3.5 text-[#F4C465] shrink-0" />
            <span className="truncate">
              Free Delivery on orders of{' '}
              <strong>{formatPrice(FREE_DELIVERY_THRESHOLD_PKR, currency)}</strong> or more • Nationwide COD via TCS &amp; Leopards
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-emerald-100 shrink-0">
            <span className="text-[11px] text-emerald-100">
              {currency === 'USD' ? `1 USD ≈ Rs. ${USD_RATE} (billed in PKR)` : '7-Day Easy Exchange'}
            </span>
            <button
              type="button"
              onClick={() => setCurrency(currency === 'PKR' ? 'USD' : 'PKR')}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-0.5 text-[11px] font-semibold text-white transition-colors cursor-pointer"
              title="Switch display currency"
            >
              <Globe className="w-3 h-3" />
              {currency === 'PKR' ? 'PKR (Rs.)' : 'USD ($)'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E7E0D0] shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Mobile Menu Button + Brand */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] -ml-1.5 rounded-xl text-[#141A16] hover:bg-[#EFEAE0] transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
              <div className="w-9 h-9 rounded-xl bg-[#0B5D3B] text-white flex items-center justify-center font-serif-editorial text-xl font-bold shadow-sm group-hover:bg-[#08472D] transition-colors">
                خ
              </div>
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-tight text-[#141A16]">
                    Khaas<span className="text-[#C8922A]">.pk</span>
                  </span>
                </div>
                <p className="text-[10px] tracking-widest uppercase text-[#5C645E] -mt-1 hidden sm:block">
                  Pakistani Craft &amp; Lifestyle
                </p>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
            <Link
              to="/"
              className={`whitespace-nowrap px-3 xl:px-3.5 py-2 rounded-full text-xs xl:text-sm font-semibold transition-all ${
                isActive('/', true)
                  ? 'bg-[#0B5D3B] text-white hover:bg-[#08472D] hover:text-white shadow-xs'
                  : 'text-[#323A34] hover:bg-[#EFEAE0] hover:text-[#0B5D3B]'
              }`}
            >
              Home
            </Link>

            {/* Shop Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setDesktopShopHover(true)}
              onMouseLeave={() => setDesktopShopHover(false)}
            >
              <Link
                to="/shop"
                className={`whitespace-nowrap inline-flex items-center gap-1 px-3 xl:px-3.5 py-2 rounded-full text-xs xl:text-sm font-semibold transition-all ${
                  isActive('/shop') || isActive('/product')
                    ? 'bg-[#0B5D3B] text-white hover:bg-[#08472D] hover:text-white shadow-xs'
                    : 'text-[#323A34] hover:bg-[#EFEAE0] hover:text-[#0B5D3B]'
                }`}
              >
                Shop
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </Link>

              {desktopShopHover && (
                <div className="absolute left-0 top-full pt-2 w-64 z-50">
                  <div className="rounded-2xl bg-white border border-[#E7E0D0] shadow-xl p-2 space-y-0.5">
                    {CATEGORIES.map((cat) => {
                      const target = cat.id === 'all' ? '/shop' : `/shop/${cat.id}`;
                      return (
                        <Link
                          key={cat.id}
                          to={target}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-sm hover:bg-[#FAF8F3] text-[#141A16] hover:text-[#0B5D3B] transition-colors"
                        >
                          <span className="font-semibold">{cat.name}</span>
                          <span className="text-[11px] text-[#6B736C]">{cat.urdu}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/bundles"
              className={`whitespace-nowrap px-3 xl:px-3.5 py-2 rounded-full text-xs xl:text-sm font-semibold transition-all ${
                isActive('/bundles')
                  ? 'bg-[#0B5D3B] text-white hover:bg-[#08472D] hover:text-white shadow-xs'
                  : 'text-[#323A34] hover:bg-[#EFEAE0] hover:text-[#0B5D3B]'
              }`}
            >
              Gift Bundles
            </Link>

            <Link
              to="/artisans"
              className={`whitespace-nowrap px-3 xl:px-3.5 py-2 rounded-full text-xs xl:text-sm font-semibold transition-all ${
                isActive('/artisans')
                  ? 'bg-[#0B5D3B] text-white hover:bg-[#08472D] hover:text-white shadow-xs'
                  : 'text-[#323A34] hover:bg-[#EFEAE0] hover:text-[#0B5D3B]'
              }`}
            >
              Artisans
            </Link>

            <Link
              to="/shipping-returns"
              className={`whitespace-nowrap px-3 xl:px-3.5 py-2 rounded-full text-xs xl:text-sm font-semibold transition-all ${
                isActive('/shipping-returns')
                  ? 'bg-[#0B5D3B] text-white hover:bg-[#08472D] hover:text-white shadow-xs'
                  : 'text-[#323A34] hover:bg-[#EFEAE0] hover:text-[#0B5D3B]'
              }`}
            >
              Shipping
            </Link>
          </nav>

          {/* Right: Search + Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Instant Search */}
            <div ref={searchRef} className="relative hidden md:block w-48 xl:w-60">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-4 h-4 text-[#6B736C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search kurta, ajrak..."
                  aria-label="Search Pakistani crafts and fashion"
                  className="w-full pl-9 pr-8 xl:pr-14 py-2 text-xs xl:text-sm rounded-full bg-white border border-[#DED6C4] focus:border-[#0B5D3B] focus:ring-2 focus:ring-[#0B5D3B]/15 outline-none transition-all placeholder:text-[#8E958F]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B736C] hover:text-[#141A16] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-[#8E958F] bg-[#FAF8F3] border border-[#E2DAC9] rounded-md absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    Ctrl K
                  </kbd>
                )}
              </form>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E7E0D0] overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-[#F2EDE2]">
                      {searchResults.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="w-full flex items-center gap-3 p-3 text-left hover:bg-[#FAF8F3] transition-colors"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-11 h-11 rounded-lg object-cover bg-[#F2EFE7] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#141A16] truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#6B736C]">
                              {p.originCity} • {formatPrice(p.pricePKR, currency)}
                            </p>
                          </div>
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const q = searchQuery.trim();
                          setSearchFocused(false);
                          if (q) trackEvent('search', { search_term: q });
                          navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
                        }}
                        className="w-full py-2.5 text-xs font-semibold text-[#0B5D3B] hover:bg-[#FAF8F3] text-center cursor-pointer"
                      >
                        View all matches in Shop →
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-[#6B736C]">
                      No products matched “{searchQuery}”
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Track Order Page Link */}
            <Link
              to="/track-order"
              className={`whitespace-nowrap hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${
                isActive('/track-order')
                  ? 'bg-[#0B5D3B] text-white hover:bg-[#08472D] hover:text-white border-[#0B5D3B]'
                  : 'text-[#141A16] hover:bg-[#EFEAE0] border-[#E2DAC9]'
              }`}
              title="Track your TCS / Leopards Order"
            >
              <PackageSearch className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline">Track Order</span>
            </Link>

            {/* Wishlist Page Link */}
            <Link
              to="/wishlist"
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-[#EFEAE0] text-[#141A16] transition-colors"
              aria-label="Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlist.length > 0 && isActive('/wishlist')
                    ? 'fill-[#B42318] text-[#B42318]'
                    : isActive('/wishlist')
                    ? 'text-[#B42318]'
                    : ''
                }`}
              />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8922A] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Bag Button (opens CartDrawer on desktop/quick view, or link) */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 sm:gap-2 pl-2.5 sm:pl-3 pr-3 sm:pr-3.5 py-2 rounded-full bg-[#141A16] hover:bg-[#0B5D3B] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer min-h-[40px]"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#C8922A] text-white text-xs font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/55 backdrop-blur-xs overscroll-contain touch-none"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[86vw] max-w-sm bg-[#FAF8F3] h-full shadow-2xl border-r border-[#E7E0D0] flex flex-col animate-slide-in-left touch-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-4 py-3.5 bg-white border-b border-[#E7E0D0] flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-[#0B5D3B] text-white flex items-center justify-center font-serif-editorial text-lg font-bold">
                  خ
                </div>
                <span className="font-serif-editorial text-xl font-bold text-[#141A16]">
                  Khaas<span className="text-[#C8922A]">.pk</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-full hover:bg-[#EFEAE0] flex items-center justify-center text-[#141A16] cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Mobile Search Form + Instant Results */}
              <div className="space-y-2">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="w-4 h-4 text-[#6B736C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={mobileSearchRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search kurta, chappal, Multan pottery..."
                    aria-label="Search store"
                    className="w-full pl-10 pr-10 py-3 text-sm rounded-2xl bg-white border border-[#DED6C4] outline-none focus:border-[#0B5D3B]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B736C] p-1"
                      aria-label="Clear mobile search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </form>

                {searchQuery.trim().length > 0 && (
                  <div className="rounded-2xl bg-white border border-[#E7E0D0] divide-y divide-[#F2EDE2] overflow-hidden">
                    {searchResults.length > 0 ? (
                      <>
                        {searchResults.map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 p-2.5 hover:bg-[#FAF8F3]"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-[#141A16] truncate">{p.name}</p>
                              <p className="text-[11px] text-[#0B5D3B] font-semibold">
                                {formatPrice(p.pricePKR, currency)}
                              </p>
                            </div>
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={handleSearchSubmit}
                          className="w-full py-2.5 text-xs font-bold text-[#0B5D3B] bg-[#FAF8F3] text-center"
                        >
                          See all results in Shop →
                        </button>
                      </>
                    ) : (
                      <p className="p-3 text-xs text-center text-[#6B736C]">
                        No items matched “{searchQuery}”
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Primary Pages */}
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B736C] px-2 mb-1.5">
                  Explore Store
                </p>
                {[
                  { to: '/', label: 'Home', icon: <Home className="w-4 h-4" />, exact: true },
                  { to: '/shop', label: 'Shop All Collections', icon: <Store className="w-4 h-4" /> },
                  { to: '/bundles', label: 'Festive Gift Bundles', icon: <Gift className="w-4 h-4" /> },
                  { to: '/artisans', label: 'Artisans & Workshops', icon: <Compass className="w-4 h-4" /> },
                  { to: '/track-order', label: 'Track Order (TCS / Leopards)', icon: <PackageSearch className="w-4 h-4" /> },
                  { to: '/shipping-returns', label: 'Shipping & 7-Day Returns', icon: <ShieldCheck className="w-4 h-4" /> },
                  { to: '/contact', label: 'Contact & Studios', icon: <Phone className="w-4 h-4" /> },
                ].map((item) => {
                  const active = isActive(item.to, item.exact);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3 py-3 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[#0B5D3B] text-white'
                          : 'text-[#141A16] hover:bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {item.icon}
                        {item.label}
                      </span>
                      <ChevronRight className="w-4 h-4 opacity-60" />
                    </Link>
                  );
                })}
              </div>

              {/* Collapsible Departments */}
              <div className="rounded-2xl bg-white border border-[#E7E0D0] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileCatOpen((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-[#141A16] cursor-pointer"
                >
                  <span>Shop by Department</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${mobileCatOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileCatOpen && (
                  <div className="px-3 pb-3 grid grid-cols-2 gap-2">
                    {CATEGORIES.slice(1).map((cat) => {
                      const target = `/shop/${cat.id}`;
                      const active = pathname === target;
                      return (
                        <Link
                          key={cat.id}
                          to={target}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`px-3 py-2.5 rounded-xl text-left border transition-colors ${
                            active
                              ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                              : 'bg-[#FAF8F3] text-[#141A16] border-[#EAE2D1]'
                          }`}
                        >
                          <div className="text-xs font-bold leading-tight">{cat.name}</div>
                          <div className="text-[11px] opacity-75 mt-0.5">{cat.urdu}</div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-3.5 bg-white border-t border-[#E7E0D0]">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setCurrency(currency === 'PKR' ? 'USD' : 'PKR')}
                  className="whitespace-nowrap inline-flex items-center justify-center gap-1 text-[11px] font-bold px-2 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16] cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#0B5D3B] shrink-0" />
                  <span>{currency}</span>
                </button>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="whitespace-nowrap inline-flex items-center justify-center gap-1 text-[11px] font-bold px-2 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-[#141A16]"
                >
                  <Heart className="w-3.5 h-3.5 text-[#B42318] shrink-0" />
                  <span>Saved ({wishlist.length})</span>
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="whitespace-nowrap inline-flex items-center justify-center gap-1 text-[11px] font-bold px-2 py-2.5 rounded-xl bg-[#141A16] text-white"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#F4C465] shrink-0" />
                  <span>Bag ({cartCount})</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};
