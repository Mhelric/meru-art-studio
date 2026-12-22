import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { CalendarDays, Images, LogOut, PackageSearch, PenLine, ScrollText, Sliders, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useStudio } from '@/context/StudioContext';
import { cn } from '@/lib/utils';
import { SPRING_INDICATOR, SPRING_SHEET, SPRING_TACTILE, TAP_DETENT, TAP_ICON } from '@/lib/motion';
import { StudioStatusBadge } from '@/components/ui/StudioStatusBadge';
import { StatusMarqueeBanner } from '@/components/layout/StatusMarqueeBanner';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { scrollToTarget } from '@/lib/smoothScroll';
import type { TabId } from '@/types';

/** Plain-language destinations. Same names are used in the footer & mobile tab bar. */
export const NAV: { id: TabId; label: string; icon: LucideIcon; hint: string }[] = [
  { id: 'admin', label: 'Studio admin', icon: Sliders, hint: 'Manage the studio' },
  { id: 'portfolio', label: 'Gallery & prices', icon: Images, hint: 'See finished art and what each style costs' },
  { id: 'rules', label: 'Rules', icon: ScrollText, hint: 'What I draw, payment and refunds' },
  { id: 'schedule', label: 'Availability', icon: CalendarDays, hint: 'Open slots and the current queue' },
  { id: 'track', label: 'My orders', icon: PackageSearch, hint: 'Follow your commission and chat with me' },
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

  const navItems = NAV.filter((item) => {
    if (item.id === 'admin') return isArtistAdmin;
    if (item.id === 'track') return !isArtistAdmin;
    return true;
  });

  // Hide the header while reading downwards, bring it back smoothly on upward scroll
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
        animate={{ y: hidden ? '-105%' : 0 }}
        transition={SPRING_SHEET}
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300',
          scrolled
            ? 'border-line bg-canvas/94 shadow-[0_6px_24px_-18px_oklch(0.244_0.066_286/0.22)] backdrop-blur-xl'
            : 'border-transparent bg-canvas/85 backdrop-blur-md',
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 sm:py-3">
          <motion.button
            type="button"
            whileTap={TAP_DETENT}
            transition={SPRING_TACTILE}
            onClick={() => handleNavSelect('portfolio')}
            aria-label="Meru Art — back to the gallery"
            className="group flex shrink-0 items-center gap-2 rounded-xl pr-1"
          >
            <motion.img
              src="/favicon.svg"
              alt=""
              className="size-8 transition-transform duration-200 group-hover:rotate-[-4deg] group-hover:scale-[1.04] sm:size-9"
            />
            <span className="hidden font-display text-lg leading-none font-bold tracking-tight text-ink min-[400px]:inline sm:text-xl">
              Meru Art
            </span>
          </motion.button>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 rounded-xl border border-line bg-paper p-1 shadow-[0_1px_0_oklch(1_0_0/0.9)_inset,0_2px_0_oklch(0.244_0.066_286/0.04)] lg:flex"
          >
            {navItems.map(({ id, label, icon: Icon, hint }) => {
              const active = activeTab === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  whileTap={TAP_DETENT}
                  transition={SPRING_TACTILE}
                  onClick={() => handleNavSelect(id)}
                  aria-current={active ? 'page' : undefined}
                  title={hint}
                  className={cn(
                    'relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors lg:px-3.5',
                    active ? 'text-white' : 'text-ink-soft hover:bg-cream hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-lg bg-ink shadow-[0_2px_6px_-2px_oklch(0.244_0.066_286/0.4)]"
                      transition={SPRING_INDICATOR}
                    />
                  )}
                  <Icon className="relative size-4 shrink-0" aria-hidden />
                  <span className="relative hidden xl:inline">{label}</span>
                  <span className="relative xl:hidden">{SHORT[id]}</span>
                </motion.button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden lg:inline-flex">
              <StudioStatusBadge size="sm" />
            </div>

            <NotificationBell />

            {user && userName ? (
              <div className="flex items-center gap-1 rounded-xl border border-line bg-paper py-1 pr-1 pl-1 shadow-[0_1px_0_oklch(0.244_0.066_286/0.04)]">
                {userAvatar ? (
                  <img src={userAvatar} alt="" className="size-7 rounded-lg object-cover" />
                ) : (
                  <span className="grid size-7 place-items-center rounded-lg bg-lilac text-xs font-bold text-white uppercase">
                    {userName[0]}
                  </span>
                )}
                <span className="hidden max-w-[110px] truncate px-1 text-sm font-semibold text-ink xl:inline">{userName}</span>
                <motion.button
                  type="button"
                  whileTap={TAP_ICON}
                  transition={SPRING_TACTILE}
                  onClick={async () => {
                    await signOut();
                    showToast('Signed out.');
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="grid size-7 place-items-center rounded-lg text-ink-mute transition-colors hover:bg-cream hover:text-coral"
                >
                  <LogOut className="size-3.5" />
                </motion.button>
              </div>
            ) : (
              <motion.button
                type="button"
                whileTap={TAP_DETENT}
                transition={SPRING_TACTILE}
                onClick={() => signInWithGoogle()}
                className="rounded-xl px-2.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-cream sm:px-3"
              >
                Sign in
              </motion.button>
            )}

            <motion.button
              type="button"
              whileTap={TAP_DETENT}
              transition={SPRING_TACTILE}
              onClick={() => openDrawer()}
              className="tactile-btn inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-coral px-3.5 py-2 text-sm font-bold text-white hover:bg-ink focus-visible:outline-ink sm:px-4 sm:py-2.5"
            >
              <PenLine className="size-4" aria-hidden />
              <span className="hidden xl:inline">Request a commission</span>
              <span className="xl:hidden">Request</span>
            </motion.button>
          </div>
        </div>

        {activeTab === 'portfolio' && <StatusMarqueeBanner />}
      </motion.header>

      {/* Mobile tab bar — thumb-reachable, always visible */}
      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper/96 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-14px_oklch(0.244_0.066_286/0.18)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto flex max-w-md">
          {navItems.map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <li key={id} className="flex-1">
                <motion.button
                  type="button"
                  whileTap={TAP_ICON}
                  transition={SPRING_TACTILE}
                  onClick={() => handleNavSelect(id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex w-full flex-col items-center gap-0.5 pt-2.5 pb-2 text-[11px] font-bold transition-colors',
                    active ? 'text-coral' : 'text-ink-mute hover:text-ink',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-active"
                      className="absolute top-0 h-[2.5px] w-8 rounded-b-full bg-coral"
                      transition={SPRING_INDICATOR}
                    />
                  )}
                  <Icon className="size-5" aria-hidden />
                  {SHORT[id]}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
