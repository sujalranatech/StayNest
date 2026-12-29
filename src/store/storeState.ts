import {
  ATTRACTIONS as INITIAL_ATTRACTIONS,
  CITIES as INITIAL_CITIES,
  FACILITIES as INITIAL_FACILITIES,
  HERO_SLIDES as INITIAL_HERO_SLIDES,
  HOTELS as INITIAL_HOTELS,
  NOTABLE_LUXURIES as INITIAL_LUXURIES,
  ROOMS as INITIAL_ROOMS,
  STATS as INITIAL_STATS,
  type AttractionData,
  type CityData,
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
  roomUnits?: string[];
  roomsCount?: number;
  userEmail?: string;
  hotelSlug?: string;
  roomSlug?: string;
  pricingVersion?: number;
  subtotal?: number;
  taxes?: number;
  holdExpiresAt?: string;
  emailStatus?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  status: ReservationStatus;
  paymentStatus?: PaymentStatus;
  refundStatus?: "None" | "Pending" | "Refunded" | "Failed";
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
  reservationRef?: string;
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
  expectedTotal?: number;
  adminBooking?: boolean;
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
  hotels: HotelData[];
  rooms: RoomData[];
  heroSlides: HeroSlide[];
  stats: StatItem[];
  facilities: FacilityData[];
  attractions: AttractionData[];
  cities: CityData[];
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

export function createInitialState(): DormstelAppState {
  const roomUnits: AdminRoomUnit[] = INITIAL_ROOMS.flatMap((rm, idx) => {
    const floorNum = idx + 1;
    return [
      {
        number: `${floorNum}01`,
        floor: `Property ${floorNum}`,
        type: rm.name,
        slug: rm.slug,
        status: "clean" as const,
      },
      {
        number: `${floorNum}02`,
        floor: `Property ${floorNum}`,
        type: rm.name,
        slug: rm.slug,
        status: "clean" as const,
      },
    ];
  });

  const reservations: AdminReservation[] = [];

  const guests: AdminGuest[] = [];

  const activity: ActivityEvent[] = [];

  const notifications: NotificationItem[] = [];

  const settings: PropertySettings = {
    profileName: "Sujal Rana",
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
  };

  const siteContent: SiteContent = {
    phone: "+91 9712925916 | +91 9712925588",
    email: "concierge@nivasa.com",
    footerAddress:
      "NIVASA — VADODARA · JAMBUGHODA · EKTA NAGAR · GODHRA, GUJARAT, INDIA",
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

  const reviews: GuestReview[] = [];

  return {
    currentUser: null,
    hotels: INITIAL_HOTELS,
    rooms: INITIAL_ROOMS,
    heroSlides: INITIAL_HERO_SLIDES,
    stats: INITIAL_STATS,
    facilities: INITIAL_FACILITIES,
    attractions: INITIAL_ATTRACTIONS,
    cities: INITIAL_CITIES,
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


export interface AdminSessionUser { email: string; name: string; role: string; requiresPasswordChange?: boolean }
