/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { clearAdminToken, setAdminToken, stayNestApi } from "../lib/api";
import {
  ATTRACTIONS as INITIAL_ATTRACTIONS,
  FACILITIES as INITIAL_FACILITIES,
  HERO_SLIDES as INITIAL_HERO_SLIDES,
  HOTELS as INITIAL_HOTELS,
  NOTABLE_LUXURIES as INITIAL_LUXURIES,
  ROOMS as INITIAL_ROOMS,
  STATS as INITIAL_STATS,
  type AttractionData,
  type FacilityData,
  type HeroSlide,
  type HotelData,
  type RoomData,
} from "../data/dormstelData";

export type ReservationStatus = "Confirmed" | "Checked in" | "Checked out" | "Pending" | "Cancelled";
export type PaymentStatus = "Paid" | "Unpaid" | "Refunded";
export type RoomHousekeepingStatus = "clean" | "dirty" | "inspecting" | "occupied" | "ooo";

export interface AdminReservation {
  ref: string;
  guest: { name: string; sub: string; email?: string; phone?: string };
  room: string;
  roomUnit: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  status: ReservationStatus;
  paymentStatus?: PaymentStatus;
  refundStatus?: "None" | "Pending" | "Refunded";
  discountCode?: string;
  discountAmount?: number;
  cancellationPolicy?: string;
  paymentMethod?: string;
  paymentId?: string;
  total: number;
  remark?: string;
}

export interface CouponCode {
  code: string;
  discountPct: number;
  minNights: number;
  active: boolean;
  label: string;
}

export interface GuestReview {
  id: string;
  hotelSlug: string;
  guestName: string;
  guestEmail?: string;
  rating: number;
  comment: string;
  createdAt: string;
  approved: boolean;
}

export interface AdminRoomUnit {
  number: string;
  floor: string;
  type: string;
  slug: string;
  status: RoomHousekeepingStatus;
  guest?: string;
  note?: string;
  assignee?: string;
}

export interface AdminGuest {
  id: string;
  guest: { name: string; sub: string };
  phone: string;
  country: string;
  tier: "Platinum" | "Gold" | "Silver" | "Member";
  stays: number;
  nights: number;
  spend: number;
  since: string;
  tags: string[];
}

export interface ActivityEvent {
  id: string;
  title: string;
  detail: string;
  time: string;
  tone: "info" | "success" | "warning" | "danger";
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  unread: boolean;
}

export interface PropertySettings {
  profileName: string;
  profileEmail: string;
  profileRole: string;
  language: string;
  propertyName: string;
  currency: string;
  checkInTime: string;
  checkOutTime: string;
  notifyBookings: boolean;
  notifyHousekeeping: boolean;
  notifyReviews: boolean;
  notifyReports: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  useExternalRazorpay?: boolean;
}

export interface StatItem {
  number: string;
  desc: string;
}

export interface LuxuryItem {
  label: string;
  to: string;
}

export interface SiteContent {
  phone: string;
  email: string;
  footerAddress: string;
  aboutSubtitle: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutSince: string;
  aboutExperience: string;
}

export interface NewBookingInput {
  hotelName: string;
  roomName: string;
  roomPrice?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  emergencyContact?: string;
  startDate: string;
  endDate: string;
  roomsCount?: number;
  discountCode?: string;
  discountAmount?: number;
  remark?: string;
}

export interface GuestUser {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  emergencyContact?: string;
  city?: string;
}

export interface RegisteredUser extends GuestUser {
  password: string;
}

export interface DormstelAppState {
  currentUser: GuestUser | null;
  registeredUsers: RegisteredUser[];
  hotels: HotelData[];
  rooms: RoomData[];
  heroSlides: HeroSlide[];
  stats: StatItem[];
  facilities: FacilityData[];
  attractions: AttractionData[];
  luxuries: LuxuryItem[];
  coupons?: CouponCode[];
  reviews?: GuestReview[];
  siteContent: SiteContent;
  roomUnits: AdminRoomUnit[];
  reservations: AdminReservation[];
  guests: AdminGuest[];
  activity: ActivityEvent[];
  notifications: NotificationItem[];
  settings: PropertySettings;
}

const STORAGE_KEY = "staynest_app_state_v2";

function addDaysIso(offsetDays: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function diffNights(startIso: string, endIso: string): number {
  const s = new Date(startIso).getTime();
  const e = new Date(endIso).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
}

function createInitialState(): DormstelAppState {
  const roomUnits: AdminRoomUnit[] = [
    { number: "101", floor: "Floor 1 · Canopy", type: "Forest Canopy Suite", slug: "forest-canopy-suite", status: "occupied", guest: "Patel" },
    { number: "102", floor: "Floor 1 · Canopy", type: "Forest Canopy Suite", slug: "forest-canopy-suite", status: "clean" },
    { number: "103", floor: "Floor 1 · Canopy", type: "Timberline Courtyard Room", slug: "timberline-courtyard-room", status: "dirty", assignee: "Ramesh" },
    { number: "104", floor: "Floor 1 · Canopy", type: "Timberline Courtyard Room", slug: "timberline-courtyard-room", status: "inspecting", assignee: "Kiran" },
    { number: "201", floor: "Floor 2 · Lakehouse", type: "Lakeside Horizon Loft", slug: "lakeside-horizon-loft", status: "occupied", guest: "Mehta" },
    { number: "202", floor: "Floor 2 · Lakehouse", type: "Lakeside Horizon Loft", slug: "lakeside-horizon-loft", status: "clean" },
    { number: "203", floor: "Floor 2 · Lakehouse", type: "Lakeside Horizon Loft", slug: "lakeside-horizon-loft", status: "dirty", assignee: "Suresh" },
    { number: "204", floor: "Floor 2 · Lakehouse", type: "Lakeside Horizon Loft", slug: "lakeside-horizon-loft", status: "ooo", note: "AC servicing" },
    { number: "301", floor: "Floor 3 · Villas", type: "Sandstone Garden Villa", slug: "sandstone-garden-villa", status: "occupied", guest: "Nair" },
    { number: "302", floor: "Floor 3 · Villas", type: "Sandstone Garden Villa", slug: "sandstone-garden-villa", status: "clean" },
    { number: "303", floor: "Floor 3 · Villas", type: "Sandstone Garden Villa", slug: "sandstone-garden-villa", status: "clean" },
    { number: "304", floor: "Floor 3 · Villas", type: "Sandstone Garden Villa", slug: "sandstone-garden-villa", status: "dirty", assignee: "Kiran" },
  ];

  const reservations: AdminReservation[] = [
    {
      ref: "SN-2810",
      guest: { name: "Aarav Patel", sub: "Direct", email: "aarav.patel@example.com", phone: "+91 98250 11223" },
      room: "Forest Canopy Suite",
      roomUnit: "101",
      checkIn: addDaysIso(-1),
      checkOut: addDaysIso(2),
      nights: 3,
      status: "Checked in",
      total: 14400,
    },
    {
      ref: "SN-2811",
      guest: { name: "Riya Mehta", sub: "Booking.com", email: "riya.mehta@example.com", phone: "+91 98791 44556" },
      room: "Lakeside Horizon Loft",
      roomUnit: "201",
      checkIn: addDaysIso(0),
      checkOut: addDaysIso(2),
      nights: 2,
      status: "Checked in",
      total: 7800,
    },
    {
      ref: "SN-2812",
      guest: { name: "Priya Nair", sub: "Direct", email: "priya.nair@example.com", phone: "+91 99099 77889" },
      room: "Sandstone Garden Villa",
      roomUnit: "301",
      checkIn: addDaysIso(0),
      checkOut: addDaysIso(4),
      nights: 4,
      status: "Checked in",
      total: 24800,
    },
    {
      ref: "SN-2813",
      guest: { name: "Kabir Shah", sub: "MakeMyTrip", email: "kabir.shah@example.com", phone: "+91 97129 25900" },
      room: "Sandstone Garden Villa",
      roomUnit: "302",
      checkIn: addDaysIso(1),
      checkOut: addDaysIso(3),
      nights: 2,
      status: "Pending",
      total: 12400,
    },
    {
      ref: "SN-2814",
      guest: { name: "Neha Joshi", sub: "Goibibo", email: "neha.joshi@example.com", phone: "+91 98240 66112" },
      room: "Lakeside Horizon Loft",
      roomUnit: "202",
      checkIn: addDaysIso(2),
      checkOut: addDaysIso(5),
      nights: 3,
      status: "Confirmed",
      total: 11700,
    },
    {
      ref: "SN-2815",
      guest: { name: "Vikram Desai", sub: "Direct", email: "vikram.d@example.com", phone: "+91 98980 33221" },
      room: "Timberline Courtyard Room",
      roomUnit: "103",
      checkIn: addDaysIso(3),
      checkOut: addDaysIso(7),
      nights: 4,
      status: "Pending",
      total: 12800,
    },
  ];

  const guests: AdminGuest[] = [
    {
      id: "g-1",
      guest: { name: "Priya Nair", sub: "priya.nair@example.com" },
      phone: "+91 99099 77889",
      country: "India",
      tier: "Platinum",
      stays: 7,
      nights: 22,
      spend: 42800,
      since: "Jan 2025",
      tags: ["VIP", "Direct"],
    },
    {
      id: "g-2",
      guest: { name: "Aarav Patel", sub: "aarav.patel@example.com" },
      phone: "+91 98250 11223",
      country: "India",
      tier: "Gold",
      stays: 4,
      nights: 12,
      spend: 18500,
      since: "Mar 2025",
      tags: ["Direct", "Long stay"],
    },
    {
      id: "g-3",
      guest: { name: "Riya Mehta", sub: "riya.mehta@example.com" },
      phone: "+91 98791 44556",
      country: "India",
      tier: "Silver",
      stays: 2,
      nights: 5,
      spend: 10495,
      since: "Jun 2025",
      tags: ["Corporate"],
    },
    {
      id: "g-4",
      guest: { name: "Kabir Shah", sub: "kabir.shah@example.com" },
      phone: "+91 97129 25900",
      country: "India",
      tier: "Member",
      stays: 1,
      nights: 2,
      spend: 4598,
      since: "Dec 2025",
      tags: ["New"],
    },
  ];

  const activity: ActivityEvent[] = [
    { id: "a-1", title: "Priya Nair checked in", detail: "Villa 301 · Sandstone Garden Villa", time: "10 mins ago", tone: "success" },
    { id: "a-2", title: "New pending reservation", detail: "Kabir Shah · SN-2813 (Sandstone Garden Villa)", time: "38 mins ago", tone: "warning" },
    { id: "a-3", title: "Suite 104 under inspection", detail: "Assigned to Kiran", time: "1 hr ago", tone: "info" },
    { id: "a-4", title: "Loft 204 marked Out of Order", detail: "AC servicing", time: "3 hrs ago", tone: "danger" },
  ];

  const notifications: NotificationItem[] = [
    { id: "n-1", title: "Pending booking SN-2813 awaits confirmation", time: "38m ago", unread: true },
    { id: "n-2", title: "Rooms 103 & 203 marked dirty", time: "1h ago", unread: true },
  ];

  const settings: PropertySettings = {
    profileName: "Nivasa Patel",
    profileEmail: "concierge@nivasa.com",
    profileRole: "General Manager",
    language: "en",
    propertyName: "Nivasa",
    currency: "INR",
    checkInTime: "14",
    checkOutTime: "11",
    notifyBookings: true,
    notifyHousekeeping: true,
    notifyReviews: false,
    notifyReports: true,
    razorpayKeyId: "rzp_test_1DP5mmOlF5G5ag",
    razorpayKeySecret: "",
    useExternalRazorpay: false,
  };

  const siteContent: SiteContent = {
    phone: "+91 9712925916 | +91 9712925588",
    email: "concierge@nivasa.com",
    footerAddress:
      "NIVASA — CURATED STAYS & SANCTUARIES · COORG · UDAIPUR · RISHIKESH",
    aboutSubtitle: "ABOUT US",
    aboutTitle: "Nivasa Curated Stays",
    aboutDescription:
      "Nivasa is a collection of quiet-luxury sanctuaries crafted for travelers who value calm architecture, warm natural materials, and thoughtful hospitality. From forest-canopy suites to serene lakeside lofts, every Nivasa property pairs restful design with attentive 24-hour concierge service.",
    aboutSince: "SINCE 2025",
    aboutExperience: "1+ YEAR",
  };

  const coupons: CouponCode[] = [
    { code: "NIVASA10", discountPct: 10, minNights: 1, active: true, label: "10% off direct website bookings" },
    { code: "LONGSTAY15", discountPct: 15, minNights: 3, active: true, label: "15% off stays of 3+ nights" },
  ];

  const reviews: GuestReview[] = [
    {
      id: "rev-1",
      hotelSlug: "staynest-sanctuary",
      guestName: "Priya Nair",
      rating: 5,
      comment: "Peaceful forest views, spotless suite, and super attentive concierge.",
      createdAt: "2026-12-12",
      approved: true,
    },
    {
      id: "rev-2",
      hotelSlug: "staynest-lakehouse",
      guestName: "Aarav Patel",
      rating: 5,
      comment: "Waking up by the lake was unforgettable. Smooth check-in and great breakfast.",
      createdAt: "2026-12-18",
      approved: true,
    },
  ];

  return {
    currentUser: null,
    registeredUsers: [],
    hotels: INITIAL_HOTELS,
    rooms: INITIAL_ROOMS,
    heroSlides: INITIAL_HERO_SLIDES,
    stats: INITIAL_STATS,
    facilities: INITIAL_FACILITIES,
    attractions: INITIAL_ATTRACTIONS,
    luxuries: INITIAL_LUXURIES,
    coupons,
    reviews,
    siteContent,
    roomUnits,
    reservations,
    guests,
    activity,
    notifications,
    settings,
  };
}

function loadState(): DormstelAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as DormstelAppState;
    if (!parsed || !Array.isArray(parsed.rooms) || !Array.isArray(parsed.hotels)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export interface AdminSessionUser {
  email: string;
  name: string;
  role: string;
}

const ADMIN_SESSION_KEY = "staynest_admin_session_v1";

function loadAdminSession(): AdminSessionUser | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdminSessionUser) : null;
  } catch {
    return null;
  }
}

interface DormstelStoreContextValue {
  state: DormstelAppState;
  adminUser: AdminSessionUser | null;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  loginGuest: (user: GuestUser) => void;
  registerGuest: (user: RegisteredUser) => Promise<void>;
  authenticateGuest: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutGuest: () => void;
  addBooking: (input: NewBookingInput) => AdminReservation;
  markReservationPaid: (ref: string, method: string, paymentId: string) => void;
  deleteReservation: (ref: string) => void;
  updateReservationStatus: (ref: string, status: ReservationStatus) => void;
  cycleRoomUnitStatus: (roomNumber: string) => void;
  updateRoomPrice: (slug: string, newPrice: number) => void;
  addHotel: (hotel: HotelData) => void;
  updateHotel: (slug: string, partial: Partial<HotelData>) => void;
  updateHotels: (hotels: HotelData[]) => void;
  deleteHotel: (slug: string) => void;
  addRoom: (room: RoomData) => void;
  updateRoom: (slug: string, partial: Partial<RoomData>) => void;
  updateRooms: (rooms: RoomData[]) => void;
  deleteRoom: (slug: string) => void;
  updateHeroSlides: (slides: HeroSlide[]) => void;
  updateStats: (stats: StatItem[]) => void;
  updateFacilities: (facilities: FacilityData[]) => void;
  updateAttractions: (attractions: AttractionData[]) => void;
  updateLuxuries: (luxuries: LuxuryItem[]) => void;
  updateCoupons: (coupons: CouponCode[]) => void;
  updateReviews: (reviews: GuestReview[]) => void;
  addReview: (review: Omit<GuestReview, "id" | "createdAt" | "approved">) => Promise<void>;
  updateSiteContent: (partial: Partial<SiteContent>) => void;
  updateSettings: (partial: Partial<PropertySettings>) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const DormstelStoreContext = createContext<DormstelStoreContextValue | null>(null);

export function DormstelStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DormstelAppState>(loadState);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(loadAdminSession);
  const dbReadyRef = useRef(false);
  const skipNextSyncRef = useRef(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Bootstrap from MongoDB Atlas on initial mount (seed once if empty).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await stayNestApi.bootstrap();
        if (cancelled || !res.ok) return;

        if (!res.initialized) {
          const initial = createInitialState();
          await stayNestApi.seed({
            hotels: initial.hotels,
            rooms: initial.rooms,
            heroSlides: initial.heroSlides,
            stats: initial.stats,
            facilities: initial.facilities,
            attractions: initial.attractions,
            luxuries: initial.luxuries,
            coupons: initial.coupons || [],
            reviews: initial.reviews || [],
            siteContent: initial.siteContent,
            roomUnits: initial.roomUnits,
            guests: initial.guests,
            activity: initial.activity,
            notifications: initial.notifications,
            settings: initial.settings,
            reservations: initial.reservations,
          });
          dbReadyRef.current = true;
          skipNextSyncRef.current = false;
          return;
        }

        if (res.state) {
          const remote = res.state as Partial<DormstelAppState>;
          skipNextSyncRef.current = true;
          setState((prev) => ({
            ...prev,
            hotels: Array.isArray(remote.hotels) && remote.hotels.length ? remote.hotels : prev.hotels,
            rooms: Array.isArray(remote.rooms) && remote.rooms.length ? remote.rooms : prev.rooms,
            heroSlides:
              Array.isArray(remote.heroSlides) && remote.heroSlides.length
                ? remote.heroSlides
                : prev.heroSlides,
            stats: Array.isArray(remote.stats) && remote.stats.length ? remote.stats : prev.stats,
            facilities:
              Array.isArray(remote.facilities) && remote.facilities.length
                ? remote.facilities
                : prev.facilities,
            attractions:
              Array.isArray(remote.attractions) && remote.attractions.length
                ? remote.attractions
                : prev.attractions,
            luxuries:
              Array.isArray(remote.luxuries) && remote.luxuries.length ? remote.luxuries : prev.luxuries,
            coupons: Array.isArray(remote.coupons) ? remote.coupons : prev.coupons,
            reviews: Array.isArray(remote.reviews) ? remote.reviews : prev.reviews,
            siteContent: remote.siteContent ? { ...prev.siteContent, ...remote.siteContent } : prev.siteContent,
            roomUnits:
              Array.isArray(remote.roomUnits) && remote.roomUnits.length ? remote.roomUnits : prev.roomUnits,
            guests: Array.isArray(remote.guests) ? remote.guests : prev.guests,
            activity: Array.isArray(remote.activity) ? remote.activity : prev.activity,
            notifications: Array.isArray(remote.notifications) ? remote.notifications : prev.notifications,
            settings: remote.settings ? { ...prev.settings, ...remote.settings } : prev.settings,
            reservations: Array.isArray(remote.reservations) ? remote.reservations : prev.reservations,
          }));
          dbReadyRef.current = true;
        }
      } catch {
        // Offline / local fallback: continue using localStorage
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced sync of CMS/admin/operations state to MongoDB.
  useEffect(() => {
    if (!dbReadyRef.current) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      stayNestApi
        .saveState({
          hotels: state.hotels,
          rooms: state.rooms,
          heroSlides: state.heroSlides,
          stats: state.stats,
          facilities: state.facilities,
          attractions: state.attractions,
          luxuries: state.luxuries,
          coupons: state.coupons || [],
          reviews: state.reviews || [],
          siteContent: state.siteContent,
          roomUnits: state.roomUnits,
          guests: state.guests,
          activity: state.activity,
          notifications: state.notifications,
          settings: state.settings,
        })
        .catch(() => {
          // ignore network errors in offline mode
        });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [
    state.hotels,
    state.rooms,
    state.heroSlides,
    state.stats,
    state.facilities,
    state.attractions,
    state.luxuries,
    state.coupons,
    state.reviews,
    state.siteContent,
    state.roomUnits,
    state.guests,
    state.activity,
    state.notifications,
    state.settings,
  ]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const loginGuest = useCallback((user: GuestUser) => {
    const fullName = `${user.firstName} ${user.lastName}`.trim() || "Guest";
    setState((prev) => {
      const existingIdx = prev.guests.findIndex(
        (g) => g.guest.sub.toLowerCase() === user.email.toLowerCase()
      );
      const nextGuests = [...prev.guests];
      if (existingIdx >= 0) {
        const existing = nextGuests[existingIdx];
        nextGuests[existingIdx] = {
          ...existing,
          guest: { name: fullName, sub: user.email },
          phone: user.phone || existing.phone,
          country: user.city || existing.country,
        };
      } else {
        nextGuests.unshift({
          id: `g-${Date.now()}`,
          guest: { name: fullName, sub: user.email },
          phone: user.phone,
          country: user.city || "India",
          tier: "Member",
          stays: 0,
          nights: 0,
          spend: 0,
          since: "Dec 2026",
          tags: ["Registered"],
        });
      }

      const nextActivity: ActivityEvent = {
        id: `a-${Date.now()}`,
        title: `Guest logged in: ${fullName}`,
        detail: `${user.email} · ${user.phone}`,
        time: "Just now",
        tone: "info",
      };

      return {
        ...prev,
        currentUser: user,
        guests: nextGuests,
        activity: [nextActivity, ...prev.activity].slice(0, 12),
      };
    });
  }, []);

  const registerGuest = useCallback(async (user: RegisteredUser) => {
    const fullName = `${user.firstName} ${user.lastName}`.trim() || "Guest";
    const { password, ...publicUser } = user;

    try {
      await stayNestApi.register({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        emergencyContact: user.emergencyContact || "",
        city: user.city || "",
        password,
      });
    } catch {
      // Fallback to local storage if backend is unreachable
    }

    setState((prev) => {
      const existingCredIdx = (prev.registeredUsers || []).findIndex(
        (u) => u.email.toLowerCase() === user.email.toLowerCase()
      );
      const nextRegistered = [...(prev.registeredUsers || [])];
      if (existingCredIdx >= 0) {
        nextRegistered[existingCredIdx] = { ...user, password };
      } else {
        nextRegistered.unshift({ ...user, password });
      }

      const existingIdx = prev.guests.findIndex(
        (g) => g.guest.sub.toLowerCase() === user.email.toLowerCase()
      );
      const nextGuests = [...prev.guests];
      if (existingIdx >= 0) {
        const existing = nextGuests[existingIdx];
        nextGuests[existingIdx] = {
          ...existing,
          guest: { name: fullName, sub: user.email },
          phone: user.phone || existing.phone,
          country: user.city || existing.country,
        };
      } else {
        nextGuests.unshift({
          id: `g-${Date.now()}`,
          guest: { name: fullName, sub: user.email },
          phone: user.phone,
          country: user.city || "India",
          tier: "Member",
          stays: 0,
          nights: 0,
          spend: 0,
          since: "Dec 2026",
          tags: ["Registered"],
        });
      }

      const nextActivity: ActivityEvent = {
        id: `a-${Date.now()}`,
        title: `New guest registered: ${fullName}`,
        detail: `${user.email} · ${user.phone}`,
        time: "Just now",
        tone: "success",
      };

      return {
        ...prev,
        currentUser: publicUser,
        registeredUsers: nextRegistered,
        guests: nextGuests,
        activity: [nextActivity, ...prev.activity].slice(0, 12),
      };
    });
  }, []);

  const authenticateGuest = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await stayNestApi.login(email, password);
        if (res && typeof res.ok === "boolean") {
          if (!res.ok) {
            return {
              ok: false,
              error: res.error || "Invalid email or password. Please register below.",
            };
          }
          if (res.user) {
            loginGuest(res.user as unknown as GuestUser);
            return { ok: true };
          }
        }
      } catch {
        // Fallback to local credentials when backend is unreachable
      }

      const list = state.registeredUsers || [];
      const found = list.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!found) {
        return {
          ok: false,
          error: "No account found for this email. Please register below.",
        };
      }
      if (found.password !== password) {
        return { ok: false, error: "Incorrect password. Please try again." };
      }
      const { password: _pw, ...publicUser } = found;
      void _pw;
      loginGuest(publicUser);
      return { ok: true };
    },
    [state.registeredUsers, loginGuest]
  );

  const logoutGuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
    }));
  }, []);

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await stayNestApi.adminLogin(email, password);
        if (res.ok && res.admin) {
          if (res.token) setAdminToken(res.token);
          setAdminUser(res.admin);
          try {
            localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(res.admin));
          } catch {
            // ignore storage errors
          }
          return { ok: true };
        }
        return { ok: false, error: res.error || "Invalid admin email or password." };
      } catch {
        return { ok: false, error: "Unable to reach authentication server." };
      }
    },
    []
  );

  const logoutAdmin = useCallback(() => {
    clearAdminToken();
    setAdminUser(null);
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const addBooking = useCallback((input: NewBookingInput): AdminReservation => {
    const fullName = [input.firstName, input.middleName, input.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();
    const refNum = `SN-${Math.floor(2820 + Math.random() * 700)}`;
    const nights = diffNights(input.startDate, input.endDate);

    let createdReservation!: AdminReservation;

    setState((prev) => {
      const matchedRoom =
        prev.rooms.find((r) => r.name.toLowerCase() === input.roomName.toLowerCase()) ||
        prev.rooms[0];
      const availableUnit =
        prev.roomUnits.find((u) => u.slug === matchedRoom.slug && u.status === "clean") ||
        prev.roomUnits.find((u) => u.slug === matchedRoom.slug) ||
        prev.roomUnits[0];

      const roomsQty = Math.max(1, input.roomsCount || 1);
      const total = nights * matchedRoom.price * roomsQty;

      createdReservation = {
        ref: refNum,
        guest: {
          name: fullName || "Guest",
          sub: "Direct Website",
          email: input.email,
          phone: input.phone,
        },
        room: matchedRoom.name,
        roomUnit: availableUnit.number,
        checkIn: input.startDate,
        checkOut: input.endDate,
        nights,
        status: "Pending",
        paymentStatus: "Unpaid",
        refundStatus: "None",
        discountCode: input.discountCode || "",
        discountAmount: input.discountAmount || 0,
        cancellationPolicy: "Free cancellation up to 48 hours before check-in.",
        total: Math.max(0, total - (input.discountAmount || 0)),
        remark: input.remark,
      };

      const existingGuestIdx = prev.guests.findIndex(
        (g) => g.guest.sub.toLowerCase() === input.email.toLowerCase()
      );
      const nextGuests = [...prev.guests];
      if (existingGuestIdx >= 0) {
        const g = nextGuests[existingGuestIdx];
        nextGuests[existingGuestIdx] = {
          ...g,
          stays: g.stays + 1,
          nights: g.nights + nights,
          spend: g.spend + total,
        };
      } else {
        nextGuests.unshift({
          id: `g-${Date.now()}`,
          guest: { name: fullName || "Guest", sub: input.email },
          phone: input.phone,
          country: "India",
          tier: "Member",
          stays: 1,
          nights,
          spend: total,
          since: "Dec 2026",
          tags: ["Website", "New"],
        });
      }

      const nextActivity: ActivityEvent = {
        id: `a-${Date.now()}`,
        title: `New booking ${refNum}`,
        detail: `${fullName} · ${matchedRoom.name} (${nights} nights)`,
        time: "Just now",
        tone: "warning",
      };

      const nextNotification: NotificationItem = {
        id: `n-${Date.now()}`,
        title: `New website booking ${refNum} from ${fullName}`,
        time: "Just now",
        unread: true,
      };

      return {
        ...prev,
        reservations: [createdReservation, ...prev.reservations],
        guests: nextGuests,
        activity: [nextActivity, ...prev.activity].slice(0, 12),
        notifications: [nextNotification, ...prev.notifications].slice(0, 8),
      };
    });

    stayNestApi
      .createReservation({
        ...createdReservation,
        hotelName: input.hotelName,
        userEmail: input.email,
      })
      .catch(() => {
        // ignore offline errors
      });

    return createdReservation;
  }, []);

  const markReservationPaid = useCallback(
    (ref: string, method: string, paymentId: string) => {
      setState((prev) => {
        const target = prev.reservations.find((r) => r.ref === ref);
        const nextReservations = prev.reservations.map((r) =>
          r.ref === ref
            ? {
                ...r,
                status: r.status === "Pending" ? ("Confirmed" as const) : r.status,
                paymentStatus: "Paid" as const,
                paymentMethod: method,
                paymentId,
              }
            : r
        );

        const nextActivity: ActivityEvent = {
          id: `a-${Date.now()}`,
          title: `Payment received for ${ref}`,
          detail: `${method} · ${paymentId}${target ? ` · ₹${target.total.toLocaleString("en-IN")}` : ""}`,
          time: "Just now",
          tone: "success",
        };

        const nextNotification: NotificationItem = {
          id: `n-${Date.now()}`,
          title: `Payment confirmed for ${ref} via ${method}`,
          time: "Just now",
          unread: true,
        };

        return {
          ...prev,
          reservations: nextReservations,
          activity: [nextActivity, ...prev.activity].slice(0, 12),
          notifications: [nextNotification, ...prev.notifications].slice(0, 8),
        };
      });

      stayNestApi
        .payReservation(ref, method, paymentId)
        .then(() => {
          stayNestApi.sendBookingEmail(ref).catch(() => {});
        })
        .catch(() => {});
    },
    []
  );

  const deleteReservation = useCallback((ref: string) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((r) => r.ref !== ref),
    }));
    stayNestApi.deleteReservation(ref).catch(() => {});
  }, []);

  const updateReservationStatus = useCallback((ref: string, status: ReservationStatus) => {
    setState((prev) => {
      const target = prev.reservations.find((r) => r.ref === ref);
      const nextReservations = prev.reservations.map((r) =>
        r.ref === ref ? { ...r, status } : r
      );

      let nextUnits = prev.roomUnits;
      if (target) {
        if (status === "Checked in") {
          nextUnits = prev.roomUnits.map((u) =>
            u.number === target.roomUnit
              ? { ...u, status: "occupied", guest: target.guest.name.split(" ").slice(-1)[0] }
              : u
          );
        } else if (status === "Checked out") {
          nextUnits = prev.roomUnits.map((u) =>
            u.number === target.roomUnit
              ? { ...u, status: "dirty", guest: undefined, assignee: "Kiran" }
              : u
          );
        }
      }

      const nextActivity: ActivityEvent = {
        id: `a-${Date.now()}`,
        title: `${ref} marked ${status}`,
        detail: target ? `${target.guest.name} · Room ${target.roomUnit}` : ref,
        time: "Just now",
        tone: status === "Cancelled" ? "danger" : status === "Checked in" ? "success" : "info",
      };

      return {
        ...prev,
        reservations: nextReservations,
        roomUnits: nextUnits,
        activity: [nextActivity, ...prev.activity].slice(0, 12),
      };
    });
    if (status === "Cancelled") {
      stayNestApi.cancelReservation(ref).catch(() => {});
    } else {
      stayNestApi.updateReservation(ref, { status }).catch(() => {});
    }
  }, []);

  const cycleRoomUnitStatus = useCallback((roomNumber: string) => {
    const order: RoomHousekeepingStatus[] = ["dirty", "inspecting", "clean", "occupied", "ooo"];
    setState((prev) => ({
      ...prev,
      roomUnits: prev.roomUnits.map((u) => {
        if (u.number !== roomNumber) return u;
        const idx = order.indexOf(u.status);
        const nextStatus = order[(idx + 1) % order.length];
        return {
          ...u,
          status: nextStatus,
          guest: nextStatus === "occupied" ? u.guest || "Guest" : undefined,
          note: nextStatus === "ooo" ? u.note || "Maintenance" : undefined,
        };
      }),
    }));
  }, []);

  const updateRoomPrice = useCallback((slug: string, newPrice: number) => {
    const safePrice = Math.max(100, Math.round(newPrice));
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.slug === slug
          ? {
              ...r,
              price: safePrice,
              priceFormatted: `₹ ${safePrice} /night`,
              priceDisplay: `₹${safePrice.toLocaleString("en-IN")} / night`,
            }
          : r
      ),
    }));
  }, []);

  const addHotel = useCallback((hotel: HotelData) => {
    setState((prev) => ({
      ...prev,
      hotels: [...prev.hotels, hotel],
      activity: [
        {
          id: `a-${Date.now()}`,
          title: `Hotel added: ${hotel.name}`,
          detail: hotel.location,
          time: "Just now",
          tone: "success" as const,
        },
        ...prev.activity,
      ].slice(0, 12),
    }));
  }, []);

  const updateHotel = useCallback((slug: string, partial: Partial<HotelData>) => {
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.map((h) => (h.slug === slug ? { ...h, ...partial } : h)),
    }));
  }, []);

  const updateHotels = useCallback((hotels: HotelData[]) => {
    setState((prev) => ({ ...prev, hotels }));
  }, []);

  const deleteHotel = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.filter((h) => h.slug !== slug),
    }));
  }, []);

  const addRoom = useCallback((room: RoomData) => {
    setState((prev) => ({
      ...prev,
      rooms: [...prev.rooms, room],
      activity: [
        {
          id: `a-${Date.now()}`,
          title: `Room added: ${room.name}`,
          detail: `${room.hotelName} · ${room.priceDisplay}`,
          time: "Just now",
          tone: "success" as const,
        },
        ...prev.activity,
      ].slice(0, 12),
    }));
  }, []);

  const updateRoom = useCallback((slug: string, partial: Partial<RoomData>) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => {
        if (r.slug !== slug) return r;
        const merged = { ...r, ...partial };
        if (partial.price !== undefined) {
          const p = Math.max(100, Math.round(partial.price));
          merged.price = p;
          merged.priceFormatted = `₹ ${p} /night`;
          merged.priceDisplay = `₹${p.toLocaleString("en-IN")} / night`;
        }
        return merged;
      }),
    }));
  }, []);

  const deleteRoom = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.slug !== slug),
    }));
  }, []);

  const updateRooms = useCallback((rooms: RoomData[]) => {
    setState((prev) => ({
      ...prev,
      rooms: rooms.map((r) => {
        const p = Math.max(100, Math.round(r.price));
        return {
          ...r,
          price: p,
          priceFormatted: `₹ ${p} /night`,
          priceDisplay: `₹${p.toLocaleString("en-IN")} / night`,
        };
      }),
    }));
  }, []);

  const updateHeroSlides = useCallback((heroSlides: HeroSlide[]) => {
    setState((prev) => ({ ...prev, heroSlides }));
  }, []);

  const updateStats = useCallback((stats: StatItem[]) => {
    setState((prev) => ({ ...prev, stats }));
  }, []);

  const updateFacilities = useCallback((facilities: FacilityData[]) => {
    setState((prev) => ({ ...prev, facilities }));
  }, []);

  const updateAttractions = useCallback((attractions: AttractionData[]) => {
    setState((prev) => ({ ...prev, attractions }));
  }, []);

  const updateLuxuries = useCallback((luxuries: LuxuryItem[]) => {
    setState((prev) => ({ ...prev, luxuries }));
  }, []);

  const updateSiteContent = useCallback((partial: Partial<SiteContent>) => {
    setState((prev) => ({
      ...prev,
      siteContent: { ...prev.siteContent, ...partial },
    }));
  }, []);

  const updateCoupons = useCallback((coupons: CouponCode[]) => {
    setState((prev) => ({ ...prev, coupons }));
  }, []);

  const updateReviews = useCallback((reviews: GuestReview[]) => {
    setState((prev) => ({ ...prev, reviews }));
  }, []);

  const addReview = useCallback(
    async (review: Omit<GuestReview, "id" | "createdAt" | "approved">) => {
      const localReview: GuestReview = {
        ...review,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        approved: true,
      };
      setState((prev) => ({
        ...prev,
        reviews: [localReview, ...(prev.reviews || [])],
      }));
      stayNestApi.submitReview(review).catch(() => {});
    },
    []
  );

  const updateSettings = useCallback((partial: Partial<PropertySettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(createInitialState());
  }, []);

  return (
    <DormstelStoreContext.Provider
      value={{
        state,
        adminUser,
        loginAdmin,
        logoutAdmin,
        loginGuest,
        registerGuest,
        authenticateGuest,
        logoutGuest,
        addBooking,
        markReservationPaid,
        deleteReservation,
        updateReservationStatus,
        cycleRoomUnitStatus,
        updateRoomPrice,
        addHotel,
        updateHotel,
        updateHotels,
        deleteHotel,
        addRoom,
        updateRoom,
        updateRooms,
        deleteRoom,
        updateHeroSlides,
        updateStats,
        updateFacilities,
        updateAttractions,
        updateLuxuries,
        updateCoupons,
        updateReviews,
        addReview,
        updateSiteContent,
        updateSettings,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </DormstelStoreContext.Provider>
  );
}

export function useDormstelStore() {
  const ctx = useContext(DormstelStoreContext);
  if (!ctx) {
    throw new Error("useDormstelStore must be used inside DormstelStoreProvider");
  }
  return ctx;
}
