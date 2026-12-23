import { supabase } from '@/lib/supabase';

export type SlotStatus = 'available' | 'booked' | 'maintenance' | 'unavailable' | 'past';

export type SlotAvailability = {
  startHour: number;
  status: SlotStatus;
};

export type TodayAvailability = {
  date: string;
  slots: SlotAvailability[];
};

export type DayAvailability = TodayAvailability;

export type DayAvailabilityCounts = {
  available: number;
  booked: number;
  maintenance: number;
  unavailable: number;
  past: number;
};

export type PeriodAvailabilitySummary = {
  openCount: number;
  openText: string;
  detail: string;
};

type AvailabilityRow = {
  slot_date: string;
  start_hour: number;
  status: string;
};

const SLOT_STATUSES: readonly SlotStatus[] = [
  'available',
  'booked',
  'maintenance',
  'unavailable',
  'past',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;
const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function isSlotStatus(value: string): value is SlotStatus {
  return (SLOT_STATUSES as readonly string[]).includes(value);
}

function parseAvailabilityRows(data: unknown): TodayAvailability {
  const rows = Array.isArray(data) ? (data as AvailabilityRow[]) : [];
  const slots: SlotAvailability[] = [];
  let date: string | null = null;

  for (const row of rows) {
    if (
      typeof row?.slot_date !== 'string' ||
      !Number.isInteger(row?.start_hour) ||
      typeof row?.status !== 'string' ||
      !isSlotStatus(row.status)
    ) {
      continue;
    }

    date ??= row.slot_date;
    if (row.slot_date !== date) {
      continue;
    }

    slots.push({ startHour: row.start_hour, status: row.status });
  }

  if (!date || slots.length === 0) {
    throw new Error('Ground availability is not available right now.');
  }

  slots.sort((a, b) => a.startHour - b.startHour);

  return { date, slots };
}

export async function fetchTodayAvailability(): Promise<TodayAvailability> {
  const { data, error } = await supabase.rpc('get_today_ground_availability');

  if (error) {
    throw new Error(error.message);
  }

  return parseAvailabilityRows(data);
}

export async function fetchDayAvailability(isoDate: string): Promise<DayAvailability> {
  const { data, error } = await supabase.rpc('get_ground_availability_for_date', {
    p_slot_date: isoDate,
  });

  if (error) {
    throw new Error(error.message);
  }

  return parseAvailabilityRows(data);
}

export function countDayAvailability(slots: SlotAvailability[]): DayAvailabilityCounts {
  const counts: DayAvailabilityCounts = {
    available: 0,
    booked: 0,
    maintenance: 0,
    unavailable: 0,
    past: 0,
  };

  for (const slot of slots) {
    counts[slot.status] += 1;
  }

  return counts;
}

// India Standard Time has no daylight saving, so a fixed +05:30 offset is
// sufficient for deriving today's date on any device timezone.
export function getTodayIstDate() {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;

  return new Date(Date.now() + istOffsetMs).toISOString().slice(0, 10);
}

export function formatSlotDate(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return isoDate;
  }

  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  return `${WEEKDAYS[weekday]}, ${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

export function formatSlotDateShort(isoDate: string) {
  return formatSlotDate(isoDate).replace(/ \d{4}$/, '');
}

export function formatMonthYear(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);

  if (month < 1 || month > 12) {
    return isoDate;
  }

  return `${MONTHS_FULL[month - 1]} ${year}`;
}

export function getDayOfMonthLabel(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  return String(Number(match[3]));
}

export function getMonthShortLabel(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    return isoDate;
  }

  return MONTHS[month - 1];
}

export function getWeekdayShortLabel(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return isoDate;
  }

  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

export function addDaysToIsoDate(isoDate: string, days: number) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function formatHourLabel(hour24: number) {
  const hour = ((hour24 % 24) + 24) % 24;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;

  return `${hour12}:00 ${suffix}`;
}

export function summarizePeriod(
  slots: SlotAvailability[],
  fromHour: number,
  toHour: number,
  verb: 'available' | 'open' = 'available'
): PeriodAvailabilitySummary {
  const periodSlots = slots.filter(
    (slot) => slot.startHour >= fromHour && slot.startHour <= toHour
  );
  const availableHours = periodSlots
    .filter((slot) => slot.status === 'available')
    .map((slot) => slot.startHour)
    .sort((a, b) => a - b);

  const openCount = availableHours.length;
  const openText = `${openCount} ${openCount === 1 ? 'Slot' : 'Slots'} Open`;

  if (openCount === 0) {
    const allPast =
      periodSlots.length > 0 && periodSlots.every((slot) => slot.status === 'past');

    return {
      openCount,
      openText,
      detail: allPast ? 'All slots passed for today' : 'No slots available',
    };
  }

  if (periodSlots.length > 0 && openCount === periodSlots.length) {
    return {
      openCount,
      openText,
      detail: `${formatHourLabel(fromHour)} – ${formatHourLabel(toHour + 1)} ${verb}`,
    };
  }

  const groups: number[][] = [];

  for (const hour of availableHours) {
    const current = groups[groups.length - 1];

    if (current && hour === current[current.length - 1] + 1) {
      current.push(hour);
    } else {
      groups.push([hour]);
    }
  }

  const parts = groups.map((group) => {
    if (group.length === 1) {
      return formatHourLabel(group[0]);
    }
    if (group.length === 2) {
      return `${formatHourLabel(group[0])}, ${formatHourLabel(group[1])}`;
    }
    return `${formatHourLabel(group[0])} – ${formatHourLabel(group[group.length - 1] + 1)}`;
  });

  return {
    openCount,
    openText,
    detail: `${parts.join(', ')} ${verb}`,
  };
}
