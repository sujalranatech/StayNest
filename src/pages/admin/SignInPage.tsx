import React, { useState } from "react";
import { Link, useRouter } from "../../router";
import "../../styles/lobby-theme.css";

export function SignInPage() {
  const { navigate } = useRouter();
  const [email, setEmail] = useState("concierge@staynest.com");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/admin");
  };

  return (
    <div
      className="theme-lobby d-flex align-items-center justify-content-center p-4"
      data-theme="light"
      style={{ minHeight: "100dvh" }}
    >
      <div className="lobby-card" style={{ maxWidth: "420px", width: "100%" }}>
        <div className="d-flex align-items-center gap-2 mb-4">
          <img
            src="/assets/staynest/logo-mark.png"
            alt="StayNest"
            style={{ width: 36, height: 36, borderRadius: 8 }}
          />
          <div>
            <div className="lobby__brand-name">StayNest</div>
            <div className="lobby__brand-sub">StayNest · Hotel OS Admin</div>
          </div>
        </div>

        <h1 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--c-text-1)", marginBottom: 6 }}>
          Sign in to your workspace
        </h1>
        <p style={{ fontSize: "0.85rem", color: "var(--c-text-3)", marginBottom: 20 }}>
          Manage reservations, room housekeeping, pricing, and guests.
        </p>

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: 5 }}>
              Work email
            </label>
            <input
              type="email"
              className="lobby-input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: 5 }}>
              Password
            </label>
            <input
              type="password"
              className="lobby-input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="lobby-btn lobby-btn--primary"
            style={{ width: "100%", justifyContent: "center", padding: "10px 14px" }}
          >
            Sign in to StayNest OS
          </button>
        </form>

        <div className="mt-4 pt-3" style={{ borderTop: "1px solid var(--c-border)", fontSize: "0.82rem" }}>
          <Link to="/" style={{ color: "var(--app-accent)", textDecoration: "none", fontWeight: 600 }}>
            ← Back to StayNest Website
          </Link>
        </div>
      </div>
    </div>
  );
}
