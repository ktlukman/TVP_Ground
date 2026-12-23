import type { UserProfile } from '@/lib/auth';

export function getDisplayName(profile: UserProfile | null) {
  const name = profile?.fullName?.trim().replace(/\s+/g, ' ');

  if (name) {
    return name;
  }

  if (profile?.email) {
    const localPart = profile.email.split('@')[0];
    if (localPart) {
      return localPart;
    }
  }

  return 'Player';
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return 'P';
  }

  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';

  return `${first}${last}`.toUpperCase() || 'P';
}

export function formatMobileNumber(mobile: string) {
  const trimmed = mobile.trim();

  if (!trimmed) {
    return '';
  }

  const digits = trimmed.replace(/\D/g, '');

  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }

  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  return trimmed;
}
