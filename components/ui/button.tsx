import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'outline' | 'ghost' | 'dark';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary:
    'text-white shadow-brand hover:shadow-brand-lg',
  outline:
    'border border-white/10 bg-transparent text-ink shadow-none hover:border-violet-500/40 hover:bg-violet-500/8 hover:text-violet-300',
  ghost: 'text-muted hover:bg-white/5 hover:text-ink',
  dark:  'bg-ink text-white hover:bg-ink-soft',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-10 gap-2 rounded-xl px-4 text-[13.5px]',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm sm:h-12 sm:px-6 sm:text-[15px]',
};

const shared =
  'group/btn relative inline-flex select-none items-center justify-center font-bold transition-all duration-250 will-change-transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 overflow-hidden';

const primaryStyle = {
  background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #3b82f6 100%)',
  boxShadow: '0 8px 28px -6px rgb(124 58 237 / 0.55)',
};

type BaseProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export type ButtonProps = BaseProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ variant = 'primary', size = 'md', className, children, type = 'button', style, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(shared, variants[variant], sizes[size], className)}
        style={variant === 'primary' ? { ...primaryStyle, ...style } : style}
        {...rest}
      >
        {/* Shimmer sweep for primary */}
        {variant === 'primary' && (
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent group-hover/btn:animate-slide-shimmer pointer-events-none" />
        )}
        {children}
      </button>
    );
  },
);

export type ButtonLinkProps = BaseProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'>;

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  function ButtonLink({ variant = 'primary', size = 'md', className, children, style, ...rest }, ref) {
    return (
      <a
        ref={ref}
        className={cn(shared, variants[variant], sizes[size], className)}
        style={variant === 'primary' ? { ...primaryStyle, ...style } : style}
        {...rest}
      >
        {variant === 'primary' && (
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent group-hover/btn:animate-slide-shimmer pointer-events-none" />
        )}
        {children}
      </a>
    );
  },
);
