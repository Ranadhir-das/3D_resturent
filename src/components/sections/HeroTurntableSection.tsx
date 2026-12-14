import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Plus,
} from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { HERO_DISHES } from '../../data/dishes';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { useViewVisibility } from '../../hooks/useViewVisibility';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import {
  computeDetentedHeroState,
  HeroTurntableScene,
  type HeroScrollRefState,
} from '../../three/scenes/HeroTurntableScene';
import { supportsWebGL } from '../../hooks/useGraphicsTier';
import { WebGLErrorBoundary } from '../../three/WebGLErrorBoundary';
import { DietaryBadge } from '../ui/DietaryBadge';

export function HeroTurntableSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inSpotlightRef = useRef(false);
  const calloutsVisibleRef = useRef(false);
  const lastProgressRef = useRef(0);
  const manualSettleTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const scrollStateRef = useRef<HeroScrollRefState>({
    progress: 0,
    manualSpotlight: false,
    useManualAngle: false,
    manualDishIndex: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const [inSpotlightMode, setInSpotlightMode] = useState(false);
  const [calloutsSettled, setCalloutsSettled] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeHeroIndex = useRestaurantStore((s) => s.activeHeroIndex);
  const setActiveHeroIndex = useRestaurantStore((s) => s.setActiveHeroIndex);
  const addDishToTable = useRestaurantStore((s) => s.addDishToTable);
  const tier = useRestaurantStore((s) => s.graphicsTier);

  // Used strictly to pause frameloop off-screen (NEVER unmounts Hero Canvas -> zero blanking!)
  const isVisible = useViewVisibility(sectionRef, '450px', true);

  const activeDish = HERO_DISHES[activeHeroIndex] ?? HERO_DISHES[0];
  const hoveredDish = hoveredIndex !== null ? HERO_DISHES[hoveredIndex] : null;
  const backdropDish =
    !inSpotlightMode && hoveredDish ? hoveredDish : activeDish;

  /* Passive, Detented Zero-Glitch Scroll Sync (locks each bowl dead-center before callouts fan out!) */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      scrollStateRef.current.progress = 0.2;
      scrollStateRef.current.manualSpotlight = true;
      inSpotlightRef.current = true;
      calloutsVisibleRef.current = true;
      setInSpotlightMode(true);
      setCalloutsSettled(true);
      return;
    }

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const delta = progress - lastProgressRef.current;
      const scrollingUp = delta < -0.0005;
      lastProgressRef.current = progress;
      scrollStateRef.current.progress = progress;

      if (Math.abs(delta) > 0.002 && progress > 0.14) {
        scrollStateRef.current.useManualAngle = false;
      }

      if (scrollingUp && progress < 0.035 && scrollStateRef.current.manualSpotlight) {
        scrollStateRef.current.manualSpotlight = false;
        scrollStateRef.current.useManualAngle = false;
      }

      const detent = computeDetentedHeroState(progress, HERO_DISHES.length);
      const nextSpotlight =
        scrollStateRef.current.manualSpotlight || detent.spotlightTarget > 0.35;

      if (nextSpotlight !== inSpotlightRef.current) {
        inSpotlightRef.current = nextSpotlight;
        setInSpotlightMode(nextSpotlight);
      }

      if (!scrollStateRef.current.useManualAngle) {
        if (nextSpotlight && useRestaurantStore.getState().activeHeroIndex !== detent.activeIndex) {
          useRestaurantStore.getState().setActiveHeroIndex(detent.activeIndex);
        }
        const nextSettled = nextSpotlight && detent.isSettled;
        if (nextSettled !== calloutsVisibleRef.current) {
          calloutsVisibleRef.current = nextSettled;
          setCalloutsSettled(nextSettled);
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (manualSettleTimerRef.current !== null) {
        window.clearTimeout(manualSettleTimerRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    scrollStateRef.current.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    scrollStateRef.current.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const enterSpotlight = useCallback(
    (idx: number) => {
      if (manualSettleTimerRef.current !== null) {
        window.clearTimeout(manualSettleTimerRef.current);
      }
      setActiveHeroIndex(idx);
      scrollStateRef.current.manualSpotlight = true;
      scrollStateRef.current.useManualAngle = true;
      scrollStateRef.current.manualDishIndex = idx;
      inSpotlightRef.current = true;
      setInSpotlightMode(true);

      calloutsVisibleRef.current = false;
      setCalloutsSettled(false);
      manualSettleTimerRef.current = window.setTimeout(() => {
        calloutsVisibleRef.current = true;
        setCalloutsSettled(true);
      }, 240);
    },
    [setActiveHeroIndex]
  );

  const exitToOverview = useCallback(() => {
    if (manualSettleTimerRef.current !== null) {
      window.clearTimeout(manualSettleTimerRef.current);
    }
    scrollStateRef.current.manualSpotlight = false;
    scrollStateRef.current.useManualAngle = false;
    inSpotlightRef.current = false;
    calloutsVisibleRef.current = false;
    setInSpotlightMode(false);
    setCalloutsSettled(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const stepDish = useCallback(
    (dir: -1 | 1) => {
      const next = (activeHeroIndex + dir + HERO_DISHES.length) % HERO_DISHES.length;
      enterSpotlight(next);
    },
    [activeHeroIndex, enterSpotlight]
  );

  // Mobile/Tablet horizontal swipe between spotlight dishes (never blocks vertical page scroll!)
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !inSpotlightMode) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      stepDish(dx < 0 ? 1 : -1);
    }
  };

  const webglReady = useMemo(() => supportsWebGL(), []);
  const maxDpr = tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1;

  // Stable Canvas config objects so React re-renders NEVER trigger R3F renderer/camera resets
  const cameraConfig = useMemo(
    () => ({ position: [0, 8.15, 0.48] as [number, number, number], fov: 38, near: 0.1, far: 100 }),
    []
  );
  const glConfig = useMemo(
    () => ({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance' as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.14,
    }),
    []
  );

  const bgMain = backdropDish.atmosphereHex?.bg ?? '#7D1122';

  return (
    <section
      id="hero-signatures"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Signature dishes 3D rotating showcase"
      className="relative h-[330vh] lg:h-[400vh] transition-colors duration-700 ease-out"
      style={{ backgroundColor: bgMain }}
    >
      {/* Sticky Full-Viewport Stage — Jewel Crimson Velvet Depth + Luminous Center Radial Glow */}
      <div
        className="sticky top-0 h-[100dvh] w-full overflow-hidden transition-colors duration-700 ease-out"
        style={{ backgroundColor: bgMain }}
      >
        {/* Static Soft Radial Warmth & Velvet Vignette Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 66% at 50% 50%, rgba(255,205,155,0.22) 0%, rgba(190,42,58,0.08) 46%, rgba(22,3,8,0.44) 100%)',
          }}
        />

        {/* LAYER 1 (z-0): Permanently Mounted Hero 3D Canvas (frameloop pauses offscreen — NEVER unmounts/blanks!) */}
        <div className="absolute inset-0 z-0">
          {webglReady ? (
            <WebGLErrorBoundary
              fallback={
                <div className="flex h-full items-center justify-center">
                  <img
                    src={activeDish.imageTop}
                    alt={activeDish.name}
                    width={460}
                    height={460}
                    fetchPriority="high"
                    className="h-[260px] w-[260px] sm:h-[420px] sm:w-[420px] rounded-full object-cover shadow-2xl"
                  />
                </div>
              }
            >
              <Canvas
                frameloop={isVisible ? 'always' : 'never'}
                camera={cameraConfig}
                dpr={[1, maxDpr]}
                gl={glConfig}
                onCreated={({ gl }) => {
                  gl.domElement.addEventListener('webglcontextlost', (e) => {
                    e.preventDefault();
                  });
                }}
              >
                <HeroTurntableScene
                  scrollRef={scrollStateRef}
                  hoveredIndex={hoveredIndex}
                  onSelectDish={enterSpotlight}
                  onHoverDish={setHoveredIndex}
                />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <div className="flex h-full items-center justify-center">
              <img
                src={activeDish.imageTop}
                alt={activeDish.name}
                width={460}
                height={460}
                fetchPriority="high"
                className="h-[260px] w-[260px] sm:h-[420px] sm:w-[420px] rounded-full object-cover shadow-2xl"
              />
            </div>
          )}
        </div>

        {/* LAYER 2 (z-10): Adaptive Scrim (Subtle top-to-bottom legibility wash on stacked mobile, light edge vignette on desktop) */}
        <div
          className="pointer-events-none absolute inset-0 z-10 lg:hidden transition-opacity duration-500"
          style={{
            background: inSpotlightMode
              ? 'linear-gradient(180deg, rgba(28,4,10,0.62) 0%, rgba(28,4,10,0.34) 36%, transparent 54%, transparent 82%, rgba(28,4,10,0.56) 100%)'
              : 'linear-gradient(180deg, rgba(28,4,10,0.34) 0%, transparent 18%, transparent 72%, rgba(28,4,10,0.58) 100%)',
          }}
        />
        <div
          className="pointer-events-none hidden lg:block absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(28,4,10,0.34) 0%, transparent 15%, transparent 86%, rgba(28,4,10,0.42) 100%)',
          }}
        />

        {/* LAYER 3 (z-20): Uncluttered Responsive Editorial HUD (Matches Reference Video Desktop + Mobile!) */}
        <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1460px] flex-col justify-between px-4 pt-[68px] pb-11 sm:px-8 sm:pt-20 sm:pb-12 lg:px-10">
          {/* Top Spacer clearing the floating transparent Navbar */}
          <div className="h-0.5 shrink-0" aria-hidden="true" />

          {/* CENTER STAGE — Overview & Spotlight crossfade smoothly without DOM unmounts */}
          <div className="relative flex-1 flex items-start lg:items-center min-h-0">
            {/* BEAT 0 OVERVIEW BAR (Sits 100% BELOW the circular 3D platter on mobile, tablet & desktop!) */}
            <div
              className={`absolute inset-x-0 bottom-1 sm:bottom-0 flex flex-col items-center text-center transition-all duration-350 ease-out ${
                !inSpotlightMode
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4 pointer-events-none'
              }`}
              aria-hidden={inSpotlightMode}
            >
              {hoveredDish ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-5 rounded-2xl sm:rounded-full border border-[#FFD180]/45 bg-[#FFFDF8]/96 px-4 sm:px-6 py-2 sm:py-2.5 text-[#1C1714] shadow-[0_18px_50px_rgba(20,4,8,0.38)] max-w-full">
                  <span className="tabular-nums-mono text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#9E1629]">
                    {String((hoveredIndex ?? 0) + 1).padStart(2, '0')} / 06
                  </span>
                  <span className="font-serif text-lg sm:text-2xl font-bold text-[#1C1714]">
                    {hoveredDish.name}
                  </span>
                  <span className="hidden md:inline font-serif italic text-base text-[#1B5E4B]">
                    {hoveredDish.tastingNotes.join(' · ')}
                  </span>
                  <span className="tabular-nums-mono text-sm sm:text-base font-extrabold text-[#9E1629]">
                    {formatPrice(hoveredDish.price)}
                  </span>
                  <span className="hidden sm:inline rounded-full bg-[#9E1629] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    Click to Spotlight
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <h1
                    id={!inSpotlightMode ? 'main-heading' : undefined}
                    tabIndex={!inSpotlightMode ? -1 : undefined}
                    className="font-serif text-[1.75rem] sm:text-4xl font-semibold tracking-tight text-white leading-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.48)]"
                  >
                    Where Fire Meets{' '}
                    <span className="italic font-normal text-[#FFD180]">Silk.</span>
                  </h1>
                  <div
                    className={`flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 ${
                      !inSpotlightMode ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        enterSpotlight(0);
                      }}
                      className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#F6B43E] to-[#E5931C] px-4 sm:px-5 py-2 text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#1C1714] shadow-[0_10px_28px_rgba(0,0,0,0.3)] transition-all hover:brightness-110 hover:scale-105 cursor-pointer"
                    >
                      <span>Explore Signatures</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="hidden sm:inline-flex rounded-full border border-white/25 bg-[#220409]/35 px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/95 backdrop-blur-md">
                      Hover or click a bowl · Scroll to spin
                    </span>
                    <span className="inline-flex sm:hidden rounded-full border border-white/25 bg-[#220409]/35 px-3 py-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white/95 backdrop-blur-md">
                      Tap a bowl or scroll
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* BEAT 1–6 SPOTLIGHT HUD (Clean Stacked Upper Copy on Mobile/Tablet -> 3-Column Cinema Grid on Desktop!) */}
            <div
              className={`grid w-full grid-cols-1 lg:grid-cols-12 items-start lg:items-center gap-3 lg:gap-5 xl:gap-6 transition-all duration-350 ease-out ${
                inSpotlightMode
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4 pointer-events-none'
              }`}
              aria-hidden={!inSpotlightMode}
            >
              {/* LEFT / TOP: Crisp Borderless Editorial Dish Showcase (ZERO box collision over the 3D bowl on mobile!) */}
              <div
                className={`${
                  inSpotlightMode ? 'pointer-events-auto' : 'pointer-events-none'
                } lg:col-span-4 space-y-1.5 sm:space-y-2.5 lg:space-y-3.5 max-w-xl lg:max-w-[400px] mx-auto lg:mx-0 text-center lg:text-left pt-1 sm:pt-2 lg:pt-0`}
              >
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="tabular-nums-mono text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#FFD180]">
                    {String(activeHeroIndex + 1).padStart(2, '0')} /{' '}
                    {String(HERO_DISHES.length).padStart(2, '0')} · SIGNATURE
                  </span>
                  <DietaryBadge
                    dietary={activeDish.dietary}
                    spiceLevel={activeDish.spiceLevel}
                  />
                </div>

                <h1
                  id={inSpotlightMode ? 'main-heading' : undefined}
                  tabIndex={inSpotlightMode ? -1 : undefined}
                  className="font-sans text-[1.6rem] sm:text-[2.45rem] lg:text-[2.7rem] xl:text-[3.35rem] font-black uppercase leading-[0.94] tracking-[-0.02em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.38)]"
                >
                  {activeDish.name}
                </h1>

                <p className="font-serif italic text-base sm:text-xl lg:text-[1.35rem] xl:text-[1.45rem] text-[#FFD180] leading-snug">
                  {activeDish.tastingNotes.join(', ').toLowerCase()}
                </p>

                <p className="text-[11.5px] sm:text-[13px] lg:text-[13.5px] leading-relaxed text-white/90 max-w-md lg:max-w-sm mx-auto lg:mx-0 line-clamp-2 sm:line-clamp-3 lg:line-clamp-none">
                  {activeDish.description}
                </p>

                {/* Subtle Warm Gold Hairline Divider */}
                <div className="hidden lg:block h-px w-44 bg-gradient-to-r from-[#FFD180]/60 via-white/25 to-transparent" />

                {/* Price + Actions Row */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1">
                  <div className="mr-0.5 text-left">
                    <span className="block text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#FFE0B2]/90">
                      {activeDish.servingWeight ?? 'Per Portion'}
                    </span>
                    <span className="tabular-nums-mono text-xl sm:text-2xl lg:text-[1.75rem] xl:text-[1.85rem] font-extrabold text-white leading-tight">
                      {formatPrice(activeDish.price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) =>
                      addDishToTable(activeDish.id, {
                        source: 'hero',
                        originEl: e.currentTarget,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 sm:px-5 py-2 sm:py-2.5 text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#8E1627] shadow-[0_10px_28px_rgba(0,0,0,0.26)] transition-all hover:bg-[#F5B041] hover:text-[#1C1714] hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add to Table</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToAnchor('#open-the-book')}
                    className="inline-flex items-center rounded-full border border-white/35 bg-[#220409]/30 px-3.5 sm:px-4 py-2 sm:py-2.5 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-white hover:bg-white hover:text-[#1C1714] backdrop-blur-sm transition-colors cursor-pointer"
                  >
                    The Book
                  </button>
                </div>

                {/* Compact Mobile / Tablet Ingredient Pills (wraps cleanly 2x2 on phones — zero right-edge clipping!) */}
                <div
                  className={`flex lg:hidden flex-wrap items-center justify-center gap-1.5 pt-1.5 pb-0.5 max-w-full transition-opacity duration-300 ${
                    calloutsSettled ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {(activeDish.ingredients ?? []).map((ing) => (
                    <span
                      key={`${activeDish.id}-m-${ing.id}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/22 bg-[#220409]/40 px-2.5 py-0.5 text-[9px] sm:text-[9.5px] font-bold uppercase tracking-[0.07em] text-[#FFE8C2] backdrop-blur-sm"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F5B041]" aria-hidden="true" />
                      <span>{ing.name}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* MIDDLE 4 COLS: Unobstructed Dead-Center 3D Spotlight Dish Bowl (Desktop >= 1024px) */}
              <div className="hidden lg:block lg:col-span-4" aria-hidden="true" />

              {/* RIGHT 4 COLS: Radial Ingredient Callouts (Responsive for both 1024px laptop & 1440px+ desktop!) */}
              <div
                className={`hidden lg:flex lg:col-span-4 flex-col justify-center gap-3 xl:gap-4 pl-0 xl:pl-2 transition-all duration-300 ease-out ${
                  calloutsSettled
                    ? 'opacity-100 translate-x-0 scale-100'
                    : 'opacity-0 -translate-x-5 scale-95'
                }`}
              >
                {(activeDish.ingredients ?? []).map((ing, i) => {
                  const isMiddle = i === 1 || i === 2;
                  return (
                    <div
                      key={`${activeDish.id}-${ing.id}`}
                      style={{
                        transitionDelay: calloutsSettled ? `${i * 45}ms` : '0ms',
                      }}
                      className={`flex items-center gap-0 transition-all duration-300 ${
                        isMiddle ? 'ml-3 xl:ml-7' : 'ml-0'
                      }`}
                    >
                      {/* Rim Anchor Dot + Sleek Crimson-Gold Radial Leader Stem */}
                      <div className="flex items-center shrink-0" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#B01B2E] ring-4 ring-[#FFFDF8]/95 shadow-sm" />
                        <span
                          className={`h-[1.5px] ${
                            isMiddle ? 'w-7 xl:w-14' : 'w-5 xl:w-11'
                          } bg-gradient-to-r from-[#B01B2E] via-[#C65238]/75 to-[#C6894A]/45`}
                        />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C6894A]" />
                      </div>

                      {/* Crisp Editorial Ingredient Pill */}
                      <div className="ml-1.5 xl:ml-2 rounded-xl border border-[#D4B992]/75 bg-[#FFFDF9]/94 px-3 py-1.5 xl:px-3.5 xl:py-2 backdrop-blur-sm shadow-[0_8px_24px_rgba(45,24,12,0.14)] min-w-0">
                        <p className="text-[11px] xl:text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#1C1714] leading-tight truncate">
                          {ing.name}
                        </p>
                        <p className="mt-0.5 text-[10px] xl:text-[11px] font-medium text-[#8E2430] leading-snug truncate">
                          {ing.note}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Dish Controls + Overview Toggle + Set Your Table Prompt */}
          <div className="pointer-events-auto flex items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => stepDish(-1)}
                aria-label="Previous signature dish"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/25 bg-[#220409]/40 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#1C1714] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1 sm:gap-1.5 rounded-full border border-white/22 bg-[#220409]/40 px-2.5 sm:px-3 py-1.5 sm:py-2 backdrop-blur-md">
                {HERO_DISHES.map((dish, idx) => (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => enterSpotlight(idx)}
                    aria-label={`Spotlight ${dish.name}`}
                    aria-current={idx === activeHeroIndex ? 'true' : undefined}
                    className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeHeroIndex
                        ? 'w-5 sm:w-7 bg-[#F5B041]'
                        : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/85'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => stepDish(1)}
                aria-label="Next signature dish"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/25 bg-[#220409]/40 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#1C1714] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {inSpotlightMode && (
                <button
                  type="button"
                  onClick={exitToOverview}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#220409]/40 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-white/95 backdrop-blur-md hover:bg-white hover:text-[#1C1714] transition-colors cursor-pointer"
                >
                  <LayoutGrid className="h-3 w-3 text-[#FFD180]" aria-hidden="true" />
                  <span>All 6</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollToAnchor('#set-your-table')}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/25 bg-[#220409]/40 px-3 sm:px-4 py-1.5 sm:py-2 text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white backdrop-blur-md hover:bg-white hover:text-[#1C1714] transition-colors cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Set Your Table</span>
              <span className="inline sm:hidden">Set Table</span>
              <ArrowDown className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#FFD180]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
