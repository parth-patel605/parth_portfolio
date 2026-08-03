'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { deleteFile, listFiles, uploadFile, type StoredFile } from '@/lib/mutations/storage';
import { STORAGE_BUCKETS, type StorageBucket } from '@/types/database.types';
import { Badge, Button, ConfirmDialog, Panel } from '@/components/admin/ui';
import { cn, formatDate } from '@/lib/utils';

function humanSize(bytes: number) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function MediaManager({ configured }: { configured: boolean }) {
  const [bucket, setBucket] = useState<StorageBucket>('project-images');
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StoredFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    if (!configured) return;
    setLoading(true);
    const result = await listFiles(bucket);
    setFiles(result.files);
    setListError(result.error);
    setLoading(false);
  }, [bucket, configured]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleFiles(list: FileList | null) {
    if (!list?.length) return;
    setUploading(true);
    setNote(null);
    const failures: string[] = [];
    for (const file of Array.from(list)) {
      const result = await uploadFile(bucket, file);
      if (!result.ok) failures.push(result.message);
    }
    setUploading(false);
    setNote(
      failures.length
        ? { ok: false, text: failures.join(' · ') }
        : { ok: true, text: `Uploaded ${list.length} file${list.length > 1 ? 's' : ''}.` },
    );
    await refresh();
  }

  async function onDelete() {
    if (!pendingDelete) return;
    setBusy(true);
    const result = await deleteFile(pendingDelete.bucket, pendingDelete.name);
    setBusy(false);
    setPendingDelete(null);
    setNote({ ok: result.ok, text: result.message });
    await refresh();
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setNote({ ok: false, text: 'Clipboard blocked by the browser.' });
    }
  }

  return (
    <>
      <div className="mb-5">
        <h1 className="text-[22px] font-bold text-white">Media</h1>
        <p className="mt-1 text-[13px] text-slate-400">
          Files live in Supabase Storage. The database only stores their URLs.
        </p>
      </div>

      {!configured ? (
        <p className="mb-4 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-[12.5px] text-amber-200">
          Supabase is not configured, so uploads are unavailable. Add your keys to{' '}
          <code className="font-mono">.env.local</code> and restart.
        </p>
      ) : null}

      <Panel>
        <div className="mb-4 flex flex-wrap gap-2">
          {STORAGE_BUCKETS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBucket(b)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-[12px] font-semibold transition',
                bucket === b
                  ? 'bg-violet-600 text-white'
                  : 'border border-white/10 bg-white/5 text-slate-400 hover:text-white',
              )}
            >
              {b}
            </button>
          ))}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            'rounded-xl border-2 border-dashed p-8 text-center transition',
            dragging ? 'border-violet-500 bg-violet-500/10' : 'border-white/15 bg-black/20',
          )}
        >
          {uploading ? (
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-violet-400" />
          ) : (
            <Upload className="mx-auto h-6 w-6 text-slate-500" />
          )}
          <p className="mt-2.5 text-[13px] text-slate-300">
            Drag files here, or{' '}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={!configured}
              className="font-semibold text-violet-400 underline underline-offset-2 disabled:opacity-50"
            >
              browse
            </button>
          </p>
          <p className="mt-1 text-[11.5px] text-slate-500">
            PNG, JPG, WEBP, GIF, SVG or PDF · up to 5 MB each
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {note ? (
          <p
            role="status"
            aria-live="polite"
            className={cn(
              'mt-4 rounded-lg border px-3 py-2.5 text-[12.5px]',
              note.ok
                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/25 bg-rose-500/10 text-rose-300',
            )}
          >
            {note.text}
          </p>
        ) : null}

        {listError ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-[12.5px] text-rose-300"
          >
            Could not list files in <span className="font-mono">{bucket}</span>: {listError}
          </p>
        ) : null}

        <div className="mt-5">
          {loading ? (
            <p className="py-8 text-center text-[13px] text-slate-500">Loading…</p>
          ) : listError ? null : files.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-slate-500">
              Nothing in <span className="font-mono">{bucket}</span> yet.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((f) => {
                const isPdf = f.name.toLowerCase().endsWith('.pdf');
                return (
                  <li
                    key={f.name}
                    className="overflow-hidden rounded-xl border border-white/10 bg-black/20"
                  >
                    <div className="grid h-32 place-items-center bg-black/40">
                      {isPdf ? (
                        <FileText className="h-8 w-8 text-slate-600" />
                      ) : (
                        // Storage hosts vary per project, so a plain <img>
                        // avoids whitelisting every ref in next.config.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={f.publicUrl}
                          alt={f.name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement?.appendChild(
                              Object.assign(document.createElement('div'), {
                                className: 'text-slate-600',
                                textContent: '—',
                              }),
                            );
                          }}
                        />
                      )}
                    </div>
                    <div className="p-3">
                      <p className="truncate text-[12.5px] font-semibold text-slate-200">
                        {f.name}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge>{humanSize(f.size)}</Badge>
                        {f.createdAt ? (
                          <span className="text-[11px] text-slate-500">
                            {formatDate(f.createdAt)}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-3 flex gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          className="flex-1 px-2 py-1.5 text-[11.5px]"
                          onClick={() => copy(f.publicUrl)}
                        >
                          {copied === f.publicUrl ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copied === f.publicUrl ? 'Copied' : 'Copy URL'}
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          className="px-2 py-1.5"
                          onClick={() => setPendingDelete(f)}
                          aria-label={`Delete ${f.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Panel>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this file?"
        body={`"${pendingDelete?.name ?? ''}" will be removed from storage. Anything still referencing its URL will show a broken image.`}
        loading={busy}
        onConfirm={onDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
