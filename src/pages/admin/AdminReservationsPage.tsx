import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { BookingModal, type BookingTarget } from "../../components/BookingModal";
import { type ReservationStatus, useDormstelStore } from "../../store/dormstelStore";

export function AdminReservationsPage() {
  const { state, updateReservationStatus, collectPayment, retryRefund, recordCashRefund } = useDormstelStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [newBookingTarget, setNewBookingTarget] = useState<BookingTarget | null>(null);

  const pendingCount = state.reservations.filter((r) => r.status === "Pending").length;

  const filtered = state.reservations.filter((r) => {
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.ref.toLowerCase().includes(q) ||
      r.guest.name.toLowerCase().includes(q) ||
      r.room.toLowerCase().includes(q) ||
      r.roomUnit.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const statusPill = (status: ReservationStatus) => {
    switch (status) {
      case "Checked in":
        return "lobby-pill--success";
      case "Pending":
        return "lobby-pill--warning";
      case "Cancelled":
        return "lobby-pill--danger";
      case "Confirmed":
        return "lobby-pill--info";
      default:
        return "lobby-pill--default";
    }
  };

  return (
    <AdminLayout title="Reservations" current="reservations">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Reservations
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            {state.reservations.length} total bookings &bull; {pendingCount} waiting for confirmation
          </p>
        </div>
        <button
          type="button"
          className="lobby-btn lobby-btn--primary"
          onClick={() =>
            setNewBookingTarget({
              hotelName: state.settings.propertyName,
              roomName: state.rooms[0].name,
              roomPrice: state.rooms[0].priceFormatted,
            })
          }
        >
          + New booking
        </button>
      </div>

      {/* Room Rack Summary */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Room rack overview</h2>
        <div className="lobby-card__sub">Live status across all {state.roomUnits.length} units</div>
        <div className="d-flex flex-wrap gap-2">
          {state.roomUnits.map((u) => {
            const activeRes = state.reservations.find(
              (r) => r.roomUnit === u.number && (r.status === "Checked in" || r.status === "Confirmed")
            );
            return (
              <div
                key={u.number}
                style={{
                  minWidth: "135px",
                  flex: "1 1 135px",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid var(--c-border)",
                  background: "var(--c-surface)",
                }}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <strong style={{ color: "var(--c-text-1)", fontSize: "0.86rem" }}>#{u.number}</strong>
                  <span
                    className={`lobby-pill ${
                      u.status === "clean"
                        ? "lobby-pill--success"
                        : u.status === "occupied"
                        ? "lobby-pill--info"
                        : u.status === "ooo"
                        ? "lobby-pill--danger"
                        : "lobby-pill--warning"
                    }`}
                  >
                    {u.status}
                  </span>
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)", marginTop: 4 }}>
                  {u.type}
                </div>
                {activeRes && (
                  <div style={{ fontSize: "0.74rem", color: "var(--app-accent)", marginTop: 4, fontWeight: 600 }}>
                    {activeRes.guest.name}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Searchable Reservations Table */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <h2 className="lobby-card__title" style={{ margin: 0 }}>
            All reservations
          </h2>
          <div className="d-flex flex-wrap gap-2">
            <input
              type="search"
              className="lobby-input"
              style={{ width: "220px" }}
              placeholder="Search guest, ref or room…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="lobby-select"
              style={{ width: "160px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked in">Checked in</option>
              <option value="Checked out">Checked out</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="lobby-table-wrap">
          <table className="lobby-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Nights</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.ref}>
                  <td style={{ fontWeight: 600 }}>{r.ref}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.guest.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)" }}>
                      {r.guest.sub}
                      {r.guest.phone ? ` · ${r.guest.phone}` : ""}
                    </div>
                  </td>
                  <td>
                    #{(r.roomUnits?.length ? r.roomUnits : [r.roomUnit]).join(', #')} · {r.room}
                  </td>
                  <td>{r.checkIn}</td>
                  <td>{r.nights}</td>
                  <td style={{ fontWeight: 600 }}>₹{r.total.toLocaleString("en-IN")}</td>
                  <td>
                    <span
                      className={`lobby-pill ${
                        r.paymentStatus === "Paid" ? "lobby-pill--success" : "lobby-pill--warning"
                      }`}
                    >
                      {r.paymentStatus || "Unpaid"}
                    </span>
                    {r.refundStatus && r.refundStatus !== 'None' && <div style={{ fontSize: '0.76rem', marginTop: 4 }}>Refund: {r.refundStatus}</div>}
                  </td>
                  <td>
                    <span className={`lobby-pill ${statusPill(r.status)}`}>{r.status}</span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      {r.paymentStatus === 'Unpaid' && r.paymentMethod === 'Pay at property' && r.status !== 'Cancelled' && <button type="button" className="lobby-btn" onClick={() => { if (window.confirm(`Record ₹${r.total.toLocaleString('en-IN')} received in cash for ${r.ref}?`)) void collectPayment(r.ref); }}>Record cash payment</button>}
                      {r.status === 'Cancelled' && r.refundStatus === 'Pending' && r.paymentMethod === 'Razorpay' && <button type="button" className="lobby-btn" onClick={() => { void retryRefund(r.ref); }}>Retry refund</button>}
                      {r.status === 'Cancelled' && r.refundStatus === 'Pending' && r.paymentMethod === 'Cash at property' && <button type="button" className="lobby-btn" onClick={() => { if (window.confirm(`Confirm that the cash refund for ${r.ref} has been handed to the guest?`)) void recordCashRefund(r.ref, 'Cash refund handed to guest by front desk.'); }}>Record cash refund</button>}
                      {r.status === "Pending" && (
                        <button
                          type="button"
                          className="lobby-btn"
                          style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                          onClick={() => updateReservationStatus(r.ref, "Confirmed")}
                        >
                          Confirm
                        </button>
                      )}
                      {(r.status === "Pending" || r.status === "Confirmed") && (
                        <button
                          type="button"
                          className="lobby-btn lobby-btn--primary"
                          style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                          onClick={() => updateReservationStatus(r.ref, "Checked in")}
                        >
                          Check in
                        </button>
                      )}
                      {r.status === "Checked in" && (
                        <button
                          type="button"
                          className="lobby-btn"
                          style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                          onClick={() => updateReservationStatus(r.ref, "Checked out")}
                        >
                          Check out
                        </button>
                      )}
                      {r.status !== "Cancelled" && r.status !== "Checked out" && (
                        <button
                          type="button"
                          className="lobby-btn"
                          style={{ padding: "4px 8px", fontSize: "0.75rem", color: "var(--c-danger)" }}
                          onClick={() => updateReservationStatus(r.ref, "Cancelled")}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <BookingModal
        target={newBookingTarget}
        onClose={() => setNewBookingTarget(null)}
        redirectOnSuccess={false}
      />
    </AdminLayout>
  );
}
