import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, ShieldCheck, Star } from 'lucide-react';
import { useRef } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { useStudio } from '@/context/StudioContext';
import { getTier } from '@/lib/utils';
import { SPRING_TACTILE, TAP_DETENT } from '@/lib/motion';

const STEPS = [
  {
    num: '01',
    title: 'Send your brief',
    desc: 'Pick a style, upload character references, and note the pose or mood you want. No upfront charge.',
  },
  {
    num: '02',
    title: 'Slot confirmation',
    desc: 'I review your references, confirm the price, and lock your start and delivery window on the calendar.',
  },
  {
    num: '03',
    title: 'Deposit & rough sketch',
    desc: 'Pay the first 50% to begin. You inspect watermarked composition and expression sketches inside your order room.',
  },
  {
    num: '04',
    title: 'Revisions & rendering',
    desc: 'Approve the sketch or leave redline notes. Once approved, settle the rest as lineart and colouring finish.',
  },
  {
    num: '05',
    title: 'Final 300 DPI files',
    desc: 'Watermarks come off on completion. Download full-resolution PNG masters anytime from your vault.',
  },
];

export function HowItWorks() {
  const { openDrawer, submittedOrders } = useStudio();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 85%', 'end 55%'],
  });
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  // Only render real verified client reviews submitted upon order completion (no fake testimonials).
  const liveReviews = submittedOrders
    .filter((o) => o.review && (o.review.visibility === 'public' || o.review.visibility === 'anonymous'))
    .map((o) => {
      const isAnon = o.review!.visibility === 'anonymous';
      const author = isAnon ? 'Anonymous client' : o.review!.clientName || o.clientContact || 'Verified client';
      const tierName = o.tier ? getTier(o.tier).label : 'Custom illustration';
      return {
        quote: o.review!.comment,
        client: author,
        platform: isAnon ? 'Anonymous · Verified order' : 'Verified order',
        tier: tierName,
        rating: o.review!.rating || 5,
      };
    });

  return (
    <section id="how-it-works" className="py-16 sm:py-24">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow="Process"
          title="From idea to finished file"
          subtitle="Approve the sketch before colouring, pay in two halves, and follow every update in one place."
        />
        <motion.button
          type="button"
          whileTap={TAP_DETENT}
          transition={SPRING_TACTILE}
          onClick={() => openDrawer({ step: 1 })}
          className="tactile-btn mb-8 inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-coral sm:mb-10 sm:self-auto"
        >
          <span>Start a commission</span>
          <ArrowRight className="size-4" aria-hidden />
        </motion.button>
      </div>

      {/* Tactile scroll-linked editorial timeline (no rainbow boxes, no filler badges) */}
      <div ref={trackRef} className="relative">
        {/* Desktop ink progress line across step numbers */}
        <div
          aria-hidden
          className="absolute top-[22px] right-8 left-8 hidden h-[2px] rounded-full bg-line lg:block"
        >
          <motion.div
            className="h-full origin-left rounded-full bg-coral"
            style={{ scaleX: lineScale }}
          />
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {STEPS.map((step, idx) => (
            <Reveal key={step.num} delay={idx * 0.05} className="h-full">
              <li className="tactile-card group relative flex h-full flex-col rounded-2xl border border-line bg-paper p-5">
                <div className="mb-5 flex items-center gap-3">
                  <span className="relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas font-display text-sm font-bold tabular-nums text-ink transition-colors duration-200 group-hover:border-coral/40 group-hover:bg-coral-soft group-hover:text-coral">
                    {step.num}
                  </span>
                  <span aria-hidden className="h-px flex-1 bg-line/80 lg:hidden" />
                </div>

                <h3 className="font-display text-lg font-semibold leading-snug text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                  {step.desc}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>

      {/* Verified reviews section — rendered ONLY when real client reviews exist */}
      {liveReviews.length > 0 && (
        <div className="mt-14">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-semibold text-ink">Recent client notes</h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
              <ShieldCheck className="size-3.5 text-teal" />
              Verified completed orders
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {liveReviews.slice(0, 6).map((t, idx) => (
              <Reveal key={`${t.client}-${idx}`} delay={idx * 0.06} className="h-full">
                <blockquote className="card tactile-card flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex items-center gap-0.5 text-mustard" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="size-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-ink">“{t.quote}”</p>
                  </div>

                  <footer className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">{t.client}</p>
                      <p className="truncate text-[11px] text-ink-mute">{t.platform}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-cream px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                      {t.tier}
                    </span>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
