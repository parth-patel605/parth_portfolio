'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* Admin design system — deliberately distinct from the public portfolio:
   dense, dark, glass panels, violet accent. */

export function Panel({
  title,
  description,
  children,
  actions,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_8px_40px_rgb(0_0_0/0.25)] backdrop-blur-xl sm:p-6',
        className,
      )}
    >
      {title || actions ? (
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h2 className="text-[15px] font-bold text-white">{title}</h2> : null}
            {description ? (
              <p className="mt-1 text-[13px] text-slate-400">{description}</p>
            ) : null}
          </div>
          {actions}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-semibold text-slate-200">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="mt-1 text-[11.5px] text-slate-500">{hint}</p> : null}
      {error ? (
        <p className="mt-1 flex items-center gap-1 text-[11.5px] text-rose-400">
          <AlertCircle className="h-3 w-3 shrink-0" /> {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputClass =
  'w-full rounded-lg border border-white/10 bg-[#0b1020] px-3 py-2.5 text-[13.5px] text-slate-100 placeholder:text-slate-600 transition focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/15';

export function Toggle({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 select-none">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-violet-600' : 'bg-white/15',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
      <span className="text-[13px] text-slate-300">{label}</span>
    </label>
  );
}

export function Button({
  children,
  variant = 'primary',
  loading,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger';
  loading?: boolean;
}) {
  const styles = {
    primary:
      'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-[0_6px_20px_-6px_rgb(124_58_237/0.7)] hover:brightness-110',
    ghost: 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10',
    danger: 'border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20',
  }[variant];

  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-60',
        styles,
        className,
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

export function Badge({
  tone = 'slate',
  children,
}: {
  tone?: 'green' | 'slate' | 'amber' | 'violet';
  children: ReactNode;
}) {
  const tones = {
    green: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    slate: 'bg-white/5 text-slate-400 border-white/10',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    violet: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
  }[tone];
  return (
    <span className={cn('inline-flex rounded-md border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide', tones)}>
      {children}
    </span>
  );
}

/** Inline save/error feedback with an assertive live region. */
export function StatusNote({
  status,
  message,
}: {
  status: 'idle' | 'saving' | 'success' | 'error';
  message: string;
}) {
  if (status === 'idle' || !message) return null;
  const ok = status === 'success';
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[12.5px]',
        ok
          ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
          : 'border-rose-500/25 bg-rose-500/10 text-rose-300',
      )}
    >
      {ok ? (
        <CheckCircle2 className="mt-px h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="mt-px h-4 w-4 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

/** Destructive actions always go through this — never delete on first click. */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
  loading,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Focus the confirm button without threading a ref through <Button>.
    dialogRef.current?.querySelector<HTMLButtonElement>('[data-confirm]')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d1225] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-[15px] font-bold text-white">{title}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel} type="button">
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading} type="button" data-confirm>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="mx-auto my-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0d1225] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h3 className="text-[15px] font-bold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/** Comma-separated text ⇄ string[], used for tags and technologies. */
export function useListField(initial: string[]) {
  const [text, setText] = useState(initial.join(', '));
  const value = text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return { text, setText, value };
}
