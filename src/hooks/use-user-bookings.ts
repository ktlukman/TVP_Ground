import { useCallback, useEffect, useState } from 'react';

import { fetchUserBookings, type UserBookings } from '@/lib/bookings';

type BookingsState =
  | { status: 'loading'; data: null; message: null }
  | { status: 'error'; data: null; message: string }
  | { status: 'ready'; data: UserBookings; message: null };

type UseUserBookingsResult = BookingsState & {
  retry: () => void;
  refresh: () => void;
};

const LOADING_STATE: BookingsState = { status: 'loading', data: null, message: null };

export function useUserBookings(): UseUserBookingsResult {
  const [state, setState] = useState<BookingsState>(LOADING_STATE);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let isMounted = true;

    void fetchUserBookings()
      .then((data) => {
        if (isMounted) {
          setState({ status: 'ready', data, message: null });
        }
      })
      .catch(() => {
        if (isMounted) {
          setState({
            status: 'error',
            data: null,
            message: 'Unable to load your bookings. Please try again.',
          });
        }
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
