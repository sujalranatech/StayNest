import React, { useRef, useState } from "react";
import { NivasaFooter } from "../components/NivasaFooter";
import { ServiceNotice } from '../components/ServiceNotice';
import { addDaysToIso, getTomorrowIso } from "../lib/dateUtils";
import { Link, useRouter } from "../router";
import { inferAttractionCity, inferCityFromLocation } from "../data/dormstelData";
import { useDormstelStore } from "../store/dormstelStore";
import "../styles/nivasa.css";

const FEATURE_ITEMS = [
  {
    title: "Curated Collection",
    desc: "Handpicked stays that inspire",
    icon: "✓",
  },
  {
    title: "Trusted & Secure",
    desc: "Your safety and comfort come first",
    icon: "🛡",
  },
  {
    title: "Local Concierge",
    desc: "24/7 support for a seamless stay",
    icon: "☎",
  },
  {
    title: "Best Price Guarantee",
    desc: "Exceptional stays at the best rates",
    icon: "★",
  },
];

export function NivasaHomePage() {
  const { state } = useDormstelStore();
  const { navigate } = useRouter();
  const tomorrowIso = getTomorrowIso();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [selectedHotelSlug, setSelectedHotelSlug] = useState<string>("all");
  const [checkIn, setCheckIn] = useState(tomorrowIso);
  const [checkOut, setCheckOut] = useState(() => addDaysToIso(tomorrowIso, 2));
  const [askQuery, setAskQuery] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primarySlide = state.heroSlides[0];
  const heroBg = primarySlide?.image || "/assets/staynest/hero.png";

  const handleSearchReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const query = `?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}&rooms=1`;
    if (selectedHotelSlug !== "all") {
      navigate(`/hotels/${selectedHotelSlug}${query}`);
      return;
    }
    navigate(`/hotels${query}`);
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = askQuery.trim().toLowerCase();
    if (!q) {
      navigate("/hotels");
      return;
    }
    const matchedHotel = state.hotels.find(
      (h) => h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)
    );
    if (matchedHotel) {
      navigate(`/hotels/${matchedHotel.slug}`);
      return;
    }
    const matchedRoom = state.rooms.find((r) => r.name.toLowerCase().includes(q));
    if (matchedRoom) {
      const hotelForRoom = state.hotels.find(
        (h) => h.name.toLowerCase() === matchedRoom.hotelName.toLowerCase()
      );
      navigate(hotelForRoom ? `/hotels/${hotelForRoom.slug}` : "/hotels");
      return;
    }
    navigate("/hotels");
  };

  return (
    <div className="sn-page">
      {/* Transparent Overlay Header */}
      <header className="sn-nav">
        <div className="sn-nav-scrim" aria-hidden="true"></div>
        <div className="sn-nav-inner">
          <Link
            to="/"
            className="d-flex align-items-center gap-2 text-decoration-none"
            aria-label="Nivasa home"
          >
            <img src="/assets/staynest/logo-mark.png" alt="" style={{ width: 36, height: 36 }} />
            <span
              className="sn-display"
              style={{ fontSize: "1.6rem", color: "var(--sn-primary)", lineHeight: 1 }}
            >
              Nivasa
            </span>
          </Link>

          <nav aria-label="Primary">
            <ul className="sn-nav-links">
              <li>
                <Link to="/hotels">Hotels</Link>
              </li>
              <li>
                <Link to="/destinations">Destinations</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
            </ul>
          </nav>

          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="sn-btn-outline d-lg-none"
              style={{ padding: "6px 12px" }}
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="home-mobile-menu"
            >
              ☰
            </button>
            {/* Login functionality commented out for now
            {user ? (
              <>
                <Link
                  to="/bookings"
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "var(--sn-primary)",
                    textDecoration: "none",
                  }}
                >
                  My Bookings
                </Link>
                <Link
                  to="/login"
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "var(--sn-muted)",
                    textDecoration: "none",
                  }}
                  className="d-none d-md-inline-flex"
                >
                  Hi, {user.firstName}
                </Link>
                <button
                  type="button"
                  className="sn-btn-outline"
                  style={{ padding: "8px 16px" }}
                  onClick={logoutGuest}
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="sn-btn-primary">
                Login
              </Link>
            )}
            */}
          </div>
        </div>
        {mobileMenuOpen && (
          <div
            id="home-mobile-menu"
            className="d-lg-none"
            style={{
              background: "rgba(253, 250, 246, 0.98)",
              borderBottom: "1px solid var(--sn-border)",
              padding: "12px 24px 16px",
            }}
          >
            <div className="d-flex flex-column gap-2">
              <Link to="/hotels" onClick={() => setMobileMenuOpen(false)} style={{ padding: "6px 0", color: "var(--sn-ink)", fontWeight: 600, textDecoration: "none" }}>
                Hotels
              </Link>
              <Link to="/destinations" onClick={() => setMobileMenuOpen(false)} style={{ padding: "6px 0", color: "var(--sn-ink)", fontWeight: 500, textDecoration: "none" }}>
                Destinations
              </Link>
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ padding: "6px 0", color: "var(--sn-ink)", fontWeight: 500, textDecoration: "none" }}>
                About Us
              </Link>
            </div>
          </div>
        )}
      </header>

      <ServiceNotice />
      {/* Hero Section */}
      <section className="sn-hero">
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: -1,
            overflow: "hidden",
          }}
        >
          <img
            src={heroBg}
            alt="Cliffside boutique villa overlooking a lake at golden hour"
            className="sn-ken-burns"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(90deg, rgba(253,250,246,0.78) 0%, rgba(253,250,246,0.42) 38%, rgba(253,250,246,0) 65%)",
            }}
          ></div>
        </div>

        <div className="sn-hero-inner">
          <div style={{ maxWidth: "660px" }}>
            <p className="sn-eyebrow">Welcome to Nivasa &bull; {state.settings.propertyName}</p>
            <h1
              className="sn-display mt-3"
              style={{
                fontSize: "clamp(2.6rem, 5.8vw, 4.9rem)",
                lineHeight: 1.02,
                color: "var(--sn-ink)",
                margin: 0,
              }}
            >
              {primarySlide?.title && primarySlide.title !== "Affordable luxury at your fingertips"
                ? primarySlide.title
                : (
                  <>
                    Find your nest.
                    <br />
                    Make it memorable.
                  </>
                )}
            </h1>
            <p
              className="mt-4"
              style={{
                maxWidth: "420px",
                fontSize: "15px",
                lineHeight: 1.6,
                color: "rgba(17,26,19,0.8)",
              }}
            >
              Curated stays for the modern traveler.
              <br />
              Peaceful getaways. Meaningful experiences.
            </p>
          </div>

          <div style={{ maxWidth: "960px", width: "100%" }} className="d-flex flex-column gap-3">
            <form className="sn-search-bar" onSubmit={handleSearchReserve}>
              <div className="sn-search-field">
                <label htmlFor="snHotelSelect">Choose Hotel</label>
                <select
                  id="snHotelSelect"
                  value={selectedHotelSlug}
                  onChange={(e) => setSelectedHotelSlug(e.target.value)}
                >
                  <option value="all">All Hotels &amp; Sanctuaries</option>
                  {state.hotels.map((h) => (
                    <option key={h.slug} value={h.slug}>
                      {h.name} — {h.shortLocation}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sn-search-field">
                <label htmlFor="snCheckIn">Check-in</label>
                <input
                  id="snCheckIn"
                  type="date"
                  min={tomorrowIso}
                  value={checkIn}
                  onChange={(e) => {
                    const nextIn = e.target.value;
                    setCheckIn(nextIn);
                    if (nextIn && checkOut <= nextIn) {
                      setCheckOut(addDaysToIso(nextIn, 1));
                    }
                  }}
                />
              </div>
              <div className="sn-search-field">
                <label htmlFor="snCheckOut">Check-out</label>
                <input
                  id="snCheckOut"
                  type="date"
                  min={addDaysToIso(checkIn || tomorrowIso, 1)}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="sn-btn-primary"
                style={{ height: "54px", padding: "0 26px", fontSize: "0.95rem" }}
              >
                Find stays
              </button>
            </form>

            <form className="sn-ask-box" onSubmit={handleAskSubmit}>
              <span
                style={{
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "var(--sn-primary)",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  background: "var(--sn-accent-pale)",
                }}
              >
                Ask Nivasa
              </span>
              <input
                type="text"
                aria-label="Search stays"
                placeholder="Try “Forest Canopy”, “Lakehouse”, or “Udaipur”…"
                value={askQuery}
                onChange={(e) => setAskQuery(e.target.value)}
              />
              <button type="submit" className="sn-btn-outline" style={{ padding: "6px 14px" }}>
                Search →
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Feature Strip */}
      <section aria-label="Why Nivasa" style={{ background: "rgba(244, 237, 224, 0.65)", padding: "56px 0" }}>
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "0 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "32px",
          }}
        >
          {FEATURE_ITEMS.map((item) => (
            <div key={item.title} className="d-flex align-items-start gap-3">
              <span
                style={{
                  fontSize: "1.2rem",
                  color: "var(--sn-primary)",
                  marginTop: "2px",
                }}
              >
                {item.icon}
              </span>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--sn-ink)" }}>
                  {item.title}
                </div>
                <p style={{ fontSize: "14px", color: "var(--sn-muted)", margin: "4px 0 0" }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Stays Carousel (Live from Store & Admin CMS) */}
      <section id="curated-stays" style={{ padding: "88px 0" }}>
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "0 40px",
            display: "grid",
            gridTemplateColumns: "minmax(0, 320px) minmax(0, 1fr)",
            gap: "48px",
          }}
          className="sn-curated-grid"
        >
          <div>
            <p className="sn-eyebrow">Curated Stays</p>
            <h2
              className="sn-display mt-3"
              style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", lineHeight: 1.05, color: "var(--sn-ink)" }}
            >
              Spaces that
              <br />
              stay with you.
            </h2>
            <p style={{ marginTop: "18px", fontSize: "14.5px", lineHeight: 1.6, color: "var(--sn-muted)" }}>
              From serene dorms to private suites, discover stays designed to help you slow down
              and soak in more.
            </p>
            <div className="d-flex flex-wrap gap-2 mt-4">
              <Link to="/stays" className="sn-btn-primary">
                Explore all stays →
              </Link>
              <button
                type="button"
                className="sn-btn-outline"
                onClick={() => carouselRef.current?.scrollBy({ left: 354, behavior: "smooth" })}
                aria-label="Next stays"
              >
                Next →
              </button>
            </div>
          </div>

          <div ref={carouselRef} className="sn-carousel-track">
            {state.rooms.map((room) => (
              <div key={room.slug} className="sn-stay-card">
                <Link to={`/rooms/${room.slug}`} className="text-decoration-none">
                  <div className="sn-stay-img-wrap">
                    <img src={room.cardImage} alt={room.name} />
                  </div>
                </Link>
                <div className="mt-3 px-1">
                  <div className="d-flex justify-content-between align-items-baseline gap-2">
                    <Link
                      to={`/rooms/${room.slug}`}
                      className="text-decoration-none"
                      style={{ fontSize: "1rem", fontWeight: 600, color: "var(--sn-ink)" }}
                    >
                      {room.name}
                    </Link>
                    <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--sn-primary)" }}>
                      {room.priceDisplay}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--sn-muted)", marginTop: 2 }}>
                    {room.hotelName} &bull; {room.beds}
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    {(() => {
                      const matchedHotel =
                        state.hotels.find(
                          (h) => h.name.toLowerCase() === room.hotelName.toLowerCase()
                        ) || state.hotels[0];
                      return (
                        <Link
                          to={matchedHotel ? `/hotels/${matchedHotel.slug}` : "/hotels"}
                          className="sn-btn-primary"
                          style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                        >
                          Book at Hotel →
                        </Link>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Hotels & Nearby Destinations */}
      {/* Explore by City */}
      <section id="cities" style={{ padding: "56px 0 32px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <p className="sn-eyebrow">Cities We Serve</p>
              <h2 className="sn-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.6rem)", margin: 0 }}>
                Choose your city
              </h2>
            </div>
            <Link to="/hotels" className="sn-btn-outline">
              All Hotels ({state.hotels.length}) →
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
              gap: "24px",
            }}
          >
            {(state.cities && state.cities.length > 0 ? state.cities : [
              {
                name: "Vadodara",
                subtitle: "Heritage, Gardens & Urban Stays",
                image: "/assets/images/cities/vadodara.webp",
              },
              {
                name: "Ekta Nagar",
                subtitle: "Statue of Unity & Narmada Valley",
                image: "/assets/images/cities/ekta-nagar.webp",
              },
              {
                name: "Jambughoda",
                subtitle: "Forest Sanctuary & Spa Retreats",
                image: "/assets/images/cities/jambughoda.webp",
              },
              {
                name: "Godhra",
                subtitle: "Panchmahal Gateway & Heritage",
                image: "/assets/images/cities/godhra.webp",
              },
            ]).map((city) => {
              const count = state.hotels.filter((h) =>
                (h.city || inferCityFromLocation(h.location)).toLowerCase() === city.name.toLowerCase()
              ).length;
              return (
                <Link
                  key={city.name}
                  to={`/hotels?city=${encodeURIComponent(city.name)}`}
                  className="text-decoration-none"
                  style={{
                    color: "inherit",
                    width: "100%",
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    background: "#ffffff",
                    border: "1px solid var(--sn-border)",
                    borderRadius: "24px",
                    overflow: "hidden",
                  }}
                >
                  <div className="sn-stay-img-wrap" style={{ borderRadius: 0, aspectRatio: "4 / 3" }}>
                    <img src={city.image} alt={city.name} style={{ objectPosition: "center center" }} />
                  </div>
                  <div className="p-4">
                    <div className="d-flex justify-content-between align-items-baseline gap-2">
                      <h3 className="sn-display" style={{ fontSize: "1.45rem", margin: 0, color: "var(--sn-ink)" }}>
                        {city.name}
                      </h3>
                      <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--sn-primary)", whiteSpace: "nowrap" }}>
                        {count} {count === 1 ? "Hotel" : "Hotels"}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--sn-muted)", marginTop: "4px" }}>
                      {city.subtitle}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="destinations" style={{ padding: "40px 0 88px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <p className="sn-eyebrow">Properties &amp; Destinations</p>
              <h2 className="sn-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.6rem)", margin: 0 }}>
                Explore our hotels &amp; nearby sights
              </h2>
            </div>
            <div className="d-flex gap-2">
              <Link to="/hotels" className="sn-btn-outline">
                Our Hotels ({state.hotels.length})
              </Link>
              <Link to="/attractions" className="sn-btn-outline">
                Attractions ({state.attractions.length})
              </Link>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
              gap: "24px",
            }}
          >
            {state.hotels.map((hotel) => (
              <Link
                key={hotel.slug}
                to={`/hotels/${hotel.slug}`}
                className="text-decoration-none"
                style={{ color: "inherit" }}
              >
                <div className="sn-stay-img-wrap">
                  <img src={hotel.cardImage} alt={hotel.name} />
                </div>
                <div className="mt-3 px-1">
                  <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--sn-ink)" }}>
                    {hotel.name}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--sn-muted)" }}>
                    {hotel.location}
                  </div>
                </div>
              </Link>
            ))}

          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mt-5 mb-4 pt-3">
            <div>
              <p className="sn-eyebrow">Nearby Places</p>
              <h3 className="sn-display" style={{ fontSize: "clamp(1.5rem, 2.5vw, 2.1rem)", margin: 0 }}>
                Popular places to visit near our hotels
              </h3>
            </div>
            <Link to="/destinations" className="sn-btn-outline">
              All Nearby Places ({state.attractions.length}) →
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))",
              gap: "24px",
            }}
          >
            {state.attractions.slice(0, 6).map((att, idx) => {
              const attCity = inferAttractionCity(att);
              return (
                <Link
                  key={`${att.name}-${idx}`}
                  to={`/hotels?city=${encodeURIComponent(attCity)}&place=${encodeURIComponent(att.name)}`}
                  className="text-decoration-none"
                  style={{ color: "inherit" }}
                >
                  <div className="sn-stay-img-wrap" style={{ aspectRatio: "4 / 5" }}>
                    <img src={att.image} alt={att.name} style={{ objectPosition: "center center" }} />
                  </div>
                  <div className="mt-3 px-1">
                    <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--sn-ink)" }}>
                      {att.name}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--sn-muted)" }}>
                      {attCity} · View Nearest Hotels →
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="about-staynest" style={{ background: "rgba(244, 237, 224, 0.72)", padding: "96px 0" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto", padding: "0 24px", textAlign: "center" }}>
          <h2
            className="sn-display"
            style={{
              fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)",
              lineHeight: 1.05,
              color: "var(--sn-ink)",
            }}
          >
            Your next unforgettable stay begins here.
          </h2>
          <p
            style={{
              margin: "20px auto 0",
              maxWidth: "560px",
              fontSize: "15px",
              lineHeight: 1.65,
              color: "var(--sn-muted)",
            }}
          >
            {state.siteContent.aboutDescription.slice(0, 220)}…
          </p>
          <div className="mt-4 d-flex justify-content-center gap-3 flex-wrap">
            <Link to="/hotels" className="sn-btn-primary" style={{ padding: "14px 28px" }}>
              Explore Hotels &amp; Book →
            </Link>
            <Link to="/destinations" className="sn-btn-outline" style={{ padding: "14px 28px" }}>
              View Destinations
            </Link>
          </div>
        </div>
      </section>

      {/* Guest FAQ */}
      <section style={{ padding: "64px 0", borderTop: "1px solid var(--sn-border)" }}>
        <div style={{ maxWidth: "920px", margin: "0 auto", padding: "0 24px" }}>
          <div className="text-center mb-4">
            <p className="sn-eyebrow">Good to Know</p>
            <h2 className="sn-display mt-1" style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.6rem)" }}>
              Frequently Asked Questions
            </h2>
          </div>
          <div className="d-flex flex-column gap-3">
            {[
              {
                q: "What are the check-in and check-out timings?",
                a: `Standard check-in is at ${state.settings.checkInTime || "14"}:00 and check-out is at ${state.settings.checkOutTime || "11"}:00. Early check-in or late check-out is available on request subject to room availability.`,
              },
              {
                q: "What is your cancellation and refund policy?",
                a: "We offer free cancellation up to 48 hours before check-in. Paid bookings cancelled within the free window are marked for instant refund in your My Bookings page.",
              },
              {
                q: "Is government ID proof required at check-in?",
                a: "Yes, all adult guests are requested to present a valid government-issued photo ID (Aadhaar, Passport, or Driving License) at check-in.",
              },
              {
                q: "Do you have promo codes for direct bookings?",
                a: "Yes! Use code NIVASA10 for 10% off direct website bookings, or LONGSTAY15 for 15% off stays of 3 nights or more.",
              },
            ].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    background: "#ffffff",
                    border: "1px solid var(--sn-border)",
                    borderRadius: "18px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "16px",
                      padding: "18px 22px",
                      border: 0,
                      background: "transparent",
                      textAlign: "left",
                      cursor: "pointer",
                      fontWeight: 700,
                      color: "var(--sn-ink)",
                      fontSize: "0.98rem",
                    }}
                  >
                    <span>{item.q}</span>
                    <span
                      style={{
                        fontSize: "1.2rem",
                        lineHeight: 1,
                        color: "var(--sn-primary)",
                        flexShrink: 0,
                      }}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p
                      style={{
                        color: "var(--sn-muted)",
                        margin: 0,
                        padding: "0 22px 18px",
                        fontSize: "0.9rem",
                        lineHeight: 1.6,
                      }}
                    >
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <a
        href="https://wa.me/919712925916?text=Hi%20Nivasa%20Concierge%2C%20I%20would%20like%20help%20with%20a%20booking."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Nivasa Concierge"
        title="Chat on WhatsApp"
        className="sn-whatsapp-concierge"
        style={{
          position: "fixed",
          right: "20px",
          bottom: "20px",
          zIndex: 60,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "56px",
          height: "56px",
          borderRadius: "999px",
          background: "#ffffff",
          boxShadow: "0 10px 26px rgba(0,0,0,0.22)",
          overflow: "hidden",
          border: "1px solid rgba(0,0,0,0.08)",
        }}
      >
        <img
          src="/assets/staynest/whatsapp-icon.jpg"
          alt="WhatsApp Concierge"
          style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "999px" }}
        />
      </a>

      <NivasaFooter />
    </div>
  );
}
