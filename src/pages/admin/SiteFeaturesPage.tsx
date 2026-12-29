import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import type { AttractionData, CityData, FacilityData } from "../../data/dormstelData";
import { CITIES as INITIAL_CITIES } from "../../data/dormstelData";
import { Link } from "../../router";
import { type CouponCode, type GuestReview, type LuxuryItem, useDormstelStore } from "../../store/dormstelStore";

export function SiteFeaturesPage({ editAttractionIdx, editCityIdx }: { editAttractionIdx?: number; editCityIdx?: number } = {}) {
  const { state, publishChanges, updateAttractions, updateCities } =
    useDormstelStore();
  const [draftFacilitiesState, setDraftFacilities] = useState<FacilityData[] | null>(null);
  const [draftAttractionsState, setDraftAttractions] = useState<AttractionData[] | null>(null);
  const [draftCitiesState, setDraftCities] = useState<CityData[] | null>(null);
  const [draftLuxuriesState, setDraftLuxuries] = useState<LuxuryItem[] | null>(null);
  const [draftCouponsState, setDraftCoupons] = useState<CouponCode[] | null>(null);
  const [draftReviewsState, setDraftReviews] = useState<GuestReview[] | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftFacilities = isDirty && draftFacilitiesState ? draftFacilitiesState : state.facilities;
  const draftAttractions = isDirty && draftAttractionsState ? draftAttractionsState : state.attractions;
  const draftCities = isDirty && draftCitiesState ? draftCitiesState : (state.cities && state.cities.length > 0 ? state.cities : INITIAL_CITIES);
  const draftLuxuries = isDirty && draftLuxuriesState ? draftLuxuriesState : state.luxuries;
  const draftCoupons = isDirty && draftCouponsState ? draftCouponsState : state.coupons || [];
  const draftReviews = isDirty && draftReviewsState ? draftReviewsState : state.reviews || [];

  const [newFacility, setNewFacility] = useState("");
  const [newAttraction, setNewAttraction] = useState({
    name: "",
    city: draftCities[0]?.name || "Vadodara",
    image: "",
  });
  const [newCity, setNewCity] = useState({
    name: "",
    subtitle: "",
    image: "",
  });
  const [newLuxury, setNewLuxury] = useState("");
  const [newCoupon, setNewCoupon] = useState({ code: "", discountPct: 10, minNights: 1, label: "" });

  const markDirty = () => {
    setIsDirty(true);
    setSavedNotice(false);
  };

  const handleSave = async () => {
    if (!await publishChanges({ facilities: draftFacilities, attractions: draftAttractions, cities: draftCities, luxuries: draftLuxuries, coupons: draftCoupons, reviews: draftReviews })) return;
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDiscard = () => {
    setDraftFacilities(null);
    setDraftAttractions(null);
    setDraftCities(null);
    setDraftLuxuries(null);
    setDraftCoupons(null);
    setDraftReviews(null);
    setIsDirty(false);
    setSavedNotice(false);
  };

  const editingAttraction =
    editAttractionIdx !== undefined && editAttractionIdx >= 0 && editAttractionIdx < draftAttractions.length
      ? draftAttractions[editAttractionIdx]
      : undefined;

  if (editAttractionIdx !== undefined) {
    return (
      <AdminLayout
        title={editingAttraction ? `Edit ${editingAttraction.name}` : "Edit Attraction"}
        current="site-features"
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <Link to="/admin/site-features" className="lobby-btn mb-2" style={{ display: "inline-flex" }}>
              ← Back to Destinations &amp; Amenities
            </Link>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
              {editingAttraction ? `Edit ${editingAttraction.name}` : "Attraction not found"}
            </h1>
          </div>
          {editingAttraction && (
            <button
              type="button"
              className="lobby-btn lobby-btn--danger"
              onClick={() => {
                const next = draftAttractions.filter((_, i) => i !== editAttractionIdx);
                setDraftAttractions(next);
                updateAttractions(next);
                setIsDirty(false);
              }}
            >
              Remove Attraction
            </button>
          )}
        </div>

        {editingAttraction ? (
          <div className="lobby-card">
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Attraction Name
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={editingAttraction.name}
                  onChange={(e) => {
                    const next = [...draftAttractions];
                    next[editAttractionIdx] = { ...editingAttraction, name: e.target.value };
                    setDraftAttractions(next);
                    markDirty();
                  }}
                />
              </div>
              <div className="col-12 col-md-3">
                <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  City / Area
                </label>
                <select
                  className="lobby-input"
                  value={editingAttraction.city || draftCities[0]?.name || "Vadodara"}
                  onChange={(e) => {
                    const next = [...draftAttractions];
                    next[editAttractionIdx] = { ...editingAttraction, city: e.target.value };
                    setDraftAttractions(next);
                    markDirty();
                  }}
                >
                  {draftCities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-5">
                <ImageUploadField
                  label="Attraction Image"
                  value={editingAttraction.image}
                  onChange={(img) => {
                    const next = [...draftAttractions];
                    next[editAttractionIdx] = { ...editingAttraction, image: img };
                    setDraftAttractions(next);
                    markDirty();
                  }}
                  previewHeight={96}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="lobby-card">This attraction could not be found.</div>
        )}

        <div
          className="lobby-card d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ position: "sticky", bottom: "16px", zIndex: 20, boxShadow: "0 8px 28px rgba(0,0,0,0.12)" }}
        >
          <div style={{ fontSize: "0.86rem" }}>
            {savedNotice ? (
              <span className="lobby-pill lobby-pill--success">Saved &amp; published to website</span>
            ) : isDirty ? (
              <span className="lobby-pill lobby-pill--warning">Unsaved changes</span>
            ) : (
              <span style={{ color: "var(--c-text-3)" }}>All changes are published</span>
            )}
          </div>
          <div className="d-flex gap-2">
            {isDirty && (
              <button type="button" className="lobby-btn" onClick={handleDiscard}>
                Discard
              </button>
            )}
            <button type="button" className="lobby-btn lobby-btn--primary" onClick={handleSave}>
              Save Changes
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const editingCity =
    editCityIdx !== undefined && editCityIdx >= 0 && editCityIdx < draftCities.length
      ? draftCities[editCityIdx]
      : undefined;

  if (editCityIdx !== undefined) {
    return (
      <AdminLayout
        title={editingCity ? `Edit ${editingCity.name}` : "Edit City"}
        current="site-features"
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <Link to="/admin/site-features" className="lobby-btn mb-2" style={{ display: "inline-flex" }}>
              ← Back to Destinations &amp; Amenities
            </Link>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
              {editingCity ? `Edit ${editingCity.name}` : "City not found"}
            </h1>
          </div>
          {editingCity && (
            <button
              type="button"
              className="lobby-btn lobby-btn--danger"
              onClick={() => {
                const next = draftCities.filter((_, i) => i !== editCityIdx);
                setDraftCities(next);
                updateCities(next);
                setIsDirty(false);
              }}
            >
              Remove City
            </button>
          )}
        </div>

        {editingCity ? (
          <div className="lobby-card">
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  City Name
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={editingCity.name}
                  onChange={(e) => {
                    const next = [...draftCities];
                    next[editCityIdx] = { ...editingCity, name: e.target.value };
                    setDraftCities(next);
                    markDirty();
                  }}
                />
              </div>
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Subtitle
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={editingCity.subtitle}
                  onChange={(e) => {
                    const next = [...draftCities];
                    next[editCityIdx] = { ...editingCity, subtitle: e.target.value };
                    setDraftCities(next);
                    markDirty();
                  }}
                />
              </div>
              <div className="col-12 col-md-4">
                <ImageUploadField
                  label="City Image"
                  value={editingCity.image}
                  onChange={(img) => {
                    const next = [...draftCities];
                    next[editCityIdx] = { ...editingCity, image: img };
                    setDraftCities(next);
                    markDirty();
                  }}
                  previewHeight={96}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="lobby-card">This city could not be found.</div>
        )}

        <div
          className="lobby-card d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ position: "sticky", bottom: "16px", zIndex: 20, boxShadow: "0 8px 28px rgba(0,0,0,0.12)" }}
        >
          <div style={{ fontSize: "0.86rem" }}>
            {savedNotice ? (
              <span className="lobby-pill lobby-pill--success">Saved &amp; published to website</span>
            ) : isDirty ? (
              <span className="lobby-pill lobby-pill--warning">Unsaved changes</span>
            ) : (
              <span style={{ color: "var(--c-text-3)" }}>All changes are published</span>
            )}
          </div>
          <div className="d-flex gap-2">
            {isDirty && (
              <button type="button" className="lobby-btn" onClick={handleDiscard}>
                Discard
              </button>
            )}
            <button type="button" className="lobby-btn lobby-btn--primary" onClick={handleSave}>
              Save Changes
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Facilities & Attractions" current="site-features">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Destinations &amp; Amenities Pages
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Controls the <strong>Destinations Page</strong>, Home facilities, promo codes, and guest reviews. Click <strong>Save Changes</strong> to publish.
          </p>
        </div>
        <Link to="/attractions" className="lobby-btn">
          View Attractions ↗
        </Link>
      </div>

      {/* Facilities */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="lobby-card__title">Our Facilities ({draftFacilities.length})</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Shown on the Home page under &ldquo;What We Offer&rdquo;
            </div>
          </div>
          <div className="d-flex gap-2">
            <input
              type="text"
              className="lobby-input"
              style={{ width: "220px" }}
              placeholder="New facility name…"
              value={newFacility}
              onChange={(e) => setNewFacility(e.target.value)}
            />
            <button
              type="button"
              className="lobby-btn lobby-btn--primary"
              onClick={() => {
                if (!newFacility.trim()) return;
                setDraftFacilities([
                  ...draftFacilities,
                  { title: newFacility.trim(), icon: "hicon hicon-room-service" },
                ]);
                setNewFacility("");
                markDirty();
              }}
            >
              + Add
            </button>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {draftFacilities.map((fac, idx) => (
            <span
              key={`${fac.title}-${idx}`}
              className="lobby-pill lobby-pill--default"
              style={{ gap: 8, padding: "6px 10px" }}
            >
              {fac.title}
              <button
                type="button"
                onClick={() => {
                  setDraftFacilities(draftFacilities.filter((_, i) => i !== idx));
                  markDirty();
                }}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "var(--c-danger)",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
                aria-label={`Remove ${fac.title}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Cities */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="lobby-card__title">Cities ({draftCities.length})</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Cities shown in &ldquo;Choose your city&rdquo; on the Home page
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2 align-items-end">
            <div>
              <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                City Name
              </label>
              <input
                type="text"
                className="lobby-input"
                style={{ width: "150px" }}
                placeholder="City name…"
                value={newCity.name}
                onChange={(e) => setNewCity({ ...newCity, name: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Subtitle
              </label>
              <input
                type="text"
                className="lobby-input"
                style={{ width: "190px" }}
                placeholder="Short tagline…"
                value={newCity.subtitle}
                onChange={(e) => setNewCity({ ...newCity, subtitle: e.target.value })}
              />
            </div>
            <ImageUploadField
              label="City Image"
              value={newCity.image}
              onChange={(img) => setNewCity({ ...newCity, image: img })}
              previewHeight={60}
            />
            <button
              type="button"
              className="lobby-btn lobby-btn--primary"
              onClick={() => {
                if (!newCity.name.trim()) return;
                setDraftCities([
                  ...draftCities,
                  {
                    name: newCity.name.trim(),
                    subtitle: newCity.subtitle.trim() || "Curated Stays & Landmarks",
                    image: newCity.image.trim() || "/assets/images/cities/vadodara.webp",
                  },
                ]);
                setNewCity({ name: "", subtitle: "", image: "" });
                markDirty();
              }}
            >
              + Add
            </button>
          </div>
        </div>
        <div className="d-flex flex-column gap-2">
          {draftCities.map((city, idx) => (
            <div
              key={`city-${idx}`}
              style={{
                border: "1px solid var(--c-border)",
                borderRadius: "12px",
                padding: "10px 12px",
                background: "var(--c-surface)",
              }}
            >
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={city.image}
                    alt={city.name}
                    style={{
                      width: 56,
                      height: 40,
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "1px solid var(--c-border)",
                    }}
                  />
                  <div>
                    <strong style={{ color: "var(--c-text-1)", fontSize: "0.9rem", display: "block" }}>
                      {city.name}
                    </strong>
                    <span style={{ color: "var(--c-text-3)", fontSize: "0.78rem" }}>
                      {city.subtitle}
                    </span>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link
                    to={`/admin/site-features/city/${idx}`}
                    className="lobby-btn lobby-btn--primary"
                    style={{ padding: "4px 10px", fontSize: "0.76rem" }}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="lobby-btn lobby-btn--danger"
                    style={{ padding: "4px 10px", fontSize: "0.76rem" }}
                    onClick={() => {
                      setDraftCities(draftCities.filter((_, i) => i !== idx));
                      markDirty();
                    }}
                    aria-label={`Remove ${city.name}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Attractions */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="lobby-card__title">Nearby Attractions ({draftAttractions.length})</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Select an attraction to edit its name or image
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2 align-items-end">
            <div>
              <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Attraction Name
              </label>
              <input
                type="text"
                className="lobby-input"
                style={{ width: "160px" }}
                placeholder="Attraction name…"
                value={newAttraction.name}
                onChange={(e) => setNewAttraction({ ...newAttraction, name: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                City
              </label>
              <select
                className="lobby-input"
                style={{ width: "140px" }}
                value={newAttraction.city}
                onChange={(e) => setNewAttraction({ ...newAttraction, city: e.target.value })}
              >
                {draftCities.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <ImageUploadField
              label="Attraction Image"
              value={newAttraction.image}
              onChange={(img) => setNewAttraction({ ...newAttraction, image: img })}
              previewHeight={60}
            />
            <button
              type="button"
              className="lobby-btn lobby-btn--primary"
              onClick={() => {
                if (!newAttraction.name.trim()) return;
                setDraftAttractions([
                  ...draftAttractions,
                  {
                    name: newAttraction.name.trim(),
                    city: newAttraction.city || draftCities[0]?.name || "Vadodara",
                    image: newAttraction.image.trim() || "/assets/staynest/ask-staynest-bg.png",
                  },
                ]);
                setNewAttraction({
                  name: "",
                  city: draftCities[0]?.name || "Vadodara",
                  image: "",
                });
                markDirty();
              }}
            >
              + Add
            </button>
          </div>
        </div>
        <div className="d-flex flex-column gap-2">
          {draftAttractions.map((att, idx) => (
            <div
              key={`att-${idx}`}
              style={{
                border: "1px solid var(--c-border)",
                borderRadius: "12px",
                padding: "10px 12px",
                background: "var(--c-surface)",
              }}
            >
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={att.image}
                    alt={att.name}
                    style={{
                      width: 56,
                      height: 40,
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "1px solid var(--c-border)",
                    }}
                  />
                  <strong style={{ color: "var(--c-text-1)", fontSize: "0.9rem" }}>
                    {att.name}
                  </strong>
                </div>
                <div className="d-flex gap-2">
                  <Link
                    to={`/admin/site-features/attraction/${idx}`}
                    className="lobby-btn lobby-btn--primary"
                    style={{ padding: "4px 10px", fontSize: "0.76rem" }}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="lobby-btn lobby-btn--danger"
                    style={{ padding: "4px 10px", fontSize: "0.76rem" }}
                    onClick={() => {
                      setDraftAttractions(draftAttractions.filter((_, i) => i !== idx));
                      markDirty();
                    }}
                    aria-label={`Remove ${att.name}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notable Luxuries */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="lobby-card__title">Notable Luxuries ({draftLuxuries.length})</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Tag cloud displayed near the bottom of the website
            </div>
          </div>
          <div className="d-flex gap-2">
            <input
              type="text"
              className="lobby-input"
              style={{ width: "220px" }}
              placeholder="New luxury tag…"
              value={newLuxury}
              onChange={(e) => setNewLuxury(e.target.value)}
            />
            <button
              type="button"
              className="lobby-btn lobby-btn--primary"
              onClick={() => {
                if (!newLuxury.trim()) return;
                setDraftLuxuries([
                  ...draftLuxuries,
                  { label: newLuxury.trim(), to: "/rooms" },
                ]);
                setNewLuxury("");
                markDirty();
              }}
            >
              + Add
            </button>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {draftLuxuries.map((lux, idx) => (
            <span
              key={`${lux.label}-${idx}`}
              className="lobby-pill lobby-pill--default"
              style={{ gap: 8, padding: "6px 10px" }}
            >
              {lux.label}
              <button
                type="button"
                onClick={() => {
                  setDraftLuxuries(draftLuxuries.filter((_, i) => i !== idx));
                  markDirty();
                }}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "var(--c-danger)",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
                aria-label={`Remove ${lux.label}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Promo & Coupon Codes */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="lobby-card__title">Promo &amp; Coupon Codes ({draftCoupons.length})</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Direct booking discounts usable on hotel checkout pages
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <input
              type="text"
              className="lobby-input"
              style={{ width: "130px" }}
              placeholder="CODE (e.g. FEST15)"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
            />
            <input
              type="number"
              className="lobby-input"
              style={{ width: "90px" }}
              min={1}
              max={75}
              value={newCoupon.discountPct}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountPct: Number(e.target.value) || 10 })}
              title="Discount %"
            />
            <input
              type="number"
              className="lobby-input"
              style={{ width: "90px" }}
              min={1}
              value={newCoupon.minNights}
              onChange={(e) => setNewCoupon({ ...newCoupon, minNights: Number(e.target.value) || 1 })}
              title="Min nights"
            />
            <button
              type="button"
              className="lobby-btn lobby-btn--primary"
              onClick={() => {
                if (!newCoupon.code.trim()) return;
                setDraftCoupons([
                  ...draftCoupons,
                  {
                    code: newCoupon.code.trim().toUpperCase(),
                    discountPct: newCoupon.discountPct,
                    minNights: newCoupon.minNights,
                    active: true,
                    label: newCoupon.label || `${newCoupon.discountPct}% off (${newCoupon.minNights}+ nights)`,
                  },
                ]);
                setNewCoupon({ code: "", discountPct: 10, minNights: 1, label: "" });
                markDirty();
              }}
            >
              + Add Code
            </button>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {draftCoupons.map((c, idx) => (
            <span
              key={`${c.code}-${idx}`}
              className="lobby-pill lobby-pill--info"
              style={{ gap: 8, padding: "6px 10px" }}
            >
              <strong>{c.code}</strong> · {c.discountPct}% off ({c.minNights}+ nights)
              <button
                type="button"
                onClick={() => {
                  setDraftCoupons(draftCoupons.filter((_, i) => i !== idx));
                  markDirty();
                }}
                style={{ border: 0, background: "transparent", color: "var(--c-danger)", cursor: "pointer", fontWeight: 700 }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Guest Reviews */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Verified Guest Reviews ({draftReviews.length})</h2>
        <div className="lobby-card__sub">Approve, hide, or remove reviews shown on hotel pages</div>
        <div className="d-flex flex-column gap-2">
          {draftReviews.map((rev, idx) => (
            <div
              key={rev.id}
              className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-2"
              style={{ border: "1px solid var(--c-border)", borderRadius: "10px" }}
            >
              <div>
                <strong>{rev.guestName}</strong> · {rev.hotelSlug} · {"★".repeat(rev.rating)}
                <div style={{ fontSize: "0.82rem", color: "var(--c-text-3)" }}>{rev.comment}</div>
              </div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="lobby-btn"
                  onClick={() => {
                    const next = [...draftReviews];
                    next[idx] = { ...rev, approved: !rev.approved };
                    setDraftReviews(next);
                    markDirty();
                  }}
                >
                  {rev.approved ? "Hide" : "Approve"}
                </button>
                <button
                  type="button"
                  className="lobby-btn lobby-btn--danger"
                  onClick={() => {
                    setDraftReviews(draftReviews.filter((_, i) => i !== idx));
                    markDirty();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div
        className="lobby-card d-flex flex-wrap justify-content-between align-items-center gap-3"
        style={{ position: "sticky", bottom: "16px", zIndex: 20, boxShadow: "0 8px 28px rgba(0,0,0,0.12)" }}
      >
        <div style={{ fontSize: "0.86rem" }}>
          {savedNotice ? (
            <span className="lobby-pill lobby-pill--success">Saved &amp; published to website</span>
          ) : isDirty ? (
            <span className="lobby-pill lobby-pill--warning">Unsaved changes</span>
          ) : (
            <span style={{ color: "var(--c-text-3)" }}>All changes are published</span>
          )}
        </div>
        <div className="d-flex gap-2">
          {isDirty && (
            <button type="button" className="lobby-btn" onClick={handleDiscard}>
              Discard
            </button>
          )}
          <button type="button" className="lobby-btn lobby-btn--primary" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
