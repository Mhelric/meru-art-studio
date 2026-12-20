import { Ban, Check, CircleCheck, CircleX, X } from 'lucide-react';
import { CAN_DRAW, CANT_DRAW } from '@/data/artist';
import type { RuleItem } from '@/types';
import { cn } from '@/lib/utils';
import { Reveal } from '@/components/ui/Reveal';

export function CanCantCards() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
      <RuleCard variant="can" title="What I can draw" items={CAN_DRAW} />
      <RuleCard variant="cant" title="What I won’t draw" items={CANT_DRAW} />

      <Reveal
        delay={0.12}
        className="card flex flex-col items-start gap-3.5 border-coral/30 bg-coral-soft/55 p-4 sm:col-span-2 sm:flex-row sm:items-center sm:gap-4 sm:p-6"
      >
        <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-coral/15 bg-paper text-coral sm:size-12">
          <Ban className="size-5 sm:size-6" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-ink sm:text-2xl">No NFT or AI training use</p>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
            Commissioned work may not be minted, tokenised, sold on any blockchain, or used to train AI models. Violations revoke your usage license immediately.
          </p>
        </div>
      </Reveal>
    </div>
  );
}

function RuleCard({ variant, title, items }: { variant: 'can' | 'cant'; title: string; items: RuleItem[] }) {
  const can = variant === 'can';
  const HeaderIcon = can ? CircleCheck : CircleX;
  const ItemIcon = can ? Check : X;

  return (
    <Reveal delay={can ? 0 : 0.06} className="card flex flex-col p-4 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 sm:mb-5 sm:gap-3">
        <span
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-xl sm:size-10',
            can ? 'bg-teal-soft text-teal' : 'bg-coral-soft text-coral',
          )}
        >
          <HeaderIcon className="size-4 sm:size-5" />
        </span>
        <h3 className="truncate font-display text-xl font-semibold text-ink sm:text-2xl">{title}</h3>
      </div>

      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.label}
            className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2.5 transition-colors duration-150 hover:border-ink/20 hover:bg-cream/55 sm:px-4 sm:py-3"
          >
            <span className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-ink sm:gap-3 sm:text-sm">
              <span
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-md sm:size-6',
                  can ? 'bg-teal-soft text-teal' : 'bg-coral-soft text-coral',
                )}
              >
                <ItemIcon className="size-3 sm:size-3.5" strokeWidth={2.75} />
              </span>
              <span className="truncate leading-tight">{item.label}</span>
            </span>
            {item.note && (
              <span className="shrink-0 whitespace-nowrap rounded-lg bg-mustard-soft px-2 py-0.5 text-[10px] font-semibold text-mustard-ink sm:text-xs">
                {item.note}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
