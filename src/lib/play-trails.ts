import type { TrailSettings } from './trails.ts';

// Advance by whole degrees so the displayed frame can always be shared or exported.
export function playTrails(read: () => TrailSettings) {
  let last = 0;
  function advance(now: number) {
    if (now - last >= 50) {
      const settings = read();
      settings.phase = (settings.phase + 1) % 360;
      last = now;
    }
    handle = requestAnimationFrame(advance);
  }
  let handle = requestAnimationFrame(advance);
  return () => cancelAnimationFrame(handle);
}
