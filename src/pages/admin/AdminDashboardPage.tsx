import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import {
  ChannelMixCard,
  KpiStatTile,
  OccupancyGauge,
} from "../../components/admin/LobbyCharts";
import { Link } from "../../router";
import { useDormstelStore } from "../../store/dormstelStore";

export function AdminDashboardPage() {
  const { state } = useDormstelStore();
  const [boardTab, setBoardTab] = useState<"arrivals" | "departures" | "inhouse">("arrivals");

  const occupiedCount = state.roomUnits.filter((r) => r.status === "occupied").length;
  const occupancyPct = Math.round((occupiedCount / Math.max(1, state.roomUnits.length)) * 100);
  const totalRevenue = state.reservations
    .filter((r) => r.status !== "Cancelled")
    .reduce((sum, r) => sum + r.total, 0);
  const totalNights = state.reservations
    .filter((r) => r.status !== "Cancelled")
    .reduce((sum, r) => sum + r.nights, 0);
  const adr = totalNights > 0 ? Math.round(totalRevenue / totalNights) : 0;
  const revPar = Math.round((adr * occupancyPct) / 100);

  const arrivals = state.reservations.filter((r) => r.status === "Confirmed" || r.status === "Pending");
  const inHouse = state.reservations.filter((r) => r.status === "Checked in");
  const departures = state.reservations.filter((r) => r.status === "Checked out");

  const activeBoardRows =
    boardTab === "arrivals" ? arrivals : boardTab === "inhouse" ? inHouse : departures;

  return (
    <AdminLayout title="Dashboard" current="dashboard">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Dashboard
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Good morning, {state.settings.profileName.split(" ")[0]} — here is what is happening at{" "}
            {state.settings.propertyName} today.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/" className="lobby-btn">
            View Public Site
          </Link>
          <Link to="/admin/reservations" className="lobby-btn lobby-btn--primary">
            + Manage Bookings
          </Link>
        </div>
      </div>

      <div className="lobby-grid lobby-grid--kpis">
        <KpiStatTile label="Occupancy" value={`${occupancyPct}%`} period={`${occupiedCount} of ${state.roomUnits.length} units`} />
        <KpiStatTile label="ADR" value={`₹${adr.toLocaleString("en-IN")}`} period="Avg daily rate" />
        <KpiStatTile label="RevPAR" value={`₹${revPar.toLocaleString("en-IN")}`} period="Revenue per room" />
        <KpiStatTile
          label="Active Revenue"
          value={`₹${totalRevenue.toLocaleString("en-IN")}`}
          period={`${state.reservations.filter((r) => r.status !== "Cancelled").length} active bookings`}
        />
      </div>

      <div className="lobby-grid lobby-grid--2-1">
        <div className="lobby-card">
          <h2 className="lobby-card__title">Revenue by suite</h2>
          <div className="lobby-card__sub">Live totals from MongoDB reservations</div>
          <div className="lobby-table-wrap">
            <table className="lobby-table">
              <thead>
                <tr>
                  <th>Suite</th>
                  <th>Bookings</th>
                  <th>Nights</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {state.rooms.map((rm) => {
                  const rmRes = state.reservations.filter(
                    (r) => r.status !== "Cancelled" && r.room.toLowerCase() === rm.name.toLowerCase()
                  );
                  const rmNights = rmRes.reduce((acc, r) => acc + (r.nights || 0), 0);
                  const rmRev = rmRes.reduce((acc, r) => acc + (r.total || 0), 0);
                  return (
                    <tr key={rm.slug}>
                      <td style={{ fontWeight: 600 }}>{rm.name}</td>
                      <td>{rmRes.length}</td>
                      <td>{rmNights}</td>
                      <td style={{ fontWeight: 700 }}>₹{rmRev.toLocaleString("en-IN")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <OccupancyGauge
          value={occupancyPct}
          subtitle={`${occupiedCount} of ${state.roomUnits.length} units occupied`}
        />
      </div>

      <div className="lobby-grid lobby-grid--1-1">
        <div className="lobby-card">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 className="lobby-card__title">Front desk board</h2>
              <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
                Live arrivals, in-house &amp; departures
              </div>
            </div>
            <div className="d-flex gap-1">
              <button
                type="button"
                className={`lobby-btn${boardTab === "arrivals" ? " lobby-btn--primary" : ""}`}
                onClick={() => setBoardTab("arrivals")}
              >
                Arrivals ({arrivals.length})
              </button>
              <button
                type="button"
                className={`lobby-btn${boardTab === "inhouse" ? " lobby-btn--primary" : ""}`}
                onClick={() => setBoardTab("inhouse")}
              >
                In-house ({inHouse.length})
              </button>
              <button
                type="button"
                className={`lobby-btn${boardTab === "departures" ? " lobby-btn--primary" : ""}`}
                onClick={() => setBoardTab("departures")}
              >
                Departures ({departures.length})
              </button>
            </div>
          </div>

          <div className="lobby-table-wrap">
            <table className="lobby-table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check-in</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeBoardRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", color: "var(--c-text-3)" }}>
                      No records in this view.
                    </td>
                  </tr>
                ) : (
                  activeBoardRows.slice(0, 5).map((r) => (
                    <tr key={r.ref}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.guest.name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)" }}>
                          {r.ref} · {r.guest.sub}
                        </div>
                      </td>
                      <td>
                        {r.roomUnit} · {r.room}
                      </td>
                      <td>{r.checkIn}</td>
                      <td>
                        <span
                          className={`lobby-pill ${
                            r.status === "Checked in"
                              ? "lobby-pill--success"
                              : r.status === "Pending"
                              ? "lobby-pill--warning"
                              : "lobby-pill--info"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ChannelMixCard
          title="Bookings by suite"
          subtitle="Share of room nights from live reservations"
          channels={(() => {
            const active = state.reservations.filter((r) => r.status !== "Cancelled");
            const totalNightsAll = active.reduce((acc, r) => acc + (r.nights || 1), 0);
            const map = new Map<string, number>();
            for (const r of active) {
              const key = r.room || "Suite";
              map.set(key, (map.get(key) || 0) + (r.nights || 1));
            }
            const palette = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
            const items = Array.from(map.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 4)
              .map(([label, nights], idx) => ({
                label,
                value: totalNightsAll > 0 ? Math.round((nights / totalNightsAll) * 100) : 0,
                color: palette[idx % palette.length],
              }));
            return items.length > 0
              ? items
              : [{ label: "No active reservations yet", value: 0, color: "var(--chart-1)" }];
          })()}
        />
      </div>

      <div className="lobby-card">
        <h2 className="lobby-card__title">Live activity</h2>
        <div className="lobby-card__sub">Real-time updates from website bookings &amp; front desk</div>
        <div className="d-flex flex-column gap-2">
          {state.activity.map((ev) => (
            <div
              key={ev.id}
              className="d-flex justify-content-between align-items-center"
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                background: "var(--c-surface)",
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.86rem", color: "var(--c-text-1)" }}>
                  {ev.title}
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>{ev.detail}</div>
              </div>
              <span className={`lobby-pill lobby-pill--${ev.tone}`}>{ev.time}</span>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
