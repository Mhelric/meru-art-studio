import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useStudio } from '@/context/StudioContext';
import { SPRING_SHEET, SPRING_TACTILE, TAP_ICON } from '@/lib/motion';

export function Toast() {
  const { toast, dismissToast } = useStudio();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[95] flex justify-center px-4 sm:bottom-7">
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 22, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={SPRING_SHEET}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-ink/15 bg-ink py-2.5 pr-2 pl-3.5 text-sm font-medium text-white shadow-[0_10px_30px_-10px_oklch(0.244_0.066_286/0.55)]"
          >
            <span className="grid size-5 shrink-0 place-items-center rounded-md bg-teal/25 text-[#8cf0df]">
              <Check className="size-3.5" strokeWidth={2.75} />
            </span>
            <span>{toast.message}</span>
            <motion.button
              type="button"
              whileTap={TAP_ICON}
              transition={SPRING_TACTILE}
              onClick={dismissToast}
              aria-label="Dismiss"
              className="ml-1 grid size-6 place-items-center rounded-lg text-white/65 transition-colors hover:bg-white/12 hover:text-white"
            >
              <X className="size-3.5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
