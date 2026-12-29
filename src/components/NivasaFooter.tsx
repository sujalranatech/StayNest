import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaFooter() {
  const { state } = useDormstelStore();

  return (
    <footer
      style={{
        background: "var(--sn-surface)",
        borderTop: "1px solid var(--sn-border)",
        padding: "64px 0 28px",
      }}
    >
      <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(240px, 1.4fr) repeat(3, minmax(150px, 1fr))",
            gap: "36px",
          }}
          className="sn-footer-grid"
        >
          {/* Brand Column */}
          <div>
            <Link
              to="/"
              className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3"
            >
              <img src="/assets/staynest/logo-mark.png" alt="" style={{ width: 32, height: 32 }} />
              <span
                className="sn-display"
                style={{ fontSize: "1.6rem", color: "var(--sn-primary)", lineHeight: 1 }}
              >
                Nivasa
              </span>
            </Link>
            <p
              style={{
                fontSize: "0.86rem",
                color: "var(--sn-muted)",
                lineHeight: 1.65,
                maxWidth: "320px",
                marginBottom: "12px",
              }}
            >
              Quiet-luxury sanctuaries crafted for unhurried rest, warm hospitality, and memorable
              getaways.
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--sn-muted)", marginBottom: "4px" }}>
              {state.siteContent.phone}
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--sn-muted)", margin: 0 }}>
              {state.siteContent.email}
            </p>
          </div>

          {/* Explore Column */}
          <div className="d-flex flex-column gap-2" style={{ fontSize: "0.88rem" }}>
            <strong style={{ color: "var(--sn-ink)", marginBottom: "4px" }}>Explore</strong>
            <Link to="/hotels" style={{ color: "var(--sn-muted)", textDecoration: "none" }}>
              Hotels
            </Link>
            <Link to="/destinations" style={{ color: "var(--sn-muted)", textDecoration: "none" }}>
              Destinations
            </Link>
            <Link to="/about" style={{ color: "var(--sn-muted)", textDecoration: "none" }}>
              About Us
            </Link>
          </div>

          {/* Guest Services Column */}
          <div className="d-flex flex-column gap-2" style={{ fontSize: "0.88rem" }}>
            <strong style={{ color: "var(--sn-ink)", marginBottom: "4px" }}>Guest Services</strong>
            <Link to="/hotels" style={{ color: "var(--sn-muted)", textDecoration: "none" }}>
              Room Inquiry
            </Link>
            <a
              href={`mailto:${state.siteContent.email}`}
              style={{ color: "var(--sn-muted)", textDecoration: "none" }}
            >
              24/7 Concierge
            </a>
            <a
              href="https://wa.me/919712925916?text=Hi%20Nivasa%20Concierge%2C%20I%20would%20like%20help%20with%20a%20booking."
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--sn-muted)", textDecoration: "none" }}
            >
              WhatsApp Support
            </a>
            <span style={{ fontSize: "0.8rem", color: "var(--sn-muted)", marginTop: "4px" }}>
              Check-in: 2:00 PM &bull; Check-out: 11:00 AM
            </span>
          </div>

          {/* Sanctuaries Column */}
          <div className="d-flex flex-column gap-2" style={{ fontSize: "0.88rem" }}>
            <strong style={{ color: "var(--sn-ink)", marginBottom: "4px" }}>Featured Hotels</strong>
            {state.hotels.slice(0, 4).map((hotel) => (
              <Link
                key={hotel.slug}
                to={`/hotels/${hotel.slug}`}
                style={{ color: "var(--sn-muted)", textDecoration: "none" }}
              >
                {hotel.name.replace(", Series by Marriott", "")}
              </Link>
            ))}
            {state.hotels.length > 4 && (
              <Link
                to="/hotels"
                style={{ color: "var(--sn-primary)", fontWeight: 600, textDecoration: "none", marginTop: "2px" }}
              >
                View All {state.hotels.length} Hotels →
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div
          className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-5 pt-4"
          style={{
            borderTop: "1px solid var(--sn-border)",
            fontSize: "0.8rem",
            color: "var(--sn-muted)",
          }}
        >
          <span>&copy; {new Date().getFullYear()} Nivasa. All rights reserved.</span>
          <span>{state.siteContent.footerAddress}</span>
        </div>
      </div>
    </footer>
  );
}
