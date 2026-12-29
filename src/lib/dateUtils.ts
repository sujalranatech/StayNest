export function formatLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTomorrowIso(): string {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return addDaysToIso(today, 1);
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addDaysToIso(isoDate: string, days: number): string {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setHours(0, 0, 0, 0);
    fallback.setDate(fallback.getDate() + days);
    return formatLocalIso(fallback);
  }
  base.setDate(base.getDate() + days);
  return formatLocalIso(base);
}

export function validateBookingDates(startDate: string, endDate: string): string | null {
  const tomorrow = getTomorrowIso();
  if (!startDate || !endDate) {
    return "Please select both check-in and check-out dates.";
  }
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) return 'Select valid stay dates.';
  if ((Date.parse(endDate) - Date.parse(startDate)) / 86400000 > 90) return 'A stay can be at most 90 nights.';
  if (startDate < tomorrow) {
    return "Check-in date must be tomorrow or later (past dates and today cannot be booked).";
  }
  if (endDate <= startDate) {
    return "Check-out date must be after the check-in date.";
  }
  return null;
}
