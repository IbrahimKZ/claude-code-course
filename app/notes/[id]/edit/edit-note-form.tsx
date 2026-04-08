'use client';

import { useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { EditorToolbar } from '@/components/editor-toolbar';
import { updateNote } from '../actions';

export function EditNoteForm({
  id,
  initialTitle,
  initialContent,
}: {
  id: string;
  initialTitle: string;
  initialContent: string;
}) {
  const [content, setContent] = useState(initialContent);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
    ],
    content: JSON.parse(initialContent),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          'prose prose-neutral max-w-none min-h-48 rounded-b-md border border-neutral-300 bg-white p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900',
        'aria-label': 'Note content',
      },
    },
    onUpdate: ({ editor }) => {
      setContent(JSON.stringify(editor.getJSON()));
    },
  });

  const action = updateNote.bind(null, id);

  return (
    <form action={action} className='space-y-5'>
      <div className='space-y-2'>
        <label htmlFor='title' className='block text-sm font-medium text-neutral-800'>
          Title
        </label>
        <input
          id='title'
          name='title'
          type='text'
          required
          autoComplete='off'
          defaultValue={initialTitle}
          className='block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900'
        />
      </div>

      <div className='space-y-2'>
        <span className='block text-sm font-medium text-neutral-800'>Content</span>
        <div>
          <EditorToolbar editor={editor} />
          <EditorContent editor={editor} />
        </div>
        <input type='hidden' name='content' value={content} />
      </div>

      <button
        type='submit'
        disabled={!editor}
        className='inline-flex items-center rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:opacity-50'
      >
        Save changes
      </button>
    </form>
  );
}
