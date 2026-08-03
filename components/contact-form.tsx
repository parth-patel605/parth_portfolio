'use client';

import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { site } from '@/data/site';
import { submitContactMessage } from '@/lib/mutations/contact';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY: Fields = { name: '', email: '', subject: '', message: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: Fields): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(values.email.trim()))
    errors.email = 'Please enter a valid email address.';
  if (values.subject.trim().length < 3) errors.subject = 'Please add a subject.';
  if (values.message.trim().length < 10)
    errors.message = 'Please write at least 10 characters.';
  return errors;
}

export function ContactForm() {
  const uid = useId();
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>(
    {},
  );
  const [status, setStatus] = useState<Status>('idle');
  const [notice, setNotice] = useState('');
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);

  function setField(key: keyof Fields, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (touched[key]) {
      setErrors(validate({ ...values, [key]: value }));
    }
  }

  function blur(key: keyof Fields) {
    setTouched((prev) => ({ ...prev, [key]: true }));
    setErrors(validate(values));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(found).length > 0) {
      setStatus('error');
      setNotice('Please fix the highlighted fields and try again.');
      return;
    }

    setStatus('submitting');
    setNotice('');
    setMailtoHref(null);

    /** Never strand the visitor with text they'd have to retype. */
    const escapeHatch = () =>
      setMailtoHref(
        `mailto:${site.email}?subject=${encodeURIComponent(
          values.subject,
        )}&body=${encodeURIComponent(
          `${values.message}

— ${values.name} (${values.email})`,
        )}`,
      );

    try {
      // Server Action -> Supabase. Validation, rate limiting and the honeypot
      // are all re-checked server-side; the client checks are UX only.
      const result = await submitContactMessage({
        ...values,
        company: (form.elements.namedItem('company') as HTMLInputElement | null)?.value,
      });

      if (!result.ok) {
        if (result.fieldErrors) setErrors(result.fieldErrors as Errors);
        setStatus('error');
        setNotice(result.message);
        escapeHatch();
        return;
      }

      setStatus('success');
      setNotice(result.message);
      setValues(EMPTY);
      setTouched({});
    } catch (error) {
      setStatus('error');

      // A Server Action id is baked into the page's JS. After a redeploy the
      // server no longer knows the id an already-open tab is holding, and the
      // call 404s — indistinguishable from a dropped connection unless the
      // message is inspected. Reloading fetches the current id, so say that
      // rather than blaming the network.
      const stale = /server action|failed to find/i.test(
        error instanceof Error ? error.message : String(error ?? ''),
      );

      setNotice(
        stale
          ? 'The page was updated in the background. Please refresh and send again — your message is still in the form below.'
          : 'Network error — please check your connection and try again, or email me directly.',
      );
      // Either way the text they typed is preserved and one click from being sent.
      escapeHatch();
    }
  }

  const field = (key: keyof Fields) => ({
    id: `${uid}-${key}`,
    name: key,
    value: values[key],
    onBlur: () => blur(key),
    'aria-invalid': Boolean(errors[key]) || undefined,
    'aria-describedby': errors[key] ? `${uid}-${key}-error` : undefined,
    className: cn('field', errors[key] && 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/10'),
  });

  function errorFor(key: keyof Fields) {
    if (!errors[key]) return null;
    return (
      <p
        id={`${uid}-${key}-error`}
        className="mt-1.5 flex items-center gap-1 text-[11.5px] text-rose-600"
      >
        <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.2} />
        {errors[key]}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card p-5 sm:p-6">
      {/* Honeypot — visually hidden, ignored by humans. */}
      <div aria-hidden className="hidden">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input
          id={`${uid}-company`}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="field-label">
            Name
          </label>
          <input
            {...field('name')}
            type="text"
            autoComplete="name"
            placeholder="Your name"
            onChange={(e) => setField('name', e.target.value)}
          />
          {errorFor('name')}
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className="field-label">
            Email
          </label>
          <input
            {...field('email')}
            type="email"
            autoComplete="email"
            placeholder="Your email"
            onChange={(e) => setField('email', e.target.value)}
          />
          {errorFor('email')}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor={`${uid}-subject`} className="field-label">
          Subject
        </label>
        <input
          {...field('subject')}
          type="text"
          placeholder="What's this about?"
          onChange={(e) => setField('subject', e.target.value)}
        />
        {errorFor('subject')}
      </div>

      <div className="mt-4">
        <label htmlFor={`${uid}-message`} className="field-label">
          Message
        </label>
        <textarea
          {...field('message')}
          rows={5}
          placeholder="Tell me about your project..."
          onChange={(e) => setField('message', e.target.value)}
          className={cn(field('message').className, 'resize-y min-h-[112px]')}
        />
        {errorFor('message')}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={status === 'submitting'}
        className="mt-5 w-full"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            Send Message
            <Send className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </>
        )}
      </Button>

      {/* Live region so screen readers announce the outcome. */}
      <div aria-live="polite" className="empty:hidden">
        <AnimatePresence mode="wait">
          {notice ? (
            <motion.div
              key={notice}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className={cn(
                'mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[12.5px] leading-relaxed',
                status === 'success'
                  ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-700 dark:text-emerald-400'
                  : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-700 dark:text-rose-400',
              )}
            >
              {status === 'success' ? (
                <CheckCircle2 className="mt-px h-4 w-4 shrink-0" strokeWidth={2} />
              ) : (
                <AlertCircle className="mt-px h-4 w-4 shrink-0" strokeWidth={2} />
              )}
              <span>
                {notice}
                {mailtoHref ? (
                  <a
                    href={mailtoHref}
                    className="mt-1.5 block font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700"
                  >
                    Open in email client →
                  </a>
                ) : null}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  );
}
