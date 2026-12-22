import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useStudio } from '@/context/StudioContext';
import { initSmoothScroll } from '@/lib/smoothScroll';
import { NavBar } from '@/components/layout/NavBar';
import { SocialDock } from '@/components/layout/SocialDock';
import { Hero } from '@/components/layout/Hero';
import { Footer } from '@/components/layout/Footer';
import { IntroSplash } from '@/components/layout/IntroSplash';
import { Gallery } from '@/components/portfolio/Gallery';
import { PricingCards } from '@/components/portfolio/PricingCards';
import { HowItWorks } from '@/components/home/HowItWorks';
import { CanCantCards } from '@/components/rules/CanCantCards';
import { TosAccordion } from '@/components/rules/TosAccordion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Toast } from '@/components/ui/Toast';
import { ScrollProgressRail } from '@/components/ui/MotionPrimitives';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { EASE_INK } from '@/lib/motion';
import { cn } from '@/lib/utils';

// Lazy-loaded heavy modules for code-splitting
const AvailabilityCalendar = lazy(() =>
  import('@/components/schedule/AvailabilityCalendar').then((m) => ({ default: m.AvailabilityCalendar })),
);
const OrderTracker = lazy(() =>
  import('@/components/track/OrderTracker').then((m) => ({ default: m.OrderTracker })),
);
const AdminPanel = lazy(() =>
  import('@/components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })),
);
const TierModal = lazy(() =>
  import('@/components/portfolio/TierModal').then((m) => ({ default: m.TierModal })),
);
const Lightbox = lazy(() =>
  import('@/components/portfolio/Lightbox').then((m) => ({ default: m.Lightbox })),
);

const SPLASH_KEY = 'meru_splash_seen';

function TabLoadingFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center pt-20 sm:pt-22">
      <div className="flex flex-col items-center gap-3">
        <div className="size-7 animate-spin rounded-full border-2 border-ink border-t-transparent" />
        <span className="font-display text-xs font-medium text-ink-mute">Loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  const { activeTab, isArtistAdmin } = useStudio();
  // Play the studio mark intro once per session so reloads stay instant.
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem(SPLASH_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [isEmbedded] = useState(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  });

  useEffect(() => initSmoothScroll(), []);

  const finishSplash = useCallback(() => {
    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <div className="min-h-screen overflow-x-clip">
          <ScrollProgressRail />
          <AnimatePresence>{showSplash && <IntroSplash onDone={finishSplash} />}</AnimatePresence>

          <NavBar />
          <SocialDock />

          <main
            className={cn(
              'mx-auto max-w-6xl px-4 pb-6 lg:px-8',
              !isEmbedded && activeTab !== 'admin' && activeTab !== 'track' && activeTab !== 'schedule' && 'sm:pl-20 lg:pl-20',
            )}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12, scale: 0.996 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.996 }}
                transition={{ duration: 0.34, ease: EASE_INK }}
              >
                {activeTab === 'portfolio' && (
                  <>
                    <Hero />
                    <Gallery />
                    <HowItWorks />
                    <PricingCards />
                  </>
                )}

                {activeTab === 'rules' && (
                  <div className="pt-20 sm:pt-22">
                    <SectionHeading
                      eyebrow="Rules"
                      title="What I can & won’t draw"
                      subtitle="Please review these guidelines before requesting a slot — submitting a brief means you agree to the Terms of Service below."
                    />
                    <CanCantCards />
                    <div className="mt-16 sm:mt-20">
                      <SectionHeading
                        eyebrow="Terms"
                        title="Payment, refunds & usage rights"
                        subtitle="Clear, artist- and client-friendly policies so we both know what to expect at every stage."
                      />
                      <div className="max-w-3xl">
                        <TosAccordion />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'schedule' && (
                  <Suspense fallback={<TabLoadingFallback />}>
                    <AvailabilityCalendar />
                  </Suspense>
                )}

                {activeTab === 'track' && (
                  <Suspense fallback={<TabLoadingFallback />}>
                    <OrderTracker />
                  </Suspense>
                )}

                {activeTab === 'admin' && (
                  <Suspense fallback={<TabLoadingFallback />}>
                    {isArtistAdmin ? <AdminPanel /> : <OrderTracker />}
                  </Suspense>
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <Suspense fallback={null}>
            <Lightbox />
            <TierModal />
          </Suspense>
          <Footer />
          <Toast />
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
