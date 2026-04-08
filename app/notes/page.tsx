import { requireSession } from '@/lib/require-session';

export default async function NotesPage() {
  await requireSession();
  return <p>Notes list page</p>;
}
