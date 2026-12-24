import { StayNestLayout } from "../components/StayNestLayout";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function StayNestDestinationsPage() {
  const { state } = useDormstelStore();

  return (
    <StayNestLayout>
      {/* Split Editorial Intro */}
      <section style={{ background: "var(--sn-surface)", padding: "64px 0", borderBottom: "1px solid var(--sn-border)" }}>
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "0 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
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
            <Link to="/stays" className="sn-btn-primary mt-3">
              Browse Nearby Stays →
            </Link>
          </div>

          <div className="sn-stay-img-wrap" style={{ aspectRatio: "16 / 10" }}>
            <img src="/assets/staynest/ask-staynest-bg.png" alt="StayNest Destinations" />
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section style={{ padding: "72px 0 96px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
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
                }}
              >
                <div className="sn-stay-img-wrap" style={{ borderRadius: 0 }}>
                  <img src={att.image} alt={att.name} />
                </div>
                <div className="p-4 d-flex justify-content-between align-items-center">
                  <div>
                    <h2 className="sn-display" style={{ fontSize: "1.5rem", margin: 0 }}>
                      {att.name}
                    </h2>
                    <span style={{ fontSize: "0.8rem", color: "var(--sn-muted)" }}>
                      Curated Destination
                    </span>
                  </div>
                  <Link to="/rooms" className="sn-btn-outline" style={{ padding: "6px 14px", fontSize: "0.8rem" }}>
                    Stay Nearby
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </StayNestLayout>
  );
}
