import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from './reveal';

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  action?: ReactNode;
};

export function SectionHeading({ eyebrow, title, subtitle, align = 'left', className, action }: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'text-center')}>
        {/* Premium eyebrow */}
        <div className={cn('flex items-center gap-3', align === 'center' && 'justify-center')}>
          <span className="h-px w-8 rounded-full" style={{ background: 'linear-gradient(90deg, #7c3aed, transparent)' }} />
          <span className="eyebrow">{eyebrow}</span>
          <span className="h-px w-8 rounded-full" style={{ background: 'linear-gradient(90deg, transparent, #4f46e5)' }} />
        </div>

        {/* Title */}
        <h2 className="mt-3.5 text-[28px] font-black leading-[1.12] text-ink sm:text-[36px] lg:text-[44px]">
          {title}
        </h2>

        {subtitle ? (
          <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}
