import { motion } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { useState } from 'react';
import { PORTFOLIO } from '@/data/artist';
import { useStudio } from '@/context/StudioContext';
import { ACCENT_CLASSES, TIER_ACCENT, cn } from '@/lib/utils';
import { formatDualCurrency } from '@/lib/currency';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { RollingNumber } from '@/components/ui/MotionPrimitives';
import { SPRING_INDICATOR, SPRING_TACTILE, TAP_DETENT } from '@/lib/motion';
import { ArtImage } from './ArtImage';

/** Representative sample artwork + focal point per tier so faces are never cropped out. */
const TIER_SAMPLE: Record<string, { slug: string; pos: string }> = {
  headshot: { slug: 'deku-inktober', pos: 'object-[50%_42%]' },
  halfbody: { slug: 'velimer-dnd', pos: 'object-[50%_20%]' },
  fullbody: { slug: 'kitsunegem', pos: 'object-[50%_18%]' },
  chibi: { slug: 'chibi-universe', pos: 'object-center' },
  graphics: { slug: 'thumb-gacha-gems', pos: 'object-center' },
};

export function PricingCards() {
  const { commissionTier, tiers, studioSettings, currency } = useStudio();
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);

  const addons = [
    { label: 'NSFW', value: `+${Math.round(studioSettings.multipliers.nsfw * 100)}%`, note: 'Soft / tasteful' },
    { label: 'Soft furry', value: `+${Math.round(studioSettings.multipliers.softFurry * 100)}%`, note: 'Kemonomimi & anthros' },
    { label: 'Commercial rights', value: `+${Math.round(studioSettings.multipliers.commercial * 100)}%`, note: 'Streams, merch & monetised use' },
  ];

  return (
    <section id="pricing" className="mt-10 scroll-mt-20 sm:mt-16">
      <SectionHeading
        eyebrow="Prices"
        title="Pick a style, see the price"
        subtitle="Rates are per character. Select any style to add extras and see your exact total in USD or PHP."
      />

      {/* Responsive equal-height grid: 1 col phone, 2 sm, 3 md, 5 xl */}
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
        onMouseLeave={() => setHoveredTier(null)}
      >
        {tiers.map((tier, i) => {
          const isHovered = hoveredTier === tier.id;
          const accent = ACCENT_CLASSES[TIER_ACCENT[tier.id]];
          const sample = TIER_SAMPLE[tier.id] ?? { slug: PORTFOLIO[0].slug, pos: 'object-center' };
          const dual = formatDualCurrency(tier.basePriceUsd, currency, studioSettings.usdToPhpRate);

          return (
            <Reveal key={tier.id} delay={i * 0.045} className="h-full">
              <motion.button
                type="button"
                whileTap={TAP_DETENT}
                transition={SPRING_TACTILE}
                onClick={() => commissionTier(tier.id)}
                onMouseEnter={() => setHoveredTier(tier.id)}
                onFocus={() => setHoveredTier(tier.id)}
                aria-label={`Commission ${tier.label} starting at ${dual.primary}`}
                className={cn(
                  'group card tactile-card relative flex h-full w-full flex-col overflow-hidden p-3 text-left select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-coral',
                  isHovered ? 'border-ink/35' : 'border-line',
                )}
              >
                {/* Shared spring accent bar sweeping across hovered card */}
                {isHovered && (
                  <motion.span
                    layoutId="pricing-hover-bar"
                    aria-hidden
                    transition={SPRING_INDICATOR}
                    className={cn('absolute inset-x-3 top-0 h-[3px] rounded-b-full', accent.bar)}
                  />
                )}

                {/* Sample preview: horizontal split on mobile, vertical stack on sm+ */}
                <div className="flex gap-3.5 sm:block">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-cream sm:h-44 sm:w-full sm:rounded-2xl">
                    <ArtImage
                      slug={sample.slug}
                      alt={tier.label}
                      size="sm"
                      keepAspect={false}
                      className="size-full"
                      imgClassName={cn(
                        'size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]',
                        sample.pos,
                      )}
                    />
                    <span
                      className={`absolute top-2 left-2 rounded-lg px-2 py-0.5 text-[10px] font-semibold backdrop-blur-xs sm:text-[11px] ${accent.soft} ${accent.text}`}
                    >
                      {tier.category}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 sm:px-1.5 sm:pt-3.5">
                    <h3 className="truncate font-display text-xl font-semibold text-ink sm:text-2xl">
                      {tier.label}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                      <p className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                        <RollingNumber value={dual.primary} />
                      </p>
                      <span className="text-[11px] font-medium tabular-nums text-ink-mute sm:text-xs">
                        {dual.secondary}
                      </span>
                      <span className="ml-auto font-sans text-xs font-normal text-ink-mute">
                        {tier.priceNote ? `/ ${tier.priceNote}` : 'base'}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-xs leading-relaxed text-ink-soft sm:text-[13px]">
                      {tier.description}
                    </p>
                  </div>
                </div>

                {/* Includes list */}
                <ul className="mt-3 space-y-1.5 border-t border-line px-1.5 pt-3 text-xs text-ink-soft sm:mt-4">
                  {tier.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-teal" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4">
                  <span
                    className={cn(
                      'tactile-btn flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-xs font-bold whitespace-nowrap text-white group-hover:bg-coral sm:text-sm',
                    )}
                  >
                    <span>Select {tier.label}</span>
                    <ArrowUpRight className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.button>
            </Reveal>
          );
        })}
      </div>

      {/* Add-on multiplier strip */}
      <Reveal delay={0.12} className="card mt-5 grid gap-2.5 p-3 sm:mt-6 sm:grid-cols-3 sm:gap-3 sm:p-4">
        {addons.map((a) => (
          <div
            key={a.label}
            className="flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-canvas px-4 py-3 transition-colors duration-200 hover:border-ink/20 hover:bg-cream/55"
          >
            <div className="min-w-0">
              <p className="font-display text-base font-semibold text-ink sm:text-lg">{a.label}</p>
              <p className="text-xs text-ink-mute">{a.note}</p>
            </div>
            <span className="shrink-0 rounded-lg bg-mustard-soft px-2.5 py-1 font-display text-sm font-bold tabular-nums text-mustard-ink sm:text-base">
              {a.value}
            </span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
