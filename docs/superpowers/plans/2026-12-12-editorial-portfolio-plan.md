# Personal Editorial Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a bilingual (`ID` and `EN`) personal editorial portfolio website inspired by `https://mfathoriq.art/` using Lorem Ipsum copy, honest geometric SVG placeholders, pure category filtering, uniform internal case studies, and full `antislop` compliance in both build and post-build audit phases.

**Architecture:** Modular static HTML + CSS + ES-module Vanilla JS (`index.html`, `styles/main.css`, `data/portfolio.js`, `scripts/placeholders.js`, `scripts/router.js`, `scripts/app.js`) centered on a single bilingual data dictionary and hash router (`#beranda`/`#home`, `#semua-karya`/`#all-work`, `#tentang`/`#about`, `#case-<slug>`, `#kontak`/`#contact`). Automated structural, routing, data-integrity, and accessibility tests run in `node --test`, followed by live desktop/tablet/mobile browser verification and a formal post-build audit report.

**Tech Stack:** HTML5, CSS3 (fluid `clamp()`, 5-column Swiss grid, `0px` radius, `prefers-reduced-motion`), Vanilla JavaScript ES Modules, Node.js 24 (`node --test`), Python 3 (`http.server` + `contrast-check.py`), Git.

**Spec:** `docs/superpowers/specs/2026-12-12-editorial-portfolio-design.md`

## Global Constraints

- Zero em dashes (`—` or ` -- `) in any user-facing copy, UI labels, or placeholder text (`R-02`).
- Fixed monochrome paper palette: `--bg: #FFFFFF`, `--fg: #040707` (`20.22:1`), `--muted: #5C6161` (`6.29:1` AA normal text), `--dim-display: #737878` (only on `>= 40px` display text, `4.48:1 >= 3.0`), `--line: #E3E4E4`, `--surface-ph: #F3F4F4` (`R-25`, `R-29`).
- Sharp `0px` border radius globally; `backdrop-filter` progressive blur limited to `.nav-blur` (1 element, `R-10`); zero decorative shadows or glows (`R-12`, `R-13`).
- Directional arrows (`←`, `→`) allowed strictly for genuine spatial navigation (`← beranda`, carousel step buttons, `<Next Case> →`, `Mari bekerja sama →`, `R-08`).
- Every text, role, stat, image, and client entry uses honest placeholders or Lorem Ipsum; counts are dynamically computed from arrays (`R-17`, `R-18`, `R-23`, `R-38`).
- Every control uses native HTML (`<button>`, `<a href>`), shows `cursor: pointer`, meets `>= 44px` tap targets on touch/mobile, supports Tab/Enter/Space/Escape with visible `:focus-visible`, and has real behavior (`R-03`, `R-24`, `R-26`, `R-32`, `R-39`).
- Every `<img>` and media frame declares intrinsic `width`/`height` and `aspect-ratio`, with `fetchpriority="high"` on the lead hero media (`R-40`).
- Three continuous responsive layout states: desktop (`>= 1024px`), tablet (`601px - 1023px`), mobile (`<= 600px`) with zero horizontal overflow (`R-03`, `antislop-layoutmobile`).
- All 12 placeholder works open uniform internal `#case-<slug>` studies, and `.wcats` acts as a pure category filter (`Semua`/`All` + 4 categories).

## Review Focus

- **Unknown or empty hash routes (`#case-unknown`, `#semua-karya/kosong`)**: Must display explicit error or empty UI states with working recovery buttons rather than blank containers (`R-27`), pinned in Task 2 and Task 4.
- **Bilingual switch (`ID` <-> `EN`) while deep-linked (`#semua-karya/kategori-02`, `#case-karya-05`, `#tentang`, `#kontak`)**: Must translate UI strings, `<html lang>`, `<title>`, and the current hash without losing active view or filter state, pinned in Task 2 and Task 4.
- **Hero role preview strip on touch and keyboard devices (`hover: none` or `Tab` + `Enter`/`Space`)**: Must never be hover-only; keyboard focus/Enter and mobile tap must open/toggle preview strip with `Escape` dismissal and category navigation, pinned in Task 4 and Task 5.
- **Filtered carousel overflow vs non-overflow (`3` cards vs `12` cards, tablet/mobile collapse)**: When filtered cards fit the viewport on desktop, step buttons must disable cleanly and mobile `<= 600px` must stack cleanly with zero horizontal page overflow, pinned in Task 3, Task 4, and Task 5.
- **Contrast and reduced-motion (`--dim-display` scope, `PLAY/PAUSE` motion card, `prefers-reduced-motion`)**: Dimmed color `#737878` must never apply to small labels (`< 18px`), animated placeholder card must toggle cleanly between Play/Pause (`aria-pressed`), and `prefers-reduced-motion: reduce` must disable scroll/loop animation, pinned in Task 3, Task 4, and Task 5.

---

### Task 1: Project Initialization, Centralized Bilingual Data & Placeholder SVG Engine

**Files:**
- Create: `package.json`
- Create: `data/portfolio.js`
- Create: `scripts/placeholders.js`
- Create: `tests/portfolio.test.mjs`

**Interfaces:**
- Produces in `data/portfolio.js`:
  - `export const PORTFOLIO_DATA`: `{ languages: ['id', 'en'], ui: { id, en }, categories: CategoryItem[], works: WorkItem[], about: { id, en }, contact: { id, en }, heroChips: HeroChipSpec[] }`
  - `export function getCategoryCounts(works: WorkItem[]): Record<string, number>`
- Produces in `scripts/placeholders.js`:
  - `export function buildPlaceholderSvg(options: { id: string, label: string, ratioWidth: number, ratioHeight: number, variant: number }): string`
  - `export function buildPlaceholderDataUri(options: { id: string, label: string, ratioWidth: number, ratioHeight: number, variant: number }): string`

- [ ] **Step 1: Initialize project package & git baseline inside `portfolio-editorial`**

Run inside `C:\Users\hamam\.gemini\antigravity\scratch\portfolio-editorial`:
```powershell
git init
```
Create minimal `package.json` with `{ "name": "portfolio-editorial", "private": true, "type": "module", "scripts": { "test": "node --test tests/*.test.mjs" } }`.

- [ ] **Step 2: Write the failing unit tests in `tests/portfolio.test.mjs`**

Test assertions to write:
1. `PORTFOLIO_DATA` defines `id` and `en` dictionaries in `ui`, `about`, and `contact`, `4` categories, `12` works (`3` per category), and `7` `heroChips`.
2. Every work item carries localized `id` and `en` case-study fields (`title`, `year`, `roleLabel`, `status`, `aboutHeading`, `overview`, `brief`, `research`, `keywords`, `gallery` with `>= 3` items and at least `1` `motion: true` item) plus optional `externalUrl: null`.
3. `getCategoryCounts(PORTFOLIO_DATA.works)` equals `{ 'kategori-01': 3, 'kategori-02': 3, 'kategori-03': 3, 'kategori-04': 3 }` (matching dynamic count rule `R-17`).
4. Recursive scan across all strings inside `PORTFOLIO_DATA` asserts zero em dash characters (`\u2014`) and zero ` -- ` sequences (`R-02`), and verifies placeholder labels exist rather than fabricated real metrics.
5. `buildPlaceholderSvg` and `buildPlaceholderDataUri` return valid `<svg ... viewBox="0 0 W H">` markup and `data:image/svg+xml` strings containing the item `label` and unique geometry across variants `0..11`.

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL with module not found (`Cannot find module '../data/portfolio.js'`).

- [ ] **Step 4: Implement `scripts/placeholders.js` and `data/portfolio.js`**

- `scripts/placeholders.js`: deterministic monochrome editorial SVG generator (`#F3F4F4` surface, `#E3E4E4` hairline grid lines, `#040707` geometric motifs varied by `variant % 6`, crisp uppercase label text at bottom-left, clean XML escaping, no scripts inside SVG).
- `data/portfolio.js`: bilingual (`id`/`en`) UI strings (`Semua karya`/`All work`, `Tentang`/`About`, `Kontak`/`Contact`, hero statement template tokens, contact block, placeholder modal copy, empty/loading/error copy), 4 clearly labeled placeholder categories (`[Kategori 01]` .. `[Kategori 04]` or clean `[Peran 01]` .. `[Peran 04]` descriptors with Lorem Ipsum descriptions), 12 distinct placeholder works (`karya-01` .. `karya-12`) with rich Lorem Ipsum editorial case studies, and About bio/services/4 principles/4 placeholder clients/6 placeholder tool slots.

- [ ] **Step 5: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS (all Task 1 tests green).
```powershell
git add package.json data/portfolio.js scripts/placeholders.js tests/portfolio.test.mjs
git commit -m "feat: add bilingual portfolio data and monochrome SVG placeholder engine"
```

---

### Task 2: Bilingual Hash Router & Pure Category Filter Logic

**Files:**
- Create: `scripts/router.js`
- Modify: `tests/portfolio.test.mjs`

**Interfaces:**
- Consumes: `PORTFOLIO_DATA` (`categories`, `works`) from `../data/portfolio.js`
- Produces in `scripts/router.js`:
  - `export function normalizeLanguage(lang: string | null | undefined): 'id' | 'en'`
  - `export function parseHashRoute(hash: string, lang: 'id' | 'en', data: typeof PORTFOLIO_DATA): { view: 'home' | 'contact' | 'work' | 'about' | 'case' | 'error', category: string | null, slug: string | null, workIndex: number, totalWorks: number }`
  - `export function buildHash(route: { view: string, category?: string | null, slug?: string | null }, lang: 'id' | 'en', data: typeof PORTFOLIO_DATA): string`
  - `export function translateHash(hash: string, targetLang: 'id' | 'en', data: typeof PORTFOLIO_DATA): string`
  - `export function filterWorksByCategory(works: WorkItem[], categorySlug: string | null): WorkItem[]`
  - `export function getAdjacentCase(works: WorkItem[], slug: string): { current: WorkItem | null, next: WorkItem | null, index: number, total: number }`

- [ ] **Step 1: Add failing tests for routing, translation, filtering, and edge cases in `tests/portfolio.test.mjs`**

Test assertions to write:
1. Empty hash `""`, `"#"`, `"#beranda"`, `"#home"` resolve to `{ view: 'home' }`; `"#kontak"` and `"#contact"` resolve to `{ view: 'contact' }`.
2. `"#semua-karya"` / `"#all-work"` resolve to `{ view: 'work', category: null }`; `"#semua-karya/kategori-02"` and `"#all-work/category-02"` resolve to `{ view: 'work', category: 'kategori-02' }` (canonical category id).
3. `"#semua-karya/kosong"` / `"#all-work/empty"` resolve to `{ view: 'work', category: 'kosong' }` and `filterWorksByCategory(..., 'kosong')` returns `[]` (pinning the `R-27` empty-state route).
4. Unknown case slug `"#case-tidak-ada"` resolves to `{ view: 'error', slug: 'tidak-ada' }` (pinning the `R-27` error-state route).
5. `translateHash('#semua-karya/kategori-02', 'en', PORTFOLIO_DATA)` returns `'#all-work/category-02'`, and `translateHash('#tentang', 'en', PORTFOLIO_DATA)` returns `'#about'`, and `translateHash('#case-karya-05', 'en', PORTFOLIO_DATA)` preserves `'#case-karya-05'`.
6. `getAdjacentCase(PORTFOLIO_DATA.works, 'karya-12').next.slug` wraps cleanly to `'karya-01'` with `index: 11, total: 12`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL with missing `scripts/router.js`.

- [ ] **Step 3: Implement `scripts/router.js`**

Implement deterministic pure functions mapping Indonesian and English route prefixes (`#beranda`/`#home`, `#kontak`/`#contact`, `#semua-karya`/`#all-work`, `#tentang`/`#about`, `#case-<slug>`) and canonical category slugs (`idSlug` <-> `enSlug` <-> internal `id`) cleanly with zero DOM dependencies.

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS (all Task 1 + Task 2 tests green).
```powershell
git add scripts/router.js tests/portfolio.test.mjs
git commit -m "feat: add bilingual hash router and pure category filter logic"
```

---

### Task 3: Semantic HTML Shell & Swiss Editorial CSS System

**Files:**
- Create: `index.html`
- Create: `styles/main.css`
- Modify: `tests/portfolio.test.mjs`

**Interfaces:**
- Consumes: `scripts/app.js` (loaded with `<script type="module" src="./scripts/app.js" defer></script>`)
- Produces: Semantic HTML landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer class="site-footer">`, `<dialog>` placeholder notice modal, live-region announcer `[aria-live="polite"]`) and complete CSS architecture (`styles/main.css`) matching all visual tokens, 3 responsive states, progressive blur, and `antislop` rules.

- [ ] **Step 1: Add failing HTML/CSS static compliance & contrast tests in `tests/portfolio.test.mjs`**

Test assertions to write:
1. `index.html` contains `lang="id"`, skip-to-content `<a href="#main-content">`, `<header>`, `<nav>`, `<main id="main-content">`, `<footer class="site-footer">`, non-blocking font stylesheet without blocking head scripts, and `<meta name="viewport">` without `user-scalable=no` or `maximum-scale=1` (`R-39`, `R-40`).
2. `styles/main.css` defines `--bg: #FFFFFF`, `--fg: #040707`, `--muted: #5C6161`, `--dim-display: #737878`, `--line: #E3E4E4`, `--surface-ph: #F3F4F4`, sets `border-radius: 0` cleanly, assigns `cursor: pointer` to interactive controls in the base layer (`R-39`), defines `:focus-visible` without naked `outline: none` (`R-32`), includes `@media (prefers-reduced-motion: reduce)` overrides (`R-39`), defines 3 layout states (`@media (max-width: 1023px)` and `@media (max-width: 600px)`) with `>= 44px` tap targets on mobile (`R-03`), and restricts `backdrop-filter` strictly to `.nav-blur` (`R-10`).
3. Verify `--dim-display` appears ONLY on `.statement.is-dimmed` (`>= 40px` hero headline), never on body/label/counter classes (`R-25`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL (`ENOENT` on `index.html` and `styles/main.css`).

- [ ] **Step 3: Create `index.html` and `styles/main.css`**

Key CSS implementation details:
- Non-blocking Google Font `"Plus Jakarta Sans"` (`preconnect` + `display=swap` fallback `"Helvetica Neue", Arial, sans-serif`).
- `.nav-blur` 6-layer progressive mask behind fixed top header (disabled when `body[data-view="work"]`).
- `.home` sticky `200svh` hero stage on desktop (`> 600px` and `prefers-reduced-motion: no-preference`), collapsing to natural `auto` height on `<= 600px` and `prefers-reduced-motion: reduce`.
- `.statement` giant fluid `clamp(36px, min(6.2vw, 10svh), 120px)` display type with `.chip` inline images (`width: calc(var(--chip-progress, 0) * var(--chip-w))`, `aspect-ratio: 4 / 3`, `border: 1px solid var(--fg)`).
- `.strip` fixed bottom preview strip (desktop hover/focus) and accessible dismissible bottom sheet on touch/small screens.
- `.works` viewport-locked `overflow-x: auto` horizontal carousel on `> 600px` (hidden scrollbar visually, smooth wheel/step/focus scroll) with `.wc` cards expanding smoothly (`width` transition `1.3x` on hover/focus) and `-1px` border overlap; collapsing to stacked vertical cards on `<= 600px`.
- 5-column `.grid5` Swiss layout (`1024px+`) adapting to 2-column / structured intermediate grid on `601px - 1023px` and single column on `<= 600px`.
- `.case-meta` 4-col hairline grid, `.case-proc` hairline-divided rows, `.kw` sharp bordered keyword tags, `.vrow` 2-column gallery with `.vbtn` Play/Pause control.
- `.big-links` oversized contact links with smooth underline sweep (`background-size` transition) and copy-email action button (`>= 44px`).

- [ ] **Step 4: Run `npm test` + `contrast-check.py` and commit**

Run:
```powershell
npm test
python C:\Users\hamam\.gemini\config\skills\antislop-human\contrast-check.py "#040707" "#FFFFFF"
python C:\Users\hamam\.gemini\config\skills\antislop-human\contrast-check.py "#5C6161" "#FFFFFF"
python C:\Users\hamam\.gemini\config\skills\antislop-human\contrast-check.py "#737878" "#FFFFFF"
```
Expected: `npm test` PASS; `#040707` and `#5C6161` PASS normal text (`>= 4.5:1`), `#737878` PASSES large text (`4.48 >= 3.0`).
```powershell
git add index.html styles/main.css tests/portfolio.test.mjs
git commit -m "feat: add semantic HTML shell and Swiss editorial CSS design system"
```

---

### Task 4: Interactive View Renderers, Scroll Choreography & Accessibility Wiring

**Files:**
- Create: `scripts/app.js`
- Modify: `tests/portfolio.test.mjs`

**Interfaces:**
- Consumes:
  - `PORTFOLIO_DATA`, `getCategoryCounts` (`data/portfolio.js`)
  - `buildPlaceholderDataUri` (`scripts/placeholders.js`)
  - `normalizeLanguage`, `parseHashRoute`, `buildHash`, `translateHash`, `filterWorksByCategory`, `getAdjacentCase` (`scripts/router.js`)
- Produces in `scripts/app.js`:
  - `export function renderStatementMarkup(lang, data)`: builds hero `<h1>` with interactive role links/preview triggers and `<img>` inline chips (`fetchpriority="high"` on first visual chip, explicit `width`/`height`, `alt=""`).
  - `export function renderWorkGridMarkup(works, activeCategory, lang, data)`: renders pure-filtered cards or explicit `empty-state` markup with reset button.
  - `export function renderCaseStudyMarkup(work, index, total, lang, data)`: renders 4-col metadata, overview, process, keyword tags, 2-col gallery with `PLAY/PAUSE` animated motion figure (`aria-pressed`), and next-case progression.
  - `export function renderAboutMarkup(lang, data)`: renders `5:4` `[FOTO PROFIL]` placeholder, bio, services, numbered principles, placeholder client grid, tools, and `Mari bekerja sama →` link.
  - Auto-mounts SPA controller when `typeof document !== 'undefined'`.

- [ ] **Step 1: Add failing pure renderer & state-markup unit tests in `tests/portfolio.test.mjs`**

Test assertions to write:
1. `renderStatementMarkup('id', PORTFOLIO_DATA)` includes `fetchpriority="high"` on the hero lead chip image, dynamic counts matching `getCategoryCounts`, zero em dashes, and `<a href="#semua-karya/...">` role links paired with keyboard/touch preview triggers.
2. `renderWorkGridMarkup([], 'kosong', 'id', PORTFOLIO_DATA)` renders `.state-empty` with explicit explanation text and reset `<button data-action="reset-filter">`.
3. `renderWorkGridMarkup(PORTFOLIO_DATA.works.slice(0, 3), 'kategori-01', 'id', PORTFOLIO_DATA)` renders exactly `3` `.wc` cards pointing to `#case-...`.
4. `renderCaseStudyMarkup(PORTFOLIO_DATA.works[0], 0, 12, 'id', PORTFOLIO_DATA)` renders `.case-meta`, `.kw`, `<button ... data-action="toggle-motion" aria-pressed="true">` (with `PAUSE`/`PLAY` toggle semantics), and `<a href="#case-karya-02">`.
5. `renderAboutMarkup('en', PORTFOLIO_DATA)` renders `[PHOTO PLACEHOLDER]` / `[FOTO PROFIL]` `5:4` `<img>` with `width`/`height` + `alt`, `4` numbered steps, and `<a href="#contact">`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL (`Cannot find module '../scripts/app.js'`).

- [ ] **Step 3: Implement `scripts/app.js`**

Wire full client runtime behavior cleanly:
- Hash router + `popstate`/`hashchange` listener + explicit brief loading status (`role="status"`, `aria-live="polite"`) cleared immediately on frame render (`R-27`).
- Bilingual toggle (`EN`/`ID`) updating `localStorage`, `<html lang>`, `<title>`, header links, back links, and preserved translated hash (`translateHash`).
- Scroll progress engine (`requestAnimationFrame` on scroll) computing `--chip-progress` smoothly within `.home` `200svh` sticky stage (bypassed cleanly under `prefers-reduced-motion: reduce` or mobile `<= 600px`).
- Role preview strip (`.strip`): opens on mouseenter/focusin on desktop; opens/toggles via explicit preview button on touch/mobile (`hover: none`) with `Lihat kategori →` + `Tutup`; `Escape` dismisses strip and restores focus.
- All Work horizontal carousel: wheel-to-`scrollLeft` mapping, pointer drag, `←` / `→` step buttons automatically disabled (`disabled` + `aria-disabled`) when track doesn't overflow (e.g. filtered 3 cards), native `Tab` focus scroll-into-view.
- Case study animated geometric SVG motion figure with `PAUSE` / `PLAY` toggle button (`aria-pressed`), respecting `prefers-reduced-motion`.
- Contact `#kontak` smooth scroll & heading focus on navigation from any view; `[Salin Email]` clipboard copy with visible & `aria-live` confirmation; accessible `<dialog>` modal for placeholder social links (`Escape` closes, returns focus to opener).
- Mobile navigation menu drawer (`Menu` trigger with `aria-expanded`, `Escape` closes, restores focus, `>= 44px` rows).

- [ ] **Step 4: Run tests to verify they pass and commit**

Run: `npm test`
Expected: PASS (all unit & markup checks green).
```powershell
git add scripts/app.js tests/portfolio.test.mjs
git commit -m "feat: implement interactive portfolio views, routing, motion controls, and a11y"
```

---

### Task 5: Live Browser Verification, Antislop Delivery Gate & Post-Build Audit

**Files:**
- Create: `anti-slop/audit-001-2026-12-12.md`
- Modify: any file in `styles/main.css`, `scripts/app.js`, `data/portfolio.js`, or `index.html` if live browser verification uncovers defects

**Interfaces:**
- Verifies live served output at `http://127.0.0.1:<port>/` across desktop (`1440x900`), tablet (`820x1024`), and mobile (`375x812`).

- [ ] **Step 1: Start local static HTTP server (`python -m http.server`) and inspect via `browser` subagent**

Verify every control and view in live Chromium:
1. Home (`#beranda`) at `y = 0` and mid-scroll (`~450px`) confirming inline `.chip` photo growth and progressive header blur.
2. Role hover/focus preview strip `.strip` appearing with thumbnails + `Escape` dismissal.
3. Clicking `#kontak` -> smooth scroll to Contact, `[Salin Email]` feedback, placeholder social link modal opening & closing with `Escape`.
4. Navigating to `#semua-karya` -> clicking category filters (pure filter reducing 12 cards down to 3, disabling overflow buttons cleanly), clicking `Semua` returning 12 cards, testing `#semua-karya/kosong` empty state + reset button, testing `#case-tidak-ada` error state + recovery button.
5. Opening `#case-karya-01` -> testing `PAUSE` / `PLAY` motion toggle (`aria-pressed`), navigating via next-case link to `#case-karya-02`.
6. Navigating to `#tentang` -> testing `Mari bekerja sama →` returning to Home `#kontak`.
7. Toggling `EN` / `ID` from `#tentang` and `#semua-karya/kategori-02` verifying hash translation (`#about`, `#all-work/category-02`) and `<html lang>`.
8. Checking Tablet (`820x1024`) and Mobile (`375x812`) for zero horizontal overflow (`scrollWidth <= innerWidth`), `>= 44px` tap targets, and working mobile `Menu` drawer.
9. Checking browser console = 0 errors and keyboard-only Tab/Enter/Escape navigation.

- [ ] **Step 2: Fix any visual, spacing, contrast, overflow, or interaction defect discovered**

Re-run `npm test` and re-verify fixed items in the browser after any edit.

- [ ] **Step 3: Execute formal `antislop` Delivery Gate + write post-build `after` audit (`anti-slop/audit-001-2026-12-12.md`)**

Compile all numbered findings (or explicit `PASS` verification items across Hard Gate, Purpose-Gate, Liveliness, Craftsmanship, Human, Layoutmobile, Copywriting) into `anti-slop/audit-001-2026-12-12.md` so the user has the exact numbered list per `antislop` `after` mode, commit final clean state.
```powershell
git add anti-slop/audit-001-2026-12-12.md
git commit -m "docs: add post-build antislop audit report"
```
