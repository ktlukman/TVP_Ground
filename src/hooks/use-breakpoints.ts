import { useSyncExternalStore } from 'react';
import { Dimensions } from 'react-native';

import { Layout } from '@/constants/theme';

function subscribe(callback: () => void) {
  const subscription = Dimensions.addEventListener('change', callback);
  return () => subscription.remove();
}

function getSnapshot() {
  return Dimensions.get('window').width;
}

// The server has no viewport. Returning 0 keeps the server-rendered markup and
// the first client render identical (avoiding hydration mismatches) before
// React re-renders with the real viewport width.
function getServerSnapshot() {
  return 0;
}

export function useBreakpoints() {
  const width = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return {
    isSm: width >= Layout.breakpointSm,
    isMd: width >= Layout.breakpointMd,
    isLg: width >= Layout.breakpointLg,
  };
}
