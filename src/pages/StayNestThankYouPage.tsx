import { usePaymentGateway } from "../components/RazorpaySandboxModal";
import { StayNestLayout } from "../components/StayNestLayout";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function StayNestThankYouPage() {
  const { search } = useRouter();
  const { state, markReservationPaid } = useDormstelStore();
  const { openPaymentGateway } = usePaymentGateway();
  const params = new URLSearchParams(search);
  const room = params.get("room");
  const ref = params.get("ref");
  const saved = ref ? state.reservations.find((r) => r.ref === ref) : undefined;

  return (
    <StayNestLayout>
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
            {saved?.paymentStatus === "Paid"
              ? "Booking Confirmed & Paid"
              : "Reservation Request Received"}
          </h1>
          <p style={{ color: "var(--sn-muted)", lineHeight: 1.65, marginTop: 12 }}>
            {saved?.paymentStatus === "Paid"
              ? `Thank you! Your payment for ${room || saved.room} (Ref: ${saved.ref}) is confirmed.`
              : room
              ? `We have received your booking inquiry for ${room}${ref ? ` (Ref: ${ref})` : ""}. Our concierge team will confirm availability shortly.`
              : "We have received your booking inquiry. Our concierge team will confirm availability shortly."}
          </p>

          {saved && (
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
                <strong>Booking Ref:</strong> {saved.ref}
              </div>
              <div>
                <strong>Dates:</strong> {saved.checkIn} → {saved.checkOut} ({saved.nights} nights)
              </div>
              <div>
                <strong>Total (incl. 12% GST):</strong> ₹
                {(saved.total + Math.round(saved.total * 0.12)).toLocaleString("en-IN")}
              </div>
              <div>
                <strong>Status:</strong> {saved.status}
              </div>
              <div>
                <strong>Payment:</strong>{" "}
                {saved.paymentStatus === "Paid"
                  ? `Paid via ${saved.paymentMethod} (${saved.paymentId})`
                  : "Unpaid (Pay at Hotel)"}
              </div>
            </div>
          )}

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            {saved && saved.paymentStatus !== "Paid" && (
              <button
                type="button"
                className="sn-btn-primary"
                onClick={() => {
                  const grand = saved.total + Math.round(saved.total * 0.12);
                  openPaymentGateway({
                    bookingRef: saved.ref,
                    roomName: saved.room,
                    amountInInr: grand,
                    guestName: saved.guest.name,
                    guestEmail: saved.guest.email || state.currentUser?.email || "",
                    guestPhone: saved.guest.phone || state.currentUser?.phone || "",
                    onSuccess: (methodLabel, paymentId) => {
                      markReservationPaid(saved.ref, methodLabel, paymentId);
                    },
                  });
                }}
              >
                Pay Now with Razorpay
              </button>
            )}
            <Link to="/bookings" className={saved && saved.paymentStatus !== "Paid" ? "sn-btn-outline" : "sn-btn-primary"}>
              My Bookings
            </Link>
            <Link to="/stays" className="sn-btn-outline">
              Browse Stays
            </Link>
          </div>
        </div>
      </section>
    </StayNestLayout>
  );
}
