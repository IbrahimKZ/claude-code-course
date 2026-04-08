# Technical Specification — Note Taking App

## 1. Overview

A web-based note-taking application built with:

- **Next.js** (App Router)
- **Bun** (runtime + SQLite client)
- **TypeScript**
- **TailwindCSS**
- **TipTap** (editor)
- **better-auth** (auth)
- **SQLite** (local file DB)

---

## 2. Core Features

### Authenticated Users
- Register (email/password)
- Login / Logout

### Notes
- Create note
- View note
- Update note
- Delete note

### Sharing
- Generate public read-only URL
- Disable sharing (invalidate URL)

---

## 3. High-Level Architecture

```
[ Next.js App ]
   ├── UI (App Router)
   ├── API Routes (REST)
   ├── Auth (better-auth)
   └── DB Layer (Bun SQLite)
         └── SQLite DB file
```

- Monolith app (frontend + backend together)
- Server-side rendering where useful
- Client-side TipTap editor

---

## 4. Database Design

### 4.1 Auth Tables (managed by better-auth)

better-auth manages its own schema. The following tables must be present and must not be customized unless explicitly configured.

#### `user`

```sql
CREATE TABLE user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  email_verified INTEGER NOT NULL DEFAULT 0,  -- boolean
  image TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

#### `session`

```sql
CREATE TABLE session (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at DATETIME NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

#### `account`

Stores credential-based and OAuth-linked accounts. For email/password auth, `password` holds the hashed password and `provider_id` is `"credential"`.

```sql
CREATE TABLE account (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  access_token_expires_at DATETIME,
  refresh_token_expires_at DATETIME,
  scope TEXT,
  id_token TEXT,
  password TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

#### `verification`

```sql
CREATE TABLE verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

> **Note:** better-auth handles migrations via its CLI (`npx auth@latest migrate`) or programmatically via `getMigrations`. Do not manually manage these tables.

### 4.2 App Tables

#### `notes`

```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT,
  content JSON NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 0,  -- boolean
  public_token TEXT UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

### 4.3 Indexes

```sql
CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_public_token ON notes(public_token);
```

---

## 5. Data Models

### Note Object (API)

```ts
type Note = {
  id: string;
  title: string | null;
  content: any; // TipTap JSON
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};
```

---

## 6. API Design (REST)

Base: `/api`

### 6.1 Auth

Handled entirely by better-auth via its catch-all route handler at `/api/auth/[...all]`.

```
POST /api/auth/sign-up/email
POST /api/auth/sign-in/email
POST /api/auth/sign-out
```

### 6.2 Notes

```
GET    /api/notes           # Returns all notes for authenticated user
POST   /api/notes           # Create note
GET    /api/notes/:id       # Get single note
PUT    /api/notes/:id       # Update note
DELETE /api/notes/:id       # Delete note
```

**POST / PUT body:**

```json
{
  "title": "Optional title",
  "content": { "type": "doc", "content": [] }
}
```

### 6.3 Sharing

```
POST /api/notes/:id/share     # Generates public_token
POST /api/notes/:id/unshare   # Removes token
GET  /api/public/:token        # No auth required — returns read-only note
```

**Share response:**

```json
{ "publicUrl": "/p/abc123xyz" }
```

---

## 7. Public Sharing Design

- `public_token` = secure random string (32 bytes hex)
- URL format: `/p/:token`
- Only accessible if `is_public = true`
- Read-only, no editing
- No indexing protection (MVP choice)

---

## 8. Authentication Flow

Using **better-auth** with the built-in email/password plugin:

- Session-based auth (cookies)
- Password hashing handled internally by better-auth (argon2/bcrypt)
- Middleware protects:
  - `/api/notes/*` — requires valid session
  - `/api/public/*` — no auth required

---

## 9. Editor Integration (TipTap)

Store raw TipTap JSON only.

**Example:**

```json
{
  "type": "doc",
  "content": [
    {
      "type": "heading",
      "attrs": { "level": 1 },
      "content": [{ "type": "text", "text": "Hello" }]
    }
  ]
}
```

**Enabled extensions:**

- StarterKit (base)
- Bold / Italic
- Heading (levels 1–3)
- Code
- CodeBlock
- BulletList
- HorizontalRule

---

## 10. Frontend Structure (Next.js App Router)

```
app/
├── layout.tsx
├── page.tsx                  # redirect/dashboard
├── login/page.tsx
├── register/page.tsx
├── dashboard/page.tsx
├── notes/
│   ├── page.tsx              # list
│   └── [id]/page.tsx         # editor
└── p/
    └── [token]/page.tsx      # public view
```

---

## 11. UI Components

- `NoteEditor` — TipTap wrapper
- `NoteList`
- `NoteItem`
- `ShareButton`
- `DeleteButton`

---

## 12. State Management

- React state + server fetching
- Optional: SWR or React Query

---

## 13. Styling

- TailwindCSS
- Typography plugin (for rendered content)

---

## 14. Security Considerations

**Required:**
- Passwords are never stored in plain text — better-auth handles hashing
- Validate note ownership on all note operations
- Sanitize output (TipTap is structured, but render carefully)

**Public endpoint — only expose:**
- `title`
- `content`

---

## 15. Utility Functions

### Generate Token

```ts
import { randomBytes } from "crypto";

function generateToken(): string {
  return randomBytes(16).toString("hex");
}
```

### Bun + SQLite Setup

```ts
import { Database } from "bun:sqlite";

export const db = new Database("app.db");
```

---

## 16. Development Phases

| Phase | Focus |
|-------|-------|
| Phase 1 (MVP) | Auth, CRUD notes, Editor |
| Phase 2 | Public sharing |
| Phase 3 | UI polish, loading states, error handling |

---

## 17. Future Improvements (Out of Scope)

- Full-text search (SQLite FTS)
- Tags / folders
- Note history
- Collaboration
- Markdown export

---

## 18. Key Design Decisions

| Decision | Choice |
|----------|--------|
| Architecture | Monolith (Next.js) |
| Database | SQLite (simple, local-first) |
| Editor storage | Raw TipTap JSON |
| Sharing | Public token-based |
| Collaboration | No |
| Indexing control | No |
| Rate limiting | No |

---

## 19. Risks & Tradeoffs

### SQLite
- Not ideal for horizontal scaling
- Fine for MVP / single-instance Bun server

### Raw JSON
- Flexible, but harder to query and requires client-side rendering
