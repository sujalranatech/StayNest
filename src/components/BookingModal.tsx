import React, { useEffect, useState } from "react";
import { addDaysToIso, getTomorrowIso, validateBookingDates } from "../lib/dateUtils";
import { useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import { usePaymentGateway } from "./RazorpaySandboxModal";

export interface BookingTarget {
  hotelName: string;
  roomName: string;
  roomPrice: string;
}

interface BookingModalProps {
  target: BookingTarget | null;
  onClose: () => void;
  redirectOnSuccess?: boolean;
}

export function BookingModal({
  target,
  onClose,
  redirectOnSuccess = true,
}: BookingModalProps) {
  const { navigate, pathname } = useRouter();
  const { addBooking, markReservationPaid, state, checkout } = useDormstelStore();
  const { openPaymentGateway } = usePaymentGateway();
  const user = state.currentUser;
  const tomorrowIso = getTomorrowIso();
  const [dateError, setDateError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [overrideRoomName, setOverrideRoomName] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    first_name: user?.firstName || "",
    middle_name: "",
    last_name: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    gender: user?.gender || "",
    emergency_contact: user?.emergencyContact || "",
    start_date: "",
    end_date: "",
    remark: "",
  });

  useEffect(() => {
    if (!target) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [target, onClose]);

  if (!target) return null;

  const activeRoomName = overrideRoomName ?? target.roomName;
  const activeRoom =
    state.rooms.find((r) => r.name === activeRoomName) || state.rooms[0];

  if (redirectOnSuccess && !user) {
    return (
      <div
        className="booking-modal-backdrop show"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="booking-modal-dialog" role="dialog" aria-modal="true" style={{ maxWidth: 460 }}>
          <div className="booking-modal-header">
            <h4 className="mb-0">Guest Sign In Required</h4>
            <button type="button" className="btn-close shadow-none" aria-label="Close" onClick={onClose}></button>
          </div>
          <div className="booking-modal-body">
            <p className="text-secondary mb-4">
              Please sign in and complete your guest details before booking{" "}
              <strong>{activeRoom.name}</strong>.
            </p>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary text-white"
                onClick={() => {
                  onClose();
                  navigate(`/login?reason=booking&redirect=${encodeURIComponent(pathname)}`);
                }}
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateBookingDates(formData.start_date, formData.end_date);
    if (validationError) {
      setDateError(validationError);
      return;
    }
    setDateError("");
    setSubmitting(true);
    try {
    const created = await addBooking({
      adminBooking: !redirectOnSuccess,
      expectedTotal: (() => { const net = activeRoom.price * ((Date.parse(formData.end_date) - Date.parse(formData.start_date)) / 86400000); return net + Math.round(net * 12) / 100; })(),
      hotelName: target.hotelName,
      roomName: activeRoom.name,
      roomPrice: activeRoom.priceFormatted,
      firstName: formData.first_name || user?.firstName || "",
      middleName: formData.middle_name,
      lastName: formData.last_name || user?.lastName || "",
      email: formData.email || user?.email || "",
      phone: formData.phone || user?.phone || "",
      gender: formData.gender || user?.gender || "",
      emergencyContact: formData.emergency_contact || user?.emergencyContact || "",
      startDate: formData.start_date,
      endDate: formData.end_date,
      remark: formData.remark,
    });

    setFormData({
      first_name: "",
      middle_name: "",
      last_name: "",
      email: "",
      phone: "",
      gender: "",
      emergency_contact: "",
      start_date: "",
      end_date: "",
      remark: "",
    });
    setOverrideRoomName(null);
    onClose();
    if (redirectOnSuccess) {
      const grandTotal = created.total;
      const roomQuery = encodeURIComponent(activeRoom.name);
      const refQuery = encodeURIComponent(created.ref);
      if (checkout.mode === 'pay_at_property') { navigate(`/thank-you?ref=${refQuery}`); return; }
      openPaymentGateway({
        bookingRef: created.ref,
        roomName: activeRoom.name,
        amountInInr: grandTotal,
        guestName: created.guest.name,
        guestEmail: created.guest.email || "",
        guestPhone: created.guest.phone || "",
        onSuccess: (methodLabel, paymentId) => {
          markReservationPaid(created.ref, methodLabel, paymentId);
          navigate(`/thank-you?room=${roomQuery}&ref=${refQuery}`);
        },
      });
    }
    } catch (error) { setDateError(error instanceof Error ? error.message : 'Reservation could not be saved.'); }
    finally { setSubmitting(false); }
  };

  return (
    <div
      className="booking-modal-backdrop show"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="booking-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookingModalTitle"
      >
        <div className="booking-modal-header">
          <div>
            <h4 className="mb-0" id="bookingModalTitle">
              Book Your Room
            </h4>
            <small className="text-secondary" id="bookingRoomSubtitle">
              {activeRoom.name} ({activeRoom.priceFormatted})
            </small>
          </div>
          <button
            type="button"
            className="btn-close shadow-none"
            aria-label="Close"
            onClick={onClose}
          ></button>
        </div>
        <div className="booking-modal-body">
          <form id="roomBookingForm" onSubmit={handleSubmit}>
            <div className="row g-3">
              {!redirectOnSuccess && (
                <div className="col-12">
                  <label>
                    Room Category <span className="req">*</span>
                  </label>
                  <select
                    className="form-select"
                    value={activeRoom.name}
                    onChange={(e) => setOverrideRoomName(e.target.value)}
                  >
                    {state.rooms.map((r) => (
                      <option key={r.slug} value={r.name}>
                        {r.name} ({r.priceFormatted})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="col-12 col-md-4">
                <label>
                  First Name <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="first_name"
                  required
                  value={formData.first_name || user?.firstName || ""}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label>Middle Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="middle_name"
                  value={formData.middle_name}
                  onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-4">
                <label>
                  Last Name <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="last_name"
                  required
                  value={formData.last_name || user?.lastName || ""}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-6">
                <label>
                  Email <span className="req">*</span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  required
                  value={formData.email || user?.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-6">
                <label>
                  Contact Number <span className="req">*</span>
                </label>
                <input
                  type="tel"
                  className="form-control"
                  name="phone"
                  required
                  value={formData.phone || user?.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-6">
                <label>
                  Gender <span className="req">*</span>
                </label>
                <select
                  className="form-select"
                  name="gender"
                  required
                  value={formData.gender || user?.gender || ""}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label>Emergency Contact</label>
                <input
                  type="tel"
                  className="form-control"
                  name="emergency_contact"
                  value={formData.emergency_contact || user?.emergencyContact || ""}
                  onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                />
              </div>
              {dateError && (
                <div className="col-12">
                  <div className="alert alert-danger py-2 px-3 small mb-0" role="alert">
                    {dateError}
                  </div>
                </div>
              )}
              <div className="col-12 col-md-6">
                <label>
                  Booking Start Date <span className="req">*</span>
                </label>
                <input
                  type="date"
                  className="form-control"
                  name="start_date"
                  min={tomorrowIso}
                  required
                  value={formData.start_date}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setDateError("");
                    setFormData({
                      ...formData,
                      start_date: nextStart,
                      end_date:
                        formData.end_date && formData.end_date <= nextStart
                          ? addDaysToIso(nextStart, 1)
                          : formData.end_date,
                    });
                  }}
                />
              </div>
              <div className="col-12 col-md-6">
                <label>
                  Booking End Date <span className="req">*</span>
                </label>
                <input
                  type="date"
                  className="form-control"
                  name="end_date"
                  min={addDaysToIso(formData.start_date || tomorrowIso, 1)}
                  required
                  value={formData.end_date}
                  onChange={(e) => {
                    setDateError("");
                    setFormData({ ...formData, end_date: e.target.value });
                  }}
                />
              </div>
              <div className="col-12">
                <label>Remark</label>
                <textarea
                  className="form-control"
                  name="remark"
                  rows={3}
                  value={formData.remark}
                  onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                ></textarea>
              </div>
            </div>
            <div className="booking-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn btn-primary text-white">
                {redirectOnSuccess ? "Proceed to Payment" : "Submit Booking"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
