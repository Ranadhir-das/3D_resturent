import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { supportsWebGL } from '../../hooks/useGraphicsTier';
import { PreloaderEmberScene } from '../../three/scenes/PreloaderEmberScene';
import { KazanBrandMark } from '../ui/KazanBrandMark';

interface LogoTransform {
  x: number;
  y: number;
  scale: number;
}

const IGNITE_DURATION_MS = 1450;
const FLIGHT_DURATION_MS = 860;

export function Preloader() {
  const preloaderPhase = useRestaurantStore((s) => s.preloaderPhase);
  const setPreloaderPhase = useRestaurantStore((s) => s.setPreloaderPhase);

  const logoWrapperRef = useRef<HTMLDivElement | null>(null);
  const igniteTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const flightStartedRef = useRef(false);

  const [flameBurst, setFlameBurst] = useState(false);
  const [logoTransform, setLogoTransform] = useState<LogoTransform | null>(null);
  const [flightMs, setFlightMs] = useState(FLIGHT_DURATION_MS);

  const webglReady = useMemo(() => supportsWebGL(), []);
  const cameraConfig = useMemo(
    () => ({ position: [0, 0, 5] as [number, number, number], fov: 45 }),
    []
  );
  const glConfig = useMemo(
    () => ({ antialias: true, alpha: true, powerPreference: 'high-performance' as const }),
    []
  );

  // Compute exact centered position for the 2.2x crisp native vector logo
  const computeCenteredPose = useCallback((): LogoTransform => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const el = logoWrapperRef.current;
    const naturalW = el ? el.offsetWidth : 340;
    const naturalH = el ? el.offsetHeight : 80;
    // Scale down slightly on narrow phones so the centered splash lockup always fits with clean margins
    const baseScale = vw < 480 ? Math.min(0.72, (vw - 48) / naturalW) : vw < 768 ? 0.85 : 1;
    const x = (vw - naturalW * baseScale) / 2;
    const y = (vh - naturalH * baseScale) / 2 - 12;
    return { x, y, scale: baseScale };
  }, []);

  // Launch pixel-exact FLIP flight straight into #kazan-nav-brand!
  const triggerFlightToNav = useCallback(
    (durationMs = FLIGHT_DURATION_MS) => {
      if (flightStartedRef.current) return;
      flightStartedRef.current = true;

      if (igniteTimerRef.current !== null) {
        window.clearTimeout(igniteTimerRef.current);
      }

      const navBrand = document.getElementById('kazan-nav-brand');
      const logoEl = logoWrapperRef.current;

      if (!navBrand || !logoEl) {
        setPreloaderPhase('done');
        return;
      }

      const navRect = navBrand.getBoundingClientRect();
      const naturalW = Math.max(1, logoEl.offsetWidth);
      const naturalH = Math.max(1, logoEl.offsetHeight);

      // Exact uniform scale so both emblem & wordmark match #kazan-nav-brand to 0.0px!
      const targetScale = navRect.height / naturalH;
      const targetX = navRect.left;
      const targetY = navRect.top + (navRect.height - naturalH * targetScale) / 2;

      // Keep ratio sanity fallback if layout hasn't settled yet
      const safeScale =
        targetScale > 0.15 && targetScale < 1.2
          ? targetScale
          : navRect.width / naturalW;

      setFlightMs(durationMs);
      setPreloaderPhase('flying');

      // Double-rAF ensures the browser commits the centered start pose before transitioning
      requestAnimationFrame(() => {
        setLogoTransform({
          x: targetX,
          y: targetY,
          scale: safeScale,
        });
      });

      finishTimerRef.current = window.setTimeout(() => {
        setPreloaderPhase('done');
      }, durationMs + 40);
    },
    [setPreloaderPhase]
  );

  // Position centered logo synchronously on first paint so it NEVER flashes at (0, 0)
  useLayoutEffect(() => {
    if (preloaderPhase === 'done') return;
    setLogoTransform(computeCenteredPose());
  }, [computeCenteredPose, preloaderPhase === 'done']);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPreloaderPhase('done');
      return;
    }

    // Re-center smoothly if viewport resizes before flight starts
    const onResize = () => {
      if (!flightStartedRef.current) {
        setLogoTransform(computeCenteredPose());
      }
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Start ignition timeline strictly AFTER first painted frame so initial WebGL compile never shortens the splash beat!
    let rafA = 0;
    let rafB = 0;
    let burstTimer: number | null = null;
    rafA = requestAnimationFrame(() => {
      rafB = requestAnimationFrame(() => {
        burstTimer = window.setTimeout(() => setFlameBurst(true), 240);
        igniteTimerRef.current = window.setTimeout(() => {
          triggerFlightToNav(FLIGHT_DURATION_MS);
        }, IGNITE_DURATION_MS);
      });
    });

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafA);
      cancelAnimationFrame(rafB);
      if (burstTimer !== null) window.clearTimeout(burstTimer);
      if (igniteTimerRef.current !== null) window.clearTimeout(igniteTimerRef.current);
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current);
    };
  }, [computeCenteredPose, setPreloaderPhase, triggerFlightToNav]);

  if (preloaderPhase === 'done') return null;

  const isFlying = preloaderPhase === 'flying';

  return (
    <div
      role="status"
      aria-label="Igniting the KAZAN hearth"
      className={`fixed inset-0 z-[var(--z-preloader)] ${
        isFlying ? 'pointer-events-none' : ''
      }`}
    >
      {/*
        LAYER 1: Deep Charcoal-Crimson Hearth Splash Backdrop (Reference Video 00:00–00:01)
        Dissolves cleanly during logo flight to unveil the rotating 3D Lazy Susan underneath!
      */}
      <div
        className={`absolute inset-0 bg-[#1A0508] transition-all duration-700 ease-out ${
          isFlying ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
        }`}
      >
        {/* Warm Molten Radial Hearth Vignette (flares up on ignition burst!) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            flameBurst ? 'opacity-100' : 'opacity-60'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 58% 54% at 50% 48%, rgba(245,148,38,0.34) 0%, rgba(146,24,38,0.44) 38%, rgba(28,5,9,0.96) 78%, #120305 100%)',
          }}
        />

        {/* Lightweight Three.js Molten Rising Sparks Canvas */}
        {webglReady && (
          <div className="pointer-events-none absolute inset-0 opacity-90">
            <Canvas
              camera={cameraConfig}
              dpr={[1, 1.5]}
              gl={glConfig}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
              }}
            >
              <PreloaderEmberScene count={160} />
            </Canvas>
          </div>
        )}

        {/* Expanding Golden Ignition Ring Halo behind Centered Logo (Reference Video 00:01!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <div
            className={`h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] rounded-full transition-all duration-700 ${
              flameBurst
                ? 'opacity-85 scale-100 splash-hearth-halo'
                : 'opacity-0 scale-75'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(255,180,68,0.38) 0%, rgba(217,74,38,0.22) 42%, transparent 72%)',
            }}
          />
          <div
            className={`absolute inset-8 rounded-full border border-[#FFD180]/30 transition-all duration-1000 ${
              flameBurst ? 'opacity-100 scale-110' : 'opacity-0 scale-75'
            }`}
          />
        </div>

        {/* Minimalist Bottom Hearth Caption (Reference Video 00:00–00:01 "FIRING UP THE WOK...") */}
        <div
          className={`absolute inset-x-0 bottom-10 sm:bottom-12 flex flex-col items-center gap-3 px-6 transition-all duration-400 ${
            isFlying ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'
          }`}
        >
          <div className="h-[1.5px] w-36 overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full bg-gradient-to-r from-[#D94A26] via-[#F5B041] to-[#FFE2A8] splash-ignite-bar"
              style={{ animationDuration: `${IGNITE_DURATION_MS}ms` }}
            />
          </div>
          <p className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.3em] text-[#F5DFC2]/80">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5B041] animate-pulse" />
            <span>Firing up the hearth...</span>
          </p>
        </div>
      </div>

      {/* Discreet Skip Intro Trigger (kept outside scaled backdrop so it fades cleanly in place!) */}
      <button
        type="button"
        onClick={() => triggerFlightToNav(460)}
        className={`fixed bottom-11 right-6 sm:bottom-12 sm:right-8 z-30 rounded-full border border-white/22 bg-black/30 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/85 backdrop-blur-sm transition-opacity duration-300 hover:bg-white hover:text-[#8E2430] cursor-pointer ${
          isFlying ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        Skip
      </button>

      {/*
        LAYER 2: THE FLYING KAZAN LOGO LOCKUP (Reference Video 00:00 -> 00:03!)
        - Rendered at crisp 2.2x native vector size (zero upscaling blur!)
        - Centered dead-center during ignition, then FLIP-flies smoothly into exact #kazan-nav-brand coordinates!
      */}
      <div
        ref={logoWrapperRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          transformOrigin: '0 0',
          willChange: 'transform, opacity',
          transform: logoTransform
            ? `translate3d(${logoTransform.x}px, ${logoTransform.y}px, 0) scale(${logoTransform.scale})`
            : 'translate3d(50vw, 50vh, 0) translate(-50%, -50%) scale(0.9)',
          opacity: logoTransform ? 1 : 0,
          transition: isFlying
            ? `transform ${flightMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
            : 'opacity 420ms ease-out',
        }}
        className="pointer-events-none z-20"
      >
        <KazanBrandMark variant="hero" tone="light" igniting={!isFlying && flameBurst} />
      </div>
    </div>
  );
}
