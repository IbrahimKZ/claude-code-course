'use client';

import type { Editor } from '@tiptap/react';

type ToolbarButtonProps = {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
};

function ToolbarButton({ onClick, isActive, disabled, label, children }: ToolbarButtonProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={isActive}
      title={label}
      className='inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:bg-neutral-900 aria-pressed:text-white'
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden className='mx-1 h-5 w-px bg-neutral-200' />;
}

export function EditorToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;

  const chain = () => editor.chain().focus();

  return (
    <div
      role='toolbar'
      aria-label='Formatting'
      className='flex flex-wrap items-center gap-0.5 rounded-t-md border border-b-0 border-neutral-300 bg-neutral-50 p-1'
    >
      <ToolbarButton
        label='Bold'
        isActive={editor.isActive('bold')}
        onClick={() => chain().toggleBold().run()}
      >
        <span className='font-bold'>B</span>
      </ToolbarButton>
      <ToolbarButton
        label='Italic'
        isActive={editor.isActive('italic')}
        onClick={() => chain().toggleItalic().run()}
      >
        <span className='italic'>I</span>
      </ToolbarButton>
      <ToolbarButton
        label='Inline code'
        isActive={editor.isActive('code')}
        onClick={() => chain().toggleCode().run()}
      >
        <span className='font-mono'>{`<>`}</span>
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        label='Heading 1'
        isActive={editor.isActive('heading', { level: 1 })}
        onClick={() => chain().toggleHeading({ level: 1 }).run()}
      >
        H1
      </ToolbarButton>
      <ToolbarButton
        label='Heading 2'
        isActive={editor.isActive('heading', { level: 2 })}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      >
        H2
      </ToolbarButton>
      <ToolbarButton
        label='Heading 3'
        isActive={editor.isActive('heading', { level: 3 })}
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
      >
        H3
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        label='Bullet list'
        isActive={editor.isActive('bulletList')}
        onClick={() => chain().toggleBulletList().run()}
      >
        •
      </ToolbarButton>
      <ToolbarButton
        label='Code block'
        isActive={editor.isActive('codeBlock')}
        onClick={() => chain().toggleCodeBlock().run()}
      >
        <span className='font-mono text-xs'>{`{ }`}</span>
      </ToolbarButton>
      <ToolbarButton label='Horizontal rule' onClick={() => chain().setHorizontalRule().run()}>
        —
      </ToolbarButton>
    </div>
  );
}
