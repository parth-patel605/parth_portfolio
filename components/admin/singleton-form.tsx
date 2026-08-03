'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { saveSingleton } from '@/lib/mutations/actions';
import { Button, Panel, StatusNote } from './ui';
import { SpecField, type FieldSpec, type FormValues } from './field-spec';

type Status = 'idle' | 'saving' | 'success' | 'error';

/** Editor for the one-row tables: profile, hero, about, site settings. */
export function SingletonForm({
  table,
  title,
  description,
  specs,
  initial,
  loadError,
}: {
  table: 'hero' | 'about' | 'site_settings' | 'education';
  title: string;
  description?: string;
  specs: FieldSpec[];
  initial: FormValues;
  loadError?: string | null;
}) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  function setField(name: string, value: unknown) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: '' } : e));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setMessage('');
    setErrors({});

    const result = await saveSingleton(table, values);

    if (result.ok) {
      setStatus('success');
      setMessage(result.message);
      // Pull the server's canonical values back in.
      router.refresh();
    } else {
      setStatus('error');
      setMessage(result.message);
      if (result.fieldErrors) setErrors(result.fieldErrors);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="mb-5">
        <h1 className="text-[22px] font-bold text-white">{title}</h1>
        {description ? (
          <p className="mt-1 text-[13px] text-slate-400">{description}</p>
        ) : null}
      </div>
      <Panel>
        {loadError ? (
          <p className="mb-4 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-[12.5px] text-amber-200">
            {loadError}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          {specs.map((spec) => (
            <SpecField
              key={spec.name}
              spec={spec}
              values={values}
              errors={errors}
              onChange={setField}
              idPrefix={table}
            />
          ))}
        </div>

        <StatusNote status={status} message={message} />

        <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-5">
          <Button type="submit" loading={status === 'saving'} disabled={!dirty}>
            {status !== 'saving' ? <Save className="h-4 w-4" /> : null}
            Save changes
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!dirty || status === 'saving'}
            onClick={() => {
              setValues(initial);
              setErrors({});
              setStatus('idle');
              setMessage('');
            }}
          >
            Cancel
          </Button>
          {dirty ? (
            <span className="ml-auto text-[11.5px] text-amber-400">Unsaved changes</span>
          ) : null}
        </div>
      </Panel>
    </form>
  );
}
