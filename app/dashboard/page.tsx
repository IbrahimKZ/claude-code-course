import Link from 'next/link';
import { requireSession } from '@/lib/require-session';
import { db } from '@/lib/db';

type NoteRow = {
  id: string;
  title: string | null;
  updated_at: string;
};

export default async function DashboardPage() {
  const session = await requireSession();

  const notes = db
    .prepare('SELECT id, title, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC')
    .all(session.user.id) as NoteRow[];

  return (
    <section className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold tracking-tight'>Dashboard</h1>
        <Link
          href='/notes/new'
          className='inline-flex items-center rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900'
        >
          New Note
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className='text-sm text-neutral-500'>No notes yet. Create your first one.</p>
      ) : (
        <ul className='divide-y divide-neutral-200 rounded-md border border-neutral-200 bg-white'>
          {notes.map((note) => (
            <li key={note.id}>
              <Link
                href={`/notes/${note.id}`}
                className='flex items-center justify-between px-4 py-3 text-sm hover:bg-neutral-50'
              >
                <span className='font-medium text-neutral-900'>{note.title || 'Untitled'}</span>
                <time className='text-xs text-neutral-500'>
                  {new Date(note.updated_at + 'Z').toLocaleDateString()}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
