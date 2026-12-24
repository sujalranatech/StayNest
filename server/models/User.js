import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    gender: { type: String, default: "Female" },
    emergencyContact: { type: String, default: "" },
    city: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    tier: { type: String, enum: ["Platinum", "Gold", "Silver", "Member"], default: "Member" },
    stays: { type: Number, default: 0 },
    nights: { type: Number, default: 0 },
    spend: { type: Number, default: 0 },
    since: { type: String, default: () => new Date().toISOString().slice(0, 7) },
    tags: { type: [String], default: ["Direct"] },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
