import { useEffect } from "react";

/** Keeps the screen from switching off while `active`. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    let lock: WakeLockSentinel | null = null;
    let ended = false;
    navigator.wakeLock?.request("screen").then(
      (sentinel) => {
        if (ended) void sentinel.release();
        else lock = sentinel;
      },
      () => {
        // Low battery, for one, can refuse it. The app works without it.
      },
    );
    return () => {
      ended = true;
      void lock?.release();
    };
  }, [active]);
}
