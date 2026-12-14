import { BRAND } from '../../config/brand';

interface KazanBrandMarkProps {
  /** 'nav' = exact Navbar 1x size; 'hero' = exact 2.2x proportional native vector size for crisp scale-down FLIP flight! */
  variant?: 'nav' | 'hero';
  /** 'light' = crisp white wordmark on dark/crimson backdrop; 'dark' = espresso wordmark on warm alabaster */
  tone?: 'light' | 'dark';
  /** Enables subtle pulsing flame glow on the splash emblem during hearth ignition */
  igniting?: boolean;
}

export function KazanBrandMark({
  variant = 'nav',
  tone = 'light',
  igniting = false,
}: KazanBrandMarkProps) {
  const isHero = variant === 'hero';
  const isDark = tone === 'dark';

  return (
    <span
      className={`inline-flex items-center select-none ${
        isHero ? 'gap-[26.5px]' : 'gap-2.5 sm:gap-3'
      } ${isDark ? 'text-[#1C1714]' : 'text-white'}`}
    >
      {/* Flame & Wok Emblem Medallion */}
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
          isHero
            ? 'h-[80px] w-[80px] border-[#FFD180]/75 bg-[#9E1629]/95 shadow-[0_0_56px_rgba(245,166,35,0.52)]'
            : isDark
              ? 'h-9 w-9 border-[#D9821E]/55 bg-[#8E2430] shadow-xs group-hover:scale-105'
              : 'h-9 w-9 border-[#FFD180]/60 bg-[#9E1629]/85 shadow-[0_4px_18px_rgba(0,0,0,0.3)] backdrop-blur-sm group-hover:scale-105'
        }`}
      >
        {/* Dramatic Rising Hearth Flame Burst behind Emblem during 00:00–00:01 Splash Ignition */}
        {isHero && (
          <svg
            viewBox="0 0 80 90"
            aria-hidden="true"
            className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 h-[74px] w-[66px] transition-all duration-500 ease-out ${
              igniting
                ? 'opacity-95 scale-100 splash-flame-flicker'
                : 'opacity-0 scale-50 translate-y-4'
            }`}
          >
            <defs>
              <radialGradient id="kazanSplashFlameGrad" cx="50%" cy="72%" r="60%">
                <stop offset="0%" stopColor="#FFF4C2" stopOpacity="0.95" />
                <stop offset="42%" stopColor="#F5A623" stopOpacity="0.82" />
                <stop offset="78%" stopColor="#D93B1F" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#8E1627" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M40 6 C50 24, 66 36, 62 56 C59 71, 50 80, 40 84 C30 80, 21 71, 18 56 C14 36, 30 24, 40 6 Z"
              fill="url(#kazanSplashFlameGrad)"
            />
          </svg>
        )}

        <svg
          viewBox="0 0 36 36"
          className={`relative z-10 ${isHero ? 'h-[44.4px] w-[44.4px]' : 'h-5 w-5'} ${
            igniting ? 'splash-flame-flicker' : ''
          }`}
          aria-hidden="true"
        >
          <path
            d="M18 5 C21.5 10.5, 25 14, 24 20 C23.3 24, 20.8 26.5, 18 28 C15.2 26.5, 12.7 24, 12 20 C11 14, 14.5 10.5, 18 5 Z"
            fill="#F5B041"
          />
          <path
            d="M18 13 C19.8 16, 21.2 18, 20.6 21 C20.2 23, 19.1 24.3, 18 25 C16.9 24.3, 15.8 23, 15.4 21 C14.8 18, 16.2 16, 18 13 Z"
            fill="#8E2430"
          />
          <path
            d="M9 28.5 Q18 32.5 27 28.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>

      {/* Wordmark & Subtitle (exact 2.222x proportional ratio to nav variant!) */}
      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-serif font-bold tracking-[0.22em] ${
            isHero ? 'text-[51.5px]' : 'text-xl sm:text-[1.45rem]'
          }`}
        >
          {BRAND.name}
        </span>
        <span
          className={`font-bold uppercase tracking-[0.3em] ${
            isHero ? 'text-[18.9px] mt-[4.5px]' : 'text-[8.5px] mt-0.5'
          } ${isDark ? 'text-[#8E2430]' : 'text-[#FFD180]'}`}
        >
          Fire &amp; Steam
        </span>
      </span>
    </span>
  );
}
