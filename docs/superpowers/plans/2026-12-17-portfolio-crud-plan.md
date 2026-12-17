# Portfolio CRUD & Documentation Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a persistent local CRUD system (`Create`, `Read`, `Update`, `Delete`) for portfolio documentation using the uploaded **Tambah Dokumentasi** layout + **`+ Tambahkan Jenis Dokumentasi`**, client-side image auto-resize, on-demand Home drawer loading, unified `Semua karya` dual filtering, and dynamic sortable Home categories (`01..N`).

**Architecture:** A zero-dependency Node.js local server (`server.mjs` via `npm start`) serves static files and JSON/upload REST endpoints persisting to `data/cms-store.json` and `asset/uploads/<slug>/`. Shared pure modules (`scripts/cms-helpers.js`, `scripts/router.js`, `scripts/media-optimizer.js`, `scripts/admin-ui.js`) handle store normalization, date parsing/sorting, safe Markdown-lite formatting, `<canvas>` image resizing (`1600px` gallery + `720px` thumbnail), and Admin UI rendering while keeping `data/portfolio.js` as the static fallback and `npm test` seed contract.

**Tech Stack:** Vanilla ES Modules (HTML5, CSS3 Swiss 5-column grid, `<canvas>`), Node.js built-in modules (`node:http`, `node:fs`, `node:path`, `node:test`), `contrast-check.py` (WCAG AA), headless Chrome verification.

**Spec:** `docs/superpowers/specs/2026-12-17-portfolio-crud-design.md`

## Global Constraints

- Zero external npm runtime dependencies; `package.json` stays dependency-free and runs via Node.js (`"start": "node server.mjs"`, `"test": "node --test tests/*.test.mjs"`).
- Monochrome Swiss editorial palette: `--bg: #FFFFFF`, `--fg: #040707` (`20.22:1`), `--muted: #5C6161` (`6.29:1` AA normal text), `--line: #E3E4E4`, `--surface-ph: #F3F4F4`, sharp `0px` border radius globally, zero decorative shadows/glows.
- Zero em dashes (`\u2014`) or ` -- ` in any source code, HTML, CSS, or data text (`R-02`).
- Every interactive control uses native `<button>` or `<a href>`, shows `cursor: pointer`, meets `>= 44px` tap targets on mobile (`<= 600px`), supports `Tab`/`Enter`/`Space`/`Escape` with visible `:focus-visible`, and avoids `window.prompt()` / `window.confirm()`.
- Three continuous responsive states (`>= 1024px` desktop, `601px-1023px` tablet, `<= 600px` mobile) with `0px` page horizontal overflow (`R-03`).
- Source image uploads allow `image/jpeg`, `image/png`, `image/webp` (`<= 10 MB` raw file) and auto-resize on the client (`<= 1600px` gallery + `<= 720px` thumbnail).
- Server binds strictly to `127.0.0.1` (default port `8000`) and never deletes seed assets outside `asset/uploads/`.

## Review Focus

- **Path traversal & upload abuse on `server.mjs`:** Requests with `..`, encoded slashes, invalid image MIME types, or oversized payloads (`> 16 MB`) must return `400`/`403`/`413` cleanly without reading/writing outside `ROOT_DIR` or `asset/uploads/`, pinned in Task 3.
- **Draft & direct-route isolation on public views:** Works with `status: 'draft'` must never appear in `#beranda` drawers, `#semua-karya` counts/cards, or `#case-<draft-slug>` (which must render `renderErrorMarkup`), while remaining editable under `#kelola`, pinned in Task 2 and Task 5.
- **Deleting or updating seed works preserves `asset/desain-*` and `EN` translations:** Updating a seed work in `ID` must not overwrite its existing `EN` copy, and deleting a seed work removes it only from `cms-store.json` without touching original `asset/desain-*` files, pinned in Task 3 and Task 5.
- **Empty category validation & dynamic `05+` Home numbering:** Submitting `Tambah / Edit Dokumentasi` with `0` categories selected must fail with an inline accessible error (`categoryIds.length >= 1`), and sorting categories on `#beranda` must dynamically recalculate `01`, `02`, `03`, `04`, `05`... display numbers without mutating category IDs, pinned in Task 1, Task 4, and Task 5.
- **Horizontal Home drawer overflow (>3 `showOnHome` works) & mobile reflow:** Categories containing 4+ `showOnHome` works must scroll horizontally inside `.index-drawer-cards` without leaking horizontal overflow onto `document.documentElement`, and stack/scroll cleanly on `<= 600px` mobile, pinned in Task 5 and Task 6.

---

### Task 1: Shared CMS Helpers, Date Sorting & Multi-Category Counts

**Files:**
- Create: `scripts/cms-helpers.js`
- Modify: `data/portfolio.js` (seed `docTypes`, `softwareOptions`, `ui` labels for admin/filters/sort, and multi-category `getCategoryCounts`)
- Modify: `scripts/router.js` (add `#kelola` / `#admin` routes and multi-category `filterWorksByCategory`)
- Test: `tests/portfolio.test.mjs`

**Interfaces:**
- Produces in `scripts/cms-helpers.js`:
  - `export function slugifyText(value: string): string`
  - `export function parseDateSortKey(dateLabel: string): string`
  - `export function normalizeStoreData(rawStore: object | null, seedData: object): { version: number, docTypes: object[], categories: object[], softwareOptions: string[], works: object[] }`
  - `export function getVisibleWorks(works: object[], options?: { includeDrafts?: boolean, docTypeId?: string | null, categoryId?: string | null, showOnHomeOnly?: boolean, sortBy?: 'date-desc' | 'name-asc' | 'name-desc' | 'updated-desc', lang?: 'id' | 'en' }): object[]`
  - `export function sortCategories(categories: object[], works: object[], sortMode?: 'default' | 'name-asc' | 'name-desc' | 'updated-desc', lang?: 'id' | 'en'): object[]`
  - `export function countWords(text: string): number`
  - `export function formatSafeNarrativeHtml(text: string, escapeHtmlFn: (s: string) => string): string`
- Produces in `scripts/router.js`:
  - Extends `parseHashRoute` to return `{ view: 'admin', adminMode: 'list' | 'create' | 'edit', category: null, slug: string | null, workIndex: number, totalWorks: number }` for `#kelola`, `#kelola/tambah`, `#kelola/edit/<slug>`, `#admin`, `#admin/new`, `#admin/edit/<slug>`.
  - Extends `buildHash` & `translateHash` for `view: 'admin'`.
  - Updates `filterWorksByCategory(works, categoryId)` to match `(Array.isArray(work.categoryIds) && work.categoryIds.includes(categoryId)) || work.categoryId === categoryId`.

- [ ] **Step 1: Write failing tests for CMS helpers, date sorting, multi-category counts, and admin routes**

Add tests in `tests/portfolio.test.mjs` asserting:
1. `slugifyText('Pameran Desain & Fotografi 2026!')` returns `'pameran-desain-fotografi-2026'`.
2. `parseDateSortKey('Des 2026')` > `parseDateSortKey('Nov 2026')` > `parseDateSortKey('2025-2026')` > `parseDateSortKey('Arsip')` (`'2026-12-00'`, `'2026-11-00'`, `'2026-00-00'`, `'0000-00-00'`).
3. `getCategoryCounts` counts a work with `categoryIds: ['desain-3d', 'desain-logo']` in BOTH categories, while preserving `{ 'desain-3d': 4, 'desain-cover-buku': 2, 'desain-logo': 2, 'desain-sosial-media': 7 }` on `PORTFOLIO_DATA.works`.
4. `getVisibleWorks` excludes `status: 'draft'` when `includeDrafts` is false, filters by `docTypeId` + `categoryId`, respects `showOnHomeOnly`, and sorts `date-desc` newest first.
5. `sortCategories` reorders categories by `name-asc`, `name-desc`, and `updated-desc` cleanly without mutating `cat.id`.
6. `formatSafeNarrativeHtml('<script>alert(1)</script>\n\n**Tebal**\n- Item A', escapeFn)` escapes `<script>` and produces `<p>` + `<strong>` + `<ul><li>`.
7. `parseHashRoute` & `translateHash` resolve `#kelola`, `#kelola/tambah`, `#kelola/edit/booth-design-tumb` <-> `#admin`, `#admin/new`, `#admin/edit/booth-design-tumb`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL (`Cannot find module '../scripts/cms-helpers.js'`).

- [ ] **Step 3: Implement `scripts/cms-helpers.js`, update `data/portfolio.js` & `scripts/router.js`**

- `scripts/cms-helpers.js`: implement pure date parser (`ID`/`EN` month names `jan..des/dec`, `YYYY-MM-DD`, `YYYY-MM`, `YYYY`), store normalizer defaulting `docTypes` (`Karya Desain`, `Kegiatan Mahasiswa`, `Proyek Kuliah`), `softwareOptions`, `status`, `showOnHome`, `categoryIds`, and safe narrative formatter.
- `data/portfolio.js`: add `docTypes` (`Karya Desain`, `Kegiatan Mahasiswa`, `Proyek Kuliah`), `softwareOptions`, UI strings (`ui[lang].admin`, `ui[lang].work.docTypeLabel`, `ui[lang].work.sortLabel`, `ui[lang].homeIndex.sortLabel`), default CMS fields in `createArtworkWork`, and multi-category `getCategoryCounts`.
- `scripts/router.js`: add `admin` route parsing/building/translation and update `filterWorksByCategory`.

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS (all Task 1 & existing tests green).
```powershell
git add data/portfolio.js scripts/cms-helpers.js scripts/router.js tests/portfolio.test.mjs
git commit -m "feat: add CMS helpers, date sorting, multi-category counts, and admin routes"
```

---

### Task 2: Client Media Auto-Resize Optimizer (`scripts/media-optimizer.js`)

**Files:**
- Create: `scripts/media-optimizer.js`
- Test: `tests/portfolio.test.mjs`

**Interfaces:**
- Produces in `scripts/media-optimizer.js`:
  - `export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']`
  - `export const MAX_IMAGE_BYTES = 10 * 1024 * 1024`
  - `export function validateImageFile(file: { type?: string, size?: number, name?: string }): { valid: boolean, reason: string | null }`
  - `export function computeScaledDimensions(width: number, height: number, maxDim: number): { width: number, height: number }`
  - `export function formatByteSize(bytes: number): string`
  - `export async function optimizeImageFile(file: File, options?: { galleryMaxDim?: number, thumbMaxDim?: number }): Promise<{ filename: string, mimeType: string, dataUrl: string, thumbDataUrl: string, width: number, height: number, thumbWidth: number, thumbHeight: number, originalBytes: number, optimizedBytes: number }>`

- [ ] **Step 1: Write failing tests for image validation, proportional scaling math, and size formatting**

Add tests in `tests/portfolio.test.mjs`:
1. `validateImageFile({ type: 'image/png', size: 1024 })` returns `{ valid: true, reason: null }`; rejects `image/svg+xml` and files `> 10 * 1024 * 1024`.
2. `computeScaledDimensions(6220, 2700, 1600)` returns `{ width: 1600, height: 695 }`; `computeScaledDimensions(800, 600, 1600)` preserves `{ width: 800, height: 600 }`.
3. `computeScaledDimensions(2160, 2700, 720)` returns `{ width: 576, height: 720 }`.
4. `formatByteSize(450 * 1024)` returns `'450 KB'`; `formatByteSize(15.5 * 1024 * 1024)` returns `'15.5 MB'`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL (`Cannot find module '../scripts/media-optimizer.js'`).

- [ ] **Step 3: Implement `scripts/media-optimizer.js`**

Implement pure validation/scaling helpers plus browser `<canvas>` encoder (`createImageBitmap` with `Image` fallback, WebP `0.86` gallery / `0.82` thumb with PNG/JPEG fallback when WebP canvas encoding returns non-WebP data URL).

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS.
```powershell
git add scripts/media-optimizer.js tests/portfolio.test.mjs
git commit -m "feat: add client-side image validation and canvas auto-resize optimizer"
```

---

### Task 3: Local Node.js Server & File/Upload CRUD API (`server.mjs`)

**Files:**
- Create: `server.mjs`
- Modify: `package.json` (`"start": "node server.mjs"`)
- Create: `tests/crud-server.test.mjs`

**Interfaces:**
- Produces in `server.mjs`:
  - `export function createPortfolioServer(options?: { rootDir?: string, dataFilePath?: string, uploadsDir?: string, seedData?: object }): http.Server`
  - Auto-starts on `127.0.0.1:${process.env.PORT || 8000}` only when executed directly (`import.meta.url === pathToFileURL(process.argv[1]).href`).
- Endpoints on `createPortfolioServer`:
  - `GET /api/health` -> `200 { ok: true, mode: 'local-rw' }`
  - `GET /api/portfolio` -> `200 <store>`
  - `POST /api/taxonomies` (`{ kind: 'docType' | 'category' | 'software', label: string, subtitle?: string }`) -> `201 { item, store }`
  - `POST /api/works` -> `201 { work, store }`
  - `PUT /api/works/:slug` -> `200 { work, store }`
  - `DELETE /api/works/:slug` -> `200 { deletedSlug, store }`

- [ ] **Step 1: Write failing API & security tests in `tests/crud-server.test.mjs`**

Using `os.tmpdir()` isolated test directories (never touching real `d:\Website\portfolio\data` or `asset`), test:
1. `GET /api/health` returns `{ ok: true, mode: 'local-rw' }`; `GET /api/portfolio` initializes store from `PORTFOLIO_DATA` with `15` works and `3` `docTypes`.
2. `POST /api/taxonomies` adds a new `docType` (`Pameran Kampus`), a new `category` (`Desain Pameran`), and a new `software` (`Spline`), persisting across subsequent `GET /api/portfolio`.
3. `POST /api/works` with `categoryIds: []` returns `400` validation error; valid payload with base64 PNG uploads creates `asset/uploads/<slug>/...` gallery + thumb files and stores `work` (`status`, `showOnHome`, `dateSortKey`).
4. `PUT /api/works/<slug>` updates title in active language `id` without clobbering `en` copy on a seed work (`booth-design-tumb`), switches `primaryFrameIndex` (`Utama`), and removes deleted upload files inside `asset/uploads/`.
5. `DELETE /api/works/<slug>` deletes a created work and its `asset/uploads/<slug>/` folder; deleting a seed work removes it from `cms-store.json` while leaving original `asset/desain-*` files intact on disk (`existsSync(...) === true`).
6. Security checks: `GET /../../package.json` or `POST /api/works` with disallowed MIME (`data:image/svg+xml;base64,...`) returns `403` / `400`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL (`Cannot find module '../server.mjs'`).

- [ ] **Step 3: Implement `server.mjs`, add `"start": "node server.mjs"` in `package.json`, and exclude `asset/uploads/` from seed-only `listAllImageAssets` in `tests/portfolio.test.mjs`**

Implement clean HTTP static file server + JSON body parser (`16 MB` limit) + base64 `data:image/(jpeg|png|webp);base64,...` disk writer inside `asset/uploads/<slug>/` + clean UTF-8 write to `data/cms-store.json`. Also update `listAllImageAssets` in `tests/portfolio.test.mjs` so user-uploaded CMS images under `asset/uploads/` do not break the 75-file seed asset integrity check.

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS (all CRUD server + security tests green).
```powershell
git add package.json server.mjs tests/crud-server.test.mjs
git commit -m "feat: add zero-dependency Node.js local CRUD server and media upload API"
```

---

### Task 4: Admin / Kelola Arsip & Tambah/Edit Dokumentasi UI (`scripts/admin-ui.js`)

**Files:**
- Create: `scripts/admin-ui.js`
- Test: `tests/portfolio.test.mjs`

**Interfaces:**
- Produces in `scripts/admin-ui.js`:
  - `export function renderAdminListMarkup(store: object, filterState: { status?: string, docTypeId?: string, categoryId?: string, query?: string, sortBy?: string }, lang: 'id' | 'en', capabilities: { canWrite: boolean }): string`
  - `export function renderAdminFormMarkup(store: object, formState: object, lang: 'id' | 'en', capabilities: { canWrite: boolean }): string`
  - `export function buildInitialFormState(work: object | null, store: object, lang: 'id' | 'en'): object`

- [ ] **Step 1: Write failing tests for Admin list & Tambah/Edit Dokumentasi markup**

Add tests in `tests/portfolio.test.mjs` asserting:
1. `renderAdminListMarkup` displays read-only warning banner when `canWrite: false`, lists both `published` and `draft` works, includes `+ Tambah Dokumentasi` link (`#kelola/tambah`), and renders status/docType/category/sort filters.
2. `renderAdminFormMarkup` in `create` mode renders:
   - `<h1>Tambah Dokumentasi</h1>` and subtitle `Arsip karya desain, proyek kuliah, dan dokumentasi kegiatan mahasiswa`
   - Top actions `Simpan Draft` & `Publikasikan` (`Admin / Kelola Arsip`, `← kembali`)
   - `Jenis dokumentasi` chips (`Karya Desain`, `Kegiatan Mahasiswa`, `Proyek Kuliah`) + `[data-action="open-inline-taxonomy"][data-taxonomy="docType"]` labeled `+ Tambahkan Jenis Dokumentasi`
   - `Kategori` multi-select chips + `+ Tambah Kategori` button
   - `Software / Perangkat (Opsional)` chips + `+ Tambah Software` button
   - `Media & Galeri` dropzone (`Tarik gambar ke sini atau pilih file`) + preview cards with `Utama` badge + `+ Tambah media` button
   - `Narasi & Dokumentasi` textarea + `0 / 2500 kata` counter
   - `Status publikasi` (`Draft`, `Terbit`), `Tampilkan di Beranda` checkbox, `Hapus Entri`, and `Simpan Perubahan →`.
3. `buildInitialFormState(seedWork, store, 'id')` hydrates existing frames, `categoryIds`, `docTypeId`, `dateLabel`, `status`, `showOnHome`, and `summary` cleanly without losing existing fields.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL (`Cannot find module '../scripts/admin-ui.js'`).

- [ ] **Step 3: Implement `scripts/admin-ui.js`**

Implement clean accessible semantic HTML (`<label for>`, `aria-pressed`, `role="group"`, `aria-live="polite"` error/status slots, inline taxonomy input rows without `window.prompt()`, `Utama` badge + button to change cover frame, trash icon SVG in `Hapus Entri`).

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS.
```powershell
git add scripts/admin-ui.js tests/portfolio.test.mjs
git commit -m "feat: add Admin Kelola Arsip and Tambah/Edit Dokumentasi UI templates"
```

---

### Task 5: Integrate CRUD Runtime, Dual Filters, Dynamic Home Sort (`01..N`) & Styling

**Files:**
- Modify: `index.html` (footer `Kelola Arsip` link, `?v=10`, accessible `#confirm-delete-modal` `<dialog>`)
- Modify: `scripts/app.js` (API/store hydration, on-demand Home `data-src` loading, Home sort control + dynamic `01..N` + horizontal scrollable drawers, All Work dual filters `Jenis dokumentasi` + `Kategori` + sort, Case Study CMS hydration, Admin route rendering & interactive wiring with `optimizeImageFile` + `fetch('/api/...')`)
- Modify: `styles/main.css` (Home sort bar, horizontal scrollable `.index-drawer-cards`, All Work dual filter bars, full `#kelola` list + `#kelola/tambah` form styling matching mockup across desktop/tablet/mobile with `>= 44px` tap targets & `:focus-visible`)
- Modify: `tests/portfolio.test.mjs` (verify Home `data-src`, all `showOnHome` works rendered without `slice(0,3)` cap, draft exclusion on public views, dual filters on `Semua karya`, Case Study CMS narrative rendering, and CSS invariants)

- [ ] **Step 1: Write failing integration tests in `tests/portfolio.test.mjs`**

Assert:
1. `renderHomeAndContactMarkup('id', testData)` renders dynamic categories including custom `05` category with computed sequence numbers (`01..05`), excludes `draft` works and `showOnHome: false` works, sorts drawer works by `dateSortKey` descending, renders `> 3` works inside `.index-drawer-cards` without `slice(0, 3)`, and uses `data-src` on drawer thumbnails for on-demand loading.
2. `renderWorkViewMarkup(null, 'id', testData, { docTypeId: 'kegiatan-mahasiswa', sortBy: 'date-desc' })` excludes `draft` works, renders both `Jenis dokumentasi` and `Kategori` filter bars with accurate counts, and filters published works by both dimensions.
3. `renderCaseStudyMarkup` displays `summary` / `narrative` (escaped safely) and `software` tags when present on a CMS work, while preserving seed rendering.
4. `index.html` contains `#kelola` footer link and `#confirm-delete-modal` `<dialog>`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL on new assertions.

- [ ] **Step 3: Implement `index.html`, `scripts/app.js`, and `styles/main.css`**

Wire full client runtime:
- `bootPortfolioRuntime`: detects `/api/health` (`canWrite`), fetches `/api/portfolio` -> fallback `./data/cms-store.json` -> fallback `PORTFOLIO_DATA`.
- Home: sort dropdown/buttons (`Default / Terbaru`, `Nama A-Z`, `Nama Z-A`, `Terakhir Diubah`), dynamic sequence numbers `01..N`, on-demand `data-src -> src` swap on `openIndexDrawer()`, horizontal wheel/drag scrolling inside `.index-drawer-cards`.
- All Work: `Jenis dokumentasi` filter row + `Kategori` filter row + `Urutan` selector operating across all `published` entries.
- Admin `#kelola`, `#kelola/tambah`, `#kelola/edit/<slug>`:
  - Full live inline add for `+ Tambahkan Jenis Dokumentasi`, `+ Tambah Kategori`, `+ Tambah Software` (`POST /api/taxonomies`)
  - Drag-and-drop & file picker upload running `optimizeImageFile` (`1600px` gallery + `720px` thumb) with live compression stats
  - Clicking any media card or its `Jadikan Utama` button sets cover; remove button deletes frame; `+ Tambah media` triggers file picker
  - Live `0 / 2500 kata` counter on `Narasi & Dokumentasi`
  - Required validation (`Judul`, `>= 1` `Kategori`) with accessible inline error alert + focus to first invalid field
  - `Simpan Draft`, `Publikasikan`, `Simpan Perubahan →` (`POST /api/works` or `PUT /api/works/:slug`) refreshing store in memory and redirecting cleanly to `#kelola` with status banner
  - `Hapus Entri` opening `#confirm-delete-modal` `<dialog>` (`Escape` closes, confirms `DELETE /api/works/:slug`).
- Update `styles/main.css` matching the exact monochrome Swiss grid layout from `media_1797500536910_cad07c37.jpg` across `>= 1024px`, `601px-1023px`, and `<= 600px`.

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS (100% green across `tests/*.test.mjs`).
```powershell
git add index.html scripts/app.js styles/main.css tests/portfolio.test.mjs
git commit -m "feat: integrate full CRUD workflow, dual All Work filters, and dynamic Home drawers"
```

---

### Task 6: Live Verification (`server.mjs` + Visual Renders + Post-Build Audit)

**Files:**
- Create/Update: `anti-slop/audit-007-2026-12-17.md` (Mode `AFTER` audit report per session choice)
- Clean up any temporary test files if created outside `tests/`

- [ ] **Step 1: Start `server.mjs` (`npm start`) and run full `npm test` + `contrast-check.py`**

Run `npm test` after final edit; verify `100%` tests pass and `0` em dashes exist.

- [ ] **Step 2: Render and visually inspect `#kelola/tambah`, `#kelola`, `#beranda`, and `#semua-karya` across Desktop (`1440px`), Tablet (`820px`), and Mobile (`<= 600px`)**

Capture screenshots via headless Chrome against `http://127.0.0.1:8000/` and inspect via `read_file` to verify layout fidelity with the uploaded mockup, zero horizontal page overflow, and readable typography/buttons.

- [ ] **Step 3: Perform end-to-end CRUD smoke test against a temporary test server or isolated session**

Verify Create (+ custom `Jenis dokumentasi` + resized image upload), Read (published in `#semua-karya` + `#beranda` drawer), Update, and Delete work end-to-end cleanly.

- [ ] **Step 4: Write `anti-slop/audit-007-2026-12-17.md` and commit clean state**

```powershell
git add anti-slop/audit-007-2026-12-17.md
git commit -m "docs: add post-build antislop audit for portfolio CRUD system"
```
