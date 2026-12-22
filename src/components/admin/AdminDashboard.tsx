import { useState, useRef, useEffect } from 'react';
import { useStudio } from '@/context/StudioContext';
import { cn } from '@/lib/utils';
import { useAdminRealtime } from '@/lib/realtime';
import { AdminNav, type AdminSubTab, type PipelineSection, type SettingsSection } from './AdminNav';
import { useSegmentedAdminOrders } from './useSegmentedAdminOrders';
import { InboxTab } from './tabs/InboxTab';
import { PipelineTab } from './tabs/PipelineTab';
import { IncomingBriefsTab } from './tabs/IncomingBriefsTab';
import { StudioSettingsTab } from './tabs/StudioSettingsTab';
import { ArchiveTab } from './tabs/ArchiveTab';
import { DeclineReasonModal } from './dialogs/DeclineReasonModal';
import { DeleteOrderDialog } from './dialogs/DeleteOrderDialog';
import type { SubmittedOrder } from '@/types';

export function AdminDashboard() {
  const {
    submittedOrders,
    isLoadingOrders,
    activeOrderId,
    setActiveOrderId,
    setOrderStage,
    declineOrder,
    cancelOrder,
    deleteOrder,
    isArtistAdmin,
    totalUnreadCount,
    user,
  } = useStudio();

  // Realtime WebSocket Subscription for Artist Admin control surface
  useAdminRealtime(isArtistAdmin, user?.id);

  // Segmented orders taxonomy
  const segmented = useSegmentedAdminOrders(submittedOrders);

  // Default to Incoming Briefs if there are any new briefs to review, otherwise Pipeline
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>(() => {
    try {
      const stored = sessionStorage.getItem('meru_admin_target_subtab') as AdminSubTab | null;
      if (stored && ['pipeline', 'briefs', 'payments', 'archive', 'inbox', 'settings'].includes(stored)) {
        sessionStorage.removeItem('meru_admin_target_subtab');
        if (stored === 'payments') return 'pipeline';
        return stored;
      }
    } catch {
      // ignore
    }
    return segmented.counts.briefs > 0 ? 'briefs' : 'pipeline';
  });

  const [pipelineSection, setPipelineSection] = useState<PipelineSection>('details');
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('availability');
  const [navCollapsed, setNavCollapsed] = useState(false);

  // Listen for direct subtab switch requests (e.g., from NotificationBell)
  useEffect(() => {
    const handleSwitch = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === 'payments') {
        userInteractedRef.current = true;
        setActiveSubTab('pipeline');
        setPipelineSection('payments');
        return;
      }
      if (detail && ['pipeline', 'briefs', 'archive', 'inbox', 'settings'].includes(detail)) {
        userInteractedRef.current = true;
        setActiveSubTab(detail as AdminSubTab);
      }
    };
    window.addEventListener('meru_switch_admin_subtab', handleSwitch);
    return () => window.removeEventListener('meru_switch_admin_subtab', handleSwitch);
  }, []);

  // Safe initial navigation: waits for async orders to load, then auto-selects briefs if new briefs exist
  // and the artist has not manually clicked a tab.
  // Realtime updates after initial load will NEVER hijack the artist's current workspace.
  const userInteractedRef = useRef(false);
  const initialNavDoneRef = useRef(false);

  const handleSubTabChange = (tab: AdminSubTab) => {
    userInteractedRef.current = true;
    setActiveSubTab(tab);
  };

  useEffect(() => {
    if (isLoadingOrders) return;

    if (!initialNavDoneRef.current) {
      if (!userInteractedRef.current && segmented.counts.briefs > 0) {
        setActiveSubTab('briefs');
      }
      initialNavDoneRef.current = true;
    }
  }, [isLoadingOrders, segmented.counts.briefs]);

  // Modal dialog states
  const [orderToDeclineOrCancel, setOrderToDeclineOrCancel] = useState<SubmittedOrder | null>(null);
  const [reasonModalMode, setReasonModalMode] = useState<'decline' | 'cancel'>('decline');
  const [orderToDelete, setOrderToDelete] = useState<SubmittedOrder | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keep live order reference for deletion dialog to reflect real-time payment updates
  const liveOrderToDelete =
    (orderToDelete && submittedOrders.find((o) => o.id === orderToDelete.id)) || orderToDelete;

  const handleAcceptBrief = (orderId: string) => {
    setOrderStage(orderId, 'awaiting_deposit');
    setActiveOrderId(orderId);
    setActiveSubTab('pipeline');
    setPipelineSection('details');
  };

  const handleConfirmDeclineOrCancel = (orderId: string, reason?: string) => {
    if (reasonModalMode === 'cancel') {
      cancelOrder(orderId, reason);
    } else {
      declineOrder(orderId, reason);
    }
  };

  const handleConfirmDelete = async (orderId: string): Promise<boolean> => {
    setIsDeleting(true);
    try {
      const ok = await deleteOrder(orderId);
      return ok;
    } finally {
      setIsDeleting(false);
    }
  };

  const navCounts = {
    unreadMessages: totalUnreadCount,
    briefs: segmented.counts.briefs,
    active: segmented.counts.active,
    payments: segmented.counts.payments,
    archived: segmented.counts.archived,
  };

  return (
    <section
      className={cn(
        'pt-20 sm:pt-22 transition-[padding] duration-200',
        activeSubTab === 'inbox' || activeSubTab === 'settings' ? 'pb-20 lg:pb-0' : 'pb-20 lg:pb-14',
        navCollapsed ? 'lg:pl-14 xl:pl-0' : 'lg:pl-44 xl:pl-0',
      )}
    >
      {/* Main Layout */}
      <div className="w-full min-w-0">
        {/* Desktop Fixed Left-Edge Collapsible Rail (like SocialDock on other tabs) */}
        <aside className="hidden lg:block fixed left-3 top-1/2 -translate-y-1/2 z-30">
          <AdminNav
            mode="sidebar"
            collapsed={navCollapsed}
            onToggleCollapse={() => setNavCollapsed((c) => !c)}
            activeSubTab={activeSubTab}
            onChangeSubTab={handleSubTabChange}
            activePipelineSection={pipelineSection}
            onChangePipelineSection={(sec) => {
              setActiveSubTab('pipeline');
              setPipelineSection(sec);
            }}
            activeSettingsSection={settingsSection}
            onChangeSettingsSection={(sec) => {
              setActiveSubTab('settings');
              setSettingsSection(sec);
            }}
            counts={navCounts}
            hasActiveOrder={segmented.counts.active > 0}
          />
        </aside>

        {/* Mobile Fixed Bottom Bar */}
        <div className="lg:hidden">
          <AdminNav
            mode="bottom-bar"
            activeSubTab={activeSubTab}
            onChangeSubTab={handleSubTabChange}
            activePipelineSection={pipelineSection}
            onChangePipelineSection={(sec) => {
              setActiveSubTab('pipeline');
              setPipelineSection(sec);
            }}
            activeSettingsSection={settingsSection}
            onChangeSettingsSection={(sec) => {
              setActiveSubTab('settings');
              setSettingsSection(sec);
            }}
            counts={navCounts}
            hasActiveOrder={segmented.counts.active > 0}
          />
        </div>

        {/* Active Tab Panel (WCAG tabpanel) */}
        <div className="min-w-0 flex-1 w-full">
          <div
            role="tabpanel"
            id={`admin-panel-${activeSubTab}`}
            aria-labelledby={`admin-tab-sidebar-${activeSubTab}`}
            tabIndex={0}
            className="focus:outline-none"
          >
            {activeSubTab === 'inbox' && (
              <InboxTab
                orders={submittedOrders}
                activeOrderId={activeOrderId}
                setActiveOrderId={setActiveOrderId}
                onOpenPipeline={(orderId) => {
                  setActiveOrderId(orderId);
                  setActiveSubTab('pipeline');
                  setPipelineSection('details');
                }}
                onOpenArchive={(orderId) => {
                  setActiveOrderId(orderId);
                  setActiveSubTab('archive');
                }}
              />
            )}

            {(activeSubTab === 'pipeline' || activeSubTab === 'payments') && (
              <PipelineTab
                orders={segmented.activePipeline}
                activeOrderId={activeOrderId}
                setActiveOrderId={setActiveOrderId}
                pipelineSection={activeSubTab === 'payments' ? 'payments' : pipelineSection}
                onChangePipelineSection={setPipelineSection}
                onOpenCancelModal={(order) => {
                  setReasonModalMode('cancel');
                  setOrderToDeclineOrCancel(order);
                }}
              />
            )}

            {activeSubTab === 'briefs' && (
              <IncomingBriefsTab
                orders={segmented.incomingBriefs}
                onAcceptBrief={handleAcceptBrief}
                onOpenDeclineModal={(order) => {
                  setReasonModalMode('decline');
                  setOrderToDeclineOrCancel(order);
                }}
              />
            )}

            {activeSubTab === 'settings' && (
              <StudioSettingsTab
                settingsSection={settingsSection}
                onChangeSettingsSection={setSettingsSection}
              />
            )}

            {activeSubTab === 'archive' && (
              <ArchiveTab
                orders={segmented.archivedOrders}
                onOpenDeleteDialog={(order) => setOrderToDelete(order)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Decline & Cancel Reason Modal */}
      <DeclineReasonModal
        order={orderToDeclineOrCancel}
        isOpen={Boolean(orderToDeclineOrCancel)}
        mode={reasonModalMode}
        onClose={() => setOrderToDeclineOrCancel(null)}
        onConfirmDecline={handleConfirmDeclineOrCancel}
      />

      {/* Two-Step Destructive Delete Dialog */}
      <DeleteOrderDialog
        order={liveOrderToDelete}
        isOpen={Boolean(orderToDelete)}
        isDeleting={isDeleting}
        onClose={() => setOrderToDelete(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </section>
  );
}
