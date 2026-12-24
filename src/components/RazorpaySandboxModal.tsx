/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useState } from "react";
import { openRazorpayDirect } from "../lib/razorpay";
import { useDormstelStore } from "../store/dormstelStore";

export interface PaymentGatewayRequest {
  bookingRef: string;
  roomName: string;
  amountInInr: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  onSuccess: (methodLabel: string, paymentId: string) => void;
  onDismiss?: () => void;
}

interface PaymentGatewayContextValue {
  openPaymentGateway: (req: PaymentGatewayRequest) => void;
}

const PaymentGatewayContext = createContext<PaymentGatewayContextValue>({
  openPaymentGateway: () => {},
});

export function usePaymentGateway() {
  return useContext(PaymentGatewayContext);
}

type MethodTab = "card" | "upi" | "netbanking" | "wallet";

export function PaymentGatewayProvider({ children }: { children: React.ReactNode }) {
  const { state } = useDormstelStore();
  const [activeReq, setActiveReq] = useState<PaymentGatewayRequest | null>(null);
  const [tab, setTab] = useState<MethodTab>("card");
  const [cardNumber, setCardNumber] = useState("4100 2800 0000 1007");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("123");
  const [cardName, setCardName] = useState("");
  const [upiId, setUpiId] = useState("success@razorpay");
  const [bank, setBank] = useState("HDFC Bank");
  const [wallet, setWallet] = useState("Paytm");
  const [processing, setProcessing] = useState(false);

  const openPaymentGateway = useCallback(
    (req: PaymentGatewayRequest) => {
      if (state.settings.useExternalRazorpay && state.settings.razorpayKeyId) {
        void openRazorpayDirect({
          keyId: state.settings.razorpayKeyId,
          propertyName: state.settings.propertyName,
          bookingRef: req.bookingRef,
          roomName: req.roomName,
          amountInInr: req.amountInInr,
          guestName: req.guestName,
          guestEmail: req.guestEmail,
          guestPhone: req.guestPhone,
          onSuccess: (paymentId) => req.onSuccess("Razorpay (Test)", paymentId),
          onDismiss: req.onDismiss,
        });
        return;
      }
      setTab("card");
      setCardName(req.guestName);
      setProcessing(false);
      setActiveReq(req);
    },
    [state.settings.useExternalRazorpay, state.settings.razorpayKeyId, state.settings.propertyName]
  );

  const handleClose = () => {
    if (processing) return;
    const dismiss = activeReq?.onDismiss;
    setActiveReq(null);
    if (dismiss) dismiss();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReq) return;
    setProcessing(true);

    const last4 = cardNumber.replace(/\s+/g, "").slice(-4) || "1007";
    const methodLabel =
      tab === "card"
        ? `Card (•••• ${last4})`
        : tab === "upi"
        ? `UPI (${upiId || "success@razorpay"})`
        : tab === "netbanking"
        ? `NetBanking (${bank})`
        : `Wallet (${wallet})`;
    const txId = `pay_test_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;

    window.setTimeout(() => {
      const cb = activeReq.onSuccess;
      setProcessing(false);
      setActiveReq(null);
      cb(methodLabel, txId);
    }, 700);
  };

  return (
    <PaymentGatewayContext.Provider value={{ openPaymentGateway }}>
      {children}

      {activeReq && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Razorpay Test Checkout"
            style={{
              width: "100%",
              maxWidth: "780px",
              borderRadius: "20px",
              overflow: "hidden",
              background: "#ffffff",
              boxShadow: "0 28px 70px rgba(0,0,0,0.35)",
              display: "grid",
              gridTemplateColumns: "minmax(220px, 270px) minmax(0, 1fr)",
              position: "relative",
            }}
            className="sn-curated-grid"
          >
            {/* Test Mode Ribbon */}
            <span
              style={{
                position: "absolute",
                top: "14px",
                right: "-30px",
                transform: "rotate(45deg)",
                background: "#dc2626",
                color: "#ffffff",
                fontSize: "0.68rem",
                fontWeight: 700,
                padding: "3px 34px",
                letterSpacing: "0.05em",
                zIndex: 5,
                pointerEvents: "none",
              }}
            >
              Test Mode
            </span>

            {/* Left Brand & Price Summary Panel */}
            <div
              style={{
                background: "#1a2e20",
                color: "#fdfaf6",
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "20px",
              }}
            >
              <div>
                <div className="d-flex align-items-center gap-2 mb-4">
                  <img
                    src="/assets/staynest/logo-mark.png"
                    alt=""
                    style={{ width: 34, height: 34, borderRadius: 8, background: "#fff", padding: 3 }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>
                      {state.settings.propertyName || "StayNest"}
                    </div>
                    <div style={{ fontSize: "0.72rem", opacity: 0.78 }}>
                      Ref: {activeReq.bookingRef}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: "#ffffff",
                    color: "#111a13",
                    borderRadius: "14px",
                    padding: "16px",
                    marginBottom: "12px",
                  }}
                >
                  <div style={{ fontSize: "0.76rem", color: "#5c6960", fontWeight: 600 }}>
                    Price Summary
                  </div>
                  <div style={{ fontSize: "1.65rem", fontWeight: 800, marginTop: 2 }}>
                    ₹{activeReq.amountInInr.toLocaleString("en-IN")}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "#5c6960", marginTop: 4 }}>
                    {activeReq.roomName} (incl. 12% GST)
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    padding: "10px 14px",
                    fontSize: "0.8rem",
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{activeReq.guestName}</div>
                  <div style={{ opacity: 0.85, fontSize: "0.75rem" }}>
                    {activeReq.guestPhone || activeReq.guestEmail}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: "0.72rem", opacity: 0.75 }}>
                Secured by Razorpay Sandbox (Test Mode)
              </div>
            </div>

            {/* Right Payment Options Panel */}
            <form onSubmit={handleSubmit} style={{ padding: "24px 28px" }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <strong style={{ fontSize: "1rem", color: "#111a13" }}>Payment Options</strong>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  aria-label="Close"
                  onClick={handleClose}
                ></button>
              </div>

              {/* Method Selector */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "8px",
                  marginBottom: "20px",
                }}
              >
                {[
                  { key: "card" as const, label: "Card" },
                  { key: "upi" as const, label: "UPI / QR" },
                  { key: "netbanking" as const, label: "NetBanking" },
                  { key: "wallet" as const, label: "Wallets" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setTab(opt.key)}
                    style={{
                      padding: "9px 6px",
                      borderRadius: "10px",
                      border:
                        tab === opt.key ? "2px solid #1a2e20" : "1px solid #d1d5db",
                      background: tab === opt.key ? "#f4ede0" : "#ffffff",
                      color: "#111a13",
                      fontWeight: tab === opt.key ? 700 : 500,
                      fontSize: "0.8rem",
                      cursor: "pointer",
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {tab === "card" && (
                <div className="row g-2">
                  <div className="col-12">
                    <label className="form-label small fw-semibold mb-1">
                      Card Number <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">
                      Expiry (MM/YY) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">
                      CVV <span className="text-danger">*</span>
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold mb-1">
                      Cardholder Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <small className="text-secondary">
                      Test Visa: <code>4100 2800 0000 1007</code> &bull; Test Mastercard:{" "}
                      <code>5555 5100 0008 1006</code>
                    </small>
                  </div>
                </div>
              )}

              {tab === "upi" && (
                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold mb-1">
                      UPI ID <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {["Google Pay", "PhonePe", "Paytm"].map((app) => (
                      <button
                        key={app}
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setUpiId("success@razorpay")}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === "netbanking" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">Select Bank</label>
                  <select
                    className="form-select"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}

              {tab === "wallet" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">Select Wallet</label>
                  <select
                    className="form-select"
                    value={wallet}
                    onChange={(e) => setWallet(e.target.value)}
                  >
                    <option value="Paytm">Paytm</option>
                    <option value="Amazon Pay">Amazon Pay</option>
                    <option value="PhonePe Wallet">PhonePe Wallet</option>
                    <option value="Mobikwik">Mobikwik</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="sn-btn-primary mt-4"
                style={{ width: "100%", padding: "13px 20px", fontSize: "0.95rem" }}
                disabled={processing}
              >
                {processing
                  ? "Processing Payment…"
                  : `Pay ₹${activeReq.amountInInr.toLocaleString("en-IN")} Now`}
              </button>
            </form>
          </div>
        </div>
      )}
    </PaymentGatewayContext.Provider>
  );
}
