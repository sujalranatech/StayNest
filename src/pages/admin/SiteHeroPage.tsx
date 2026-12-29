import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import type { HeroSlide } from "../../data/dormstelData";
import { Link } from "../../router";
import { type SiteContent, type StatItem, useDormstelStore } from "../../store/dormstelStore";

export function SiteHeroPage({ editSlideId }: { editSlideId?: number } = {}) {
  const { state, publishChanges, updateHeroSlides } = useDormstelStore();
  const [draftContentState, setDraftContent] = useState<SiteContent | null>(null);
  const [draftSlidesState, setDraftSlides] = useState<HeroSlide[] | null>(null);
  const [draftStatsState, setDraftStats] = useState<StatItem[] | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftContent = isDirty && draftContentState ? draftContentState : state.siteContent;
  const draftSlides = isDirty && draftSlidesState ? draftSlidesState : state.heroSlides;
  const draftStats = isDirty && draftStatsState ? draftStatsState : state.stats;

  const markDirty = () => {
    setIsDirty(true);
    setSavedNotice(false);
  };

  const handleSave = async () => {
    if (!await publishChanges({ siteContent: draftContent, heroSlides: draftSlides, stats: draftStats })) return;
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDiscard = () => {
    setDraftContent(null);
    setDraftSlides(null);
    setDraftStats(null);
    setIsDirty(false);
    setSavedNotice(false);
  };

  const editingSlide =
    editSlideId !== undefined ? draftSlides.find((s) => s.id === editSlideId) : undefined;

  if (editSlideId !== undefined) {
    return (
      <AdminLayout title={editingSlide ? `Edit Slide: ${editingSlide.title}` : "Edit Slide"} current="site-hero">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <Link to="/admin/site-hero" className="lobby-btn mb-2" style={{ display: "inline-flex" }}>
              ← Back to Home, About &amp; Contact
            </Link>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
              {editingSlide ? `Edit Slide: ${editingSlide.title || "Untitled"}` : "Slide not found"}
            </h1>
          </div>
          {editingSlide && draftSlides.length > 1 && (
            <button
              type="button"
              className="lobby-btn"
              style={{ color: "var(--c-danger)" }}
              onClick={() => {
                const next = draftSlides.filter((s) => s.id !== editingSlide.id);
                setDraftSlides(next);
                updateHeroSlides(next);
                setIsDirty(false);
              }}
            >
              Remove Slide
            </button>
          )}
        </div>

        {editingSlide ? (
          <div className="lobby-card">
            <div className="row g-3 align-items-center">
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Subtitle
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  placeholder="Subtitle"
                  value={editingSlide.subtitle}
                  onChange={(e) => {
                    setDraftSlides(
                      draftSlides.map((s) =>
                        s.id === editingSlide.id ? { ...s, subtitle: e.target.value } : s
                      )
                    );
                    markDirty();
                  }}
                />
              </div>
              <div className="col-12 col-md-4">
                <label style={{ fontSize: "0.74rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Headline
                </label>
                <input
                  type="text"
                  className="lobby-input"
                  placeholder="Headline"
                  value={editingSlide.title}
                  onChange={(e) => {
                    setDraftSlides(
                      draftSlides.map((s) =>
                        s.id === editingSlide.id ? { ...s, title: e.target.value } : s
                      )
                    );
                    markDirty();
                  }}
                />
              </div>
              <div className="col-12 col-md-4">
                <ImageUploadField
                  label="Banner Image"
                  value={editingSlide.image}
                  onChange={(img) => {
                    setDraftSlides(
                      draftSlides.map((s) =>
                        s.id === editingSlide.id ? { ...s, image: img } : s
                      )
                    );
                    markDirty();
                  }}
                  previewHeight={84}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="lobby-card">This hero slide could not be found.</div>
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
    <AdminLayout title="Hero, About & Contact" current="site-hero">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Home, About &amp; Contact Pages
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Controls the <strong>Home Page</strong> hero &amp; stats, <strong>About Page</strong> story, and sitewide <strong>Header &amp; Footer</strong>. Click <strong>Save Changes</strong> to publish.
          </p>
        </div>
        <Link to="/" className="lobby-btn">
          Preview Home ↗
        </Link>
      </div>

      {/* Contact & Footer */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Header Contact &amp; Footer</h2>
        <div className="row g-3 mt-1">
          <div className="col-12 col-md-6">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Topbar Phone Numbers
            </label>
            <input
              type="text"
              className="lobby-input"
              value={draftContent.phone}
              onChange={(e) => {
                setDraftContent({ ...draftContent, phone: e.target.value });
                markDirty();
              }}
            />
          </div>
          <div className="col-12 col-md-6">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Topbar Email
            </label>
            <input
              type="email"
              className="lobby-input"
              value={draftContent.email}
              onChange={(e) => {
                setDraftContent({ ...draftContent, email: e.target.value });
                markDirty();
              }}
            />
          </div>
          <div className="col-12">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Footer Brand Address
            </label>
            <textarea
              className="lobby-input"
              rows={2}
              value={draftContent.footerAddress}
              onChange={(e) => {
                setDraftContent({ ...draftContent, footerAddress: e.target.value });
                markDirty();
              }}
            />
          </div>
        </div>
      </div>

      {/* Hero Slides */}
      <div className="lobby-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className="lobby-card__title">Hero Banner Slides</h2>
            <div className="lobby-card__sub" style={{ marginBottom: 0 }}>
              Edit headlines, subtitles &amp; upload banner images
            </div>
          </div>
          <button
            type="button"
            className="lobby-btn lobby-btn--primary"
            onClick={() => {
              setDraftSlides([
                ...draftSlides,
                {
                  id: Date.now(),
                  image: "/assets/images/banners/banner-1.webp",
                  alt: "Explore Nivasa",
                  subtitle: "Explore Nivasa",
                  title: "New Hero Slide Headline",
                  ctaLabel: "BOOK NOW",
                  ctaTo: "/rooms",
                },
              ]);
              markDirty();
            }}
          >
            + Add Slide
          </button>
        </div>

        <div className="d-flex flex-column gap-3">
          {draftSlides.map((slide, idx) => (
            <div
              key={slide.id}
              style={{
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid var(--c-border)",
                background: "var(--c-surface)",
              }}
            >
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    style={{
                      width: 64,
                      height: 44,
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "1px solid var(--c-border)",
                    }}
                  />
                  <div>
                    <strong style={{ color: "var(--c-text-1)", fontSize: "0.9rem" }}>
                      Slide #{idx + 1}: {slide.title || "Untitled"}
                    </strong>
                    <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
                      {slide.subtitle}
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link
                    to={`/admin/site-hero/slide/${slide.id}`}
                    className="lobby-btn lobby-btn--primary"
                    style={{ padding: "4px 10px", fontSize: "0.76rem" }}
                  >
                    Edit
                  </Link>
                  {draftSlides.length > 1 && (
                    <button
                      type="button"
                      className="lobby-btn"
                      style={{ padding: "4px 10px", fontSize: "0.76rem", color: "var(--c-danger)" }}
                      onClick={() => {
                        setDraftSlides(draftSlides.filter((s) => s.id !== slide.id));
                        markDirty();
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Stats Strip</h2>
        <div className="row g-3 mt-1">
          {draftStats.map((st, idx) => (
            <div key={idx} className="col-12 col-md-4">
              <div style={{ padding: "12px", borderRadius: "10px", background: "var(--c-surface)" }}>
                <label style={{ fontSize: "0.74rem", fontWeight: 600 }}>Number</label>
                <input
                  type="text"
                  className="lobby-input mb-2"
                  value={st.number}
                  onChange={(e) => {
                    setDraftStats(
                      draftStats.map((item, i) =>
                        i === idx ? { ...item, number: e.target.value } : item
                      )
                    );
                    markDirty();
                  }}
                />
                <label style={{ fontSize: "0.74rem", fontWeight: 600 }}>Label</label>
                <input
                  type="text"
                  className="lobby-input"
                  value={st.desc}
                  onChange={(e) => {
                    setDraftStats(
                      draftStats.map((item, i) =>
                        i === idx ? { ...item, desc: e.target.value } : item
                      )
                    );
                    markDirty();
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* About Section */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">About Us Section</h2>
        <div className="row g-3 mt-1">
          <div className="col-12 col-md-4">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Heading
            </label>
            <input
              type="text"
              className="lobby-input"
              value={draftContent.aboutTitle}
              onChange={(e) => {
                setDraftContent({ ...draftContent, aboutTitle: e.target.value });
                markDirty();
              }}
            />
          </div>
          <div className="col-12 col-md-4">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Since Badge
            </label>
            <input
              type="text"
              className="lobby-input"
              value={draftContent.aboutSince}
              onChange={(e) => {
                setDraftContent({ ...draftContent, aboutSince: e.target.value });
                markDirty();
              }}
            />
          </div>
          <div className="col-12 col-md-4">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Experience Badge
            </label>
            <input
              type="text"
              className="lobby-input"
              value={draftContent.aboutExperience}
              onChange={(e) => {
                setDraftContent({ ...draftContent, aboutExperience: e.target.value });
                markDirty();
              }}
            />
          </div>
          <div className="col-12">
            <label style={{ fontSize: "0.76rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              About Description
            </label>
            <textarea
              className="lobby-input"
              rows={4}
              value={draftContent.aboutDescription}
              onChange={(e) => {
                setDraftContent({ ...draftContent, aboutDescription: e.target.value });
                markDirty();
              }}
            />
          </div>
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
