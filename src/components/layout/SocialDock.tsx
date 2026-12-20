import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { SOCIALS } from '@/data/artist';
import { BrandIcon } from '@/components/ui/BrandIcon';
import { useStudio } from '@/context/StudioContext';
import { SPRING_SNAPPY, SPRING_TACTILE, TAP_ICON } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * Static quick-contact rail on desktop left edge.
 * Uses crisp spring hover tooltips and animated Discord copy confirmation.
 */
export function SocialDock() {
  const { showToast, drawerOpen, lightbox, activeTab } = useStudio();
  const [copied, setCopied] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [atBottom, setAtBottom] = useState(false);
  const [isEmbedded] = useState(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const clientHeight = window.innerHeight;
      setAtBottom(scrollTop + clientHeight >= scrollHeight - 120);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [activeTab]);

  if (isEmbedded || activeTab === 'admin' || activeTab === 'track' || activeTab === 'schedule') {
    return null;
  }

  if (drawerOpen || Boolean(lightbox)) {
    return null;
  }

  const copyDiscord = async (handle: string) => {
    try {
      await navigator.clipboard.writeText(handle);
      setCopied(true);
      showToast(`Discord username "${handle}" copied!`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(`Discord: ${handle}`);
    }
  };

  return (
    <aside
      aria-label="Social links"
      className={cn(
        'fixed z-40 hidden rounded-2xl border border-line bg-paper/95 shadow-[0_2px_0_oklch(0.244_0.066_286/0.04),0_10px_28px_-14px_oklch(0.244_0.066_286/0.16)] backdrop-blur-xl transition-opacity duration-300 sm:top-1/2 sm:left-4 sm:flex sm:-translate-y-1/2 sm:flex-col sm:gap-1 sm:p-1.5',
        atBottom ? 'pointer-events-none opacity-0 sm:pointer-events-auto sm:opacity-100' : 'opacity-100',
      )}
    >
      {SOCIALS.map((s) => {
        const isDiscord = s.id === 'discord';
        const isHovered = hoveredId === s.id;
        const inner = (
          <>
            <AnimatePresence mode="wait" initial={false}>
              {isDiscord && copied ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={SPRING_SNAPPY}
                >
                  <Check className="size-4 text-teal" strokeWidth={2.5} />
                </motion.span>
              ) : (
                <motion.span
                  key="icon"
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.75, opacity: 0 }}
                  transition={SPRING_SNAPPY}
                >
                  <BrandIcon id={s.id} className="size-4" />
                </motion.span>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isHovered && (
                <motion.span
                  initial={{ opacity: 0, x: -6, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -4, scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  className="pointer-events-none absolute left-full ml-3 hidden items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs whitespace-nowrap text-ink shadow-[0_8px_24px_-10px_oklch(0.244_0.066_286/0.2)] sm:flex"
                >
                  <span className="font-semibold">{s.label}</span>
                  <span className="text-ink-mute">{isDiscord && copied ? 'Copied' : s.handle}</span>
                  {isDiscord && !copied && <Copy className="size-3 text-ink-mute" />}
                </motion.span>
              )}
            </AnimatePresence>
          </>
        );
        const className =
          'relative grid size-9 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-cream hover:text-[var(--brand)]';
        const style = { '--brand': s.color } as CSSProperties;

        return isDiscord ? (
          <motion.button
            key={s.id}
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={TAP_ICON}
            transition={SPRING_TACTILE}
            onMouseEnter={() => setHoveredId(s.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(s.id)}
            onBlur={() => setHoveredId(null)}
            onClick={() => copyDiscord(s.handle)}
            aria-label={`Copy Discord username ${s.handle}`}
            className={className}
            style={style}
          >
            {inner}
          </motion.button>
        ) : (
          <motion.a
            key={s.id}
            whileHover={{ scale: 1.08 }}
            whileTap={TAP_ICON}
            transition={SPRING_TACTILE}
            onMouseEnter={() => setHoveredId(s.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(s.id)}
            onBlur={() => setHoveredId(null)}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label} ${s.handle}`}
            className={className}
            style={style}
          >
            {inner}
          </motion.a>
        );
      })}
    </aside>
  );
}
