import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { STUDIO_AVAILABILITY } from '@/data/schedule';
import { useStudio } from '@/context/StudioContext';
import { ACCENT_CLASSES, cn, formatShortDate, getTier, getLocalTodayDate, getLocalFutureDate } from '@/lib/utils';
import { EASE_INK, SPRING_INDICATOR, SPRING_SNAPPY, SPRING_TACTILE, TAP_DETENT, TAP_ICON } from '@/lib/motion';
import { Reveal } from '@/components/ui/Reveal';
import { useStudioStatus } from '@/hooks/useStudioStatus';
import type { BlockedRange, PublicQueueSlot } from '@/types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(year: number, monthIndex: number, day: number) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function AvailabilityCalendar() {
  const { queueSlots, maxSlots, openDrawer, draft, studioSettings } = useStudio();
  const statusInfo = useStudioStatus();

  const [cursor, setCursor] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [direction, setDirection] = useState(0);

  const [selectedDay, setSelectedDay] = useState<string | null>(
    draft.preferredStartDate ?? getLocalFutureDate(3),
  );

  const openSlotsCount = Math.max(0, maxSlots - queueSlots.length);

  const monthLabel = useMemo(
    () => new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [cursor],
  );
  const monthKey = `${cursor.year}-${cursor.month}`;

  const daysGrid = useMemo(() => {
    const firstDow = new Date(cursor.year, cursor.month, 1).getDay();
    const totalDays = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const cells: Array<{
      iso: string;
      day: number;
      slots: PublicQueueSlot[];
      blocked: BlockedRange | null;
      isOpenWindow: boolean;
    } | null> = [];

    for (let i = 0; i < firstDow; i++) cells.push(null);

    const todayIso = getLocalTodayDate();

    for (let day = 1; day <= totalDays; day++) {
      const iso = toIsoDate(cursor.year, cursor.month, day);
      const blocked = studioSettings.blockedRanges.find((b) => iso >= b.startDate && iso <= b.endDate) ?? null;
      const slots = queueSlots.filter((s) => iso >= s.startDate && iso <= s.estEndDate);
      const isOpenWindow = !blocked && studioSettings.status !== 'closed' && iso >= todayIso && slots.length < 2;

      cells.push({ iso, day, slots, blocked, isOpenWindow });
    }
    return cells;
  }, [cursor, queueSlots, studioSettings.blockedRanges, studioSettings.status]);

  const selectedCell = useMemo(
    () => daysGrid.find((c) => c && c.iso === selectedDay) ?? null,
    [daysGrid, selectedDay],
  );

  const shiftMonth = (delta: number) => {
    setDirection(delta);
    setCursor((c) => {
      const next = new Date(c.year, c.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <section className="pt-20 pb-2 sm:pt-22 sm:pb-10">
      <Reveal className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end sm:gap-4">
        <div className="w-full text-center sm:text-left">
          <div className="flex justify-center sm:justify-start">
            <div
              className={cn(
                'mb-2 inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors sm:mb-3',
                statusInfo.badgeBg,
                statusInfo.badgeTextClass,
                statusInfo.badgeBorderClass,
              )}
            >
              <span className={cn('size-2 rounded-full', statusInfo.dotColor)} />
              <span>
                {statusInfo.badgeText} · <span className="tabular-nums">{openSlotsCount}/{maxSlots}</span> slots open
              </span>
            </div>
          </div>

          <p className="eyebrow mt-1 mb-1">
            <span aria-hidden className="inline-block h-[2px] w-3.5 rounded-full bg-coral/70" />
            <span>Availability</span>
          </p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[38px] sm:leading-[1.08]">
            Schedule & active queue
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-ink-soft sm:mt-2 sm:text-sm">
            Pick an open date to request your preferred start window. Client names stay anonymised.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={TAP_DETENT}
          transition={SPRING_TACTILE}
          onClick={() => openDrawer({ step: 1, preferredDate: selectedDay ?? undefined })}
          className="tactile-btn mt-2 inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-xs font-bold text-white hover:bg-coral sm:mt-0 sm:w-auto sm:text-sm"
        >
          <CalendarCheck2 className="size-4 text-[#8cf0df]" />
          <span>Request open slot ({openSlotsCount} left)</span>
        </motion.button>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Active Queue Cards */}
        <div className="order-2 space-y-2 lg:order-1 lg:col-span-5">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">
              Active queue ({queueSlots.length}/{maxSlots})
            </h3>
            <span className="text-xs text-ink-mute">Live</span>
          </div>

          {queueSlots.map((slot, i) => {
            const tier = getTier(slot.tier);
            const accent = ACCENT_CLASSES[slot.accent];
            return (
              <Reveal key={slot.id} delay={i * 0.05} className="card p-2.5 sm:p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink font-display text-[11px] font-bold tabular-nums text-white">
                      #{slot.slotNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm leading-tight font-semibold text-ink sm:text-base">
                        {tier.label} — <span className={accent.text}>{slot.stageLabel}</span>
                      </p>
                      <p className="truncate text-[11px] text-ink-mute">
                        <span className="font-medium text-ink-soft">{slot.handleHint}</span> ·{' '}
                        {formatShortDate(slot.startDate)} – {formatShortDate(slot.estEndDate)}
                      </p>
                    </div>
                  </div>

                  <span className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold tabular-nums ${accent.soft} ${accent.text}`}>
                    {slot.progress}%
                  </span>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-cream">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${slot.progress}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: EASE_INK }}
                    className={cn('h-full rounded-full', accent.bar)}
                  />
                </div>
              </Reveal>
            );
          })}

          {Array.from({ length: openSlotsCount }).map((_, idx) => {
            const slotNum = queueSlots.length + idx + 1;
            return (
              <Reveal key={`open-${slotNum}`} delay={0.12 + idx * 0.05}>
                <motion.button
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={() => openDrawer({ step: 1, preferredDate: selectedDay ?? STUDIO_AVAILABILITY.nextOpenWindow })}
                  className="tactile-card group flex w-full items-center justify-between gap-2.5 rounded-xl border border-dashed border-teal/50 bg-teal-soft/40 px-3 py-2 text-left hover:border-teal hover:bg-teal-soft/75 sm:py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-teal text-[11px] font-bold tabular-nums text-white">
                      #{slotNum}
                    </span>
                    <div>
                      <p className="font-display text-sm leading-tight font-semibold text-ink sm:text-[15px]">
                        Slot #{slotNum} · Open
                      </p>
                      <p className="text-[11px] text-ink-soft">
                        Start window: {formatShortDate(selectedDay ?? STUDIO_AVAILABILITY.nextOpenWindow)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-ink px-2.5 py-1 text-[11px] font-bold text-white transition-colors group-hover:bg-coral">
                    Claim →
                  </span>
                </motion.button>
              </Reveal>
            );
          })}

          <div className="rounded-xl border border-line bg-cream/55 px-3 py-2.5 text-[11px] text-ink-soft">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              <UserCheck className="size-3.5 text-teal" /> Fair queue protection
            </p>
            <p className="mt-0.5 leading-snug">
              Submitting a brief enters <strong>Pending review</strong> first — slots are only held once I approve your brief.
            </p>
          </div>
        </div>

        {/* Interactive Calendar */}
        <Reveal delay={0.08} className="card order-1 flex flex-col justify-start gap-4 p-3.5 sm:p-5 lg:order-2 lg:col-span-7 lg:self-start">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-coral">Interactive schedule</p>
                <div className="relative overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.h3
                      key={monthKey}
                      initial={{ opacity: 0, x: direction >= 0 ? 16 : -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction >= 0 ? -16 : 16 }}
                      transition={SPRING_SNAPPY}
                      className="font-display text-2xl font-semibold text-ink"
                    >
                      {monthLabel}
                    </motion.h3>
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={TAP_ICON}
                  transition={SPRING_TACTILE}
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="tactile-paper grid size-9 place-items-center rounded-xl border border-line bg-canvas text-ink hover:bg-cream"
                >
                  <ChevronLeft className="size-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={TAP_ICON}
                  transition={SPRING_TACTILE}
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="tactile-paper grid size-9 place-items-center rounded-xl border border-line bg-canvas text-ink hover:bg-cream"
                >
                  <ChevronRight className="size-4" />
                </motion.button>
              </div>
            </div>

            <div className="mb-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold sm:gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-soft px-2.5 py-1 text-teal">
                <span className="size-2 rounded-full bg-teal" /> Open window
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-lilac-soft px-2.5 py-1 text-lilac">
                <span className="size-2 rounded-full bg-lilac" /> Active slot
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-coral-soft px-2.5 py-1 text-coral">
                <span className="size-2 rounded-full bg-coral" /> Unavailable
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-ink-mute">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={monthKey}
                initial={{ opacity: 0, x: direction >= 0 ? 18 : -18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction >= 0 ? -18 : 18 }}
                transition={{ duration: 0.24, ease: EASE_INK }}
                className="mt-1 grid grid-cols-7 gap-1.5"
              >
                {daysGrid.map((cell, idx) => {
                  if (!cell) {
                    return <div key={`empty-${idx}`} className="h-11 rounded-xl bg-transparent sm:h-12 lg:h-11" />;
                  }

                  const isSelected = selectedDay === cell.iso;
                  const hasBlocked = Boolean(cell.blocked);
                  const hasSlots = cell.slots.length > 0;

                  return (
                    <motion.button
                      key={cell.iso}
                      type="button"
                      whileTap={TAP_ICON}
                      transition={SPRING_TACTILE}
                      onClick={() => setSelectedDay(cell.iso)}
                      className={cn(
                        'relative flex h-11 flex-col items-center justify-between rounded-xl border p-1 text-xs transition-colors sm:h-12 sm:p-1.5 lg:h-11',
                        hasBlocked
                          ? 'border-coral/30 bg-coral-soft/60 text-coral'
                          : cell.isOpenWindow
                            ? 'border-teal/35 bg-teal-soft/45 text-ink hover:border-teal hover:bg-teal-soft'
                            : 'border-line bg-canvas text-ink-soft',
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="calendar-selected-ring"
                          transition={SPRING_INDICATOR}
                          className="pointer-events-none absolute -inset-px rounded-xl ring-2 ring-ink"
                        />
                      )}
                      <span className={cn('relative font-display text-sm font-semibold tabular-nums sm:text-base', isSelected && 'text-ink')}>
                        {cell.day}
                      </span>

                      <div className="relative flex items-center gap-1">
                        {hasBlocked ? (
                          <Lock className="size-3 text-coral" />
                        ) : (
                          <>
                            {cell.slots.map((s) => (
                              <span
                                key={s.id}
                                title={`Slot #${s.slotNumber}: ${getTier(s.tier).label}`}
                                className={cn('size-1.5 rounded-full sm:size-2', ACCENT_CLASSES[s.accent].dot)}
                              />
                            ))}
                            {cell.isOpenWindow && !hasSlots && <span className="size-1.5 rounded-full bg-teal sm:size-2" />}
                          </>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-line bg-canvas p-3.5 sm:flex-row sm:items-center">
            {selectedCell ? (
              <>
                <div className="space-y-0.5">
                  <p className="font-display text-lg font-semibold text-ink">
                    {formatShortDate(selectedCell.iso)}
                    {selectedCell.blocked && (
                      <span className="ml-2 rounded-lg bg-coral-soft px-2 py-0.5 font-sans text-[11px] font-semibold text-coral">
                        Blocked
                      </span>
                    )}
                    {selectedCell.isOpenWindow && (
                      <span className="ml-2 rounded-lg bg-teal-soft px-2 py-0.5 font-sans text-[11px] font-semibold text-teal">
                        Available
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {selectedCell.blocked
                      ? selectedCell.blocked.reason
                      : selectedCell.slots.length > 0
                        ? `Working on: ${selectedCell.slots.map((s) => `Slot #${s.slotNumber} (${getTier(s.tier).label})`).join(', ')}`
                        : 'Open studio day — ready for kickoff.'}
                  </p>
                </div>

                {selectedCell.isOpenWindow ? (
                  <motion.button
                    type="button"
                    whileTap={TAP_DETENT}
                    transition={SPRING_TACTILE}
                    onClick={() => openDrawer({ step: 1, preferredDate: selectedCell.iso })}
                    className="tactile-btn inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-coral"
                  >
                    <CalendarCheck2 className="size-3.5 text-[#8cf0df]" />
                    <span>Book {formatShortDate(selectedCell.iso)}</span>
                  </motion.button>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-mute">
                    <Clock className="size-3.5" /> Pick a green date
                  </span>
                )}
              </>
            ) : (
              <p className="text-xs text-ink-soft">Tap any date to inspect active slots or pick an open window.</p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
