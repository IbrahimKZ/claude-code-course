'use server';

import { randomUUID } from 'crypto';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireSession } from '@/lib/require-session';

export async function createNote(formData: FormData) {
  const session = await requireSession();

  const title = String(formData.get('title') ?? '').trim();
  const contentRaw = String(formData.get('content') ?? '');

  if (!title) throw new Error('Title is required');
  if (!contentRaw) throw new Error('Content is required');
  JSON.parse(contentRaw);

  const id = randomUUID();
  db.prepare('INSERT INTO notes (id, user_id, title, content) VALUES (?, ?, ?, ?)').run(
    id,
    session.user.id,
    title,
    contentRaw,
  );

  redirect(`/notes/${id}`);
}
