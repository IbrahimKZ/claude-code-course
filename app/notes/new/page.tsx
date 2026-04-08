import { requireSession } from '@/lib/require-session';
import { NewNoteForm } from './new-note-form';

export default async function NewNotePage() {
  await requireSession();

  return (
    <section className='space-y-6'>
      <h1 className='text-2xl font-semibold tracking-tight'>New note</h1>
      <NewNoteForm />
    </section>
  );
}
