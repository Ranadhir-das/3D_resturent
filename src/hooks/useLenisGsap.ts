/**
 * Clean native compositor scrolling helper.
 * Letting the browser's hardware compositor drive scroll while Three.js handles
 * frame-rate-independent exponential damping eliminates double-inertia jitter
 * on Windows trackpads and scroll wheels!
 */
export function scrollToAnchor(selector: string): void {
  const el = document.querySelector(selector);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 72;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

export function useLenisGsap(_disabled: boolean): void {
  // Native hardware-accelerated scroll is intentionally preserved for zero-lag 3D sync.
}
