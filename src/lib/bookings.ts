import { formatHourLabel, formatSlotDate, getTodayIstDate } from '@/lib/ground-availability';
import { supabase } from '@/lib/supabase';

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export type Booking = {
  id: string;
  code: string;
  slotDate: string;
  startHour: number;
  durationHours: number;
  status: BookingStatus;
};

export type UserBookings = {
  upcoming: Booking[];
  previous: Booking[];
};

export type CancelBookingResult = { ok: true } | { ok: false; message: string };

type BookingRow = {
  id: string;
  booking_code: string;
  slot_date: string;
  start_hour: number;
  duration_hours: number;
  status: string;
};

export const GROUND_NAME = 'Thiruvegappura Panchayat Ground';

// India Standard Time has no daylight saving, so a fixed +05:30 offset is
// sufficient to derive IST slot instants on any device timezone.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const CANCELLATION_WINDOW_MS = 12 * 60 * 60 * 1000;

function isBookingStatus(value: string): value is BookingStatus {
  return value === 'upcoming' || value === 'completed' || value === 'cancelled';
}

function parseIsoDate(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  return { year, month, day };
}

function getSlotStartDate(slotDate: string, startHour: number) {
  const parts = parseIsoDate(slotDate);
  if (!parts) {
    return null;
  }

  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, startHour, 0, 0) - IST_OFFSET_MS
  );
}

function addDaysToIsoDate(isoDate: string, days: number) {
  const parts = parseIsoDate(isoDate);
  if (!parts) {
    return isoDate;
  }

  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days))
    .toISOString()
    .slice(0, 10);
}

export function formatBookingTimeRange(startHour: number, durationHours = 1) {
  const endHour = (startHour + Math.max(1, durationHours)) % 24;

  return `${formatHourLabel(startHour)} – ${formatHourLabel(endHour)}`;
}

export function formatBookingDuration(durationHours: number) {
  return `${durationHours} ${durationHours === 1 ? 'Hour' : 'Hours'}`;
}

export function formatBookingDateLine(booking: Booking) {
  return `${formatSlotDate(booking.slotDate)} • ${formatBookingDuration(booking.durationHours)}`;
}

export function formatPreviousBookingLine(booking: Booking) {
  return `${formatBookingTimeRange(booking.startHour, booking.durationHours)} • ${formatSlotDate(booking.slotDate)}`;
}

export function canCancelBooking(
  booking: Pick<Booking, 'slotDate' | 'startHour'>,
  now = Date.now()
) {
  const start = getSlotStartDate(booking.slotDate, booking.startHour);

  if (!start) {
    return false;
  }

  return start.getTime() - now >= CANCELLATION_WINDOW_MS;
}

export function formatNextMatchHint(booking: Booking) {
  const today = getTodayIstDate();
  const tomorrow = addDaysToIsoDate(today, 1);
  const dayLabel =
    booking.slotDate === today
      ? 'Today'
      : booking.slotDate === tomorrow
        ? 'Tomorrow'
        : formatSlotDate(booking.slotDate);

  return `Next match: ${dayLabel}, ${formatHourLabel(booking.startHour)}`;
}

export async function fetchUserBookings(): Promise<UserBookings> {
  const { data, error } = await supabase
    .from('bookings')
    .select('id, booking_code, slot_date, start_hour, duration_hours, status')
    .order('slot_date', { ascending: true })
    .order('start_hour', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const rows = Array.isArray(data) ? (data as BookingRow[]) : [];
  const now = Date.now();
  const upcoming: Booking[] = [];
  const previous: Booking[] = [];

  for (const row of rows) {
    if (
      typeof row?.id !== 'string' ||
      typeof row?.booking_code !== 'string' ||
      typeof row?.slot_date !== 'string' ||
      !Number.isInteger(row?.start_hour) ||
      !Number.isInteger(row?.duration_hours) ||
      typeof row?.status !== 'string' ||
      !isBookingStatus(row.status)
    ) {
      continue;
    }

    const start = getSlotStartDate(row.slot_date, row.start_hour);
    if (!start) {
      continue;
    }

    // An un-cancelled booking whose slot already started counts as completed.
    const status: BookingStatus =
      row.status === 'upcoming' && start.getTime() <= now ? 'completed' : row.status;

    const booking: Booking = {
      id: row.id,
      code: row.booking_code,
      slotDate: row.slot_date,
      startHour: row.start_hour,
      durationHours: row.duration_hours,
      status,
    };

    if (status === 'upcoming') {
      upcoming.push(booking);
    } else {
      previous.push(booking);
    }
  }

  const startTime = (booking: Booking) =>
    getSlotStartDate(booking.slotDate, booking.startHour)?.getTime() ?? 0;

  upcoming.sort((a, b) => startTime(a) - startTime(b));
  previous.sort((a, b) => startTime(b) - startTime(a));

  return { upcoming, previous };
}

export async function cancelBooking(bookingId: string): Promise<CancelBookingResult> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('id', bookingId)
    .eq('status', 'upcoming')
    .select('id');

  if (error) {
    return {
      ok: false,
      message: 'Unable to cancel this booking right now. Please try again.',
    };
  }

  if (!Array.isArray(data) || data.length === 0) {
    return {
      ok: false,
      message:
        'This booking can no longer be cancelled online. Cancellations close 12 hours before the start time.',
    };
  }

  return { ok: true };
}
