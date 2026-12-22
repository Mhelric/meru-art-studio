import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  CreditCard,
  RotateCcw,
  Timer,
  FileText,
  ShieldBan,
  ChevronDown,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { TOS } from '@/data/artist';
import { cn } from '@/lib/utils';
import { EASE_INK, SPRING_SHEET, SPRING_SNAPPY, SPRING_TACTILE, TAP_DETENT, TAP_ICON } from '@/lib/motion';
import { lockScroll } from '@/lib/smoothScroll';

const ICONS: Record<string, LucideIcon> = {
  payment: CreditCard,
  refunds: RotateCcw,
  process: Timer,
  usage: FileText,
  nft: ShieldBan,
};

const REFUND_STEPS = [
  { stage: 'Before sketch starts', refund: '100%', tone: 'bg-teal-soft text-teal' },
  { stage: 'After sketch begins', refund: '50%', tone: 'bg-mustard-soft text-mustard-ink' },
  { stage: 'Lineart / colouring', refund: '0%', tone: 'bg-coral-soft text-coral' },
];

interface TosModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAccepted: boolean;
  acceptedAt?: string | null;
  onAcceptAndClose: () => void;
}

export function TosModal({
  isOpen,
  onClose,
  isAccepted,
  acceptedAt,
  onAcceptAndClose,
}: TosModalProps) {
  const [openSection, setOpenSection] = useState<string | null>(TOS[0]?.id ?? 'payment');

  useEffect(() => {
    if (isOpen) {
      lockScroll(true);
      return () => lockScroll(false);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="tos-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-ink/65 p-3 backdrop-blur-sm sm:p-5"
        >
          <motion.div
            key="tos-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={SPRING_SHEET}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-[0_30px_80px_-24px_oklch(0.15_0.05_286/0.5)]"
          >
            {/* Header */}
            <div className="relative border-b border-line bg-canvas px-5 py-4 sm:px-6 sm:py-5">
              <motion.button
                type="button"
                whileTap={TAP_ICON}
                transition={SPRING_TACTILE}
                onClick={onClose}
                aria-label="Close Terms of Service modal"
                className="tactile-paper absolute top-4 right-4 grid size-8 place-items-center rounded-xl border border-line bg-paper text-ink-soft hover:border-ink/40 hover:text-ink"
              >
                <X className="size-4" />
              </motion.button>

              <p className="eyebrow text-xs">
                <span aria-hidden className="inline-block h-[2px] w-3.5 rounded-full bg-coral/70" />
                <span>Studio policy</span>
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
                Payment, refunds & usage rights
              </h3>
              <p className="mt-1 text-xs text-ink-soft">
                Clear policies so we both know what to expect at every stage.
              </p>
            </div>

            {/* Scrollable TOS Accordion Body (touch-swipable, hidden scrollbar) */}
            <div
              data-lenis-prevent
              className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain touch-pan-y p-4 [scrollbar-width:none] sm:p-6 [&::-webkit-scrollbar]:hidden"
            >
              {TOS.map((section) => {
                const isOpenItem = openSection === section.id;
                const Icon = ICONS[section.id] ?? FileText;

                return (
                  <div
                    key={section.id}
                    className={cn(
                      'overflow-hidden rounded-2xl border border-line bg-canvas transition-colors',
                      isOpenItem && 'border-ink/25 bg-paper shadow-2xs',
                    )}
                  >
                    <motion.button
                      type="button"
                      whileTap={TAP_DETENT}
                      transition={SPRING_TACTILE}
                      onClick={() => setOpenSection(isOpenItem ? null : section.id)}
                      className="flex w-full items-center gap-3 p-3.5 text-left sm:p-4"
                    >
                      <span
                        className={cn(
                          'grid size-8 place-items-center rounded-xl transition-colors sm:size-9',
                          isOpenItem ? 'bg-ink text-white' : 'bg-cream text-ink-soft',
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="flex-1 font-display text-base font-semibold text-ink">
                        {section.title}
                      </span>
                      <motion.span animate={{ rotate: isOpenItem ? 180 : 0 }} transition={SPRING_SNAPPY}>
                        <ChevronDown className="size-4 text-ink-mute" />
                      </motion.span>
                    </motion.button>

                    <AnimatePresence initial={false}>
                      {isOpenItem && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_INK }}
                        >
                          <div className="border-t border-line/70 px-4 pt-3 pb-4 sm:px-5">
                            {section.id === 'refunds' && (
                              <div className="mb-3 grid grid-cols-3 gap-2">
                                {REFUND_STEPS.map((s) => (
                                  <div
                                    key={s.stage}
                                    className="rounded-xl border border-line bg-canvas p-2.5 text-center"
                                  >
                                    <span
                                      className={cn(
                                        'inline-block rounded-lg px-2 py-0.5 font-display text-sm font-bold tabular-nums',
                                        s.tone,
                                      )}
                                    >
                                      {s.refund}
                                    </span>
                                    <p className="mt-1 text-[10px] leading-tight text-ink-soft">
                                      {s.stage}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                            <ul className="space-y-1.5 text-xs text-ink-soft">
                              {section.points.map((p) => (
                                <li key={p} className="flex gap-2">
                                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral" />
                                  <span>{p}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Sticky Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-line bg-canvas p-4 sm:flex-row sm:px-6 sm:py-4">
              <div className="w-full text-left sm:w-auto">
                {isAccepted && acceptedAt ? (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-teal">
                    <ShieldCheck className="size-4" />
                    <span>
                      Agreed at{' '}
                      {new Date(acceptedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-ink-mute">
                    Agreement is required before submitting your brief.
                  </p>
                )}
              </div>

              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                <motion.button
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={onClose}
                  className="tactile-paper rounded-xl border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink-soft hover:text-ink"
                >
                  Close
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={onAcceptAndClose}
                  className="tactile-btn flex items-center justify-center gap-1.5 rounded-xl bg-ink px-5 py-2 text-xs font-bold text-white hover:bg-coral"
                >
                  <Check className="size-3.5 text-[#8cf0df]" strokeWidth={3} />
                  <span>{isAccepted ? 'Keep agreed & return' : 'I agree to the terms'}</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
