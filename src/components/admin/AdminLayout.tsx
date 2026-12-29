import React, { useEffect, useState } from "react";
import { Link, useRouter } from "../../router";
import { useDormstelStore } from "../../store/dormstelStore";
import "../../styles/lobby-theme.css";
import { ServiceNotice } from '../ServiceNotice';

export type AdminRouteKey =
  | "dashboard"
  | "reservations"
  | "rooms"
  | "guests"
  | "reports"
  | "settings"
  | "site-hotels"
  | "site-rooms"
  | "site-hero"
  | "site-features";

interface AdminLayoutProps {
  title: string;
  current: AdminRouteKey;
  children: React.ReactNode;
}

export function AdminLayout({ title, current, children }: AdminLayoutProps) {
  const { state, markAllNotificationsRead, logoutAdmin, syncStatus, syncError, retrySave, discardDraft, initialized, initializeCatalog } = useDormstelStore();
  const { navigate } = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("ack-theme");
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [brandTheme, setBrandTheme] = useState<boolean>(() => {
    try {
      return localStorage.getItem("ack-brand-theme") === "true";
    } catch {
      return false;
    }
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const isWebsiteEditor = current.startsWith("site-");

  useEffect(() => {
    document.title = `${title} · ${state.settings.propertyName} — Nivasa OS`;
    try {
      localStorage.setItem("ack-theme", theme);
      localStorage.setItem("ack-brand-theme", String(brandTheme));
    } catch {
      // ignore
    }
  }, [title, state.settings.propertyName, theme, brandTheme]);

  const pendingCount = state.reservations.filter((r) => r.status === "Pending").length;
  const dirtyCount = state.roomUnits.filter((r) => r.status === "dirty").length;
  const unreadNotifs = state.notifications.filter((n) => n.unread).length;

  const operationsGroups = [
    {
      label: "Operations",
      items: [
        { key: "dashboard" as const, label: "Dashboard", href: "/admin", badge: 0, icon: "grid" },
        {
          key: "reservations" as const,
          label: "Reservations",
          href: "/admin/reservations",
          badge: pendingCount,
          icon: "calendar",
        },
        {
          key: "rooms" as const,
          label: "Rooms",
          href: "/admin/rooms",
          badge: dirtyCount,
          icon: "bed",
        },
        { key: "guests" as const, label: "Guests", href: "/admin/guests", badge: 0, icon: "users" },
      ],
    },
    {
      label: "Insights",
      items: [
        { key: "reports" as const, label: "Reports", href: "/admin/reports", badge: 0, icon: "chart" },
      ],
    },
    {
      label: "Workspace",
      items: [
        {
          key: "settings" as const,
          label: "Settings",
          href: "/admin/settings",
          badge: 0,
          icon: "settings",
        },
      ],
    },
  ];

  const cmsGroups = [
    {
      label: "Home & About Pages",
      items: [
        {
          key: "site-hero" as const,
          label: "Home Hero, About & Contact",
          href: "/admin/site-hero",
          badge: 0,
          icon: "edit",
        },
      ],
    },
    {
      label: "Stays & Hotels Pages",
      items: [
        {
          key: "site-hotels" as const,
          label: "Hotels",
          href: "/admin/site-hotels",
          badge: state.hotels.length,
          icon: "building",
        },
        {
          key: "site-rooms" as const,
          label: "Suites & Pricing",
          href: "/admin/site-rooms",
          badge: state.rooms.length,
          icon: "bed",
        },
      ],
    },
    {
      label: "Destinations & Amenities",
      items: [
        {
          key: "site-features" as const,
          label: "Destinations & Facilities",
          href: "/admin/site-features",
          badge: state.attractions.length,
          icon: "sparkles",
        },
      ],
    },
  ];

  const activeGroups = isWebsiteEditor ? cmsGroups : operationsGroups;

  const renderIcon = (name: string) => {
    const props = {
      width: 17,
      height: 17,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };
    switch (name) {
      case "grid":
        return (
          <svg {...props}>
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        );
      case "calendar":
        return (
          <svg {...props}>
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        );
      case "bed":
        return (
          <svg {...props}>
            <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" />
          </svg>
        );
      case "users":
        return (
          <svg {...props}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        );
      case "chart":
        return (
          <svg {...props}>
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-3 3" />
          </svg>
        );
      case "building":
        return (
          <svg {...props}>
            <rect x="4" y="2" width="16" height="20" rx="2" />
            <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
          </svg>
        );
      case "edit":
        return (
          <svg {...props}>
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        );
      case "sparkles":
        return (
          <svg {...props}>
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
        );
      default:
        return (
          <svg {...props}>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        );
    }
  };

  return (
    <div
      className="theme-lobby"
      data-theme={theme}
      data-brand-theme={brandTheme ? "true" : "false"}
    >
      <div className="lobby__shell">
        <aside className={`lobby__sidebar${sidebarOpen ? " open" : ""}`}>
          <div className="lobby__brand">
            <img
              src="/assets/staynest/logo-mark.png"
              alt="Nivasa"
              style={{ width: 34, height: 34, borderRadius: 8, flexShrink: 0 }}
            />
            <div>
              <div className="lobby__brand-name">
                {state.settings.propertyName === "StayNest" ? "Nivasa" : state.settings.propertyName}
              </div>
              <div className="lobby__brand-sub">Nivasa · Hotel OS</div>
            </div>
          </div>

          {/* Two-Option Mode Switcher */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "6px",
              padding: "4px",
              borderRadius: "10px",
              background: "var(--c-bg-2)",
              marginBottom: "16px",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                navigate("/admin");
              }}
              style={{
                border: 0,
                borderRadius: "8px",
                padding: "7px 8px",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
                background: !isWebsiteEditor ? "var(--c-bg-1)" : "transparent",
                color: !isWebsiteEditor ? "var(--app-accent)" : "var(--c-text-3)",
                boxShadow: !isWebsiteEditor ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              Hotel Ops
            </button>
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                navigate("/admin/site-hotels");
              }}
              style={{
                border: 0,
                borderRadius: "8px",
                padding: "7px 8px",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
                background: isWebsiteEditor ? "var(--c-bg-1)" : "transparent",
                color: isWebsiteEditor ? "var(--app-accent)" : "var(--c-text-3)",
                boxShadow: isWebsiteEditor ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              Site Editor
            </button>
          </div>

          {activeGroups.map((group) => (
            <div key={group.label} className="lobby__nav-group">
              <div className="lobby__nav-label">{group.label}</div>
              {group.items.map((item) => (
                <Link
                  key={item.key}
                  to={item.href}
                  className={`lobby__nav-link${current === item.key ? " active" : ""}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {renderIcon(item.icon)}
                  <span>{item.label}</span>
                  {item.badge > 0 && <span className="lobby__badge">{item.badge}</span>}
                </Link>
              ))}
            </div>
          ))}

          <div className="lobby__nav-group">
            <div className="lobby__nav-label">Public Website</div>
            <Link to="/" className="lobby__nav-link" onClick={() => setSidebarOpen(false)}>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span>View Live Site</span>
            </Link>
          </div>
        </aside>

        <div className="lobby__main">
          <header className="lobby__topbar">
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="lobby-btn lobby__mobile-toggle"
                onClick={() => setSidebarOpen((o) => !o)}
                aria-label="Toggle sidebar"
                aria-expanded={sidebarOpen}
              >
                ☰
              </button>
              <div className="d-none d-sm-flex align-items-center gap-2" style={{ fontSize: "0.84rem" }}>
                <span style={{ color: "var(--c-text-3)", fontWeight: 500 }}>
                  {isWebsiteEditor ? "Site Editor" : "Hotel Ops"}
                </span>
                <span style={{ color: "var(--c-text-3)" }}>/</span>
                <span style={{ color: "var(--c-text-1)", fontWeight: 700 }}>{title}</span>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2" style={{ position: "relative" }}>
              <button
                type="button"
                className={`lobby-btn ${brandTheme ? "lobby-btn--primary" : ""}`}
                onClick={() => {
                  setTheme("light");
                  setBrandTheme((b) => !b);
                }}
                title={brandTheme ? "Switch to Clean White Panel" : "Apply Website Theme Color"}
                aria-label="Toggle website theme color"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </button>

              <button
                type="button"
                className="lobby-btn"
                onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
                title="Toggle light/dark theme"
                aria-label="Toggle light/dark theme"
              >
                {theme === "light" ? "🌙 Dark" : "☀️ Light"}
              </button>

              <button
                type="button"
                className="lobby-btn"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  if (!notifOpen) markAllNotificationsRead();
                }}
              >
                🔔 Alerts {unreadNotifs > 0 && <span className="lobby__badge">{unreadNotifs}</span>}
              </button>

              {notifOpen && (
                <div
                  className="lobby-card"
                  style={{
                    position: "absolute",
                    top: "48px",
                    right: 0,
                    width: "300px",
                    zIndex: 50,
                    boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong style={{ fontSize: "0.86rem", color: "var(--c-text-1)" }}>
                      Notifications
                    </strong>
                    <button
                      type="button"
                      className="lobby-btn"
                      style={{ padding: "2px 8px", fontSize: "0.75rem" }}
                      onClick={() => setNotifOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                  <div className="d-flex flex-column gap-2">
                    {state.notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: "8px 10px",
                          borderRadius: "8px",
                          background: "var(--c-surface)",
                          fontSize: "0.8rem",
                        }}
                      >
                        <div style={{ color: "var(--c-text-1)" }}>{n.title}</div>
                        <div style={{ fontSize: "0.72rem", color: "var(--c-text-3)" }}>{n.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                className="lobby-btn"
                onClick={async () => {
                  if (await logoutAdmin()) navigate('/sign-in');
                }}
              >
                {state.settings.profileName.split(" ")[0]} · Sign out
              </button>
            </div>
          </header>

          <main id="main" className="lobby__content" tabIndex={-1}>
            <ServiceNotice />
            {!initialized && <div className="lobby-card"><h2 className="lobby-card__title">Initialize your property catalog</h2><p>Set up the initial hotels, suites, and room inventory before accepting reservations.</p><button type="button" className="lobby-btn lobby-btn--primary" onClick={() => { void initializeCatalog(); }}>Initialize catalog</button></div>}
            {syncStatus !== 'idle' && <div className="lobby-card" role={syncStatus === 'error' ? 'alert' : 'status'}>
              {syncStatus === 'saving' ? 'Saving changes…' : syncStatus === 'saved' ? 'All changes saved to the server.' : <><p>{syncError} Your pending changes are retained in this tab.</p><div className="d-flex flex-wrap gap-2"><button type="button" className="lobby-btn" onClick={() => { void retrySave(); }}>Retry save</button><button type="button" className="lobby-btn" onClick={() => { void discardDraft().then(() => window.location.reload()); }}>Discard pending edits and reload</button></div></>}
            </div>}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
