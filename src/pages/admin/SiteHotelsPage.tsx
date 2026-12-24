import React, { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import type { HotelData } from "../../data/dormstelData";
import { Link } from "../../router";
import { useDormstelStore } from "../../store/dormstelStore";

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function SiteHotelsPage() {
  const { state, updateHotels } = useDormstelStore();
  const [draftHotelsState, setDraftHotels] = useState<HotelData[] | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftHotels = isDirty && draftHotelsState ? draftHotelsState : state.hotels;
  const [showAdd, setShowAdd] = useState(false);
  const [newHotel, setNewHotel] = useState({
    name: "",
    location: "",
    description: "",
    cardImage: "",
    amenitiesText: "Parking, Free WiFi, Breakfast, Air conditioning, Room service",
    mapEmbedUrl: "https://www.google.com/maps?q=Coorg%20Karnataka&output=embed",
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
      location: "",
      description: "",
      cardImage: "/assets/staynest/hero.png",
      amenitiesText: "Parking, Free WiFi, Breakfast, Air conditioning, Room service",
      mapEmbedUrl: "https://www.google.com/maps?q=Vadodara%20Gujarat&output=embed",
    });
    setShowAdd(false);
  };

  const handleSave = () => {
    updateHotels(draftHotels);
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDiscard = () => {
    setDraftHotels(null);
    setIsDirty(false);
    setSavedNotice(false);
  };

  return (
    <AdminLayout title="Website Hotels" current="site-hotels">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Hotels &amp; Stays Pages (/hotels, /stays)
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Manage properties shown on the <strong>Stays</strong> and <strong>Hotels</strong> pages. Click <strong>Save Changes</strong> at the bottom to publish.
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
            <div className="col-12 col-md-6">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Hotel Name *
              </label>
              <input
                type="text"
                className="lobby-input"
                required
                placeholder="e.g. StayNest Hillside"
                value={newHotel.name}
                onChange={(e) => setNewHotel({ ...newHotel, name: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-6">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Location *
              </label>
              <input
                type="text"
                className="lobby-input"
                required
                placeholder="e.g. Coorg, Karnataka, India"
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

      <div className="d-flex flex-column gap-4">
        {draftHotels.map((hotel) => (
          <div key={hotel.slug} className="lobby-card">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h2 className="lobby-card__title" style={{ margin: 0 }}>
                  {hotel.name}
                </h2>
                <div style={{ fontSize: "0.76rem", color: "var(--c-text-3)" }}>
                  URL: /hotels/{hotel.slug}
                </div>
              </div>
              <div className="d-flex gap-2 align-items-center">
                <Link to={`/hotels/${hotel.slug}`} className="lobby-btn">
                  Preview ↗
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

            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Hotel Name
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={hotel.name}
                  onChange={(e) => updateDraft(hotel.slug, { name: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Full Location
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={hotel.location}
                  onChange={(e) => {
                    const loc = e.target.value;
                    updateDraft(hotel.slug, {
                      location: loc,
                      shortLocation: loc.length > 32 ? `${loc.slice(0, 29)}...` : loc,
                    });
                  }}
                />
              </div>
              <div className="col-12 col-md-4">
                <ImageUploadField
                  label="Hotel Cover Image"
                  value={hotel.cardImage}
                  onChange={(img) => updateDraft(hotel.slug, { cardImage: img })}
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
                  value={hotel.amenities.join(", ")}
                  onChange={(e) =>
                    updateDraft(hotel.slug, {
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
                  rows={3}
                  value={hotel.description}
                  onChange={(e) => updateDraft(hotel.slug, { description: e.target.value })}
                />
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
