import { useStudio } from '@/context/StudioContext';
import { useStudioStatus } from '@/hooks/useStudioStatus';
import { cn } from '@/lib/utils';
import { STUDIO_AVAILABILITY } from '@/data/schedule';

/**
 * One calm, readable status line under the header (replaces the scrolling ALL-CAPS ribbon).
 * The whole strip is a single action: request a commission when open, otherwise see availability.
 */
export function StatusMarqueeBanner() {
  const { studioSettings, openDrawer, setActiveTab } = useStudio();
  const statusInfo = useStudioStatus();

  let message: string;
  let action: string;
  const customNote = studioSettings.statusNote?.trim();
  if (statusInfo.isOpen) {
    message = customNote || `Commissions are open — ${studioSettings.maxSlots} slots this round.`;
    action = 'Request a commission';
  } else if (statusInfo.isWaitlist) {
    message = customNote || `Waitlist only right now. Next opening: ${STUDIO_AVAILABILITY.nextOpenWindow}.`;
    action = 'See availability';
  } else {
    message = customNote || 'Commissions are closed while I finish the current queue.';
    action = 'See availability';
  }

  const handleClick = () => {
    if (statusInfo.isOpen) openDrawer();
    else setActiveTab('schedule');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'group flex w-full items-center justify-center gap-2 px-4 py-1.5 text-center text-xs font-semibold transition-colors sm:text-[13px]',
        statusInfo.isOpen && 'bg-ink text-white hover:bg-[oklch(0.30_0.068_286)]',
        statusInfo.isWaitlist && 'bg-mustard-soft text-mustard-ink hover:bg-mustard/25',
        statusInfo.isClosed && 'bg-coral-soft text-coral hover:bg-coral/15',
      )}
    >
      <span className={cn('size-1.5 shrink-0 rounded-full', statusInfo.isOpen ? 'bg-[oklch(0.84_0.11_168)]' : statusInfo.dotColor)} aria-hidden />
      <span className="truncate">{message}</span>
      <span className="hidden shrink-0 underline decoration-current/40 underline-offset-4 group-hover:decoration-current sm:inline">
        {action}
      </span>
    </button>
  );
}
