import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, PenLine } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTIST, PORTFOLIO } from '@/data/artist';
import { useStudio } from '@/context/StudioContext';
import { ArtImage } from '@/components/portfolio/ArtImage';
import { StudioStatusBadge } from '@/components/ui/StudioStatusBadge';
import { Reveal } from '@/components/ui/Reveal';
import { EASE_INK, SPRING_TACTILE, TAP_DETENT } from '@/lib/motion';
import { ACCENT_CLASSES, TIER_ACCENT, formatMoney, getTier } from '@/lib/utils';
import { scrollToTarget } from '@/lib/smoothScroll';
import type { PortfolioItem } from '@/types';

/**
 * Editorial split hero with tactile buttons, spring-driven rotating phrase,
 * and subtle scroll-linked counter-parallax on the desktop art columns.
 */
export function Hero() {
  const { openLightbox, openDrawer } = useStudio();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [expandedTagline, setExpandedTagline] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const colAY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const colBY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIdx((i) => (i + 1) % ARTIST.rotating.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const featured = useMemo(() => PORTFOLIO.filter((p) => p.featured), []);
  const colA = useMemo(() => featured.filter((_, i) => i % 2 === 0), [featured]);
  const colB = useMemo(() => featured.filter((_, i) => i % 2 === 1), [featured]);
  const allIds = useMemo(() => PORTFOLIO.map((p) => p.id), []);

  const openPiece = (item: PortfolioItem) => {
    const idx = PORTFOLIO.findIndex((p) => p.id === item.id);
    openLightbox(allIds, idx >= 0 ? idx : 0);
  };

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[calc(100vh-4.5rem)] flex-col justify-center pt-[112px] pb-6 sm:pt-32 sm:pb-10 lg:pt-28 lg:pb-8"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial column */}
        <div className="min-w-0 lg:col-span-6">
          <Reveal immediate>
            <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper py-1.5 pr-3 pl-2 shadow-[0_1px_0_oklch(1_0_0/0.9)_inset,0_2px_0_oklch(0.244_0.066_286/0.04)] sm:gap-2.5 sm:py-2 sm:pr-3.5 sm:pl-2.5">
              <img src="/brand/mark-192.png" alt="" className="size-6 rounded-lg border border-line object-cover sm:size-7" />
              <span className="text-xs font-semibold text-ink sm:text-sm">I’m {ARTIST.nickname}</span>
              <StudioStatusBadge size="sm" />
            </div>
          </Reveal>

          <div className="mt-4 sm:mt-6">
            <h1 className="font-display text-[32px] leading-[1.1] font-bold tracking-[-0.035em] text-ink sm:text-[46px] sm:leading-[1.06] lg:text-[54px] lg:leading-[1.04]">
              <span className="block">I bring your characters</span>
              <span className="block">to life through</span>
              <span className="relative block h-[1.22em] overflow-hidden whitespace-nowrap">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={phraseIdx}
                    initial={{ y: '75%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '-75%', opacity: 0 }}
                    transition={{ duration: 0.42, ease: EASE_INK }}
                    className="marker inline-block text-ink"
                  >
                    {ARTIST.rotating[phraseIdx]}.
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>
          </div>

          <Reveal immediate delay={0.14}>
            <div className="mt-3.5 max-w-xl sm:mt-5">
              <div className="sm:hidden">
                <button
                  type="button"
                  onClick={() => setExpandedTagline((prev) => !prev)}
                  className="block text-left text-xs leading-relaxed text-ink-soft transition-colors select-none hover:text-ink active:opacity-80"
                  aria-expanded={expandedTagline}
                >
                  <span>Soft, expressive anime illustrations, chibis & clean graphics</span>
                  <AnimatePresence initial={false}>
                    {expandedTagline ? (
                      <motion.span
                        key="extra"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_INK }}
                        className="inline"
                      >
                        {' '}— tap any artwork to inspect it closely, or choose a style below with USD & PHP rates.
                      </motion.span>
                    ) : (
                      <motion.span
                        key="ellipsis"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="ml-0.5 inline font-medium text-coral/80"
                      >
                        … more
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>

              <p className="hidden text-sm leading-relaxed text-ink-soft sm:block sm:text-[17px]">
                {ARTIST.tagline} Tap any piece to see it up close, then pick a style below — prices show in USD or PHP.
              </p>
            </div>
          </Reveal>

          {/* Primary tactile CTAs */}
          <Reveal immediate delay={0.22}>
            <div className="mt-5 flex w-full max-w-md flex-col gap-2.5 sm:mt-7 sm:gap-3">
              <motion.button
                type="button"
                whileTap={TAP_DETENT}
                transition={SPRING_TACTILE}
                onClick={() => openDrawer()}
                className="tactile-btn group relative flex w-full items-center justify-center gap-2 rounded-xl bg-coral px-7 py-3.5 text-sm font-bold text-white hover:bg-ink sm:py-4 sm:text-base"
              >
                <PenLine className="size-4.5 text-white transition-transform duration-200 group-hover:rotate-[-8deg]" aria-hidden />
                <span>Request a commission</span>
              </motion.button>

              <div className="grid w-full grid-cols-2 gap-2.5 sm:gap-3">
                <motion.button
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={() => scrollToTarget('#gallery', 0)}
                  className="tactile-paper inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-3 text-xs font-semibold text-ink hover:border-ink/35 hover:bg-cream sm:py-3.5 sm:text-sm"
                >
                  <span>All {PORTFOLIO.length} pieces</span>
                  <ArrowDownRight className="size-3.5 shrink-0 sm:size-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={() => scrollToTarget('#pricing', 0)}
                  className="tactile-paper inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-3 text-xs font-semibold text-ink hover:border-ink/35 hover:bg-cream sm:py-3.5 sm:text-sm"
                >
                  <span>Compare prices</span>
                </motion.button>
              </div>
            </div>
          </Reveal>

          {/* Mobile immediate art showcase strip */}
          <Reveal immediate delay={0.3} className="mt-7 w-full overflow-hidden lg:hidden">
            <div className="mask-fade-x overflow-hidden py-1">
              <div
                className="flex w-max animate-marquee-x gap-3 active:[animation-play-state:paused]"
                style={{ '--marquee-duration': '42s' } as React.CSSProperties}
              >
                {[...featured, ...featured].map((item, i) => (
                  <ShowcaseCard
                    key={`${item.id}-${i}`}
                    item={item}
                    onSelect={openPiece}
                    compact
                    eager={i < 2}
                    className="w-40 shrink-0 sm:w-52"
                  />
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right live art showcase — desktop dual vertical marquee with subtle scroll parallax */}
        <Reveal immediate delay={0.12} className="hidden lg:col-span-6 lg:block">
          <div className="mask-fade-y relative grid h-[calc(100vh-7rem)] min-h-[620px] max-h-[860px] grid-cols-2 gap-4 overflow-hidden pr-1">
            <motion.div style={{ y: colAY }}>
              <MarqueeColumn items={colA} direction="up" duration="46s" onSelect={openPiece} />
            </motion.div>
            <motion.div style={{ y: colBY }}>
              <MarqueeColumn items={colB} direction="down" duration="52s" onSelect={openPiece} />
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function MarqueeColumn({
  items,
  direction,
  duration,
  onSelect,
}: {
  items: PortfolioItem[];
  direction: 'up' | 'down';
  duration: string;
  onSelect: (item: PortfolioItem) => void;
}) {
  const doubled = [...items, ...items];
  return (
    <div
      className={`flex flex-col gap-4 hover:[animation-play-state:paused] ${
        direction === 'up' ? 'animate-marquee-up' : 'animate-marquee-down'
      }`}
      style={{ '--marquee-duration': duration } as React.CSSProperties}
    >
      {doubled.map((item, i) => (
        <ShowcaseCard key={`${item.id}-${i}`} item={item} onSelect={onSelect} eager={i < 2} />
      ))}
    </div>
  );
}

function ShowcaseCard({
  item,
  onSelect,
  compact = false,
  eager = false,
  className = '',
}: {
  item: PortfolioItem;
  onSelect: (item: PortfolioItem) => void;
  compact?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const { tiers, currency, studioSettings } = useStudio();
  const tier = tiers.find((t) => t.id === item.tier) ?? getTier(item.tier);
  const accent = ACCENT_CLASSES[TIER_ACCENT[item.tier]];

  return (
    <motion.button
      type="button"
      whileTap={TAP_DETENT}
      transition={SPRING_TACTILE}
      onClick={() => onSelect(item)}
      className={`group card tactile-card relative block overflow-hidden p-1.5 text-left hover:border-ink/30 sm:p-2 ${className}`}
    >
      <div className={compact ? 'aspect-[4/5] overflow-hidden rounded-xl sm:rounded-2xl' : 'overflow-hidden rounded-xl sm:rounded-2xl'}>
        <ArtImage
          slug={item.slug}
          alt={item.title}
          size="sm"
          eager={eager}
          keepAspect={!compact}
          className={compact ? 'size-full' : undefined}
          imgClassName={
            compact
              ? 'size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]'
              : 'transition-transform duration-500 group-hover:scale-[1.04]'
          }
        />
      </div>
      <div className="flex items-center justify-between gap-1.5 px-1.5 pt-2 pb-0.5 sm:px-2 sm:pt-2.5 sm:pb-1">
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-ink sm:text-base">{item.title}</p>
          <p className="truncate text-[11px] text-ink-mute sm:text-xs">{tier.label}</p>
        </div>
        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold tabular-nums sm:text-xs ${accent.soft} ${accent.text}`}>
          {formatMoney(tier.basePriceUsd, currency, studioSettings.usdToPhpRate)}
        </span>
      </div>
    </motion.button>
  );
}
