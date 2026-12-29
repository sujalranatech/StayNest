/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ApiError, stayNestApi, type CheckoutConfig, type IntegrationStatus } from '../lib/api';
import { createInitialState, type AdminReservation, type AdminSessionUser, type DormstelAppState, type GuestReview, type GuestUser, type NewBookingInput, type RegisteredUser, type ReservationStatus } from './storeState';
import type { AttractionData, CityData, FacilityData, HeroSlide, HotelData, RoomData } from '../data/dormstelData';
import type { AdminRoomUnit, CouponCode, LuxuryItem, PropertySettings, SiteContent, StatItem } from './storeState';
export * from './storeState';

type AuthResult = { ok: boolean; error?: string };
type SyncStatus = 'idle' | 'saving' | 'saved' | 'error';
interface StoreContextValue {
  state: DormstelAppState; adminUser: AdminSessionUser | null; sessionLoading: boolean; initialized: boolean;
  checkout: CheckoutConfig; integrations: IntegrationStatus | null; syncStatus: SyncStatus; syncError: string; operationError: string;
  clearOperationError: () => void; refreshData: () => Promise<void>; retrySave: () => Promise<boolean>; discardDraft: () => Promise<void>;
  publishChanges: (patch: Partial<DormstelAppState>) => Promise<boolean>; initializeCatalog: () => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<AuthResult>; logoutAdmin: () => Promise<boolean>;
  loginGuest: (user: GuestUser) => Promise<AuthResult>; registerGuest: (user: RegisteredUser) => Promise<AuthResult>;
  authenticateGuest: (email: string, password: string) => Promise<AuthResult>; logoutGuest: () => Promise<boolean>;
  addBooking: (input: NewBookingInput) => Promise<AdminReservation>;
  markReservationPaid: (ref: string, method?: string, paymentId?: string) => Promise<void>;
  updateReservationStatus: (ref: string, status: ReservationStatus) => Promise<boolean>;
  collectPayment: (ref: string) => Promise<boolean>; retryRefund: (ref: string) => Promise<boolean>; recordCashRefund: (ref: string, note: string) => Promise<boolean>;
  cycleRoomUnitStatus: (number: string) => void; updateRoomUnits: (units: AdminRoomUnit[]) => void; updateRoomPrice: (slug: string, price: number) => void;
  addHotel: (hotel: HotelData) => void; updateHotel: (slug: string, partial: Partial<HotelData>) => void; updateHotels: (hotels: HotelData[]) => void; deleteHotel: (slug: string) => void;
  addRoom: (room: RoomData) => void; updateRoom: (slug: string, partial: Partial<RoomData>) => void; updateRooms: (rooms: RoomData[]) => void; deleteRoom: (slug: string) => void;
  updateHeroSlides: (slides: HeroSlide[]) => void; updateStats: (stats: StatItem[]) => void; updateFacilities: (facilities: FacilityData[]) => void;
  updateAttractions: (attractions: AttractionData[]) => void; updateCities: (cities: CityData[]) => void; updateLuxuries: (luxuries: LuxuryItem[]) => void; updateCoupons: (coupons: CouponCode[]) => void;
  updateReviews: (reviews: GuestReview[]) => void; addReview: (review: Omit<GuestReview, 'id' | 'createdAt' | 'approved'> & { reservationRef: string }) => Promise<boolean>;
  updateSiteContent: (partial: Partial<SiteContent>) => void; updateSettings: (partial: Partial<PropertySettings>) => void; markAllNotificationsRead: () => Promise<void>;
}
const StoreContext = createContext<StoreContextValue | null>(null);
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'The operation could not be completed.';

export function DormstelStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(createInitialState);
  const stateRef = useRef(state);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const adminRef = useRef<AdminSessionUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [checkout, setCheckout] = useState<CheckoutConfig>({ mode: 'disabled', onlineAvailable: false });
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [changeVersion, setChangeVersion] = useState(0);
  const revision = useRef(0);
  const pending = useRef<Partial<DormstelAppState>>({});
  const saving = useRef<Promise<boolean> | null>(null);
  const refreshSequence = useRef(0);
  const bookingKeys = useRef(new Map<string, string>());
  const bookingRequests = useRef(new Map<string, Promise<AdminReservation>>());

  const writeState = useCallback((update: (current: DormstelAppState) => DormstelAppState) => {
    const next = update(stateRef.current); stateRef.current = next; setState(next);
  }, []);
  const refreshData = useCallback(async () => {
    const sequence = ++refreshSequence.current;
    try {
      const [catalog, session] = await Promise.all([stayNestApi.bootstrap(), stayNestApi.session()]);
      const adminState = session.admin
        ? await stayNestApi.adminState().catch(() => null)
        : null;
      const guestStays =
        session.user && !session.admin
          ? await stayNestApi.reservations().catch(() => null)
          : null;
      if (sequence !== refreshSequence.current) return;
      adminRef.current = adminState ? session.admin : null;
      setAdminUser(adminState ? session.admin : null);
      setInitialized(catalog.initialized); setCheckout(catalog.initialized && catalog.checkout ? catalog.checkout : { mode: 'disabled', onlineAvailable: false });
      if (adminState?.integrations) setIntegrations(adminState.integrations);
      const remote = adminState?.state || catalog.state;
      if (!Object.keys(pending.current).length) revision.current = remote?.revision || 0;
      writeState(current => ({ ...current, ...remote, ...pending.current, currentUser: session.user,
        reservations: (adminState?.state?.reservations || guestStays?.reservations || []),
        guests: adminState?.state?.guests || [], activity: adminState?.state?.activity || [], notifications: adminState?.state?.notifications || [],
        settings: { ...createInitialState().settings, ...remote?.settings, ...pending.current.settings },
      }));
    } catch (error) {
      setOperationError(errorMessage(error));
    } finally { if (sequence === refreshSequence.current) setSessionLoading(false); }
  }, [writeState]);

  useEffect(() => {
    // Remove the former plaintext-password/private-data cache. Sessions now use HTTP-only cookies.
    for (const key of ['staynest_app_state_v2', 'staynest_admin_session_v1', 'staynest_admin_token_v1']) {
      try { localStorage.removeItem(key); } catch { /* storage can be disabled */ }
    }
    let active = true;
    queueMicrotask(() => { if (active) void refreshData(); });
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void refreshData(); }, 15000);
    const focus = () => { void refreshData(); };
    window.addEventListener('focus', focus);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', focus); };
  }, [refreshData]);

  const stage = useCallback((patch: Partial<DormstelAppState>) => {
    if (!adminRef.current) { setSyncStatus('error'); setSyncError('Sign in as an administrator before editing.'); return false; }
    pending.current = { ...pending.current, ...patch };
    writeState(current => ({ ...current, ...patch }));
    setSyncStatus('saving'); setSyncError(''); setChangeVersion(version => version + 1); return true;
  }, [writeState]);
  const flush = useCallback(async (): Promise<boolean> => {
    if (saving.current) return saving.current;
    if (!Object.keys(pending.current).length) return true;
    if (!adminRef.current) return false;
    const job = (async () => {
      try {
        setSyncStatus('saving');
        while (Object.keys(pending.current).length) {
          const snapshot = { ...pending.current };
          const saved = await stayNestApi.saveState({ ...snapshot, revision: revision.current });
          revision.current = saved.revision;
          for (const key of Object.keys(snapshot) as (keyof DormstelAppState)[]) {
            if (pending.current[key] === snapshot[key]) delete pending.current[key];
          }
        }
        setSyncStatus('saved'); setSyncError(''); return true;
      } catch (error) {
        setSyncStatus('error'); setSyncError(errorMessage(error)); return false;
      } finally { saving.current = null; }
    })();
    saving.current = job; return job;
  }, []);
  useEffect(() => {
    if (!changeVersion) return;
    const timer = window.setTimeout(() => { void flush(); }, 450);
    return () => window.clearTimeout(timer);
  }, [changeVersion, flush]);
  const publishChanges = async (patch: Partial<DormstelAppState>) => stage(patch) ? flush() : false;
  const discardDraft = async () => { if (saving.current) await saving.current; pending.current = {}; setSyncStatus('idle'); setSyncError(''); await refreshData(); };
  const initializeCatalog = async () => {
    try { await stayNestApi.seed(createInitialState()); await refreshData(); setOperationError(''); }
    catch (error) { setOperationError(errorMessage(error)); }
  };
  const loginAdmin = async (email: string, password: string): Promise<AuthResult> => {
    try { const result = await stayNestApi.adminLogin(email, password); adminRef.current = result.admin; setAdminUser(result.admin); await refreshData(); setOperationError(''); return { ok: true }; }
    catch (error) { return { ok: false, error: errorMessage(error) }; }
  };
  const logoutAdmin = async () => {
    if (Object.keys(pending.current).length && !await flush()) return false;
    try { await stayNestApi.logoutAdmin(); pending.current = {}; adminRef.current = null; setAdminUser(null); setSyncStatus('idle'); setSyncError(''); await refreshData(); return true; }
    catch (error) { setOperationError(errorMessage(error)); return false; }
  };
  const guestAuth = async (action: () => Promise<{ user: GuestUser }>): Promise<AuthResult> => {
    try { const result = await action(); writeState(current => ({ ...current, currentUser: result.user })); await refreshData(); setOperationError(''); return { ok: true }; }
    catch (error) { return { ok: false, error: errorMessage(error) }; }
  };
  const authenticateGuest = (email: string, password: string) => guestAuth(() => stayNestApi.login(email, password));
  const registerGuest = (user: RegisteredUser) => guestAuth(() => stayNestApi.register(user));
  const loginGuest = (user: GuestUser) => guestAuth(() => stayNestApi.updateProfile(user));
  const logoutGuest = async () => {
    try { await stayNestApi.logoutGuest(); writeState(current => ({ ...current, currentUser: null, reservations: adminRef.current ? current.reservations : [] })); await refreshData(); return true; }
    catch (error) { setOperationError(errorMessage(error)); return false; }
  };
  const mergeReservation = (reservation: AdminReservation) => writeState(current => ({ ...current, reservations: [reservation, ...current.reservations.filter(r => r.ref !== reservation.ref)] }));
  const addBooking = (input: NewBookingInput): Promise<AdminReservation> => {
    const signature = JSON.stringify(input), existing = bookingRequests.current.get(signature);
    if (existing) return existing;
    const requestKey = bookingKeys.current.get(signature) || crypto.randomUUID(); bookingKeys.current.set(signature, requestKey);
    const job = (async () => {
      try {
        const result = await stayNestApi.createReservation({ hotelName: input.hotelName, roomName: input.roomName, checkIn: input.startDate, checkOut: input.endDate, roomsCount: input.roomsCount || 1, discountCode: input.discountCode || '', remark: input.remark || '', expectedTotal: input.expectedTotal,
          ...(input.adminBooking ? { guest: { firstName: input.firstName, lastName: input.lastName, email: input.email, phone: input.phone, gender: input.gender } } : {}),
        }, requestKey);
        mergeReservation(result.reservation); bookingKeys.current.delete(signature); setOperationError(''); return result.reservation;
      } catch (error) { setOperationError(errorMessage(error)); throw error; }
      finally { bookingRequests.current.delete(signature); }
    })();
    bookingRequests.current.set(signature, job); return job;
  };
  const markReservationPaid = async (ref: string) => {
    // Refresh authoritative server state; never assert a payment based on client callbacks.
    try { mergeReservation((await stayNestApi.reservation(ref)).reservation); } catch (error) { setOperationError(errorMessage(error)); }
  };
  const operation = async (action: () => Promise<{ reservation: AdminReservation }>) => {
    try { mergeReservation((await action()).reservation); setOperationError(''); return true; }
    catch (error) { setOperationError(errorMessage(error)); if (error instanceof ApiError && error.status === 401) void refreshData(); return false; }
  };
  const updateReservationStatus = (ref: string, status: ReservationStatus) => operation(() => status === 'Cancelled' ? stayNestApi.cancelReservation(ref) : stayNestApi.updateReservation(ref, { status }));
  const collectPayment = (ref: string) => operation(() => stayNestApi.collectPayment(ref));
  const retryRefund = (ref: string) => operation(() => stayNestApi.refund(ref));
  const recordCashRefund = (ref: string, note: string) => operation(() => stayNestApi.cashRefund(ref, note));
  const cycleRoomUnitStatus = (number: string) => {
    const order = ['dirty', 'inspecting', 'clean', 'ooo'] as const;
    stage({ roomUnits: stateRef.current.roomUnits.map(unit => {
      if (unit.number !== number || unit.status === 'occupied') return unit;
      return { ...unit, status: order[(order.indexOf(unit.status as typeof order[number]) + 1) % order.length] };
    }) });
  };
  const pricedRooms = (rooms: RoomData[]) => rooms.map(room => ({ ...room, priceFormatted: `₹ ${room.price} /night`, priceDisplay: `₹${room.price.toLocaleString('en-IN')} / night` }));
  const updateRooms = (rooms: RoomData[]) => { stage({ rooms: pricedRooms(rooms) }); };
  const updateRoom = (slug: string, partial: Partial<RoomData>) => updateRooms(stateRef.current.rooms.map(room => room.slug === slug ? { ...room, ...partial } : room));
  const updateRoomPrice = (slug: string, price: number) => updateRoom(slug, { price });
  const addRoom = (room: RoomData) => updateRooms([...stateRef.current.rooms, room]);
  const deleteRoom = (slug: string) => updateRooms(stateRef.current.rooms.filter(room => room.slug !== slug));
  const updateHotels = (hotels: HotelData[]) => { stage({ hotels }); };
  const updateHotel = (slug: string, partial: Partial<HotelData>) => updateHotels(stateRef.current.hotels.map(hotel => hotel.slug === slug ? { ...hotel, ...partial } : hotel));
  const addHotel = (hotel: HotelData) => updateHotels([...stateRef.current.hotels, hotel]);
  const deleteHotel = (slug: string) => updateHotels(stateRef.current.hotels.filter(hotel => hotel.slug !== slug));
  const addReview = async (review: Omit<GuestReview, 'id' | 'createdAt' | 'approved'> & { reservationRef: string }) => {
    try { await stayNestApi.submitReview(review); setOperationError(''); return true; } catch (error) { setOperationError(errorMessage(error)); return false; }
  };
  const markAllNotificationsRead = async () => {
    try { await stayNestApi.markNotificationsRead(); writeState(current => ({ ...current, notifications: current.notifications.map(n => ({ ...n, unread: false })) })); }
    catch (error) { setOperationError(errorMessage(error)); }
  };
  return <StoreContext.Provider value={{ state, adminUser, sessionLoading, initialized, checkout, integrations, syncStatus, syncError, operationError,
    clearOperationError: () => setOperationError(''), refreshData, retrySave: flush, discardDraft, publishChanges, initializeCatalog,
    loginAdmin, logoutAdmin, loginGuest, registerGuest, authenticateGuest, logoutGuest, addBooking, markReservationPaid, updateReservationStatus, collectPayment, retryRefund, recordCashRefund,
    cycleRoomUnitStatus, updateRoomUnits: roomUnits => { stage({ roomUnits }); }, updateRoomPrice, addHotel, updateHotel, updateHotels, deleteHotel, addRoom, updateRoom, updateRooms, deleteRoom,
    updateHeroSlides: heroSlides => { stage({ heroSlides }); }, updateStats: stats => { stage({ stats }); }, updateFacilities: facilities => { stage({ facilities }); },
    updateAttractions: attractions => { stage({ attractions }); }, updateCities: cities => { stage({ cities }); }, updateLuxuries: luxuries => { stage({ luxuries }); }, updateCoupons: coupons => { stage({ coupons }); }, updateReviews: reviews => { stage({ reviews }); }, addReview,
    updateSiteContent: partial => { stage({ siteContent: { ...stateRef.current.siteContent, ...partial } }); }, updateSettings: partial => { stage({ settings: { ...stateRef.current.settings, ...partial } }); }, markAllNotificationsRead,
  }}>{children}</StoreContext.Provider>;
}
export function useDormstelStore() { const context = useContext(StoreContext); if (!context) throw new Error('Missing store provider.'); return context; }
