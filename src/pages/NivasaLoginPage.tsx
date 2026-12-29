import React, { useState } from "react";
import { NivasaLayout } from "../components/NivasaLayout";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NivasaLoginPage({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  const { state, authenticateGuest, registerGuest, loginGuest, logoutGuest } = useDormstelStore();
  const { search, navigate } = useRouter();
  const params = new URLSearchParams(search);
  const requestedRedirect = params.get("redirect") || "/hotels";
  const redirectTo = /^\/(?!\/)[^\\]*$/.test(requestedRedirect) ? requestedRedirect : "/hotels";
  const reason = params.get("reason");

  const existing = state.currentUser;
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const isRegisterMode = !existing && mode === "register";
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [regForm, setRegForm] = useState({
    firstName: existing?.firstName || "",
    lastName: existing?.lastName || "",
    email: existing?.email || "",
    phone: existing?.phone || "",
    gender: existing?.gender || "",
    emergencyContact: existing?.emergencyContact || "",
    city: existing?.city || "",
    password: "",
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    const res = await authenticateGuest(loginEmail, loginPassword);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Invalid login credentials.");
      return;
    }
    navigate(redirectTo);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    const res = existing
      ? await loginGuest({
        firstName: regForm.firstName.trim(),
        lastName: regForm.lastName.trim(),
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
        gender: regForm.gender,
        emergencyContact: regForm.emergencyContact.trim(),
        city: regForm.city.trim(),
      })
      : await registerGuest({
        firstName: regForm.firstName.trim(),
        lastName: regForm.lastName.trim(),
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
        gender: regForm.gender,
        emergencyContact: regForm.emergencyContact.trim(),
        city: regForm.city.trim(),
        password: regForm.password,
      });
    setSubmitting(false);
    if (!res.ok) { setErrorMsg(res.error || "Your details could not be saved."); return; }
    navigate(redirectTo);
  };

  return (
    <NivasaLayout>
      <section style={{ padding: "56px 0 88px" }}>
        <div
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "0 24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: "36px",
            alignItems: "start",
          }}
        >
          {/* Editorial Photo Panel */}
          <div
            className="sn-auth-visual"
            style={{
              borderRadius: "28px",
              overflow: "hidden",
              position: isRegisterMode ? "sticky" : "relative",
              top: isRegisterMode ? "104px" : undefined,
              height: "600px",
              background: "var(--sn-surface)",
            }}
          >
            <img
              src="/assets/staynest/auth-hero.png"
              alt="Nivasa Guest Sanctuary"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(17,26,19,0.08) 0%, rgba(17,26,19,0.72) 100%)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "32px",
                color: "#fdfaf6",
              }}
            >
              <p
                style={{
                  fontSize: "0.74rem",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#f0e6d0",
                  marginBottom: "8px",
                }}
              >
                Nivasa Guest Access
              </p>
              <h2 className="sn-display" style={{ fontSize: "2.2rem", lineHeight: 1.1, margin: 0 }}>
                Your personal sanctuary awaits.
              </h2>
              <p style={{ fontSize: "0.9rem", color: "rgba(253,250,246,0.85)", marginTop: "10px" }}>
                Login or register your guest details to reserve rooms and enjoy seamless check-in.
              </p>
            </div>
          </div>

          {/* Auth Card */}
          <div
            className="sn-auth-card"
            style={{
              background: "#ffffff",
              border: "1px solid var(--sn-border)",
              borderRadius: "28px",
              padding: "32px 36px",
              position: isRegisterMode ? "static" : "sticky",
              top: isRegisterMode ? undefined : "104px",
              alignSelf: "start",
            }}
          >
            {reason === "booking" && !existing && (
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "14px",
                  background: "var(--sn-accent-pale)",
                  color: "var(--sn-primary)",
                  fontSize: "0.86rem",
                  fontWeight: 500,
                  marginBottom: "18px",
                }}
              >
                Please login (or register if you are new) before booking a room.
              </div>
            )}

            {errorMsg && <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">{errorMsg}</div>}
            {existing ? (
              <>
                <p className="sn-eyebrow">Guest Profile</p>
                <h1 className="sn-display mt-1" style={{ fontSize: "2.2rem", color: "var(--sn-ink)" }}>
                  Welcome back, {existing.firstName}
                </h1>
                <p style={{ fontSize: "0.88rem", color: "var(--sn-muted)", marginBottom: "22px" }}>
                  Your details are saved in our database for instant room reservations.
                </p>
                <form onSubmit={handleRegisterSubmit} className="row g-3">
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-firstName" className="form-label small fw-semibold">First Name *</label>
                    <input
                      id="guest-firstName"
                      type="text"
                      className="form-control"
                      required
                      value={regForm.firstName}
                      onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-lastName" className="form-label small fw-semibold">Last Name *</label>
                    <input
                      id="guest-lastName"
                      type="text"
                      className="form-control"
                      required
                      value={regForm.lastName}
                      onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-email" className="form-label small fw-semibold">Email *</label>
                    <input
                      id="guest-email"
                      type="email"
                      className="form-control"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-phone" className="form-label small fw-semibold">Phone Number *</label>
                    <input
                      id="guest-phone"
                      type="tel"
                      className="form-control"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-12 d-flex flex-wrap gap-2 mt-3">
                    <button type="submit" disabled={submitting} className="sn-btn-primary" style={{ flex: 1, padding: "12px 20px" }}>
                      Update Details &amp; Continue
                    </button>
                    <button
                      type="button"
                      className="sn-btn-outline"
                      onClick={() => {
                        logoutGuest();
                        setMode("login");
                      }}
                    >
                      Sign Out
                    </button>
                  </div>
                </form>
              </>
            ) : mode === "login" ? (
              <>
                <p className="sn-eyebrow">Login</p>
                <h1 className="sn-display mt-1" style={{ fontSize: "2.2rem", color: "var(--sn-ink)" }}>
                  Sign in to Nivasa
                </h1>
                <p style={{ fontSize: "0.88rem", color: "var(--sn-muted)", marginBottom: "22px" }}>
                  Enter your email and password to book a stay.
                </p>

                <form onSubmit={handleLoginSubmit} className="d-flex flex-column gap-3">
                  <div>
                    <label htmlFor="guest-login-email" className="form-label small fw-semibold">
                      Email <span className="text-danger">*</span>
                    </label>
                    <input
                      id="guest-login-email"
                      autoComplete="username"
                      type="email"
                      className="form-control"
                      required
                      placeholder="you@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="guest-login-password" className="form-label small fw-semibold">
                      Password <span className="text-danger">*</span>
                    </label>
                    <input
                      id="guest-login-password"
                      autoComplete="current-password"
                      type="password"
                      className="form-control"
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="sn-btn-primary mt-2"
                    style={{ width: "100%", padding: "12px 20px" }}
                  >
                    Login
                  </button>
                </form>

                {/* Register here option below Login */}
                <div
                  className="mt-4 pt-3 text-center"
                  style={{ borderTop: "1px solid var(--sn-border)", fontSize: "0.9rem" }}
                >
                  <span style={{ color: "var(--sn-muted)" }}>
                    Don&apos;t have login credentials?{" "}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg("");
                      setMode("register");
                    }}
                    style={{
                      border: 0,
                      background: "transparent",
                      color: "var(--sn-primary)",
                      fontWeight: 700,
                      textDecoration: "underline",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Register here
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="sn-eyebrow">Create Account</p>
                <h1 className="sn-display mt-1" style={{ fontSize: "2.2rem", color: "var(--sn-ink)" }}>
                  Register your details
                </h1>
                <p style={{ fontSize: "0.88rem", color: "var(--sn-muted)", marginBottom: "22px" }}>
                  Your details will be saved securely in our database so you can book rooms anytime.
                </p>

                <form onSubmit={handleRegisterSubmit} className="row g-3">
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-firstName" className="form-label small fw-semibold">
                      First Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      id="guest-firstName"
                      value={regForm.firstName}
                      onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-lastName" className="form-label small fw-semibold">
                      Last Name <span className="text-danger">*</span>
                    </label>
                    <input
                      id="guest-lastName"
                      type="text"
                      className="form-control"
                      required
                      value={regForm.lastName}
                      onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-email" className="form-label small fw-semibold">
                      Email <span className="text-danger">*</span>
                    </label>
                    <input
                      id="guest-email"
                      type="email"
                      className="form-control"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-phone" className="form-label small fw-semibold">
                      Phone Number <span className="text-danger">*</span>
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      className="form-control"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-gender" className="form-label small fw-semibold">
                      Gender <span className="text-danger">*</span>
                    </label>
                    <select
                      id="guest-gender"
                      className="form-select"
                      required
                      value={regForm.gender}
                      onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-emergencyContact" className="form-label small fw-semibold">Emergency Contact</label>
                    <input
                      id="guest-emergencyContact"
                      type="tel"
                      className="form-control"
                      value={regForm.emergencyContact}
                      onChange={(e) => setRegForm({ ...regForm, emergencyContact: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-city" className="form-label small fw-semibold">City / Country</label>
                    <input
                      id="guest-city"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Mumbai, India"
                      value={regForm.city}
                      onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="guest-password" className="form-label small fw-semibold">
                      Password <span className="text-danger">*</span>
                    </label>
                    <input
                      id="guest-password"
                      minLength={12}
                      maxLength={128}
                      autoComplete="new-password"
                      type="password"
                      className="form-control"
                      required
                      placeholder="Create a password"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                  </div>

                  <div className="col-12 mt-2">
                    <button type="submit" disabled={submitting} className="sn-btn-primary" style={{ width: "100%", padding: "12px 20px" }}>
                      Register &amp; Continue
                    </button>
                  </div>
                </form>

                <div
                  className="mt-4 pt-3 text-center"
                  style={{ borderTop: "1px solid var(--sn-border)", fontSize: "0.9rem" }}
                >
                  <span style={{ color: "var(--sn-muted)" }}>Already have login credentials? </span>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg("");
                      setMode("login");
                    }}
                    style={{
                      border: 0,
                      background: "transparent",
                      color: "var(--sn-primary)",
                      fontWeight: 700,
                      textDecoration: "underline",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Login here
                  </button>
                </div>
              </>
            )}

            <div className="mt-3 text-center" style={{ fontSize: "0.84rem" }}>
              <Link to="/stays" style={{ color: "var(--sn-muted)", textDecoration: "none" }}>
                ← Browse Stays
              </Link>
            </div>
          </div>
        </div>
      </section>
    </NivasaLayout>
  );
}
