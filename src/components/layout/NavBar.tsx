import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { CalendarDays, Images, LogOut, PackageSearch, PenLine, ScrollText, Sliders, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useStudio } from '@/context/StudioContext';
import { cn } from '@/lib/utils';
import { EASE } from '@/components/ui/Reveal';
import { StudioStatusBadge } from '@/components/ui/StudioStatusBadge';
import { StatusMarqueeBanner } from '@/components/layout/StatusMarqueeBanner';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { scrollToTarget } from '@/lib/smoothScroll';
import type { TabId } from '@/types';

/** Plain-language destinations. Same names are used in the footer & mobile tab bar. */
export const NAV: { id: TabId; label: string; icon: LucideIcon; hint: string }[] = [
  { id: 'portfolio', label: 'Gallery & prices', icon: Images, hint: 'See finished art and what each style costs' },
  { id: 'rules', label: 'Rules', icon: ScrollText, hint: 'What I draw, payment and refunds' },
  { id: 'schedule', label: 'Availability', icon: CalendarDays, hint: 'Open slots and the current queue' },
  { id: 'track', label: 'My orders', icon: PackageSearch, hint: 'Follow your commission and chat with me' },
  { id: 'admin', label: 'Studio admin', icon: Sliders, hint: 'Manage the studio' },
];

const SHORT: Record<TabId, string> = {
  portfolio: 'Gallery',
  rules: 'Rules',
  schedule: 'Slots',
  track: 'Orders',
  admin: 'Admin',
};

export function NavBar() {
  const { activeTab, setActiveTab, openDrawer, user, signOut, showToast, isArtistAdmin, signInWithGoogle } = useStudio();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const navItems = NAV.filter((item) => item.id !== 'admin' || isArtistAdmin);

  // Hide the header while reading downwards, bring it back on any upward scroll
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const isScrolled = y > 12;
    setScrolled((s) => (s !== isScrolled ? isScrolled : s));

    if (y <= 80) setHidden(false);
    else if (y > 260 && y > prev + 10) setHidden(true);
    else if (y < prev - 8) setHidden(false);
  });

  const userName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split('@')[0] ||
    null;
  const userAvatar = (user?.user_metadata?.avatar_url as string | undefined) || null;

  const handleNavSelect = (id: TabId) => {
    setHidden(false);
    if (id === 'portfolio' && activeTab === 'portfolio') {
      scrollToTarget('#gallery', 0);
      return;
    }
    setActiveTab(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <motion.header
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300',
          scrolled ? 'border-line bg-canvas/92 backdrop-blur-xl' : 'border-transparent bg-canvas/85 backdrop-blur-md',
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 sm:py-3">
          <button
            onClick={() => handleNavSelect('portfolio')}
            aria-label="Meru Art — back to the gallery"
            className="flex shrink-0 items-center gap-2 rounded-xl"
          >
            <img src="/favicon.svg" alt="" className="size-8 sm:size-9" />
            <span className="hidden font-display text-lg leading-none font-bold tracking-tight text-ink min-[400px]:inline sm:text-xl">
              Meru Art
            </span>
          </button>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-0.5 rounded-2xl border border-line bg-paper p-1 lg:flex">
            {navItems.map(({ id, label, icon: Icon, hint }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleNavSelect(id)}
                  aria-current={active ? 'page' : undefined}
                  title={hint}
                  className={cn(
                    'relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors lg:px-3.5',
                    active ? 'text-white' : 'text-ink-soft hover:bg-cream hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl bg-ink"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className="relative size-4 shrink-0" aria-hidden />
                  <span className="relative hidden xl:inline">{label}</span>
                  <span className="relative xl:hidden">{SHORT[id]}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden lg:inline-flex">
              <StudioStatusBadge size="sm" />
            </div>

            <NotificationBell />

            {user && userName ? (
              <div className="flex items-center gap-1 rounded-full border border-line bg-paper py-1 pr-1 pl-1">
                {userAvatar ? (
                  <img src={userAvatar} alt="" className="size-7 rounded-full object-cover" />
                ) : (
                  <span className="grid size-7 place-items-center rounded-full bg-lilac text-xs font-bold text-white uppercase">
                    {userName[0]}
                  </span>
                )}
                <span className="hidden max-w-[110px] truncate px-1 text-sm font-semibold text-ink xl:inline">{userName}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    showToast('Signed out.');
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="grid size-7 place-items-center rounded-full text-ink-mute transition hover:bg-cream hover:text-coral"
                >
                  <LogOut className="size-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="rounded-full px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-cream sm:px-3"
              >
                Sign in
              </button>
            )}

            <button
              onClick={() => openDrawer()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-coral px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-ink focus-visible:outline-ink sm:px-5"
            >
              <PenLine className="size-4" aria-hidden />
              <span className="hidden xl:inline">Request a commission</span>
              <span className="xl:hidden">Request</span>
            </button>
          </div>
        </div>

        {activeTab === 'portfolio' && <StatusMarqueeBanner />}
      </motion.header>

      {/* Mobile tab bar — thumb-reachable, always visible */}
      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto flex max-w-md">
          {navItems.map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <li key={id} className="flex-1">
                <button
                  onClick={() => handleNavSelect(id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex w-full flex-col items-center gap-0.5 pt-2 pb-2 text-[11px] font-bold transition-colors',
                    active ? 'text-coral' : 'text-ink-mute hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-active"
                      className="absolute top-0 h-0.5 w-8 rounded-full bg-coral"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className="size-5" aria-hidden />
                  {SHORT[id]}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
