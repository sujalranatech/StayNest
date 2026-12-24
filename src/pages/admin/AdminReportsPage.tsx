import { AdminLayout } from "../../components/admin/AdminLayout";
import { ChannelMixCard, RevenueAreaChart } from "../../components/admin/LobbyCharts";

export function AdminReportsPage() {
  const funnel = [
    { stage: "Website visits", count: "4,820", pct: 100 },
    { stage: "Room detail views", count: "2,140", pct: 44 },
    { stage: "Booking modal opened", count: "680", pct: 14 },
    { stage: "Bookings submitted", count: "248", pct: 5.1 },
  ];

  const monthRows = [
    { metric: "Occupancy (%)", current: "84%", previous: "79%", delta: "+5.0%" },
    { metric: "ADR (₹)", current: "₹1,840", previous: "₹1,720", delta: "+7.0%" },
    { metric: "RevPAR (₹)", current: "₹1,546", previous: "₹1,359", delta: "+13.8%" },
    { metric: "Cancellation rate (%)", current: "3.1%", previous: "4.2%", delta: "-1.1%" },
  ];

  return (
    <AdminLayout title="Reports" current="reports">
      <div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
          Reports
        </h1>
        <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
          Revenue, pace and conversion — StayNest analytics.
        </p>
      </div>

      <RevenueAreaChart
        categories={["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]}
        series={[
          { name: "Actual Occupancy (%)", color: "var(--chart-1)", data: [71, 74, 77, 81, 79, 84, 86] },
          { name: "Forecast (%)", color: "var(--chart-3)", data: [70, 73, 78, 80, 81, 83, 88] },
        ]}
      />

      <div className="lobby-grid lobby-grid--1-1">
        <div className="lobby-card">
          <h2 className="lobby-card__title">Direct booking funnel</h2>
          <div className="lobby-card__sub">StayNest website, last 30 days</div>
          <div className="d-flex flex-column gap-3">
            {funnel.map((f) => (
              <div key={f.stage}>
                <div className="d-flex justify-content-between" style={{ fontSize: "0.82rem", marginBottom: 4 }}>
                  <span style={{ color: "var(--c-text-1)", fontWeight: 500 }}>{f.stage}</span>
                  <span style={{ color: "var(--c-text-3)" }}>
                    {f.count} ({f.pct}%)
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: "var(--c-bg-2)" }}>
                  <div
                    style={{
                      width: `${f.pct}%`,
                      height: "100%",
                      background: "var(--app-accent)",
                      borderRadius: 999,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ChannelMixCard
          channels={[
            { label: "Direct Website (₹1,890 ADR)", value: 42, color: "var(--chart-1)" },
            { label: "Booking.com (₹1,760 ADR)", value: 26, color: "var(--chart-2)" },
            { label: "MakeMyTrip (₹1,690 ADR)", value: 18, color: "var(--chart-3)" },
            { label: "Goibibo (₹1,640 ADR)", value: 14, color: "var(--chart-4)" },
          ]}
        />
      </div>

      <div className="lobby-card">
        <h2 className="lobby-card__title">Month over month</h2>
        <div className="lobby-card__sub">Current vs previous month</div>
        <div className="lobby-table-wrap">
          <table className="lobby-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Current</th>
                <th>Previous</th>
                <th>Delta</th>
              </tr>
            </thead>
            <tbody>
              {monthRows.map((row) => (
                <tr key={row.metric}>
                  <td style={{ fontWeight: 600 }}>{row.metric}</td>
                  <td>{row.current}</td>
                  <td style={{ color: "var(--c-text-3)" }}>{row.previous}</td>
                  <td>
                    <span className="lobby-pill lobby-pill--success">{row.delta}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
