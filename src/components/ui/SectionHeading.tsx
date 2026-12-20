import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface Props {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'left' }: Props) {
  return (
    <Reveal className={align === 'center' ? 'mb-10 text-center' : 'mb-10'}>
      <p className={`eyebrow mb-2 ${align === 'center' ? 'justify-center' : ''}`}>
        <span aria-hidden className="inline-block h-[2px] w-4 rounded-full bg-coral/70" />
        <span>{eyebrow}</span>
      </p>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-[42px] sm:leading-[1.08]">
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft ${align === 'center' ? 'mx-auto' : ''}`}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
