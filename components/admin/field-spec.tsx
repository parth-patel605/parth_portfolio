'use client';

import type { StorageBucket } from '@/types/database.types';
import { Field, Toggle, inputClass } from './ui';
import { ImageField } from './image-field';
import { GalleryField } from './gallery-field';

export type FieldSpec = {
  name: string;
  label: string;
  type:
    | 'text'
    | 'textarea'
    | 'number'
    | 'url'
    | 'email'
    | 'toggle'
    | 'list'
    | 'date'
    | 'select'
    | 'image'
    | 'gallery';
  hint?: string;
  placeholder?: string;
  options?: string[];
  bucket?: StorageBucket;
  /** Full-width on the two-column grid. */
  wide?: boolean;
  rows?: number;
};

export type FormValues = Record<string, unknown>;

/** Renders one spec-driven control bound to the shared form state. */
export function SpecField({
  spec,
  values,
  errors,
  onChange,
  idPrefix,
}: {
  spec: FieldSpec;
  values: FormValues;
  errors: Record<string, string>;
  onChange: (name: string, value: unknown) => void;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${spec.name}`;
  const raw = values[spec.name];
  const error = errors[spec.name];

  if (spec.type === 'toggle') {
    return (
      <div className={spec.wide ? 'sm:col-span-2' : undefined}>
        <Toggle
          id={id}
          label={spec.label}
          checked={Boolean(raw)}
          onChange={(v) => onChange(spec.name, v)}
        />
        {spec.hint ? <p className="mt-1 text-[11.5px] text-slate-500">{spec.hint}</p> : null}
      </div>
    );
  }

  const wrap = (children: React.ReactNode) => (
    <Field
      label={spec.label}
      htmlFor={id}
      error={error}
      hint={spec.hint}
      className={spec.wide ? 'sm:col-span-2' : undefined}
    >
      {children}
    </Field>
  );

  switch (spec.type) {
    case 'textarea':
      return wrap(
        <textarea
          id={id}
          rows={spec.rows ?? 4}
          value={String(raw ?? '')}
          placeholder={spec.placeholder}
          onChange={(e) => onChange(spec.name, e.target.value)}
          className={`${inputClass} resize-y`}
        />,
      );

    case 'list':
      return wrap(
        <input
          id={id}
          type="text"
          value={Array.isArray(raw) ? raw.join(', ') : String(raw ?? '')}
          placeholder={spec.placeholder ?? 'Comma separated'}
          onChange={(e) =>
            onChange(
              spec.name,
              e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            )
          }
          className={inputClass}
        />,
      );

    case 'select':
      return wrap(
        <select
          id={id}
          value={String(raw ?? '')}
          onChange={(e) => onChange(spec.name, e.target.value)}
          className={inputClass}
        >
          <option value="">—</option>
          {(spec.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>,
      );

    case 'image':
      return wrap(
        <ImageField
          id={id}
          value={String(raw ?? '')}
          onChange={(v) => onChange(spec.name, v)}
          bucket={spec.bucket ?? 'site-assets'}
          accept={spec.bucket === 'resume' ? 'application/pdf' : 'image/*'}
        />,
      );

    case 'gallery':
      return wrap(
        <GalleryField
          id={id}
          value={Array.isArray(raw) ? (raw as string[]) : []}
          onChange={(v) => onChange(spec.name, v)}
          bucket={spec.bucket ?? 'site-assets'}
        />,
      );

    case 'number':
      return wrap(
        <input
          id={id}
          type="number"
          value={String(raw ?? 0)}
          onChange={(e) => onChange(spec.name, e.target.value)}
          className={inputClass}
        />,
      );

    case 'date':
      return wrap(
        <input
          id={id}
          type="date"
          value={String(raw ?? '').slice(0, 10)}
          onChange={(e) => onChange(spec.name, e.target.value)}
          className={inputClass}
        />,
      );

    default:
      return wrap(
        <input
          id={id}
          type={spec.type === 'email' ? 'email' : 'text'}
          value={String(raw ?? '')}
          placeholder={spec.placeholder}
          onChange={(e) => onChange(spec.name, e.target.value)}
          className={inputClass}
        />,
      );
  }
}

/** Blank values matching a spec, for "create new" forms. */
export function emptyValues(specs: FieldSpec[]): FormValues {
  const out: FormValues = {};
  for (const s of specs) {
    if (s.type === 'toggle') out[s.name] = s.name === 'is_visible';
    else if (s.type === 'list' || s.type === 'gallery') out[s.name] = [];
    else if (s.type === 'number') out[s.name] = 0;
    else out[s.name] = '';
  }
  return out;
}
