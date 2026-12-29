import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    passwordVersion: { type: Number, default: 0 },
    passwordPolicyVersion: { type: Number, default: 0 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "StayNest Admin" },
    role: { type: String, default: "Owner" },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdminModel = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
