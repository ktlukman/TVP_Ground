import { useCallback, useEffect, useState } from 'react';

import { fetchAdminBookings, type AdminBooking } from '@/lib/admin';

type AdminBookingsState =
  | { status: 'loading'; data: null; message: null }
  | { status: 'error'; data: null; message: string }
  | { status: 'ready'; data: AdminBooking[]; message: null };

type UseAdminBookingsResult = AdminBookingsState & {
  retry: () => void;
  refresh: () => void;
};

const LOADING_STATE: AdminBookingsState = { status: 'loading', data: null, message: null };

export function useAdminBookings(): UseAdminBookingsResult {
  const [state, setState] = useState<AdminBookingsState>(LOADING_STATE);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let isMounted = true;

    void fetchAdminBookings()
      .then((data) => {
        if (isMounted) {
          setState({ status: 'ready', data, message: null });
        }
      })
      .catch((error: unknown) => {
        if (!isMounted) {
          return;
        }

        const isAdminRequired =
          error instanceof Error && error.message === 'ADMIN_REQUIRED';

        setState({
          status: 'error',
          data: null,
          message: isAdminRequired
            ? 'Your admin session has expired. Please sign in again.'
            : 'Unable to load resident bookings. Please try again.',
        });
      });

    return () => {
      isMounted = false;
    };
  }, [requestId]);

  const retry = useCallback(() => {
    setState(LOADING_STATE);
    setRequestId((current) => current + 1);
  }, []);

  const refresh = useCallback(() => {
    setRequestId((current) => current + 1);
  }, []);

  return { ...state, retry, refresh };
}
