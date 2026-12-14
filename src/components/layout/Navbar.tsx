import { useEffect, useState } from 'react';
import { CalendarDays, Menu, Pause, Play, UtensilsCrossed } from 'lucide-react';
import { BRAND, formatPrice } from '../../config/brand';
import {
  computeTableTotals,
  useRestaurantStore,
} from '../../store/useRestaurantStore';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import { KazanBrandMark } from '../ui/KazanBrandMark';

const NAV_LINKS = [
  { href: '#hero-signatures', label: 'Home' },
  { href: '#set-your-table', label: 'Set Table' },
  { href: '#open-the-book', label: 'The Book' },
  { href: '#jade-bar', label: 'Jade Bar' },
  { href: '#reserve-table', label: 'Reserve' },
];

export function Navbar() {
  // Stay sleek & translucent over the ENTIRE crimson Hero — switch to alabaster glass ONLY below Hero!
  const [pastHero, setPastHero] = useState(false);
  const [activeHash, setActiveHash] = useState('#hero-signatures');

  const preloaderPhase = useRestaurantStore((s) => s.preloaderPhase);
  const tableItems = useRestaurantStore((s) => s.tableItems);
  const setTableDrawerOpen = useRestaurantStore((s) => s.setTableDrawerOpen);
  const setMobileNavOpen = useRestaurantStore((s) => s.setMobileNavOpen);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const toggleMotionPaused = useRestaurantStore((s) => s.toggleMotionPaused);

  const { totalDishes, subtotal } = computeTableTotals(tableItems);
  const showChrome = preloaderPhase !== 'ignite';
  const showNavLogo = preloaderPhase === 'done';

  useEffect(() => {
    const onScroll = () => {
      const heroEl = document.getElementById('hero-signatures');
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        setPastHero(rect.bottom <= 88);
      } else {
        setPastHero(window.scrollY > window.innerHeight * 0.85);
      }

      const probeY = window.innerHeight * 0.35;
      let current = '#hero-signatures';
      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top <= probeY) {
            current = link.href;
          }
        }
      }
      setActiveHash(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[var(--z-header)] transition-all duration-400 ${
        pastHero
          ? 'bg-[#FDFBF7]/92 backdrop-blur-xl border-b border-[#E3D8C7]/90 py-2.5 shadow-[0_10px_32px_rgba(28,23,20,0.07)]'
          : 'bg-gradient-to-b from-[#2A040A]/55 via-[#2A040A]/18 to-transparent py-3.5 sm:py-4'
      } ${showChrome ? '' : 'pointer-events-none'}`}
    >
      <div className="mx-auto flex max-w-[1460px] items-center justify-between gap-2 xl:gap-4 px-3.5 sm:px-6 lg:px-6 xl:px-10">
        {/*
          Brand Emblem Anchor (#kazan-nav-brand)
          - Remains mounted at exact real size while splash logo flies in so FLIP coordinates are 0.0px exact!
          - Flips instantaneously to opacity-100 on touchdown with zero visual jump!
        */}
        <a
          id="kazan-nav-brand"
          href="#hero-signatures"
          onClick={(e) => {
            e.preventDefault();
            scrollToAnchor('#hero-signatures');
          }}
          className={`group inline-flex items-center ${
            showNavLogo ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label={`${BRAND.name} — Back to top`}
        >
          <KazanBrandMark variant="nav" tone={pastHero ? 'dark' : 'light'} />
        </a>

        {/* Primary Desktop Navigation — glides in smoothly as the splash logo flies to top-left! */}
        <nav
          aria-label="Primary"
          className={`hidden lg:block transition-all duration-600 ease-out ${
            showChrome
              ? 'opacity-100 translate-y-0 delay-150'
              : 'opacity-0 -translate-y-2.5'
          }`}
        >
          <ul
            className={`flex items-center gap-0.5 rounded-full border px-1.5 py-1 transition-all duration-300 ${
              pastHero
                ? 'border-[#E3D8C7] bg-[#F5EFE4]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]'
                : 'border-white/18 bg-[#220409]/32 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.18)]'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeHash === link.href;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToAnchor(link.href);
                    }}
                    className={`inline-block whitespace-nowrap rounded-full px-2.5 xl:px-4 py-1.5 text-[10.5px] xl:text-[11px] font-bold uppercase tracking-[0.12em] xl:tracking-[0.16em] transition-all duration-200 ${
                      pastHero
                        ? isActive
                          ? 'bg-[#8E2430] text-white shadow-xs'
                          : 'text-[#574C43] hover:bg-white hover:text-[#8E2430]'
                        : isActive
                          ? 'bg-white/18 text-[#FFD180]'
                          : 'text-white/90 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Action Cluster — glides in smoothly to greet the arriving logo! */}
        <div
          className={`flex items-center gap-2 sm:gap-2.5 transition-all duration-600 ease-out ${
            showChrome
              ? 'opacity-100 translate-y-0 delay-200'
              : 'opacity-0 -translate-y-2.5'
          }`}
        >
          <button
            type="button"
            onClick={toggleMotionPaused}
            title={motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}
            aria-label={motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}
            className={`hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer ${
              pastHero
                ? 'border-[#E3D8C7] bg-white text-[#574C43] hover:border-[#8E2430] hover:text-[#8E2430]'
                : 'border-white/20 bg-[#220409]/30 text-white/90 backdrop-blur-md hover:border-[#FFD180]/60 hover:text-[#FFD180]'
            }`}
          >
            {motionPaused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {/* My Table Live Ledger Pill */}
          <button
            type="button"
            onClick={() => setTableDrawerOpen(true)}
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 xl:gap-2 rounded-full border px-2.5 xl:px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              pastHero
                ? 'border-[#E3D8C7] bg-white text-[#1C1714] hover:border-[#8E2430] shadow-xs'
                : 'border-white/22 bg-[#220409]/35 text-white backdrop-blur-md hover:border-[#FFD180]/60 hover:bg-[#220409]/55'
            }`}
          >
            <UtensilsCrossed
              className={`h-3.5 w-3.5 ${pastHero ? 'text-[#8E2430]' : 'text-[#FFD180]'}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Table</span>
            <span
              className={`tabular-nums-mono rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                pastHero
                  ? 'bg-[#8E2430] text-white'
                  : 'bg-[#F5B041] text-[#1C1714]'
              }`}
            >
              {totalDishes}
            </span>
            {subtotal > 0 && (
              <span
                className={`hidden md:inline tabular-nums-mono text-[11px] font-bold ${
                  pastHero ? 'text-[#1B5E4B]' : 'text-[#FFE4B5]'
                }`}
              >
                {formatPrice(subtotal)}
              </span>
            )}
          </button>

          {/* Signature Golden Pill CTA */}
          <a
            href="#reserve-table"
            onClick={(e) => {
              e.preventDefault();
              scrollToAnchor('#reserve-table');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#F6B43E] to-[#E5931C] px-3.5 xl:px-5 py-2 text-[10.5px] xl:text-[11px] font-extrabold uppercase tracking-[0.12em] xl:tracking-[0.14em] text-[#1C1714] shadow-[0_8px_24px_rgba(245,166,35,0.34)] transition-all hover:brightness-110 hover:-translate-y-0.5"
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Book a Table</span>
          </a>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className={`inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border cursor-pointer transition-colors ${
              pastHero
                ? 'border-[#E3D8C7] bg-white text-[#1C1714]'
                : 'border-white/25 bg-[#220409]/35 text-white backdrop-blur-md'
            }`}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
