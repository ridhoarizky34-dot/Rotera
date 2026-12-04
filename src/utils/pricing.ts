import type {RentalDuration} from '../types/rotera';

export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return 'Rp' + safe.toLocaleString('id-ID');
}

export function calculateRentalPrice(basePrice3Days: number, duration: RentalDuration): number {
  if (duration !== 3 && duration !== 7) {
    throw new Error(`Durasi sewa tidak valid: ${String(duration)}. Hanya tersedia 3 atau 7 hari.`);
  }
  return duration === 7 ? Math.round((basePrice3Days * 7) / 3000) * 1000 : basePrice3Days;
}

export function calculateReturnDueDate(startDateIso: string, duration: RentalDuration): string {
  if (duration !== 3 && duration !== 7) {
    throw new Error(`Durasi sewa tidak valid: ${String(duration)}.`);
  }
  const [y, m, d] = startDateIso.slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + duration));
  return date.toISOString().slice(0, 10);
}

export function calculateLateFee(daysLate: number): number {
  const clamped = Math.max(0, Math.floor(daysLate));
  return clamped * 10000;
}

export function formatDateId(dateIso: string): string {
  const [y, m, d] = dateIso.slice(0, 10).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
