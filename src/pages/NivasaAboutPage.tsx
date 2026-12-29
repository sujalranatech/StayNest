import { NivasaLayout } from "../components/NivasaLayout";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaAboutPage() {
  const { state } = useDormstelStore();

  return (
    <NivasaLayout>
      {/* Editorial Hero */}
      <section style={{ background: "var(--sn-surface)", padding: "72px 0", borderBottom: "1px solid var(--sn-border)" }}>
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "0 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: "48px",
            alignItems: "center",
          }}
        >
          <div>
            <p className="sn-eyebrow">
              {state.siteContent.aboutSince} &bull; {state.siteContent.aboutExperience}
            </p>
            <h1
              className="sn-display mt-2"
              style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)", lineHeight: 1.05, color: "var(--sn-ink)" }}
            >
              Quiet luxury, designed for rest.
            </h1>
            <p style={{ color: "var(--sn-muted)", marginTop: 18, fontSize: "15px", lineHeight: 1.75 }}>
              {state.siteContent.aboutDescription}
            </p>
            <div className="d-flex flex-wrap gap-3 mt-4">
              <Link to="/stays" className="sn-btn-primary">
                Explore Stays
              </Link>
              <Link to="/hotels" className="sn-btn-outline">
                Our Hotels
              </Link>
            </div>
          </div>

          <div className="sn-stay-img-wrap" style={{ aspectRatio: "4 / 3" }}>
            <img src="/assets/staynest/auth-hero.png" alt="About Nivasa" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "56px 0", borderBottom: "1px solid var(--sn-border)" }}>
        <div
          style={{
            maxWidth: "1440px",
            margin: "0 auto",
            padding: "0 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "24px",
            textAlign: "center",
          }}
        >
          {state.stats.map((st, idx) => (
            <div key={idx}>
              <div className="sn-display" style={{ fontSize: "3rem", color: "var(--sn-primary)" }}>
                {st.number}
              </div>
              <div style={{ fontSize: "0.9rem", color: "var(--sn-muted)" }}>{st.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Facilities & Amenities */}
      <section style={{ padding: "72px 0 96px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <p className="sn-eyebrow">What We Provide</p>
          <h2 className="sn-display mb-4" style={{ fontSize: "2.4rem" }}>
            Thoughtful amenities in every stay
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: "20px",
            }}
          >
            {state.facilities.map((fac, idx) => (
              <div
                key={`${fac.title}-${idx}`}
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--sn-border)",
                  borderRadius: "18px",
                  padding: "20px",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: "0.98rem", color: "var(--sn-ink)" }}>
                  {fac.title}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--sn-muted)", marginTop: 4 }}>
                  Included at {state.settings.propertyName}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </NivasaLayout>
  );
}
