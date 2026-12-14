import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Pause, Play, Plus } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { CHEF_SPECIALS } from '../../data/spaces';
import { useRestaurantStore } from '../../store/useRestaurantStore';

const SLIDE_DURATION_MS = 3200;

// Dynamic per-special jewel atmosphere shift matching reference video 00:45–00:47!
const SPECIAL_GRADIENTS = [
  'from-[#A11D2E] via-[#801523] to-[#520D17]', // Wok-Seared Black Pepper Wagyu
  'from-[#8F2430] via-[#6C1A28] to-[#3B1822]', // Hand-Folded Truffle XLB
  'from-[#9E2A1F] via-[#7B1D1B] to-[#4E1014]', // Carved Roast Peking Duck
];

const FLOATING_EMBERS = [
  { left: '54%', bottom: '12%', delay: '0s', size: 'h-2 w-2' },
  { left: '66%', bottom: '18%', delay: '0.6s', size: 'h-2.5 w-2.5' },
  { left: '78%', bottom: '10%', delay: '1.3s', size: 'h-1.5 w-1.5' },
  { left: '86%', bottom: '22%', delay: '1.9s', size: 'h-2 w-2' },
  { left: '60%', bottom: '30%', delay: '2.4s', size: 'h-1.5 w-1.5' },
  { left: '72%', bottom: '26%', delay: '0.9s', size: 'h-2 w-2' },
];

export function ChefSpecialsSection() {
  const [index, setIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [localPaused, setLocalPaused] = useState(false);

  const globalPaused = useRestaurantStore((s) => s.motionPaused);
  const addDishToTable = useRestaurantStore((s) => s.addDishToTable);

  const effectivePaused = globalPaused || localPaused;
  const active = CHEF_SPECIALS[index] ?? CHEF_SPECIALS[0];
  const outgoing = outgoingIndex !== null ? CHEF_SPECIALS[outgoingIndex] : null;
  const gradientClass = SPECIAL_GRADIENTS[index % SPECIAL_GRADIENTS.length];

  const transitionTo = useCallback(
    (nextIdx: number) => {
      if (nextIdx === index) return;
      setOutgoingIndex(index);
      setIndex(nextIdx);
    },
    [index]
  );

  // Clear outgoing exiting dish cleanly after its 650ms spin-out completes
  useEffect(() => {
    if (outgoingIndex === null) return;
    const t = window.setTimeout(() => setOutgoingIndex(null), 650);
    return () => window.clearTimeout(t);
  }, [outgoingIndex]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (effectivePaused || prefersReduced) return;

    const timer = window.setInterval(() => {
      transitionTo((index + 1) % CHEF_SPECIALS.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [effectivePaused, index, transitionTo]);

  const step = (dir: -1 | 1) =>
    transitionTo((index + dir + CHEF_SPECIALS.length) % CHEF_SPECIALS.length);

  return (
    <section
      aria-labelledby="specials-heading"
      className="surface-ivory relative py-3 sm:py-5"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
        <div
          className={`relative overflow-hidden rounded-[2rem] border border-[#E5AA52]/45 bg-gradient-to-br ${gradientClass} px-6 py-8 sm:px-11 sm:py-11 lg:px-14 lg:py-12 shadow-[0_24px_64px_rgba(126,22,36,0.26)] transition-colors duration-700`}
        >
          {/* High-Visibility Rotating Volumetric Crimson-Gold Sunburst Rays (matching Video 00:45–00:47!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 lg:right-[4%] top-1/2 h-[780px] w-[780px] -translate-y-1/2 opacity-65"
          >
            <div
              className={`h-full w-full rounded-full specials-sunburst-spin ${
                effectivePaused ? 'marquee-paused' : ''
              }`}
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(255,212,130,0.34) 0deg 9deg, transparent 9deg 22.5deg)',
                maskImage: 'radial-gradient(circle, black 18%, transparent 72%)',
                WebkitMaskImage: 'radial-gradient(circle, black 18%, transparent 72%)',
              }}
            />
          </div>

          {/* Warm Radial Ember Spotlight Behind Plate */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-1/2 h-[440px] w-[440px] -translate-y-1/2 rounded-full opacity-60 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(242,169,59,0.65) 0%, rgba(157,31,47,0) 70%)',
            }}
          />

          {/* Floating Animated Golden Hearth Spark Embers */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {FLOATING_EMBERS.map((ember, i) => (
              <span
                key={i}
                style={{ left: ember.left, bottom: ember.bottom, animationDelay: ember.delay }}
                className={`absolute rounded-full bg-[#FFD180] shadow-[0_0_12px_#FFB347] specials-ember ${ember.size} ${
                  effectivePaused ? 'marquee-paused' : ''
                }`}
              />
            ))}
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10">
            {/* LEFT: Snappy 3D Flip-Up Kinetic Editorial Special Copy */}
            <div key={active.id} className="lg:col-span-7 space-y-3.5 sm:space-y-5 text-center lg:text-left">
              <div className="specials-copy-enter flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD180]/60 bg-black/25 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD180] backdrop-blur-sm">
                  <Flame className="h-3 w-3 text-[#FF9B42]" aria-hidden="true" />
                  {active.eyebrow}
                </span>
                <span className="rounded-full bg-[#1B5E4B]/92 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                  {active.availableCount}
                </span>
              </div>

              <h2
                id="specials-heading"
                style={{ animationDelay: '60ms' }}
                className="specials-copy-enter font-serif text-[2rem] sm:text-5xl lg:text-[4.3rem] font-extrabold uppercase leading-[0.92] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.35)]"
              >
                <span className="block italic font-normal normal-case text-[#FFD180] text-2xl sm:text-4xl lg:text-[2.7rem] mb-1">
                  {active.headline}
                </span>
                <span>{active.highlight}</span>
              </h2>

              <p
                style={{ animationDelay: '115ms' }}
                className="specials-copy-enter max-w-xl mx-auto lg:mx-0 text-xs sm:text-sm lg:text-base text-white/90 leading-relaxed"
              >
                {active.description}
              </p>

              <div
                style={{ animationDelay: '165ms' }}
                className="specials-copy-enter flex flex-wrap items-center justify-center lg:justify-start gap-3.5 sm:gap-4 pt-1"
              >
                <span className="tabular-nums-mono text-3xl sm:text-4xl font-extrabold text-[#FFD180]">
                  {formatPrice(active.price)}
                </span>
                <button
                  type="button"
                  onClick={() => addDishToTable(active.dishId)}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-[#8E2430] shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition-all hover:scale-105 hover:bg-[#FFD180] hover:text-[#1C1714] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Special to Table</span>
                </button>
              </div>

              {/* Animated Progress Pills + Accessible Prev / Next / Pause Controls */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous chef special"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white hover:bg-white hover:text-[#8E2430] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next chef special"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white hover:bg-white hover:text-[#8E2430] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocalPaused((p) => !p)}
                    aria-label={effectivePaused ? 'Play chef specials' : 'Pause chef specials'}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white hover:bg-white hover:text-[#8E2430] transition-colors cursor-pointer"
                  >
                    {effectivePaused ? (
                      <Play className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  {CHEF_SPECIALS.map((sp, i) => {
                    const isCur = i === index;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => transitionTo(i)}
                        className={`relative overflow-hidden rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                          isCur
                            ? 'bg-black/35 text-white border border-[#FFD180]/65'
                            : 'bg-black/20 text-white/70 hover:text-white border border-white/15'
                        }`}
                      >
                        {isCur && (
                          <span
                            key={`prog-${active.id}`}
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 bg-[#FFD180]/30 specials-progress-bar ${
                              effectivePaused ? 'marquee-paused' : ''
                            }`}
                          />
                        )}
                        <span className="relative z-10">
                          0{i + 1} · {sp.highlight.split(' ').slice(-2).join(' ')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Dual Outgoing + Incoming Wheel-Spin Dish Stage with Golden Shockwave Pulse! */}
            <div className="lg:col-span-5 flex justify-center py-4 sm:py-2">
              <div className="relative h-52 w-52 sm:h-76 sm:w-76 lg:h-80 lg:w-80">
                {/* Expanding Golden Shockwave Ring on Every Slide Change */}
                <div
                  key={`wave-${active.id}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#FFD180] specials-shockwave"
                />

                {/* Outer Counter-Rotating Dashed Brass Orbit Ring */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-7 rounded-full border-2 border-dashed border-[#FFD180]/40 specials-ring-ccw ${
                    effectivePaused ? 'marquee-paused' : ''
                  }`}
                />
                {/* Inner Crisp Gold Halo Ring */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-full border border-[#FFD180]/60"
                />

                {/* Simultaneous Outgoing Spinning-Out Dish */}
                {outgoing && (
                  <div
                    key={`out-${outgoing.id}-${index}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 specials-dish-exit"
                  >
                    <div className="h-full w-full rounded-full p-2.5 bg-gradient-to-br from-[#FFFDF8] via-[#F2E6D2] to-[#C99546] shadow-2xl">
                      <div className="h-full w-full overflow-hidden rounded-full bg-[#241B16]">
                        <img
                          src={outgoing.image}
                          alt=""
                          width={360}
                          height={360}
                          className="h-full w-full object-cover scale-[1.34] brightness-110"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Incoming Spring-Bounce Spinning Dish + Continuous Turntable Orbit */}
                <div key={`in-${active.id}`} className="relative h-full w-full specials-dish-enter">
                  <div
                    className={`h-full w-full rounded-full p-2.5 bg-gradient-to-br from-[#FFFDF8] via-[#F2E6D2] to-[#C99546] shadow-[0_28px_72px_rgba(20,6,8,0.52)] specials-plate-orbit ${
                      effectivePaused ? 'marquee-paused' : ''
                    }`}
                  >
                    <div className="h-full w-full overflow-hidden rounded-full bg-[#241B16] ring-2 ring-[#C99546]/80">
                      <img
                        src={active.image}
                        alt={active.highlight}
                        width={360}
                        height={360}
                        loading="lazy"
                        className="h-full w-full object-cover scale-[1.34] brightness-110 contrast-105"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
