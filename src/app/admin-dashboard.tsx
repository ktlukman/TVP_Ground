import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { AdminCancelBookingDialog } from '@/components/admin/admin-cancel-booking-dialog';
import {
  AdminDashboardContent,
  type AdminToast,
} from '@/components/admin/admin-dashboard-content';
import { AdminShell, type AdminSection } from '@/components/admin/admin-shell';
import { MaintenanceModal } from '@/components/admin/maintenance-modal';
import { Colors } from '@/constants/theme';
import { useAdminBookings } from '@/hooks/use-admin-bookings';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useTodayAvailability } from '@/hooks/use-today-availability';
import {
  approveAdminBooking,
  cancelAdminBooking,
  fetchIsAdmin,
  getAdminUsernameFromSession,
  type AdminBooking,
} from '@/lib/admin';
import {
  countDayAvailability,
  formatSlotDate,
  getTodayIstDate,
} from '@/lib/ground-availability';
import { useAuth } from '@/providers/auth-provider';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { session, isInitializing } = useAuth();
  const userId = session?.user.id ?? null;
  const [verifiedAdminUserId, setVerifiedAdminUserId] = useState<string | null>(null);

  useEffect(() => {
    if (isInitializing) {
      return;
    }

    if (!userId) {
      router.replace('/admin-login');
      return;
    }

    if (verifiedAdminUserId === userId) {
      return;
    }

    let isActive = true;

    void fetchIsAdmin().then((isAdmin) => {
      if (!isActive) {
        return;
      }

      if (isAdmin) {
        setVerifiedAdminUserId(userId);
        return;
      }

      router.replace('/admin-login');
    });

    return () => {
      isActive = false;
    };
  }, [isInitializing, userId, verifiedAdminUserId, router]);

  if (isInitializing || !userId || verifiedAdminUserId !== userId) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return <GrantedAdminDashboard />;
}

function GrantedAdminDashboard() {
  const router = useRouter();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const { session, signOut } = useAuth();
  const { isSm, isMd, isLg } = useBreakpoints();
  const {
    status: availabilityStatus,
    data: availabilityData,
    retry: retryAvailability,
    refresh: refreshAvailability,
  } = useTodayAvailability();
  const {
    status: bookingsStatus,
    data: bookingsData,
    message: bookingsMessage,
    retry: retryBookings,
    refresh: refreshBookings,
  } = useAdminBookings();

  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [approvingBookingId, setApprovingBookingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<AdminBooking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [maintenanceVisible, setMaintenanceVisible] = useState(false);
  const [toast, setToast] = useState<AdminToast | null>(null);
  const [bookingsSectionY, setBookingsSectionY] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      setActiveSection('dashboard');
    }, [])
  );

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleNavigate = (section: AdminSection) => {
    if (section === 'dashboard') {
      setActiveSection('dashboard');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    if (section === 'bookings') {
      setActiveSection('bookings');
      scrollRef.current?.scrollTo({
        y: Math.max((bookingsSectionY ?? 0) - 12, 0),
        animated: true,
      });
      return;
    }

    if (section === 'slots') {
      router.push('/select-date-slots');
      return;
    }

    if (section === 'resident') {
      router.push('/dashboard');
      return;
    }

    if (section === 'credentials') {
      router.push('/admin-credentials');
    }
  };

  const handleLogout = async () => {
    await signOut();
  };

  const handleApproveBooking = async (booking: AdminBooking) => {
    if (approvingBookingId) {
      return;
    }

    setApprovingBookingId(booking.id);
    const result = await approveAdminBooking(booking.id);
    setApprovingBookingId(null);

    if (!result.ok) {
      setToast({ tone: 'error', message: result.message });
      refreshBookings();
      return;
    }

    setToast({
      tone: 'success',
      message: `Booking ${booking.code} approved for ${booking.residentName}.`,
    });
    refreshBookings();
    refreshAvailability();
  };

  const handleOpenCancelDialog = (booking: AdminBooking) => {
    setCancelError(null);
    setCancelTarget(booking);
  };

  const handleDismissCancelDialog = () => {
    if (isCancelling) {
      return;
    }

    setCancelTarget(null);
    setCancelError(null);
  };

  const handleConfirmCancel = async (reason: string) => {
    const target = cancelTarget;

    if (!target || isCancelling) {
      return;
    }

    setIsCancelling(true);
    setCancelError(null);

    const result = await cancelAdminBooking(target.id, reason);

    setIsCancelling(false);

    if (!result.ok) {
      setCancelError(result.message);
      refreshBookings();
      return;
    }

    setCancelTarget(null);
    setToast({
      tone: 'success',
      message: `Booking ${target.code} cancelled and the slot is open again.`,
    });
    refreshBookings();
    refreshAvailability();
  };

  const handleMaintenanceBlocked = (message: string) => {
    setMaintenanceVisible(false);
    setToast({ tone: 'success', message });
    refreshBookings();
    refreshAvailability();
  };

  const counts =
    availabilityStatus === 'ready' ? countDayAvailability(availabilityData.slots) : null;
  const dateLabel = formatSlotDate(availabilityData?.date ?? getTodayIstDate());
  const adminUsername = getAdminUsernameFromSession(session);

  return (
    <>
      <AdminShell
        activeSection={activeSection}
        adminUsername={adminUsername}
        scrollRef={scrollRef}
        onNavigate={handleNavigate}
        onLogout={handleLogout}>
        <AdminDashboardContent
          isSm={isSm}
          isMd={isMd}
          isLg={isLg}
          dateLabel={dateLabel}
          availabilityStatus={availabilityStatus}
          openSlotCount={counts?.available ?? null}
          totalSlots={availabilityData?.slots.length ?? 18}
          bookingsStatus={bookingsStatus}
          bookingsMessage={bookingsMessage}
          bookings={bookingsData ?? []}
          approvingBookingId={approvingBookingId}
          toast={toast}
          onDismissToast={() => setToast(null)}
          onRetryBookings={retryBookings}
          onRetryAvailability={retryAvailability}
          onBlockMaintenancePress={() => setMaintenanceVisible(true)}
          onApproveBookingPress={(booking) => {
            void handleApproveBooking(booking);
          }}
          onCancelBookingPress={handleOpenCancelDialog}
          onBookingsSectionLayout={setBookingsSectionY}
        />
      </AdminShell>

      <AdminCancelBookingDialog
        booking={cancelTarget}
        errorMessage={cancelError}
        isSubmitting={isCancelling}
        onDismiss={handleDismissCancelDialog}
        onConfirm={(reason) => {
          void handleConfirmCancel(reason);
        }}
      />

      <MaintenanceModal
        visible={maintenanceVisible}
        onDismiss={() => setMaintenanceVisible(false)}
        onBlocked={handleMaintenanceBlocked}
      />
    </>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
