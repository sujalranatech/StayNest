import React, { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import type { HotelData } from "../../data/dormstelData";
import { CITIES as INITIAL_CITIES, inferCityFromLocation } from "../../data/dormstelData";
import { Link } from "../../router";
import { useDormstelStore } from "../../store/dormstelStore";

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function SiteHotelsPage({ editSlug }: { editSlug?: string } = {}) {
  const { state, publishChanges, updateHotels } = useDormstelStore();
  const [draftHotelsState, setDraftHotels] = useState<HotelData[] | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftHotels = isDirty && draftHotelsState ? draftHotelsState : state.hotels;
  const cityOptions = (state.cities && state.cities.length > 0 ? state.cities : INITIAL_CITIES).map((c) => c.name);
  const [showAdd, setShowAdd] = useState(false);
  const [newHotel, setNewHotel] = useState({
    name: "",
    city: cityOptions[0] || "Vadodara",
    location: "",
    description: "",
    cardImage: "",
    amenitiesText: "Parking, Free WiFi, Breakfast, Air conditioning, Room service",
    mapEmbedUrl: "https://www.google.com/maps?q=Vadodara%20Gujarat&output=embed",
  });

  const updateDraft = (slug: string, partial: Partial<HotelData>) => {
    setDraftHotels(
      draftHotels.map((h) => (h.slug === slug ? { ...h, ...partial } : h))
    );
    setIsDirty(true);
    setSavedNotice(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const baseSlug = slugify(newHotel.name) || `hotel-${Date.now()}`;
    const slug = draftHotels.some((h) => h.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;
    const created: HotelData = {
      slug,
      name: newHotel.name.trim(),
      city: newHotel.city || inferCityFromLocation(newHotel.location),
      location: newHotel.location.trim(),
      shortLocation:
        newHotel.location.length > 32
          ? `${newHotel.location.slice(0, 29)}...`
          : newHotel.location,
      description: newHotel.description.trim(),
      cardImage: newHotel.cardImage.trim() || "/assets/staynest/hero.png",
      gallery: [
        newHotel.cardImage.trim() || "/assets/staynest/hero.png",
        "/assets/staynest/suite-forest.jpg",
        "/assets/staynest/suite-sand.jpg",
        "/assets/staynest/auth-hero.png",
      ],
      amenities: newHotel.amenitiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      mapEmbedUrl: newHotel.mapEmbedUrl.trim(),
    };
    setDraftHotels([...draftHotels, created]);
    setIsDirty(true);
    setSavedNotice(false);
    setNewHotel({
      name: "",
      city: cityOptions[0] || "Vadodara",
      location: "",
      description: "",
      cardImage: "/assets/staynest/hero.png",
      amenitiesText: "Parking, Free WiFi, Breakfast, Air conditioning, Room service",
      mapEmbedUrl: "https://www.google.com/maps?q=Vadodara%20Gujarat&output=embed",
    });
    setShowAdd(false);
  };

  const handleSave = async () => {
    if (!await publishChanges({ hotels: draftHotels })) return;
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDiscard = () => {
    setDraftHotels(null);
    setIsDirty(false);
    setSavedNotice(false);
  };

  const editingHotel = editSlug ? draftHotels.find((h) => h.slug === editSlug) : undefined;

  if (editSlug) {
    return (
      <AdminLayout title={editingHotel ? `Edit ${editingHotel.name}` : "Edit Hotel"} current="site-hotels">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <Link to="/admin/site-hotels" className="lobby-btn mb-2" style={{ display: "inline-flex" }}>
              ← Back to Hotels
            </Link>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
              {editingHotel ? `Edit ${editingHotel.name}` : "Hotel not found"}
            </h1>
          </div>
          {editingHotel && (
            <div className="d-flex gap-2">
              <Link to={`/hotels/${editingHotel.slug}`} className="lobby-btn">
                Preview ↗
              </Link>
              {draftHotels.length > 1 && (
                <button
                  type="button"
                  className="lobby-btn"
                  style={{ color: "var(--c-danger)" }}
                  onClick={() => {
                    const next = draftHotels.filter((h) => h.slug !== editingHotel.slug);
                    setDraftHotels(next);
                    updateHotels(next);
                    setIsDirty(false);
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        {editingHotel ? (
          <div className="lobby-card">
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Hotel Name
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={editingHotel.name}
                  onChange={(e) => updateDraft(editingHotel.slug, { name: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  City
                </label>
                <select
                  className="lobby-input"
                  value={editingHotel.city || inferCityFromLocation(editingHotel.location)}
                  onChange={(e) => updateDraft(editingHotel.slug, { city: e.target.value })}
                >
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Full Location
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={editingHotel.location}
                  onChange={(e) => {
                    const loc = e.target.value;
                    updateDraft(editingHotel.slug, {
                      location: loc,
                      shortLocation: loc.length > 32 ? `${loc.slice(0, 29)}...` : loc,
                    });
                  }}
                />
              </div>
              <div className="col-12 col-md-4">
                <ImageUploadField
                  label="Hotel Cover Image"
                  value={editingHotel.cardImage}
                  onChange={(img) => updateDraft(editingHotel.slug, { cardImage: img })}
                  previewHeight={76}
                />
              </div>
              <div className="col-12">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={editingHotel.amenities.join(", ")}
                  onChange={(e) =>
                    updateDraft(editingHotel.slug, {
                      amenities: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="col-12">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Description
                </label>
                <textarea
                  className="lobby-input"
                  rows={4}
                  value={editingHotel.description}
                  onChange={(e) => updateDraft(editingHotel.slug, { description: e.target.value })}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="lobby-card">This hotel could not be found.</div>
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
    <AdminLayout title="Website Hotels" current="site-hotels">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Hotels
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Select a hotel below to view its details and edit, or add a new property. Click <strong>Save Changes</strong> to publish.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/hotels" className="lobby-btn">
            View Hotels Page ↗
          </Link>
          <button
            type="button"
            className="lobby-btn lobby-btn--primary"
            onClick={() => setShowAdd((s) => !s)}
          >
            {showAdd ? "Close Form" : "+ Add Hotel"}
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="lobby-card">
          <h2 className="lobby-card__title">Add New Hotel</h2>
          <div className="lobby-card__sub">Added to draft — click Save Changes at the bottom to publish</div>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Hotel Name *
              </label>
              <input
                type="text"
                className="lobby-input"
                required
                placeholder="e.g. Nivasa Hillside"
                value={newHotel.name}
                onChange={(e) => setNewHotel({ ...newHotel, name: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                City *
              </label>
              <select
                className="lobby-input"
                value={newHotel.city}
                onChange={(e) => setNewHotel({ ...newHotel, city: e.target.value })}
              >
                {cityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Location *
              </label>
              <input
                type="text"
                className="lobby-input"
                required
                placeholder="e.g. Vadodara, Gujarat, India"
                value={newHotel.location}
                onChange={(e) => setNewHotel({ ...newHotel, location: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-6">
              <ImageUploadField
                label="Cover Image"
                value={newHotel.cardImage}
                onChange={(img) => setNewHotel({ ...newHotel, cardImage: img })}
                previewHeight={84}
              />
            </div>
            <div className="col-12 col-md-6">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Amenities (comma-separated)
              </label>
              <input
                type="text"
                className="lobby-input"
                value={newHotel.amenitiesText}
                onChange={(e) => setNewHotel({ ...newHotel, amenitiesText: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Description *
              </label>
              <textarea
                className="lobby-input"
                rows={3}
                required
                value={newHotel.description}
                onChange={(e) => setNewHotel({ ...newHotel, description: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2">
              <button type="button" className="lobby-btn" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button type="submit" className="lobby-btn lobby-btn--primary">
                Add to Draft
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="d-flex flex-column gap-3">
        {draftHotels.map((hotel) => (
          <div key={hotel.slug} className="lobby-card">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                <img
                  src={hotel.cardImage}
                  alt={hotel.name}
                  style={{
                    width: 68,
                    height: 52,
                    objectFit: "cover",
                    borderRadius: "10px",
                    border: "1px solid var(--c-border)",
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <h2 className="lobby-card__title" style={{ margin: 0 }}>
                    {hotel.name}
                  </h2>
                  <div style={{ fontSize: "0.8rem", color: "var(--c-text-3)" }}>
                    {hotel.location} &bull; {hotel.amenities.length} amenities
                  </div>
                </div>
              </div>
              <div className="d-flex gap-2 align-items-center">
                <Link to={`/hotels/${hotel.slug}`} className="lobby-btn">
                  Preview ↗
                </Link>
                <Link to={`/admin/site-hotels/${hotel.slug}`} className="lobby-btn lobby-btn--primary">
                  Edit
                </Link>
                {draftHotels.length > 1 && (
                  <button
                    type="button"
                    className="lobby-btn"
                    style={{ color: "var(--c-danger)" }}
                    onClick={() => {
                      setDraftHotels(draftHotels.filter((h) => h.slug !== hotel.slug));
                      setIsDirty(true);
                      setSavedNotice(false);
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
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
