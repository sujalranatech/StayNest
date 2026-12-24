import React, { useRef, useState } from "react";
import { BookingModal, type BookingTarget } from "../components/BookingModal";
import { StayNestFooter } from "../components/StayNestFooter";
import { addDaysToIso, getTomorrowIso } from "../lib/dateUtils";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import "../styles/staynest.css";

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

export function StayNestHomePage() {
  const { state, logoutGuest } = useDormstelStore();
  const { navigate } = useRouter();
  const user = state.currentUser;
  const tomorrowIso = getTomorrowIso();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [selectedRoom, setSelectedRoom] = useState(state.rooms[0]?.name || "Premium Dorms");
  const [checkIn, setCheckIn] = useState(tomorrowIso);
  const [checkOut, setCheckOut] = useState(() => addDaysToIso(tomorrowIso, 2));
  const [askQuery, setAskQuery] = useState("");
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  const primarySlide = state.heroSlides[0];
  const heroBg =
    primarySlide && primarySlide.image.startsWith("data:")
      ? primarySlide.image
      : "/assets/staynest/hero.png";

  const handleSearchReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate("/login?reason=booking&redirect=/");
      return;
    }
    const matched = state.rooms.find((r) => r.name === selectedRoom) || state.rooms[0];
    if (!matched) return;
    setBookingTarget({
      hotelName: matched.hotelName,
      roomName: matched.name,
      roomPrice: matched.priceFormatted,
    });
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = askQuery.trim().toLowerCase();
    if (!q) {
      navigate("/rooms");
      return;
    }
    const matchedRoom = state.rooms.find((r) => r.name.toLowerCase().includes(q));
    if (matchedRoom) {
      navigate(`/rooms/${matchedRoom.slug}`);
      return;
    }
    navigate("/rooms");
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
            aria-label="StayNest home"
          >
            <img src="/assets/staynest/logo-mark.png" alt="" style={{ width: 36, height: 36 }} />
            <span
              className="sn-display"
              style={{ fontSize: "1.6rem", color: "var(--sn-primary)", lineHeight: 1 }}
            >
              StayNest
            </span>
          </Link>

          <nav aria-label="Primary">
            <ul className="sn-nav-links">
              <li>
                <Link to="/stays">Stays</Link>
              </li>
              <li>
                <Link to="/destinations">Destinations</Link>
              </li>
              <li>
                <Link to="/hotels">Hotels</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
            </ul>
          </nav>

          <div className="d-flex align-items-center gap-3">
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
          </div>
        </div>
      </header>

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
            <p className="sn-eyebrow">Welcome to StayNest &bull; {state.settings.propertyName}</p>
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
                <label htmlFor="snRoomSelect">Destination / Stay</label>
                <select
                  id="snRoomSelect"
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                >
                  {state.rooms.map((r) => (
                    <option key={r.slug} value={r.name}>
                      {r.name} — {r.priceDisplay}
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
                Book Stay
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
                Ask StayNest
              </span>
              <input
                type="text"
                placeholder="Try “Supreme Room”, “Deluxe”, or “Premium Dorms”…"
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
      <section aria-label="Why StayNest" style={{ background: "rgba(244, 237, 224, 0.65)", padding: "56px 0" }}>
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
                    <button
                      type="button"
                      className="sn-btn-primary"
                      style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                      onClick={() => {
                        if (!user) {
                          navigate(`/login?reason=booking&redirect=/rooms/${room.slug}`);
                          return;
                        }
                        setBookingTarget({
                          hotelName: room.hotelName,
                          roomName: room.name,
                          roomPrice: room.priceFormatted,
                        });
                      }}
                    >
                      {user ? "Reserve" : "Login to Book"}
                    </button>
                    <Link
                      to={`/rooms/${room.slug}`}
                      className="sn-btn-outline"
                      style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Hotels & Nearby Destinations */}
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
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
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

            {state.attractions.slice(0, 3).map((att, idx) => (
              <Link
                key={`${att.name}-${idx}`}
                to="/attractions"
                className="text-decoration-none"
                style={{ color: "inherit" }}
              >
                <div className="sn-stay-img-wrap">
                  <img src={att.image} alt={att.name} />
                </div>
                <div className="mt-3 px-1">
                  <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--sn-ink)" }}>
                    {att.name}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--sn-muted)" }}>
                    Nearby Destination
                  </div>
                </div>
              </Link>
            ))}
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
            <Link to="/stays" className="sn-btn-primary" style={{ padding: "14px 28px" }}>
              Explore Stays
            </Link>
            <Link to="/hotels" className="sn-btn-outline" style={{ padding: "14px 28px" }}>
              Our Hotels
            </Link>
          </div>
        </div>
      </section>

      <StayNestFooter />

      <BookingModal target={bookingTarget} onClose={() => setBookingTarget(null)} />
    </div>
  );
}
