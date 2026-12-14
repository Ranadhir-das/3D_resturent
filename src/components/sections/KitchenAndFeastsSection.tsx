import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Flame, Pause, Play, Sparkles } from 'lucide-react';
import { assetUrl } from '../../config/assets';
import { formatPrice } from '../../config/brand';
import { FEAST_BUNDLES } from '../../data/spaces';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { scrollToAnchor } from '../../hooks/useLenisGsap';

export function KitchenAndFeastsSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const loadFeastOntoTable = useRestaurantStore((s) => s.loadFeastOntoTable);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);

  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);

  // Respect global motionPaused toggle & WCAG 2.2.2 Pause/Play control
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (motionPaused || !videoPlaying) {
      vid.pause();
    } else {
      vid.play().catch(() => {
        // Ignore autoplay promise rejections if browser defers background playback
      });
    }
  }, [motionPaused, videoPlaying]);

  return (
    <section
      id="kitchen-craft"
      aria-labelledby="kitchen-heading"
      className="surface-ivory relative pt-2 sm:pt-3 pb-6 sm:pb-8"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {/*
          Reference Video 00:18–00:21 Architecture:
          1. Full-Bleed Rounded Cinematic 1080p Kitchen Wok-Fire Video Hero Banner
          2. 4 Curated Feast Cards Overlapping the Bottom Edge of the Video Frame (-mt-20 sm:-mt-24)
        */}
        <div className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2rem] border border-[#E3D8C7] bg-[#0F1714] min-h-[370px] sm:min-h-[500px] lg:min-h-[540px] flex items-start shadow-[0_26px_68px_rgba(24,19,16,0.16)]">
          {/* Instant Poster Layer (prevents any black flash before video buffer starts) */}
          <img
            src={assetUrl('assets/spaces/fire-hearth.jpg')}
            alt=""
            aria-hidden="true"
            width={1400}
            height={788}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
              videoReady ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Live 1080p Looping Wok-Fire Chef Video */}
          <video
            ref={videoRef}
            src={assetUrl('assets/video/kitchen-hearth.webm')}
            poster={assetUrl('assets/spaces/fire-hearth.jpg')}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            aria-label="Chef searing ingredients in a flaming carbon-steel wok at KAZAN"
            className={`absolute inset-0 h-full w-full object-cover object-[64%_center] scale-[1.03] brightness-[0.86] contrast-[1.14] saturate-[1.18] transition-opacity duration-700 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Cinematic Dark-Emerald & Ember Scrim for AAA Text Legibility while showcasing flames on right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(10,18,15,0.9) 0%, rgba(14,25,21,0.74) 40%, rgba(18,14,11,0.28) 72%, rgba(18,14,11,0.14) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,15,13,0.18) 0%, transparent 32%, rgba(10,14,12,0.82) 100%)',
            }}
          />

          {/* Top-Right Live Kitchen Status & Pause/Play Control (WCAG 2.2.2) */}
          <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD180] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#FF7A2F] animate-pulse" aria-hidden="true" />
              Live Wok · 450°C
            </span>
            <button
              type="button"
              onClick={() => setVideoPlaying((p) => !p)}
              aria-label={videoPlaying && !motionPaused ? 'Pause kitchen video' : 'Play kitchen video'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white hover:bg-white hover:text-[#1C1714] backdrop-blur-md transition-colors cursor-pointer"
            >
              {videoPlaying && !motionPaused ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Left Editorial Philosophy Block (padded cleanly above the overlapping feast cards) */}
          <div className="relative z-10 max-w-2xl px-5 pt-8 pb-16 sm:px-11 sm:pt-12 sm:pb-34 lg:px-14 lg:pt-14 space-y-3.5 sm:space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD180]/40 bg-black/45 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD180] backdrop-blur-md">
              <Flame className="h-3.5 w-3.5 text-[#FF9B42]" aria-hidden="true" />
              The Kitchen
            </span>

            <h2
              id="kitchen-heading"
              className="font-serif text-3xl sm:text-5xl lg:text-[3.6rem] font-bold uppercase leading-[0.96] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
            >
              Clean Flavours.{' '}
              <span className="italic font-normal text-[#FFD180] normal-case block sm:inline">
                Fierce Fire.
              </span>{' '}
              Honest Ingredients.
            </h2>

            <p className="text-xs sm:text-sm lg:text-base text-white/88 leading-relaxed max-w-lg">
              Every plate at KAZAN is wok-tossed to order over blazing lychee embers or pleated by hand in our cedar steam atelier—bringing real kitchen theatre straight to your table.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToAnchor('#open-the-book')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#8E2430] shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-all hover:bg-[#FFD180] hover:text-[#1C1714] cursor-pointer"
              >
                <span>See The Menu</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToAnchor('#fire-vs-steam')}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#1C1714] cursor-pointer"
              >
                Fire vs. Steam
              </button>
            </div>
          </div>
        </div>

        {/* 4 Overlapping Curated Feast Cards Tucked Into Lower Video Edge (matching Video 00:20–00:21!) */}
        <div className="relative z-20 -mt-10 sm:-mt-20 lg:-mt-24 px-2 sm:px-5 lg:px-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {FEAST_BUNDLES.map((feast) => (
              <article
                key={feast.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5DAC8] bg-white shadow-[0_18px_46px_rgba(24,19,16,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#8E2430]/45 hover:shadow-[0_24px_56px_rgba(24,19,16,0.18)]"
              >
                <div className="relative h-36 sm:h-40 overflow-hidden bg-[#1D1612]">
                  <img
                    src={feast.image}
                    alt={feast.name}
                    width={480}
                    height={300}
                    loading="lazy"
                    className="h-full w-full object-cover brightness-105 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#1C1714]/85 border border-[#F2A93B]/50 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#FFD180]">
                      {feast.badge}
                    </span>
                    <span className="rounded-full bg-[#1B5E4B]/92 px-2 py-0.5 text-[9px] font-semibold text-white">
                      {feast.serves}
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-3 rounded-full bg-white/92 px-2.5 py-0.5 text-[10px] font-bold text-[#1C1714] shadow-xs">
                    {feast.dishIds.length} Courses
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-bold uppercase tracking-tight text-[#1C1714] leading-tight">
                      {feast.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#574C43] line-clamp-2">
                      {feast.subtitle}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#EFE6D7]">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="tabular-nums-mono text-xl font-extrabold text-[#8E2430]">
                        {formatPrice(feast.price)}
                      </span>
                      <span className="rounded-full bg-[#EAF5F1] px-2.5 py-0.5 text-[10px] font-bold text-[#1B5E4B]">
                        {feast.savingsLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        loadFeastOntoTable(feast.dishIds);
                        scrollToAnchor('#set-your-table');
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1B5E4B] px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#8E2430] cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FFD180]" aria-hidden="true" />
                      <span>Plate on 3D Table</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
