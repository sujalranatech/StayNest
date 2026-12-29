import { NivasaLayout } from "../components/NivasaLayout";
import { inferAttractionCity } from "../data/dormstelData";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

const DESTINATION_META: Record<string, { region: string; summary: string; objectPosition?: string }> = {
  "Lakshmi Vilas Palace": {
    region: "Vadodara · Heritage",
    summary: "19th-century royal palace known for Indo-Saracenic architecture, sprawling gardens, and museum galleries.",
    objectPosition: "center 25%",
  },
  "Statue Of Unity": {
    region: "Ekta Nagar · Monument",
    summary: "The world's tallest statue set along the Narmada River with viewing galleries, valley trails, and laser shows.",
    objectPosition: "center 10%",
  },
  "Sayaji Baug": {
    region: "Vadodara · Gardens",
    summary: "Historic 113-acre riverside park featuring shaded walkways, floral clocks, and cultural pavilions.",
    objectPosition: "center center",
  },
  "Sursagar Lake": {
    region: "Vadodara · Waterfront",
    summary: "Scenic 18th-century lake in the heart of the city, famous for evening walks and the towering Shiva statue.",
    objectPosition: "center 15%",
  },
  "Champaner-Pavagadh": {
    region: "Panchmahal · UNESCO Site",
    summary: "Ancient hill fort, stepwells, and sandstone mosques overlooking lush volcanic ridges.",
    objectPosition: "center 20%",
  },
  "Jambughoda Sanctuary": {
    region: "Jambughoda · Wildlife",
    summary: "Peaceful forest reserve of teak woodlands, reservoirs, and scenic nature trails.",
    objectPosition: "center center",
  },
  "Baroda Museum": {
    region: "Vadodara · Art & History",
    summary: "Curated collections of fine art, sculptures, textiles, and natural history inside Sayaji Baug.",
    objectPosition: "center 25%",
  },
  "EME Temple": {
    region: "Vadodara · Architecture",
    summary: "Distinctive geodesic aluminum-clad temple surrounded by quiet manicured lawns.",
    objectPosition: "center 30%",
  },
  "Shoolpaneshwar Sanctuary": {
    region: "Narmada · Nature Reserve",
    summary: "Forested Satpura hills, seasonal waterfalls, and tranquil viewpoints near Ekta Nagar.",
    objectPosition: "center 25%",
  },
};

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
            <p className="sn-eyebrow">Destinations & Nearby Sights</p>
            <h1
              className="sn-display mt-2"
              style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)", lineHeight: 1.05, color: "var(--sn-ink)" }}
            >
              Places worth slowing down for.
            </h1>
            <p style={{ color: "var(--sn-muted)", marginTop: 16, fontSize: "15px", lineHeight: 1.65 }}>
              Explore royal palaces, lakeside promenades, UNESCO heritage forts, and forested sanctuaries across Vadodara, Ekta Nagar, and Jambughoda.
            </p>
            <Link to="/hotels" className="sn-btn-primary mt-3">
              Browse Hotels ({state.hotels.length}) →
            </Link>
          </div>

          <div className="sn-stay-img-wrap" style={{ aspectRatio: "16 / 10" }}>
            <img
              src="/assets/images/banners/attractions-banner.webp"
              alt="Vadodara heritage palace and manicured gardens"
              style={{ objectPosition: "center center" }}
            />
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section style={{ padding: "72px 0 96px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <div className="mb-4">
            <p className="sn-eyebrow">Curated Landmarks ({state.attractions.length})</p>
            <h2 className="sn-display mt-1" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", margin: 0 }}>
              Top sights around our stays
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))",
              gap: "28px",
            }}
          >
            {state.attractions.map((att, idx) => {
              const meta = DESTINATION_META[att.name] ?? {
                region: "Gujarat · Landmark",
                summary: "A scenic cultural and natural destination easily accessible from our Nivasa partner hotels.",
              };
              return (
                <article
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
                  <div className="sn-stay-img-wrap" style={{ borderRadius: 0, aspectRatio: "4 / 5", flexShrink: 0 }}>
                    <img
                      src={att.image}
                      alt={att.name}
                      style={{ objectPosition: "center center" }}
                    />
                  </div>
                  <div
                    className="p-4"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      flex: 1,
                      gap: "10px",
                    }}
                  >
                    <span className="sn-eyebrow" style={{ fontSize: "0.7rem", color: "var(--sn-accent)" }}>
                      {meta.region}
                    </span>
                    <h3
                      className="sn-display"
                      style={{ fontSize: "1.45rem", lineHeight: 1.2, margin: 0, color: "var(--sn-ink)" }}
                    >
                      {att.name}
                    </h3>
                    <p
                      style={{
                        fontSize: "0.9rem",
                        lineHeight: 1.55,
                        color: "var(--sn-muted)",
                        margin: 0,
                        flex: 1,
                      }}
                    >
                      {meta.summary}
                    </p>
                    <div style={{ paddingTop: "8px", borderTop: "1px solid var(--sn-border)" }}>
                      <Link
                        to={`/hotels?city=${encodeURIComponent(inferAttractionCity(att))}&place=${encodeURIComponent(att.name)}`}
                        className="sn-btn-outline"
                        style={{
                          padding: "8px 16px",
                          fontSize: "0.82rem",
                          width: "100%",
                          justifyContent: "center",
                        }}
                      >
                        Find Hotels Nearby →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Clean CTA Banner instead of repeating all 9 hotels */}
          <div
            className="mt-5"
            style={{
              background: "var(--sn-surface)",
              border: "1px solid var(--sn-border)",
              borderRadius: "24px",
              padding: "40px 36px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "24px",
            }}
          >
            <div style={{ maxWidth: "620px" }}>
              <p className="sn-eyebrow" style={{ marginBottom: "6px" }}>Stay Nearby</p>
              <h2 className="sn-display" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)", margin: 0 }}>
                Ready to plan your stay around these sights?
              </h2>
              <p style={{ color: "var(--sn-muted)", margin: "8px 0 0", fontSize: "0.95rem", lineHeight: 1.6 }}>
                Browse all {state.hotels.length} partner hotels across Vadodara, Jambughoda, Ekta Nagar, and Godhra and send a room inquiry directly.
              </p>
            </div>
            <Link to="/hotels" className="sn-btn-primary">
              Explore All Hotels →
            </Link>
          </div>
        </div>
      </section>
    </NivasaLayout>
  );
}
