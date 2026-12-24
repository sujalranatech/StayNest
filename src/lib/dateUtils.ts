export function formatLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTomorrowIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return formatLocalIso(d);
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
  if (startDate < tomorrow) {
    return "Check-in date must be tomorrow or later (past dates and today cannot be booked).";
  }
  if (endDate <= startDate) {
    return "Check-out date must be after the check-in date.";
  }
  return null;
}
