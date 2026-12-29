import { AdminLayout } from "../../components/admin/AdminLayout";
import { useDormstelStore } from "../../store/dormstelStore";
import { useState } from 'react';
import { stayNestApi } from '../../lib/api';

export function AdminSettingsPage() {
  const { state, updateSettings, integrations, adminUser, refreshData } = useDormstelStore();
  const s = state.settings;
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  if (adminUser?.requiresPasswordChange) return <AdminLayout title="Secure your workspace" current="settings">
    <form className="lobby-card" style={{ maxWidth: 560 }} onSubmit={async event => { event.preventDefault(); setChangingPassword(true); setPasswordError(''); try { await stayNestApi.changeAdminPassword(currentPassword, newPassword); setCurrentPassword(''); setNewPassword(''); await refreshData(); } catch (error) { setPasswordError(error instanceof Error ? error.message : 'Password update failed.'); } finally { setChangingPassword(false); } }}>
      <h1 className="lobby-card__title">Set a secure admin password</h1><p>Before making changes, replace the previous workspace password with a new password of at least 12 characters. Other admin sessions will be signed out.</p>
      {passwordError && <p role="alert">{passwordError}</p>}
      <label htmlFor="admin-current-password">Current password</label><input id="admin-current-password" className="lobby-input mb-3" type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required maxLength={128} />
      <label htmlFor="admin-new-password">New password</label><input id="admin-new-password" className="lobby-input mb-3" type="password" autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} required minLength={12} maxLength={128} />
      <button type="submit" className="lobby-btn lobby-btn--primary" disabled={changingPassword}>{changingPassword ? 'Updating…' : 'Update admin password'}</button>
    </form>
  </AdminLayout>;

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
                }}
                style={{ width: 18, height: 18, accentColor: "var(--app-accent)" }}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="lobby-card">
        <h2 className="lobby-card__title">Booking and email services</h2>
        <p>Reservation payment: <strong>{integrations?.paymentMode === 'pay_at_property' ? 'Pay at the property' : integrations?.paymentMode === 'razorpay' ? 'Razorpay online checkout' : 'Unavailable'}</strong></p>
        <p>Confirmation email: <strong>{integrations?.emailEnabled ? 'Enabled' : 'Not enabled'}</strong>. Guests can always view confirmed reservations in My Bookings.</p>
        <p>Payment credentials are managed in the server environment and are never stored in this panel.</p>
        {!integrations?.emailEnabled && <p>Resend offers a free email tier. Connect an account and verify a sending domain before enabling confirmation emails. <a href="https://resend.com/docs/dashboard/domains/introduction" target="_blank" rel="noreferrer">Sender setup guide</a></p>}
        {integrations?.blockers.map(message => <p key={message} role="alert">{message}</p>)}
      </div>
    </AdminLayout>
  );
}
