import type { Session } from '@supabase/supabase-js';

import { applySession, invokeAuthAction, type AuthActionResult } from '@/lib/auth';
import { getSlotStartDate } from '@/lib/bookings';
import { setRememberSession, supabase } from '@/lib/supabase';

export type AdminBookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type AdminApprovalStatus = 'pending' | 'approved';
export type AdminCancelledBy = 'resident' | 'admin';

export type AdminBooking = {
  id: string;
  code: string;
  residentName: string;
  mobile: string | null;
  email: string | null;
  slotDate: string;
  startHour: number;
  durationHours: number;
  status: AdminBookingStatus;
  dbStatus: 'upcoming' | 'completed' | 'cancelled';
  approvalStatus: AdminApprovalStatus;
  cancelledBy: AdminCancelledBy | null;
  cancellationReason: string | null;
  createdAt: string;
  cancelledAt: string | null;
};

export type AdminActionResult = { ok: true } | { ok: false; message: string };

export type AdminBlockMaintenanceInput = {
  slotDate: string;
  startHour: number;
  note?: string | null;
};

export type AdminBlockMaintenanceResult = { ok: true } | { ok: false; message: string };

export type AdminConfigureResult =
  | { ok: true; session: Session | null; username: string }
  | { ok: false; message: string };

export type AdminSetupStatusResult =
  | { ok: true; configured: boolean; username: string | null }
  | { ok: false; message: string };

type AdminBookingRow = {
  id: string;
  booking_code: string;
  user_id: string | null;
  full_name: string | null;
  mobile: string | null;
  email: string | null;
  slot_date: string;
  start_hour: number;
  duration_hours: number;
  status: string;
  approval_status: string | null;
  cancelled_by: string | null;
  cancellation_reason: string | null;
  created_at: string;
  cancelled_at: string | null;
};

type RpcErrorLike = {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
};

const ADMIN_USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/;

function isRawBookingStatus(value: string): value is AdminBooking['dbStatus'] {
  return value === 'upcoming' || value === 'completed' || value === 'cancelled';
}

function mapAdminBookingRow(row: AdminBookingRow, now: number): AdminBooking | null {
  if (
    typeof row?.id !== 'string' ||
    typeof row?.booking_code !== 'string' ||
    typeof row?.slot_date !== 'string' ||
    !Number.isInteger(row?.start_hour) ||
    !Number.isInteger(row?.duration_hours) ||
    typeof row?.status !== 'string' ||
    !isRawBookingStatus(row.status)
  ) {
    return null;
  }

  const start = getSlotStartDate(row.slot_date, row.start_hour);
  if (!start) {
    return null;
  }

  const approvalStatus: AdminApprovalStatus =
    row.approval_status === 'pending' ? 'pending' : 'approved';

  let status: AdminBookingStatus;
  if (row.status === 'cancelled') {
    status = 'cancelled';
  } else if (row.status === 'completed' || start.getTime() <= now) {
    status = 'completed';
  } else if (approvalStatus === 'pending') {
    status = 'pending';
  } else {
    status = 'confirmed';
  }

  return {
    id: row.id,
    code: row.booking_code,
    residentName:
      typeof row.full_name === 'string' && row.full_name.trim()
        ? row.full_name.trim()
        : 'Resident',
    mobile: typeof row.mobile === 'string' && row.mobile ? row.mobile : null,
    email: typeof row.email === 'string' && row.email ? row.email : null,
    slotDate: row.slot_date,
    startHour: row.start_hour,
    durationHours: row.duration_hours,
    status,
    dbStatus: row.status,
    approvalStatus,
    cancelledBy:
      row.cancelled_by === 'admin'
        ? 'admin'
        : row.cancelled_by === 'resident'
          ? 'resident'
          : null,
    cancellationReason:
      typeof row.cancellation_reason === 'string' && row.cancellation_reason.trim()
        ? row.cancellation_reason.trim()
        : null,
    createdAt: typeof row.created_at === 'string' ? row.created_at : '',
    cancelledAt: typeof row.cancelled_at === 'string' ? row.cancelled_at : null,
  };
}

function mapAdminRpcError(error: RpcErrorLike) {
  const text = `${error.code ?? ''} ${error.message ?? ''} ${error.details ?? ''} ${error.hint ?? ''}`;

  if (text.includes('ADMIN_REQUIRED') || error.code === '42501') {
    return 'Your admin session has expired. Please sign in again.';
  }
  if (text.includes('BOOKING_NOT_PENDING')) {
    return 'This booking is no longer pending approval.';
  }
  if (text.includes('BOOKING_NOT_CANCELLABLE')) {
    return 'This booking can no longer be cancelled because its slot has already started.';
  }
  if (text.includes('SLOT_BOOKED')) {
    return 'This slot is already booked by a resident and cannot be blocked.';
  }
  if (text.includes('SLOT_IN_PAST')) {
    return 'This slot has already started. Please choose a later slot.';
  }
  if (text.includes('INVALID_SLOT')) {
    return 'The selected slot is invalid. Please choose another slot.';
  }
  if (text.includes('INVALID_REASON')) {
    return 'Cancellation reason must be 300 characters or fewer.';
  }
  if (text.includes('INVALID_NOTE')) {
    return 'Maintenance note must be 200 characters or fewer.';
  }

  return 'Unable to update right now. Please try again.';
}

export async function fetchAdminBookings(): Promise<AdminBooking[]> {
  const { data, error } = await supabase.rpc('admin_list_bookings');

  if (error) {
    const text = `${error.code ?? ''} ${error.message ?? ''} ${error.details ?? ''}`;
    if (text.includes('ADMIN_REQUIRED') || error.code === '42501') {
      throw new Error('ADMIN_REQUIRED');
    }
    throw new Error('Unable to load bookings.');
  }

  const rows = Array.isArray(data) ? (data as AdminBookingRow[]) : [];
  const now = Date.now();
  const bookings: AdminBooking[] = [];

  for (const row of rows) {
    const booking = mapAdminBookingRow(row, now);
    if (booking) {
      bookings.push(booking);
    }
  }

  return bookings;
}

export async function approveAdminBooking(bookingId: string): Promise<AdminActionResult> {
  try {
    const { data, error } = await supabase.rpc('admin_approve_booking', {
      p_booking_id: bookingId,
    });

    if (error) {
      return { ok: false, message: mapAdminRpcError(error) };
    }

    if (!Array.isArray(data) || data.length === 0) {
      return {
        ok: false,
        message: 'This booking is no longer pending approval.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the server. Please check your internet connection and try again.',
    };
  }
}

export async function cancelAdminBooking(
  bookingId: string,
  reason?: string
): Promise<AdminActionResult> {
  const cleanReason = reason?.trim() ?? '';

  if (cleanReason.length > 300) {
    return {
      ok: false,
      message: 'Cancellation reason must be 300 characters or fewer.',
    };
  }

  try {
    const { data, error } = await supabase.rpc('admin_cancel_booking', {
      p_booking_id: bookingId,
      p_reason: cleanReason || null,
    });

    if (error) {
      return { ok: false, message: mapAdminRpcError(error) };
    }

    if (!Array.isArray(data) || data.length === 0) {
      return {
        ok: false,
        message: 'This booking can no longer be cancelled because its slot has already started.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the server. Please check your internet connection and try again.',
    };
  }
}

export async function blockMaintenanceSlot(
  input: AdminBlockMaintenanceInput
): Promise<AdminBlockMaintenanceResult> {
  const cleanNote = input.note?.trim() ?? '';

  if (cleanNote.length > 200) {
    return {
      ok: false,
      message: 'Maintenance note must be 200 characters or fewer.',
    };
  }

  try {
    const { data, error } = await supabase.rpc('admin_block_maintenance_slot', {
      p_slot_date: input.slotDate,
      p_start_hour: input.startHour,
      p_note: cleanNote || null,
    });

    if (error) {
      return { ok: false, message: mapAdminRpcError(error) };
    }

    if (!Array.isArray(data) || data.length === 0) {
      return {
        ok: false,
        message: 'Unable to block this slot right now. Please try again.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the server. Please check your internet connection and try again.',
    };
  }
}

export async function fetchIsAdmin() {
  try {
    const { data, error } = await supabase.rpc('is_admin');
    if (error) {
      return false;
    }
    return data === true;
  } catch {
    return false;
  }
}

export async function loginAdmin(params: {
  username: string;
  password: string;
}): Promise<AuthActionResult> {
  const result = await invokeAuthAction({
    action: 'admin_login',
    username: params.username.trim(),
    password: params.password,
  });

  if (!result.ok) {
    return result;
  }

  await setRememberSession(true);
  const session = await applySession(result.data.session ?? null);

  if (!session) {
    return {
      ok: false,
      message: 'Unable to start your admin session. Please try again.',
    };
  }

  const isAdmin = await fetchIsAdmin();
  if (!isAdmin) {
    await supabase.auth.signOut({ scope: 'local' });
    return {
      ok: false,
      message: 'This account does not have admin access.',
    };
  }

  return { ok: true, session };
}

export async function configureAdminCredentials(params: {
  username: string;
  password: string;
}): Promise<AdminConfigureResult> {
  const username = params.username.trim().toLowerCase();

  if (!ADMIN_USERNAME_PATTERN.test(username)) {
    return {
      ok: false,
      message:
        'Username must be 3–32 characters using lowercase letters, numbers, dots, underscores, or hyphens.',
    };
  }

  if (params.password.length < 6 || params.password.length > 72) {
    return {
      ok: false,
      message: 'Admin password must be at least 6 characters.',
    };
  }

  const result = await invokeAuthAction({
    action: 'admin_configure',
    username,
    password: params.password,
  });

  if (!result.ok) {
    return result;
  }

  const savedUsername = result.data.admin?.username ?? username;
  let session: Session | null = null;

  if (result.data.session) {
    await setRememberSession(true);
    session = await applySession(result.data.session);
  } else {
    // Keep the current session's metadata in sync when renaming the admin.
    try {
      await supabase.auth.updateUser({
        data: { role: 'admin', username: savedUsername },
      });
    } catch {
      // The credentials were already saved; metadata sync is best-effort.
    }
  }

  return { ok: true, session, username: savedUsername };
}

export async function fetchAdminSetupStatus(): Promise<AdminSetupStatusResult> {
  const result = await invokeAuthAction({ action: 'admin_status' });

  if (!result.ok) {
    return result;
  }

  return {
    ok: true,
    configured: result.data.configured === true,
    username: result.data.admin?.username ?? null,
  };
}

export function getAdminUsernameFromSession(session: Session | null) {
  const metadata = session?.user.user_metadata ?? {};
  const username = metadata.username;
  return typeof username === 'string' && username.trim() ? username.trim() : null;
}
