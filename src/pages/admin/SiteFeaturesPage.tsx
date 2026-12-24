import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import type { AttractionData, FacilityData } from "../../data/dormstelData";
import { Link } from "../../router";
import { type LuxuryItem, useDormstelStore } from "../../store/dormstelStore";

export function SiteFeaturesPage() {
  const { state, updateFacilities, updateAttractions, updateLuxuries } = useDormstelStore();
  const [draftFacilitiesState, setDraftFacilities] = useState<FacilityData[] | null>(null);
  const [draftAttractionsState, setDraftAttractions] = useState<AttractionData[] | null>(null);
  const [draftLuxuriesState, setDraftLuxuries] = useState<LuxuryItem[] | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftFacilities = isDirty && draftFacilitiesState ? draftFacilitiesState : state.facilities;
  const draftAttractions = isDirty && draftAttractionsState ? draftAttractionsState : state.attractions;
  const draftLuxuries = isDirty && draftLuxuriesState ? draftLuxuriesState : state.luxuries;

  const [newFacility, setNewFacility] = useState("");
  const [newAttraction, setNewAttraction] = useState({
    name: "",
    image: "",
  });
  const [newLuxury, setNewLuxury] = useState("");

  const markDirty = () => {
    setIsDirty(true);
    setSavedNotice(false);
  };

  const handleSave = () => {
    updateFacilities(draftFacilities);
    updateAttractions(draftAttractions);
    updateLuxuries(draftLuxuries);
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDiscard = () => {
    setDraftFacilities(null);
    setDraftAttractions(null);
    setDraftLuxuries(null);
    setIsDirty(false);
    setSavedNotice(false);
  };

  return (
    <AdminLayout title="Facilities & Attractions" current="site-features">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Destinations &amp; Amenities Pages
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Controls the <strong>Destinations Page (/destinations)</strong> and Home page facilities &amp; luxuries. Click <strong>Save Changes</strong> to publish.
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

      {/* Attractions */}
      <div className="lobby-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="lobby-card__title">Nearby Attractions ({draftAttractions.length})</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Shown in the Nearby Attractions carousel and /attractions page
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
                style={{ width: "170px" }}
                placeholder="Attraction name…"
                value={newAttraction.name}
                onChange={(e) => setNewAttraction({ ...newAttraction, name: e.target.value })}
              />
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
                    image: newAttraction.image.trim() || "/assets/staynest/ask-staynest-bg.png",
                  },
                ]);
                setNewAttraction({
                  name: "",
                  image: "",
                });
                markDirty();
              }}
            >
              + Add
            </button>
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "12px",
          }}
        >
          {draftAttractions.map((att, idx) => (
            <div
              key={`att-${idx}`}
              style={{
                border: "1px solid var(--c-border)",
                borderRadius: "12px",
                padding: "12px",
                background: "var(--c-surface)",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div className="d-flex justify-content-between align-items-center gap-2">
                <input
                  type="text"
                  className="lobby-input"
                  value={att.name}
                  onChange={(e) => {
                    const next = [...draftAttractions];
                    next[idx] = { ...att, name: e.target.value };
                    setDraftAttractions(next);
                    markDirty();
                  }}
                  aria-label={`Attraction name ${idx + 1}`}
                />
                <button
                  type="button"
                  className="lobby-btn lobby-btn--danger"
                  style={{ padding: "5px 10px", fontSize: "0.75rem", flexShrink: 0 }}
                  onClick={() => {
                    setDraftAttractions(draftAttractions.filter((_, i) => i !== idx));
                    markDirty();
                  }}
                  aria-label={`Remove ${att.name}`}
                >
                  Remove
                </button>
              </div>
              <ImageUploadField
                label="Attraction Image"
                value={att.image}
                onChange={(img) => {
                  const next = [...draftAttractions];
                  next[idx] = { ...att, image: img };
                  setDraftAttractions(next);
                  markDirty();
                }}
                previewHeight={84}
              />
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
