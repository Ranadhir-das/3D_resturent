import { Pause, Play } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useRestaurantStore } from '../../store/useRestaurantStore';

export function LiveTickerBar() {
  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const toggleMotionPaused = useRestaurantStore((s) => s.toggleMotionPaused);

  return (
    <aside
      aria-label="Live kitchen status ticker"
      className="fixed bottom-0 left-0 right-0 z-[var(--z-ticker)] border-t border-[#E3D8C7] bg-[#FDFBF7]/96 backdrop-blur-md shadow-[0_-4px_20px_rgba(28,23,20,0.06)]"
    >
      <div className="flex items-center">
        <div className="hidden sm:flex items-center gap-2 border-r border-[#E3D8C7] bg-[#8E2430] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white shrink-0">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#FFD180]"
            aria-hidden="true"
          />
          <span>Live Hearth</span>
        </div>

        <div className="relative flex-1 overflow-hidden py-1.5">
          <div className={`marquee-track-left ${motionPaused ? 'marquee-paused' : ''}`}>
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                {BRAND.tickerItems.map((item, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="mx-6 inline-flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#574C43]"
                  >
                    <span>{item}</span>
                    <span className="text-[#8E2430]" aria-hidden="true">
                      ◆
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMotionPaused}
          aria-label={motionPaused ? 'Play ticker animation' : 'Pause ticker animation'}
          className="flex h-7 w-9 items-center justify-center border-l border-[#E3D8C7] text-[#574C43] hover:text-[#8E2430] cursor-pointer shrink-0"
        >
          {motionPaused ? (
            <Play className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
}
