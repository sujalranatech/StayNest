import { useState } from "react";
import { BookingModal, type BookingTarget } from "../components/BookingModal";
import { StayNestLayout } from "../components/StayNestLayout";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function StayNestRoomDetailPage({ slug }: { slug: string }) {
  const { state } = useDormstelStore();
  const { navigate } = useRouter();
  const user = state.currentUser;
  const room = state.rooms.find((r) => r.slug === slug) || state.rooms[0];
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  const activeImage =
    selectedImage && room.gallery.includes(selectedImage) ? selectedImage : room.cardImage;

  return (
    <StayNestLayout>
      <section style={{ padding: "48px 0 88px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <div className="mb-4">
            <Link to="/rooms" style={{ fontSize: "0.84rem", color: "var(--sn-muted)", textDecoration: "none" }}>
              ← All Rooms &amp; Suites
            </Link>
            <h1 className="sn-display mt-2" style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", margin: 0 }}>
              {room.name}
            </h1>
            <p style={{ color: "var(--sn-muted)", margin: "6px 0 0" }}>
              {room.hotelName} &bull; {room.beds} &bull; {room.bathsLabel}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 2fr) minmax(290px, 1fr)",
              gap: "32px",
              alignItems: "start",
            }}
            className="sn-curated-grid"
          >
            <div>
              <div style={{ borderRadius: "24px", overflow: "hidden", height: "460px", background: "var(--sn-surface)" }}>
                <img
                  src={activeImage}
                  alt={room.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
              <div className="d-flex flex-wrap gap-3 mt-3">
                {room.gallery.map((img, i) => (
                  <img
                    key={`${img}-${i}`}
                    src={img}
                    alt={`${room.name} ${i + 1}`}
                    onClick={() => setSelectedImage(img)}
                    style={{
                      width: "104px",
                      height: "76px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      cursor: "pointer",
                      border: activeImage === img ? "2px solid var(--sn-primary)" : "1px solid var(--sn-border)",
                    }}
                  />
                ))}
              </div>

              <div className="mt-5">
                <h2 className="sn-display" style={{ fontSize: "2rem" }}>
                  About this stay
                </h2>
                <p style={{ color: "var(--sn-muted)", lineHeight: 1.75, fontSize: "15px" }}>
                  {room.description}
                </p>
              </div>

              <div className="mt-4">
                <div className="sn-eyebrow mb-3">Amenities</div>
                <div className="d-flex flex-wrap gap-2">
                  {room.amenities.map((am) => (
                    <span
                      key={am}
                      style={{
                        fontSize: "0.82rem",
                        padding: "7px 14px",
                        borderRadius: "999px",
                        background: "#ffffff",
                        border: "1px solid var(--sn-border)",
                        color: "var(--sn-ink)",
                      }}
                    >
                      {am}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Reservation Card */}
            <aside
              style={{
                background: "#ffffff",
                border: "1px solid var(--sn-border)",
                borderRadius: "24px",
                padding: "24px",
                position: "sticky",
                top: "100px",
              }}
            >
              <div className="sn-eyebrow">Nightly Rate</div>
              <div className="sn-display mt-1" style={{ fontSize: "2.3rem", color: "var(--sn-primary)" }}>
                {room.priceDisplay}
              </div>
              <div style={{ fontSize: "0.85rem", color: "var(--sn-muted)", marginBottom: 20 }}>
                {room.beds} &bull; {room.bathsLabel} &bull; Free Cancellation
              </div>

              <button
                type="button"
                className="sn-btn-primary"
                style={{ width: "100%", padding: "13px 20px", fontSize: "0.95rem" }}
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
                {user ? `Reserve ${room.name}` : "Login to Reserve"}
              </button>

              <div className="mt-4 rounded-4 overflow-hidden" style={{ border: "1px solid var(--sn-border)" }}>
                <iframe
                  title={`${room.hotelName} Map`}
                  src={room.mapEmbedUrl}
                  width="100%"
                  height="240"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                ></iframe>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <BookingModal target={bookingTarget} onClose={() => setBookingTarget(null)} />
    </StayNestLayout>
  );
}
