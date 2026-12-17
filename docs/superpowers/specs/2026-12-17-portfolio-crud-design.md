# Design Specification: Portfolio CRUD & Documentation Manager

**Date:** 2026-12-17
**Project:** `portfolio` (`d:\Website\portfolio`)
**Design Read:** Swiss-minimalist monochrome editorial archive (`#FFFFFF` paper, `#040707` ink/borders, `#5C6161` muted labels, `#E3E4E4` hairline dividers, `#F3F4F4` media surface, `0px` border radius, `Plus Jakarta Sans`), dial `ENERGY 3 / RHYTHM 3 / MOTION 2` for admin/editor surfaces (`MOTION 3` preserved on public portfolio).

---

## 1. Intent & User-Confirmed Decisions
Add a full **CRUD (`Create`, `Read`, `Update`, `Delete`)** system to manage and update portfolio entries directly from the website, using the **Tambah Dokumentasi** layout mockup provided by the user plus **`+ Tambahkan Jenis Dokumentasi`**.

User-confirmed architecture and behavior:
1. **Local Node.js Server Persistence:** Run a local Node.js server (`server.mjs` via `npm start`, zero external npm dependencies) serving static assets and local JSON + file upload endpoints, persisting data to `data/cms-store.json` and uploaded media to `asset/uploads/<slug>/`.
2. **Client-Side Auto-Resize on Upload:** Before sending uploaded images (`JPG`, `PNG`, `WebP`, max `10 MB` source file) to the server, the browser automatically resizes and optimizes them via `<canvas>`:
   - Gallery image: max dimension `1600px` (`quality: 0.86`)
   - Lightweight thumbnail: max dimension `720px` (`quality: 0.82`) generated automatically for `Utama` (cover) thumbnails used in Home drawers and All Work cards.
3. **Unified Public Publishing (`Semua karya`):** All entries with status **`Terbit`** (`published`) appear together in **Semua karya** (`#semua-karya` / `#all-work`), filterable by both **Jenis dokumentasi** (`Karya Desain`, `Kegiatan Mahasiswa`, `Proyek Kuliah`, and any custom types added via `+ Tambahkan Jenis Dokumentasi`) and **Kategori**.
4. **Home Drawers Show All Featured Works (`Tampilkan di Beranda`) + Horizontal Scroll + Date Sorting:**
   - Home category drawers display **all** published works with `showOnHome: true` belonging to that category (not capped at 3). When a row has more cards than fit horizontally, the drawer card strip scrolls smoothly sideways (`overflow-x: auto` with drag/wheel/accessible horizontal scrolling).
   - Works inside Home drawers (and All Work) sort by **work date** (`Tanggal / Tahun` input, newest first, with `updatedAt`/`createdAt` tie-breaking).
   - Home drawer thumbnails load **on-demand** when a row expands (`mouseenter` / `focus` / tap) rather than eagerly fetching images while drawers remain collapsed.
5. **Dynamic Home Categories (`05`, `06`, ...) + Sequence Numbers + Sort Controls:**
   - Categories created via `+ Tambah Kategori` appear as new rows (`05`, `06`, ...) on **Beranda** alongside the initial 4 categories (when they contain published `showOnHome` works, or immediately in the Home index with live counts).
   - Row prefixes (`01`, `02`, `03`, `04`, `05`, `06`, ...) are strictly **computed display sequence numbers** based on the active sort order, never hardcoded identifiers. Category `id`s are semantic slugs derived from the category name (e.g., `pameran`, `organisasi`).
   - **Beranda** (as well as **Semua karya** and **Kelola Arsip**) provides a **Sort / Urutan** control: `Default / Terbaru` (latest work date), `Nama (A-Z)`, `Nama (Z-A)`, and `Terakhir Diubah` (`updatedAt` descending). Changing the Home sort reorders the rows and dynamically renumbers `01`, `02`, `03`...
6. **Multi-Select Required Categories:**
   - On `Tambah / Edit Dokumentasi`, **Kategori** allows selecting **one or more** categories (`categoryIds.length >= 1`) and **cannot be empty**; submitting with zero categories shows an inline accessible validation error prompting the user to select at least one or add a new category via `+ Tambah Kategori`.
   - Filtering and counts in `Semua karya`, `Beranda`, and `getCategoryCounts` match every work across **all** of its selected `categoryIds`. The first selected category serves as `categoryId` (used for the Case Study header back-link `← <Kategori Utama>`).

---

## 2. Builder Calls Recorded
The following integration details were settled cleanly without altering user-facing layout or requiring extra form complexity:
1. **Single-Language Form with Bilingual Safety (`ID`/`EN`):**
   - The form edits fields in the currently active UI language (`ID` by default, or `EN` if toggled).
   - Creating a new entry, `Jenis dokumentasi`, or `Kategori` populates both `id` and `en` fields with the submitted value (and clean slug variants) so `EN` visitors never encounter blank cards or broken routes.
   - Editing an existing entry updates only the active language's localized strings (`locales[lang]`, `summary[lang]`, `narrative[lang]`), preserving distinct existing text in the other language (such as the 15 seed works' English translations).
   - Inline `+ Tambah Kategori` requires only the category name (with optional subtitle defaulting cleanly to `Arsip kategori <Nama>` / `<Name> archive` and `yearRange` derived from its works or current year).
2. **Case Study Mapping & Seed Edit Hydration:**
   - When `summary` or `narrative` is present on a work, `#case-<slug>` renders `summary` as the overview copy and `narrative` as the story/process body (replacing the seed `Lorem ipsum` `brief`/`research` blocks when edited). Unedited seed works continue showing their existing structure.
   - `.case-meta` displays `Kategori`, `Tanggal / Tahun`, `Klien / Penyelenggara` (falling back to `Peran` when absent on unedited seed works), and `Jenis dokumentasi` (with `Software / Perangkat` shown as bordered tags alongside `Kata kunci`).
   - Opening an existing work in `#kelola/edit/<slug>` pre-fills `Ringkasan singkat` from `summary` (falling back to `locales[lang].overview`) and `Narasi & Dokumentasi` from `narrative` (keeping empty if the seed work only has `Lorem ipsum` placeholders unless already edited, so saving metadata edits doesn't silently overwrite existing fields).

---

## 3. Goals, Non-Goals, and Anti-Goals
### Goals
- Provide complete CRUD (`#kelola` list/manage view, `#kelola/tambah` create view, `#kelola/edit/<slug>` edit/delete view) matching the exact monochrome Swiss layout of the **Tambah Dokumentasi** mockup.
- Allow creating new **Jenis dokumentasi** (`+ Tambahkan Jenis Dokumentasi`), **Kategori** (`+ Tambah Kategori`), and **Software / Perangkat** (`+ Tambah Software`) inline without leaving the form.
- Support multiple image uploads (drag-and-drop and file picker), `Utama` cover selection, per-image removal, and automatic client-side resizing.
- Respect `Draft` vs `Terbit` visibility, `Tampilkan di Beranda`, multi-category filtering, date-based sorting, and dynamic Home sorting/renumbering.
- Preserve all existing public views, bilingual routing (`ID`/`EN`), accessibility (`R-25`, `R-32`, `R-39`), and `npm test` contracts (`PORTFOLIO_DATA` seed integrity).

### Non-Goals
- No cloud database, remote authentication/multi-user accounts, or external third-party CMS dependency.
- No destructive deletion of the existing 75 seed image files under `asset/desain-*` when editing/deleting seed entries in `cms-store.json` (only newly uploaded files inside `asset/uploads/` are physically deleted on entry/media deletion, keeping static seed files intact).
- No automated batch re-encoding of existing `asset/desain-*` source folders unless requested separately by the user.

### Anti-Goals
- No `window.prompt()` / `window.confirm()` browser popups for adding types/categories/software or confirming deletion (all dialogs and inline inputs use accessible HTML inside the design system).
- No fabricated metrics, em dashes (`—`), decorative shadows/glows, or pill-shaped buttons (`0px` radius preserved).
- No dead save/publish buttons when opened without the local Node server (show clear read-only status notice if `/api/health` is unavailable).

---

## 4. Data Model, Sorting & Persistence Architecture

### 4.1 Seed + Store Merge (`data/portfolio.js` + `data/cms-store.json`)
- `data/portfolio.js` remains the canonical seed dictionary (`PORTFOLIO_DATA`, `getCategoryCounts`) containing the initial 4 categories (`desain-3d`, `desain-cover-buku`, `desain-logo`, `desain-sosial-media`), initial 15 works, and default `docTypes` + `softwareOptions`.
- `getCategoryCounts(works)` counts each work across all categories in `work.categoryIds || [work.categoryId]` (returning the exact same counts `{ 'desain-3d': 4, 'desain-cover-buku': 2, 'desain-logo': 2, 'desain-sosial-media': 7 }` for the 15 seed works).
- Each work item supports CMS fields (defaulted cleanly for seed works):
  - `docTypeId`: string (defaults to `'karya-desain'`)
  - `categoryId`: string (primary category, equals `categoryIds[0]`)
  - `categoryIds`: string[] (1 or more selected category IDs)
  - `software`: string[]
  - `clientOrCourse`: string
  - `dateLabel`: string (e.g. `'Des 2026'`, synced with `locales[lang].year`)
  - `dateSortKey`: string (ISO-like sortable key `'2026-12-00'` derived from `dateLabel`, e.g. parsing `Des 2026`, `Jan 2025`, `2025-10-14`, `2026`, or `'0000-00-00'` for `'Arsip'`/`'[Tahun]'`)
  - `createdAt`: string (ISO timestamp)
  - `updatedAt`: string (ISO timestamp)
  - `summary`: `{ id: string, en: string }`
  - `narrative`: `{ id: string, en: string }`
  - `status`: `'published' | 'draft'` (defaults to `'published'`)
  - `showOnHome`: boolean (defaults to `true`)
- `data/cms-store.json` stores:
  ```json
  {
    "version": 1,
    "docTypes": [
      { "id": "karya-desain", "label": { "id": "Karya Desain", "en": "Design Work" } },
      { "id": "kegiatan-mahasiswa", "label": { "id": "Kegiatan Mahasiswa", "en": "Student Activity" } },
      { "id": "proyek-kuliah", "label": { "id": "Proyek Kuliah", "en": "Course Project" } }
    ],
    "categories": [...],
    "softwareOptions": ["Figma", "Adobe Illustrator", "Adobe InDesign", "Photoshop", "Blender"],
    "works": [...]
  }
  ```
- On first startup (`node server.mjs`), if `data/cms-store.json` does not exist, `server.mjs` initializes it from `PORTFOLIO_DATA`.
- On browser boot (`scripts/app.js`):
  1. Tries `GET /api/portfolio` (served by `server.mjs` -> enables live read/write CRUD).
  2. Falls back to `GET ./data/cms-store.json` (served statically -> public portfolio displays saved entries in read-only mode).
  3. Falls back to built-in `PORTFOLIO_DATA` if neither exists.

### 4.2 Local Node.js Server (`server.mjs`)
- Binds strictly to `127.0.0.1` (default port `8000`, configurable via `PORT` env var) and starts via `npm start` (`node server.mjs`).
- Serves static files from `d:\Website\portfolio` with path-traversal guards and explicit MIME types (`.html`, `.css`, `.js`, `.json`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`).
- Local CRUD REST API endpoints:
  - `GET /api/health` -> `{ ok: true, mode: "local-rw" }`
  - `GET /api/portfolio` -> returns current `cms-store.json`
  - `POST /api/works` -> validates required fields (`title`, `categoryIds.length >= 1`), generates unique slug, saves resized uploaded images into `asset/uploads/<slug>/`, appends work, sets `createdAt`/`updatedAt`/`dateSortKey`, persists `cms-store.json`
  - `PUT /api/works/:slug` -> validates & updates existing work, saves newly uploaded media to `asset/uploads/<slug>/`, deletes removed media files from `asset/uploads/<slug>/`, updates `Utama` thumbnail & `updatedAt`
  - `DELETE /api/works/:slug` -> removes work from `cms-store.json` and deletes its `asset/uploads/<slug>/` directory if present
  - `POST /api/taxonomies` -> creates a new `docType`, `category`, or `software` option (generates unique semantic slug ID, sets `createdAt`/`updatedAt`), persists `cms-store.json`
- Request limits & safety: max body `16 MB`, strict image MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), sanitized filename/slug (`[a-z0-9-]`).

---

## 5. Client Auto-Resize & Performance Mechanics
- Inside `scripts/media-optimizer.js`:
  - Accepts `File` (`JPG`, `PNG`, `WebP`, max `10 MB` source file; rejects unsupported types or >10 MB files with clear inline error feedback).
  - Decodes via `createImageBitmap` (fallback `Image` + `URL.createObjectURL`).
  - Produces two optimized images per file:
    1. **Gallery image**: proportionally scaled to `max(width, height) <= 1600`, encoded as WebP (`0.86`, with JPEG/PNG fallback if WebP encoding unavailable), preserving aspect ratio (`ratioWidth`, `ratioHeight`).
    2. **Thumbnail image**: proportionally scaled to `max(width, height) <= 720`, encoded at `0.82`, used as `thumbSrc` when that frame is selected as `Utama`.
  - Reports live compression savings in UI (e.g., `2 gambar dioptimalkan: 14.2 MB -> 480 KB`).
- **Home Drawer On-Demand Image Loading:**
  - `renderIndexDrawerMarkup` renders drawer `<img>` with `data-src` (leaving `src` unset until `openIndexDrawer()` expands that row), eliminating upfront loading of large assets on Home.

---

## 6. Views, Routes, and UI Structure

### 6.1 Routes (`scripts/router.js`)
- Public routes preserved:
  - `#beranda` / `#home`, `#kontak` / `#contact`, `#tentang` / `#about`, `#semua-karya` / `#all-work`, `#semua-karya/<cat>`, `#case-<slug>`
  - Public views filter to `status !== 'draft'` (`Terbit` only). Direct navigation to a draft `#case-<slug>` renders `renderErrorMarkup`.
- Admin / CRUD routes:
  - `#kelola` / `#admin` -> **Admin / Kelola Arsip** (list all `Terbit` & `Draft` works, filter by status/docType/category, sort by date/name/updatedAt, search by title, quick Edit / View / Delete actions, and `+ Tambah Dokumentasi` CTA)
  - `#kelola/tambah` / `#admin/new` -> **Tambah Dokumentasi**
  - `#kelola/edit/<slug>` / `#admin/edit/<slug>` -> **Edit Dokumentasi**
- Entry point: `Kelola Arsip` link in `.site-footer` so public navbar stays uncluttered while the owner has 1-click access from any page.

### 6.2 Tambah / Edit Dokumentasi Layout (Matching Uploaded Mockup)
- **Top Sticky Bar (Admin Mode):**
  - Left: `← kembali` (`#kelola`)
  - Right: `Admin / Kelola Arsip` (`#kelola`), `Simpan Draft` (`btn-outline`), `Publikasikan` (`btn-solid` `#040707`)
- **Heading:**
  - `<h1>Tambah Dokumentasi</h1>` (or `Edit Dokumentasi`)
  - Subtitle: `Arsip karya desain, proyek kuliah, dan dokumentasi kegiatan mahasiswa`
- **5-Column Swiss Grid Form Sections (`.grid5`, `1px solid var(--fg)` / `--line` dividers):**
  1. **Detail utama** (`col-span-2` | `col-span-3`):
     - `Jenis dokumentasi`: selectable chip buttons (`Karya Desain`, `Kegiatan Mahasiswa`, `Proyek Kuliah`, + custom) + **`+ Tambahkan Jenis Dokumentasi`** dashed button (toggles inline input + `Tambah` / `Batal`).
     - `Judul`: required text input (`Masukkan judul karya atau nama kegiatan...`)
     - `Ringkasan singkat`: text input (`Deskripsi singkat dalam satu kalimat...`)
     - Split 2-col row: `Klien / Penyelenggara / Mata Kuliah` (`Nama klien, organisasi, atau acara`) | `Tanggal / Tahun` (`Des 2026`)
  2. **Kategori & Software** (`col-span-2` | `col-span-3`):
     - `Kategori`: multi-select chip buttons (`>= 1` required, inline validation if none selected) + **`+ Tambah Kategori`** dashed button (inline input).
     - `Software / Perangkat (Opsional)`: multi-select chip buttons (`Figma`, `Adobe Illustrator`, `Adobe InDesign`, `Photoshop`, `Blender`, + custom) + **`+ Tambah Software`** dashed button (inline input).
  3. **Media & Galeri** (`col-span-2` | `col-span-3`):
     - Dashed dropzone (`Tarik gambar ke sini atau pilih file` / `Format JPG, PNG, WebP (maks. 10MB)`), supporting drag/drop and file picker.
     - Preview cards with thumbnail preview, `Utama` badge (button to designate active cover image), accessible remove button, filename below, plus **`+ Tambah media`** dashed slot.
  4. **Cerita & Catatan** (`col-span-2` | `col-span-3`):
     - `Narasi & Dokumentasi` `<textarea>` (`Tulis proses desain, peran dalam kegiatan, atau cerita di balik dokumentasi ini... Gunakan Markdown untuk format teks.`) + live word counter (`0 / 2500 kata`).
  5. **Pengaturan & Aksi** (`col-span-2` | `col-span-3`):
     - `Status publikasi`: `● Draft` / `○ Terbit` toggle buttons (synced with top `Simpan Draft` / `Publikasikan`).
     - Checkbox: `Tampilkan di Beranda` (`Tampilkan karya ini di halaman utama portofolio`).
     - Bottom bar: `Hapus Entri` (trash SVG icon + underlined text button -> opens accessible `<dialog>` confirmation modal) on left; `Simpan Perubahan →` (`btn-solid`) on right.

### 6.3 Beranda & Semua Karya Integration
- **Beranda (`#beranda` / `#home`):**
  - Top bar includes a compact **Urutan** (`Sort`) selector (`Default`, `Nama A-Z`, `Nama Z-A`, `Terbaru Diubah`) that reorders categories and recalculates sequence prefixes `01`, `02`, `03`, `04`, `05`, `06`...
  - Each category drawer displays **all** matching published works with `showOnHome: true`, sorted newest-first by work date (`dateSortKey`), inside a horizontally scrollable `.index-drawer-cards` track (`overflow-x: auto`).
- **Semua karya (`#semua-karya` / `#all-work`):**
  - Displays combined filter controls for **Jenis dokumentasi** (`Semua`, `Karya Desain`, `Kegiatan Mahasiswa`, `Proyek Kuliah`, + custom), **Kategori** (`Semua` + all categories with multi-category counts), and **Urutan** (`Tanggal Karya Terbaru`, `Nama A-Z`, `Terakhir Diubah`).
  - Existing `#semua-karya/<category>` hash routes remain 100% compatible.

### 6.4 Safe Narrative Formatting
- Narrative text in `Narasi & Dokumentasi` escapes all raw HTML via `escapeHtml` before rendering safe paragraphs, bold `**text**`, and `- ` list items (`XSS`-safe).

---

## 7. Verification Scope
- Unit, sorting, router, and Node HTTP CRUD API tests (`npm test`) run against isolated temporary storage so real `data/` and `asset/` remain untouched during tests.
- Visual browser verification (headless Chrome across `1440px`, `820px`, and `500px`/`<=600px`) covering `#kelola`, `#kelola/tambah`, `+ Tambahkan Jenis Dokumentasi`, `#beranda` dynamic `05+` rows + horizontal drawer scroll + sort control, and `#semua-karya` dual filters.
- `R-02` zero-em-dash scan and `contrast-check.py` WCAG AA contrast verification.
