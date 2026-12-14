import { Pause, Play } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { scrollToAnchor } from '../../hooks/useLenisGsap';
import { NativeDialog } from '../ui/NativeDialog';

const MOBILE_LINKS = [
  { href: '#hero-signatures', label: '01 — Signature Turntable' },
  { href: '#set-your-table', label: '02 — Set Your Own Table' },
  { href: '#kitchen-craft', label: '03 — Hearth & Feasts' },
  { href: '#dining-spaces', label: '04 — Spaces & Ambiance' },
  { href: '#open-the-book', label: '05 — Open The Menu Book' },
  { href: '#reserve-table', label: '06 — Reserve a Table' },
  { href: '#jade-bar', label: '07 — The Jade Cocktail Bar' },
  { href: '#fire-vs-steam', label: '08 — Fire vs. Steam' },
];

export function MobileNavDrawer() {
  const open = useRestaurantStore((s) => s.mobileNavOpen);
  const setOpen = useRestaurantStore((s) => s.setMobileNavOpen);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const toggleMotionPaused = useRestaurantStore((s) => s.toggleMotionPaused);

  return (
    <NativeDialog
      open={open}
      onClose={() => setOpen(false)}
      title={BRAND.name}
      subtitle={BRAND.tagline}
      variant="drawer"
    >
      <div className="flex h-full flex-col justify-between p-6 bg-[#FDFBF7]">
        <nav aria-label="Mobile sections">
          <ul className="space-y-1">
            {MOBILE_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    setTimeout(() => scrollToAnchor(item.href), 140);
                  }}
                  className="block rounded-xl px-4 py-3 font-serif text-xl font-semibold text-[#1C1714] transition-colors hover:bg-[#F5EFE4] hover:text-[#8E2430]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 space-y-3 border-t border-[#E3D8C7] pt-5">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setTimeout(() => scrollToAnchor('#reserve-table'), 140);
            }}
            className="flex w-full items-center justify-center rounded-full bg-[#8E2430] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-sm hover:bg-[#1B5E4B] transition-colors cursor-pointer"
          >
            Reserve Your Table
          </button>

          <button
            type="button"
            onClick={toggleMotionPaused}
            className="flex w-full items-center justify-between rounded-xl border border-[#E3D8C7] bg-white px-4 py-3 text-sm font-medium text-[#1C1714] hover:border-[#8E2430] cursor-pointer"
          >
            <span>{motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}</span>
            {motionPaused ? (
              <Play className="h-4 w-4 text-[#8E2430]" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4 text-[#8E2430]" aria-hidden="true" />
            )}
          </button>

          <div className="text-xs text-[#574C43] space-y-1">
            <p>{BRAND.location.street}</p>
            <p className="tabular-nums-mono font-semibold text-[#1B5E4B]">
              {BRAND.hours.dinner}
            </p>
          </div>
        </div>
      </div>
    </NativeDialog>
  );
}
