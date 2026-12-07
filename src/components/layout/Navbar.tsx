'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  Heart,
  Menu,
  ShoppingCart,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCart } from '@/components/checkout/CartContext';
import { POPULAR_CITIES, type NavbarUserSummary } from './navbar/nav-data';
import {
  DEFAULT_NAVBAR_DIMENSION_FILTERS,
  NavbarDimensionPopover,
  type NavbarDimensionFilterValues,
} from './navbar/NavbarDimensionPopover';
import { NavbarMegaMenu } from './navbar/NavbarMegaMenu';
import { NavbarMobileDrawer } from './navbar/NavbarMobileDrawer';
import { NavbarSearchBar } from './navbar/NavbarSearchBar';
import { NavbarTopStrip } from './navbar/NavbarTopStrip';
import { NavbarUserMenu } from './navbar/NavbarUserMenu';

function NavbarUrlSync({
  onSync,
}: {
  onSync: (q: string, filters: NavbarDimensionFilterValues) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    const maxLength = Number(searchParams.get('maxLength'));
    const maxWidth = Number(searchParams.get('maxWidth'));
    const maxHeight = Number(searchParams.get('maxHeight'));
    const maxPrice = Number(searchParams.get('maxPrice'));

    onSync(q, {
      maxLength:
        Number.isFinite(maxLength) && maxLength > 0
          ? maxLength
          : DEFAULT_NAVBAR_DIMENSION_FILTERS.maxLength,
      maxWidth:
        Number.isFinite(maxWidth) && maxWidth > 0
          ? maxWidth
          : DEFAULT_NAVBAR_DIMENSION_FILTERS.maxWidth,
      maxHeight:
        Number.isFinite(maxHeight) && maxHeight > 0
          ? maxHeight
          : DEFAULT_NAVBAR_DIMENSION_FILTERS.maxHeight,
      category: searchParams.get('category') ?? '',
      maxPrice:
        Number.isFinite(maxPrice) && maxPrice > 0
          ? maxPrice
          : DEFAULT_NAVBAR_DIMENSION_FILTERS.maxPrice,
      color: searchParams.get('color') ?? '',
      spaceSaver: searchParams.get('spaceSaver') === 'true',
      assembly: searchParams.get('assembly') === 'true',
    });
  }, [searchParams, onSync]);

  return null;
}

export interface NavbarProps {
  initialUser: NavbarUserSummary | null;
  initialCartCount: number;
  initialWishlistCount: number;
}

export function Navbar({
  initialUser,
  initialCartCount,
  initialWishlistCount,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { wishlistCount: liveWishlistCount } = useWishlist();
  const { cartCount: liveCartCount } = useCart();
  const wishlistCount = liveWishlistCount ?? initialWishlistCount;
  const cartCount = liveCartCount ?? initialCartCount;

  const [selectedCity, setSelectedCity] = useState(POPULAR_CITIES[0].name);
  const [searchQuery, setSearchQuery] = useState('');
  const [urlFilters, setUrlFilters] = useState<NavbarDimensionFilterValues>(
    DEFAULT_NAVBAR_DIMENSION_FILTERS
  );
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const categoriesTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const handleUrlSync = useCallback(
    (q: string, filters: NavbarDimensionFilterValues) => {
      setSearchQuery(q);
      setUrlFilters(filters);
    },
    []
  );

  const hasActiveFilters =
    urlFilters.category !== '' ||
    urlFilters.maxLength < 220 ||
    urlFilters.maxWidth < 130 ||
    urlFilters.maxHeight < 180 ||
    urlFilters.maxPrice < 5_000_000 ||
    urlFilters.color !== '' ||
    urlFilters.spaceSaver ||
    urlFilters.assembly;

  // Close dimension filter popover on click-outside or Escape
  useEffect(() => {
    if (!isFilterOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('#navbar-dimension-popover') ||
        target.closest('[data-dimension-filter-trigger="true"]')
      ) {
        return;
      }
      setIsFilterOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFilterOpen]);

  // Lock background scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Clear pending mega-menu hover timer on unmount
  useEffect(() => {
    return () => {
      if (categoriesTimeoutRef.current) {
        clearTimeout(categoriesTimeoutRef.current);
      }
    };
  }, []);

  const handleCategoriesMouseEnter = () => {
    if (categoriesTimeoutRef.current) {
      clearTimeout(categoriesTimeoutRef.current);
      categoriesTimeoutRef.current = null;
    }
    setIsFilterOpen(false);
    setIsCategoriesOpen(true);
  };

  const handleCategoriesMouseLeave = () => {
    if (categoriesTimeoutRef.current) {
      clearTimeout(categoriesTimeoutRef.current);
    }
    categoriesTimeoutRef.current = setTimeout(() => {
      setIsCategoriesOpen(false);
    }, 180);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsFilterOpen(false);
    const trimmed = searchQuery.trim();
    router.push(
      trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : '/catalog'
    );
  };

  const handleToggleFilter = () => {
    setIsCategoriesOpen(false);
    setIsFilterOpen((prev) => !prev);
  };

  const handleApplyDimensionFilters = (values: NavbarDimensionFilterValues) => {
    const sp = new URLSearchParams();
    const trimmed = searchQuery.trim();
    if (trimmed) sp.set('q', trimmed);
    if (values.category) sp.set('category', values.category);
    if (values.maxLength < 250) sp.set('maxLength', String(values.maxLength));
    if (values.maxWidth < 150) sp.set('maxWidth', String(values.maxWidth));
    if (values.maxHeight < 200) sp.set('maxHeight', String(values.maxHeight));
    if (values.maxPrice < 5_000_000) sp.set('maxPrice', String(values.maxPrice));
    if (values.color) sp.set('color', values.color);
    if (values.spaceSaver) sp.set('spaceSaver', 'true');
    if (values.assembly) sp.set('assembly', 'true');

    setIsFilterOpen(false);
    const qs = sp.toString();
    router.push(qs ? `/catalog?${qs}` : '/catalog');
  };

  const handleResetDimensionFilters = () => {
    const trimmed = searchQuery.trim();
    setIsFilterOpen(false);
    router.push(
      trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : '/catalog'
    );
  };

  const handleContactClick = () => {
    setIsCategoriesOpen(false);
    const footerEl = document.getElementById('main-footer');
    if (footerEl) {
      footerEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isHome = pathname === '/';
  const isCatalog = pathname.startsWith('/catalog');
  const isWishlist = pathname.startsWith('/wishlist');
  const isCart = pathname.startsWith('/cart');
  const isAbout = pathname.startsWith('/about');
  const isBlog = pathname.startsWith('/blog');
  const isMoodboard = pathname.startsWith('/moodboard');
  const isOrders =
    pathname.startsWith('/track') || pathname.startsWith('/orders');

  const dimensionPopoverNode = (
    <NavbarDimensionPopover
      isOpen={isFilterOpen}
      initialValues={urlFilters}
      onClose={() => setIsFilterOpen(false)}
      onApply={handleApplyDimensionFilters}
      onReset={handleResetDimensionFilters}
    />
  );

  return (
    <>
      <Suspense fallback={null}>
        <NavbarUrlSync onSync={handleUrlSync} />
      </Suspense>

      <header className="sticky top-0 z-40 bg-white shadow-xs border-b border-[#F3F4F6] transition-all">
        {/* Top Promo & Announcement Strip */}
        <NavbarTopStrip
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
          isAuthenticated={Boolean(initialUser)}
        />

        {/* Upper Navbar Layer: Brand + Search + Action Icons */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-3.5 sm:py-5">
          <div className="flex items-center justify-between gap-4 sm:gap-6 md:gap-8">
            {/* Brand Title */}
            <Link
              href="/"
              className="text-left group focus:outline-none shrink-0 py-1"
              aria-label="Ruma. Beranda"
            >
              <span className="font-brand font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-[#1A241E] group-hover:text-[#1A241E]/85 transition-colors leading-none select-none inline-block">
                Ruma<span className="text-[#DB9558]">.</span>
              </span>
            </Link>

            {/* Desktop Search & Dimension Filter */}
            <NavbarSearchBar
              variant="desktop"
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSubmitSearch={handleSearchSubmit}
              isFilterOpen={isFilterOpen}
              hasActiveFilters={hasActiveFilters}
              onToggleFilter={handleToggleFilter}
              filterPopover={dimensionPopoverNode}
            />

            {/* Right Action Icons */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <Link
                href="/wishlist"
                id="header-action-wishlist"
                className={`p-2 sm:p-2.5 rounded-full transition-colors relative flex items-center justify-center ${
                  isWishlist
                    ? 'bg-[#1A241E]/10 text-[#1A241E]'
                    : 'hover:bg-[#F3F4F6] text-[#1A241E] hover:text-[#1A241E]'
                }`}
                title="Wishlist Favorit"
                aria-label="Favorit Saya"
              >
                <Heart
                  className="w-5 h-5 sm:w-[22px] sm:h-[22px]"
                  strokeWidth={1.8}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#1A241E] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href="/cart"
                id="header-action-cart"
                className={`p-2 sm:p-2.5 rounded-full transition-colors relative flex items-center justify-center ${
                  isCart
                    ? 'bg-[#1A241E]/10 text-[#1A241E]'
                    : 'hover:bg-[#F3F4F6] text-[#1A241E] hover:text-[#1A241E]'
                }`}
                title="Keranjang Belanja"
                aria-label="Keranjang Belanja"
              >
                <ShoppingCart
                  className="w-5 h-5 sm:w-[22px] sm:h-[22px]"
                  strokeWidth={1.8}
                />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#DB9558] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Auth / User Account Menu */}
              <NavbarUserMenu
                user={initialUser}
                isLoggingOut={isLoggingOut}
                onLogout={handleLogout}
              />

              {/* Mobile Drawer Toggle */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                className="md:hidden flex items-center gap-1.5 p-2 rounded-full text-[#1A241E] hover:bg-[#F3F4F6] active:scale-95 transition-all focus:outline-none ml-1 cursor-pointer"
                aria-label="Buka Menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" strokeWidth={1.8} />
                ) : (
                  <Menu className="w-5 h-5" strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <NavbarSearchBar
            variant="mobile"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSubmitSearch={handleSearchSubmit}
            isFilterOpen={isFilterOpen}
            hasActiveFilters={hasActiveFilters}
            onToggleFilter={handleToggleFilter}
            filterPopover={dimensionPopoverNode}
          />
        </div>

        {/* Lower Navbar Layer: Primary Links & Mega Menu */}
        <div className="border-t border-[#F3F4F6] bg-[#FCFBF8] relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 relative">
            <div className="flex items-center justify-between gap-4 py-3 sm:py-3.5">
              <nav
                aria-label="Navigasi Utama"
                className="flex items-center gap-5 sm:gap-7 lg:gap-9 overflow-x-auto py-0.5"
              >
                <Link
                  href="/"
                  id="nav-link-home"
                  className={`text-sm sm:text-base font-semibold transition-colors whitespace-nowrap py-1 border-b-2 ${
                    isHome
                      ? 'text-[#1A241E] border-[#DB9558] font-bold'
                      : 'text-[#4B5563] border-transparent hover:text-[#1A241E]'
                  }`}
                >
                  Home
                </Link>

                <Link
                  href="/catalog"
                  id="nav-link-shop"
                  className={`text-sm sm:text-base font-semibold transition-colors whitespace-nowrap py-1 border-b-2 ${
                    isCatalog
                      ? 'text-[#1A241E] border-[#DB9558] font-bold'
                      : 'text-[#4B5563] border-transparent hover:text-[#1A241E]'
                  }`}
                >
                  Shop
                </Link>

                <div
                  className={`relative py-1 border-b-2 transition-colors ${
                    isCategoriesOpen ? 'border-[#DB9558]' : 'border-transparent'
                  }`}
                  onMouseEnter={handleCategoriesMouseEnter}
                  onMouseLeave={handleCategoriesMouseLeave}
                >
                  <button
                    type="button"
                    id="nav-link-categories"
                    aria-expanded={isCategoriesOpen}
                    onClick={() => {
                      setIsFilterOpen(false);
                      setIsCategoriesOpen((prev) => !prev);
                    }}
                    className={`flex items-center gap-1.5 text-sm sm:text-base font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isCategoriesOpen
                        ? 'text-[#1A241E] font-bold'
                        : 'text-[#4B5563] hover:text-[#1A241E]'
                    }`}
                  >
                    <span>Categories</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isCategoriesOpen
                          ? 'rotate-180 text-[#1A241E]'
                          : 'text-[#9CA3AF]'
                      }`}
                    />
                  </button>
                </div>

                <Link
                  href="/about"
                  id="nav-link-about-us"
                  className={`text-sm sm:text-base font-semibold transition-colors whitespace-nowrap py-1 border-b-2 ${
                    isAbout
                      ? 'text-[#1A241E] border-[#DB9558] font-bold'
                      : 'text-[#4B5563] border-transparent hover:text-[#1A241E]'
                  }`}
                >
                  About Us
                </Link>

                <button
                  type="button"
                  id="nav-link-contact-us"
                  onClick={handleContactClick}
                  className="text-sm sm:text-base font-semibold text-[#4B5563] border-b-2 border-transparent hover:text-[#1A241E] transition-colors cursor-pointer whitespace-nowrap py-1"
                >
                  Contact Us
                </button>

                <Link
                  href="/blog/sofa-guide"
                  id="nav-link-blog"
                  className={`text-sm sm:text-base font-semibold transition-colors whitespace-nowrap py-1 border-b-2 ${
                    isBlog
                      ? 'text-[#1A241E] border-[#DB9558] font-bold'
                      : 'text-[#4B5563] border-transparent hover:text-[#1A241E]'
                  }`}
                >
                  Blog
                </Link>

                <Link
                  href="/?view=rooms"
                  id="nav-link-shop-by-room"
                  className="text-sm sm:text-base font-semibold text-[#4B5563] border-b-2 border-transparent hover:text-[#1A241E] transition-colors whitespace-nowrap py-1"
                >
                  Shop by Room
                </Link>

                <Link
                  href="/moodboard"
                  id="nav-link-moodboard"
                  className={`text-sm sm:text-base font-semibold transition-colors whitespace-nowrap py-1 border-b-2 ${
                    isMoodboard
                      ? 'text-[#1A241E] border-[#DB9558] font-bold'
                      : 'text-[#DB9558] border-transparent hover:text-[#1A241E]'
                  }`}
                >
                  Moodboard 2D
                </Link>
              </nav>

              {/* Right Quick Shortcuts */}
              <div className="hidden lg:flex items-center gap-4 text-xs text-[#4B5563] shrink-0 font-medium">
                <Link
                  href="/track"
                  id="nav-link-track-cargo"
                  className={`flex items-center gap-1.5 transition-colors ${
                    isOrders
                      ? 'text-[#1A241E] font-bold'
                      : 'hover:text-[#1A241E]'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 text-[#DB9558]" />
                  <span>Lacak Pesanan</span>
                </Link>
                <span className="text-[#D1D5DB]">|</span>
                <button
                  type="button"
                  id="nav-link-room-dimension"
                  data-dimension-filter-trigger="true"
                  aria-expanded={isFilterOpen}
                  aria-controls="navbar-dimension-popover"
                  onClick={handleToggleFilter}
                  className={`transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isFilterOpen || hasActiveFilters
                      ? 'text-[#1A241E] font-bold'
                      : 'hover:text-[#1A241E]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#97A87A]" />
                  <span>Cek Dimensi</span>
                </button>
              </div>
            </div>

            <NavbarMegaMenu
              isOpen={isCategoriesOpen}
              onMouseEnter={handleCategoriesMouseEnter}
              onMouseLeave={handleCategoriesMouseLeave}
              onClose={() => setIsCategoriesOpen(false)}
            />
          </div>
        </div>
      </header>

      <NavbarMobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSubmitSearch={handleSearchSubmit}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        user={initialUser}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggingOut={isLoggingOut}
        onLogout={handleLogout}
        onContactClick={handleContactClick}
        onOpenDimensionFilter={() => setIsFilterOpen(true)}
        hasActiveFilters={hasActiveFilters}
      />
    </>
  );
}
