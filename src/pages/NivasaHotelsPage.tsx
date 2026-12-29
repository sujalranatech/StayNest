import { useState } from "react";
import { NivasaLayout } from "../components/NivasaLayout";
import { addDaysToIso, getTomorrowIso } from "../lib/dateUtils";
import { inferCityFromLocation } from "../data/dormstelData";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaHotelsPage() {
  const { state } = useDormstelStore();
  const tomorrowIso = getTomorrowIso();
  const { search: locationSearch } = useRouter();
  const params = new URLSearchParams(locationSearch);
  const requestedCheckIn = params.get("checkIn");
  const initialCheckIn = requestedCheckIn && /^\d{4}-\d{2}-\d{2}$/.test(requestedCheckIn) && requestedCheckIn >= tomorrowIso
    ? requestedCheckIn
    : tomorrowIso;
  const requestedCheckOut = params.get("checkOut");
  const initialCheckOut = requestedCheckOut && /^\d{4}-\d{2}-\d{2}$/.test(requestedCheckOut) && requestedCheckOut > initialCheckIn
    ? requestedCheckOut
    : addDaysToIso(initialCheckIn, 2);
  const requestedRooms = Number(params.get("rooms"));
  const initialSearch = params.get("city") || params.get("search") || "";
  const nearPlace = params.get("place") || "";
  const [search, setSearch] = useState(initialSearch);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [roomsCount, setRoomsCount] = useState(Number.isInteger(requestedRooms) && requestedRooms >= 1 && requestedRooms <= 4 ? requestedRooms : 1);

  const filteredHotels = state.hotels.filter((h) => {
    const q = search.trim().toLowerCase();
    const hotelCity = (h.city || inferCityFromLocation(h.location)).toLowerCase();
    return (
      !q ||
      h.name.toLowerCase().includes(q) ||
      hotelCity.includes(q) ||
      h.location.split("(")[0].toLowerCase().includes(q)
    );
  });

  return (
    <NivasaLayout>
      <section style={{ background: "var(--sn-surface)", padding: "64px 0 56px", borderBottom: "1px solid var(--sn-border)" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }}>
          <p className="sn-eyebrow">Our Collection</p>
          <h1
            className="sn-display mt-2"
            style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)", lineHeight: 1.05, color: "var(--sn-ink)" }}
          >
            Sanctuaries designed for calm.
          </h1>
          <p style={{ maxWidth: "560px", color: "var(--sn-muted)", marginTop: "14px", fontSize: "15px" }}>
            {nearPlace
              ? `Showing nearest hotels to ${nearPlace}${search ? ` (${search})` : ""}.`
              : "Select your dates and explore a hotel to choose your room and reserve directly."}
          </p>
          {(nearPlace || search) && (
            <div className="mt-2">
              <button
                type="button"
                className="sn-btn-outline"
                style={{ padding: "5px 14px", fontSize: "0.8rem" }}
                onClick={() => setSearch("")}
              >
                Show All {state.hotels.length} Hotels ×
              </button>
            </div>
          )}

          {/* Search & Dates Bar */}
          <div className="sn-search-bar mt-4" style={{ maxWidth: "960px" }}>
            <div className="sn-search-field">
              <label htmlFor="hotelSearchInput">Destination or Hotel</label>
              <input
                id="hotelSearchInput"
                type="search"
                placeholder="Vadodara, Ekta Nagar, Jambughoda, Godhra…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="sn-search-field">
              <label htmlFor="hotelCheckIn">Check-in</label>
              <input
                id="hotelCheckIn"
                type="date"
                min={tomorrowIso}
                value={checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setCheckIn(nextIn);
                  if (nextIn && checkOut <= nextIn) {
                    setCheckOut(addDaysToIso(nextIn, 1));
                  }
                }}
              />
            </div>
            <div className="sn-search-field">
              <label htmlFor="hotelCheckOut">Check-out</label>
              <input
                id="hotelCheckOut"
                type="date"
                min={addDaysToIso(checkIn || tomorrowIso, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </div>
            <div className="sn-search-field" style={{ minWidth: "110px" }}>
              <label htmlFor="hotelRoomsCount">Rooms</label>
              <select
                id="hotelRoomsCount"
                value={roomsCount}
                onChange={(e) => setRoomsCount(Number(e.target.value))}
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Room" : "Rooms"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: "72px 0 96px" }}>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 40px" }} className="d-flex flex-column gap-5">
          {filteredHotels.length === 0 && (
            <div role="status" className="sn-empty-state">
              <h2 className="sn-display">No stays found</h2>
              <p>Try a different hotel name or destination, or browse our full collection.</p>
              <button type="button" className="sn-btn-primary" onClick={() => setSearch("")}>
                View all hotels
              </button>
            </div>
          )}
          {filteredHotels.map((hotel, idx) => {
            const hotelRooms = state.rooms.filter(
              (r) => r.hotelName.toLowerCase() === hotel.name.toLowerCase()
            );
            const pool = hotelRooms.length > 0 ? hotelRooms : state.rooms;
            const startingPrice = Math.min(...pool.map((r) => r.price));
            const detailUrl = `/hotels/${hotel.slug}?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}&rooms=${roomsCount}`;

            return (
              <div
                key={hotel.slug}
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--sn-border)",
                  borderRadius: "28px",
                  overflow: "hidden",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
                }}
              >
                <div style={{ minHeight: "340px", order: idx % 2 === 1 ? 2 : 1 }}>
                  <Link to={detailUrl} style={{ display: "block", height: "100%" }}>
                    <img
                      src={hotel.cardImage}
                      alt={hotel.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </Link>
                </div>
                <div className="p-4 p-md-5 d-flex flex-column justify-content-center" style={{ order: idx % 2 === 1 ? 1 : 2 }}>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <p className="sn-eyebrow mb-0">{hotel.location}</p>
                    <span
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        padding: "5px 12px",
                        borderRadius: "999px",
                        background: "var(--sn-accent-pale)",
                        color: "var(--sn-primary)",
                      }}
                    >
                      From ₹{startingPrice.toLocaleString("en-IN")} / night
                    </span>
                  </div>
                  <h2 className="sn-display mt-2" style={{ fontSize: "2.3rem", color: "var(--sn-ink)" }}>
                    {hotel.name}
                  </h2>
                  <p style={{ color: "var(--sn-muted)", lineHeight: 1.7, marginTop: 12 }}>
                    {hotel.description}
                  </p>
                  <div className="d-flex flex-wrap gap-2 my-3">
                    {hotel.amenities.map((am) => (
                      <span
                        key={am}
                        style={{
                          fontSize: "0.76rem",
                          padding: "5px 12px",
                          borderRadius: "999px",
                          background: "var(--sn-surface)",
                          color: "var(--sn-ink)",
                        }}
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                  <div className="d-flex flex-wrap gap-3 mt-2">
                    <Link to={detailUrl} className="sn-btn-primary">
                      Choose Room &amp; Book →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </NivasaLayout>
  );
}
