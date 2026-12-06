# Apearix Draw (`draw.apearix.com`) — Principal Architecture & Execution Plan

> **Scope:** Production blueprint for **Apearix Draw** across **Backend (`E:\DKProjects\Draw-NestJS`)** and **Frontend (`E:\DKProjects\Draw-NextJS`)**.  
> **Non-Negotiable Targets:** Sub-50ms DB queries, zero-lag client color swapping (`< 16ms`), strict SVG XSS immunity, Next.js 16 Server-First rendering, strict TypeScript (zero `any`), and 60–120fps purposeful motion (`prefers-reduced-motion` compliant).

---

## 1. Existing Codebase Audit & Critical Fixes Required

Both repositories were cloned from the Apearix corporate agency template. We follow a **Reuse-First, Prune-at-End** policy:
- Reuse existing UI tokens (`globals.css`), components (`Apearix.tsx`, layout shells, `serverApi`, `clientApi`, `proxy.ts`, `session.ts`), and backend utilities (`BaseEntity`, slugifier, Swagger, TypeORM config).
- **Do not delete existing frontend files prematurely** — keep existing theme/section components intact so reusable pieces can be leveraged, and remove unused files only at the very end (Phase 6) after the entire product is complete.
- On the backend, move unused agency template folders into `_legacy_template/` (non-destructive) so `src/` compiles with zero errors during active phases, then delete `_legacy_template/` in Phase 6.

Implementing Draw directly without fixing these existing traps will cause runtime, auth, security, and database bugs:

| Area | Current Issue Found in Repo | Mandatory Fix in Plan |
| :--- | :--- | :--- |
| **DB Sync (`Draw-NestJS`)** | `.env` sets `DB_SYNCHRONIZE=false` for Neon `draw_db`, but `src/app.module.ts` hardcodes `synchronize: true`. Also `draw_db` may still contain old template tables (`blogs`, `careers`, `roles`, etc.). | Read `config.get('DB_SYNCHRONIZE') === 'true'`, inspect/clean old template tables in `draw_db`, and use explicit TypeORM migrations (`src/database/data-source.ts`). |
| **CORS (`Draw-NestJS/src/main.ts`)** | `origin: '*'` combined with `credentials: true` — rejected by browsers when sending cookies/credentials. | Replace with explicit origin allowlist (`http://localhost:3000`, `https://draw.apearix.com`) parsed from `FRONTEND_URL`. |
| **Env URL (`Draw-NestJS/.env`)** | `FRONTEND_URL=localhost:3000` is missing protocol (`http://`), which breaks OAuth redirects. | Normalize `FRONTEND_URL` in config helper (prepend `http://` if protocol omitted) and validate required OAuth env vars at boot. |
| **TS `nodenext` + ESM (`Draw-NestJS`)** | `tsconfig.json` uses `"module": "nodenext"`. `svgo` v4+ / `jsdom` / `isomorphic-dompurify` can trigger ESM/CJS interop errors if mismatched. | Pin compatible versions (`svgo@^3.3`, `isomorphic-dompurify` + `jsdom`) and verify `nest build` + Jest unit tests in Phase 2 before building features. |
| **Proxy & Auth (`Draw-NextJS`)** | `src/proxy.ts` & `src/lib/auth/routes.ts` only allow `admin` and redirect `user` back to `/login`; `refreshSession` hits `/api/v1/admin/auth/refresh`; `serverApi.ts` defaults to `cache: "no-store"`. | Update `proxy.ts` + `routes.ts` for `user`, `moderator`, `admin`; protect `/submit`, `/saved`, and `/admin/*`; unify refresh endpoint to `/api/auth/refresh` with refresh-token rotation; enable ISR (`revalidate: 60` + tags) on public catalog reads. |
| **API Path Prefix Mismatch** | `src/lib/auth/session.ts` strips trailing `/api` from `NEST_PUBLIC_API_URL`, so `clientApi('/illustrations')` would hit `/illustrations` (404) instead of `/api/illustrations`. | Standardize **every** NestJS route under `/api/...` and every Next.js `serverApi`/`clientApi` call to pass `/api/...`. |
| **LCP Blocker (`layout.tsx`)** | `src/app/layout.tsx` mounts `<ApearixPreloader />` globally and contains corporate agency SEO (`www.apearix.com`). | Remove `<ApearixPreloader />` for instant FCP/LCP (`< 1.0s`); replace metadata/JSON-LD with `draw.apearix.com` (`WebSite` + `ImageObject`). |
| **Strict TypeScript** | Existing `clientApi.ts`, `session.ts`, and `proxy/[...path]/route.ts` contain `any` types. | Enforce zero `any` in all new/refactored Draw modules, DTOs, and UI components. |

---

## 2. System, Data & State Flow Visualizations

### 2.1 End-to-End Request & Caching Architecture

```mermaid
flowchart LR
    U["User Browser (React 19 + Zustand)"] -->|SSR / ISR HTML| NX_RSC["Next.js 16 App Router (Server Components)"]
    U -->|Client Mutations / Auth| NX_PROXY["Next.js BFF (/api/proxy & /api/auth)"]
    NX_PROXY -->|Reads HttpOnly Access/Refresh Cookie| COOKIE["HttpOnly Cookies"]
    NX_RSC -->|Public GET (revalidate: 60s, tag: illustrations)| API["NestJS 12 REST API (/api/*)"]
    NX_PROXY -->|Bearer JWT + Forwarded IP| API
    API -->|Rate Limit Guard| THROTTLE["@nestjs/throttler + Metric Cooldown"]
    API -->|Sanitize + Inline Styles + SVGO| SVG_PIPE["SvgProcessorService"]
    API -->|TypeORM Parameterized Queries| NEON["Neon PostgreSQL (draw_db via Pooler)"]
```

### 2.2 OAuth2 Handshake & HttpOnly Session Lifecycle (Zero Token-in-URL Leak)

> **Security Rule:** Never pass JWT `access_token` directly in `?token=` query string (leaks into browser history, logs, and `Referer`). Use a short-lived (60s), single-use opaque `oauth_code` exchanged server-to-server by Next.js.

```mermaid
sequenceDiagram
    actor User
    participant NextUI as Next.js (/login)
    participant NestAuth as NestJS (/api/auth/github)
    participant GitHub as GitHub / Google OAuth
    participant NextBFF as Next.js (/api/auth/oauth/exchange)

    User->>NextUI: Click "Continue with GitHub"
    NextUI->>NestAuth: Redirect with CSRF state + returnTo
    NestAuth->>GitHub: OAuth2 Authorization Request
    GitHub-->>NestAuth: Callback with authorization code
    NestAuth->>NestAuth: Upsert user in PostgreSQL, generate 60s one-time oauth_code
    NestAuth-->>NextUI: Redirect to /auth/callback?code=<oauth_code>
    NextUI->>NextBFF: POST /api/auth/oauth/exchange { code }
    NextBFF->>NestAuth: POST /api/auth/exchange { code } (server-to-server)
    NestAuth-->>NextBFF: { access_token (15m), refresh_token (7d), user }
    NextBFF->>NextBFF: Set HttpOnly Secure SameSite=Lax cookies
    NextBFF-->>User: Redirect to /submit or /
```

### 2.3 Illustration Upload & Moderation State Machine

```mermaid
stateDiagram-v2
    [*] --> ClientStudio: User drops .svg or pastes markup (/submit)
    ClientStudio --> ServerValidation: POST /api/illustrations (JWT)
    ServerValidation --> RejectedInput: >300KB, DOCTYPE/XXE, invalid SVG, or no viewBox
    ServerValidation --> Pending: SvgProcessorService passes -> saved (status = pending)
    Pending --> Approved: Admin/Moderator approves (PATCH /admin/.../status)
    Pending --> Rejected: Admin/Moderator rejects with rejection_reason
    Approved --> PublicGallery: Revalidates 'illustrations' cache tag -> Live on feed & sitemap
    Rejected --> ClientStudio: Creator views reason on /u/username & resubmits fixed SVG
```

---

## 3. PostgreSQL Database Architecture (`draw_db` on Neon)

### 3.1 Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ illustrations : authors
    users ||--o{ illustrations : moderates
    users ||--o{ likes : bookmarks
    categories ||--o{ illustrations : categorizes
    illustrations ||--o{ illustration_tags : has
    tags ||--o{ illustration_tags : tagged_in
    illustrations ||--o{ likes : bookmarked_by

    users {
        uuid id PK
        varchar name
        varchar username UK
        varchar email UK
        text avatar_url
        varchar github_url
        varchar portfolio_url
        varchar bio
        enum provider
        varchar provider_id
        varchar password_hash
        enum role
        timestamptz created_at
        timestamptz updated_at
    }

    categories {
        serial id PK
        varchar name
        varchar slug UK
        varchar icon_name
        int sort_order
        boolean is_active
    }

    illustrations {
        uuid id PK
        varchar title
        varchar slug UK
        text description
        text sanitized_svg
        varchar dynamic_color_hex
        varchar view_box
        enum style
        enum status
        text rejection_reason
        int copies_count
        int downloads_count
        int likes_count
        int category_id FK
        uuid author_id FK
        uuid moderated_by FK
        timestamptz moderated_at
        timestamptz created_at
        timestamptz updated_at
    }

    tags {
        serial id PK
        varchar name UK
        varchar slug UK
    }

    illustration_tags {
        uuid illustration_id PK,FK
        int tag_id PK,FK
    }

    likes {
        uuid user_id PK,FK
        uuid illustration_id PK,FK
        timestamptz created_at
    }
```

### 3.2 Integrity Constraints & High-Speed Indexes
- **Database Extensions (Migration Step 1):**
  - `CREATE EXTENSION IF NOT EXISTS pg_trgm;`
- **Integrity `CHECK` Constraints:**
  - `illustrations.dynamic_color_hex ~ '^#[0-9A-F]{6}$'` (guarantees uppercase 6-digit hex for zero-bug client regex replacement).
  - `copies_count >= 0`, `downloads_count >= 0`, `likes_count >= 0`.
  - Unique partial index on `(provider, provider_id) WHERE provider_id IS NOT NULL` on `users`.
- **Query-Aligned Indexes (Sub-50ms Reads):**
  - `idx_illustrations_feed`: `(status, category_id, style, created_at DESC)` — covers filtered gallery pagination.
  - `idx_illustrations_popular`: `(status, copies_count DESC, created_at DESC)` — covers "Most Copied / Popular" feed.
  - `idx_illustrations_author`: `(author_id, status, created_at DESC)` — covers `/u/[username]` and `/my-submissions`.
  - `idx_illustrations_title_trgm`: `GIN (title gin_trgm_ops)` — fast `ILIKE '%term%'` search without sequential scans.
  - `idx_illustration_tags_tag`: `(tag_id, illustration_id)` — fast many-to-many tag filtering.
  - `idx_likes_user`: `(user_id, created_at DESC)` — fast `/saved` bookmarks list.
- **Zero N+1 Query Policy:**
  - Gallery queries load `illustrations` joined with `category`, `author` (only safe public columns: `id, name, username, avatar_url`), and `tags` via `QueryBuilder` or batched `IN (...)` tag loading; never lazy-load relations in loops.
  - Optional authenticated `is_liked` flag resolved in **one** batched `SELECT illustration_id FROM likes WHERE user_id = :uid AND illustration_id IN (:...ids)`.

---

## 4. Core Product Modules (Frontend + Backend Behavior)

### Module 1: Live Theme & Color Customizer Gallery (`/`, `/illustrations/[slug]`)
- **Top Sticky Customizer Bar (`ColorCustomizerBar.tsx`):**
  - Global native color picker + validated `#HEX` input + 7 curated swatches (`#6D28F5` default, `#2563EB`, `#059669`, `#E11D48`, `#D97706`, `#0891B2`, `#111827`) + **Reset** button.
  - Debounced (`250ms`) search input, Category pill bar, Style selector (`all`, `flat`, `outline`, `duotone`, `isometric`), Sort (`popular`, `newest`, `most_copied`), and Global Preview Background toggle (`light` | `dark`), synced to URL `searchParams` so filtered views are shareable.
- **Zero-Lag Color Swap Helper (`src/lib/svg/colorSwap.ts`):**
  - `applyCustomColor(svgString, originalHex, targetHex)`:
    - Normalizes both `#RGB` and `#RRGGBB` to uppercase 6-digit hex.
    - Replaces all case-insensitive occurrences of `originalHex` (and exact 3-digit shorthand if `R1==R2 && G1==G2 && B1==B2`) inside SVG color attributes and inline styles.
    - Memoized per card via `useMemo` so changing the color picker updates 24+ cards smoothly at 60–120fps.
- **Illustration Card UI (`IllustrationCard.tsx`):**
  - Crisp preview stage with **per-card Light (`#FFFFFF`) / Dark (`#0F172A` with subtle dot grid)** contrast toggle.
  - Subtle Framer Motion hover elevation + **2 hover actions**:
    1. **Copy SVG** (copies color-customized SVG to clipboard, shows animated checkmark, pings `PATCH /api/illustrations/:id/metric` with `{ type: 'copy' }`).
    2. **Inspect / Export** (opens `ExportModal`).
  - Footer shows Title, Style badge, Category pill, Copy/Download counts, and Bookmark heart toggle (redirects to `/login` with return path if guest).

### Module 2: 1-Click Multi-Format Copy & Export Modal (`ExportModal.tsx`)
- Spring-animated modal/drawer (`layoutId` or smooth scale/fade, keyboard `Esc` + focus trap + `prefers-reduced-motion` support).
- **Tab 1 — SVG:** Live inline color swatches + formatted/raw customized `<svg>` + **Copy SVG** (`copies_count + 1`).
- **Tab 2 — React JSX (`src/lib/svg/svgToJsx.ts`):**
  - Deterministic AST/attribute converter:
    - Maps kebab/namespace attributes (`class` -> `className`, `stroke-width` -> `strokeWidth`, `stroke-linecap` -> `strokeLinecap`, `stroke-linejoin` -> `strokeLinejoin`, `fill-rule` -> `fillRule`, `clip-rule` -> `clipRule`, `clip-path` -> `clipPath`, `stop-color` -> `stopColor`, `stop-opacity` -> `stopOpacity`, `xmlns:xlink` -> `xmlnsXlink`, etc.).
    - Converts inline `style="a:b;c:d"` into React object `style={{ a: 'b', c: 'd' }}`.
    - Wraps as `export function <PascalCaseSlug>(props: React.SVGProps<SVGSVGElement>)` with `{...props}`.
  - Syntax-highlighted code block + **Copy JSX** (`copies_count + 1`).
- **Tab 3 — Download (.SVG / .PNG) (`src/lib/svg/exportCanvas.ts`):**
  - **SVG:** Downloads `<slug>.svg` with customized color intact.
  - **PNG (`1x`, `2x`, `3x`, `4x`):**
    - **Cross-Browser Fix:** Explicitly injects `width` and `height` parsed from `viewBox` (scaled by `1x..4x`, capped at `4096px` max dimension) onto the serialized SVG before creating the `Blob` (required so Firefox & Safari rasterize `viewBox`-only SVGs properly on `<canvas>`).
    - Optional background selector: `Transparent`, `White (#FFFFFF)`, or `Dark (#0F172A)`.
    - Always revokes `ObjectURL` in `finally` block; triggers `PATCH /api/illustrations/:id/metric` (`{ type: 'download' }`).

### Module 3: Community Contribution Studio (`/submit`) & Creator Profiles (`/u/[username]`)
- **Contribution Studio (`/submit` — Auth-gated via `proxy.ts`):**
  - **Left Column:** Drag-and-drop `.svg` dropzone (max `300 KB`, MIME/extension validated) OR raw `<svg>` code editor + Zod-validated form (`title`, `category_id`, `style`, `tags` chip input `1–8` tags, optional `description`).
  - **Right Column:** Live preview box + **Auto-Detected Hex Colors** clickable pills (sorted by occurrence) so the creator chooses which color becomes `dynamic_color_hex` + live "Test Brand Color" swatches to verify swap behavior before submission.
  - Submitting shows instant status feedback (`Submitted for review — pending moderation`) and links to `/u/[username]`.
- **Creator Public Profile (`/u/[username]`):**
  - SSR profile page with avatar, display name, `@username`, bio, GitHub/portfolio links, aggregate metrics (`Approved SVGs`, `Total Copies`, `Total Downloads`), and grid of `approved` illustrations.
  - Authenticated owner viewing their own profile sees an additional **"My Submissions"** tab listing `pending` and `rejected` items (with `rejection_reason` visible so they can fix & resubmit).
- **Saved Collection (`/saved` — Auth-gated):** Bookmarked illustrations grid.

### Module 4: Moderation & Admin Panel (`/admin/moderation`, `/admin/categories`)
- Protected by `proxy.ts` (`role in ['admin', 'moderator']`) + NestJS `RolesGuard`.
- **Moderation Queue (`/admin/moderation`):**
  - Filter tabs: `Pending (count)`, `Approved`, `Rejected`.
  - Inspector Drawer: Live Light/Dark SVG preview, interactive color-swap test bar, SVGO byte size & `viewBox` metadata, author profile link, tags, and read-only `sanitized_svg` code inspector.
  - 1-Click **Approve** or **Reject (with required reason)** -> updates `status`, `moderated_by`, `moderated_at`, and triggers Next.js on-demand cache revalidation webhook/call.

---

## 5. Backend Security & `SvgProcessorService` Pipeline (`Draw-NestJS`)

Every uploaded or seeded SVG **must** pass through `SvgProcessorService.process(rawSvg, requestedHex)` in this exact order:

1. **Pre-Validation:**
   - Trim & check byte length (`> 0` and `<= 307,200` bytes / `300 KB`).
   - Reject `<!DOCTYPE` or `<!ENTITY` declarations (blocks XXE / XML entity expansion).
   - Ensure `<svg` root element exists.
2. **Illustrator/Figma Style Normalization (Pre-Sanitize Step):**
   - Run SVGO `inlineStyles` (`onlyMatchedOnce: false`) or safe CSS rule inlining **first** so Illustrator exports using `<style>.cls-1{fill:#6D28F5}</style>` keep all their colors as `fill="..."` attributes before `<style>` tags are stripped!
3. **XSS Sanitization (`isomorphic-dompurify` + `jsdom`):**
   - Strict SVG allowlist: `svg, g, path, rect, circle, ellipse, line, polyline, polygon, defs, linearGradient, radialGradient, stop, clipPath, mask, pattern, title, desc, use`.
   - **Strictly stripped:** `script`, `foreignObject`, `style`, `iframe`, `object`, `embed`, `audio`, `video`, `animate`, `set`, all `on*` event attributes, external `href`/`xlink:href` (allow only internal `#id` references), and `javascript:` / `data:` URIs.
4. **SVGO Optimization (`svgo`):**
   - `removeViewBox: false` (always preserve `viewBox`).
   - `convertColors: { names2hex: true, rgb2hex: true, shorthex: false }` (converts named colors, `rgb(...)`, and `#RGB` into canonical 6-digit `#RRGGBB` hex!).
   - `prefixIds` with a unique per-illustration prefix (`apx-<8charHash>-`) so `<linearGradient id>` / `<clipPath id>` never collide when 24+ inline SVGs render on one page.
   - Strip `<metadata>`, comments, empty `<g>`, and root `width`/`height` (relying on `viewBox` for responsive CSS sizing).
5. **Geometry & Dynamic Color Verification:**
   - Extract `viewBox` (if absent, derive `0 0 <width> <height>` from numeric root dimensions; otherwise throw `400 Bad Request`).
   - Extract all 6-digit hex colors (uppercase `#RRGGBB`), validate `requestedHex` matches `/^#[0-9A-F]{6}$/` and exists in the optimized SVG (or auto-pick the top non-white/non-black hex if omitted).

### 5.1 Complete REST API Contract (`/api/*`)

| Method | Endpoint | Access | Rate Limit / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/illustrations` | Public (Optional JWT) | `q`, `category`, `style`, `tag`, `sort`, `page` (default 1), `limit` (max 48). Returns `approved` only. |
| `GET` | `/api/illustrations/:slug` | Public (Optional JWT) | Illustration detail + creator summary + tags + 6 similar approved SVGs. |
| `POST` | `/api/illustrations` | Auth (JWT) | Max 10 uploads / hour per user. Runs `SvgProcessorService`, generates unique slug, saves `pending`. |
| `PATCH` | `/api/illustrations/:id/metric` | Public | Throttled (`30 req/min` per IP) + 60s deduplication per `(ipHash, id, type)` for `{ type: 'copy' | 'download' }`. |
| `POST` | `/api/illustrations/:id/like` | Auth (JWT) | Transactional toggle in `likes` + atomic update of `illustrations.likes_count`. |
| `GET` | `/api/categories` | Public | Ordered categories with approved illustration counts. |
| `GET` | `/api/tags` | Public | Top/autocomplete tags (`?q=`). |
| `GET` | `/api/users/:username` | Public | Profile + aggregate stats + paginated `approved` illustrations. |
| `GET` | `/api/users/me/submissions` | Auth (JWT) | Authenticated user's `pending`, `approved`, `rejected` uploads. |
| `GET` | `/api/users/me/likes` | Auth (JWT) | Authenticated user's saved bookmarks. |
| `GET` | `/api/admin/illustrations` | Admin / Mod | Filterable queue (`status=pending|approved|rejected`, `q`, `page`, `limit`). |
| `PATCH` | `/api/admin/illustrations/:id/status` | Admin / Mod | `{ status: 'approved' | 'rejected', rejection_reason?: string }`. |
| `POST/PATCH/DELETE` | `/api/admin/categories` | Admin | Manage taxonomy categories. |
| `GET` | `/api/auth/github` & `/callback` | Public | GitHub OAuth -> issues 60s `oauth_code` -> redirects to `FRONTEND_URL/auth/callback`. |
| `GET` | `/api/auth/google` & `/callback` | Public | Google OAuth -> issues 60s `oauth_code` -> redirects to `FRONTEND_URL/auth/callback`. |
| `POST` | `/api/auth/github` | Public | Direct GitHub OAuth code exchange (returns JWT pair for API clients). |
| `POST` | `/api/auth/exchange` | Public | Exchanges 60s `oauth_code` for `{ access_token, refresh_token, user }`. |
| `POST` | `/api/auth/refresh` | Public | Validates `refresh_token`, rotates token pair, returns fresh tokens. |
| `GET` | `/api/auth/me` | Auth (JWT) | Returns current user profile & role. |

---

## 6. Frontend Architecture & Next.js 16 Route Plan (`Draw-NextJS`)

```
src/
├── app/
│   ├── layout.tsx                      # Apearix Draw metadata, Plus Jakarta + Geist fonts, Toaster (NO Preloader)
│   ├── globals.css                     # Existing Apearix tokens (#6D28F5, #FAFAFC, #111827)
│   ├── robots.ts & sitemap.ts          # Dynamic sitemap for approved /illustrations/* & /u/*
│   ├── (site)/
│   │   ├── layout.tsx                  # DrawNavbar + DrawFooter (lightweight RSC shell)
│   │   ├── page.tsx                    # SSR/ISR Gallery Feed (await searchParams)
│   │   ├── illustrations/[slug]/
│   │   │   ├── page.tsx                # SSR Detail + ImageObject JSON-LD + Similar SVGs
│   │   │   └── opengraph-image.tsx     # Dynamic 1200x630 OG card
│   │   ├── submit/page.tsx             # Community Studio (protected by proxy.ts)
│   │   ├── saved/page.tsx              # Bookmarks (protected by proxy.ts)
│   │   └── u/[username]/page.tsx       # SSR Creator Profile + Owner Submissions Tab
│   ├── (auth)/
│   │   ├── login/page.tsx              # GitHub & Google OAuth + Admin sign-in
│   │   └── auth/callback/page.tsx      # Exchanges oauth_code via /api/auth/oauth/exchange
│   ├── (roles)/admin/
│   │   ├── moderation/page.tsx         # Review Queue (admin + moderator)
│   │   └── categories/page.tsx         # Category CRUD (admin)
│   └── api/
│       ├── auth/oauth/exchange/route.ts
│       ├── auth/refresh/route.ts
│       ├── auth/logout/route.ts
│       └── proxy/[...path]/route.ts
├── components/draw/                    # GalleryClient, ColorCustomizerBar, IllustrationCard, ExportModal, SubmitStudioClient, ModerationQueueClient
├── lib/svg/                            # colorSwap.ts, svgToJsx.ts, exportCanvas.ts, hexExtract.ts
├── store/useDrawStore.ts               # Zustand global color, preview mode, active export modal
└── proxy.ts                            # Next.js 16 route protection & token refresh
```

- **Security Headers (`next.config.ts`):** Add a strict `Content-Security-Policy` (`default-src 'self'`, `script-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob: https:`, `object-src 'none'`, `frame-ancestors 'none'`) alongside existing HSTS/X-Frame-Options headers.

---

## 7. Step-by-Step Execution Roadmap

### Phase 1 — Foundation, Template Cleanup & Neon DB Migration
1. **Backend (`Draw-NestJS`):**
   - Fix `app.module.ts` (`DB_SYNCHRONIZE` env check + SSL), fix `main.ts` CORS origin allowlist + normalized `FRONTEND_URL`.
   - Remove unused agency modules (`blogs`, `careers`, `faqs`, `pages`, `products`, `services`, `category-types`, `job-applications`, `cloudinary`).
   - Create `User`, `Category`, `Illustration`, `Tag`, `IllustrationTag`, `Like` entities + `pg_trgm` + composite indexes + `CHECK` constraints.
   - Clean existing template tables in Neon `draw_db` (if present) and run verified initial migration via `data-source.ts`.
   - Update Swagger `/api/docs` for Apearix Draw.
2. **Frontend (`Draw-NextJS`):**
   - Remove `<ApearixPreloader />` from `layout.tsx`, update root metadata & JSON-LD to `draw.apearix.com`.
   - Update `src/proxy.ts`, `src/lib/auth/routes.ts`, and `src/lib/auth/session.ts` for multi-role auth (`user`, `moderator`, `admin`), `/api/auth/refresh`, and `/submit` + `/saved` + `/admin/*` protection.
   - Add CSP header to `next.config.ts`.

### Phase 2 — SVG Security Engine & OAuth2 Authentication
1. **Backend:**
   - Install `isomorphic-dompurify`, `jsdom`, `svgo@^3.3`, `@nestjs/throttler`.
   - Implement `SvgProcessorService` (300KB limit, XXE/DOCTYPE block, pre-sanitize `inlineStyles`, DOMPurify strict allowlist, SVGO `removeViewBox: false` + 6-digit hex + `prefixIds`, `viewBox` & color extraction).
   - Write Jest unit tests verifying `<script>`, `onload`/`onerror`, `<foreignObject>`, `javascript:` URI, `<style>` inlining, and `prefixIds` isolation.
   - Implement `AuthModule` (GitHub OAuth, Google OAuth, 60s `oauth_code` exchange, JWT access + rotating refresh tokens, `JwtAuthGuard`, `OptionalJwtGuard`, `RolesGuard`).
2. **Frontend:**
   - Build `/login`, `/auth/callback`, `/api/auth/oauth/exchange`, `/api/auth/refresh`, `/api/auth/logout`.

### Phase 3 — Core Backend APIs & Seed 35–50 Curated Illustrations
1. Implement `CategoriesModule`, `TagsModule`, `IllustrationsModule`, `UsersModule`, and `AdminModule`.
2. Build idempotent CLI seed (`src/database/seeds/seed.ts`):
   - 8 Categories (`Tech`, `SaaS`, `Empty States`, `Finance`, `People`, `Security`, `AI & Data`, `E-Commerce`).
   - Admin + sample contributor accounts.
   - **35–50 cohesive open-source SVG illustrations** across `flat`, `outline`, `duotone`, `isometric` styles processed via `SvgProcessorService` with `#6D28F5` as `dynamic_color_hex`.

### Phase 4 — Next.js Gallery, Live Customizer & Export Modal
1. Build Draw Navbar & Footer (removing unused agency navigation).
2. Build `ColorCustomizerBar` + `useDrawStore` + `colorSwap.ts`.
3. Build `IllustrationCard` (Light/Dark preview toggle, Copy SVG, Inspect/Export, Bookmark, Framer Motion micro-interactions).
4. Build `ExportModal` (Tab 1: SVG, Tab 2: React JSX via `svgToJsx`, Tab 3: `.svg` + `.png` `1x–4x` cross-browser Canvas exporter).
5. Build `/illustrations/[slug]` detail page with creator link, tags, and similar illustrations.

### Phase 5 — Community Contribution Studio & Admin Moderation
1. Build `/submit` 2-column studio (drag-and-drop/raw SVG + Zod metadata form + clickable auto-detected hex pills + live brand-swap tester).
2. Build `/u/[username]` profile + owner `My Submissions` (`pending`/`rejected` with reason) + `/saved` bookmarks page.
3. Build `/admin/moderation` queue + `/admin/categories` manager.

### Phase 6 — SEO, Security Verification & Open-Source Launch
1. Add per-illustration `generateMetadata`, dynamic `opengraph-image.tsx`, `ImageObject` JSON-LD, dynamic `sitemap.ts`, and `robots.ts`.
2. Run full verification: TypeScript strict check (`tsc --noEmit`), ESLint/oxlint, Jest SVG security tests, `npm run build` on both repos, and `EXPLAIN ANALYZE` on gallery & search queries in Neon.
3. Add MIT `LICENSE` and `README.md` for GitHub + Product Hunt launch.
