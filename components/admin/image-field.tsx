'use client';

import { useRef, useState } from 'react';
import { ImageOff, Trash2, Upload } from 'lucide-react';
import { uploadFile } from '@/lib/mutations/storage';
import type { StorageBucket } from '@/types/database.types';
import { Button, inputClass } from './ui';

/**
 * URL text box + upload button + live preview.
 *
 * The stored value is always a URL string, never binary — files live in
 * Supabase Storage and the database only records where they are.
 */
export function ImageField({
  id,
  value,
  onChange,
  bucket,
  accept = 'image/*',
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  bucket: StorageBucket;
  accept?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [broken, setBroken] = useState(false);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError('');
    const result = await uploadFile(bucket, file);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setBroken(false);
    onChange(result.publicUrl);
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => {
            setBroken(false);
            onChange(e.target.value);
          }}
          placeholder="/image.png or https://…"
          className={inputClass}
        />
        <Button
          type="button"
          variant="ghost"
          loading={busy}
          onClick={() => inputRef.current?.click()}
          className="shrink-0"
        >
          {!busy ? <Upload className="h-4 w-4" /> : null}
          Upload
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            void onPick(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      {error ? <p className="mt-1.5 text-[11.5px] text-rose-400">{error}</p> : null}

      {value ? (
        <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-white/10 bg-black/20 p-2.5">
          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-md bg-black/40">
            {broken ? (
              <ImageOff className="h-5 w-5 text-slate-600" />
            ) : (
              // Storage hosts are arbitrary, so a plain <img> avoids having to
              // whitelist every project ref in next.config remotePatterns.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt="Preview"
                className="h-full w-full object-cover"
                onError={() => setBroken(true)}
              />
            )}
          </div>
          <p className="min-w-0 flex-1 truncate text-[11.5px] text-slate-500">{value}</p>
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear image"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
