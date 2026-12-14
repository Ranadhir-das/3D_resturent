import { useEffect, useRef } from 'react';
import { DISHES } from '../../data/dishes';
import {
  useRestaurantStore,
  type DishFlight,
} from '../../store/useRestaurantStore';
import {
  computeTableSlot,
  expandTablePlates,
  projectTableSlotToViewport,
} from '../../three/utils/tableSlots';
import type { Dish } from '../../types/restaurant';

const BOWL_RIM_COLORS: Record<Dish['bowlGlaze'], { shell: string; rim: string }> = {
  obsidian: { shell: '#F3ECE0', rim: '#C99546' },
  celadon: { shell: '#7EA896', rim: '#E2B35E' },
  sandstone: { shell: '#EFE4D2', rim: '#D49A42' },
  terracotta: { shell: '#B84A39', rim: '#E5B05A' },
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function FlyingBowlInstance({ flight }: { flight: DishFlight }) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const bowlRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const completeDishFlight = useRestaurantStore((s) => s.completeDishFlight);

  const dish = DISHES.find((d) => d.id === flight.dishId);

  useEffect(() => {
    if (!dish) {
      completeDishFlight(flight.flightId, flight.instanceKey);
      return;
    }

    const isHero = flight.source === 'hero';
    const startTime = performance.now();
    const startScrollY = window.scrollY;
    let userInterruptedScroll = false;

    const handleUserScrollInterrupt = () => {
      userInterruptedScroll = true;
    };

    if (isHero) {
      window.addEventListener('wheel', handleUserScrollInterrupt, { passive: true, once: true });
      window.addEventListener('touchstart', handleUserScrollInterrupt, { passive: true, once: true });
    }

    const computeScrollTarget = (): number => {
      const sectionEl = document.getElementById('set-your-table');
      if (!sectionEl) return startScrollY;
      const top = sectionEl.getBoundingClientRect().top + window.scrollY - 68;
      return Math.max(0, top);
    };

    const targetScrollY = isHero ? computeScrollTarget() : startScrollY;
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / flight.durationMs);

      // 1. For Hero -> Table transfer, perform silky ease-in-out scroll over first 76% of flight
      if (isHero && !userInterruptedScroll) {
        const scrollT = Math.min(1, rawT / 0.76);
        const easedScroll = easeInOutCubic(scrollT);
        const nextY = startScrollY + (targetScrollY - startScrollY) * easedScroll;
        window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
      }

      // 2. Compute final viewport destination of this exact 3D plate slot on the wooden table.
      // During Hero->Table auto-scroll, project onto where the stage WILL rest once scroll finishes
      // so the flying bowl stays 100% visible inside the viewport the entire flight and lands pixel-exact!
      const stageEl = document.getElementById('set-table-stage');
      let targetX = window.innerWidth * 0.24;
      let targetY = window.innerHeight * 0.52;
      let targetSize = 112;

      if (stageEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const scrollRemaining =
          isHero && !userInterruptedScroll ? targetScrollY - window.scrollY : 0;
        const effectiveRect =
          Math.abs(scrollRemaining) > 0.5
            ? new DOMRect(
                stageRect.left,
                stageRect.top - scrollRemaining,
                stageRect.width,
                stageRect.height
              )
            : stageRect;

        const currentItems = useRestaurantStore.getState().tableItems;
        const plates = expandTablePlates(currentItems);
        const idx = plates.findIndex((p) => p.instanceKey === flight.instanceKey);
        const slotIndex = idx >= 0 ? idx : Math.max(0, plates.length - 1);
        const slot = computeTableSlot(slotIndex, Math.max(1, plates.length));
        const projected = projectTableSlotToViewport(slot, effectiveRect);
        targetX = projected.x;
        targetY = projected.y;
        targetSize = projected.diameter;
      }

      // 3. Compute graceful parabolic 3D flight trajectory
      const moveT = isHero ? easeInOutCubic(rawT) : easeOutCubic(rawT);
      const liftArc = Math.sin(rawT * Math.PI); // 0 at takeoff -> 1 at peak -> 0 on touchdown

      // Quadratic Bezier control point arcs upward & gracefully toward center-left
      const ctrlX = (flight.originX + targetX) * 0.5 + (isHero ? -30 : -18);
      const ctrlY = Math.min(flight.originY, targetY) - (isHero ? 150 : 115);

      const inv = 1 - moveT;
      const curX =
        inv * inv * flight.originX +
        2 * inv * moveT * ctrlX +
        moveT * moveT * targetX;
      const curY =
        inv * inv * flight.originY +
        2 * inv * moveT * ctrlY +
        moveT * moveT * targetY;

      // Dynamic bowl diameter morph + subtle mid-air altitude swell
      const baseSize = flight.originSize + (targetSize - flight.originSize) * moveT;
      const altitudeSwell = 1 + liftArc * (isHero ? 0.14 : 0.26);
      const curSize = baseSize * altitudeSwell;

      // Realistic 3D pitch & roll as bowl sails through the air, flattening cleanly at touchdown
      const rotX = liftArc * (isHero ? 26 : 22);
      const rotY = liftArc * (isHero ? -18 : -20);
      const rotZ = liftArc * (isHero ? -14 : -12);

      // Dynamic shadow separates downward & softens with altitude, snapping tight on landing
      const shadowOffsetY = 6 + liftArc * (isHero ? 42 : 30);
      const shadowOffsetX = 4 + liftArc * 14;
      const shadowScale = 0.96 - liftArc * 0.14;
      const shadowOpacity = 0.36 - liftArc * 0.14;

      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        wrapperRef.current.style.opacity = rawT > 0.96 ? String((1 - rawT) / 0.04) : '1';
      }

      if (bowlRef.current) {
        bowlRef.current.style.width = `${curSize}px`;
        bowlRef.current.style.height = `${curSize}px`;
        bowlRef.current.style.transform = `translate(-50%, -50%) perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`;
      }

      if (shadowRef.current) {
        shadowRef.current.style.width = `${curSize * 0.98}px`;
        shadowRef.current.style.height = `${curSize * 0.98}px`;
        shadowRef.current.style.opacity = String(shadowOpacity);
        shadowRef.current.style.transform = `translate(calc(-50% + ${shadowOffsetX}px), calc(-50% + ${shadowOffsetY}px)) scale(${shadowScale})`;
      }

      if (glowRef.current) {
        glowRef.current.style.width = `${curSize * 1.38}px`;
        glowRef.current.style.height = `${curSize * 1.38}px`;
        glowRef.current.style.opacity = String(liftArc * 0.45);
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        completeDishFlight(flight.flightId, flight.instanceKey);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (isHero) {
        window.removeEventListener('wheel', handleUserScrollInterrupt);
        window.removeEventListener('touchstart', handleUserScrollInterrupt);
      }
    };
  }, [dish, flight, completeDishFlight]);

  if (!dish) return null;
  const palette = BOWL_RIM_COLORS[dish.bowlGlaze];

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        willChange: 'transform, opacity',
        transform: `translate3d(${flight.originX}px, ${flight.originY}px, 0)`,
      }}
    >
      {/* Warm Golden Air-Trail Glow */}
      <div
        ref={glowRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          transform: 'translate(-50%, -50%)',
          borderRadius: '9999px',
          background:
            'radial-gradient(circle, rgba(242,169,59,0.52) 0%, rgba(142,36,48,0.16) 48%, transparent 72%)',
          filter: 'blur(14px)',
          opacity: 0,
        }}
      />

      {/* Dynamic Altitude Cast Shadow */}
      <div
        ref={shadowRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          borderRadius: '9999px',
          background: 'radial-gradient(circle, rgba(28,16,8,0.68) 0%, rgba(28,16,8,0) 72%)',
          filter: 'blur(10px)',
          willChange: 'transform, opacity',
        }}
      />

      {/* Photorealistic Bright Porcelain Vessel + Brushed Gold Rim + Vibrant Dish Top */}
      <div
        ref={bowlRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${flight.originSize}px`,
          height: `${flight.originSize}px`,
          borderRadius: '9999px',
          padding: '4.5%',
          background: `radial-gradient(circle at 30% 25%, #FFFFFF, ${palette.shell} 42%, ${palette.rim} 100%)`,
          boxShadow: `inset 0 0 0 2px ${palette.rim}, 0 10px 26px rgba(28,18,10,0.28)`,
          willChange: 'transform, width, height',
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-full bg-[#241B16]">
          <img
            src={dish.imageTop}
            alt=""
            className="h-full w-full object-cover scale-[1.36] brightness-110 contrast-105"
          />
          {/* Subtle Specular Ceramic Rim Highlight */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,250,240,0.22) 0%, transparent 45%, rgba(0,0,0,0.12) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function FlyingDishOverlay() {
  const activeFlights = useRestaurantStore((s) => s.activeFlights);

  if (activeFlights.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {activeFlights.map((flight) => (
        <FlyingBowlInstance key={flight.flightId} flight={flight} />
      ))}
    </div>
  );
}
