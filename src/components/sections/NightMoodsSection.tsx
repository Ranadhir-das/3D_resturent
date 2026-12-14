import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { WEEKLY_MOODS } from '../../data/spaces';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { scrollToAnchor } from '../../hooks/useLenisGsap';

const TOP_MARQUEE_WORDS = [
  { text: 'STEAM', outlined: false },
  { text: 'WOK HEI', outlined: true },
  { text: 'DIM SUM', outlined: false },
  { text: 'LYCHEE FIRE', outlined: true },
  { text: 'ROAST DUCK', outlined: false },
  { text: 'THE JADE BAR', outlined: true },
] as const;

export function NightMoodsSection() {
  const [carouselPaused, setCarouselPaused] = useState(false);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const updateDraft = useRestaurantStore((s) => s.updateReservationDraft);

  const isPaused = motionPaused || carouselPaused;

  const handleBookMood = (moodTitle: string) => {
    updateDraft({ occasion: moodTitle.includes('Sunday') ? 'Celebration' : 'Dinner' });
    scrollToAnchor('#reserve-table');
  };

  return (
    <section
      aria-labelledby="moods-heading"
      className="surface-ivory relative overflow-x-clip pt-3 sm:pt-4 pb-0"
    >
      {/*
        EXACT REFERENCE VIDEO 00:48–00:52 "EVERY NIGHT HAS A MOOD." ARCHITECTURE:
        - Inset cherry-crimson rounded showcase backdrop (visible ivory gutters & rounded corners on left/right!)
        - Dead-centered chunky condensed uppercase header ("AT THE BAR THIS WEEK" left + "EVERY NIGHT HAS A MOOD." center)
        - Full-bleed edge-to-edge (0px -> 100vw) auto-scrolling candid guest polaroid cards breaking OVER the inset crimson card!
      */}
      <div className="relative w-full pt-6 sm:pt-8 pb-7 sm:pb-9">
        {/* Inset Rounded Cherry-Crimson Backdrop Card (sits behind the full-bleed carousel!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3.5 right-3.5 sm:left-10 sm:right-10 lg:left-16 lg:right-16 xl:left-24 xl:right-24 rounded-[26px] sm:rounded-[34px] bg-gradient-to-b from-[#BA1B2D] via-[#A91627] to-[#901220] shadow-[0_24px_60px_rgba(144,18,32,0.24)]"
        />

        {/* Dead-Centered 3-Column Header Row Inside the Crimson Card */}
        <div className="relative z-10 mx-auto px-7 sm:px-16 lg:px-24 xl:px-32 mb-5 sm:mb-7 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2.5 sm:gap-4">
          <span className="justify-self-center sm:justify-self-start text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#FFE4B5]">
            At The Bar This Week
          </span>

          <h2
            id="moods-heading"
            className="justify-self-center font-sans text-xl sm:text-4xl lg:text-[2.95rem] font-black uppercase tracking-[-0.025em] leading-none text-white text-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.16)]"
          >
            Every Night Has a Mood.
          </h2>

          <button
            type="button"
            onClick={() => setCarouselPaused((p) => !p)}
            aria-label={isPaused ? 'Resume moods carousel' : 'Pause moods carousel'}
            className="justify-self-center sm:justify-self-end inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/15 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#A91627] transition-colors cursor-pointer"
          >
            {isPaused ? (
              <>
                <Play className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>

        {/* Full-Bleed Edge-to-Edge Auto-Scrolling Polaroid Guest Cards (0px -> 100vw!) */}
        <div className="relative z-10 w-full overflow-hidden py-1.5">
          <div className={`moods-marquee-track ${isPaused ? 'marquee-paused' : ''}`}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex shrink-0 items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5"
                aria-hidden={dup === 1}
              >
                {WEEKLY_MOODS.map((mood) => (
                  <article
                    key={`${dup}-${mood.id}`}
                    className="group w-[268px] sm:w-[320px] lg:w-[355px] xl:w-[375px] shrink-0 overflow-hidden rounded-[18px] bg-white ring-1 ring-black/8 shadow-[0_16px_36px_rgba(32,4,8,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_rgba(32,4,8,0.4)]"
                  >
                    <button
                      type="button"
                      onClick={() => handleBookMood(mood.title)}
                      className="flex h-full w-full flex-col text-left cursor-pointer"
                    >
                      {/* Bright Candid Guest Photo */}
                      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#221215]">
                        <img
                          src={mood.image}
                          alt={mood.title}
                          width={460}
                          height={316}
                          loading="lazy"
                          className="h-full w-full object-cover object-top brightness-105 contrast-103 transition-transform duration-700 ease-out group-hover:scale-106"
                        />
                      </div>

                      {/* Crisp Solid White Bottom Label Bar (Reference Video 00:48–00:52) */}
                      <div className="flex items-center justify-between gap-2 bg-white px-4 py-2.5 sm:px-4.5 sm:py-3">
                        <h3 className="font-sans text-[13px] sm:text-sm font-black uppercase tracking-[0.04em] text-[#B01627] truncate">
                          {mood.title}
                        </h3>
                        <span className="tabular-nums-mono shrink-0 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-[#8E2430]/75">
                          {mood.day}
                        </span>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/*
        MONUMENTAL ALTERNATING SOLID / OUTLINED MARQUEE #1 (Reference Video 00:48–00:53)
        Directly frames the top of Fire vs. Steam!
      */}
      <div
        aria-hidden="true"
        className="mt-4 sm:mt-6 bg-[#FDFBF7] py-2 sm:py-3 select-none overflow-hidden"
      >
        <div className={`marquee-track-left ${motionPaused ? 'marquee-paused' : ''}`}>
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {TOP_MARQUEE_WORDS.map((item) => (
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
