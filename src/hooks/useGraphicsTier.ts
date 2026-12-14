import { useEffect } from 'react';
import { useRestaurantStore } from '../store/useRestaurantStore';
import type { GraphicsTier } from '../types/restaurant';

/**
 * CRITICAL: Cache WebGL capability ONCE per session and immediately release
 * the temporary probe context via WEBGL_lose_context.
 * Calling canvas.getContext('webgl2') inside React render previously leaked a
 * new WebGL context on every hover/scroll re-render, exhausting Chrome's
 * 16-context pool and blanking the Hero 3D canvas!
 */
let cachedWebGLSupport: boolean | null = null;

export function supportsWebGL(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cachedWebGLSupport = !!gl;
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function useGraphicsTier(): GraphicsTier {
  const tier = useRestaurantStore((s) => s.graphicsTier);
  const setTier = useRestaurantStore((s) => s.setGraphicsTier);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !supportsWebGL()) {
      setTier('minimal');
      return;
    }

    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 4;
    const mem = nav.deviceMemory ?? 4;
    const isNarrow = window.innerWidth < 768;

    if (mem <= 2 || cores <= 2) {
      setTier('minimal');
    } else if (isNarrow || mem <= 4 || cores <= 4) {
      setTier('medium');
    } else {
      setTier('high');
    }
  }, [setTier]);

  return tier;
}
