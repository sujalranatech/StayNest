import { useEffect } from "react";
import { PaymentGatewayProvider } from "./components/RazorpaySandboxModal";
import { StayNestAboutPage } from "./pages/StayNestAboutPage";
import { StayNestBookingsPage } from "./pages/StayNestBookingsPage";
import { StayNestDestinationsPage } from "./pages/StayNestDestinationsPage";
import { StayNestHomePage } from "./pages/StayNestHomePage";
import { StayNestHotelDetailPage } from "./pages/StayNestHotelDetailPage";
import { StayNestHotelsPage } from "./pages/StayNestHotelsPage";
import { StayNestLoginPage } from "./pages/StayNestLoginPage";
import { StayNestRoomDetailPage } from "./pages/StayNestRoomDetailPage";
import { StayNestStaysPage } from "./pages/StayNestStaysPage";
import { StayNestThankYouPage } from "./pages/StayNestThankYouPage";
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
  const { adminUser } = useDormstelStore();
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
      "/": "StayNest — Curated Stays & Sanctuaries",
      "/stays": "Curated Stays | StayNest",
      "/destinations": "Destinations | StayNest",
      "/attractions": "Destinations | StayNest",
      "/hotels": "Our Hotels | StayNest",
      "/rooms": "Rooms & Suites | StayNest",
      "/about": "About Us | StayNest",
      "/login": "Login | StayNest",
      "/register": "Register | StayNest",
      "/bookings": "My Bookings | StayNest",
      "/my-bookings": "My Bookings | StayNest",
      "/thank-you": "Reservation Received | StayNest",
    };
    document.title = titles[normalized] || "StayNest";
  }, [normalized, isAdminRoute]);

  if (normalized === "/sign-in") return <SignInPage />;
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
  if (normalized === "/admin/site-rooms") return <SiteRoomsPage />;
  if (normalized === "/admin/site-hero") return <SiteHeroPage />;
  if (normalized === "/admin/site-features") return <SiteFeaturesPage />;

  if (normalized === "/" || normalized === "/index.html") {
    return <StayNestHomePage />;
  }
  if (normalized === "/stays") {
    return <StayNestStaysPage mode="stays" />;
  }
  if (normalized === "/rooms" || normalized === "/room-list.html") {
    return <StayNestStaysPage mode="rooms" />;
  }
  if (normalized === "/destinations" || normalized === "/attractions" || normalized === "/attraction-list.html") {
    return <StayNestDestinationsPage />;
  }
  if (normalized === "/hotels" || normalized === "/hotel-list.html") {
    return <StayNestHotelsPage />;
  }
  if (normalized === "/about") {
    return <StayNestAboutPage />;
  }
  if (normalized === "/login" || normalized === "/guest-login") {
    return <StayNestLoginPage initialMode="login" />;
  }
  if (normalized === "/register") {
    return <StayNestLoginPage initialMode="register" />;
  }
  if (normalized === "/bookings" || normalized === "/my-bookings") {
    return <StayNestBookingsPage />;
  }
  if (normalized === "/hotel-detail.html") {
    return <StayNestHotelDetailPage />;
  }
  if (normalized.startsWith("/hotels/")) {
    return <StayNestHotelDetailPage slug={normalized.replace("/hotels/", "")} />;
  }
  if (normalized === "/room-detail-premium-dorms.html") {
    return <StayNestRoomDetailPage slug="premium-dorms" />;
  }
  if (normalized === "/room-detail-supreme-room.html") {
    return <StayNestRoomDetailPage slug="supreme-room" />;
  }
  if (normalized === "/room-detail-deluxe-room.html") {
    return <StayNestRoomDetailPage slug="deluxe-room" />;
  }
  if (normalized.startsWith("/rooms/")) {
    return <StayNestRoomDetailPage slug={normalized.replace("/rooms/", "")} />;
  }
  if (normalized === "/thank-you" || normalized === "/thankyou.html") {
    return <StayNestThankYouPage />;
  }

  return <StayNestHomePage />;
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
