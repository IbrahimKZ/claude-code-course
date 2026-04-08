import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireSession } from '@/lib/require-session';
import { db } from '@/lib/db';
import { TipTapRenderer } from '@/components/tiptap-renderer';
import { DeleteNoteButton } from '@/components/delete-note-button';
import { ShareButton } from '@/components/share-button';

type NoteRow = {
  id: string;
  user_id: string;
  title: string | null;
  content: string;
  updated_at: string;
  is_public: number;
  public_token: string | null;
};

export default async function NoteViewPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  const { id } = await params;

  const note = db
    .prepare(
      'SELECT id, user_id, title, content, updated_at, is_public, public_token FROM notes WHERE id = ?',
    )
    .get(id) as NoteRow | undefined;

  if (!note || note.user_id !== session.user.id) notFound();

  let doc;
  try {
    doc = JSON.parse(note.content);
  } catch {
    doc = null;
  }

  return (
    <article className='space-y-6'>
      <Link href='/dashboard' className='text-sm text-neutral-500 hover:underline'>
        ← Back
      </Link>
      <header className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-neutral-900'>
            {note.title || 'Untitled'}
          </h1>
          <p className='mt-1 text-xs text-neutral-500'>
            Updated {new Date(note.updated_at + 'Z').toLocaleString()}
          </p>
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          <Link
            href={`/notes/${note.id}/edit`}
            className='inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900'
          >
            Edit
          </Link>
          <ShareButton
            noteId={note.id}
            isPublic={note.is_public === 1}
            publicToken={note.public_token}
          />
          <DeleteNoteButton id={note.id} />
        </div>
      </header>
      <div className='rounded-md border border-neutral-200 bg-white p-6'>
        {doc ? (
          <TipTapRenderer doc={doc} />
        ) : (
          <p className='text-sm text-red-600'>Failed to load note content.</p>
        )}
      </div>
    </article>
  );
}
