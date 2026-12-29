import React, { useState } from "react";
import { Link, useRouter } from "../../router";
import { useDormstelStore } from "../../store/dormstelStore";
import "../../styles/lobby-theme.css";

export function SignInPage() {
  const { navigate } = useRouter();
  const { loginAdmin } = useDormstelStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    const res = await loginAdmin(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Invalid admin credentials.");
      return;
    }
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
            alt="Nivasa"
            style={{ width: 36, height: 36, borderRadius: 8 }}
          />
          <div>
            <div className="lobby__brand-name">Nivasa</div>
            <div className="lobby__brand-sub">Nivasa · Hotel OS Admin</div>
          </div>
        </div>

        <h1 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--c-text-1)", marginBottom: 6 }}>
          Sign in to your workspace
        </h1>
        <p style={{ fontSize: "0.85rem", color: "var(--c-text-3)", marginBottom: 20 }}>
          Manage reservations, room housekeeping, pricing, and guests.
        </p>

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          {errorMsg && (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                color: "#b91c1c",
                border: "1px solid #fecaca",
                borderRadius: 8,
                padding: "8px 12px",
                fontSize: "0.82rem",
              }}
            >
              {errorMsg}
            </div>
          )}
          <div>
            <label htmlFor="admin-email" style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: 5 }}>
              Work email
            </label>
            <input
              id="admin-email"
              autoComplete="username"
              type="email"
              className="lobby-input"
              placeholder="admin@nivasa.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="admin-password" style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: 5 }}>
              Password
            </label>
            <input
              id="admin-password"
              autoComplete="current-password"
              type="password"
              className="lobby-input"
              placeholder="Enter admin password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="lobby-btn lobby-btn--primary"
            style={{ width: "100%", justifyContent: "center", padding: "10px 14px" }}
          >
            {submitting ? "Signing in..." : "Sign in to Nivasa OS"}
          </button>
        </form>

        <div className="mt-4 pt-3" style={{ borderTop: "1px solid var(--c-border)", fontSize: "0.82rem" }}>
          <Link to="/" style={{ color: "var(--app-accent)", textDecoration: "none", fontWeight: 600 }}>
            ← Back to Nivasa Website
          </Link>
        </div>
      </div>
    </div>
  );
}
