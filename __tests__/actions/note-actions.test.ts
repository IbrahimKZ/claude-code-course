import { describe, it, expect, vi, beforeEach } from 'vitest';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

vi.mock('@/lib/require-session', () => ({
  requireSession: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    prepare: vi.fn(),
  },
}));

import { updateNote, deleteNote, shareNote, unshareNote } from '@/app/notes/[id]/actions';
import { requireSession } from '@/lib/require-session';
import { db } from '@/lib/db';

const mockSession = { user: { id: 'user-1' } };

function makeStmt(overrides: Record<string, unknown> = {}) {
  return { run: vi.fn(), get: vi.fn(), all: vi.fn(), ...overrides };
}

function formData(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireSession).mockResolvedValue(mockSession as any);
});

// ---------------------------------------------------------------------------
// updateNote
// ---------------------------------------------------------------------------
describe('updateNote', () => {
  it('throws when note not found or owned by another user', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue(undefined) }) as any,
    );
    await expect(updateNote('note-1', formData({ title: 'T', content: '{}' }))).rejects.toThrow(
      'Not found',
    );
  });

  it('throws when note belongs to different user', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue({ user_id: 'other-user' }) }) as any,
    );
    await expect(updateNote('note-1', formData({ title: 'T', content: '{}' }))).rejects.toThrow(
      'Not found',
    );
  });

  it('throws when title is blank', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue({ user_id: 'user-1' }) }) as any,
    );
    await expect(updateNote('note-1', formData({ title: '', content: '{}' }))).rejects.toThrow(
      'Title is required',
    );
  });

  it('throws on invalid JSON content', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue({ user_id: 'user-1' }) }) as any,
    );
    await expect(
      updateNote('note-1', formData({ title: 'T', content: 'bad-json' })),
    ).rejects.toThrow();
  });

  it('runs UPDATE and redirects on success', async () => {
    const mockRun = vi.fn();
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue({ user_id: 'user-1' }), run: mockRun }) as any,
    );
    await updateNote('note-1', formData({ title: 'Updated', content: '{"type":"doc"}' }));

    expect(mockRun).toHaveBeenCalledWith('Updated', '{"type":"doc"}', 'note-1');
    expect(redirect).toHaveBeenCalledWith('/notes/note-1');
  });
});

// ---------------------------------------------------------------------------
// deleteNote
// ---------------------------------------------------------------------------
describe('deleteNote', () => {
  it('throws when note not found', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue(undefined) }) as any,
    );
    await expect(deleteNote('note-1')).rejects.toThrow('Not found');
  });

  it('throws when note belongs to different user', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue({ user_id: 'other-user' }) }) as any,
    );
    await expect(deleteNote('note-1')).rejects.toThrow('Not found');
  });

  it('deletes note and redirects to dashboard', async () => {
    const mockRun = vi.fn();
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue({ user_id: 'user-1' }), run: mockRun }) as any,
    );
    await deleteNote('note-1');

    expect(mockRun).toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith('/dashboard');
  });
});

// ---------------------------------------------------------------------------
// shareNote
// ---------------------------------------------------------------------------
describe('shareNote', () => {
  it('throws when note not found', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue(undefined) }) as any,
    );
    await expect(shareNote('note-1')).rejects.toThrow('Not found');
  });

  it('generates a new token when public_token is null', async () => {
    const mockRun = vi.fn();
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({
        get: vi.fn().mockReturnValue({ user_id: 'user-1', public_token: null }),
        run: mockRun,
      }) as any,
    );
    await shareNote('note-1');

    expect(mockRun).toHaveBeenCalledWith(
      expect.stringMatching(/^[0-9a-f]{32}$/), // 32-hex token
      'note-1',
    );
  });

  it('reuses existing token when already set', async () => {
    const mockRun = vi.fn();
    const existingToken = 'abc123'.padEnd(32, '0');
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({
        get: vi.fn().mockReturnValue({ user_id: 'user-1', public_token: existingToken }),
        run: mockRun,
      }) as any,
    );
    await shareNote('note-1');

    expect(mockRun).toHaveBeenCalledWith(existingToken, 'note-1');
  });

  it('calls revalidatePath after sharing', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({
        get: vi.fn().mockReturnValue({ user_id: 'user-1', public_token: null }),
        run: vi.fn(),
      }) as any,
    );
    await shareNote('note-1');
    expect(revalidatePath).toHaveBeenCalledWith('/notes/note-1');
  });
});

// ---------------------------------------------------------------------------
// unshareNote
// ---------------------------------------------------------------------------
describe('unshareNote', () => {
  it('throws when note not found', async () => {
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({ get: vi.fn().mockReturnValue(undefined) }) as any,
    );
    await expect(unshareNote('note-1')).rejects.toThrow('Not found');
  });

  it('sets is_public = 0', async () => {
    const mockRun = vi.fn();
    vi.mocked(db.prepare).mockReturnValue(
      makeStmt({
        get: vi.fn().mockReturnValue({ user_id: 'user-1' }),
        run: mockRun,
      }) as any,
    );
    await unshareNote('note-1');

    expect(mockRun).toHaveBeenCalledWith('note-1');
    expect(revalidatePath).toHaveBeenCalledWith('/notes/note-1');
  });
});
