import { useEffect, useRef, useState } from 'react';
import { Flame, MoveHorizontal, Wind } from 'lucide-react';
import { assetUrl } from '../../config/assets';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import { useRestaurantStore } from '../../store/useRestaurantStore';

const BOTTOM_MARQUEE_WORDS = [
  { text: 'TOSSED TO ORDER', outlined: true },
  { text: 'SINCE THE FIRST FLAME', outlined: false },
  { text: 'HAND-PLEATED DAILY', outlined: true },
  { text: '450°C CARBON STEEL', outlined: false },
] as const;

export function FireVsSteamSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fireVideoRef = useRef<HTMLVideoElement | null>(null);
  const [splitPct, setSplitPct] = useState(50);
  const draggingRef = useRef(false);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);

  useEffect(() => {
    const vid = fireVideoRef.current;
    if (!vid) return;
    if (motionPaused) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [motionPaused]);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(12, Math.min(88, raw)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPct((p) => Math.max(12, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((p) => Math.min(88, p + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitPct(12);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplitPct(88);
    }
  };

  return (
    <section
      id="fire-vs-steam"
      aria-labelledby="elements-heading"
      className="surface-ivory relative pt-4 sm:pt-6 pb-3 sm:pb-5 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Clean Non-Overlapping Header Row (never collides with Fire/Steam text on mobile!) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-[#8E2430]">
              Two Stations · One Kitchen
            </p>
            <h2
              id="elements-heading"
              className="mt-1 font-serif text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#1C1714] leading-[0.95]"
            >
              Fire{' '}
              <span className="italic font-normal normal-case text-[#8E2430]">vs.</span>{' '}
              Steam
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Presets (super convenient on mobile & desktop) */}
            <div className="inline-flex items-center rounded-full border border-[#E3D8C7] bg-white p-1 shadow-xs">
              {(
                [
                  ['Fire', 82],
                  ['50 / 50', 50],
                  ['Steam', 18],
                ] as const
              ).map(([label, pct]) => {
                const active = Math.abs(splitPct - pct) < 8;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSplitPct(pct)}
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#8E2430] text-white'
                        : 'text-[#574C43] hover:text-[#1C1714]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToAnchor('#reserve-table')}
              className="inline-flex items-center rounded-full bg-[#1B5E4B] px-4 sm:px-5 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-white shadow-xs transition-colors hover:bg-[#8E2430] cursor-pointer"
            >
              Book Hearth Seat
            </button>
          </div>
        </div>

        {/* Interactive Split-Screen Live Video vs. Steam Stage */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'pan-y' }}
          className="relative h-[340px] sm:h-[480px] lg:h-[550px] w-full overflow-hidden rounded-[1.75rem] sm:rounded-[2rem] border border-[#E3D8C7] bg-[#16110E] select-none cursor-ew-resize shadow-[0_24px_64px_rgba(28,23,20,0.16)]"
        >
          {/* RIGHT LAYER: STEAM (Full Base) */}
          <div className="absolute inset-0">
            <img
              src={assetUrl('assets/spaces/steam-craft.jpg')}
              alt="Bamboo dim sum steamers rising with aromatic steam in the jade atelier"
              width={1400}
              height={788}
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover brightness-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(245deg, rgba(16,58,46,0.72) 0%, rgba(16,58,46,0.18) 52%, rgba(16,58,46,0.45) 100%)',
              }}
            />

            <div className="absolute right-4 sm:right-10 lg:right-12 bottom-5 sm:bottom-10 max-w-[44%] sm:max-w-sm text-right space-y-1.5 sm:space-y-2 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#1B5E4B]/90 px-3 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-sm">
                <Wind className="h-3 w-3 text-[#FFD180]" aria-hidden="true" />
                100°C Cedar Steam
              </span>
              <p className="font-serif text-3xl sm:text-6xl font-extrabold tracking-wider text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
                STEAM
              </p>
              <p className="hidden sm:block text-xs sm:text-sm text-white/90 leading-relaxed">
                0.7mm hand-pleated translucent dumplings, clarified broths, and unhurried aromatic precision.
              </p>
            </div>
          </div>

          {/* LEFT LAYER: LIVE FIRE VIDEO (Clipped cleanly to splitPct%) */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <video
              ref={fireVideoRef}
              src={assetUrl('assets/video/kitchen-hearth.webm')}
              poster={assetUrl('assets/spaces/fire-hearth.jpg')}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="h-full w-full object-cover object-center brightness-95 contrast-110 saturate-115"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(115deg, rgba(114,22,30,0.74) 0%, rgba(114,22,30,0.18) 52%, rgba(114,22,30,0.42) 100%)',
              }}
            />

            <div className="absolute left-4 sm:left-10 lg:left-12 bottom-5 sm:bottom-10 max-w-[44%] sm:max-w-sm text-left space-y-1.5 sm:space-y-2 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD180]/55 bg-[#8E2430]/90 px-3 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD180] backdrop-blur-sm">
                <Flame className="h-3 w-3" aria-hidden="true" />
                450°C Lychee Flame
              </span>
              <p className="font-serif text-3xl sm:text-6xl font-extrabold tracking-wider text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
                FIRE
              </p>
              <p className="hidden sm:block text-xs sm:text-sm text-white/90 leading-relaxed">
                Seasoned carbon steel kissed by roaring wood flame—sealing caramelized wok hei in seconds.
              </p>
            </div>
          </div>

          {/* Minimal Top Drag Cue */}
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-20">
            <span className="rounded-full border border-white/30 bg-black/45 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md whitespace-nowrap">
              Drag Handle to Compare
            </span>
          </div>

          {/* Draggable Brushed-Gold Divider & Royal Claret Handle */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Compare Fire and Steam kitchen stations"
            aria-valuemin={12}
            aria-valuemax={88}
            aria-valuenow={Math.round(splitPct)}
            onKeyDown={handleSliderKeyDown}
            style={{ left: `${splitPct}%` }}
            className="absolute top-0 bottom-0 z-30 -translate-x-1/2 flex items-center justify-center focus-visible:outline-none"
          >
            <div className="h-full w-[2.5px] bg-gradient-to-b from-white/40 via-[#FFD180] to-white/40 shadow-[0_0_20px_rgba(255,209,128,0.85)]" />
            <div className="absolute flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#FFD180] bg-[#8E2430] text-white shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-transform hover:scale-110">
              <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/*
        MONUMENTAL ALTERNATING SOLID / OUTLINED MARQUEE #2 (Reference Video 00:53–00:57)
        Frames the bottom edge of Fire vs. Steam directly above the Footer!
      */}
      <div
        aria-hidden="true"
        className="mt-5 sm:mt-7 bg-[#FDFBF7] py-2 sm:py-3 select-none overflow-hidden"
      >
        <div className={`marquee-track-right ${motionPaused ? 'marquee-paused' : ''}`}>
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {BOTTOM_MARQUEE_WORDS.map((item) => (
                <span
                  key={`${dup}-${item.text}`}
                  className={`mx-3 sm:mx-6 font-sans text-4xl sm:text-7xl lg:text-[5.5rem] font-black uppercase tracking-[-0.025em] leading-[0.95] ${
                    item.outlined ? 'text-transparent' : 'text-[#B01627]'
                  }`}
                  style={item.outlined ? { WebkitTextStroke: '1.8px #B01627' } : undefined}
                >
                  {item.text}{' '}
                  <span
                    className="ml-2 sm:ml-4 text-[#D9821E] font-black"
                    style={{ WebkitTextStroke: '0px' }}
                    aria-hidden="true"
                  >
                    •
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
