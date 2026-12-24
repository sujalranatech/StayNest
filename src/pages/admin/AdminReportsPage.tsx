import { useMemo } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ChannelMixCard } from "../../components/admin/LobbyCharts";
import { useDormstelStore, type ReservationStatus } from "../../store/dormstelStore";

const STATUS_META: { status: ReservationStatus; color: string }[] = [
  { status: "Confirmed", color: "var(--chart-1)" },
  { status: "Checked in", color: "var(--chart-3)" },
  { status: "Checked out", color: "var(--chart-2)" },
  { status: "Pending", color: "#d97706" },
  { status: "Cancelled", color: "#dc2626" },
];

const SUITE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

export function AdminReportsPage() {
  const { state } = useDormstelStore();

  const analytics = useMemo(() => {
    const reservations = state.reservations;
    const totalCount = reservations.length;
    const activeReservations = reservations.filter((r) => r.status !== "Cancelled");
    const totalNights = activeReservations.reduce((acc, r) => acc + (r.nights || 1), 0);
    const totalRevenue = activeReservations.reduce((acc, r) => acc + (r.total || 0), 0);
    const paidRevenue = activeReservations
      .filter((r) => r.paymentStatus === "Paid" || r.status === "Checked in" || r.status === "Checked out")
      .reduce((acc, r) => acc + (r.total || 0), 0);

    const occupiedUnits = state.roomUnits.filter((u) => u.status === "occupied").length;
    const totalUnits = state.roomUnits.length;
    const occupancyPct = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
    const adr = totalNights > 0 ? Math.round(totalRevenue / totalNights) : 0;
    const cancelledCount = reservations.filter((r) => r.status === "Cancelled").length;
    const cancelRate = totalCount > 0 ? ((cancelledCount / totalCount) * 100).toFixed(1) : "0.0";

    const statusRows = STATUS_META.map(({ status, color }) => {
      const count = reservations.filter((r) => r.status === status).length;
      const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
      return { status, count, pct, color };
    });

    const suiteMap = new Map<string, { nights: number; revenue: number; bookings: number }>();
    for (const r of activeReservations) {
      const key = r.room || "Suite";
      const prev = suiteMap.get(key) || { nights: 0, revenue: 0, bookings: 0 };
      suiteMap.set(key, {
        nights: prev.nights + (r.nights || 1),
        revenue: prev.revenue + (r.total || 0),
        bookings: prev.bookings + 1,
      });
    }

    const suiteMix = Array.from(suiteMap.entries())
      .sort((a, b) => b[1].nights - a[1].nights)
      .slice(0, 6)
      .map(([roomName, data], idx) => {
        const suiteAdr = data.nights > 0 ? Math.round(data.revenue / data.nights) : 0;
        const pct = totalNights > 0 ? Math.round((data.nights / totalNights) * 100) : 0;
        return {
          label: `${roomName} (₹${suiteAdr.toLocaleString("en-IN")} ADR)`,
          value: pct,
          color: SUITE_COLORS[idx % SUITE_COLORS.length],
          bookings: data.bookings,
          nights: data.nights,
          revenue: data.revenue,
        };
      });

    return {
      totalCount,
      totalNights,
      totalRevenue,
      paidRevenue,
      occupancyPct,
      occupiedUnits,
      totalUnits,
      adr,
      cancelRate,
      statusRows,
      suiteMix,
    };
  }, [state.reservations, state.roomUnits]);

  const summaryRows = [
    {
      metric: "Total Reservations",
      value: `${analytics.totalCount}`,
      detail: `${analytics.totalNights} room nights booked`,
    },
    {
      metric: "Current Room Occupancy",
      value: `${analytics.occupancyPct}%`,
      detail: `${analytics.occupiedUnits} of ${analytics.totalUnits} units occupied`,
    },
    {
      metric: "Average Daily Rate (ADR)",
      value: `₹${analytics.adr.toLocaleString("en-IN")}`,
      detail: "Across active reservations",
    },
    {
      metric: "Collected / Active Revenue",
      value: `₹${analytics.paidRevenue.toLocaleString("en-IN")}`,
      detail: `Total pipeline ₹${analytics.totalRevenue.toLocaleString("en-IN")}`,
    },
    {
      metric: "Cancellation Rate",
      value: `${analytics.cancelRate}%`,
      detail: "Cancelled vs total reservations",
    },
  ];

  return (
    <AdminLayout title="Reports" current="reports">
      <div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
          Reports
        </h1>
        <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
          Live reservation, suite mix, and revenue metrics from MongoDB.
        </p>
      </div>

      <div className="lobby-grid lobby-grid--1-1">
        <div className="lobby-card">
          <h2 className="lobby-card__title">Reservations by status</h2>
          <div className="lobby-card__sub">
            Live breakdown across {analytics.totalCount} reservations
          </div>
          <div className="d-flex flex-column gap-3 mt-2">
            {analytics.statusRows.map((row) => (
              <div key={row.status}>
                <div className="d-flex justify-content-between" style={{ fontSize: "0.82rem", marginBottom: 4 }}>
                  <span style={{ color: "var(--c-text-1)", fontWeight: 500 }}>{row.status}</span>
                  <span style={{ color: "var(--c-text-3)", fontWeight: 600 }}>
                    {row.count} ({row.pct}%)
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: "var(--c-bg-2)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${row.pct}%`,
                      height: "100%",
                      background: row.color,
                      borderRadius: 999,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ChannelMixCard
          title="Bookings by suite"
          subtitle="Share of room nights from live reservations"
          channels={
            analytics.suiteMix.length > 0
              ? analytics.suiteMix.map(({ label, value, color }) => ({ label, value, color }))
              : [{ label: "No active suite bookings yet", value: 0, color: "var(--chart-1)" }]
          }
        />
      </div>

      <div className="lobby-card">
        <h2 className="lobby-card__title">Live property summary</h2>
        <div className="lobby-card__sub">Calculated directly from current reservations and room units</div>
        <div className="lobby-table-wrap">
          <table className="lobby-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Current Value</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {summaryRows.map((row) => (
                <tr key={row.metric}>
                  <td style={{ fontWeight: 600 }}>{row.metric}</td>
                  <td style={{ fontWeight: 700, color: "var(--c-text-1)" }}>{row.value}</td>
                  <td style={{ color: "var(--c-text-3)" }}>{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
