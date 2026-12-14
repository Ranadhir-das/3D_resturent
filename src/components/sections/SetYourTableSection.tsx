import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ArrowRight,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { assetUrl } from '../../config/assets';
import { formatPrice } from '../../config/brand';
import { DISHES, MENU_CATEGORIES } from '../../data/dishes';
import {
  computeTableTotals,
  useRestaurantStore,
} from '../../store/useRestaurantStore';
import { useViewVisibility } from '../../hooks/useViewVisibility';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import { supportsWebGL } from '../../hooks/useGraphicsTier';
import { TableBuilderScene } from '../../three/scenes/TableBuilderScene';
import { WebGLErrorBoundary } from '../../three/WebGLErrorBoundary';
import {
  MAX_VISUAL_PLATES,
  TABLE_CAMERA_FOV,
  TABLE_CAMERA_POSITION,
} from '../../three/utils/tableSlots';
import type { MenuCategory } from '../../types/restaurant';

type TabCategory = 'all' | MenuCategory;

const CRAVING_RAIL = [
  { id: 'dim-sum' as MenuCategory, label: 'Dim Sum', img: assetUrl('assets/dishes/truffle-xlb.jpg') },
  { id: 'small-plates' as MenuCategory, label: 'Small Plates', img: assetUrl('assets/dishes/red-oil-wontons.jpg') },
  { id: 'wok' as MenuCategory, label: 'From The Wok', img: assetUrl('assets/dishes/kung-pao-prawns.jpg') },
  { id: 'roast' as MenuCategory, label: 'Roast', img: assetUrl('assets/dishes/peking-duck.jpg') },
  { id: 'noodles-rice' as MenuCategory, label: 'Noodles & Rice', img: assetUrl('assets/dishes/dan-dan-noodles.jpg') },
  { id: 'desserts' as MenuCategory, label: 'Patisserie', img: assetUrl('assets/dishes/yuzu-sesame-tart.jpg') },
];

/** Smoothly rolls the receipt total up/down matching reference video 00:11–00:17 */
function useAnimatedNumber(target: number, durationMs = 380): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startVal = currentRef.current;
    if (startVal === target) return;
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + (target - startVal) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

export function SetYourTableSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const menuColumnRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const thumbRefs = useRef<Record<string, HTMLImageElement | null>>({});

  const [activeCategory, setActiveCategory] = useState<TabCategory>('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [canvasMounted, setCanvasMounted] = useState(false);

  const tableItems = useRestaurantStore((s) => s.tableItems);
  const activeFlights = useRestaurantStore((s) => s.activeFlights);
  const selectedPlateDishId = useRestaurantStore((s) => s.selectedPlateDishId);
  const setSelectedPlateDishId = useRestaurantStore((s) => s.setSelectedPlateDishId);
  const addDishToTable = useRestaurantStore((s) => s.addDishToTable);
  const decrementDishFromTable = useRestaurantStore((s) => s.decrementDishFromTable);
  const removeDishFromTable = useRestaurantStore((s) => s.removeDishFromTable);
  const clearTable = useRestaurantStore((s) => s.clearTable);
  const updateReservationDraft = useRestaurantStore((s) => s.updateReservationDraft);
  const tier = useRestaurantStore((s) => s.graphicsTier);

  const isVisible = useViewVisibility(sectionRef, '450px', false);

  // Pre-warm and latch the 3D canvas as soon as user approaches OR launches a Hero-to-Table flight
  useEffect(() => {
    if ((isVisible || activeFlights.length > 0) && !canvasMounted) {
      setCanvasMounted(true);
    }
  }, [isVisible, activeFlights.length, canvasMounted]);

  const webglReady = useMemo(() => supportsWebGL(), []);
  const maxDpr = tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1;

  // Stable camera & WebGL configs — generously framed so the full round table NEVER clips!
  const cameraConfig = useMemo(
    () => ({
      position: TABLE_CAMERA_POSITION,
      fov: TABLE_CAMERA_FOV,
      near: 0.1,
      far: 50,
    }),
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

  const { totalDishes, subtotal, recommendedGuests } = computeTableTotals(tableItems);
  const animatedSubtotal = useAnimatedNumber(subtotal);
  const platesOnTableCount = Math.min(totalDishes, MAX_VISUAL_PLATES);

  const filteredDishes = useMemo(() => {
    return DISHES.filter((d) => {
      if (activeCategory !== 'all' && d.category !== activeCategory) return false;
      if (vegOnly && !(d.dietary.includes('veg') || d.dietary.includes('vegan'))) {
        return false;
      }
      return true;
    });
  }, [activeCategory, vegOnly]);

  const selectedPlateDish = selectedPlateDishId
    ? DISHES.find((d) => d.id === selectedPlateDishId)
    : null;
  const selectedPlateItem = selectedPlateDishId
    ? tableItems.find((i) => i.dishId === selectedPlateDishId)
    : null;

  const getQty = (dishId: string) =>
    tableItems.find((i) => i.dishId === dishId)?.quantity ?? 0;

  const handleAddFromMenu = (dishId: string, fallbackEl?: HTMLElement | null) => {
    const thumbEl = thumbRefs.current[dishId] ?? fallbackEl ?? null;
    addDishToTable(dishId, { source: 'menu', originEl: thumbEl });
  };

  const handleTablePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleTablePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <section
      id="set-your-table"
      ref={sectionRef}
      aria-labelledby="set-table-heading"
      className="surface-ivory relative pt-10 sm:pt-14 pb-6 sm:pb-8"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {/*
          Reference Video Asymmetric 2-Zone Layout (00:11–00:16):
          - LEFT (~43%): Full-height unclipped circular 3D wooden dining table (controls OUTSIDE the rim!)
          - RIGHT (~57%): "SET YOUR OWN TABLE" headline + category tabs directly above Menu List | YOUR TABLE Receipt
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-7 xl:gap-9 items-start">
          {/* LEFT ZONE (5 cols): Unclipped Circular 3D Wooden Dining Table */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col items-center">
            {/* Clean Status Bar ABOVE the Table (NEVER overlaps the wooden rim!) */}
            <div className="w-full max-w-[min(360px,88vw)] sm:max-w-[min(480px,64vh)] lg:max-w-[min(520px,68vh)] flex items-center justify-between gap-2 mb-2 px-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D8C7] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#1C1714] shadow-xs">
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#8E2430]" aria-hidden="true" />
                <span>
                  {platesOnTableCount} {platesOnTableCount === 1 ? 'Plate' : 'Plates'} on Table
                </span>
                {totalDishes > MAX_VISUAL_PLATES && (
                  <span className="ml-1 rounded-full bg-[#8E2430]/12 px-1.5 py-0.5 text-[10px] font-extrabold text-[#8E2430]">
                    +{totalDishes - MAX_VISUAL_PLATES} in bill
                  </span>
                )}
              </span>

              {totalDishes > 0 && (
                <button
                  type="button"
                  onClick={clearTable}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D8C7] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#574C43] hover:border-[#8E2430] hover:text-[#8E2430] shadow-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>

            {/* Full-Bleed Transparent 3D Wooden Table Stage — 100% Unclipped on ALL 4 Sides! */}
            <div
              id="set-table-stage"
              onPointerMove={handleTablePointerMove}
              onPointerLeave={handleTablePointerLeave}
              className="relative w-full max-w-[min(360px,88vw)] sm:max-w-[min(480px,64vh)] lg:max-w-[min(520px,68vh)] aspect-square flex items-center justify-center"
            >
              <div className="h-full w-full">
                {webglReady && canvasMounted ? (
                  <WebGLErrorBoundary
                    fallback={
                      <div className="flex h-full items-center justify-center p-6">
                        <div className="flex h-72 w-72 items-center justify-center rounded-full border-8 border-[#593A22] bg-[#EAD8B9] shadow-xl">
                          <span className="font-serif text-xl font-semibold text-[#1C1714]">
                            {totalDishes} Dishes Plated
                          </span>
                        </div>
                      </div>
                    }
                  >
                    <Canvas
                      frameloop={isVisible || activeFlights.length > 0 ? 'always' : 'never'}
                      camera={cameraConfig}
                      dpr={[1, maxDpr]}
                      gl={glConfig}
                      onCreated={({ gl }) => {
                        gl.domElement.addEventListener('webglcontextlost', (e) => {
                          e.preventDefault();
                        });
                      }}
                    >
                      <TableBuilderScene pointerRef={pointerRef} />
                    </Canvas>
                  </WebGLErrorBoundary>
                ) : (
                  <div className="flex h-full items-center justify-center p-8">
                    <div className="flex h-72 w-72 sm:h-80 sm:w-80 items-center justify-center rounded-full border-[10px] border-[#593A22] bg-[#EAD8B9] shadow-[0_24px_50px_rgba(28,23,20,0.14)]">
                      <span className="font-serif text-lg font-semibold text-[#574C43]">
                        Preparing 3D Table...
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Cleanly unobstructed 3D Canvas — ZERO floating cards cover the wooden rim! */}
            </div>

            {/* Dedicated Non-Overlapping Footer Slot BELOW the 3D Table (compact when idle!) */}
            <div className="mt-1.5 w-full max-w-[min(360px,88vw)] sm:max-w-[min(480px,64vh)] lg:max-w-[min(520px,68vh)] flex items-center justify-center">
              {selectedPlateDish && selectedPlateItem ? (
                <div className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#E3D8C7] bg-white px-4 py-2.5 shadow-[0_12px_32px_rgba(28,23,20,0.09)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#C99546] shrink-0 bg-[#241B16]">
                      <img
                        src={selectedPlateDish.imageTop}
                        alt={selectedPlateDish.name}
                        width={40}
                        height={40}
                        className="h-full w-full object-cover scale-[1.34] brightness-110 contrast-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-base font-bold text-[#1C1714]">
                        {selectedPlateDish.name}
                      </p>
                      <p className="tabular-nums-mono text-xs font-semibold text-[#8E2430]">
                        {selectedPlateItem.quantity}× ·{' '}
                        {formatPrice(selectedPlateDish.price * selectedPlateItem.quantity)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => decrementDishFromTable(selectedPlateDish.id)}
                      aria-label={`Remove one ${selectedPlateDish.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CBB8] text-[#1C1714] hover:border-[#8E2430] hover:text-[#8E2430] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="tabular-nums-mono w-5 text-center text-xs font-bold text-[#1C1714]">
                      {selectedPlateItem.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleAddFromMenu(selectedPlateDish.id, e.currentTarget)}
                      aria-label={`Add one more ${selectedPlateDish.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8E2430] text-white hover:bg-[#1B5E4B] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPlateDishId(null)}
                      aria-label="Close plate inspector"
                      className="ml-1 flex h-8 w-8 items-center justify-center rounded-full text-[#786C61] hover:text-[#1C1714] cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-center text-xs text-[#786C61] px-2">
                  {totalDishes === 0
                    ? 'Click + Add on any dish to fly it onto your round wooden table.'
                    : 'Click any 3D bowl on the table to adjust servings · Every serving gets its own bowl.'}
                </p>
              )}
            </div>
          </div>

          {/* RIGHT ZONE (7 cols): Headline + Tabs directly over Menu List & Live Receipt Card */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            {/* Editorial Headline matching Video 00:11–00:16 */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#8E2430]">
                  Interactive Table Builder
                </p>
                <h2
                  id="set-table-heading"
                  className="mt-1 font-serif text-4xl sm:text-5xl xl:text-[3.4rem] font-bold uppercase tracking-tight text-[#8E2430] leading-[0.94]"
                >
                  Set Your Own{' '}
                  <span className="italic font-normal text-[#1C1714] normal-case">Table</span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                aria-pressed={vegOnly}
                className={`self-start sm:self-end inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                  vegOnly
                    ? 'border-[#1B5E4B] bg-[#1B5E4B] text-white'
                    : 'border-[#D8CBB8] bg-white text-[#1B5E4B] hover:border-[#1B5E4B]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${vegOnly ? 'bg-[#FFD180]' : 'bg-[#1B5E4B]'}`}
                  aria-hidden="true"
                />
                Veg Only
              </button>
            </div>

            {/* Crisp Single-Line Category Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 border-b border-[#E3D8C7]">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[#8E2430] text-white shadow-xs'
                    : 'bg-[#F5EFE4] text-[#574C43] hover:text-[#1C1714]'
                }`}
              >
                All ({DISHES.length})
              </button>

              {MENU_CATEGORIES.map((cat) => {
                const active = cat.id === activeCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#8E2430] text-white shadow-xs'
                        : 'bg-[#F5EFE4] text-[#574C43] hover:text-[#1C1714]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Menu List (left) + YOUR TABLE Live Receipt (right) */}
            <div className="grid grid-cols-1 md:grid-cols-[1.45fr_1fr] gap-6 items-start">
              {/* Structured Editorial Menu List Card with Smooth Bottom Scroll Fade */}
              <div className="relative overflow-hidden rounded-3xl border border-[#E5DAC8] bg-white/90 shadow-[0_14px_38px_rgba(28,23,20,0.06)] min-w-0">
                <div
                  ref={menuColumnRef}
                  className="divide-y divide-[#EFE6D7] max-h-[520px] overflow-y-auto px-2.5 pt-1.5 pb-8"
                >
                  {filteredDishes.length === 0 ? (
                    <div className="py-10 text-center text-sm text-[#574C43]">
                      No vegetarian dishes in this chapter.{' '}
                      <button
                        type="button"
                        onClick={() => setVegOnly(false)}
                        className="font-bold text-[#8E2430] underline cursor-pointer"
                      >
                        Show all dishes
                      </button>
                    </div>
                  ) : (
                    filteredDishes.map((dish) => {
                      const qty = getQty(dish.id);
                      const isVeg =
                        dish.dietary.includes('veg') || dish.dietary.includes('vegan');
                      return (
                        <article
                          key={dish.id}
                          className={`group flex items-center gap-3 py-3 px-2.5 rounded-2xl transition-colors ${
                            qty > 0 ? 'bg-[#FBF4E9]' : 'hover:bg-[#FDFBF7]'
                          }`}
                        >
                          {/* Bright Zoomed Circular Dish Thumbnail (Origin Point for 3D Flying Dish!) */}
                          <button
                            type="button"
                            onClick={(e) => handleAddFromMenu(dish.id, e.currentTarget)}
                            aria-label={`Plate ${dish.name}`}
                            className="relative shrink-0 cursor-pointer"
                          >
                            <div
                              className={`h-14 w-14 overflow-hidden rounded-full border-2 bg-[#241B16] shadow-xs transition-transform duration-300 group-hover:scale-105 ${
                                qty > 0 ? 'border-[#8E2430]' : 'border-[#D9C7AB]'
                              }`}
                            >
                              <img
                                ref={(el) => {
                                  thumbRefs.current[dish.id] = el;
                                }}
                                src={dish.imageTop}
                                alt={dish.name}
                                width={56}
                                height={56}
                                loading="lazy"
                                className="h-full w-full object-cover scale-[1.34] brightness-110 contrast-105"
                              />
                            </div>
                            {qty > 0 && (
                              <span className="tabular-nums-mono absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#8E2430] text-[10px] font-bold text-white shadow">
                                {qty}
                              </span>
                            )}
                          </button>

                          {/* Uppercase Dish Name + Concise 1-Line Copy + Price */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-1.5">
                              <span
                                title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                                className={`mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
                                  isVeg ? 'border-[#1B5E4B]' : 'border-[#8E2430]'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isVeg ? 'bg-[#1B5E4B]' : 'bg-[#8E2430]'
                                  }`}
                                />
                              </span>
                              <h3 className="line-clamp-2 text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.04em] leading-snug text-[#1C1714]">
                                {dish.name}
                              </h3>
                              {dish.spiceLevel > 0 && (
                                <Flame
                                  className="mt-0.5 h-3 w-3 shrink-0 fill-[#C04A2B] text-[#C04A2B]"
                                  aria-label={`Spice level ${dish.spiceLevel}`}
                                />
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#574C43]">
                              {dish.description}
                            </p>
                            <span className="tabular-nums-mono mt-1 inline-block text-xs font-bold text-[#8E2430]">
                              {formatPrice(dish.price)}
                            </span>
                          </div>

                          {/* Sleek Horizontal + / Stepper Control */}
                          <div className="shrink-0">
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={(e) => handleAddFromMenu(dish.id, e.currentTarget)}
                                aria-label={`Add ${dish.name} to table`}
                                className="inline-flex h-9 items-center gap-1 rounded-full border border-[#8E2430] bg-white px-3.5 text-xs font-bold text-[#8E2430] transition-all hover:bg-[#8E2430] hover:text-white cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Add</span>
                              </button>
                            ) : (
                              <div className="inline-flex h-9 items-center gap-1 rounded-full bg-[#8E2430] px-1.5 text-white shadow-xs">
                                <button
                                  type="button"
                                  onClick={() => decrementDishFromTable(dish.id)}
                                  aria-label={`Decrease ${dish.name}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/20 cursor-pointer"
                                >
                                  <Minus className="h-3 w-3" aria-hidden="true" />
                                </button>
                                <span className="tabular-nums-mono w-4 text-center text-xs font-bold">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => handleAddFromMenu(dish.id, e.currentTarget)}
                                  aria-label={`Add one more ${dish.name}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/20 cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
                {/* Soft Bottom Fade Hint for Smooth Scrolling */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white via-white/80 to-transparent"
                />
              </div>

              {/* Iconic Reference-Style "YOUR TABLE" Live Receipt Card */}
              <aside
                aria-label="Your Table tasting receipt"
                className="overflow-hidden rounded-3xl border border-[#E3D8C7] bg-white shadow-[0_22px_54px_rgba(28,23,20,0.1)]"
              >
                <div className="flex items-center justify-between bg-[#8E2430] px-5 py-4 text-white">
                  <div>
                    <h3 className="font-serif text-2xl font-bold uppercase tracking-wider leading-none">
                      Your Table
                    </h3>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFD180]">
                      {recommendedGuests}
                    </p>
                  </div>
                  <span className="tabular-nums-mono flex h-8 min-w-8 items-center justify-center rounded-full bg-white px-2 text-xs font-extrabold text-[#8E2430]">
                    {totalDishes}
                  </span>
                </div>

                <div className="p-5">
                  <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
                    {tableItems.length === 0 ? (
                      <div className="py-10 text-center space-y-1.5">
                        <p className="font-serif text-lg font-semibold text-[#1C1714]">
                          No dishes plated yet
                        </p>
                        <p className="text-xs text-[#786C61]">
                          Click <strong>+ Add</strong> on any dish to watch it fly onto your 3D table.
                        </p>
                      </div>
                    ) : (
                      tableItems.map((item) => {
                        const dish = DISHES.find((d) => d.id === item.dishId);
                        if (!dish) return null;
                        const selected = selectedPlateDishId === dish.id;
                        return (
                          <div
                            key={item.dishId}
                            className={`flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-xs transition-colors ${
                              selected ? 'bg-[#FBF3E6] ring-1 ring-[#E3C9A0]' : 'hover:bg-[#FDFBF7]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedPlateDishId(dish.id)}
                              className="min-w-0 flex-1 flex items-center gap-2 text-left font-semibold text-[#1C1714] hover:text-[#8E2430] cursor-pointer"
                            >
                              <span className="h-7 w-7 overflow-hidden rounded-full border border-[#D9C7AB] shrink-0 bg-[#241B16]">
                                <img
                                  src={dish.imageTop}
                                  alt=""
                                  width={28}
                                  height={28}
                                  className="h-full w-full object-cover scale-[1.34] brightness-110"
                                />
                              </span>
                              <span className="truncate">
                                <span className="tabular-nums-mono font-extrabold text-[#8E2430] mr-1">
                                  {item.quantity}×
                                </span>
                                {dish.shortName}
                              </span>
                            </button>
                            <span className="tabular-nums-mono font-bold text-[#1C1714] shrink-0">
                              {formatPrice(dish.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeDishFromTable(dish.id)}
                              aria-label={`Remove ${dish.name}`}
                              className="text-[#8C8074] hover:text-[#8E2430] cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Dashed Receipt Perforation + Animated Big Total */}
                  <div className="mt-4 border-t-2 border-dashed border-[#E3D8C7] pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#574C43] shrink-0">
                        Table Total
                      </span>
                      <span className="tabular-nums-mono text-2xl xl:text-3xl font-extrabold text-[#8E2430]">
                        {formatPrice(animatedSubtotal)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        updateReservationDraft({ attachTableSelection: true });
                        scrollToAnchor('#reserve-table');
                      }}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1B5E4B] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_24px_rgba(27,94,75,0.24)] transition-all hover:bg-[#8E2430] cursor-pointer"
                    >
                      <span>Order With My Booking</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>

        {/* Compact Inline "craving..." Circular Dish Showcase (matching Video 00:17–00:18!) */}
        <div className="mt-7 border-t border-[#E6DCCA] pt-5">
          <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-7">
            <div className="shrink-0 md:w-36">
              <p className="font-serif italic text-2xl sm:text-3xl font-semibold text-[#8E2430] leading-none">
                craving...
              </p>
              <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-[#786C61]">
                Jump to chapter
              </span>
            </div>

            <div className="grid flex-1 grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
              {CRAVING_RAIL.map((item) => {
                const active = activeCategory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(item.id);
                      setVegOnly(false);
                      menuColumnRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                      });
                    }}
                    className="group flex flex-col items-center gap-2 text-center cursor-pointer"
                  >
                    <div
                      className={`relative h-16 w-16 sm:h-[74px] sm:w-[74px] rounded-full p-1 bg-white transition-all duration-300 group-hover:-translate-y-1 ${
                        active
                          ? 'ring-2 ring-[#8E2430] ring-offset-2 ring-offset-[#FDFBF7] shadow-[0_12px_24px_rgba(142,36,48,0.2)]'
                          : 'border border-[#E5DAC8] shadow-[0_8px_18px_rgba(28,23,20,0.1)]'
                      }`}
                    >
                      <div className="h-full w-full overflow-hidden rounded-full bg-[#241B16]">
                        <img
                          src={item.img}
                          alt={item.label}
                          width={74}
                          height={74}
                          loading="lazy"
                          className="h-full w-full object-cover scale-[1.34] brightness-110 contrast-105"
                        />
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold tracking-wide transition-colors ${
                        active ? 'text-[#8E2430]' : 'text-[#1C1714] group-hover:text-[#8E2430]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
