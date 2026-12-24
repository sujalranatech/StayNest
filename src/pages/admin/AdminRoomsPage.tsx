import { AdminLayout } from "../../components/admin/AdminLayout";
import { KpiStatTile } from "../../components/admin/LobbyCharts";
import { type RoomHousekeepingStatus, useDormstelStore } from "../../store/dormstelStore";

export function AdminRoomsPage() {
  const { state, cycleRoomUnitStatus, updateRoomPrice } = useDormstelStore();

  const countBy = (s: RoomHousekeepingStatus) =>
    state.roomUnits.filter((u) => u.status === s).length;

  const floors = Array.from(new Set(state.roomUnits.map((u) => u.floor)));

  const statusTone = (status: RoomHousekeepingStatus) => {
    switch (status) {
      case "clean":
        return "lobby-pill--success";
      case "dirty":
        return "lobby-pill--warning";
      case "inspecting":
        return "lobby-pill--info";
      case "occupied":
        return "lobby-pill--default";
      case "ooo":
        return "lobby-pill--danger";
    }
  };

  return (
    <AdminLayout title="Rooms" current="rooms">
      <div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
          Rooms &amp; housekeeping
        </h1>
        <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
          Tap any room unit below to cycle its housekeeping status, or update nightly rates synced
          with the public website.
        </p>
      </div>

      <div className="lobby-grid lobby-grid--kpis">
        <KpiStatTile label="Ready to sell" value={String(countBy("clean"))} change={12} period="vs yesterday" />
        <KpiStatTile label="To clean" value={String(countBy("dirty"))} change={-8} invert period="vs yesterday" />
        <KpiStatTile label="Occupied" value={String(countBy("occupied"))} change={4} period="vs yesterday" />
        <KpiStatTile label="Out of order" value={String(countBy("ooo"))} change={0} invert period="vs yesterday" />
      </div>

      {/* Room Type Pricing Synced with Public Frontend */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Room categories &amp; live website pricing</h2>
        <div className="lobby-card__sub">
          Changes here immediately update the prices shown on the StayNest booking site
        </div>
        <div className="lobby-grid lobby-grid--kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          {state.rooms.map((room) => (
            <div
              key={room.slug}
              style={{
                padding: "14px",
                borderRadius: "12px",
                border: "1px solid var(--c-border)",
                background: "var(--c-surface)",
              }}
            >
              <div style={{ fontWeight: 700, color: "var(--c-text-1)" }}>{room.name}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)", marginBottom: 10 }}>
                {room.beds} &bull; {room.bathsLabel}
              </div>
              <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Nightly Rate (₹)
              </label>
              <input
                type="number"
                className="lobby-input"
                min={100}
                step={50}
                value={room.price}
                onChange={(e) => updateRoomPrice(room.slug, Number(e.target.value) || 999)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Housekeeping Board */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Housekeeping room board</h2>
        <div className="lobby-card__sub">Click a room card to cycle: dirty → inspecting → clean → occupied → ooo</div>
        <div className="d-flex flex-column gap-4">
          {floors.map((floor) => (
            <div key={floor}>
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--c-text-3)",
                  marginBottom: 10,
                }}
              >
                {floor}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
                  gap: "12px",
                }}
              >
                {state.roomUnits
                  .filter((u) => u.floor === floor)
                  .map((u) => (
                    <button
                      key={u.number}
                      type="button"
                      onClick={() => cycleRoomUnitStatus(u.number)}
                      style={{
                        textAlign: "left",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid var(--c-border)",
                        background: "var(--c-bg)",
                        cursor: "pointer",
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong style={{ color: "var(--c-text-1)", fontSize: "1rem" }}>
                          Room {u.number}
                        </strong>
                        <span className={`lobby-pill ${statusTone(u.status)}`}>{u.status}</span>
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>{u.type}</div>
                      {u.guest && (
                        <div style={{ fontSize: "0.76rem", color: "var(--app-accent)", marginTop: 4 }}>
                          Guest: {u.guest}
                        </div>
                      )}
                      {u.assignee && u.status !== "clean" && u.status !== "occupied" && (
                        <div style={{ fontSize: "0.76rem", color: "var(--c-text-3)", marginTop: 4 }}>
                          Assignee: {u.assignee}
                        </div>
                      )}
                      {u.note && (
                        <div style={{ fontSize: "0.76rem", color: "var(--c-danger)", marginTop: 4 }}>
                          {u.note}
                        </div>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
