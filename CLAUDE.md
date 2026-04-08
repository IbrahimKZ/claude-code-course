# CLAUDE.md

We're building the app described in @SPEC.MD. Read that file for general architectural tasks or to double-check the exact database structure, tech stack or application architecture.

Keep your replies extremely concise and focus on conveying the key information. No unnecessary fluff, no long code snippets.

Whenever working with any third-party library or something similar, you MUST look up the official documentation to ensure that you're working with up-to-date information.
Use the DocsExplorer subagent for efficient documentation lookup.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev      # Start development server
bun run build    # Production build
bun run start    # Run production server
bun run lint     # ESLint
```

No test framework is configured yet.

## Architecture

Full-stack Next.js monolith (App Router) using Bun as the runtime. Frontend and backend coexist in the same project.

**Layers:**

- **UI** — React Server/Client components under `app/`
- **API** — REST routes under `app/api/`
- **Auth** — `better-auth` with email/password; catch-all at `/api/auth/[...all]`
- **DB** — SQLite via `bun:sqlite`; db file path from `DB_PATH` env var (default `data/app.db`)

## Database

Auth tables (`user`, `session`, `account`, `verification`) are managed exclusively by better-auth — do not manually write migrations for them. Run `npx auth@latest migrate` or use `getMigrations()` programmatically.

The only custom table is `notes`:

```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user(id),
  title TEXT,
  content JSON NOT NULL,       -- raw TipTap JSON
  is_public INTEGER NOT NULL DEFAULT 0,
  public_token TEXT UNIQUE,    -- 32-byte hex, set when shared
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## API Surface

| Method         | Path                      | Auth                  |
| -------------- | ------------------------- | --------------------- |
| POST           | `/api/auth/sign-up/email` | —                     |
| POST           | `/api/auth/sign-in/email` | —                     |
| POST           | `/api/auth/sign-out`      | —                     |
| GET/POST       | `/api/notes`              | required              |
| GET/PUT/DELETE | `/api/notes/:id`          | required (owner only) |
| POST           | `/api/notes/:id/share`    | required              |
| POST           | `/api/notes/:id/unshare`  | required              |
| GET            | `/api/public/:token`      | none                  |

Public endpoint returns only `title` and `content`.

## Key Conventions

- **Editor storage**: TipTap JSON only — never HTML or Markdown
- **Sharing token**: `randomBytes(16).toString("hex")` (32 hex chars)
- **Public URL format**: `/p/:token` (served from `app/p/[token]/page.tsx`)
- **Path alias**: `@/*` resolves to the repo root
- **Environment**: `BETTER_AUTH_SECRET` (≥32 chars), `DB_PATH`

## Planned Frontend Structure

```
app/
├── layout.tsx
├── page.tsx                  # redirect to dashboard or login
├── login/page.tsx
├── register/page.tsx
├── dashboard/page.tsx
├── notes/
│   ├── page.tsx              # note list
│   └── [id]/page.tsx         # TipTap editor
└── p/
    └── [token]/page.tsx      # public read-only view
```

## Planned UI Components

`NoteEditor` (TipTap wrapper), `NoteList`, `NoteItem`, `ShareButton`, `DeleteButton`

TipTap extensions: StarterKit, Bold, Italic, Heading (levels 1–3), Code, CodeBlock, BulletList, HorizontalRule.
