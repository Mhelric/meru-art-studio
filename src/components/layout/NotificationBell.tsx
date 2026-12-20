import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  Volume2,
  VolumeX,
  Sparkles,
  Inbox,
  CheckCircle2,
  ImagePlus,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  XCircle,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { useStudio } from '@/context/StudioContext';
import { useStudioNotifications } from '@/hooks/useStudioNotifications';
import {
  isAudioNotificationEnabled,
  setAudioNotificationEnabled,
} from '@/lib/audio';
import { SPRING_INDICATOR, SPRING_SHEET, SPRING_SNAPPY, SPRING_TACTILE, TAP_DETENT, TAP_ICON } from '@/lib/motion';
import { formatRelativeTime, cn } from '@/lib/utils';
import type { StudioNotification, NotificationType } from '@/types';

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case 'brief_submitted':
      return <Inbox className="size-4 text-lilac" />;
    case 'brief_accepted':
      return <CheckCircle2 className="size-4 text-teal" />;
    case 'stage_updated':
      return <Sparkles className="size-4 text-ink" />;
    case 'wip_posted':
      return <ImagePlus className="size-4 text-teal" />;
    case 'payment_submitted':
      return <CreditCard className="size-4 text-mustard-ink" />;
    case 'payment_verified':
      return <ShieldCheck className="size-4 text-teal" />;
    case 'revision_requested':
      return <AlertCircle className="size-4 text-mustard-ink" />;
    case 'cancellation_requested':
      return <AlertTriangle className="size-4 text-coral" />;
    case 'cancellation_confirmed':
      return <XCircle className="size-4 text-coral" />;
    case 'cancellation_declined':
      return <AlertCircle className="size-4 text-mustard-ink" />;
    case 'message_received':
    default:
      return <MessageSquare className="size-4 text-ink" />;
  }
}

export function NotificationBell() {
  const {
    submittedOrders,
    isArtistAdmin,
    user,
    setActiveTab,
    setActiveOrderId,
  } = useStudio();

  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [soundEnabled, setSoundEnabled] = useState(() =>
    isAudioNotificationEnabled(),
  );

  const containerRef = useRef<HTMLDivElement | null>(null);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useStudioNotifications(submittedOrders, isArtistAdmin, user?.id);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setAudioNotificationEnabled(next);
  };

  const displayedNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((n) => !n.isRead);
    }
    return notifications;
  }, [notifications, filter]);

  const handleNotificationClick = (item: StudioNotification) => {
    markAsRead(item.id);

    if (item.orderId) {
      setActiveOrderId(item.orderId);
    }

    if (item.targetTab === 'admin') {
      if (item.targetSubTab) {
        try {
          sessionStorage.setItem('meru_admin_target_subtab', item.targetSubTab);
        } catch {
          // ignore
        }
        window.dispatchEvent(
          new CustomEvent('meru_switch_admin_subtab', { detail: item.targetSubTab }),
        );
      }
      setActiveTab('admin');
    } else if (item.targetTab === 'track') {
      setActiveTab('track');
    }

    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <motion.button
        type="button"
        whileTap={TAP_ICON}
        transition={SPRING_TACTILE}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`Studio activity notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
        title="Activity Notifications"
        className={cn(
          'tactile-paper relative grid size-9 place-items-center rounded-xl border border-line bg-paper text-ink hover:border-ink/35 hover:bg-cream sm:size-10',
          isOpen && 'border-ink/40 bg-cream',
        )}
      >
        <motion.span
          animate={{ rotate: isOpen ? -14 : 0 }}
          transition={SPRING_SNAPPY}
          className="inline-flex"
        >
          <Bell className="size-4 sm:size-4.5" />
        </motion.span>

        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={SPRING_SNAPPY}
            className="absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-md bg-coral px-1 text-[10px] font-bold tabular-nums text-white shadow-sm ring-2 ring-canvas"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={SPRING_SHEET}
            className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_20px_50px_-18px_oklch(0.244_0.066_286/0.3)] sm:absolute sm:inset-auto sm:top-full sm:right-0 sm:mt-2.5 sm:w-96 sm:max-w-[calc(100vw-2rem)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-canvas/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-tight text-ink">
                  Activity
                </span>
                {unreadCount > 0 && (
                  <span className="rounded-md bg-coral-soft px-2 py-0.5 text-[11px] font-semibold tabular-nums text-coral">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <motion.button
                  type="button"
                  whileTap={TAP_ICON}
                  transition={SPRING_TACTILE}
                  onClick={toggleSound}
                  title={
                    soundEnabled
                      ? 'Audio notifications on (click to mute)'
                      : 'Audio notifications muted (click to enable)'
                  }
                  className="grid size-7 place-items-center rounded-lg text-ink-mute transition-colors hover:bg-cream hover:text-ink"
                  aria-label={soundEnabled ? 'Mute audio' : 'Unmute audio'}
                >
                  {soundEnabled ? (
                    <Volume2 className="size-4 text-teal" />
                  ) : (
                    <VolumeX className="size-4 text-ink-mute" />
                  )}
                </motion.button>

                {unreadCount > 0 && (
                  <motion.button
                    type="button"
                    whileTap={TAP_DETENT}
                    transition={SPRING_TACTILE}
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft transition-colors hover:bg-cream hover:text-ink"
                    title="Mark all as read"
                  >
                    <CheckCheck className="size-3.5 text-teal" />
                    <span>Mark read</span>
                  </motion.button>
                )}
              </div>
            </div>

            {/* Filter tabs with shared spring indicator */}
            <div className="flex items-center gap-1 border-b border-line/70 bg-paper px-3 py-2 text-xs">
              {(['all', 'unread'] as const).map((tab) => {
                const active = filter === tab;
                return (
                  <motion.button
                    key={tab}
                    type="button"
                    whileTap={TAP_DETENT}
                    transition={SPRING_TACTILE}
                    onClick={() => setFilter(tab)}
                    className={cn(
                      'relative rounded-lg px-2.5 py-1 font-semibold transition-colors',
                      active ? 'text-white' : 'text-ink-soft hover:text-ink',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="notif-filter-pill"
                        transition={SPRING_INDICATOR}
                        className="absolute inset-0 rounded-lg bg-ink"
                      />
                    )}
                    <span className="relative tabular-nums">
                      {tab === 'all' ? `All (${notifications.length})` : `Unread (${unreadCount})`}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Notifications list */}
            <div className="smooth-scrollbar max-h-[380px] divide-y divide-line/40 overflow-y-auto p-1.5">
              {displayedNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                  <div className="grid size-10 place-items-center rounded-xl border border-line bg-canvas text-teal">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-ink">All caught up</p>
                  <p className="mt-1 max-w-[220px] text-[11px] text-ink-mute">
                    {filter === 'unread'
                      ? 'No unread updates right now.'
                      : 'Updates for commissions, WIPs, and messages appear here.'}
                  </p>
                </div>
              ) : (
                displayedNotifications.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.03, 0.2), ...SPRING_SNAPPY }}
                    onClick={() => handleNotificationClick(item)}
                    className={cn(
                      'group flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-cream/65 active:scale-[0.99]',
                      !item.isRead ? 'bg-cream/40' : 'bg-transparent',
                    )}
                  >
                    <div className="relative mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-line bg-paper">
                      {getNotificationIcon(item.type)}
                      {!item.isRead && (
                        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-coral ring-2 ring-paper" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={cn('truncate text-xs text-ink', !item.isRead ? 'font-bold' : 'font-medium')}>
                          {item.title}
                        </span>
                        <span className="shrink-0 whitespace-nowrap text-[10px] text-ink-mute">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-soft">
                        {item.description}
                      </p>
                    </div>

                    <ArrowRight className="size-3.5 shrink-0 self-center text-ink-mute opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-ink group-hover:opacity-100" />
                  </motion.button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-canvas/60 px-3 py-2 text-[11px] text-ink-mute">
              <span>{isArtistAdmin ? 'Artist admin' : 'Client view'}</span>
              <span>Select to open</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
