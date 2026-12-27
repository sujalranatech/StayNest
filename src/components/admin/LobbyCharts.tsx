export function KpiStatTile({
  label,
  value,
  change,
  period = "Live",
  invert = false,
}: {
  label: string;
  value: string;
  change?: number;
  period?: string;
  invert?: boolean;
}) {
  const positive = invert ? (change ?? 0) <= 0 : (change ?? 0) >= 0;
  return (
    <div className="lobby-card">
      <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)", fontWeight: 600 }}>{label}</div>
      <div
        style={{
          fontSize: "1.75rem",
          fontWeight: 700,
          color: "var(--c-text-1)",
          margin: "6px 0",
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </div>
      <div className="d-flex align-items-center gap-2" style={{ fontSize: "0.76rem" }}>
        {change !== undefined && (
          <span className={`lobby-pill ${positive ? "lobby-pill--success" : "lobby-pill--danger"}`}>
            {change > 0 ? `+${change}%` : `${change}%`}
          </span>
        )}
        <span style={{ color: "var(--c-text-3)" }}>{period}</span>
      </div>
    </div>
  );
}

export function OccupancyGauge({
  value,
  subtitle,
}: {
  value: number;
  subtitle: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 68;
  const c = Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="lobby-card d-flex flex-column justify-content-between">
      <div>
        <h2 className="lobby-card__title">Tonight</h2>
        <div className="lobby-card__sub">{subtitle}</div>
      </div>
      <div className="d-flex flex-column align-items-center justify-content-center my-2">
        <svg width="180" height="106" viewBox="0 0 180 106">
          <path
            d="M 22 92 A 68 68 0 0 1 158 92"
            fill="none"
            stroke="var(--c-bg-2)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 22 92 A 68 68 0 0 1 158 92"
            fill="none"
            stroke="var(--app-accent)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
          <text
            x="90"
            y="78"
            textAnchor="middle"
            fill="var(--c-text-1)"
            fontSize="26"
            fontWeight="700"
          >
            {clamped}%
          </text>
          <text x="90" y="96" textAnchor="middle" fill="var(--c-text-3)" fontSize="11">
            Occupancy
          </text>
        </svg>
      </div>
      <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)", textAlign: "center" }}>
        Live unit occupancy synced with front desk
      </div>
    </div>
  );
}

export function RevenueAreaChart({
  categories,
  series,
}: {
  categories: string[];
  series: { name: string; color: string; data: number[] }[];
}) {
  const width = 560;
  const height = 210;
  const pad = 28;
  const maxVal = Math.max(...series.flatMap((s) => s.data), 10);

  const toPath = (data: number[]) =>
    data
      .map((v, i) => {
        const x = pad + (i / Math.max(1, data.length - 1)) * (width - pad * 2);
        const y = height - pad - (v / maxVal) * (height - pad * 2);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <div className="lobby-card">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
        <div>
          <h2 className="lobby-card__title">Revenue by room category</h2>
          <div className="lobby-card__sub">Weekly, in ₹ thousands</div>
        </div>
        <div className="d-flex flex-wrap gap-3" style={{ fontSize: "0.76rem" }}>
          {series.map((s) => (
            <span key={s.name} className="d-inline-flex align-items-center gap-1">
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: s.color,
                  display: "inline-block",
                }}
              ></span>
              {s.name}
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto" }}>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - pad - t * (height - pad * 2);
          return (
            <line
              key={t}
              x1={pad}
              y1={y}
              x2={width - pad}
              y2={y}
              stroke="var(--chart-grid)"
              strokeWidth="1"
            />
          );
        })}
        {series.map((s) => (
          <path
            key={s.name}
            d={toPath(s.data)}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {categories.map((cat, i) => {
          const x = pad + (i / Math.max(1, categories.length - 1)) * (width - pad * 2);
          return (
            <text
              key={cat}
              x={x}
              y={height - 6}
              textAnchor="middle"
              fill="var(--c-text-3)"
              fontSize="11"
            >
              {cat}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export function ChannelMixCard({
  channels,
  title = "Bookings by suite",
  subtitle = "Share of room nights from live reservations",
}: {
  channels: { label: string; value: number; color: string }[];
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="lobby-card">
      <h2 className="lobby-card__title">{title}</h2>
      <div className="lobby-card__sub">{subtitle}</div>
      <div className="d-flex flex-column gap-3 mt-2">
        {channels.map((ch) => (
          <div key={ch.label}>
            <div className="d-flex justify-content-between" style={{ fontSize: "0.82rem", marginBottom: 4 }}>
              <span style={{ color: "var(--c-text-1)", fontWeight: 500 }}>{ch.label}</span>
              <span style={{ color: "var(--c-text-3)", fontWeight: 600 }}>{ch.value}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: "var(--c-bg-2)", overflow: "hidden" }}>
              <div style={{ width: `${ch.value}%`, height: "100%", background: ch.color, borderRadius: 999 }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
