import { useState } from "react";
import { BookingModal, type BookingTarget } from "../components/BookingModal";
import { NivasaLayout } from "../components/NivasaLayout";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaStaysPage({ mode = "stays" }: { mode?: "stays" | "rooms" }) {
  const { state } = useDormstelStore();
  const { navigate, pathname } = useRouter();
  const user = state.currentUser;
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  const filtered = state.rooms.filter((r) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.hotelName.toLowerCase().includes(q) ||
      r.shortDescription.toLowerCase().includes(q);
    return matchesSearch && r.price <= maxPrice;
  });

  return (
    <NivasaLayout>
      {/* Warm Sand Editorial Header */}
      <section style={{ background: "var(--sn-surface)", padding: "64px 0 56px", borderBottom: "1px solid var(--sn-border)" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <p className="sn-eyebrow">
            {mode === "rooms" ? "Suites & Rooms" : "Curated Stays"}
          </p>
          <h1
            className="sn-display mt-2"
            style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)", lineHeight: 1.05, color: "var(--sn-ink)" }}
          >
            {mode === "rooms"
              ? "Private rooms & serene dormitories."
              : "Spaces crafted for unhurried rest."}
          </h1>
          <p style={{ maxWidth: "560px", color: "var(--sn-muted)", marginTop: "14px", fontSize: "15px" }}>
            Browse our collection of accommodations. Every booking syncs directly with our front desk.
          </p>

          {/* Inline Filter Bar */}
          <div
            className="mt-4 d-flex flex-wrap align-items-center gap-3"
            style={{
              background: "#ffffff",
              border: "1px solid var(--sn-border)",
              borderRadius: "20px",
              padding: "12px 18px",
              maxWidth: "760px",
            }}
          >
            <input
              type="search"
              placeholder="Search suite or hotel…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: "1 1 220px",
                border: 0,
                outline: "none",
                fontSize: "0.92rem",
                background: "transparent",
                color: "var(--sn-ink)",
              }}
            />
            <div className="d-flex align-items-center gap-2" style={{ fontSize: "0.84rem", color: "var(--sn-muted)" }}>
              <span>Max ₹{maxPrice.toLocaleString("en-IN")}</span>
              <input
                type="range"
                min={999}
                max={5000}
                step={100}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ accentColor: "var(--sn-primary)" }}
              />
            </div>
            {(search || maxPrice < 5000) && (
              <button
                type="button"
                className="sn-btn-outline"
                style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                onClick={() => {
                  setSearch("");
                  setMaxPrice(5000);
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stays Grid */}
      <section style={{ padding: "64px 0 96px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          {filtered.length === 0 ? (
            <div
              style={{
                background: "var(--sn-surface)",
                borderRadius: "24px",
                padding: "48px",
                textAlign: "center",
              }}
            >
              <h3 className="sn-display" style={{ fontSize: "1.8rem" }}>
                No stays match your filter.
              </h3>
              <button
                type="button"
                className="sn-btn-primary mt-3"
                onClick={() => {
                  setSearch("");
                  setMaxPrice(5000);
                }}
              >
                Show All Stays
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))",
                gap: "32px",
              }}
            >
              {filtered.map((room) => (
                <article
                  key={room.slug}
                  style={{
                    background: "#ffffff",
                    border: "1px solid var(--sn-border)",
                    borderRadius: "24px",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Link to={`/rooms/${room.slug}`} style={{ display: "block", overflow: "hidden" }}>
                    <div className="sn-stay-img-wrap" style={{ borderRadius: 0 }}>
                      <img src={room.cardImage} alt={room.name} />
                    </div>
                  </Link>
                  <div className="p-4 d-flex flex-column flex-grow-1">
                    <div className="d-flex justify-content-between align-items-baseline gap-2 mb-1">
                      <h2 className="sn-display" style={{ fontSize: "1.65rem", margin: 0 }}>
                        <Link
                          to={`/rooms/${room.slug}`}
                          style={{ color: "var(--sn-ink)", textDecoration: "none" }}
                        >
                          {room.name}
                        </Link>
                      </h2>
                      <span style={{ fontWeight: 600, color: "var(--sn-primary)", fontSize: "0.95rem" }}>
                        {room.priceDisplay}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--sn-muted)", marginBottom: 12 }}>
                      {room.hotelName} &bull; {room.beds} &bull; {room.bathsLabel}
                    </div>
                    <p style={{ fontSize: "0.88rem", color: "var(--sn-muted)", lineHeight: 1.6, flex: 1 }}>
                      {room.shortDescription}
                    </p>
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      {room.amenities.slice(0, 4).map((am) => (
                        <span
                          key={am}
                          style={{
                            fontSize: "0.74rem",
                            padding: "4px 10px",
                            borderRadius: "999px",
                            background: "var(--sn-surface)",
                            color: "var(--sn-ink)",
                          }}
                        >
                          {am}
                        </span>
                      ))}
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="sn-btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => {
                          if (!user) {
                            navigate(`/login?reason=booking&redirect=${encodeURIComponent(pathname)}`);
                            return;
                          }
                          setBookingTarget({
                            hotelName: room.hotelName,
                            roomName: room.name,
                            roomPrice: room.priceFormatted,
                          });
                        }}
                      >
                        {user ? "Reserve Stay" : "Login to Reserve"}
                      </button>
                      <Link to={`/rooms/${room.slug}`} className="sn-btn-outline">
                        Explore
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <BookingModal target={bookingTarget} onClose={() => setBookingTarget(null)} />
    </NivasaLayout>
  );
}
