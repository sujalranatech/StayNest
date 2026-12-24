import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { useDormstelStore } from "../../store/dormstelStore";

export function AdminGuestsPage() {
  const { state } = useDormstelStore();
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(state.guests[0]?.id || "");

  const filtered = state.guests.filter((g) => {
    const matchesTier = tierFilter === "All" || g.tier === tierFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      g.guest.name.toLowerCase().includes(q) ||
      g.guest.sub.toLowerCase().includes(q) ||
      g.phone.toLowerCase().includes(q);
    return matchesTier && matchesSearch;
  });

  const activeGuest = state.guests.find((g) => g.id === selectedId) || filtered[0] || state.guests[0];
  const loyaltyCount = state.guests.filter((g) => g.tier === "Gold" || g.tier === "Platinum").length;

  return (
    <AdminLayout title="Guests" current="guests">
      <div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
          Guests
        </h1>
        <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
          {state.guests.length} profiles &bull; {loyaltyCount} loyalty members
        </p>
      </div>

      <div className="lobby-grid lobby-grid--2-1">
        <div className="lobby-card">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="lobby-card__title" style={{ margin: 0 }}>
              Guest directory
            </h2>
            <div className="d-flex gap-2">
              <input
                type="search"
                className="lobby-input"
                style={{ width: "180px" }}
                placeholder="Search guests…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="lobby-select"
                style={{ width: "130px" }}
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
              >
                <option value="All">All tiers</option>
                <option value="Platinum">Platinum</option>
                <option value="Gold">Gold</option>
                <option value="Silver">Silver</option>
                <option value="Member">Member</option>
              </select>
            </div>
          </div>

          <div className="lobby-table-wrap">
            <table className="lobby-table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Tier</th>
                  <th>Stays</th>
                  <th>Lifetime</th>
                  <th>Tags</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((g) => (
                  <tr
                    key={g.id}
                    onClick={() => setSelectedId(g.id)}
                    style={{
                      cursor: "pointer",
                      background: activeGuest?.id === g.id ? "var(--c-primary-glow)" : undefined,
                    }}
                  >
                    <td>
                      <div style={{ fontWeight: 600 }}>{g.guest.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)" }}>
                        {g.guest.sub}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`lobby-pill ${
                          g.tier === "Platinum"
                            ? "lobby-pill--info"
                            : g.tier === "Gold"
                            ? "lobby-pill--warning"
                            : "lobby-pill--default"
                        }`}
                      >
                        {g.tier}
                      </span>
                    </td>
                    <td>{g.stays}</td>
                    <td style={{ fontWeight: 600 }}>₹{g.spend.toLocaleString("en-IN")}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {g.tags.map((t) => (
                          <span key={t} className="lobby-pill lobby-pill--default">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {activeGuest && (
          <div className="lobby-card">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 className="lobby-card__title">{activeGuest.guest.name}</h2>
                <div style={{ fontSize: "0.8rem", color: "var(--c-text-3)" }}>
                  Member since {activeGuest.since} &bull; {activeGuest.country}
                </div>
              </div>
              <span className="lobby-pill lobby-pill--info">{activeGuest.tier}</span>
            </div>

            <div className="d-flex flex-column gap-2 mb-3" style={{ fontSize: "0.84rem" }}>
              <div>
                <strong style={{ color: "var(--c-text-1)" }}>Email:</strong> {activeGuest.guest.sub}
              </div>
              <div>
                <strong style={{ color: "var(--c-text-1)" }}>Phone:</strong> {activeGuest.phone}
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                paddingTop: "12px",
                borderTop: "1px solid var(--c-border)",
              }}
            >
              <div style={{ padding: "10px", borderRadius: "10px", background: "var(--c-surface)" }}>
                <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)" }}>Stays</div>
                <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--c-text-1)" }}>
                  {activeGuest.stays}
                </div>
              </div>
              <div style={{ padding: "10px", borderRadius: "10px", background: "var(--c-surface)" }}>
                <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)" }}>Nights</div>
                <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--c-text-1)" }}>
                  {activeGuest.nights}
                </div>
              </div>
              <div style={{ padding: "10px", borderRadius: "10px", background: "var(--c-surface)" }}>
                <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)" }}>Lifetime Spend</div>
                <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--c-text-1)" }}>
                  ₹{activeGuest.spend.toLocaleString("en-IN")}
                </div>
              </div>
              <div style={{ padding: "10px", borderRadius: "10px", background: "var(--c-surface)" }}>
                <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)" }}>Rating</div>
                <div style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--c-text-1)" }}>
                  4.9
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
