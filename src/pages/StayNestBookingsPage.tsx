import { useState } from "react";
import { usePaymentGateway } from "../components/RazorpaySandboxModal";
import { StayNestLayout } from "../components/StayNestLayout";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function StayNestBookingsPage() {
  const { state, updateReservationStatus, markReservationPaid } = useDormstelStore();
  const { openPaymentGateway } = usePaymentGateway();
  const user = state.currentUser;
  const [filter, setFilter] = useState<string>("All");

  if (!user) {
    return (
      <StayNestLayout>
        <section style={{ padding: "88px 24px" }}>
          <div
            style={{
              maxWidth: "560px",
              margin: "0 auto",
              background: "#ffffff",
              border: "1px solid var(--sn-border)",
              borderRadius: "28px",
              padding: "48px 36px",
              textAlign: "center",
            }}
          >
            <p className="sn-eyebrow">My Bookings</p>
            <h1 className="sn-display mt-1" style={{ fontSize: "2.3rem" }}>
              Login to view your bookings
            </h1>
            <p style={{ color: "var(--sn-muted)", marginTop: 10 }}>
              Sign in with your guest account to see your upcoming stays, payment receipts, and
              reservation status.
            </p>
            <Link to="/login?redirect=/bookings" className="sn-btn-primary mt-3">
              Go to Login
            </Link>
          </div>
        </section>
      </StayNestLayout>
    );
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim().toLowerCase();
  const myBookings = state.reservations.filter((r) => {
    const matchesEmail =
      r.guest.email && r.guest.email.toLowerCase() === user.email.toLowerCase();
    const matchesName = r.guest.name.toLowerCase() === fullName;
    return matchesEmail || matchesName;
  });

  const filtered =
    filter === "All" ? myBookings : myBookings.filter((r) => r.status === filter);

  const totalSpent = myBookings
    .filter((r) => r.paymentStatus === "Paid")
    .reduce((sum, r) => sum + r.total + Math.round(r.total * 0.12), 0);

  return (
    <StayNestLayout>
      <section style={{ background: "var(--sn-surface)", padding: "56px 0 48px", borderBottom: "1px solid var(--sn-border)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
          <p className="sn-eyebrow">Guest Account</p>
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <h1 className="sn-display mt-1" style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", margin: 0 }}>
                My Bookings
              </h1>
              <p style={{ color: "var(--sn-muted)", margin: "6px 0 0" }}>
                Signed in as <strong>{user.firstName} {user.lastName}</strong> ({user.email})
              </p>
            </div>
            <Link to="/stays" className="sn-btn-primary">
              + Book Another Stay
            </Link>
          </div>

          <div
            className="mt-4"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px",
            }}
          >
            <div style={{ background: "#ffffff", border: "1px solid var(--sn-border)", borderRadius: "18px", padding: "16px 20px" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--sn-muted)" }}>Total Bookings</div>
              <div className="sn-display" style={{ fontSize: "2rem", color: "var(--sn-ink)" }}>
                {myBookings.length}
              </div>
            </div>
            <div style={{ background: "#ffffff", border: "1px solid var(--sn-border)", borderRadius: "18px", padding: "16px 20px" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--sn-muted)" }}>Confirmed / Active</div>
              <div className="sn-display" style={{ fontSize: "2rem", color: "var(--sn-primary)" }}>
                {myBookings.filter((r) => r.status === "Confirmed" || r.status === "Checked in").length}
              </div>
            </div>
            <div style={{ background: "#ffffff", border: "1px solid var(--sn-border)", borderRadius: "18px", padding: "16px 20px" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--sn-muted)" }}>Total Paid</div>
              <div className="sn-display" style={{ fontSize: "2rem", color: "var(--sn-ink)" }}>
                ₹{totalSpent.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: "48px 0 88px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {["All", "Confirmed", "Pending", "Checked in", "Cancelled"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={filter === status ? "sn-btn-primary" : "sn-btn-outline"}
                style={{ padding: "7px 16px", fontSize: "0.84rem" }}
              >
                {status}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div
              style={{
                background: "var(--sn-surface)",
                borderRadius: "24px",
                padding: "48px 24px",
                textAlign: "center",
              }}
            >
              <h2 className="sn-display" style={{ fontSize: "1.9rem" }}>
                No bookings found
              </h2>
              <p style={{ color: "var(--sn-muted)", marginTop: 8 }}>
                {myBookings.length === 0
                  ? "You haven't made any reservations yet. Explore our curated stays to book your first getaway."
                  : "No bookings match the selected status filter."}
              </p>
              <Link to="/stays" className="sn-btn-primary mt-3">
                Explore Stays
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {filtered.map((b) => {
                const matchedRoom = state.rooms.find(
                  (r) => r.name.toLowerCase() === b.room.toLowerCase()
                );
                return (
                  <div
                    key={b.ref}
                    style={{
                      background: "#ffffff",
                      border: "1px solid var(--sn-border)",
                      borderRadius: "22px",
                      padding: "20px",
                      display: "grid",
                      gridTemplateColumns: "minmax(0, 180px) minmax(0, 1fr)",
                      gap: "20px",
                      alignItems: "center",
                    }}
                    className="sn-curated-grid"
                  >
                    <div
                      style={{
                        height: "130px",
                        borderRadius: "16px",
                        overflow: "hidden",
                        background: "var(--sn-surface)",
                      }}
                    >
                      <img
                        src={matchedRoom?.cardImage || "/assets/staynest/suite-forest.jpg"}
                        alt={b.room}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <span
                            style={{
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              padding: "3px 10px",
                              borderRadius: "999px",
                              background: "var(--sn-surface)",
                              color: "var(--sn-ink)",
                            }}
                          >
                            {b.ref}
                          </span>
                          <span
                            style={{
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              padding: "3px 10px",
                              borderRadius: "999px",
                              background:
                                b.status === "Confirmed" || b.status === "Checked in"
                                  ? "rgba(26, 46, 32, 0.12)"
                                  : b.status === "Cancelled"
                                  ? "rgba(185, 28, 28, 0.12)"
                                  : "var(--sn-accent-pale)",
                              color:
                                b.status === "Cancelled" ? "#b91c1c" : "var(--sn-primary)",
                            }}
                          >
                            {b.status}
                          </span>
                          <span
                            style={{
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              padding: "3px 10px",
                              borderRadius: "999px",
                              background:
                                b.paymentStatus === "Paid"
                                  ? "rgba(4, 120, 87, 0.14)"
                                  : "rgba(161, 98, 7, 0.14)",
                              color: b.paymentStatus === "Paid" ? "#047857" : "#a16207",
                            }}
                          >
                            {b.paymentStatus === "Paid"
                              ? `Paid · ${b.paymentMethod || "Online"}`
                              : "Unpaid"}
                          </span>
                        </div>

                        <h3 className="sn-display" style={{ fontSize: "1.6rem", margin: "4px 0" }}>
                          {b.room}
                        </h3>
                        <div style={{ fontSize: "0.86rem", color: "var(--sn-muted)" }}>
                          Unit #{b.roomUnit} &bull; {b.checkIn} → {b.checkOut} ({b.nights} nights)
                        </div>
                        {b.paymentId && (
                          <div style={{ fontSize: "0.76rem", color: "var(--sn-muted)", marginTop: 2 }}>
                            Transaction ID: {b.paymentId}
                          </div>
                        )}
                      </div>

                      <div className="d-flex flex-column align-items-md-end gap-2">
                        <div className="sn-display" style={{ fontSize: "1.6rem", color: "var(--sn-primary)" }}>
                          ₹{(b.total + Math.round(b.total * 0.12)).toLocaleString("en-IN")}
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                          {b.paymentStatus !== "Paid" && b.status !== "Cancelled" && (
                            <button
                              type="button"
                              className="sn-btn-primary"
                              style={{ padding: "7px 14px", fontSize: "0.82rem" }}
                              onClick={() => {
                                const grand = b.total + Math.round(b.total * 0.12);
                                openPaymentGateway({
                                  bookingRef: b.ref,
                                  roomName: b.room,
                                  amountInInr: grand,
                                  guestName: b.guest.name,
                                  guestEmail: b.guest.email || user.email,
                                  guestPhone: b.guest.phone || user.phone,
                                  onSuccess: (methodLabel, paymentId) => {
                                    markReservationPaid(b.ref, methodLabel, paymentId);
                                  },
                                });
                              }}
                            >
                              Pay Now
                            </button>
                          )}
                          {matchedRoom && (
                            <Link
                              to={`/rooms/${matchedRoom.slug}`}
                              className="sn-btn-outline"
                              style={{ padding: "7px 14px", fontSize: "0.82rem" }}
                            >
                              View Suite
                            </Link>
                          )}
                          {(b.status === "Pending" || b.status === "Confirmed") && (
                            <button
                              type="button"
                              className="sn-btn-outline"
                              style={{
                                padding: "7px 14px",
                                fontSize: "0.82rem",
                                borderColor: "#dc2626",
                                color: "#dc2626",
                              }}
                              onClick={() => updateReservationStatus(b.ref, "Cancelled")}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </StayNestLayout>
  );
}
