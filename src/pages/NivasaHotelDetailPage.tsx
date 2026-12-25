import { useEffect, useMemo, useState } from "react";
import { usePaymentGateway } from "../components/RazorpaySandboxModal";
import { NivasaLayout } from "../components/NivasaLayout";
import { stayNestApi } from "../lib/api";
import { addDaysToIso, getTomorrowIso, validateBookingDates } from "../lib/dateUtils";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaHotelDetailPage({ slug }: { slug?: string }) {
  const { state, addBooking, markReservationPaid, deleteReservation } = useDormstelStore();
  const { openPaymentGateway } = usePaymentGateway();
  const { search, navigate } = useRouter();
  const user = state.currentUser;

  const hotel =
    (slug ? state.hotels.find((h) => h.slug === slug) : undefined) || state.hotels[0];

  const hotelRooms = useMemo(() => {
    const matched = state.rooms.filter(
      (r) => r.hotelName.toLowerCase() === hotel.name.toLowerCase()
    );
    return matched.length > 0 ? matched : state.rooms;
  }, [state.rooms, hotel.name]);

  const tomorrowIso = getTomorrowIso();
  const params = new URLSearchParams(search);
  const [checkIn, setCheckIn] = useState(() => {
    const raw = params.get("checkIn");
    return raw && raw >= tomorrowIso ? raw : tomorrowIso;
  });
  const [checkOut, setCheckOut] = useState(() => {
    const rawIn = params.get("checkIn");
    const safeIn = rawIn && rawIn >= tomorrowIso ? rawIn : tomorrowIso;
    const rawOut = params.get("checkOut");
    return rawOut && rawOut > safeIn ? rawOut : addDaysToIso(safeIn, 2);
  });
  const [dateError, setDateError] = useState("");
  const [roomsCount, setRoomsCount] = useState(() =>
    Math.max(1, Number(params.get("rooms")) || 1)
  );
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [bookedByRoom, setBookedByRoom] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return;
    let cancelled = false;
    stayNestApi
      .checkAvailability(checkIn, checkOut)
      .then((res) => {
        if (!cancelled && res.ok && res.bookedByRoom) {
          setBookedByRoom(res.bookedByRoom);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [checkIn, checkOut]);

  const activeRoom =
    hotelRooms.find((r) => r.slug === selectedSlug) || hotelRooms[0];
  const activeImage =
    selectedPhoto && hotel.gallery.includes(selectedPhoto)
      ? selectedPhoto
      : hotel.cardImage;

  const nights = useMemo(() => {
    const s = new Date(checkIn).getTime();
    const e = new Date(checkOut).getTime();
    if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
    return Math.max(1, Math.round((e - s) / 86400000));
  }, [checkIn, checkOut]);

  const nightlyPrice = activeRoom ? Math.round(activeRoom.price) : 0;
  const subtotal = nightlyPrice * nights * roomsCount;
  const activeCouponObj = (state.coupons || []).find(
    (c) => c.active && c.code.toUpperCase() === (appliedCoupon || "").toUpperCase() && nights >= c.minNights
  );
  const discountAmount = activeCouponObj ? Math.round((subtotal * activeCouponObj.discountPct) / 100) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const taxes = Math.round(discountedSubtotal * 0.12);
  const grandTotal = discountedSubtotal + taxes;

  const activeTotalUnits = activeRoom
    ? state.roomUnits.filter((u) => u.slug === activeRoom.slug && u.status !== "ooo").length || 2
    : 2;
  const activeBookedCount = activeRoom ? bookedByRoom[activeRoom.name] || 0 : 0;
  const availableUnitsCount = Math.max(0, activeTotalUnits - activeBookedCount);

  const hotelReviews = useMemo(
    () => (state.reviews || []).filter((r) => r.approved && r.hotelSlug === hotel.slug),
    [state.reviews, hotel.slug]
  );

  const handleReserveNow = () => {
    if (!activeRoom) return;
    const err = validateBookingDates(checkIn, checkOut);
    if (err) {
      setDateError(err);
      return;
    }
    setDateError("");
    if (!user) {
      const targetUrl = `/hotels/${hotel.slug}?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}&rooms=${roomsCount}`;
      navigate(`/login?reason=booking&redirect=${encodeURIComponent(targetUrl)}`);
      return;
    }

    const created = addBooking({
      hotelName: hotel.name,
      roomName: activeRoom.name,
      roomPrice: activeRoom.priceFormatted,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      emergencyContact: user.emergencyContact,
      startDate: checkIn,
      endDate: checkOut,
      roomsCount,
      discountCode: activeCouponObj?.code || "",
      discountAmount,
      remark: `${roomsCount} room(s) booked via ${hotel.name}${activeCouponObj ? ` · Promo ${activeCouponObj.code}` : ""}`,
    });
    const roomQuery = encodeURIComponent(activeRoom.name);
    const refQuery = encodeURIComponent(created.ref);
    openPaymentGateway({
      bookingRef: created.ref,
      roomName: activeRoom.name,
      amountInInr: grandTotal,
      guestName: created.guest.name,
      guestEmail: user.email,
      guestPhone: user.phone,
      onSuccess: (methodLabel, paymentId) => {
        markReservationPaid(created.ref, methodLabel, paymentId);
        navigate(`/thank-you?room=${roomQuery}&ref=${refQuery}`);
      },
      onDismiss: () => {
        deleteReservation(created.ref);
      },
    });
  };

  return (
    <NivasaLayout>
      <section style={{ padding: "48px 0 88px" }}>
        <div style={{ maxWidth: "1300px", margin: "0 auto", padding: "0 24px" }}>
          {/* Header */}
          <div className="mb-4">
            <Link to="/hotels" style={{ fontSize: "0.84rem", color: "var(--sn-muted)", textDecoration: "none" }}>
              ← All Hotels
            </Link>
            <h1 className="sn-display mt-2" style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", margin: 0 }}>
              {hotel.name}
            </h1>
            <p style={{ color: "var(--sn-muted)", margin: "6px 0 0" }}>{hotel.location}</p>
          </div>

          {/* Gallery */}
          <div className="mb-5">
            <div style={{ borderRadius: "24px", overflow: "hidden", height: "440px", background: "var(--sn-surface)" }}>
              <img
                src={activeImage}
                alt={hotel.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
            <div className="d-flex flex-wrap gap-3 mt-3">
              {hotel.gallery.map((img, i) => (
                <img
                  key={`${img}-${i}`}
                  src={img}
                  alt={`${hotel.name} ${i + 1}`}
                  onClick={() => setSelectedPhoto(img)}
                  style={{
                    width: "104px",
                    height: "76px",
                    objectFit: "cover",
                    borderRadius: "12px",
                    cursor: "pointer",
                    border:
                      activeImage === img
                        ? "2px solid var(--sn-primary)"
                        : "1px solid var(--sn-border)",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Two-Column Flow: Left (Amenities + RoomsList + About + Map), Right (Sticky BookingCard) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) 360px",
              gap: "40px",
              alignItems: "start",
            }}
            className="sn-curated-grid"
          >
            <div className="d-flex flex-column gap-5">
              {/* Amenities */}
              <div>
                <p className="sn-eyebrow mb-2">Hotel Amenities</p>
                <div className="d-flex flex-wrap gap-2">
                  {hotel.amenities.map((am) => (
                    <span
                      key={am}
                      style={{
                        fontSize: "0.82rem",
                        padding: "7px 14px",
                        borderRadius: "999px",
                        background: "#ffffff",
                        border: "1px solid var(--sn-border)",
                        color: "var(--sn-ink)",
                      }}
                    >
                      {am}
                    </span>
                  ))}
                </div>
              </div>

              {/* RoomsList: Choose your room */}
              <section>
                <div className="mb-3">
                  <h2 className="sn-display" style={{ fontSize: "2rem", color: "var(--sn-primary)", margin: 0 }}>
                    Choose your room
                  </h2>
                  <p style={{ fontSize: "0.86rem", color: "var(--sn-muted)", marginTop: 4 }}>
                    Prices reflect your selected dates — {nights} night{nights === 1 ? "" : "s"}.
                  </p>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "18px",
                  }}
                >
                  {hotelRooms.map((r) => {
                    const isSelected = activeRoom?.slug === r.slug;
                    const roomStayTotal = r.price * nights;
                    return (
                      <article
                        key={r.slug}
                        style={{
                          borderRadius: "20px",
                          overflow: "hidden",
                          background: "#ffffff",
                          border: isSelected
                            ? "2px solid var(--sn-primary)"
                            : "1px solid var(--sn-border)",
                          boxShadow: isSelected
                            ? "0 14px 30px -12px rgba(26,46,32,0.28)"
                            : undefined,
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div style={{ position: "relative", aspectRatio: "16 / 10", background: "var(--sn-surface)" }}>
                          <img
                            src={r.cardImage}
                            alt={r.name}
                            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                          />
                          {isSelected && (
                            <span
                              style={{
                                position: "absolute",
                                top: 12,
                                left: 12,
                                padding: "4px 10px",
                                borderRadius: "999px",
                                background: "var(--sn-primary)",
                                color: "#ffffff",
                                fontSize: "0.72rem",
                                fontWeight: 600,
                              }}
                            >
                              ✓ Selected
                            </span>
                          )}
                        </div>
                        <div className="p-4 d-flex flex-column flex-grow-1 gap-2">
                          <h3 className="sn-display" style={{ fontSize: "1.45rem", color: "var(--sn-primary)", margin: 0 }}>
                            {r.name}
                          </h3>
                          <div style={{ fontSize: "0.8rem", color: "var(--sn-muted)" }}>
                            {r.beds} &bull; {r.bathsLabel}
                          </div>
                          <ul
                            style={{
                              listStyle: "none",
                              padding: 0,
                              margin: "4px 0 8px",
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "6px 14px",
                              fontSize: "0.78rem",
                              color: "var(--sn-muted)",
                            }}
                          >
                            {r.amenities.slice(0, 4).map((am) => (
                              <li key={am}>• {am}</li>
                            ))}
                          </ul>
                          <div className="mt-auto d-flex justify-content-between align-items-end gap-2 pt-2">
                            <div>
                              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--sn-ink)" }}>
                                ₹{r.price.toLocaleString("en-IN")}
                              </div>
                              <div style={{ fontSize: "0.74rem", color: "var(--sn-muted)" }}>
                                per night · ₹{roomStayTotal.toLocaleString("en-IN")} total
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedSlug(r.slug)}
                              className={isSelected ? "sn-btn-primary" : "sn-btn-outline"}
                              style={{ padding: "8px 16px", fontSize: "0.8rem" }}
                            >
                              {isSelected ? "Selected" : "Select room"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* About & Map */}
              <div>
                <h2 className="sn-display" style={{ fontSize: "1.9rem" }}>
                  About {hotel.name}
                </h2>
                <p style={{ color: "var(--sn-muted)", lineHeight: 1.75, fontSize: "15px" }}>
                  {hotel.description}
                </p>
                <div className="mt-3 rounded-4 overflow-hidden" style={{ border: "1px solid var(--sn-border)" }}>
                  <iframe
                    title={`${hotel.name} Map`}
                    src={hotel.mapEmbedUrl}
                    width="100%"
                    height="280"
                    style={{ border: 0, display: "block" }}
                    loading="lazy"
                  ></iframe>
                </div>
              </div>

              {/* Verified Guest Reviews */}
              <div>
                <h2 className="sn-display" style={{ fontSize: "1.9rem" }}>
                  Guest Reviews ({hotelReviews.length})
                </h2>
                {hotelReviews.length === 0 ? (
                  <p style={{ color: "var(--sn-muted)", fontSize: "0.92rem" }}>
                    No reviews yet for this property. Verified guests can leave a review from My Bookings after staying.
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-3 mt-2">
                    {hotelReviews.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          background: "#ffffff",
                          border: "1px solid var(--sn-border)",
                          borderRadius: "16px",
                          padding: "16px 18px",
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <strong style={{ color: "var(--sn-ink)" }}>{rev.guestName}</strong>
                          <span style={{ fontSize: "0.82rem", color: "#b45309", fontWeight: 700 }}>
                            {"★".repeat(rev.rating)} · {rev.createdAt}
                          </span>
                        </div>
                        <p style={{ margin: 0, color: "var(--sn-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sticky BookingCard (matches StayNest-Frontend BookingCard.jsx) */}
            <aside
              style={{
                position: "sticky",
                top: "96px",
                background: "#ffffff",
                border: "1px solid var(--sn-border)",
                borderRadius: "24px",
                padding: "24px",
                boxShadow: "0 20px 50px -24px rgba(26,46,32,0.22)",
              }}
            >
              <div>
                <div className="d-flex align-items-baseline gap-2">
                  <span style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--sn-ink)" }}>
                    {activeRoom ? `₹${nightlyPrice.toLocaleString("en-IN")}` : "—"}
                  </span>
                  <span style={{ fontSize: "0.82rem", color: "var(--sn-muted)" }}>/ night</span>
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--sn-muted)", marginTop: 4 }}>
                  {activeRoom ? activeRoom.name : "Select a room to see the total"}
                </p>
              </div>

              <div
                className="mt-3"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "8px",
                  border: "1px solid var(--sn-border)",
                  borderRadius: "14px",
                  padding: "8px",
                }}
              >
                <div>
                  <label
                    htmlFor="bookingCardIn"
                    style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", color: "var(--sn-muted)", display: "block" }}
                  >
                    Check-in
                  </label>
                  <input
                    id="bookingCardIn"
                    type="date"
                    min={tomorrowIso}
                    value={checkIn}
                    onChange={(e) => {
                      const nextIn = e.target.value;
                      setDateError("");
                      setCheckIn(nextIn);
                      if (nextIn && checkOut <= nextIn) {
                        setCheckOut(addDaysToIso(nextIn, 1));
                      }
                    }}
                    style={{ width: "100%", border: 0, outline: "none", fontSize: "0.82rem", background: "transparent" }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="bookingCardOut"
                    style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", color: "var(--sn-muted)", display: "block" }}
                  >
                    Check-out
                  </label>
                  <input
                    id="bookingCardOut"
                    type="date"
                    min={addDaysToIso(checkIn || tomorrowIso, 1)}
                    value={checkOut}
                    onChange={(e) => {
                      setDateError("");
                      setCheckOut(e.target.value);
                    }}
                    style={{ width: "100%", border: 0, outline: "none", fontSize: "0.82rem", background: "transparent" }}
                  />
                </div>
              </div>

              <div
                className="d-flex justify-content-between align-items-center mt-2"
                style={{
                  border: "1px solid var(--sn-border)",
                  borderRadius: "14px",
                  padding: "8px 12px",
                  fontSize: "0.86rem",
                }}
              >
                <span>Rooms</span>
                <select
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Number(e.target.value))}
                  style={{ border: 0, outline: "none", fontWeight: 600, background: "transparent" }}
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              {activeRoom && (
                <div
                  className="mt-2 px-3 py-2"
                  style={{
                    borderRadius: "12px",
                    background: availableUnitsCount > 0 ? "rgba(26, 46, 32, 0.08)" : "rgba(185, 28, 28, 0.08)",
                    color: availableUnitsCount > 0 ? "var(--sn-primary)" : "#b91c1c",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                  }}
                >
                  {availableUnitsCount > 0
                    ? `${availableUnitsCount} suite${availableUnitsCount === 1 ? "" : "s"} available for selected dates`
                    : "Fully booked for selected dates — try different dates"}
                </div>
              )}

              {/* Promo Code */}
              <div className="mt-2">
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    placeholder="Promo code (e.g. NIVASA10)"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      setPromoMessage("");
                    }}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: "1px solid var(--sn-border)",
                      borderRadius: "12px",
                      padding: "7px 10px",
                      fontSize: "0.82rem",
                    }}
                  />
                  <button
                    type="button"
                    className="sn-btn-outline"
                    style={{ padding: "7px 12px", fontSize: "0.8rem" }}
                    onClick={() => {
                      const code = promoInput.trim().toUpperCase();
                      if (!code) return;
                      const found = (state.coupons || []).find(
                        (c) => c.active && c.code.toUpperCase() === code
                      );
                      if (!found) {
                        setAppliedCoupon(null);
                        setPromoMessage("Invalid or expired promo code.");
                        return;
                      }
                      if (nights < found.minNights) {
                        setAppliedCoupon(null);
                        setPromoMessage(`Requires at least ${found.minNights} nights.`);
                        return;
                      }
                      setAppliedCoupon(found.code);
                      setPromoMessage(`Applied ${found.code} (${found.discountPct}% off)!`);
                    }}
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && (
                  <div
                    style={{
                      fontSize: "0.76rem",
                      marginTop: 4,
                      color: appliedCoupon ? "#047857" : "#b91c1c",
                      fontWeight: 600,
                    }}
                  >
                    {promoMessage}
                  </div>
                )}
              </div>

              {activeRoom && (
                <div
                  className="d-flex flex-column gap-2 mt-3 pt-3"
                  style={{ borderTop: "1px solid var(--sn-border)", fontSize: "0.86rem" }}
                >
                  <div className="d-flex justify-content-between" style={{ color: "var(--sn-muted)" }}>
                    <span>
                      ₹{nightlyPrice.toLocaleString("en-IN")} × {nights} night{nights === 1 ? "" : "s"}
                      {roomsCount > 1 ? ` × ${roomsCount} rooms` : ""}
                    </span>
                    <span style={{ color: "var(--sn-ink)" }}>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {discountAmount > 0 && activeCouponObj && (
                    <div className="d-flex justify-content-between" style={{ color: "#047857", fontWeight: 600 }}>
                      <span>Promo ({activeCouponObj.code} · {activeCouponObj.discountPct}% off)</span>
                      <span>−₹{discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="d-flex justify-content-between" style={{ color: "var(--sn-muted)" }}>
                    <span>Taxes &amp; fees (12%)</span>
                    <span style={{ color: "var(--sn-ink)" }}>₹{taxes.toLocaleString("en-IN")}</span>
                  </div>
                  <div
                    className="d-flex justify-content-between pt-2 mt-1"
                    style={{
                      borderTop: "1px solid var(--sn-border)",
                      fontWeight: 700,
                      fontSize: "1rem",
                      color: "var(--sn-ink)",
                    }}
                  >
                    <span>Total</span>
                    <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--sn-muted)", marginTop: 2 }}>
                    Free cancellation up to 48 hours before check-in.
                  </div>
                </div>
              )}

              {dateError && (
                <div className="alert alert-danger py-2 px-3 small mt-3 mb-0" role="alert">
                  {dateError}
                </div>
              )}

              <button
                type="button"
                className="sn-btn-primary mt-4"
                style={{ width: "100%", padding: "13px 20px", fontSize: "0.92rem" }}
                disabled={!activeRoom}
                onClick={handleReserveNow}
              >
                {user ? "Reserve now →" : "Login to Reserve →"}
              </button>

              <p style={{ fontSize: "0.75rem", color: "var(--sn-muted)", marginTop: 12, marginBottom: 0 }}>
                ✓ Free cancellation up to 48h before check-in
              </p>
            </aside>
          </div>
        </div>
      </section>
    </NivasaLayout>
  );
}
