import { NivasaLayout } from "../components/NivasaLayout";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaDestinationsPage() {
  const { state } = useDormstelStore();

  return (
    <NivasaLayout>
      {/* Split Editorial Intro */}
      <section style={{ background: "var(--sn-surface)", padding: "64px 0", borderBottom: "1px solid var(--sn-border)" }}>
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "0 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
            gap: "40px",
            alignItems: "center",
          }}
        >
          <div>
            <p className="sn-eyebrow">Destinations</p>
            <h1
              className="sn-display mt-2"
              style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)", lineHeight: 1.05, color: "var(--sn-ink)" }}
            >
              Places worth slowing down for.
            </h1>
            <p style={{ color: "var(--sn-muted)", marginTop: 16, fontSize: "15px", lineHeight: 1.65 }}>
              From serene lakeside retreats and historic palaces to vibrant cultural landmarks near{" "}
              {state.settings.propertyName}.
            </p>
            <Link to="/hotels" className="sn-btn-primary mt-3">
              Browse Nearby Hotels →
            </Link>
          </div>

          <div className="sn-stay-img-wrap" style={{ aspectRatio: "16 / 10" }}>
            <img
              src={state.hotels[0]?.cardImage || "/assets/images/attractions/lakshmi-vilas-palace.webp"}
              alt={state.hotels[0]?.name || "Nivasa Destinations"}
            />
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section style={{ padding: "72px 0 96px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
              gap: "28px",
            }}
          >
            {state.attractions.map((att, idx) => (
              <div
                key={`${att.name}-${idx}`}
                style={{
                  borderRadius: "24px",
                  overflow: "hidden",
                  background: "#ffffff",
                  border: "1px solid var(--sn-border)",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <div className="sn-stay-img-wrap" style={{ borderRadius: 0, flexShrink: 0 }}>
                  <img src={att.image} alt={att.name} />
                </div>
                <div
                  className="p-4 d-flex justify-content-between align-items-center"
                  style={{ gap: "12px", flex: 1 }}
                >
                  <div style={{ minWidth: 0 }}>
                    <h2
                      className="sn-display"
                      style={{ fontSize: "1.4rem", lineHeight: 1.2, margin: 0 }}
                    >
                      {att.name}
                    </h2>
                    <span style={{ fontSize: "0.8rem", color: "var(--sn-muted)" }}>
                      Curated Destination
                    </span>
                  </div>
                  <Link
                    to="/hotels"
                    className="sn-btn-outline"
                    style={{
                      padding: "6px 14px",
                      fontSize: "0.8rem",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    Stay Nearby
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Hotels Near These Destinations */}
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mt-5 pt-4 mb-4">
            <div>
              <p className="sn-eyebrow">Our Hotels</p>
              <h2 className="sn-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", margin: 0 }}>
                Hotels near these destinations
              </h2>
            </div>
            <Link to="/hotels" className="sn-btn-outline">
              All Hotels ({state.hotels.length}) →
            </Link>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
              gap: "28px",
            }}
          >
            {state.hotels.map((hotel) => (
              <Link
                key={hotel.slug}
                to={`/hotels/${hotel.slug}`}
                className="text-decoration-none"
                style={{
                  borderRadius: "24px",
                  overflow: "hidden",
                  background: "#ffffff",
                  border: "1px solid var(--sn-border)",
                  color: "inherit",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <div className="sn-stay-img-wrap" style={{ borderRadius: 0, flexShrink: 0 }}>
                  <img src={hotel.cardImage} alt={hotel.name} />
                </div>
                <div
                  className="p-4 d-flex justify-content-between align-items-center"
                  style={{ gap: "12px", flex: 1 }}
                >
                  <div style={{ minWidth: 0 }}>
                    <h3
                      className="sn-display"
                      style={{ fontSize: "1.35rem", lineHeight: 1.2, margin: 0 }}
                    >
                      {hotel.name}
                    </h3>
                    <span style={{ fontSize: "0.8rem", color: "var(--sn-muted)" }}>
                      {hotel.shortLocation}
                    </span>
                  </div>
                  <span
                    className="sn-btn-outline"
                    style={{
                      padding: "6px 14px",
                      fontSize: "0.8rem",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    View →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </NivasaLayout>
  );
}
