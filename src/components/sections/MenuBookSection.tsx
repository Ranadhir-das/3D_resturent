import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { BookOpen, ChevronLeft, ChevronRight, List, Plus, Search } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { DISHES } from '../../data/dishes';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { useViewVisibility } from '../../hooks/useViewVisibility';
import { supportsWebGL } from '../../hooks/useGraphicsTier';
import { BOOK_SHEETS } from '../../three/utils/bookTextures';
import { MenuBook3DScene } from '../../three/scenes/MenuBook3DScene';
import { WebGLErrorBoundary } from '../../three/WebGLErrorBoundary';
import { NativeDialog } from '../ui/NativeDialog';
import { DietaryBadge } from '../ui/DietaryBadge';

const CHAPTER_STOPS = [
  { page: 0, label: 'Cover' },
  { page: 1, label: '01 Dim Sum' },
  { page: 2, label: '02 Wok' },
  { page: 3, label: '03 Roast' },
  { page: 4, label: '04 Noodles' },
  { page: 5, label: '05 Bar & Tea' },
  { page: 6, label: '06 Tasting' },
  { page: 7, label: 'Back Seal' },
];

export function MenuBookSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  // Start gracefully on the embossed leather hardcover (page 0) matching reference video 00:25!
  const [currentPage, setCurrentPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [canvasMounted, setCanvasMounted] = useState(false);

  const quickMenuOpen = useRestaurantStore((s) => s.quickMenuOpen);
  const setQuickMenuOpen = useRestaurantStore((s) => s.setQuickMenuOpen);
  const addDishToTable = useRestaurantStore((s) => s.addDishToTable);
  const tier = useRestaurantStore((s) => s.graphicsTier);

  const isVisible = useViewVisibility(sectionRef, '400px', false);

  // Latch mount once approached so scrolling never destroys/flashes the 3D book context
  useEffect(() => {
    if (isVisible && !canvasMounted) {
      setCanvasMounted(true);
    }
  }, [isVisible, canvasMounted]);

  const webglReady = useMemo(() => supportsWebGL(), []);
  const maxDpr = tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1;

  const cameraConfig = useMemo(
    () => ({ position: [0, 0.08, 4.02] as [number, number, number], fov: 38, near: 0.1, far: 40 }),
    []
  );
  const glConfig = useMemo(
    () => ({
      antialias: tier !== 'minimal',
      alpha: true,
      powerPreference: 'high-performance' as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.08,
    }),
    [tier]
  );

  const stepPage = (dir: -1 | 1) => {
    setCurrentPage((p) => Math.max(0, Math.min(BOOK_SHEETS.length, p + dir)));
  };

  const activeSpreadSpec =
    BOOK_SHEETS[Math.min(currentPage, BOOK_SHEETS.length - 1)] ?? BOOK_SHEETS[0];
  const spreadDishes = activeSpreadSpec.spreadDishIds
    .map((id) => DISHES.find((d) => d.id === id))
    .filter(Boolean);

  const searchedDishes = DISHES.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section
      id="open-the-book"
      ref={sectionRef}
      aria-labelledby="book-heading"
      className="surface-ivory relative overflow-hidden pt-6 sm:pt-8 pb-5 sm:pb-7"
    >
      {/* Subtle Background Watermark (100% English, zero CJK!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none opacity-[0.035]"
      >
        <span className="font-serif text-[16vw] font-bold tracking-[0.14em] text-[#8E2430] whitespace-nowrap">
          THE MENU
        </span>
      </div>

      <div className="relative z-20 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Centered Reference-Style Header (matching Video 00:25–00:32) */}
        <div className="relative flex flex-col items-center text-center mb-3 sm:mb-4">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-[#8E2430]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            The Menu
          </span>
          <h2
            id="book-heading"
            className="mt-1 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-bold uppercase tracking-tight text-[#8E2430] leading-[0.95]"
          >
            Open{' '}
            <span className="italic font-normal text-[#1C1714] normal-case">The Book</span>
          </h2>

          <button
            type="button"
            onClick={() => setQuickMenuOpen(true)}
            className="mt-3 sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 inline-flex items-center gap-2 rounded-full border border-[#E3D8C7] bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1C1714] shadow-xs hover:border-[#8E2430] hover:text-[#8E2430] transition-colors cursor-pointer"
          >
            <List className="h-3.5 w-3.5 text-[#8E2430]" aria-hidden="true" />
            <span>Quick Search</span>
          </button>
        </div>

        {/* Bold 3D Curved Page-Flipping Book Stage */}
        <div className="relative mx-auto max-w-6xl">
          {/* Desktop Flanking Left / Right Page-Turn Arrows */}
          <button
            type="button"
            onClick={() => stepPage(-1)}
            disabled={currentPage === 0}
            aria-label="Turn to previous page"
            className="hidden md:flex absolute left-2 lg:left-4 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full border border-[#E3D8C7] bg-white/95 text-[#1C1714] shadow-[0_10px_28px_rgba(28,23,20,0.12)] transition-all hover:scale-105 hover:bg-[#8E2430] hover:text-white disabled:opacity-25 disabled:hover:scale-100 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => stepPage(1)}
            disabled={currentPage >= BOOK_SHEETS.length}
            aria-label="Turn to next page"
            className="hidden md:flex absolute right-2 lg:right-4 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full border border-[#E3D8C7] bg-white/95 text-[#1C1714] shadow-[0_10px_28px_rgba(28,23,20,0.12)] transition-all hover:scale-105 hover:bg-[#8E2430] hover:text-white disabled:opacity-25 disabled:hover:scale-100 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="relative h-[340px] sm:h-[510px] lg:h-[600px] w-full">
            {webglReady && canvasMounted ? (
              <WebGLErrorBoundary
                fallback={
                  <div className="flex h-full items-center justify-center rounded-3xl border border-[#E3D8C7] bg-white p-8 text-center">
                    <div className="space-y-3">
                      <p className="font-serif text-3xl text-[#1C1714]">
                        {activeSpreadSpec.chapterTitle ?? 'KAZAN Menu'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuickMenuOpen(true)}
                        className="rounded-full bg-[#8E2430] px-5 py-2 text-xs font-bold uppercase tracking-widest text-white"
                      >
                        Read Full Menu
                      </button>
                    </div>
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
                  <MenuBook3DScene
                    currentPage={currentPage}
                    onStepPage={stepPage}
                    isVisible={isVisible}
                  />
                </Canvas>
              </WebGLErrorBoundary>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="flex h-[360px] w-[270px] flex-col items-center justify-center rounded-2xl border-2 border-[#D99B43]/60 bg-[#261610] p-6 text-center shadow-2xl">
                  <span className="font-serif text-3xl font-bold text-[#FFF7EA]">KAZAN</span>
                  <span className="mt-1 font-serif italic text-xl text-[#F2B857]">The Menu</span>
                </div>
              </div>
            )}
          </div>

          {/* Sleek Compact Chapter Pill Dock & Contextual Action Strip */}
          <div className="relative z-20 mt-1 flex flex-col items-center gap-3.5 w-full">
            <div className="flex items-center justify-center gap-1.5 w-full max-w-full">
              <button
                type="button"
                onClick={() => stepPage(-1)}
                disabled={currentPage === 0}
                aria-label="Turn to previous page"
                className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E3D8C7] bg-white text-[#1C1714] disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-[#E3D8C7] bg-white/95 px-2 py-1.5 shadow-xs max-w-full">
                {CHAPTER_STOPS.map((stop) => (
                  <button
                    key={stop.page}
                    type="button"
                    onClick={() => setCurrentPage(stop.page)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide transition-all cursor-pointer ${
                      currentPage === stop.page
                        ? 'bg-[#8E2430] text-white shadow-xs'
                        : 'text-[#574C43] hover:text-[#1C1714]'
                    }`}
                  >
                    {stop.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => stepPage(1)}
                disabled={currentPage >= BOOK_SHEETS.length}
                aria-label="Turn to next page"
                className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E3D8C7] bg-white text-[#1C1714] disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {currentPage === 0 ? (
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                className="inline-flex items-center gap-2 rounded-full bg-[#8E2430] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_26px_rgba(142,36,48,0.28)] transition-all hover:bg-[#1B5E4B] cursor-pointer"
              >
                <span>Open The Menu Book</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : spreadDishes.length > 0 && currentPage < BOOK_SHEETS.length ? (
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#786C61] mr-1">
                  Quick Plate:
                </span>
                {spreadDishes.map(
                  (dish) =>
                    dish && (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => addDishToTable(dish.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D8C7] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1714] shadow-xs transition-all hover:border-[#8E2430] hover:bg-[#8E2430] hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{dish.shortName}</span>
                        <span className="tabular-nums-mono text-[11px] opacity-80">
                          {formatPrice(dish.price)}
                        </span>
                      </button>
                    )
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentPage(0)}
                className="text-xs font-bold uppercase tracking-[0.18em] text-[#8E2430] hover:text-[#1B5E4B] cursor-pointer"
              >
                ← Return to Front Cover
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Accessible Searchable Quick Menu Modal (<dialog>) */}
      <NativeDialog
        open={quickMenuOpen}
        onClose={() => setQuickMenuOpen(false)}
        title="Complete Culinary Index"
        subtitle="Search all courses, dietary tags, and plate directly onto your 3D table"
      >
        <div className="p-6 space-y-5 bg-[#FDFBF7]">
          <div className="relative">
            <label htmlFor="quick-menu-search" className="visually-hidden">
              Search dishes
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#574C43]"
              aria-hidden="true"
            />
            <input
              id="quick-menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search truffle, prawns, vegan, duck, noodles..."
              className="w-full rounded-full border border-[#E3D8C7] bg-white py-3 pl-11 pr-5 text-sm text-[#1C1714] placeholder:text-[#786C61]"
            />
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {searchedDishes.map((dish) => (
              <li
                key={dish.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[#E3D8C7] bg-white p-4 shadow-xs"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <h2 className="font-serif text-xl font-semibold text-[#1C1714]">
                      {dish.name}
                    </h2>
                  </div>
                  <p className="text-xs text-[#574C43] leading-relaxed">
                    {dish.description}
                  </p>
                  <DietaryBadge dietary={dish.dietary} spiceLevel={dish.spiceLevel} theme="light" />
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="tabular-nums-mono text-sm font-bold text-[#8E2430]">
                    {formatPrice(dish.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addDishToTable(dish.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1B5E4B] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#8E2430] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Plate
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </NativeDialog>
    </section>
  );
}
