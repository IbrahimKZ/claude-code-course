import { describe, it, expect, vi, beforeEach } from 'vitest';
import { redirect } from 'next/navigation';

vi.mock('@/lib/require-session', () => ({
  requireSession: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    prepare: vi.fn(),
  },
}));

import { createNote } from '@/app/notes/new/actions';
import { requireSession } from '@/lib/require-session';
import { db } from '@/lib/db';

const mockSession = { user: { id: 'user-1' } };
const mockRun = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireSession).mockResolvedValue(mockSession as any);
  vi.mocked(db.prepare).mockReturnValue({ run: mockRun, get: vi.fn(), all: vi.fn() } as any);
});

function formData(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
}

describe('createNote', () => {
  it('throws when title is blank', async () => {
    await expect(createNote(formData({ title: '', content: '{}' }))).rejects.toThrow(
      'Title is required',
    );
  });

  it('throws when content is blank', async () => {
    await expect(createNote(formData({ title: 'My note', content: '' }))).rejects.toThrow(
      'Content is required',
    );
  });

  it('throws on invalid JSON content', async () => {
    await expect(createNote(formData({ title: 'My note', content: 'not-json' }))).rejects.toThrow();
  });

  it('inserts note and redirects on success', async () => {
    const fd = formData({ title: 'My note', content: '{"type":"doc"}' });
    await createNote(fd);

    expect(db.prepare).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO notes'));
    expect(mockRun).toHaveBeenCalledWith(
      expect.any(String), // id (uuid)
      'user-1',
      'My note',
      '{"type":"doc"}',
    );
    expect(redirect).toHaveBeenCalledWith(expect.stringMatching(/^\/notes\/.+/));
  });
});
