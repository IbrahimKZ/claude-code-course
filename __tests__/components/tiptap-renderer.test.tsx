// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TipTapRenderer } from '@/components/tiptap-renderer';

function doc(...content: object[]) {
  return { type: 'doc', content };
}

function p(...content: object[]) {
  return { type: 'paragraph', content };
}

function text(value: string, ...marks: object[]) {
  return { type: 'text', text: value, marks: marks.length ? marks : undefined };
}

describe('TipTapRenderer', () => {
  it('renders "Empty note." for null doc', () => {
    render(<TipTapRenderer doc={null as any} />);
    expect(screen.getByText('Empty note.')).toBeTruthy();
  });

  it('renders "Empty note." when type is not doc', () => {
    render(<TipTapRenderer doc={{ type: 'paragraph' } as any} />);
    expect(screen.getByText('Empty note.')).toBeTruthy();
  });

  it('renders paragraph text', () => {
    render(<TipTapRenderer doc={doc(p(text('Hello world')))} />);
    expect(screen.getByText('Hello world')).toBeTruthy();
  });

  it('renders bold mark as <strong>', () => {
    const { container } = render(<TipTapRenderer doc={doc(p(text('Bold', { type: 'bold' })))} />);
    expect(container.querySelector('strong')).toBeTruthy();
    expect(container.querySelector('strong')?.textContent).toBe('Bold');
  });

  it('renders italic mark as <em>', () => {
    const { container } = render(
      <TipTapRenderer doc={doc(p(text('Italic', { type: 'italic' })))} />,
    );
    expect(container.querySelector('em')?.textContent).toBe('Italic');
  });

  it('renders strike mark as <s>', () => {
    const { container } = render(
      <TipTapRenderer doc={doc(p(text('Strike', { type: 'strike' })))} />,
    );
    expect(container.querySelector('s')?.textContent).toBe('Strike');
  });

  it('renders inline code mark as <code>', () => {
    const { container } = render(<TipTapRenderer doc={doc(p(text('code', { type: 'code' })))} />);
    expect(container.querySelector('code')?.textContent).toBe('code');
  });

  it('renders link mark as <a> with href', () => {
    const { container } = render(
      <TipTapRenderer
        doc={doc(p(text('click', { type: 'link', attrs: { href: 'https://example.com' } })))}
      />,
    );
    const anchor = container.querySelector('a');
    expect(anchor?.textContent).toBe('click');
    expect(anchor?.getAttribute('href')).toBe('https://example.com');
  });

  it('renders h1 for heading level 1', () => {
    const { container } = render(
      <TipTapRenderer
        doc={doc({ type: 'heading', attrs: { level: 1 }, content: [text('Title')] })}
      />,
    );
    expect(container.querySelector('h1')?.textContent).toBe('Title');
  });

  it('renders h2 for heading level 2', () => {
    const { container } = render(
      <TipTapRenderer
        doc={doc({ type: 'heading', attrs: { level: 2 }, content: [text('Sub')] })}
      />,
    );
    expect(container.querySelector('h2')?.textContent).toBe('Sub');
  });

  it('renders h3 for heading level 3', () => {
    const { container } = render(
      <TipTapRenderer
        doc={doc({ type: 'heading', attrs: { level: 3 }, content: [text('Minor')] })}
      />,
    );
    expect(container.querySelector('h3')?.textContent).toBe('Minor');
  });

  it('renders bulletList as <ul>', () => {
    const { container } = render(
      <TipTapRenderer
        doc={doc({
          type: 'bulletList',
          content: [{ type: 'listItem', content: [p(text('Item'))] }],
        })}
      />,
    );
    expect(container.querySelector('ul li')?.textContent).toBe('Item');
  });

  it('renders orderedList as <ol>', () => {
    const { container } = render(
      <TipTapRenderer
        doc={doc({
          type: 'orderedList',
          content: [{ type: 'listItem', content: [p(text('First'))] }],
        })}
      />,
    );
    expect(container.querySelector('ol li')?.textContent).toBe('First');
  });

  it('renders codeBlock as <pre><code>', () => {
    const { container } = render(
      <TipTapRenderer doc={doc({ type: 'codeBlock', content: [text('const x = 1')] })} />,
    );
    expect(container.querySelector('pre code')?.textContent).toBe('const x = 1');
  });

  it('renders horizontalRule as <hr>', () => {
    const { container } = render(<TipTapRenderer doc={doc({ type: 'horizontalRule' })} />);
    expect(container.querySelector('hr')).toBeTruthy();
  });
});
