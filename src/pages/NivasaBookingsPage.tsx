import { useState } from "react";
import { usePaymentGateway } from "../components/RazorpaySandboxModal";
import { NivasaLayout } from "../components/NivasaLayout";
import { Link } from "../router";
import { escapeHtml } from '../lib/receipt';
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaBookingsPage() {
  const { state, updateReservationStatus, markReservationPaid, addReview, checkout } = useDormstelStore();
  const { openPaymentGateway } = usePaymentGateway();
  const user = state.currentUser;
  const [filter, setFilter] = useState<string>("All");
  const [reviewRef, setReviewRef] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSaved, setReviewSaved] = useState<string | null>(null);

  const printInvoice = (b: (typeof state.reservations)[number]) => {
    const gst = b.taxes || 0;
    const grand = b.total;
    const net = b.total - gst;
    const win = window.open("", "_blank", "width=720,height=820");
    if (!win) return;
    win.document.write(`
      <html><head><title>Invoice ${b.ref} - Nivasa</title>
      <style>body{font-family:system-ui,sans-serif;padding:32px;color:#1f241f}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{padding:10px;border-bottom:1px solid #e5e7eb;text-align:left}.right{text-align:right}</style>
      </head><body>
      <h1>Nivasa — Booking Receipt</h1>
      <p>Booking Ref: <strong>${b.ref}</strong> · Status: ${b.status} · Payment: ${b.paymentStatus || "Unpaid"}</p>
      <p>Guest: <strong>${escapeHtml(b.guest.name)}</strong> (${escapeHtml(b.guest.email)})</p>
      <table>
        <tr><th>Description</th><th class="right">Amount</th></tr>
        <tr><td>${escapeHtml(b.room)} (Units ${escapeHtml((b.roomUnits || [b.roomUnit]).join(', '))}) · ${b.checkIn} to ${b.checkOut} (${b.nights} nights)</td><td class="right">₹${net.toLocaleString("en-IN")}</td></tr>
        ${b.discountCode ? `<tr><td>Promo Applied (${escapeHtml(b.discountCode)})</td><td class="right">Included (-₹${(b.discountAmount || 0).toLocaleString("en-IN")})</td></tr>` : ""}
        <tr><td>GST &amp; Taxes (12%)</td><td class="right">₹${gst.toLocaleString("en-IN")}</td></tr>
        <tr><th>Total</th><th class="right">₹${grand.toLocaleString("en-IN")}</th></tr>
      </table>
      ${b.paymentId ? `<p style="margin-top:16px">Transaction ID: ${escapeHtml(b.paymentId)} (${escapeHtml(b.paymentMethod)})</p>` : ""}
      <p style="margin-top:24px;font-size:12px;color:#6b7280">Cancellation Policy: ${escapeHtml(b.cancellationPolicy)}</p>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  if (!user) {
    return (
      <NivasaLayout>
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
      </NivasaLayout>
    );
  }

  const myBookings = state.reservations.filter((r) => {
    const matchesEmail =
      r.guest.email && r.guest.email.toLowerCase() === user.email.toLowerCase();
    return matchesEmail;
  });

  const filtered =
    filter === "All" ? myBookings : myBookings.filter((r) => r.status === filter);

  const totalSpent = myBookings
    .filter((r) => r.paymentStatus === "Paid")
    .reduce((sum, r) => sum + r.total, 0);

  return (
    <NivasaLayout>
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
                                  : b.paymentStatus === "Refunded"
                                  ? "rgba(37, 99, 235, 0.14)"
                                  : "rgba(161, 98, 7, 0.14)",
                              color:
                                b.paymentStatus === "Paid"
                                  ? "#047857"
                                  : b.paymentStatus === "Refunded"
                                  ? "#1d4ed8"
                                  : "#a16207",
                            }}
                          >
                            {b.paymentStatus === "Paid"
                              ? `Paid · ${b.paymentMethod || "Online"}`
                              : b.paymentStatus === "Refunded"
                              ? "Refunded"
                              : "Unpaid"}
                          </span>
                        </div>

                        <h3 className="sn-display" style={{ fontSize: "1.6rem", margin: "4px 0" }}>
                          {b.room}
                        </h3>
                        <div style={{ fontSize: "0.86rem", color: "var(--sn-muted)" }}>
                          Units #{(b.roomUnits?.length ? b.roomUnits : [b.roomUnit]).join(', #')} &bull; {b.checkIn} → {b.checkOut} ({b.nights} nights)
                        </div>
                        {b.refundStatus && b.refundStatus !== 'None' && <p style={{ fontSize: '0.82rem', marginTop: 6 }}>Refund: {b.refundStatus}{b.refundStatus === 'Pending' ? ' — awaiting processing confirmation.' : ''}</p>}
                        {b.paymentId && (
                          <div style={{ fontSize: "0.76rem", color: "var(--sn-muted)", marginTop: 2 }}>
                            Transaction ID: {b.paymentId}
                          </div>
                        )}
                      </div>

                      <div className="d-flex flex-column align-items-md-end gap-2">
                        <div className="sn-display" style={{ fontSize: "1.6rem", color: "var(--sn-primary)" }}>
                          ₹{b.total.toLocaleString("en-IN")}
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                          {checkout.onlineAvailable && b.paymentStatus === "Unpaid" && b.status !== "Cancelled" && (
                            <button
                              type="button"
                              className="sn-btn-primary"
                              style={{ padding: "7px 14px", fontSize: "0.82rem" }}
                              onClick={() => {
                                const grand = b.total;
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
                          {b.paymentStatus === "Paid" && (
                            <button
                              type="button"
                              className="sn-btn-outline"
                              style={{ padding: "7px 14px", fontSize: "0.82rem" }}
                              onClick={() => printInvoice(b)}
                            >
                              Print Receipt
                            </button>
                          )}
                          {b.status === "Checked out" && (
                            <button
                              type="button"
                              className="sn-btn-outline"
                              style={{ padding: "7px 14px", fontSize: "0.82rem" }}
                              onClick={() => {
                                setReviewRef(reviewRef === b.ref ? null : b.ref);
                                setReviewComment("");
                              }}
                            >
                              Leave Review
                            </button>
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
                        {reviewRef === b.ref && (
                          <div
                            className="mt-2 p-3"
                            style={{
                              width: "100%",
                              background: "var(--sn-surface)",
                              borderRadius: "14px",
                              border: "1px solid var(--sn-border)",
                            }}
                          >
                            <div className="d-flex gap-2 align-items-center mb-2">
                              <span style={{ fontSize: "0.82rem", fontWeight: 600 }}>Rating:</span>
                              <select
                                value={reviewRating}
                                onChange={(e) => setReviewRating(Number(e.target.value))}
                                style={{ borderRadius: 8, padding: "3px 8px", fontSize: "0.82rem" }}
                              >
                                {[5, 4, 3, 2, 1].map((n) => (
                                  <option key={n} value={n}>
                                    {n} ★
                                  </option>
                                ))}
                              </select>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Share your experience..."
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              style={{ width: "100%", borderRadius: 8, padding: "8px", fontSize: "0.84rem" }}
                            />
                            <div className="d-flex justify-content-end gap-2 mt-2">
                              <button
                                type="button"
                                className="sn-btn-primary"
                                style={{ padding: "6px 14px", fontSize: "0.8rem" }}
                                onClick={async () => {
                                  if (!reviewComment.trim()) return;
                                  const hotelMatch = state.hotels.find(
                                    (h) => h.name.toLowerCase() === (matchedRoom?.hotelName || "").toLowerCase()
                                  ) || state.hotels[0];
                                  const saved = await addReview({
                                    reservationRef: b.ref,
                                    hotelSlug: hotelMatch.slug,
                                    guestName: `${user.firstName} ${user.lastName}`.trim(),
                                    guestEmail: user.email,
                                    rating: reviewRating,
                                    comment: reviewComment.trim(),
                                  });
                                  if (!saved) return;
                                  setReviewRef(null);
                                  setReviewSaved(b.ref);
                                }}
                              >
                                Submit Review
                              </button>
                            </div>
                          </div>
                        )}
                        {reviewSaved === b.ref && (
                          <div style={{ fontSize: "0.78rem", color: "#047857", fontWeight: 600 }}>
                            Thank you! Your review has been submitted for moderation.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </NivasaLayout>
  );
}
