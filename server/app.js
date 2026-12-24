import crypto from "node:crypto";
import cors from "cors";
import express from "express";
import { connectToDatabase } from "./db.js";
import { AdminModel } from "./models/Admin.js";
import { AppStateModel } from "./models/AppState.js";
import { ReservationModel } from "./models/Reservation.js";
import { UserModel } from "./models/User.js";

const STATE_ID = "staynest_main";
let adminSeedPromise = null;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || "").split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function toPublicUser(doc) {
  return {
    firstName: doc.firstName,
    lastName: doc.lastName,
    email: doc.email,
    phone: doc.phone || "",
    gender: doc.gender || "Female",
    emergencyContact: doc.emergencyContact || "",
    city: doc.city || "",
  };
}

export const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));

app.use("/api", async (_req, res, next) => {
  try {
    await connectToDatabase();
    if (!adminSeedPromise && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const cleanAdminEmail = String(process.env.ADMIN_EMAIL).trim().toLowerCase();
      adminSeedPromise = AdminModel.findOneAndUpdate(
        { email: cleanAdminEmail },
        {
          $set: {
            email: cleanAdminEmail,
            name: process.env.ADMIN_NAME || "StayNest Admin",
            role: "Owner",
            passwordHash: hashPassword(process.env.ADMIN_PASSWORD),
          },
        },
        { upsert: true, new: true }
      ).catch((err) => {
        adminSeedPromise = null;
        throw err;
      });
    }
    if (adminSeedPromise) {
      await adminSeedPromise;
    }
    next();
  } catch (err) {
    console.error("MongoDB connection error:", err);
    res.status(503).json({ ok: false, error: "Database connection unavailable." });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, db: "connected" });
});

app.get("/api/bootstrap", async (_req, res) => {
  try {
    const stateDoc = await AppStateModel.findById(STATE_ID).lean();
    if (!stateDoc) {
      return res.json({ ok: true, initialized: false });
    }

    const reservations = await ReservationModel.find({})
      .sort({ createdAt: -1 })
      .lean();

    const users = await UserModel.find({}, { passwordHash: 0 })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      ok: true,
      initialized: true,
      state: {
        hotels: stateDoc.hotels || [],
        rooms: stateDoc.rooms || [],
        heroSlides: stateDoc.heroSlides || [],
        stats: stateDoc.stats || [],
        facilities: stateDoc.facilities || [],
        attractions: stateDoc.attractions || [],
        luxuries: stateDoc.luxuries || [],
        siteContent: stateDoc.siteContent || {},
        roomUnits: stateDoc.roomUnits || [],
        guests: stateDoc.guests || [],
        activity: stateDoc.activity || [],
        notifications: stateDoc.notifications || [],
        settings: stateDoc.settings || {},
        reservations,
        users: users.map(toPublicUser),
      },
    });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return res.status(500).json({ ok: false, error: "Failed to load database state." });
  }
});

app.post("/api/bootstrap/seed", async (req, res) => {
  try {
    const existing = await AppStateModel.findById(STATE_ID).lean();
    if (existing) {
      return res.json({ ok: true, seeded: false });
    }

    const payload = req.body || {};
    await AppStateModel.create({
      _id: STATE_ID,
      hotels: payload.hotels || [],
      rooms: payload.rooms || [],
      heroSlides: payload.heroSlides || [],
      stats: payload.stats || [],
      facilities: payload.facilities || [],
      attractions: payload.attractions || [],
      luxuries: payload.luxuries || [],
      siteContent: payload.siteContent || {},
      roomUnits: payload.roomUnits || [],
      guests: payload.guests || [],
      activity: payload.activity || [],
      notifications: payload.notifications || [],
      settings: payload.settings || {},
    });

    if (Array.isArray(payload.reservations) && payload.reservations.length > 0) {
      const ops = payload.reservations.map((r) => ({
        updateOne: {
          filter: { ref: r.ref },
          update: { $setOnInsert: r },
          upsert: true,
        },
      }));
      await ReservationModel.bulkWrite(ops);
    }

    return res.status(201).json({ ok: true, seeded: true });
  } catch (err) {
    console.error("Seed error:", err);
    return res.status(500).json({ ok: false, error: "Failed to seed database." });
  }
});

app.put("/api/state", async (req, res) => {
  try {
    const body = req.body || {};
    const allowedFields = [
      "hotels",
      "rooms",
      "heroSlides",
      "stats",
      "facilities",
      "attractions",
      "luxuries",
      "siteContent",
      "roomUnits",
      "guests",
      "activity",
      "notifications",
      "settings",
    ];
    const update = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        update[key] = body[key];
      }
    }

    await AppStateModel.findByIdAndUpdate(
      STATE_ID,
      { $set: update },
      { upsert: true, new: true }
    );

    return res.json({ ok: true });
  } catch (err) {
    console.error("State update error:", err);
    return res.status(500).json({ ok: false, error: "Failed to persist state." });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone = "",
      gender = "Female",
      emergencyContact = "",
      city = "",
      password,
    } = req.body || {};

    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !firstName || !lastName || !password) {
      return res.status(400).json({
        ok: false,
        error: "First name, last name, email, and password are required.",
      });
    }

    const passwordHash = hashPassword(password);
    const userDoc = await UserModel.findOneAndUpdate(
      { email: cleanEmail },
      {
        $set: {
          firstName: String(firstName).trim(),
          lastName: String(lastName).trim(),
          email: cleanEmail,
          phone: String(phone).trim(),
          gender: String(gender).trim() || "Female",
          emergencyContact: String(emergencyContact).trim(),
          city: String(city).trim(),
          passwordHash,
        },
        $setOnInsert: {
          tier: "Member",
          stays: 0,
          nights: 0,
          spend: 0,
          since: new Date().toISOString().slice(0, 7),
          tags: ["Direct"],
        },
      },
      { upsert: true, new: true }
    );

    return res.status(201).json({ ok: true, user: toPublicUser(userDoc) });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ ok: false, error: "Failed to register user." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const cleanEmail = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!cleanEmail || !password) {
      return res.status(400).json({ ok: false, error: "Email and password are required." });
    }

    const userDoc = await UserModel.findOne({ email: cleanEmail });
    if (!userDoc || !verifyPassword(password, userDoc.passwordHash)) {
      return res.status(401).json({
        ok: false,
        error: "Invalid email or password. Please register if you don't have an account.",
      });
    }

    return res.json({ ok: true, user: toPublicUser(userDoc) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ ok: false, error: "Failed to sign in." });
  }
});

app.post("/api/admin/login", async (req, res) => {
  try {
    const cleanEmail = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!cleanEmail || !password) {
      return res.status(400).json({ ok: false, error: "Email and password are required." });
    }

    const adminDoc = await AdminModel.findOne({ email: cleanEmail });
    if (!adminDoc || !verifyPassword(password, adminDoc.passwordHash)) {
      return res.status(401).json({
        ok: false,
        error: "Invalid admin email or password.",
      });
    }

    return res.json({
      ok: true,
      admin: {
        email: adminDoc.email,
        name: adminDoc.name || "StayNest Admin",
        role: adminDoc.role || "Owner",
      },
    });
  } catch (err) {
    console.error("Admin login error:", err);
    return res.status(500).json({ ok: false, error: "Failed to sign in as admin." });
  }
});

app.post("/api/reservations", async (req, res) => {
  try {
    const payload = req.body || {};
    if (!payload.ref || !payload.room || !payload.checkIn || !payload.checkOut) {
      return res.status(400).json({ ok: false, error: "Missing required reservation fields." });
    }

    const created = await ReservationModel.create({
      ...payload,
      userEmail: String(payload.guest?.email || payload.userEmail || "").trim().toLowerCase(),
    });

    if (created.userEmail) {
      await UserModel.updateOne(
        { email: created.userEmail },
        {
          $inc: {
            stays: 1,
            nights: Number(created.nights) || 1,
            spend: Number(created.total) || 0,
          },
        }
      );
    }

    return res.status(201).json({ ok: true, reservation: created.toObject() });
  } catch (err) {
    console.error("Create reservation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to create reservation." });
  }
});

app.patch("/api/reservations/:ref", async (req, res) => {
  try {
    const { ref } = req.params;
    const updated = await ReservationModel.findOneAndUpdate(
      { ref },
      { $set: req.body || {} },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ ok: false, error: "Reservation not found." });
    }

    return res.json({ ok: true, reservation: updated });
  } catch (err) {
    console.error("Update reservation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to update reservation." });
  }
});

app.delete("/api/reservations/:ref", async (req, res) => {
  try {
    const { ref } = req.params;
    await ReservationModel.deleteOne({ ref });
    return res.json({ ok: true });
  } catch (err) {
    console.error("Delete reservation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to delete reservation." });
  }
});
