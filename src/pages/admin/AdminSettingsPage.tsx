import { useState } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { useDormstelStore } from "../../store/dormstelStore";

export function AdminSettingsPage() {
  const { state, updateSettings, resetDemoData } = useDormstelStore();
  const [savedMsg, setSavedMsg] = useState(false);

  const s = state.settings;

  const notifySaved = () => {
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <AdminLayout title="Settings" current="settings">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--c-text-1)", margin: 0 }}>
            Settings
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
            Manage your profile, property details, notifications and workspace data.
          </p>
        </div>
        <div className="d-flex gap-2 align-items-center">
          {savedMsg && <span className="lobby-pill lobby-pill--success">Saved</span>}
          <button
            type="button"
            className="lobby-btn"
            onClick={() => {
              resetDemoData();
              notifySaved();
            }}
          >
            Reset Demo Data
          </button>
        </div>
      </div>

      <div className="lobby-grid lobby-grid--1-1">
        <div className="lobby-card">
          <h2 className="lobby-card__title">Your profile</h2>
          <div className="lobby-card__sub">How you appear to your team and in guest messages</div>
          <div className="d-flex flex-column gap-3">
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Full name
              </label>
              <input
                type="text"
                className="lobby-input"
                value={s.profileName}
                onChange={(e) => {
                  updateSettings({ profileName: e.target.value });
                  notifySaved();
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Email
              </label>
              <input
                type="email"
                className="lobby-input"
                value={s.profileEmail}
                onChange={(e) => {
                  updateSettings({ profileEmail: e.target.value });
                  notifySaved();
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Job title
              </label>
              <input
                type="text"
                className="lobby-input"
                value={s.profileRole}
                onChange={(e) => {
                  updateSettings({ profileRole: e.target.value });
                  notifySaved();
                }}
              />
            </div>
          </div>
        </div>

        <div className="lobby-card">
          <h2 className="lobby-card__title">Property</h2>
          <div className="lobby-card__sub">Details used on invoices &amp; confirmations</div>
          <div className="d-flex flex-column gap-3">
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                Property name
              </label>
              <input
                type="text"
                className="lobby-input"
                value={s.propertyName}
                onChange={(e) => {
                  updateSettings({ propertyName: e.target.value });
                  notifySaved();
                }}
              />
            </div>
            <div className="d-flex gap-3">
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Check-in time
                </label>
                <select
                  className="lobby-select"
                  value={s.checkInTime}
                  onChange={(e) => {
                    updateSettings({ checkInTime: e.target.value });
                    notifySaved();
                  }}
                >
                  <option value="12">12:00</option>
                  <option value="14">14:00</option>
                  <option value="15">15:00</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
                  Check-out time
                </label>
                <select
                  className="lobby-select"
                  value={s.checkOutTime}
                  onChange={(e) => {
                    updateSettings({ checkOutTime: e.target.value });
                    notifySaved();
                  }}
                >
                  <option value="10">10:00</option>
                  <option value="11">11:00</option>
                  <option value="12">12:00</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lobby-card">
        <h2 className="lobby-card__title">Notifications</h2>
        <div className="lobby-card__sub">Choose what reaches your inbox and phone</div>
        <div className="d-flex flex-column gap-3">
          {[
            {
              key: "notifyBookings" as const,
              label: "New bookings & cancellations",
              desc: "Instant alert for every website or OTA booking.",
            },
            {
              key: "notifyHousekeeping" as const,
              label: "Housekeeping alerts",
              desc: "Notification when a room is marked dirty or out of order.",
            },
            {
              key: "notifyReviews" as const,
              label: "New guest reviews",
              desc: "Daily digest at 9:00 AM.",
            },
            {
              key: "notifyReports" as const,
              label: "Weekly performance report",
              desc: "Occupancy, ADR and RevPAR summary every Monday.",
            },
          ].map((item) => (
            <label
              key={item.key}
              className="d-flex justify-content-between align-items-center"
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                background: "var(--c-surface)",
                cursor: "pointer",
              }}
            >
              <div>
                <div style={{ fontWeight: 600, color: "var(--c-text-1)", fontSize: "0.86rem" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--c-text-3)" }}>{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={s[item.key]}
                onChange={(e) => {
                  updateSettings({ [item.key]: e.target.checked });
                  notifySaved();
                }}
                style={{ width: 18, height: 18, accentColor: "var(--app-accent)" }}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Razorpay Test Credentials */}
      <div className="lobby-card">
        <h2 className="lobby-card__title">Razorpay Payment Gateway (Test Mode)</h2>
        <div className="lobby-card__sub">
          By default, StayNest uses the built-in Razorpay Test Sandbox (Card, UPI, NetBanking &amp;
          Wallets — no mobile number needed). Enable external Razorpay Checkout below if you have
          your own <code>rzp_test_...</code> key.
        </div>
        <div className="mb-3">
          <label className="d-flex align-items-center gap-2" style={{ fontSize: "0.85rem", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={Boolean(s.useExternalRazorpay)}
              onChange={(e) => {
                updateSettings({ useExternalRazorpay: e.target.checked });
                notifySaved();
              }}
              style={{ width: 17, height: 17, accentColor: "var(--app-accent)" }}
            />
            <span>Use external Razorpay Checkout popup instead of built-in Test Sandbox</span>
          </label>
        </div>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Razorpay Test Key ID
            </label>
            <input
              type="text"
              className="lobby-input"
              placeholder="rzp_test_..."
              value={s.razorpayKeyId || ""}
              onChange={(e) => {
                updateSettings({ razorpayKeyId: e.target.value });
                notifySaved();
              }}
            />
          </div>
          <div className="col-12 col-md-6">
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: 4 }}>
              Razorpay Test Key Secret
            </label>
            <input
              type="password"
              className="lobby-input"
              placeholder="Test key secret"
              value={s.razorpayKeySecret || ""}
              onChange={(e) => {
                updateSettings({ razorpayKeySecret: e.target.value });
                notifySaved();
              }}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
