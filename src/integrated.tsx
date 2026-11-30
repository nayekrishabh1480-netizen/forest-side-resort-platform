import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import HomePage from './HomePage';
import { PageShell } from './components/layout/PageShell';
import { RoomsPage } from './pages/RoomsPage';
import { RestaurantPage } from './pages/RestaurantPage';
import { WeatherPage } from './pages/WeatherPage';
import { ExplorePage } from './pages/ExplorePage';
import {
  AboutPage,
  BookingPage,
  ContactPage,
  GalleryPage,
  HospitalityPage,
  LegalPage,
  PricingPage,
} from './pages/PublicPages';

const AdminLogin = lazy(() =>
  import('./pages/admin/AdminPortal').then((m) => ({ default: m.AdminLogin })),
);
const AdminGate = lazy(() =>
  import('./pages/admin/AdminPortal').then((m) => ({ default: m.AdminGate })),
);

const TITLE_MAP: Record<string, string> = {
  '/': 'Forest Side Resort | Guptkashi, Rudraprayag, Uttarakhand',
  '/about': 'About the Stay | Forest Side Resort',
  '/rooms': 'Stay & Rooms | Forest Side Resort, Guptkashi',
  '/stay': 'Stay & Rooms | Forest Side Resort, Guptkashi',
  '/restaurant': 'Restaurant & Dining | Forest Side Resort, Guptkashi',
  '/book': 'Booking Request | Forest Side Resort',
  '/booking': 'Booking Request | Forest Side Resort',
  '/weather': 'Live Mountain Weather & Travel | Forest Side Resort',
  '/pricing': 'Seasonal Pricing & Quotes | Forest Side Resort',
  '/attractions': 'Explore Rudraprayag & Guptkashi | Forest Side Resort',
  '/explore': 'Explore Rudraprayag & Guptkashi | Forest Side Resort',
  '/experiences': 'Himalayan Experiences | Forest Side Resort',
  '/hospitality': 'Meal Preferences | Forest Side Resort',
  '/gallery': 'Photo Gallery | Forest Side Resort',
  '/contact': 'Contact & Directions | Forest Side Resort',
  '/privacy': 'Privacy Policy | Forest Side Resort',
  '/terms': 'Terms & House Rules | Forest Side Resort',
  '/admin/login': 'Staff Sign In | Forest Side Resort',
};

function SeoAndScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title =
      TITLE_MAP[pathname] ??
      (pathname.startsWith('/admin')
        ? 'Resort Management | Forest Side Resort'
        : 'Forest Side Resort | Guptkashi, Uttarakhand');

    let meta = document.querySelector('meta[name="robots"]');
    if (pathname.startsWith('/admin')) {
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', 'noindex,nofollow');
    } else {
      meta?.remove();
    }
  }, [pathname]);

  return null;
}

export default function IntegratedApp() {
  return (
    <>
      <SeoAndScroll />
      <Routes>
        <Route
          path="/"
          element={
            <PageShell transparentHeader>
              <HomePage />
            </PageShell>
          }
        />
        <Route
          path="/about"
          element={
            <PageShell>
              <AboutPage />
            </PageShell>
          }
        />
        <Route
          path="/rooms"
          element={
            <PageShell>
              <RoomsPage />
            </PageShell>
          }
        />
        <Route
          path="/stay"
          element={
            <PageShell>
              <RoomsPage />
            </PageShell>
          }
        />
        <Route
          path="/restaurant"
          element={
            <PageShell>
              <RestaurantPage />
            </PageShell>
          }
        />
        <Route
          path="/book"
          element={
            <PageShell>
              <BookingPage />
            </PageShell>
          }
        />
        <Route
          path="/booking"
          element={
            <PageShell>
              <BookingPage />
            </PageShell>
          }
        />
        <Route
          path="/pricing"
          element={
            <PageShell>
              <PricingPage />
            </PageShell>
          }
        />
        <Route
          path="/weather"
          element={
            <PageShell>
              <WeatherPage />
            </PageShell>
          }
        />
        <Route
          path="/attractions"
          element={
            <PageShell>
              <ExplorePage mode="explore" />
            </PageShell>
          }
        />
        <Route
          path="/explore"
          element={
            <PageShell>
              <ExplorePage mode="explore" />
            </PageShell>
          }
        />
        <Route
          path="/experiences"
          element={
            <PageShell>
              <ExplorePage mode="experiences" />
            </PageShell>
          }
        />
        <Route
          path="/hospitality"
          element={
            <PageShell>
              <HospitalityPage />
            </PageShell>
          }
        />
        <Route
          path="/gallery"
          element={
            <PageShell>
              <GalleryPage />
            </PageShell>
          }
        />
        <Route
          path="/contact"
          element={
            <PageShell>
              <ContactPage />
            </PageShell>
          }
        />
        <Route
          path="/privacy"
          element={
            <PageShell>
              <LegalPage type="privacy" />
            </PageShell>
          }
        />
        <Route
          path="/terms"
          element={
            <PageShell>
              <LegalPage type="terms" />
            </PageShell>
          }
        />
        <Route
          path="/admin/login"
          element={
            <Suspense fallback={<div className="p-8 text-sm text-[#777D76]">Loading…</div>}>
              <AdminLogin />
            </Suspense>
          }
        />
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div className="p-8 text-sm text-[#777D76]">Loading…</div>}>
              <AdminGate />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <PageShell transparentHeader>
              <HomePage />
            </PageShell>
          }
        />
      </Routes>
    </>
  );
}
