import { useState } from 'react';
import { ArrowUpRight, Users } from 'lucide-react';
import { DINING_SPACES } from '../../data/spaces';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { scrollToAnchor } from '../../hooks/useLenisGsap';

export function SpacesGallerySection() {
  // Start with "The Jade Bar" (center index 4) expanded — symmetric strips on left & right like video 00:22–00:23!
  const [activeId, setActiveId] = useState<string>(DINING_SPACES[4]?.id ?? DINING_SPACES[0].id);
  const updateReservationDraft = useRestaurantStore((s) => s.updateReservationDraft);

  const handleBookSpace = (zoneId?: 'main-hearth' | 'chefs-counter' | 'jade-bar' | 'private-vault') => {
    if (zoneId) {
      updateReservationDraft({ zoneId });
    }
    scrollToAnchor('#reserve-table');
  };

  return (
    <section
      id="dining-spaces"
      aria-labelledby="spaces-heading"
      className="surface-ivory relative pt-6 sm:pt-8 pb-4 sm:pb-6"
    >
      <div className="mx-auto max-w-[1520px] px-3 sm:px-5 lg:px-8">
        {/* Centered Reference-Style Header (matching Video 00:22–00:24) */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#8E2430]">
            Food, Drinks &amp; Atmosphere
          </p>
          <h2
            id="spaces-heading"
            className="mt-1.5 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-bold uppercase tracking-tight text-[#8E2430] leading-[0.96]"
          >
            Dining at{' '}
            <span className="italic font-normal text-[#1C1714] normal-case">KAZAN</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#574C43]">
            Eight signature worlds of roaring wok fire, cedar steam, botanical cocktails, and candlelit architecture. Hover or tap any strip to step inside.
          </p>
        </div>

        {/* Desktop Full-Width 8-Strip Interactive Spring Accordion (matching Video 00:22–00:24) */}
        <div className="hidden lg:flex h-[480px] xl:h-[520px] gap-2.5">
          {DINING_SPACES.map((space) => {
            const expanded = space.id === activeId;
            return (
              <article
                key={space.id}
                onMouseEnter={() => setActiveId(space.id)}
                onFocus={() => setActiveId(space.id)}
                className={`relative overflow-hidden rounded-2xl xl:rounded-3xl border transition-[flex-grow,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  expanded
                    ? 'flex-[4.6] border-[#D99B43]/80 shadow-[0_24px_60px_rgba(24,19,16,0.22)]'
                    : 'flex-[0.68] border-[#E3D8C7]/80 hover:border-[#8E2430]/50'
                }`}
              >
                <img
                  src={space.image}
                  alt={space.name}
                  width={900}
                  height={560}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    expanded
                      ? 'scale-100 brightness-105'
                      : 'scale-110 brightness-[0.92] hover:brightness-100'
                  }`}
                />

                {/* Clean Contrast Scrim — preserves vibrant photo color while ensuring crisp text */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: expanded
                      ? 'linear-gradient(180deg, rgba(16,12,10,0.12) 0%, rgba(16,12,10,0.08) 46%, rgba(16,12,10,0.84) 100%)'
                      : 'linear-gradient(180deg, rgba(16,12,10,0.28) 0%, rgba(16,12,10,0.16) 45%, rgba(16,12,10,0.78) 100%)',
                  }}
                />

                {/* Full-Panel Click/Keyboard Trigger */}
                <button
                  type="button"
                  onClick={() => setActiveId(space.id)}
                  aria-expanded={expanded}
                  className="absolute inset-0 z-10 cursor-pointer text-left"
                >
                  <span className="visually-hidden">Expand {space.name}</span>
                </button>

                <div className="relative z-20 flex h-full flex-col justify-between p-4 xl:p-6 pointer-events-none">
                  {/* Top Index + Capacity Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`tabular-nums-mono text-[11px] font-bold tracking-[0.2em] ${
                        expanded
                          ? 'rounded-full bg-black/50 px-2.5 py-1 text-[#FFD180] backdrop-blur-sm'
                          : 'mx-auto text-white/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]'
                      }`}
                    >
                      {space.indexLabel}
                    </span>
                    {expanded && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        <Users className="h-3 w-3 text-[#FFD180]" aria-hidden="true" />
                        {space.capacity}
                      </span>
                    )}
                  </div>

                  {/* Bottom Content: Full Editorial Details when Expanded, Clean Unclipped Vertical Label when Collapsed */}
                  {expanded ? (
                    <div className="space-y-2.5 max-w-lg pointer-events-auto">
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#FFD180]">
                        {space.vibe}
                      </p>
                      <h3 className="font-serif text-3xl xl:text-4xl font-bold text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
                        {space.name}
                      </h3>
                      <p className="text-xs xl:text-sm text-white/90 leading-relaxed line-clamp-3">
                        {space.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleBookSpace(space.reservableZoneId)}
                        className="mt-1 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#8E2430] shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#FFD180] hover:text-[#1C1714] cursor-pointer"
                      >
                        <span>Reserve {space.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-1 items-end justify-center pb-2 min-h-0">
                      <span
                        className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                      >
                        {space.name}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Sleek Quick-Jump Strip Indicator on Desktop */}
        <div className="hidden lg:flex items-center justify-center gap-2 mt-4">
          {DINING_SPACES.map((space) => {
            const active = space.id === activeId;
            return (
              <button
                key={space.id}
                type="button"
                onClick={() => setActiveId(space.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#8E2430] text-white shadow-xs'
                    : 'bg-[#F5EFE4] text-[#574C43] hover:text-[#1C1714]'
                }`}
              >
                <span className="tabular-nums-mono text-[10px] opacity-80">
                  {space.indexLabel}
                </span>
                <span>{space.name}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile / Tablet Snap-Scroll Editorial Cards (All 8 Experiences) */}
        <div className="flex lg:hidden gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
          {DINING_SPACES.map((space) => (
            <article
              key={space.id}
              className="snap-center relative w-[82vw] sm:w-[360px] shrink-0 overflow-hidden rounded-3xl border border-[#E3D8C7] bg-white shadow-[0_14px_34px_rgba(28,23,20,0.08)]"
            >
              <div className="relative h-56">
                <img
                  src={space.image}
                  alt={space.name}
                  width={640}
                  height={400}
                  loading="lazy"
                  className="h-full w-full object-cover brightness-105"
                />
                <span className="absolute top-3.5 left-3.5 tabular-nums-mono rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold text-[#8E2430] shadow-sm">
                  {space.indexLabel} · {space.capacity}
                </span>
              </div>
              <div className="p-4 sm:p-5 space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1B5E4B]">
                  {space.vibe}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#1C1714]">
                  {space.name}
                </h3>
                <p className="text-xs text-[#574C43] leading-relaxed line-clamp-2">
                  {space.description}
                </p>
                <button
                  type="button"
                  onClick={() => handleBookSpace(space.reservableZoneId)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#8E2430] hover:text-[#1B5E4B] cursor-pointer"
                >
                  <span>Reserve This Space</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
