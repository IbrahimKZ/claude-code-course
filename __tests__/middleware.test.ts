import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('better-auth/cookies', () => ({
  getSessionCookie: vi.fn(),
}));

import { middleware } from '@/middleware';
import { getSessionCookie } from 'better-auth/cookies';

beforeEach(() => {
  vi.clearAllMocks();
});

function makeRequest(path = '/api/notes') {
  return new NextRequest(`http://localhost${path}`);
}

describe('middleware', () => {
  it('returns 401 when no session cookie', () => {
    vi.mocked(getSessionCookie).mockReturnValue(undefined as any);
    const res = middleware(makeRequest());
    expect(res.status).toBe(401);
  });

  it('returns 401 JSON body when no session cookie', async () => {
    vi.mocked(getSessionCookie).mockReturnValue(undefined as any);
    const res = middleware(makeRequest());
    const body = await res.json();
    expect(body).toEqual({ error: 'Unauthorized' });
  });

  it('passes through when session cookie is present', () => {
    vi.mocked(getSessionCookie).mockReturnValue('session-token' as any);
    const res = middleware(makeRequest());
    expect(res.status).toBe(200);
  });
});
