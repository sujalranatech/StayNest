import { useEffect } from "react";
import { PaymentGatewayProvider } from "./components/RazorpaySandboxModal";
import { NivasaAboutPage } from "./pages/NivasaAboutPage";
import { NivasaBookingsPage } from "./pages/NivasaBookingsPage";
import { NivasaDestinationsPage } from "./pages/NivasaDestinationsPage";
import { NivasaHomePage } from "./pages/NivasaHomePage";
import { NivasaHotelDetailPage } from "./pages/NivasaHotelDetailPage";
import { NivasaHotelsPage } from "./pages/NivasaHotelsPage";
import { NivasaLoginPage } from "./pages/NivasaLoginPage";
import { NivasaRoomDetailPage } from "./pages/NivasaRoomDetailPage";
import { NivasaStaysPage } from "./pages/NivasaStaysPage";
import { NivasaThankYouPage } from "./pages/NivasaThankYouPage";
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminGuestsPage } from "./pages/admin/AdminGuestsPage";
import { AdminReportsPage } from "./pages/admin/AdminReportsPage";
import { AdminReservationsPage } from "./pages/admin/AdminReservationsPage";
import { AdminRoomsPage } from "./pages/admin/AdminRoomsPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";
import { SignInPage } from "./pages/admin/SignInPage";
import { SiteFeaturesPage } from "./pages/admin/SiteFeaturesPage";
import { SiteHeroPage } from "./pages/admin/SiteHeroPage";
import { SiteHotelsPage } from "./pages/admin/SiteHotelsPage";
import { SiteRoomsPage } from "./pages/admin/SiteRoomsPage";
import { RouterProvider, useRouter } from "./router";
import { DormstelStoreProvider, useDormstelStore } from "./store/dormstelStore";

function AppRoutes() {
  const { pathname } = useRouter();
  const { adminUser, state, sessionLoading } = useDormstelStore();
  const normalized = pathname.replace(/\/+$/, "") || "/";

  const isAdminRoute =
    normalized === "/admin" ||
    normalized.startsWith("/admin/") ||
    normalized === "/app" ||
    normalized.startsWith("/app/") ||
    normalized === "/sign-in";

  useEffect(() => {
    if (isAdminRoute) return;
    const titles: Record<string, string> = {
      "/": "Nivasa — Curated Stays & Sanctuaries",
      "/stays": "Curated Stays | Nivasa",
      "/destinations": "Destinations | Nivasa",
      "/attractions": "Destinations | Nivasa",
      "/hotels": "Our Hotels | Nivasa",
      "/rooms": "Rooms & Suites | Nivasa",
      "/about": "About Us | Nivasa",
      "/login": "Login | Nivasa",
      "/register": "Register | Nivasa",
      "/bookings": "My Bookings | Nivasa",
      "/my-bookings": "My Bookings | Nivasa",
      "/thank-you": "Reservation Received | Nivasa",
    };
    document.title = titles[normalized] || "Nivasa";
  }, [normalized, isAdminRoute]);

  if (sessionLoading && isAdminRoute) return <div role="status" style={{ padding: 40 }}>Checking your workspace session…</div>;
  if (normalized === "/sign-in") return <SignInPage />;
  if (isAdminRoute && adminUser?.requiresPasswordChange) return <AdminSettingsPage />;
  if (
    normalized === "/admin" ||
    normalized.startsWith("/admin/") ||
    normalized === "/app" ||
    normalized.startsWith("/app/")
  ) {
    if (!adminUser) return <SignInPage />;
  }
  if (normalized === "/admin" || normalized === "/app") return <AdminDashboardPage />;
  if (normalized === "/admin/reservations" || normalized === "/app/reservations") {
    return <AdminReservationsPage />;
  }
  if (normalized === "/admin/rooms" || normalized === "/app/rooms") return <AdminRoomsPage />;
  if (normalized === "/admin/guests" || normalized === "/app/guests") return <AdminGuestsPage />;
  if (normalized === "/admin/reports" || normalized === "/app/reports") return <AdminReportsPage />;
  if (normalized === "/admin/settings" || normalized === "/app/settings") return <AdminSettingsPage />;
  if (normalized === "/admin/site-hotels") return <SiteHotelsPage />;
  if (normalized.startsWith("/admin/site-hotels/")) {
    return <SiteHotelsPage editSlug={normalized.replace("/admin/site-hotels/", "")} />;
  }
  if (normalized === "/admin/site-rooms") return <SiteRoomsPage />;
  if (normalized.startsWith("/admin/site-rooms/")) {
    return <SiteRoomsPage editSlug={normalized.replace("/admin/site-rooms/", "")} />;
  }
  if (normalized === "/admin/site-hero") return <SiteHeroPage />;
  if (normalized.startsWith("/admin/site-hero/slide/")) {
    return <SiteHeroPage editSlideId={Number(normalized.replace("/admin/site-hero/slide/", ""))} />;
  }
  if (normalized === "/admin/site-features") return <SiteFeaturesPage />;
  if (normalized.startsWith("/admin/site-features/attraction/")) {
    return (
      <SiteFeaturesPage
        editAttractionIdx={Number(normalized.replace("/admin/site-features/attraction/", ""))}
      />
    );
  }
  if (normalized.startsWith("/admin/site-features/city/")) {
    return (
      <SiteFeaturesPage
        editCityIdx={Number(normalized.replace("/admin/site-features/city/", ""))}
      />
    );
  }

  if (normalized === "/" || normalized === "/index.html") {
    return <NivasaHomePage />;
  }
  if (normalized === "/stays") {
    return <NivasaStaysPage mode="stays" />;
  }
  if (normalized === "/rooms" || normalized === "/room-list.html") {
    return <NivasaStaysPage mode="rooms" />;
  }
  if (normalized === "/destinations" || normalized === "/attractions" || normalized === "/attraction-list.html") {
    return <NivasaDestinationsPage />;
  }
  if (normalized === "/hotels" || normalized === "/hotel-list.html") {
    return <NivasaHotelsPage />;
  }
  if (normalized === "/about") {
    return <NivasaAboutPage />;
  }
  if (normalized === "/login" || normalized === "/guest-login") {
    return <NivasaLoginPage key={`${normalized}-${state.currentUser?.email || 'guest'}`} initialMode="login" />;
  }
  if (normalized === "/register") {
    return <NivasaLoginPage key={`${normalized}-${state.currentUser?.email || 'guest'}`} initialMode="register" />;
  }
  if (normalized === "/bookings" || normalized === "/my-bookings") {
    return <NivasaBookingsPage />;
  }
  if (normalized === "/hotel-detail.html") {
    return <NivasaHotelDetailPage />;
  }
  if (normalized.startsWith("/hotels/")) {
    const slug = normalized.replace('/hotels/', '');
    return state.hotels.some(h => h.slug === slug) ? <NivasaHotelDetailPage key={slug} slug={slug} /> : <NotFoundPage />;
  }
  if (normalized === "/room-detail-premium-dorms.html") {
    return <NivasaRoomDetailPage slug="premium-dorms" />;
  }
  if (normalized === "/room-detail-supreme-room.html") {
    return <NivasaRoomDetailPage slug="supreme-room" />;
  }
  if (normalized === "/room-detail-deluxe-room.html") {
    return <NivasaRoomDetailPage slug="deluxe-room" />;
  }
  if (normalized.startsWith("/rooms/")) {
    const slug = normalized.replace('/rooms/', '');
    return state.rooms.some(r => r.slug === slug) ? <NivasaRoomDetailPage key={slug} slug={slug} /> : <NotFoundPage />;
  }
  if (normalized === "/thank-you" || normalized === "/thankyou.html") {
    return <NivasaThankYouPage />;
  }

  return <NotFoundPage />;
}

export function App() {
  return (
    <DormstelStoreProvider>
      <PaymentGatewayProvider>
        <RouterProvider>
          <AppRoutes />
        </RouterProvider>
      </PaymentGatewayProvider>
    </DormstelStoreProvider>
  );
}

export default App;
