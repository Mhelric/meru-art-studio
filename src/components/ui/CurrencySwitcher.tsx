import { motion } from 'framer-motion';
import { ArrowLeftRight } from 'lucide-react';
import { useId, useState } from 'react';
import { useStudio } from '@/context/StudioContext';
import { SPRING_INDICATOR, SPRING_TACTILE, TAP_DETENT } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { Currency } from '@/types';

interface CurrencySwitcherProps {
  variant?: 'segmented' | 'compact' | 'badge';
  className?: string;
  showRate?: boolean;
}

export function CurrencySwitcher({
  variant = 'segmented',
  className,
  showRate = false,
}: CurrencySwitcherProps) {
  const { currency, setCurrency, toggleCurrency, studioSettings, showToast } = useStudio();
  const layoutId = useId();
  const [spinCount, setSpinCount] = useState(0);

  const handleSelect = (next: Currency) => {
    if (next !== currency) {
      setCurrency(next);
      showToast(
        next === 'PHP'
          ? `Switched currency to Philippine Peso (₱). Exchange rate: 1 USD ≈ ₱${studioSettings.usdToPhpRate}`
          : 'Switched currency to US Dollar ($).',
      );
    }
  };

  const handleToggle = () => {
    setSpinCount((c) => c + 1);
    toggleCurrency();
    const next = currency === 'USD' ? 'PHP' : 'USD';
    showToast(
      next === 'PHP'
        ? `Switched currency to Philippine Peso (₱). Exchange rate: 1 USD ≈ ₱${studioSettings.usdToPhpRate}`
        : 'Switched currency to US Dollar ($).',
    );
  };

  if (variant === 'compact') {
    return (
      <motion.button
        type="button"
        whileTap={TAP_DETENT}
        transition={SPRING_TACTILE}
        onClick={handleToggle}
        className={cn(
          'tactile-paper inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-paper px-2.5 py-1 text-xs font-bold text-ink hover:border-coral hover:bg-cream',
          className,
        )}
        aria-label={`Current currency: ${currency}. Click to switch to ${currency === 'USD' ? 'PHP (₱)' : 'USD ($)'}`}
        title={`Click to toggle currency · 1 USD ≈ ₱${studioSettings.usdToPhpRate}`}
      >
        <motion.span
          animate={{ rotate: spinCount * 180 }}
          transition={SPRING_TACTILE}
          className="inline-flex"
        >
          <ArrowLeftRight className="size-3 stroke-[2.5] text-coral" />
        </motion.span>
        <span>{currency === 'USD' ? '$ USD' : '₱ PHP'}</span>
      </motion.button>
    );
  }

  if (variant === 'badge') {
    return (
      <div className={cn('inline-flex items-center gap-1.5 text-xs text-ink-soft', className)}>
        <span className="font-semibold text-ink">{currency === 'USD' ? '$ USD' : '₱ PHP'}</span>
        <button
          type="button"
          onClick={handleToggle}
          className="tactile-press text-[11px] font-bold text-coral underline underline-offset-2 transition-colors hover:text-ink"
        >
          Switch to {currency === 'USD' ? 'PHP (₱)' : 'USD ($)'}
        </button>
      </div>
    );
  }

  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <div
        role="group"
        aria-label="Currency selection"
        className="inline-flex items-center rounded-xl border border-line bg-paper/95 p-0.5 shadow-[0_1px_0_oklch(0.244_0.066_286/0.04)] backdrop-blur-xs"
      >
        {(['USD', 'PHP'] as const).map((code) => {
          const active = currency === code;
          return (
            <motion.button
              key={code}
              type="button"
              whileTap={TAP_DETENT}
              transition={SPRING_TACTILE}
              onClick={() => handleSelect(code)}
              aria-pressed={active}
              className={cn(
                'relative rounded-lg px-2.5 py-1 text-xs font-bold transition-colors',
                active ? 'text-white' : 'text-ink-soft hover:text-ink',
              )}
            >
              {active && (
                <motion.span
                  layoutId={`currency-thumb-${layoutId}`}
                  transition={SPRING_INDICATOR}
                  className="absolute inset-0 rounded-lg bg-ink shadow-2xs"
                />
              )}
              <span className="relative">{code === 'USD' ? '$ USD' : '₱ PHP'}</span>
            </motion.button>
          );
        })}
      </div>

      {showRate && (
        <span className="text-[11px] font-medium tabular-nums text-ink-mute">
          1 USD ≈ ₱{studioSettings.usdToPhpRate}
        </span>
      )}
    </div>
  );
}
