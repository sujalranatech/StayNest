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

function getSigningSecret() {
  return process.env.AUTH_SECRET || process.env.MONGODB_URI || "staynest-dev-secret";
}

function signToken(payload, ttlSeconds = 60 * 60 * 24 * 7) {
  const body = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(body)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expected = crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7).trim();
  return "";
}

function requireAdmin(req, res, next) {
  const claims = verifyToken(extractBearerToken(req));
  if (!claims || claims.type !== "admin") {
    return res.status(401).json({ ok: false, error: "Admin authentication required." });
  }
  req.adminClaims = claims;
  next();
}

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
        coupons: stateDoc.coupons || [],
        reviews: stateDoc.reviews || [],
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
      coupons: payload.coupons || [],
      reviews: payload.reviews || [],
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

app.put("/api/state", requireAdmin, async (req, res) => {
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
      "coupons",
      "reviews",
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

    const token = signToken({ type: "guest", email: userDoc.email });
    return res.status(201).json({ ok: true, user: toPublicUser(userDoc), token });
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

    const token = signToken({ type: "guest", email: userDoc.email });
    return res.json({ ok: true, user: toPublicUser(userDoc), token });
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

    const admin = {
      email: adminDoc.email,
      name: adminDoc.name || "StayNest Admin",
      role: adminDoc.role || "Owner",
    };
    const token = signToken({ type: "admin", email: admin.email, role: admin.role });
    return res.json({ ok: true, admin, token });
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

    let chosenUnit = String(payload.roomUnit || "101");

    // Prevent double-booking the same roomUnit for overlapping dates.
    const conflict = await ReservationModel.findOne({
      roomUnit: chosenUnit,
      status: { $ne: "Cancelled" },
      checkIn: { $lt: payload.checkOut },
      checkOut: { $gt: payload.checkIn },
    }).lean();

    if (conflict) {
      const stateDoc = await AppStateModel.findById(STATE_ID).lean();
      const candidateUnits = Array.isArray(stateDoc?.roomUnits)
        ? stateDoc.roomUnits.filter(
            (u) =>
              u.type?.toLowerCase() === String(payload.room).toLowerCase() &&
              u.status !== "ooo"
          )
        : [];

      let freeUnit = null;
      for (const unit of candidateUnits) {
        const unitBusy = await ReservationModel.findOne({
          roomUnit: unit.number,
          status: { $ne: "Cancelled" },
          checkIn: { $lt: payload.checkOut },
          checkOut: { $gt: payload.checkIn },
        }).lean();
        if (!unitBusy) {
          freeUnit = unit.number;
          break;
        }
      }

      if (!freeUnit) {
        return res.status(409).json({
          ok: false,
          error: "All units for this suite are already booked for the selected dates.",
        });
      }
      chosenUnit = freeUnit;
    }

    const created = await ReservationModel.create({
      ...payload,
      roomUnit: chosenUnit,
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

app.post("/api/reservations/:ref/pay", async (req, res) => {
  try {
    const { ref } = req.params;
    const { paymentMethod = "Razorpay", paymentId = "" } = req.body || {};
    const updated = await ReservationModel.findOneAndUpdate(
      { ref },
      {
        $set: {
          status: "Confirmed",
          paymentStatus: "Paid",
          paymentMethod,
          paymentId,
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ ok: false, error: "Reservation not found." });
    }
    return res.json({ ok: true, reservation: updated });
  } catch (err) {
    console.error("Pay reservation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to update payment status." });
  }
});

app.post("/api/reservations/:ref/cancel", async (req, res) => {
  try {
    const { ref } = req.params;
    const existing = await ReservationModel.findOne({ ref }).lean();
    if (!existing) {
      return res.status(404).json({ ok: false, error: "Reservation not found." });
    }
    const update = {
      status: "Cancelled",
      ...(existing.paymentStatus === "Paid"
        ? { paymentStatus: "Refunded", refundStatus: "Refunded" }
        : { refundStatus: "None" }),
    };
    const updated = await ReservationModel.findOneAndUpdate(
      { ref },
      { $set: update },
      { returnDocument: "after" }
    ).lean();

    return res.json({ ok: true, reservation: updated });
  } catch (err) {
    console.error("Cancel reservation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to cancel reservation." });
  }
});

app.patch("/api/reservations/:ref", requireAdmin, async (req, res) => {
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

app.delete("/api/reservations/:ref", requireAdmin, async (req, res) => {
  try {
    const { ref } = req.params;
    await ReservationModel.deleteOne({ ref });
    return res.json({ ok: true });
  } catch (err) {
    console.error("Delete reservation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to delete reservation." });
  }
});

app.post("/api/payments/create-order", async (req, res) => {
  try {
    const amountInRupees = Number(req.body?.amount || 0);
    const currency = String(req.body?.currency || "INR");
    const receipt = String(req.body?.receipt || `rcpt_${Date.now()}`);

    if (!amountInRupees || amountInRupees <= 0) {
      return res.status(400).json({ ok: false, error: "Valid amount is required." });
    }

    const amountPaise = Math.round(amountInRupees * 100);
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({ amount: amountPaise, currency, receipt }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(502).json({
          ok: false,
          error: rzpData?.error?.description || "Failed to create Razorpay order.",
        });
      }
      return res.json({
        ok: true,
        mode: "live",
        orderId: rzpData.id,
        amount: rzpData.amount,
        currency: rzpData.currency,
        keyId,
      });
    }

    return res.json({
      ok: true,
      mode: "sandbox",
      orderId: `order_sandbox_${Date.now()}`,
      amount: amountPaise,
      currency,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return res.status(500).json({ ok: false, error: "Failed to initialize payment order." });
  }
});

app.post("/api/payments/verify", async (req, res) => {
  try {
    const {
      ref,
      razorpay_order_id = "",
      razorpay_payment_id = "",
      razorpay_signature = "",
      paymentMethod = "Razorpay",
    } = req.body || {};

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (keySecret && razorpay_order_id && razorpay_signature) {
      const expectedSig = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const a = Buffer.from(String(razorpay_signature));
      const b = Buffer.from(expectedSig);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(400).json({ ok: false, error: "Invalid payment signature." });
      }
    }

    if (ref) {
      await ReservationModel.findOneAndUpdate(
        { ref },
        {
          $set: {
            status: "Confirmed",
            paymentStatus: "Paid",
            paymentMethod,
            paymentId: razorpay_payment_id || `pay_${Date.now()}`,
          },
        }
      );
    }

    return res.json({ ok: true, verified: true });
  } catch (err) {
    console.error("Payment verify error:", err);
    return res.status(500).json({ ok: false, error: "Failed to verify payment." });
  }
});

app.post("/api/upload", requireAdmin, async (req, res) => {
  try {
    const { dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ ok: false, error: "Image data is required." });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

    if (cloudName && uploadPreset) {
      const form = new URLSearchParams();
      form.append("file", dataUrl);
      form.append("upload_preset", uploadPreset);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: form }
      );
      const uploadData = await uploadRes.json();
      if (uploadRes.ok && uploadData.secure_url) {
        return res.json({ ok: true, url: uploadData.secure_url, provider: "cloudinary" });
      }
    }

    return res.json({ ok: true, url: dataUrl, provider: "inline" });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({ ok: false, error: "Failed to process image upload." });
  }
});

app.get("/api/availability", async (req, res) => {
  try {
    const checkIn = String(req.query?.checkIn || "").trim();
    const checkOut = String(req.query?.checkOut || "").trim();
    if (!checkIn || !checkOut) {
      return res.json({ ok: true, bookedUnits: [], bookedByRoom: {} });
    }

    const overlapping = await ReservationModel.find({
      status: { $ne: "Cancelled" },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    }).lean();

    const bookedUnits = overlapping.map((r) => r.roomUnit).filter(Boolean);
    const bookedByRoom = {};
    for (const r of overlapping) {
      const key = String(r.room || "");
      if (key) {
        bookedByRoom[key] = (bookedByRoom[key] || 0) + 1;
      }
    }

    return res.json({ ok: true, bookedUnits, bookedByRoom });
  } catch (err) {
    console.error("Availability error:", err);
    return res.status(500).json({ ok: false, error: "Failed to check availability." });
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    const { hotelSlug, guestName, guestEmail, rating, comment } = req.body || {};
    if (!hotelSlug || !guestName || !comment) {
      return res.status(400).json({ ok: false, error: "Hotel, name, and review comment are required." });
    }

    const review = {
      id: `rev-${Date.now()}`,
      hotelSlug: String(hotelSlug).trim(),
      guestName: String(guestName).trim(),
      guestEmail: String(guestEmail || "").trim().toLowerCase(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      comment: String(comment).trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      approved: true,
    };

    await AppStateModel.findByIdAndUpdate(
      STATE_ID,
      { $push: { reviews: { $each: [review], $position: 0 } } },
      { upsert: true }
    );

    return res.status(201).json({ ok: true, review });
  } catch (err) {
    console.error("Review error:", err);
    return res.status(500).json({ ok: false, error: "Failed to save review." });
  }
});

app.post("/api/reservations/:ref/email", async (req, res) => {
  try {
    const { ref } = req.params;
    const reservation = await ReservationModel.findOne({ ref }).lean();
    if (!reservation) {
      return res.status(404).json({ ok: false, error: "Reservation not found." });
    }

    const toEmail = reservation.guest?.email || reservation.userEmail;
    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.EMAIL_FROM || "Nivasa Concierge <concierge@nivasa.com>";

    if (!toEmail) {
      return res.json({ ok: true, sent: false, reason: "No guest email on reservation." });
    }

    const subject = `Nivasa Booking Confirmed · ${reservation.ref}`;
    const html = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1f241f;">
        <h2>Reservation Confirmed — ${reservation.ref}</h2>
        <p>Dear ${reservation.guest?.name || "Guest"},</p>
        <p>Thank you for choosing <strong>Nivasa</strong>. Here are your stay details:</p>
        <ul>
          <li><strong>Suite:</strong> ${reservation.room} (Unit ${reservation.roomUnit})</li>
          <li><strong>Check-in:</strong> ${reservation.checkIn} (2:00 PM)</li>
          <li><strong>Check-out:</strong> ${reservation.checkOut} (11:00 AM)</li>
          <li><strong>Nights:</strong> ${reservation.nights}</li>
          <li><strong>Total Paid:</strong> ₹${Number(reservation.total || 0).toLocaleString("en-IN")}</li>
          <li><strong>Cancellation Policy:</strong> ${reservation.cancellationPolicy || "Free cancellation up to 48 hours before check-in."}</li>
        </ul>
      </div>
    `;

    if (resendKey) {
      const mailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject,
          html,
        }),
      });
      if (mailRes.ok) {
        return res.json({ ok: true, sent: true, to: toEmail });
      }
    }

    return res.json({ ok: true, sent: false, preview: { to: toEmail, subject } });
  } catch (err) {
    console.error("Email confirmation error:", err);
    return res.status(500).json({ ok: false, error: "Failed to process confirmation email." });
  }
});
