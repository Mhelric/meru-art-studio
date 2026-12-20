import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useMemo } from 'react';
import { PORTFOLIO, TIERS } from '@/data/artist';
import { useStudio } from '@/context/StudioContext';
import { ACCENT_CLASSES, TIER_ACCENT, cn, formatMoney, getTier } from '@/lib/utils';
import type { GalleryFilter } from '@/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EASE_INK, SPRING_INDICATOR, SPRING_LAYOUT, SPRING_TACTILE, TAP_DETENT } from '@/lib/motion';
import { ArtImage } from './ArtImage';

const FILTERS: { id: GalleryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...TIERS.map((t) => ({ id: t.id, label: t.filterLabel })),
];

export function Gallery() {
  const { commissionTier, openLightbox, galleryFilter, setGalleryFilter, tiers, currency, studioSettings } = useStudio();

  const items = useMemo(
    () => (galleryFilter === 'all' ? PORTFOLIO : PORTFOLIO.filter((p) => p.tier === galleryFilter)),
    [galleryFilter],
  );
  const itemIds = useMemo(() => items.map((p) => p.id), [items]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: PORTFOLIO.length };
    PORTFOLIO.forEach((p) => (c[p.tier] = (c[p.tier] ?? 0) + 1));
    return c;
  }, []);

  return (
    <section id="gallery" className="pt-8 sm:pt-12">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
        <SectionHeading
          eyebrow="Gallery"
          title="Recent illustrations & graphics"
          subtitle="Tap a piece to inspect it full size. Tap its price to request that style."
        />

        {/* Filter bar — horizontal swipeable on mobile, crisp spring indicator */}
        <div
          role="tablist"
          aria-label="Filter portfolio"
          className="no-scrollbar -mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mb-10 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {FILTERS.map((f) => {
            const active = galleryFilter === f.id;
            return (
              <motion.button
                key={f.id}
                role="tab"
                type="button"
                whileTap={TAP_DETENT}
                transition={SPRING_TACTILE}
                aria-selected={active}
                onClick={() => setGalleryFilter(f.id)}
                className={cn(
                  'relative shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-sm',
                  active
                    ? 'text-white'
                    : 'border border-line bg-paper text-ink-soft shadow-[0_1px_0_oklch(0.244_0.066_286/0.04)] hover:border-ink/30 hover:text-ink',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-xl bg-ink shadow-[0_2px_8px_-3px_oklch(0.244_0.066_286/0.45)]"
                    transition={SPRING_INDICATOR}
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  {f.label}
                  <span className={cn('text-[11px] tabular-nums', active ? 'text-white/70' : 'text-ink-mute')}>
                    {counts[f.id] ?? 0}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Responsive masonry grid with spring reflow */}
      <LayoutGroup>
        <motion.div layout transition={SPRING_LAYOUT} className="columns-2 gap-3 sm:gap-5 lg:columns-3">
          <AnimatePresence mode="popLayout">
            {items.map((item, i) => {
              const tier = tiers.find((t) => t.id === item.tier) ?? getTier(item.tier);
              const accent = ACCENT_CLASSES[TIER_ACCENT[item.tier]];
              const priceLabel = formatMoney(tier.basePriceUsd, currency, studioSettings.usdToPhpRate);
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    layout: SPRING_LAYOUT,
                    opacity: { duration: 0.35, ease: EASE_INK },
                    y: { duration: 0.42, ease: EASE_INK },
                    scale: { duration: 0.35, ease: EASE_INK },
                  }}
                  className="group card tactile-card mb-3 break-inside-avoid overflow-hidden p-1.5 hover:border-ink/30 sm:mb-5 sm:p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(itemIds, i)}
                    aria-label={`Inspect ${item.title}`}
                    className="relative block w-full overflow-hidden rounded-xl text-left sm:rounded-2xl"
                  >
                    <ArtImage
                      slug={item.slug}
                      alt={item.title}
                      size="sm"
                      imgClassName="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                    />
                    <span className="absolute top-2 right-2 grid size-7 translate-y-1 place-items-center rounded-lg border border-line bg-paper/92 text-ink opacity-0 shadow-xs backdrop-blur transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 sm:top-3 sm:right-3 sm:size-8">
                      <ArrowUpRight className="size-3.5 sm:size-4" />
                    </span>
                  </button>

                  <div className="px-1.5 pt-2.5 pb-1 sm:px-2 sm:pt-3">
                    <h3 className="line-clamp-2 font-display text-[15px] leading-snug font-bold text-ink sm:text-lg">
                      {item.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                      <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${accent.soft} ${accent.text}`}>
                        <span className={`size-1.5 rounded-full ${accent.dot}`} />
                        {tier.label}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={TAP_DETENT}
                        transition={SPRING_TACTILE}
                        onClick={() => commissionTier(item.tier)}
                        title={`Request a ${tier.label} commission (${priceLabel})`}
                        className="tactile-paper inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-bold tabular-nums text-ink hover:border-coral hover:bg-coral hover:text-white sm:text-xs"
                      >
                        From {priceLabel}
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </section>
  );
}
