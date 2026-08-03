'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  createRecord,
  deleteRecord,
  reorderRecords,
  toggleVisibility,
  updateRecord,
} from '@/lib/mutations/actions';
import {
  Badge,
  Button,
  ConfirmDialog,
  Modal,
  Panel,
  StatusNote,
} from './ui';
import { SpecField, emptyValues, type FieldSpec, type FormValues } from './field-spec';

type Table = 'skills' | 'projects' | 'experience' | 'testimonials' | 'social_links' | 'about_stats' | 'certificates';
type Row = Record<string, unknown> & { id: string; is_visible: boolean; display_order: number };
type Status = 'idle' | 'saving' | 'success' | 'error';

/**
 * Full CRUD for the list-shaped tables. Every action is a real Supabase write
 * via a server action; nothing is kept only in local state.
 */
export function CrudManager({
  table,
  title,
  description,
  specs,
  rows,
  loadError,
  primaryField,
  secondaryField,
}: {
  table: Table;
  title: string;
  description?: string;
  specs: FieldSpec[];
  rows: Row[];
  loadError?: string | null;
  primaryField: string;
  secondaryField?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Row | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  function openCreate() {
    setValues({ ...emptyValues(specs), display_order: rows.length + 1, is_visible: true });
    setErrors({});
    setStatus('idle');
    setMessage('');
    setCreating(true);
  }

  function openEdit(row: Row) {
    const next: FormValues = {};
    for (const s of specs) {
      const v = row[s.name];
      next[s.name] =
        s.type === 'list' || s.type === 'gallery'
          ? (Array.isArray(v) ? v : [])
          : v ?? (s.type === 'toggle' ? false : '');
    }
    setValues(next);
    setErrors({});
    setStatus('idle');
    setMessage('');
    setEditing(row);
  }

  function closeModal() {
    setEditing(null);
    setCreating(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setMessage('');
    setErrors({});

    const result = editing
      ? await updateRecord(table, editing.id, values)
      : await createRecord(table, values);

    if (result.ok) {
      setStatus('success');
      setMessage(result.message);
      setBanner({ ok: true, text: result.message });
      closeModal();
      router.refresh();
    } else {
      setStatus('error');
      setMessage(result.message);
      if (result.fieldErrors) setErrors(result.fieldErrors);
    }
  }

  async function onDelete() {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    const result = await deleteRecord(table, pendingDelete.id);
    setBusyId(null);
    setPendingDelete(null);
    setBanner({ ok: result.ok, text: result.message });
    if (result.ok) router.refresh();
  }

  async function onToggle(row: Row) {
    setBusyId(row.id);
    const result = await toggleVisibility(table, row.id, !row.is_visible);
    setBusyId(null);
    setBanner({ ok: result.ok, text: result.message });
    if (result.ok) router.refresh();
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const reordered = [...rows];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setBusyId(moved.id);
    const result = await reorderRecords(
      table,
      reordered.map((r, i) => ({ id: r.id, display_order: i + 1 })),
    );
    setBusyId(null);
    setBanner({ ok: result.ok, text: result.message });
    if (result.ok) router.refresh();
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white">{title}</h1>
          {description ? <p className="mt-1 text-[13px] text-slate-400">{description}</p> : null}
        </div>
        <Button type="button" onClick={openCreate} disabled={Boolean(loadError)}>
          <Plus className="h-4 w-4" />
          Add new
        </Button>
      </div>

      {loadError ? (
        <p className="mb-4 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-[12.5px] text-amber-200">
          {loadError}
        </p>
      ) : null}

      {banner ? (
        <p
          className={`mb-4 rounded-lg border px-3 py-2.5 text-[12.5px] ${
            banner.ok
              ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/25 bg-rose-500/10 text-rose-300'
          }`}
          role="status"
          aria-live="polite"
        >
          {banner.text}
        </p>
      ) : null}

      <Panel>
        {rows.length === 0 ? (
          <p className="py-10 text-center text-[13px] text-slate-500">
            {loadError ? 'Nothing to show.' : 'No entries yet — add your first one.'}
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {rows.map((row, i) => (
              <li key={row.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="flex shrink-0 flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0 || busyId === row.id}
                    aria-label="Move up"
                    className="rounded p-0.5 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === rows.length - 1 || busyId === row.id}
                    aria-label="Move down"
                    className="rounded p-0.5 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-slate-100">
                    {String(row[primaryField] ?? 'Untitled')}
                  </p>
                  {secondaryField ? (
                    <p className="truncate text-[11.5px] text-slate-500">
                      {String(row[secondaryField] ?? '')}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {'featured' in row && row.featured ? <Badge tone="violet">Featured</Badge> : null}
                  {'is_placeholder' in row && row.is_placeholder ? (
                    <Badge tone="amber">Sample</Badge>
                  ) : null}
                  <Badge tone={row.is_visible ? 'green' : 'slate'}>
                    {row.is_visible ? 'Live' : 'Hidden'}
                  </Badge>

                  <button
                    type="button"
                    onClick={() => onToggle(row)}
                    disabled={busyId === row.id}
                    aria-label={row.is_visible ? 'Hide' : 'Show'}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                  >
                    {row.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    aria-label="Edit"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(row)}
                    aria-label="Delete"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Modal
        open={creating || Boolean(editing)}
        title={editing ? `Edit ${title.replace(/s$/, '')}` : `New ${title.replace(/s$/, '')}`}
        onClose={closeModal}
      >
        <form onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            {specs.map((spec) => (
              <SpecField
                key={spec.name}
                spec={spec}
                values={values}
                errors={errors}
                onChange={(n, v) => {
                  setValues((prev) => ({ ...prev, [n]: v }));
                  setErrors((e) => (e[n] ? { ...e, [n]: '' } : e));
                }}
                idPrefix={`${table}-form`}
              />
            ))}
          </div>

          <StatusNote status={status} message={message} />

          <div className="mt-5 flex justify-end gap-2 border-t border-white/10 pt-5">
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" loading={status === 'saving'}>
              {status !== 'saving' ? <Save className="h-4 w-4" /> : null}
              {editing ? 'Save changes' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this entry?"
        body={`"${String(pendingDelete?.[primaryField] ?? '')}" will be permanently removed. This cannot be undone.`}
        loading={busyId === pendingDelete?.id}
        onConfirm={onDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
