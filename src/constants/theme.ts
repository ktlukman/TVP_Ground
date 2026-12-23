/**
 * Design tokens for the Thiruvegappura Panchayat Ground Booking app.
 * Palette, typography, radii and layout values mirror the Stitch design system.
 */

import type { TextStyle } from 'react-native';

export const Colors = {
  primary: '#14532D',
  onPrimary: '#FFFFFF',
  primaryContainer: '#DCFCE7',
  onPrimaryContainer: '#052E16',
  secondary: '#166534',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E8F5E9',
  onSecondaryContainer: '#14532D',
  surface: '#F8FAF4',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F2F6EE',
  surfaceContainer: '#E9EFE4',
  surfaceContainerHigh: '#DFE7D9',
  onSurface: '#111813',
  onSurfaceVariant: '#404941',
  outline: '#6B756C',
  outlineVariant: '#CBD5C9',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FEE2E2',
  onErrorContainer: '#7F1D1D',
  success: '#15803D',
  onSuccess: '#FFFFFF',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#052E16',
  warning: '#B45309',
  onWarning: '#FFFFFF',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',
  slotAvailable: '#15803D',
  slotAvailableBg: '#DCFCE7',
  onSlotAvailableBg: '#052E16',
  slotBooked: '#DC2626',
  slotBookedBg: '#FEE2E2',
  onSlotBookedBg: '#7F1D1D',
  slotUnavailable: '#6B7280',
  slotUnavailableBg: '#F3F4F6',
  onSlotUnavailableBg: '#374151',
  slotSelected: '#2563EB',
  slotSelectedBg: '#DBEAFE',
  onSlotSelectedBg: '#1E3A8A',
} as const;

export const Fonts = {
  display: 'Poppins_700Bold',
  headline: 'Poppins_600SemiBold',
  body: 'Inter_400Regular',
  label: 'Inter_500Medium',
  labelSemiBold: 'Inter_600SemiBold',
  mono: 'SourceCodePro_600SemiBold',
} as const;

export const Radius = {
  sm: 6,
  base: 10,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Layout = {
  maxWidth: 1152,
  dashboardMaxWidth: 1024,
  dashboardSidebarWidth: 256,
  dashboardTopBarHeight: 64,
  dashboardBottomNavHeight: 64,
  authHeaderMaxWidth: 768,
  authCardMaxWidth: 448,
  focusedMaxWidth: 672,
  breakpointSm: 640,
  breakpointMd: 768,
  breakpointLg: 1024,
  pagePadding: 16,
  pagePaddingSm: 24,
} as const;

export const Typography = {
  displayLg: {
    fontFamily: Fonts.display,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -0.5,
  },
  displayLgMobile: {
    fontFamily: Fonts.display,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  headlineLg: {
    fontFamily: Fonts.display,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.25,
  },
  headlineMd: {
    fontFamily: Fonts.headline,
    fontSize: 24,
    lineHeight: 32,
  },
  headlineSm: {
    fontFamily: Fonts.headline,
    fontSize: 20,
    lineHeight: 28,
  },
  titleLg: {
    fontFamily: Fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  titleMd: {
    fontFamily: Fonts.headline,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyLg: {
    fontFamily: Fonts.body,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMd: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  labelLg: {
    fontFamily: Fonts.labelSemiBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  labelMd: {
    fontFamily: Fonts.labelSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  labelSm: {
    fontFamily: Fonts.label,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  monoMd: {
    fontFamily: Fonts.mono,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.5,
  },
} as const satisfies Record<string, TextStyle>;
