import { vi } from 'vitest';

const preparedStmt = { run: vi.fn(), get: vi.fn(), all: vi.fn() };

export const Database = vi.fn(() => ({
  exec: vi.fn(),
  prepare: vi.fn(() => preparedStmt),
  fileControl: vi.fn(),
}));

export const constants = { SQLITE_FCNTL_PERSIST_WAL: 21 };
