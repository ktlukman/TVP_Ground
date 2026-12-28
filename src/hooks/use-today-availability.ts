import { useCallback, useEffect, useState } from 'react';

import { fetchTodayAvailability, type TodayAvailability } from '@/lib/ground-availability';

type AvailabilityState =
  | { status: 'loading'; data: null; message: null }
  | { status: 'error'; data: null; message: string }
  | { status: 'ready'; data: TodayAvailability; message: null };

type UseTodayAvailabilityResult = AvailabilityState & {
  retry: () => void;
  refresh: () => void;
};

const LOADING_STATE: AvailabilityState = { status: 'loading', data: null, message: null };

export function useTodayAvailability(): UseTodayAvailabilityResult {
  const [state, setState] = useState<AvailabilityState>(LOADING_STATE);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let isMounted = true;

    void fetchTodayAvailability()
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
            message: 'Unable to load ground availability. Please try again.',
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
