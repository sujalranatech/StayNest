import React, { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import type { RoomData } from "../../data/dormstelData";
import { Link } from "../../router";
import { useDormstelStore } from "../../store/dormstelStore";

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function SiteRoomsPage() {
  const { state, updateRooms } = useDormstelStore();
  const [draftRoomsState, setDraftRooms] = useState<RoomData[] | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftRooms = isDirty && draftRoomsState ? draftRoomsState : state.rooms;
  const [showAdd, setShowAdd] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: "",
    hotelName: state.hotels[0]?.name || "StayNest Sanctuary",
    beds: "1 King Bed",
    baths: 1,
    price: 4200,
    cardImage: "/assets/staynest/suite-sand.jpg",
    shortDescription: "",
    description: "",
    amenitiesText: "Free Wifi, Air Conditioning, Television, 24 Hour Service, Expert Clean",
  });

  const updateDraft = (slug: string, partial: Partial<RoomData>) => {
    setDraftRooms(
      draftRooms.map((r) => {
        if (r.slug !== slug) return r;
        const merged = { ...r, ...partial };
        if (partial.price !== undefined) {
          const p = Math.max(100, Math.round(partial.price));
          merged.price = p;
          merged.priceFormatted = `₹ ${p} /night`;
          merged.priceDisplay = `₹${p.toLocaleString("en-IN")} / night`;
        }
        return merged;
      })
    );
    setIsDirty(true);
    setSavedNotice(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const baseSlug = slugify(newRoom.name) || `room-${Date.now()}`;
    const slug = draftRooms.some((r) => r.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;
    const p = Math.max(100, Math.round(newRoom.price));
    const created: RoomData = {
      slug,
      name: newRoom.name.trim(),
      hotelName: newRoom.hotelName.trim(),
      location: `${newRoom.hotelName.trim()}, Vadodara, Gujarat, India`,
      beds: newRoom.beds.trim(),
      baths: newRoom.baths,
      bathsLabel: `${newRoom.baths} ${newRoom.baths === 1 ? "Bath" : "Baths"}`,
      price: p,
      priceFormatted: `₹ ${p} /night`,
      priceDisplay: `₹${p.toLocaleString("en-IN")} / night`,
      shortDescription: newRoom.shortDescription.trim() || newRoom.description.trim(),
      description: newRoom.description.trim() || newRoom.shortDescription.trim(),
      cardImage: newRoom.cardImage.trim() || "/assets/staynest/suite-sand.jpg",
      gallery: [
        newRoom.cardImage.trim() || "/assets/staynest/suite-sand.jpg",
        "/assets/staynest/suite-forest.jpg",
        "/assets/staynest/auth-hero.png",
        "/assets/staynest/forgot-hero.png",
      ],
      amenities: newRoom.amenitiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      filterAmenities: ["wifi", "ac", "tv"],
      filterServices: ["parking", "taxi", "guide", "elevator", "reception"],
      mapEmbedUrl: "https://www.google.com/maps?q=22.2976631,73.1721199&z=14&output=embed",
    };
    setDraftRooms([...draftRooms, created]);
    setIsDirty(true);
    setSavedNotice(false);
    setNewRoom({
      name: "",
      hotelName: state.hotels[0]?.name || "Dormstel Vadodara",
      beds: "2 Beds",
      baths: 1,
      price: 1899,
      cardImage: "/assets/images/rooms/deluxe-room.webp",
      shortDescription: "",
      description: "",
      amenitiesText: "Free Wifi, Air Conditioning, Television, 24 Hour Service, Expert Clean",
    });
    setShowAdd(false);
  };

  const handleSave = () => {
    updateRooms(draftRooms);
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDiscard = () => {
    setDraftRooms(null);
    setIsDirty(false);
    setSavedNotice(false);
  };

  return (
    <AdminLayout title="Website Rooms & Prices" current="site-rooms">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Rooms &amp; Pricing (CMS)
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Edit rooms &amp; prices below and click <strong>Save Changes</strong> at the bottom to
            publish to the website.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/rooms" className="lobby-btn">
            View Rooms Page ↗
          </Link>
          <button
            type="button"
            className="lobby-btn lobby-btn--primary"
            onClick={() => setShowAdd((s) => !s)}
          >
            {showAdd ? "Close Form" : "+ Add Room"}
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="lobby-card">
          <h2 className="lobby-card__title">Add New Room Type</h2>
          <div className="lobby-card__sub">Added to draft — click Save Changes at the bottom to publish</div>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Room Name *
              </label>
              <input
                type="text"
                className="lobby-input"
                required
                placeholder="e.g. Executive Suite"
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Hotel Name *
              </label>
              <select
                className="lobby-select"
                value={newRoom.hotelName}
                onChange={(e) => setNewRoom({ ...newRoom, hotelName: e.target.value })}
              >
                {state.hotels.map((h) => (
                  <option key={h.slug} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Price per Night (₹) *
              </label>
              <input
                type="number"
                className="lobby-input"
                required
                min={100}
                value={newRoom.price}
                onChange={(e) => setNewRoom({ ...newRoom, price: Number(e.target.value) })}
              />
            </div>
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Beds Label
              </label>
              <input
                type="text"
                className="lobby-input"
                value={newRoom.beds}
                onChange={(e) => setNewRoom({ ...newRoom, beds: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-4">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Baths
              </label>
              <input
                type="number"
                className="lobby-input"
                min={1}
                value={newRoom.baths}
                onChange={(e) => setNewRoom({ ...newRoom, baths: Number(e.target.value) || 1 })}
              />
            </div>
            <div className="col-12 col-md-4">
              <ImageUploadField
                label="Room Image"
                value={newRoom.cardImage}
                onChange={(img) => setNewRoom({ ...newRoom, cardImage: img })}
                previewHeight={76}
              />
            </div>
            <div className="col-12">
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Amenities (comma-separated)
              </label>
              <input
                type="text"
                className="lobby-input"
                value={newRoom.amenitiesText}
                onChange={(e) => setNewRoom({ ...newRoom, amenitiesText: e.target.value })}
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
                value={newRoom.description}
                onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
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
        {draftRooms.map((room) => (
          <div key={room.slug} className="lobby-card">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h2 className="lobby-card__title" style={{ margin: 0 }}>
                  {room.name}
                </h2>
                <div style={{ fontSize: "0.76rem", color: "var(--c-text-3)" }}>
                  URL: /rooms/{room.slug} &bull; {room.priceDisplay}
                </div>
              </div>
              <div className="d-flex gap-2 align-items-center">
                <Link to={`/rooms/${room.slug}`} className="lobby-btn">
                  Preview ↗
                </Link>
                {draftRooms.length > 1 && (
                  <button
                    type="button"
                    className="lobby-btn"
                    style={{ color: "var(--c-danger)" }}
                    onClick={() => {
                      setDraftRooms(draftRooms.filter((r) => r.slug !== room.slug));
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
                  Room Name
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={room.name}
                  onChange={(e) => updateDraft(room.slug, { name: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-2">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Price (₹/night)
                </label>
                <input
                  type="number"
                  className="lobby-input"
                  min={100}
                  step={50}
                  value={room.price}
                  onChange={(e) =>
                    updateDraft(room.slug, { price: Number(e.target.value) || 100 })
                  }
                />
              </div>
              <div className="col-12 col-md-3">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Beds
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={room.beds}
                  onChange={(e) => updateDraft(room.slug, { beds: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-3">
                <ImageUploadField
                  label="Room Image"
                  value={room.cardImage}
                  onChange={(img) => updateDraft(room.slug, { cardImage: img })}
                  previewHeight={72}
                />
              </div>
              <div className="col-12">
                <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  value={room.amenities.join(", ")}
                  onChange={(e) =>
                    updateDraft(room.slug, {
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
                  Short Card Description
                </label>
                <textarea
                  className="lobby-input"
                  rows={2}
                  value={room.shortDescription}
                  onChange={(e) => updateDraft(room.slug, { shortDescription: e.target.value })}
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
