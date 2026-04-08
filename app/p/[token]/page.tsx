import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { TipTapRenderer } from '@/components/tiptap-renderer';

type NoteRow = {
  title: string | null;
  content: string;
};

export default async function PublicNotePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const note = db
    .prepare('SELECT title, content FROM notes WHERE public_token = ? AND is_public = 1')
    .get(token) as NoteRow | undefined;

  if (!note) notFound();

  let doc;
  try {
    doc = JSON.parse(note.content);
  } catch {
    doc = null;
  }

  return (
    <article className='space-y-6'>
      <header>
        <div className='flex items-center gap-3'>
          <h1 className='text-3xl font-bold tracking-tight text-neutral-900'>
            {note.title || 'Untitled'}
          </h1>
          <span className='rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700'>
            Shared note
          </span>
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
