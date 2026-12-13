import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { StoreProvider } from './context/StoreContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { ToastContainer } from './components/ToastContainer';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AnalyticsConsent } from './components/AnalyticsConsent';
import { CATEGORIES } from './data/storeData';
import { CategoryId } from './types';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BundlesPage } from './pages/BundlesPage';
import { BundleDetailPage } from './pages/BundleDetailPage';
import { ArtisansPage } from './pages/ArtisansPage';
import { ArtisanDetailPage } from './pages/ArtisanDetailPage';
import { FaqPage } from './pages/FaqPage';
import { GuidesPage } from './pages/GuidesPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { ShippingReturnsPage } from './pages/ShippingReturnsPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { RefundPolicyPage } from './pages/RefundPolicyPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

const VALID_CATEGORIES = new Set(CATEGORIES.map((c) => c.id));

function RedirectTo({ to }: { to: string }) {
  const { navigate } = useRouter();
  useEffect(() => {
    navigate(to, { replace: true });
  }, [to, navigate]);
  return null;
}

function PageRouterView() {
  const { pathname } = useRouter();

  if (pathname === '/') {
    return <HomePage />;
  }
  if (pathname === '/shop') {
    return <ShopPage categoryParam="all" />;
  }
  if (pathname === '/shop/fragrance') {
    return <ShopPage categoryParam="craft" />;
  }
  if (pathname.startsWith('/shop/')) {
    const seg = pathname.slice('/shop/'.length);
    if (seg && !seg.includes('/') && VALID_CATEGORIES.has(seg as CategoryId)) {
      return <ShopPage categoryParam={seg as CategoryId} />;
    }
    return <NotFoundPage />;
  }
  if (pathname.startsWith('/product/')) {
    const slug = pathname.slice('/product/'.length);
    if (slug && !slug.includes('/')) {
      return <ProductDetailPage slug={slug} />;
    }
    return <NotFoundPage />;
  }
  if (pathname === '/bundles') {
    return <BundlesPage />;
  }
  if (pathname.startsWith('/bundles/')) {
    const id = pathname.slice('/bundles/'.length);
    if (id && !id.includes('/')) {
      return <BundleDetailPage bundleId={id} />;
    }
    return <NotFoundPage />;
  }
  if (pathname === '/artisans') {
    return <ArtisansPage />;
  }
  if (pathname.startsWith('/artisans/')) {
    const slug = pathname.slice('/artisans/'.length);
    if (slug && !slug.includes('/')) {
      return <ArtisanDetailPage slug={slug} />;
    }
    return <NotFoundPage />;
  }
  if (pathname === '/faq') {
    return <FaqPage />;
  }
  if (pathname === '/blog') {
    return <RedirectTo to="/guides" />;
  }
  if (pathname === '/guides') {
    return <GuidesPage />;
  }
  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length);
    if (slug && !slug.includes('/')) {
      return <GuidesPage slug={slug} />;
    }
    return <NotFoundPage />;
  }
  if (pathname === '/track-order') {
    return <TrackOrderPage />;
  }
  if (pathname === '/cart') {
    return <CartPage />;
  }
  if (pathname === '/checkout') {
    return <CheckoutPage />;
  }
  if (pathname === '/wishlist') {
    return <WishlistPage />;
  }
  if (pathname === '/shipping-returns') {
    return <ShippingReturnsPage />;
  }
  if (pathname === '/refund-policy') {
    return <RefundPolicyPage />;
  }
  if (pathname === '/privacy') {
    return <RedirectTo to="/privacy-policy" />;
  }
  if (pathname === '/privacy-policy') {
    return <PrivacyPolicyPage />;
  }
  if (pathname === '/terms') {
    return <TermsPage />;
  }
  if (pathname === '/about') {
    return <AboutPage />;
  }
  if (pathname === '/contact') {
    return <ContactPage />;
  }
  if (pathname === '/admin') {
    return <AdminPage />;
  }

  return <NotFoundPage />;
}

export function App() {
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <ErrorBoundary scope="root">
      <RouterProvider>
        <StoreProvider>
          <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#141A16]">
            <Navbar />
            <main className="flex-1">
              <ErrorBoundary scope="page">
                <PageRouterView />
              </ErrorBoundary>
            </main>
            <Footer />
            <MobileBottomNav />

            {/* Quick-access Drawers, Modals & Floating Helpers */}
            <ErrorBoundary scope="cart-drawer">
              <CartDrawer />
            </ErrorBoundary>
            <ErrorBoundary scope="quick-view">
              <ProductQuickViewModal />
            </ErrorBoundary>
            <ToastContainer />
            <WhatsAppWidget />
            <AnalyticsConsent />

            {showBackTop && (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                title="Back to top"
                className="fixed bottom-36 md:bottom-21 right-4 sm:right-6 z-30 w-10 h-10 rounded-full bg-white/95 border border-[#DED6C4] text-[#141A16] hover:bg-[#0B5D3B] hover:text-white shadow-lg flex items-center justify-center transition-all cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            )}
          </div>
        </StoreProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}

export default App;
