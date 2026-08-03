'use client';

import { useRef, useState } from 'react';
import { ImageOff, Trash2, Upload } from 'lucide-react';
import { uploadFile } from '@/lib/mutations/storage';
import type { StorageBucket } from '@/types/database.types';
import { Button } from './ui';

/**
 * Multiple-image upload for /projects/[slug]'s screenshot gallery.
 *
 * Same URL-in-Storage model as ImageField, just managing an array: each
 * upload appends a public URL, each thumbnail's trash icon drops it from the
 * array. Removing one here does not delete the underlying file — same as
 * clearing a single ImageField — so it stays cleanable from Media if needed.
 */
export function GalleryField({
  id,
  value,
  onChange,
  bucket,
}: {
  id: string;
  value: string[];
  onChange: (v: string[]) => void;
  bucket: StorageBucket;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onPick(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError('');
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const result = await uploadFile(bucket, file);
      if (!result.ok) {
        setError(result.message);
        continue;
      }
      uploaded.push(result.publicUrl);
    }
    setBusy(false);
    if (uploaded.length) onChange([...value, ...uploaded]);
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          loading={busy}
          onClick={() => inputRef.current?.click()}
        >
          {!busy ? <Upload className="h-4 w-4" /> : null}
          Add images
        </Button>
        <span className="text-[11.5px] text-slate-500">
          {value.length} {value.length === 1 ? 'image' : 'images'}
        </span>
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void onPick(e.target.files);
          e.target.value = '';
        }}
      />

      {error ? <p className="mt-1.5 text-[11.5px] text-rose-400">{error}</p> : null}

      {value.length > 0 ? (
        <div className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {value.map((url, i) => (
            <GalleryThumb key={`${i}-${url}`} url={url} onRemove={() => removeAt(i)} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function GalleryThumb({ url, onRemove }: { url: string; onRemove: () => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="group relative aspect-video overflow-hidden rounded-lg border border-white/10 bg-black/20">
      {broken ? (
        <div className="grid h-full w-full place-items-center">
          <ImageOff className="h-5 w-5 text-slate-600" />
        </div>
      ) : (
        // Storage hosts are arbitrary, so a plain <img> avoids having to
        // whitelist every project ref in next.config remotePatterns.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove image"
        className="absolute right-1 top-1 rounded-md bg-black/70 p-1 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/80"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
