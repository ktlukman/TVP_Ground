import { useCallback, useEffect, useState } from 'react';

import { fetchDayAvailability, type DayAvailability } from '@/lib/ground-availability';

type DayAvailabilityState =
  | { status: 'loading'; date: null; data: null; message: null }
  | { status: 'error'; date: string; data: null; message: string }
  | { status: 'ready'; date: string; data: DayAvailability; message: null };

type NormalizedDayAvailabilityState =
  | { status: 'loading'; data: null; message: null }
  | { status: 'error'; data: null; message: string }
  | { status: 'ready'; data: DayAvailability; message: null };

type UseDayAvailabilityResult = NormalizedDayAvailabilityState & {
  retry: () => void;
};

const LOADING_STATE: DayAvailabilityState = {
  status: 'loading',
  date: null,
  data: null,
  message: null,
};

export function useDayAvailability(date: string | null): UseDayAvailabilityResult {
  const [state, setState] = useState<DayAvailabilityState>(LOADING_STATE);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    if (!date) {
      return;
    }

    let isMounted = true;

    void fetchDayAvailability(date)
      .then((data) => {
        if (isMounted) {
          setState({ status: 'ready', date, data, message: null });
        }
      })
      .catch(() => {
        if (isMounted) {
          setState({
            status: 'error',
            date,
            data: null,
            message: 'Unable to load ground slot availability. Please try again.',
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [date, requestId]);

  const retry = useCallback(() => {
    setState(LOADING_STATE);
    setRequestId((current) => current + 1);
  }, []);

  // A state entry for a previous date is treated as loading until the newly
  // selected date's request settles.
  if (state.status !== 'loading' && state.date !== date) {
    return { ...LOADING_STATE, retry };
  }

  if (state.status === 'ready') {
    return { status: 'ready', data: state.data, message: null, retry };
  }

  if (state.status === 'error') {
    return { status: 'error', data: null, message: state.message, retry };
  }

  return { status: 'loading', data: null, message: null, retry };
}
