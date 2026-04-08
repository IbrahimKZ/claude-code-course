'use client';

import { useRef } from 'react';
import { deleteNote } from '@/app/notes/[id]/actions';

export function DeleteNoteButton({ id }: { id: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const action = deleteNote.bind(null, id);

  return (
    <>
      <button
        type='button'
        onClick={() => dialogRef.current?.showModal()}
        className='inline-flex items-center rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600'
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        className='m-auto rounded-xl border border-neutral-200 bg-white p-6 shadow-lg backdrop:bg-black/40 open:flex open:flex-col open:gap-4'
      >
        <h2 className='text-lg font-semibold text-neutral-900'>Delete note?</h2>
        <p className='text-sm text-neutral-600'>This action cannot be undone.</p>
        <div className='flex justify-end gap-3'>
          <button
            type='button'
            onClick={() => dialogRef.current?.close()}
            className='rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50'
          >
            Cancel
          </button>
          <form action={action}>
            <button
              type='submit'
              className='rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700'
            >
              Delete
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
