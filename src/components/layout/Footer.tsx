import { motion } from 'framer-motion';
import { useState } from 'react';
import { ARTIST, SOCIALS } from '@/data/artist';
import { BrandIcon } from '@/components/ui/BrandIcon';
import { PrivacyPolicyModal } from '@/components/legal/PrivacyPolicyModal';
import { useStudio } from '@/context/StudioContext';
import { NAV } from '@/components/layout/NavBar';
import { SPRING_TACTILE, TAP_DETENT } from '@/lib/motion';
import type { TabId } from '@/types';

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const { activeTab, setActiveTab, openDrawer, isArtistAdmin } = useStudio();

  if (activeTab === 'admin') return null;

  const go = (id: TabId) => {
    setActiveTab(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <footer className="mt-16 border-t border-line bg-paper px-4 pt-12 pb-28 sm:mt-24 sm:pl-20 lg:px-20 lg:pb-12">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[1.4fr_1fr_1fr] sm:gap-10">
          <div className="col-span-2 max-w-sm sm:col-span-1">
            <div className="flex items-center gap-2.5">
              <img src="/favicon.svg" alt="" className="size-10" />
              <p className="font-display text-xl font-bold tracking-tight text-ink">{ARTIST.name}</p>
            </div>
            <p className="mt-3 text-sm text-ink-soft">
              Anime illustrations, chibis and graphics, drawn one commission at a time.
            </p>
            <motion.button
              type="button"
              whileTap={TAP_DETENT}
              transition={SPRING_TACTILE}
              onClick={() => openDrawer()}
              className="tactile-btn mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-coral"
            >
              Request a commission
            </motion.button>
          </div>

          <nav aria-label="Footer">
            <p className="font-display text-sm font-bold text-ink">Pages</p>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.filter((n) => (n.id === 'admin' ? isArtistAdmin : n.id === 'track' ? !isArtistAdmin : true)).map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => go(n.id)}
                    className="tactile-press inline-block text-ink-soft transition-colors hover:translate-x-0.5 hover:text-coral"
                  >
                    {n.label}
                  </button>
                </li>
              ))}
              <li>
                <a
                  href="/privacy.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-ink-soft transition-all hover:translate-x-0.5 hover:text-coral"
                >
                  Privacy policy
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="font-display text-sm font-bold text-ink">Find me</p>
            <ul className="mt-3 space-y-2 text-sm">
              {SOCIALS.filter((s) => s.id !== 'discord').map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-ink-soft transition-all hover:translate-x-0.5 hover:text-coral"
                  >
                    <BrandIcon id={s.id} className="size-4" />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 border-t border-line pt-6 text-xs text-ink-mute sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {ARTIST.name}. No reposting, AI training or NFT use of any artwork.</p>
          <p>
            Site by{' '}
            <a
              href="https://mhelric.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-coral"
            >
              mhelric
            </a>
          </p>
        </div>
      </footer>

      <PrivacyPolicyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
}
