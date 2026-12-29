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
    roomUnits: { type: [String], default: undefined },
    roomSlug: String,
    hotelSlug: String,
    roomsCount: { type: Number, min: 1, max: 4, default: 1 },
    requestKey: String,
    pricingVersion: Number,
    subtotal: Number,
    taxes: Number,
    amountPaise: Number,
    currency: { type: String, default: 'INR' },
    holdExpiresAt: Date,
    orderId: { type: String, index: true },
    orderLeaseUntil: Date,
    refundId: { type: String, index: true },
    emailStatus: { type: String, enum: ['Pending', 'Sent', 'Failed', 'Disabled'], default: 'Pending' },
    emailSentAt: Date,
    emailLeaseUntil: Date,
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    nights: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["Confirmed", "Checked in", "Checked out", "Pending", "Cancelled"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Unpaid", "Refunded"],
      default: "Unpaid",
    },
    refundStatus: {
      type: String,
      enum: ["None", "Pending", "Refunded", "Failed"],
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

reservationSchema.index({ userEmail: 1, requestKey: 1 }, { unique: true, partialFilterExpression: { requestKey: { $type: 'string' } } });
reservationSchema.index({ checkIn: 1, checkOut: 1, status: 1 });

export const ReservationModel =
  mongoose.models.Reservation || mongoose.model("Reservation", reservationSchema);
