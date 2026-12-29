import mongoose from "mongoose";

const appStateSchema = new mongoose.Schema(
  {
    _id: { type: String, default: "staynest_main" },
    revision: { type: Number, default: 0 },
    hotels: { type: mongoose.Schema.Types.Mixed, default: [] },
    rooms: { type: mongoose.Schema.Types.Mixed, default: [] },
    heroSlides: { type: mongoose.Schema.Types.Mixed, default: [] },
    stats: { type: mongoose.Schema.Types.Mixed, default: [] },
    facilities: { type: mongoose.Schema.Types.Mixed, default: [] },
    attractions: { type: mongoose.Schema.Types.Mixed, default: [] },
    cities: { type: mongoose.Schema.Types.Mixed, default: [] },
    luxuries: { type: mongoose.Schema.Types.Mixed, default: [] },
    coupons: { type: mongoose.Schema.Types.Mixed, default: [] },
    reviews: { type: mongoose.Schema.Types.Mixed, default: [] },
    siteContent: { type: mongoose.Schema.Types.Mixed, default: {} },
    roomUnits: { type: mongoose.Schema.Types.Mixed, default: [] },
    guests: { type: mongoose.Schema.Types.Mixed, default: [] },
    activity: { type: mongoose.Schema.Types.Mixed, default: [] },
    notifications: { type: mongoose.Schema.Types.Mixed, default: [] },
    settings: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const AppStateModel =
  mongoose.models.AppState || mongoose.model("AppState", appStateSchema);
