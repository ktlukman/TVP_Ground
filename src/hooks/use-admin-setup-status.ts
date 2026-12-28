import { useCallback, useEffect, useState } from 'react';

import { fetchAdminSetupStatus } from '@/lib/admin';

type AdminSetupStatusState =
  | { status: 'loading'; configured: null; username: null; message: null }
  | { status: 'error'; configured: null; username: null; message: string }
  | { status: 'ready'; configured: boolean; username: string | null; message: null };

type UseAdminSetupStatusResult = AdminSetupStatusState & {
  retry: () => void;
  refresh: () => void;
};

const LOADING_STATE: AdminSetupStatusState = {
  status: 'loading',
  configured: null,
  username: null,
  message: null,
};

export function useAdminSetupStatus(): UseAdminSetupStatusResult {
  const [state, setState] = useState<AdminSetupStatusState>(LOADING_STATE);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let isMounted = true;

    void fetchAdminSetupStatus().then((result) => {
      if (!isMounted) {
        return;
      }

      if (!result.ok) {
        setState({
          status: 'error',
          configured: null,
          username: null,
          message: result.message,
        });
        return;
      }

      setState({
        status: 'ready',
        configured: result.configured,
        username: result.username,
        message: null,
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
