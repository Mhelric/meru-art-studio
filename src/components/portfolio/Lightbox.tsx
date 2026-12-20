import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO } from '@/data/artist';
import { useStudio } from '@/context/StudioContext';
import { ACCENT_CLASSES, TIER_ACCENT, formatMoney, getTier } from '@/lib/utils';
import { lockScroll } from '@/lib/smoothScroll';
import { SPRING_SHEET, SPRING_SNAPPY, SPRING_TACTILE, TAP_DETENT, TAP_ICON } from '@/lib/motion';
import { RollingNumber } from '@/components/ui/MotionPrimitives';
import { ArtImage } from './ArtImage';

export function Lightbox() {
  const { lightbox, setLightboxIndex, closeLightbox, commissionTier, tiers, currency, studioSettings } = useStudio();
  const [direction, setDirection] = useState(0);

  const items = useMemo(
    () => (lightbox ? lightbox.ids.map((id) => PORTFOLIO.find((p) => p.id === id)!).filter(Boolean) : []),
    [lightbox],
  );
  const index = lightbox?.index ?? null;
  const item = index !== null ? items[index] : null;

  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (index === null || items.length === 0) return;
    previouslyFocusedElementRef.current = document.activeElement as HTMLElement;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') {
        setDirection(1);
        setLightboxIndex((index + 1) % items.length);
      }
      if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setLightboxIndex((index - 1 + items.length) % items.length);
      }

      if (e.key === 'Tab' && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            last.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === last) {
            first.focus();
            e.preventDefault();
          }
        }
      }
    };
    lockScroll(true);
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
      previouslyFocusedElementRef.current?.focus();
    };
  }, [index, items.length, closeLightbox, setLightboxIndex]);

  const tier = item ? (tiers.find((t) => t.id === item.tier) ?? getTier(item.tier)) : null;
  const accent = item ? ACCENT_CLASSES[TIER_ACCENT[item.tier]] : null;
  const formattedPrice = tier ? formatMoney(tier.basePriceUsd, currency, studioSettings.usdToPhpRate) : '';

  const prevItem = () => {
    if (index !== null && items.length > 1) {
      setDirection(-1);
      setLightboxIndex((index - 1 + items.length) % items.length);
    }
  };
  const nextItem = () => {
    if (index !== null && items.length > 1) {
      setDirection(1);
      setLightboxIndex((index + 1) % items.length);
    }
  };

  return (
    <AnimatePresence>
      {item && tier && accent && index !== null && (
        <motion.div
          key="lightbox"
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeLightbox}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/65 p-3 backdrop-blur-md sm:p-5"
        >
          {/* Desktop side arrows */}
          {items.length > 1 && (
            <>
              <DesktopNavArrow side="left" onClick={prevItem} />
              <DesktopNavArrow side="right" onClick={nextItem} />
            </>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={SPRING_SHEET}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-[0_30px_80px_-24px_oklch(0.15_0.05_286/0.5)] md:flex-row md:items-stretch"
          >
            <motion.button
              type="button"
              whileTap={TAP_ICON}
              transition={SPRING_TACTILE}
              onClick={closeLightbox}
              aria-label="Close"
              className="tactile-paper absolute top-2.5 right-2.5 z-20 grid size-8 place-items-center rounded-xl border border-line bg-paper/95 text-ink backdrop-blur hover:bg-cream sm:size-9"
            >
              <X className="size-4" />
            </motion.button>

            {/* Artwork stage with directional slide transition */}
            <div className="relative flex h-[35dvh] shrink-0 items-center justify-center overflow-hidden bg-cream/45 p-2 sm:h-[42dvh] sm:p-4 md:h-auto md:max-h-[84dvh] md:flex-1 md:p-6">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={item.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction >= 0 ? 28 : -28, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: direction >= 0 ? -28 : 28, scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  className="flex size-full items-center justify-center"
                >
                  <ArtImage
                    slug={item.slug}
                    alt={item.title}
                    size="full"
                    keepAspect={false}
                    eager
                    className="flex size-full items-center justify-center bg-transparent"
                    imgClassName="max-h-[33dvh] sm:max-h-[40dvh] md:max-h-[78dvh] w-auto max-w-full object-contain rounded-xl shadow-xs"
                  />
                </motion.div>
              </AnimatePresence>

              {items.length > 1 && (
                <>
                  <motion.button
                    type="button"
                    whileTap={TAP_ICON}
                    transition={SPRING_TACTILE}
                    onClick={prevItem}
                    aria-label="Previous artwork"
                    className="absolute top-1/2 left-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-xl border border-line bg-paper/92 text-ink shadow-xs backdrop-blur md:hidden"
                  >
                    <ChevronLeft className="size-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={TAP_ICON}
                    transition={SPRING_TACTILE}
                    onClick={nextItem}
                    aria-label="Next artwork"
                    className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-xl border border-line bg-paper/92 text-ink shadow-xs backdrop-blur md:hidden"
                  >
                    <ChevronRight className="size-4" />
                  </motion.button>
                </>
              )}
            </div>

            {/* Info & CTA panel */}
            <div className="flex flex-1 flex-col justify-between gap-2.5 overflow-y-auto border-t border-line bg-paper p-3.5 sm:p-6 md:w-80 md:flex-none md:border-t-0 md:border-l">
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between gap-2 md:pr-10">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-semibold ${accent.soft} ${accent.text}`}>
                    <span className={`size-1.5 rounded-full ${accent.dot}`} />
                    {tier.category} · {tier.label}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-ink-mute">
                    <RollingNumber value={index + 1} /> / {items.length}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl leading-tight font-semibold text-ink sm:text-3xl">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.tags.map((t) => (
                      <span key={t} className="chip py-0.5 text-[10px] sm:text-[11px]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-2.5 sm:px-3.5 sm:py-3">
                  <div>
                    <p className="text-[11px] font-semibold text-ink-mute">{tier.label} base rate</p>
                    <p className="text-[11px] text-ink-soft sm:text-xs">{tier.description}</p>
                  </div>
                  <p className="shrink-0 font-display text-xl font-semibold tabular-nums text-ink sm:text-2xl">
                    {formattedPrice}
                  </p>
                </div>
              </div>

              <div className="shrink-0 space-y-2 pt-1">
                <motion.button
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={() => {
                    closeLightbox();
                    commissionTier(item.tier);
                  }}
                  className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-bold text-white hover:bg-coral sm:py-3 sm:text-sm"
                >
                  <span>Request this style ({formattedPrice})</span>
                  <ArrowRight className="size-4" />
                </motion.button>
                <p className="hidden text-center text-[11px] text-ink-mute md:block">
                  ← → arrow keys to browse · Esc to close
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DesktopNavArrow({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.06, x: side === 'left' ? -2 : 2 }}
      whileTap={TAP_ICON}
      transition={SPRING_TACTILE}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={side === 'left' ? 'Previous artwork' : 'Next artwork'}
      className={`tactile-paper absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-xl border border-line bg-paper text-ink hover:bg-cream md:grid ${
        side === 'left' ? 'left-5' : 'right-5'
      }`}
    >
      <Icon className="size-5" />
    </motion.button>
  );
}
