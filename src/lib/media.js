import { useEffect, useState } from 'react';

export function useMotionAndBandwidthPrefs() {
  const [prefs, setPrefs] = useState(() => getInitialPrefs());

  useEffect(() => {
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = () => setPrefs(getInitialPrefs());

    motionQuery?.addEventListener?.('change', update);
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    conn?.addEventListener?.('change', update);

    return () => {
      motionQuery?.removeEventListener?.('change', update);
      conn?.removeEventListener?.('change', update);
    };
  }, []);

  return prefs;
}

function getInitialPrefs() {
  if (typeof window === 'undefined') {
    return { reducedMotion: false, lowBandwidth: false, saveData: false };
  }
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const effectiveType = conn?.effectiveType || '';
  const lowBandwidth = saveData || effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';

  return { reducedMotion, lowBandwidth, saveData };
}
