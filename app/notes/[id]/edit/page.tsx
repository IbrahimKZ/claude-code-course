import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireSession } from '@/lib/require-session';
import { db } from '@/lib/db';
import { EditNoteForm } from './edit-note-form';

type NoteRow = {
  id: string;
  user_id: string;
  title: string | null;
  content: string;
};

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  const { id } = await params;

  const note = db.prepare('SELECT id, user_id, title, content FROM notes WHERE id = ?').get(id) as
    | NoteRow
    | undefined;

  if (!note || note.user_id !== session.user.id) notFound();

  return (
    <section className='space-y-6'>
      <Link href={`/notes/${id}`} className='text-sm text-neutral-500 hover:underline'>
        ← Cancel
      </Link>
      <h1 className='text-2xl font-semibold tracking-tight'>Edit note</h1>
      <EditNoteForm id={id} initialTitle={note.title ?? ''} initialContent={note.content} />
    </section>
  );
}
