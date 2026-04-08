import { Fragment, type ReactNode } from 'react';

type Mark = {
  type: string;
  attrs?: Record<string, unknown>;
};

type TipTapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  marks?: Mark[];
  text?: string;
};

function renderMarks(text: string, marks: Mark[] | undefined): ReactNode {
  if (!marks || marks.length === 0) return text;
  return marks.reduce<ReactNode>((acc, mark) => {
    switch (mark.type) {
      case 'bold':
        return <strong>{acc}</strong>;
      case 'italic':
        return <em>{acc}</em>;
      case 'strike':
        return <s>{acc}</s>;
      case 'code':
        return (
          <code className='rounded bg-neutral-100 px-1 py-0.5 font-mono text-[0.9em] text-neutral-800'>
            {acc}
          </code>
        );
      case 'link': {
        const href = String(mark.attrs?.href ?? '#');
        return (
          <a
            href={href}
            className='text-blue-600 underline underline-offset-2 hover:text-blue-800'
            rel='noopener noreferrer'
            target='_blank'
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderChildren(nodes: TipTapNode[] | undefined): ReactNode {
  if (!nodes) return null;
  return nodes.map((node, i) => <Fragment key={i}>{renderNode(node)}</Fragment>);
}

function renderNode(node: TipTapNode): ReactNode {
  switch (node.type) {
    case 'doc':
      return renderChildren(node.content);

    case 'paragraph':
      return <p className='my-3 leading-7 text-neutral-800'>{renderChildren(node.content)}</p>;

    case 'heading': {
      const level = Number(node.attrs?.level ?? 1);
      const classes: Record<number, string> = {
        1: 'mt-6 mb-3 text-3xl font-bold tracking-tight text-neutral-900',
        2: 'mt-5 mb-2 text-2xl font-semibold tracking-tight text-neutral-900',
        3: 'mt-4 mb-2 text-xl font-semibold text-neutral-900',
      };
      const className = classes[level] ?? classes[3];
      const children = renderChildren(node.content);
      if (level === 1) return <h1 className={className}>{children}</h1>;
      if (level === 2) return <h2 className={className}>{children}</h2>;
      return <h3 className={className}>{children}</h3>;
    }

    case 'bulletList':
      return (
        <ul className='my-3 list-disc space-y-1 pl-6 text-neutral-800'>
          {renderChildren(node.content)}
        </ul>
      );

    case 'orderedList':
      return (
        <ol className='my-3 list-decimal space-y-1 pl-6 text-neutral-800'>
          {renderChildren(node.content)}
        </ol>
      );

    case 'listItem':
      return <li>{renderChildren(node.content)}</li>;

    case 'codeBlock':
      return (
        <pre className='my-4 overflow-x-auto rounded-md bg-neutral-900 p-4 font-mono text-sm text-neutral-100'>
          <code>{renderChildren(node.content)}</code>
        </pre>
      );

    case 'blockquote':
      return (
        <blockquote className='my-4 border-l-4 border-neutral-300 pl-4 italic text-neutral-700'>
          {renderChildren(node.content)}
        </blockquote>
      );

    case 'horizontalRule':
      return <hr className='my-6 border-neutral-200' />;

    case 'hardBreak':
      return <br />;

    case 'text':
      return renderMarks(node.text ?? '', node.marks);

    default:
      return renderChildren(node.content);
  }
}

export function TipTapRenderer({ doc }: { doc: TipTapNode }) {
  if (!doc || doc.type !== 'doc') {
    return <p className='text-sm text-neutral-500'>Empty note.</p>;
  }
  return <div>{renderNode(doc)}</div>;
}
