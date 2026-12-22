import { useState, useMemo } from 'react';
import {
  Archive,
  Trash2,
  Calendar,
  XCircle,
  CheckCircle2,
  AlertCircle,
  Eye,
  LayoutGrid,
  List,
  Rows3,
} from 'lucide-react';
import type { SubmittedOrder } from '@/types';
import { getTier, formatUsd, cn, getClientDisplayName } from '@/lib/utils';
import { ArchiveDetailDialog } from '../dialogs/ArchiveDetailDialog';

interface ArchiveTabProps {
  orders: SubmittedOrder[];
  onOpenDeleteDialog: (order: SubmittedOrder) => void;
}

type ArchiveFilter = 'all' | 'declined' | 'completed' | 'cancelled';
type ArchiveView = 'grid' | 'list' | 'rows';

export function ArchiveTab({ orders, onOpenDeleteDialog }: ArchiveTabProps) {
  const [filter, setFilter] = useState<ArchiveFilter>('all');
  const [viewMode, setViewMode] = useState<ArchiveView>('grid');
  const [detailOrder, setDetailOrder] = useState<SubmittedOrder | null>(null);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((o) => o.stage === filter);
  }, [orders, filter]);

  const counts = useMemo(
    () => ({
      all: orders.length,
      declined: orders.filter((o) => o.stage === 'declined').length,
      completed: orders.filter((o) => o.stage === 'completed').length,
      cancelled: orders.filter((o) => o.stage === 'cancelled').length,
    }),
    [orders],
  );

  return (
    <div className="space-y-4">
      <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        {/* Single-line Filter Pills (scrolls cleanly on mobile without clipping left) */}
        <div className="flex w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto whitespace-nowrap rounded-2xl border border-line bg-paper p-1 [scrollbar-width:none] sm:w-auto [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={cn(
              'shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition',
              filter === 'all'
                ? 'bg-ink text-white'
                : 'text-ink-soft hover:bg-cream hover:text-ink',
            )}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setFilter('declined')}
            className={cn(
              'shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition',
              filter === 'declined'
                ? 'bg-coral text-white'
                : 'text-ink-soft hover:bg-cream hover:text-ink',
            )}
          >
            Declined ({counts.declined})
          </button>
          <button
            type="button"
            onClick={() => setFilter('completed')}
            className={cn(
              'shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition',
              filter === 'completed'
                ? 'bg-teal text-white'
                : 'text-ink-soft hover:bg-cream hover:text-ink',
            )}
          >
            Completed ({counts.completed})
          </button>
          <button
            type="button"
            onClick={() => setFilter('cancelled')}
            className={cn(
              'shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition',
              filter === 'cancelled'
                ? 'bg-ink-mute text-white'
                : 'text-ink-soft hover:bg-cream hover:text-ink',
            )}
          >
            Cancelled ({counts.cancelled})
          </button>
        </div>

        <div className="inline-flex shrink-0 items-center gap-0.5 self-end rounded-2xl border border-line bg-paper p-1 sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Grid view"
              aria-label="Grid view"
              className={cn(
                'grid size-7 place-items-center rounded-xl transition',
                viewMode === 'grid' ? 'bg-ink text-white' : 'text-ink-mute hover:bg-cream hover:text-ink',
              )}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="List view"
              aria-label="List view"
              className={cn(
                'grid size-7 place-items-center rounded-xl transition',
                viewMode === 'list' ? 'bg-ink text-white' : 'text-ink-mute hover:bg-cream hover:text-ink',
              )}
            >
              <List className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('rows')}
              title="Compact rows view"
              aria-label="Compact rows view"
              className={cn(
                'grid size-7 place-items-center rounded-xl transition',
                viewMode === 'rows' ? 'bg-ink text-white' : 'text-ink-mute hover:bg-cream hover:text-ink',
              )}
            >
              <Rows3 className="size-3.5" />
            </button>
          </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-line bg-paper/60 p-12 text-center">
          <div className="grid size-14 place-items-center rounded-full bg-cream text-ink-mute">
            <Archive className="size-7" />
          </div>
          <h4 className="mt-4 font-display text-lg font-bold text-ink">No Archived Orders Found</h4>
          <p className="mt-1 text-xs text-ink-soft">
            {filter === 'all'
              ? 'No orders have been declined, completed, or cancelled yet.'
              : `No orders matching filter "${filter}".`}
          </p>
        </div>
      ) : viewMode === 'rows' ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-paper">
          <div className="divide-y divide-line/60">
            {filteredOrders.map((order) => {
              const isDeclined = order.stage === 'declined';
              const isCompleted = order.stage === 'completed';
              return (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs transition hover:bg-cream/40"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-ink-mute">
                      #{order.orderCode || order.id.slice(0, 8)}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                        isDeclined
                          ? 'bg-coral-soft text-coral'
                          : isCompleted
                            ? 'bg-teal-soft text-teal'
                            : 'bg-cream text-ink-mute',
                      )}
                    >
                      {order.stage.charAt(0).toUpperCase() + order.stage.slice(1)}
                    </span>
                    <span className="truncate font-semibold text-ink">
                      {getClientDisplayName(order)}
                    </span>
                    <span className="hidden truncate text-ink-mute sm:inline">
                      · {getTier(order.tier).label}
                      {order.characterName ? ` (${order.characterName})` : ''}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-display text-sm font-bold text-ink">
                      {formatUsd(order.totalUsd)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDetailOrder(order)}
                      className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-ink hover:bg-cream"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDeleteDialog(order)}
                      aria-label="Delete order"
                      className="grid size-7 place-items-center rounded-lg border border-line text-ink-mute transition hover:border-coral hover:bg-coral-soft hover:text-coral"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={cn('grid gap-4', viewMode === 'grid' ? 'md:grid-cols-2' : 'grid-cols-1')}>
          {filteredOrders.map((order) => {
            const isDeclined = order.stage === 'declined';
            const isCompleted = order.stage === 'completed';
            const isCancelled = order.stage === 'cancelled';

            return (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-3xl border border-line bg-paper p-5 shadow-xs transition hover:border-ink/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink-mute">
                        #{order.orderCode || order.id}
                      </span>
                      {isDeclined && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-bold text-coral">
                          <XCircle className="size-3" /> Declined
                        </span>
                      )}
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2 py-0.5 text-[10px] font-bold text-teal">
                          <CheckCircle2 className="size-3" /> Completed
                        </span>
                      )}
                      {isCancelled && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-ink-mute">
                          <AlertCircle className="size-3" /> Cancelled
                        </span>
                      )}
                    </div>

                    <p className="font-display text-lg font-bold text-ink">
                      {formatUsd(order.totalUsd)}
                    </p>
                  </div>

                  <div className="mt-3">
                    <h4 className="font-display text-base font-bold text-ink">
                      {getClientDisplayName(order)} · {getTier(order.tier).label}
                    </h4>
                    <p className="text-xs text-ink-soft">
                      Client: {getClientDisplayName(order)}
                      {order.characterName ? ` · Character: ${order.characterName}` : ''}
                    </p>
                    {order.poseAndVibe && (
                      <p className="mt-1 line-clamp-2 text-xs text-ink-mute italic">
                        "{order.poseAndVibe}"
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-ink-mute">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3" /> Created: {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                    </span>
                    {order.startDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3 text-teal" /> Started: {order.startDate}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card action buttons */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3">
                  <span className="text-[11px] text-ink-mute">
                    {order.wips.length} WIPs · {order.messages.length} messages
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-ink hover:bg-cream"
                    >
                      <Eye className="size-3.5 text-teal" /> View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDeleteDialog(order)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-coral/30 bg-coral-soft/40 px-3.5 py-1.5 text-xs font-semibold text-coral transition hover:bg-coral hover:text-white"
                    >
                      <Trash2 className="size-3.5" /> Purge
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Archive Order Full Read-Only Detail Dialog */}
      <ArchiveDetailDialog
        order={detailOrder}
        isOpen={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        onOpenDeleteDialog={onOpenDeleteDialog}
      />
    </div>
  );
}
