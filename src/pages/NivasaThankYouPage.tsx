import { NivasaLayout } from "../components/NivasaLayout";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaThankYouPage() {
  const { search } = useRouter();
  const { state, sessionLoading } = useDormstelStore();
  const params = new URLSearchParams(search);
  const ref = params.get("ref");
  const roomParam = params.get("room");
  const checkInParam = params.get("checkIn");
  const checkOutParam = params.get("checkOut");
  const saved = ref ? state.reservations.find((r) => r.ref === ref) : undefined;

  return (
    <NivasaLayout>
      <section style={{ padding: "88px 24px" }}>
        <div
          style={{
            maxWidth: "620px",
            margin: "0 auto",
            background: "#ffffff",
            border: "1px solid var(--sn-border)",
            borderRadius: "28px",
            padding: "48px 36px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "var(--sn-accent-pale)",
              color: "var(--sn-primary)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.6rem",
              marginBottom: "18px",
            }}
          >
            ✓
          </div>
          <h1 className="sn-display" style={{ fontSize: "2.4rem", color: "var(--sn-ink)" }}>
            {saved?.status === 'Cancelled'
              ? 'Inquiry Cancelled'
              : sessionLoading
              ? 'Loading your inquiry…'
              : ref || saved
              ? 'Room Inquiry Received'
              : 'Inquiry Not Found'}
          </h1>
          <p style={{ color: "var(--sn-muted)", lineHeight: 1.65, marginTop: 12 }}>
            {ref || saved
              ? `Thank you! We have received your inquiry for ${saved?.room || roomParam || "your selected suite"} (Ref: ${saved?.ref || ref}). Our concierge team will contact you shortly.`
              : 'Please select a hotel and submit the inquiry form to receive a reference number.'}
          </p>

          {(saved || ref) && (
            <div
              style={{
                background: "var(--sn-surface)",
                borderRadius: "16px",
                padding: "16px 20px",
                textAlign: "left",
                fontSize: "0.86rem",
                margin: "20px 0 28px",
              }}
            >
              <div>
                <strong>Inquiry Ref:</strong> {saved?.ref || ref}
              </div>
              {(saved?.room || roomParam) && (
                <div>
                  <strong>Suite:</strong> {saved?.room || roomParam}
                </div>
              )}
              {(saved?.checkIn || checkInParam) && (
                <div>
                  <strong>Dates:</strong> {saved?.checkIn || checkInParam} → {saved?.checkOut || checkOutParam}
                </div>
              )}
              <div>
                <strong>Status:</strong> {saved?.status || "Inquiry Received"}
              </div>
            </div>
          )}

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            <Link to="/hotels" className="sn-btn-primary">
              Browse Hotels
            </Link>
            <Link to="/" className="sn-btn-outline">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </NivasaLayout>
  );
}
