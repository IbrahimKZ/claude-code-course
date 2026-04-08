'use server';

import { randomBytes } from 'crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireSession } from '@/lib/require-session';

export async function updateNote(id: string, formData: FormData) {
  const session = await requireSession();

  const note = db.prepare('SELECT user_id FROM notes WHERE id = ?').get(id) as
    | { user_id: string }
    | undefined;

  if (!note || note.user_id !== session.user.id) {
    throw new Error('Not found');
  }

  const title = String(formData.get('title') ?? '').trim();
  const contentRaw = String(formData.get('content') ?? '');

  if (!title) throw new Error('Title is required');
  if (!contentRaw) throw new Error('Content is required');
  JSON.parse(contentRaw); // validate JSON

  db.prepare(
    'UPDATE notes SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
  ).run(title, contentRaw, id);

  redirect(`/notes/${id}`);
}

export async function deleteNote(id: string) {
  const session = await requireSession();

  const note = db.prepare('SELECT user_id FROM notes WHERE id = ?').get(id) as
    | { user_id: string }
    | undefined;

  if (!note || note.user_id !== session.user.id) {
    throw new Error('Not found');
  }

  db.prepare('DELETE FROM notes WHERE id = ?').run(id);

  redirect('/dashboard');
}

export async function shareNote(id: string) {
  const session = await requireSession();

  const note = db.prepare('SELECT user_id, public_token FROM notes WHERE id = ?').get(id) as
    | { user_id: string; public_token: string | null }
    | undefined;

  if (!note || note.user_id !== session.user.id) {
    throw new Error('Not found');
  }

  const token = note.public_token ?? randomBytes(16).toString('hex');

  db.prepare('UPDATE notes SET is_public = 1, public_token = ? WHERE id = ?').run(token, id);

  revalidatePath(`/notes/${id}`);
}

export async function unshareNote(id: string) {
  const session = await requireSession();

  const note = db.prepare('SELECT user_id FROM notes WHERE id = ?').get(id) as
    | { user_id: string }
    | undefined;

  if (!note || note.user_id !== session.user.id) {
    throw new Error('Not found');
  }

  db.prepare('UPDATE notes SET is_public = 0 WHERE id = ?').run(id);

  revalidatePath(`/notes/${id}`);
}
