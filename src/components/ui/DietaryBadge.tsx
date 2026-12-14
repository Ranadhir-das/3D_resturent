import { Flame, Leaf, Sparkles } from 'lucide-react';
import type { DietaryTag } from '../../types/restaurant';

interface DietaryBadgeProps {
  dietary: DietaryTag[];
  spiceLevel?: 0 | 1 | 2 | 3;
  theme?: 'dark' | 'light';
}

export function DietaryBadge({
  dietary,
  spiceLevel = 0,
  theme = 'dark',
}: DietaryBadgeProps) {
  const isVeg = dietary.includes('veg') || dietary.includes('vegan');
  const isSig = dietary.includes('chef-signature');
  const isGF = dietary.includes('gluten-free');

  const textMuted =
    theme === 'light' ? 'text-[var(--ink-espresso-muted)]' : 'text-[var(--ink-muted)]';

  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-wide uppercase">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 border font-semibold ${
          isVeg
            ? theme === 'light'
              ? 'border-[#1B5E4B]/30 bg-[#1B5E4B]/10 text-[#1B5E4B]'
              : 'border-white/30 bg-[#1B5E4B]/80 text-white'
            : theme === 'light'
              ? 'border-[#8E2430]/30 bg-[#8E2430]/10 text-[#8E2430]'
              : 'border-white/30 bg-black/35 text-white'
        }`}
      >
        <Leaf className="h-3 w-3" aria-hidden="true" />
        <span>{dietary.includes('vegan') ? 'Vegan' : isVeg ? 'Veg' : 'Non-Veg'}</span>
      </span>

      {isSig && (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 border font-semibold ${
            theme === 'light'
              ? 'border-[#D9821E]/40 bg-[#D9821E]/14 text-[#8C4E0B]'
              : 'border-[#FFD180]/60 bg-[#D9821E]/35 text-[#FFF2D6]'
          }`}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>Signature</span>
        </span>
      )}

      {isGF && (
        <span
          className={`rounded-full px-2 py-0.5 border font-semibold ${
            theme === 'light'
              ? 'border-[#1C1714]/20 text-[#574C43]'
              : 'border-white/30 bg-black/25 text-white'
          }`}
        >
          GF
        </span>
      )}

      {spiceLevel > 0 && (
        <span
          className={`inline-flex items-center gap-0.5 ${textMuted}`}
          aria-label={`Spice level ${spiceLevel} of 3`}
        >
          {Array.from({ length: spiceLevel }).map((_, i) => (
            <Flame
              key={i}
              className="h-3 w-3 fill-[#C43E2F] text-[#C43E2F]"
              aria-hidden="true"
            />
          ))}
        </span>
      )}
    </div>
  );
}
