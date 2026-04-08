'use client';

import { useRef, useState } from 'react';
import { shareNote, unshareNote } from '@/app/notes/[id]/actions';

type Props = {
  noteId: string;
  isPublic: boolean;
  publicToken: string | null;
};

export function ShareButton({ noteId, isPublic, publicToken }: Props) {
  const [copied, setCopied] = useState(false);
  const shareAction = shareNote.bind(null, noteId);
  const unshareAction = unshareNote.bind(null, noteId);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const publicUrl = publicToken ? `${window.location.origin}/p/${publicToken}` : null;

  async function handleCopy() {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!isPublic) {
    return (
      <form action={shareAction}>
        <button
          type='submit'
          className='inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900'
        >
          Share
        </button>
      </form>
    );
  }

  return (
    <>
      <button
        type='button'
        onClick={() => dialogRef.current?.showModal()}
        className='inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
      >
        Shared
      </button>

      <dialog
        ref={dialogRef}
        className='m-auto w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-lg backdrop:bg-black/40 open:flex open:flex-col open:gap-4'
      >
        <h2 className='text-lg font-semibold text-neutral-900'>Public link</h2>
        <p className='text-sm text-neutral-600'>Anyone with this link can view the note.</p>
        <div className='flex gap-2'>
          <input
            readOnly
            value={publicUrl ?? ''}
            className='min-w-0 flex-1 rounded-md border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm text-neutral-700'
          />
          <button
            type='button'
            onClick={handleCopy}
            className='shrink-0 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50'
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <div className='flex justify-between gap-3'>
          <form action={unshareAction}>
            <button
              type='submit'
              className='rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50'
            >
              Stop sharing
            </button>
          </form>
          <button
            type='button'
            onClick={() => dialogRef.current?.close()}
            className='rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50'
          >
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
