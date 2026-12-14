import { useEffect, useState } from 'react';
import { Pause, Play, Sparkles, Wine, X } from 'lucide-react';
import { formatPrice } from '../../config/brand';
import { COCKTAILS } from '../../data/cocktails';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import type { Cocktail } from '../../types/restaurant';

// Exact playful cycling adjectives matching reference video 00:37–00:44!
const KINETIC_ADJECTIVES = [
  'DANGEROUSLY',
  'MUCH TOO',
  'WILDLY',
  'SERIOUSLY',
];

const SECONDARY_BAR_NOTES = [
  'THE JADE BAR',
  'HAND-CARVED CRYSTAL ICE',
  'POURING UNTIL 1:30 AM',
  'ZERO-PROOF BOTANICAL EDITIONS',
  'SUNSET SESSIONS',
  'LATE-NIGHT VINYL DECKS',
  'CLARIFIED CITRUS ELIXIRS',
];

const CARD_TILTS = [
  '-rotate-[2.6deg]',
  'rotate-[2.2deg]',
  '-rotate-[1.8deg]',
  'rotate-[2.6deg]',
  '-rotate-[2.2deg]',
  'rotate-[1.8deg]',
  '-rotate-[2.4deg]',
  'rotate-[2.4deg]',
];
const CARD_OFFSETS = ['mt-0', 'mt-7', 'mt-2', 'mt-9', 'mt-1', 'mt-8', 'mt-3', 'mt-6'];

export function CocktailBarSection() {
  const [adjIndex, setAdjIndex] = useState(0);
  const [deckPaused, setDeckPaused] = useState(false);
  const [selectedCocktail, setSelectedCocktail] = useState<Cocktail | null>(null);
  const [zeroProofMode, setZeroProofMode] = useState(false);

  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const showToast = useRestaurantStore((s) => s.showToast);

  // Smoothly cycle DANGEROUSLY -> MUCH TOO -> WILDLY -> SERIOUSLY like reference video 00:37–00:44!
  useEffect(() => {
    if (motionPaused || deckPaused) return;
    const timer = window.setInterval(() => {
      setAdjIndex((i) => (i + 1) % KINETIC_ADJECTIVES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [motionPaused, deckPaused]);

  const activeAdjective = KINETIC_ADJECTIVES[adjIndex];
  const visibleCocktails = COCKTAILS.filter((c) =>
    !zeroProofMode ? true : c.zeroProofAvailable
  );
  const isPaused = motionPaused || deckPaused || Boolean(selectedCocktail);

  return (
    <section
      id="jade-bar"
      aria-labelledby="jade-bar-heading"
      className="surface-ivory relative overflow-hidden"
    >
      {/*
        BOLD ARCHITECTURAL DUAL-LAYER MARQUEE RIBBON (matching Video 00:36–00:44!)
        1. Primary Royal Claret Display Marquee with double-stitched gold inset borders (Right -> Left)
        2. Counter-Scrolling Botanical Emerald Micro-Ticker (Left -> Right)
      */}
      <div className="relative select-none">
        <div className="border-y-2 border-[#D99B43]/70 bg-[#8E2430] py-3.5 overflow-hidden shadow-[0_8px_24px_rgba(142,36,48,0.18)]">
          <div className="border-y border-[#FFD180]/30 py-1.5">
            <div className={`marquee-track-left ${motionPaused ? 'marquee-paused' : ''}`}>
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                  {COCKTAILS.map((c) => (
                    <span
                      key={`${dup}-${c.id}`}
                      className="mx-5 sm:mx-7 inline-flex items-center gap-5 text-sm sm:text-base font-extrabold uppercase tracking-[0.22em] text-[#FFFDF9]"
                    >
                      <span className="font-serif text-lg sm:text-xl tracking-[0.14em]">
                        {c.name}
                      </span>
                      <span className="tabular-nums-mono rounded-full border border-[#FFD180]/55 bg-black/20 px-2.5 py-0.5 text-[10px] font-bold text-[#FFD180]">
                        {c.indexLabel}
                      </span>
                      <span className="text-[#FFD180] text-sm" aria-hidden="true">
                        ✦
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Counter-Scrolling Botanical Emerald Sub-Ribbon */}
        <div className="bg-[#1B5E4B] py-1.5 overflow-hidden border-b border-[#E3D8C7]">
          <div className={`marquee-track-right ${motionPaused ? 'marquee-paused' : ''}`}>
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                {SECONDARY_BAR_NOTES.map((note, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="mx-5 inline-flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.28em] text-[#F5EFE4]"
                  >
                    <span>{note}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FFD180]" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Tight Editorial Cocktail Arena (ZERO dead blank space!) */}
      <div className="relative pt-7 sm:pt-9 pb-4 sm:pb-6">
        {/* Centered Kinetic Cycling Headline + Compact Bar Controls (matching Video 00:37–00:44!) */}
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D8C7] bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#8E2430] shadow-xs">
              <Wine className="h-3 w-3" aria-hidden="true" />
              The Cocktail Bar of KAZAN
            </span>

            <button
              type="button"
              onClick={() => setZeroProofMode((z) => !z)}
              aria-pressed={zeroProofMode}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                zeroProofMode
                  ? 'border-[#1B5E4B] bg-[#1B5E4B] text-white'
                  : 'border-[#E3D8C7] bg-white text-[#1B5E4B] hover:border-[#1B5E4B]'
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{zeroProofMode ? '0% Zero-Proof Only' : '0% Filter'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDeckPaused((p) => !p)}
              aria-label={deckPaused ? 'Resume cocktail carousel' : 'Pause cocktail carousel'}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D8C7] bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#574C43] hover:border-[#8E2430] hover:text-[#8E2430] transition-colors cursor-pointer"
            >
              {deckPaused ? (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>

          <h2
            id="jade-bar-heading"
            className="font-serif text-[2.4rem] sm:text-7xl lg:text-[5.8rem] font-extrabold uppercase leading-[0.88] tracking-tight select-none"
          >
            <span
              key={activeAdjective}
              className="block text-[#8E2430] transition-all duration-500"
            >
              {activeAdjective}
            </span>
            <span className="block text-[#1C1714]">DELICIOUS.</span>
          </h2>
        </div>

        {/*
          CONTINUOUS RIGHT-TO-LEFT AUTO-SCROLLING TILTED COCKTAIL DECK (matching Video 00:38–00:44!)
          Tucked closely up toward the giant headline (-mt-2 sm:-mt-5) with hover-to-pause & click-to-inspect!
        */}
        <div className="relative z-20 -mt-1 sm:-mt-4 overflow-hidden pt-6 pb-8">
          {/* Soft Edge Vignette Masks on Left & Right for seamless infinite entrance/exit */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-10 sm:w-20 bg-gradient-to-r from-[#FDFBF7] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-30 w-10 sm:w-20 bg-gradient-to-l from-[#FDFBF7] to-transparent"
          />

          <div
            className={`cocktail-deck-marquee items-start ${isPaused ? 'marquee-paused' : ''}`}
          >
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex shrink-0 items-start gap-6 sm:gap-8 pr-6 sm:pr-8"
                aria-hidden={dup === 1}
              >
                {visibleCocktails.map((cocktail, i) => {
                  const tilt = CARD_TILTS[i % CARD_TILTS.length];
                  const stagger = CARD_OFFSETS[i % CARD_OFFSETS.length];
                  return (
                    <article
                      key={`${dup}-${cocktail.id}`}
                      className={`${stagger} ${motionPaused ? '' : tilt} group relative w-[250px] sm:w-[285px] shrink-0 transition-all duration-400 ease-out hover:rotate-0 hover:-translate-y-3 hover:scale-[1.03] hover:z-30`}
                    >
                      {/* Iconic Reference-Style Floating Crimson Index Number Peeking Top-Right (01..08) */}
                      <span
                        aria-hidden="true"
                        className="tabular-nums-mono pointer-events-none absolute -top-5 right-3 z-20 font-serif text-4xl sm:text-5xl font-extrabold text-[#8E2430] drop-shadow-[0_4px_12px_rgba(253,251,247,0.95)]"
                      >
                        {cocktail.indexLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedCocktail(cocktail)}
                        className="relative block w-full overflow-hidden rounded-[1.75rem] border border-[#E3D8C7] bg-[#16110E] text-left shadow-[0_22px_50px_rgba(28,23,20,0.2)] transition-shadow group-hover:border-[#D99B43] group-hover:shadow-[0_30px_68px_rgba(28,23,20,0.28)] cursor-pointer"
                      >
                        <div className="relative h-[335px] sm:h-[375px] overflow-hidden">
                          <img
                            src={cocktail.image}
                            alt={cocktail.name}
                            width={420}
                            height={560}
                            loading="lazy"
                            className="h-full w-full object-cover brightness-105 transition-transform duration-700 group-hover:scale-108"
                          />
                          <div
                            className="absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(16,12,10,0.18) 0%, transparent 38%, rgba(16,12,10,0.52) 68%, rgba(16,12,10,0.94) 100%)',
                            }}
                          />

                          {/* Zero-Proof Pill Top-Left */}
                          {cocktail.zeroProofAvailable && (
                            <span className="absolute top-3.5 left-3.5 rounded-full bg-[#1B5E4B]/92 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white shadow-sm">
                              0% Option
                            </span>
                          )}

                          {/* Bottom Editorial Card Bar */}
                          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 space-y-1.5">
                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#FFD180] truncate">
                              {cocktail.spirit}
                            </p>
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-tight text-white leading-tight">
                                {cocktail.name}
                              </h3>
                              <span className="tabular-nums-mono text-sm font-extrabold text-[#FFD180] shrink-0">
                                {formatPrice(cocktail.price)}
                              </span>
                            </div>
                            <p className="text-[11px] text-white/80 line-clamp-1">
                              {cocktail.tagline}
                            </p>
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#786C61]">
          Hover to pause · Click any elixir for full tasting notes &amp; flavor profile
        </p>

        {/* Expanded Crisp Pure-White Cocktail Tasting Profile Drawer Card */}
        {selectedCocktail && (
          <div className="relative z-20 mx-auto mt-6 max-w-3xl px-4">
            <div className="rounded-3xl border border-[#E3D8C7] bg-white p-6 sm:p-8 text-[#1C1714] shadow-[0_24px_64px_rgba(28,23,20,0.14)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedCocktail.image}
                    alt={selectedCocktail.name}
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-2xl object-cover border border-[#E3D8C7] shrink-0"
                  />
                  <div>
                    <span className="tabular-nums-mono text-xs font-bold uppercase tracking-[0.24em] text-[#8E2430]">
                      Elixir {selectedCocktail.indexLabel} · {formatPrice(selectedCocktail.price)}
                    </span>
                    <h3 className="mt-0.5 font-serif text-2xl sm:text-3xl font-bold text-[#1C1714]">
                      {selectedCocktail.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-[#1B5E4B]">
                      {selectedCocktail.spirit}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCocktail(null)}
                  aria-label="Close tasting profile"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E3D8C7] text-[#574C43] hover:border-[#8E2430] hover:text-[#8E2430] cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-4 text-sm text-[#574C43] leading-relaxed">
                {selectedCocktail.notes}
              </p>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(
                  [
                    ['Smoky', selectedCocktail.flavorProfile.smoky],
                    ['Citrus', selectedCocktail.flavorProfile.citrus],
                    ['Botanical', selectedCocktail.flavorProfile.botanical],
                    ['Spice', selectedCocktail.flavorProfile.spice],
                  ] as const
                ).map(([label, val]) => (
                  <div key={label} className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-[#574C43]">{label}</span>
                      <span className="tabular-nums-mono font-bold text-[#8E2430]">{val}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#EFE7DA]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1B5E4B] to-[#D9821E]"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE7DA] pt-4">
                <span className="text-xs text-[#574C43]">
                  {selectedCocktail.zeroProofAvailable
                    ? 'Available as a full-botanical 0.0% distillation upon request.'
                    : 'Spirit-forward classic — served over hand-carved clear ice.'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Noted "${selectedCocktail.name}" for your bartender`);
                    setSelectedCocktail(null);
                  }}
                  className="rounded-full bg-[#8E2430] px-5 py-2 text-xs font-bold uppercase tracking-[0.15em] text-white hover:bg-[#1B5E4B] cursor-pointer"
                >
                  Bookmark Elixir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
