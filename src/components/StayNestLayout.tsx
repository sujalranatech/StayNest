import React, { useState } from "react";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import { StayNestFooter } from "./StayNestFooter";
import "../styles/staynest.css";

interface StayNestLayoutProps {
  overlayHeader?: boolean;
  children: React.ReactNode;
}

export function StayNestLayout({ overlayHeader = false, children }: StayNestLayoutProps) {
  const { state, logoutGuest } = useDormstelStore();
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = state.currentUser;

  const navLinks = [
    { label: "Stays", to: "/stays" },
    { label: "Destinations", to: "/destinations" },
    { label: "Hotels", to: "/hotels" },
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
            aria-label="StayNest home"
          >
            <img src="/assets/staynest/logo-mark.png" alt="" style={{ width: 36, height: 36 }} />
            <span
              className="sn-display"
              style={{ fontSize: "1.6rem", color: "var(--sn-primary)", lineHeight: 1 }}
            >
              StayNest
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

      <StayNestFooter />
    </div>
  );
}
