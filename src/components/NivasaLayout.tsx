import React, { useState } from "react";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import { NivasaFooter } from "./NivasaFooter";
import "../styles/nivasa.css";

interface StayNestLayoutProps {
  overlayHeader?: boolean;
  children: React.ReactNode;
}

export function NivasaLayout({ overlayHeader = false, children }: StayNestLayoutProps) {
  const { state, logoutGuest } = useDormstelStore();
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = state.currentUser;

  const navLinks = [
    { label: "Hotels", to: "/hotels" },
    { label: "Destinations", to: "/destinations" },
    { label: "About Us", to: "/about" },
  ];

  const isActive = (to: string) =>
    pathname === to || (to !== "/" && pathname.startsWith(to));

  return (
    <div className="sn-page">
      <header
        className="sn-nav"
        style={
          overlayHeader
            ? undefined
            : {
                position: "sticky",
                top: 0,
                background: "rgba(253, 250, 246, 0.94)",
                backdropFilter: "blur(12px)",
                borderBottom: "1px solid var(--sn-border)",
              }
        }
      >
        {overlayHeader && <div className="sn-nav-scrim" aria-hidden="true"></div>}
        <div className="sn-nav-inner">
          <Link
            to="/"
            className="d-flex align-items-center gap-2 text-decoration-none"
            aria-label="Nivasa home"
          >
            <img src="/assets/staynest/logo-mark.png" alt="" style={{ width: 36, height: 36 }} />
            <span
              className="sn-display"
              style={{ fontSize: "1.6rem", color: "var(--sn-primary)", lineHeight: 1 }}
            >
              Nivasa
            </span>
          </Link>

          <nav aria-label="Primary">
            <ul className="sn-nav-links">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    style={{
                      color: isActive(item.to) ? "var(--sn-primary)" : undefined,
                      fontWeight: isActive(item.to) ? 600 : undefined,
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="sn-btn-outline d-lg-none"
              style={{ padding: "6px 12px" }}
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              ☰
            </button>
            {user ? (
              <>
                <Link
                  to="/bookings"
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "var(--sn-primary)",
                    textDecoration: "none",
                  }}
                >
                  My Bookings
                </Link>
                <Link
                  to="/login"
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "var(--sn-muted)",
                    textDecoration: "none",
                  }}
                  className="d-none d-md-inline-flex"
                >
                  Hi, {user.firstName}
                </Link>
                <button
                  type="button"
                  className="sn-btn-outline"
                  style={{ padding: "8px 16px" }}
                  onClick={logoutGuest}
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="sn-btn-primary">
                Login
              </Link>
            )}
          </div>
        </div>

        {mobileOpen && (
          <div
            className="d-lg-none"
            style={{
              background: "var(--sn-bg)",
              borderBottom: "1px solid var(--sn-border)",
              padding: "12px 20px 18px",
            }}
          >
            <div className="d-flex flex-column gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    padding: "8px 0",
                    color: isActive(item.to) ? "var(--sn-primary)" : "var(--sn-ink)",
                    fontWeight: isActive(item.to) ? 600 : 500,
                    textDecoration: "none",
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>

      <a
        href="https://wa.me/919712925916?text=Hi%20Nivasa%20Concierge%2C%20I%20would%20like%20help%20with%20a%20booking."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Nivasa Concierge"
        className="sn-whatsapp-concierge"
        style={{
          position: "fixed",
          right: "20px",
          bottom: "20px",
          zIndex: 60,
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "11px 18px",
          borderRadius: "999px",
          background: "#1a2e20",
          color: "#ffffff",
          fontWeight: 600,
          fontSize: "0.86rem",
          textDecoration: "none",
          boxShadow: "0 12px 28px rgba(0,0,0,0.22)",
        }}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        <span>WhatsApp Concierge</span>
      </a>

      <NivasaFooter />
    </div>
  );
}
