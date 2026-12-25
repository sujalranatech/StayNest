import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true, trim: true },
    guest: {
      name: { type: String, required: true },
      sub: { type: String, default: "Direct" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
    },
    userEmail: { type: String, default: "", lowercase: true, trim: true },
    hotelName: { type: String, default: "" },
    room: { type: String, required: true },
    roomUnit: { type: String, required: true },
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    nights: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["Confirmed", "Checked in", "Checked out", "Pending", "Cancelled"],
      default: "Confirmed",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Unpaid", "Refunded"],
      default: "Paid",
    },
    refundStatus: {
      type: String,
      enum: ["None", "Pending", "Refunded"],
      default: "None",
    },
    discountCode: { type: String, default: "" },
    discountAmount: { type: Number, default: 0 },
    cancellationPolicy: {
      type: String,
      default: "Free cancellation up to 48 hours before check-in.",
    },
    paymentMethod: { type: String, default: "Razorpay" },
    paymentId: { type: String, default: "" },
    total: { type: Number, required: true, min: 0 },
    remark: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ReservationModel =
  mongoose.models.Reservation || mongoose.model("Reservation", reservationSchema);
