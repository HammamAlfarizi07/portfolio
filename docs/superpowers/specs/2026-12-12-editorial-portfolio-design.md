# Design Specification: Personal Editorial Portfolio (Version of mfathoriq.art)

## 1. Intent & Why
Build a personal editorial portfolio website inspired by `https://mfathoriq.art/`, keeping its signature minimalist Swiss-editorial layout, monochrome visual clarity, scroll-driven hero interaction, horizontal work carousel, detailed case studies, About page, and bilingual (`ID` / `EN`) experience. Because this will become the user's real portfolio later, all copy and visual assets will start as clearly marked Lorem Ipsum and placeholders stored in a centralized data file (`data/portfolio.js`) so the user can swap in real projects effortlessly.

## 2. Design Read & Antislop Dials
- **Design Read:** Personal editorial portfolio for potential clients and collaborators, in a Swiss-minimalist monochrome editorial style inspired by `https://mfathoriq.art/`, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.
- **ENERGY 3 (Bold):** Oversized `clamp(...)` editorial display typography (`<h1>` statement, case titles, and stacked contact links) paired with stark `#040707` on `#FFFFFF` contrast and sharp `1px` borders.
- **RHYTHM 3 (Asymmetric & Varied):** Each view and section uses a distinct layout composition:
  1. Sticky `200svh` scroll hero with inline expanding photo chips -> oversized stacked-link contact footer
  2. Filterable horizontal expanding project carousel
  3. 5-column Swiss grid case studies with 4-col metadata, hairline-divided process rows, and 2-col bordered media gallery
  4. Structured About profile with 5:4 portrait, numbered workflow steps, and client/tool directories
- **MOTION 3 (Pinned & Choreographed):** Scroll-coupled inline chip expansion inside the sticky hero stage, role hover/focus/tap preview strip, smooth horizontal carousel expansion (`1.3x` width on hover/focus), progressive hairline link sweep, and subtle view entry transition. All non-essential motion pauses or disables cleanly under `prefers-reduced-motion: reduce`, and animated media figures include a real Pause/Play toggle.

## 3. Goals, Non-Goals, and Anti-Goals
### Goals
- Faithfully capture the editorial layout, typography rhythm, 5-column Swiss grid, sharp `0px` radius, `1px` hairline borders, and interaction feel of `https://mfathoriq.art/`.
- Centralize all bilingual (`ID` and `EN`) content, roles, categories, works, case studies, and bio data into a single structured JS module (`data/portfolio.js`) for painless replacement later.
- Comply strictly with `antislop` in both phases (**DURING** build + **AFTER** numbered post-build audit in `anti-slop/audit-001-2026-12-12.md`).
- Work smoothly across desktop (`>= 1024px`), tablet (`601px - 1023px`), and mobile (`<= 600px`) viewports, keyboard-only navigation, and `prefers-reduced-motion`.

### Non-Goals
- No backend CMS, database, authentication, or admin dashboard.
- No 1:1 literal scraping/cloning of `mfathoriq.art`'s personal branding, proprietary fonts, or copyrighted project photos.
- No build pipeline or frontend framework overhead (no Vite/React/Webpack).

### Anti-Goals
- No AI-slop aesthetics: no blue-purple gradients, no decorative glows, no pill-shaped buttons/cards everywhere, no Lucide/sparkle/robot icon cliches, no fake testimonials, no fabricated statistics (`10K+`, `99%`), and no em dashes (`—`) anywhere in copy.
- No dead links (`href="#"` doing nothing) or hover-only traps unusable on touch/keyboard.
- No silent light-grey text failing WCAG AA `4.5:1` contrast.

## 4. Chosen Approach & Project Location
- **Approach:** Modular Static HTML + CSS + Vanilla JS with hash routing (`#beranda` / `#home`, `#semua-karya` / `#all-work`, `#tentang` / `#about`, `#case-<slug>`, `#kontak` / `#contact`) and centralized `data/portfolio.js`.
- **Target Project Directory:** `C:\Users\hamam\.gemini\antigravity\scratch\portfolio-editorial\`
- **File Structure:**
  - `index.html` (semantic landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`, `lang` dynamically synced, non-blocking font loading)
  - `styles/main.css` (design tokens, 5-column Swiss grid, responsive 3-state breakpoints, progressive blur header, reduced-motion overrides, focus indicators)
  - `data/portfolio.js` (single source of truth for `id` & `en` text, 4 placeholder roles, 4 categories with 12 placeholder works total, uniform internal case study schemas for all 12 items plus optional `externalUrl` field, About bio/services/steps/clients/tools)
  - `scripts/app.js` (hash router, `ID`/`EN` toggle preserving active view & hash, scroll-stage progress engine for inline hero chips, keyboard/hover/tap preview strip, pure-filter carousel with `overflow-x` + wheel/drag/step buttons, media play/pause toggles, accessible placeholder notice dialog, empty/loading/error states)
  - Self-contained geometric SVG placeholder media (`assets/placeholders/` or data-URI / crisp inline SVG files referenced via `<img>` with explicit `width`/`height` and `aspect-ratio`, using `#F3F4F4`, `#E3E4E4`, `#D8DADA`, and `#040707` editorial geometry so zero external image dependencies break offline or locally)

## 5. Visual Tokens & Palette Justification (Purpose-Gates)
- **Color Palette (`R-01`, `R-21`, `R-25`, `R-29`):**
  - `--bg: #FFFFFF` (pure editorial paper canvas; chosen intentionally as a fixed light theme matching `mfathoriq.art` so portfolio thumbnails/artwork act as the sole visual color focal points)
  - `--fg: #040707` (near-black ink & `1px` crisp structural borders; `20.22:1` contrast against `#FFFFFF`)
  - `--muted: #5C6161` (secondary labels, captions, metadata keys, index counters; verified `6.29:1` WCAG AA normal-text contrast against `#FFFFFF`)
  - `--dim-display: #737878` **[Builder Call]**: dimmed non-hovered display headline words in hero only, where font size is `>= 40px` large text (`4.48:1` comfortably passes `3.0:1` large-text AA while staying visually softer than `#040707`, replacing `#8E9393` which failed normal contrast)
  - `--line: #E3E4E4` (non-text structural hairline horizontal dividers between editorial rows)
  - `--surface-ph: #F3F4F4` (placeholder media background)
  - `--accent-ink: #040707` (single high-contrast ink accent used for solid interactive `PLAY/PAUSE` control, active focus rings, and hairline hover underline sweeps; zero neon/gradient accents)
- **Typography (`R-06`, `R-40`):**
  - Neo-grotesque sans-serif `"Plus Jakarta Sans"` loaded non-blocking with `display=swap` and clean fallback `"Helvetica Neue", Arial, sans-serif`, chosen for high-density editorial display legibility and tight negative display tracking (`-0.035em` to `-0.045em`) instead of generic AI defaults (`Inter`, `Space Grotesk`, `Geist`).
  - `tabular-nums` on counters (`01 / 12`, category indices) for vertical alignment.
- **Sharp Geometry & Dose Caps (`R-10`, `R-11`, `R-12`, `R-13`):**
  - `0px` border radius globally (cards, buttons, keyword tags, placeholders, modals).
  - `-1px` adjacent border collapse so adjacent bordered cards/gallery frames maintain a crisp `1px` line.
  - `backdrop-filter` progressive blur used **only** on `.nav-blur` top fixed header (`1` element, complying with `R-10`).
  - Zero decorative box shadows or glows (`R-12`, `R-13`).
- **Directional Arrows (`R-08`):**
  - `←` and `→` arrows appear exclusively on genuine spatial navigation cues (`← beranda` / `← home` back navigation, carousel next/prev controls, and `<Next Case> →` footer progression), never as decoration on general buttons.

## 6. Views, Content Placeholders, and Interactive Behavior

### A. Global Header, Footer Landmark & Bilingual Switcher
- Fixed top bar with progressive blur (`6` subtle masked strips behind top bar on Home/About/Case; clean solid/non-blurred header on All Work carousel).
- **Home alignment:** Navigation links aligned left on desktop (`Semua karya` / `All work`, `Tentang` / `About`, `Kontak` / `Contact`, `EN` / `ID`).
- **Subview alignment:** Left side shows contextual back link (`← beranda` / `← home`, or `← <kategori>` inside a case study); right side shows nav links with active state underlined.
- **Mobile navigation (`<= 760px`):** Collapses gracefully into a compact accessible menu trigger (`Menu`) with visible label + `aria-expanded` drawer (touch rows `>= 44px` tall, `Escape` to close, focus return to trigger) plus visible language toggle (`EN/ID`), avoiding cramped multi-line links.
- **Bilingual Switch (`ID` / `EN`):** Switches dictionary immediately, updates `<html lang>` and `<title>`, persists choice in `localStorage`, and maps the active hash route cleanly between languages (`#semua-karya/<cat>` <-> `#all-work/<cat>`, `#tentang` <-> `#about`, `#kontak` <-> `#contact`, `#case-<slug>` stays on the localized case study).
- **Footer Landmark `[Builder Call]`:** `<footer class="site-footer">` (`[Nama Anda], 2026`) lives inside the shared shell at the bottom of Home/Contact, Case Study, and About (and as a compact bottom status bar below the All Work carousel) so every view maintains complete HTML landmarks (`header`, `nav`, `main`, `footer` per `R-39`).

### B. Home (`#beranda` / `#home`) + Inline Contact (`#kontak` / `#contact`)
1. **Sticky Scroll Hero (`200svh` on desktop; `auto` stack on mobile `<= 760px` and `prefers-reduced-motion`):**
   - `<h1>` giant editorial statement using honest placeholder identity & roles:
     - ID: `Halo, saya [Nama Anda], [profesi utama placeholder]: [Peran 01] 03, [Peran 02] 03, [Peran 03] 03, dan [Peran 04] 03.`
     - EN: `Hello, I am [Your Name], [primary role placeholder]: [Role 01] 03, [Role 02] 03, [Role 03] 03, and [Role 04] 03.`
   - Role item counts (`03`, etc.) are computed dynamically from the actual array lengths in `data/portfolio.js` (`R-17`).
   - **Scroll-driven inline `.chip` placeholders (6-7 inline `<img>` placeholders):** At scroll top `0`, chips sit collapsed (`width: 0`); scrolling down the `200svh` hero stage smoothly grows them inline between words. Each `<img>` has explicit intrinsic `width`/`height`, `alt=""` (decorative inline visual), and `fetchpriority="high"` on the hero lead visual (`R-40`). Under `prefers-reduced-motion: reduce` or narrow mobile (`<= 760px`), chips display cleanly at a static readable proportion without scroll-hijacking.
   - **Interactive Role Preview Strip (`.strip`):**
     - Hovering or keyboard-focusing a role link on desktop dims non-active headline text (`#737878`) and reveals a fixed bottom preview strip showing 3 placeholder thumbnails for that category + category label (`[Peran 01] · 03 karya placeholder`).
     - Clicking/tapping a role navigates directly to `#semua-karya/<category>` on desktop, or toggles a dismissible preview bar with `Lihat kategori →` and `Tutup` button (`Escape` closes) on touch devices (`hover: none`) so mobile users never hit a hover-only trap (`R-03`, `R-32`).
2. **Inline Contact & Footer (`#kontak` / `#contact`) `[Builder Call]`:**
   - Positioned inline below the hero on Home (matching `mfathoriq.art`). Navigating to `#kontak` / `#contact` from any view (including About's `Mari bekerja sama →` or the top nav) mounts Home, scrolls smoothly to `#kontak`, and moves focus to the `#kontak` heading for keyboard/screen-reader usability.
   - Section `<h2>`: `Mari bekerja sama` / `Let's work together`.
   - Oversized stacked links (`.big-links`):
     - `[Instagram @placeholder]` (opens an accessible "Placeholder Link Notice" modal showing which field in `data/portfolio.js` to replace, closable with `Escape` and `Close` button, avoiding dead `href="#"` controls `R-26`)
     - `[Behance / Link Placeholder]` (opens the same accessible placeholder notice modal)
     - `email@placeholder.example` (`mailto:email@placeholder.example` paired with an accessible `[Salin Email]` / `[Copy Email]` button showing instant copied feedback)
   - Brief lead paragraph (Lorem Ipsum placeholder text explaining collaboration availability).

### C. All Work (`#semua-karya` / `#all-work`, `#semua-karya/<category>`)
- **Pure Category Filter Bar (`.wcats`) [User Confirmed - Opsi B]:**
  - Displays `Semua` (`All`, `12`) plus the 4 placeholder categories with live counts (`[Kategori 01] 03` .. `[Kategori 04] 03`).
  - Clicking a category filters `.wtrack` so **only matching cards** render, updates the URL hash (`#semua-karya/<category>`), and highlights the active filter with an underline and `aria-pressed="true"` / active state.
- **Horizontal Carousel Track (`.works` / `.wtrack`) [Builder Call]:**
  - Implemented as a **viewport-locked native `overflow-x` container** (instead of vertical `translateX` sticky scroll) with smooth mouse-wheel-to-horizontal mapping, drag-to-scroll, accessible `←` / `→` scroll step buttons (shown/enabled automatically only when content overflows the track width), and native `Tab` focus scroll-into-view.
  - Cards share `1px` crisp borders (`margin-left: -1px`) and expand smoothly (`1.3x` width) on hover/focus on desktop without altering document height.
  - On narrow mobile (`<= 760px`), cards reflow cleanly into stacked full-width single-column cards (`R-03`, `antislop-layoutmobile`).
  - **Uniform Case Routing [User Confirmed - Opsi B]:** All 12 placeholder cards open uniform internal `#case-<slug>` case studies (while `data/portfolio.js` supports an optional `externalUrl` property if the user later wants any item to point externally).
- **UI States (`R-27`):**
  - **Empty state:** When filtering yields 0 works (e.g., an empty category or `#semua-karya/kosong`), displays an honest empty explanation + `Tampilkan semua karya` (`Show all works`) action button.
  - **Loading state:** Explicit accessible loading banner (`Memuat karya...` / `Loading works...`) during view transitions or simulated async placeholder fetch hook.
  - **Error state:** Clear recovery view for invalid hashes (e.g. `#case-tidak-ada`) with `← Kembali ke Semua Karya` action button.

### D. Case Study View (`#case-<slug>`)
- Top bar (`← <category>` + `01 / 12` counter across the full sequence, or active filtered index).
- Giant `<h1>` title (Lorem Ipsum project title).
- 4-column hairline-bordered metadata grid (`.case-meta`): `Kategori`/`Category`, `Tahun`/`Year` (`[Tahun Placeholder]`), `Peran`/`Role` (`[Peran Placeholder]`), `Status` (`[Placeholder]`).
- Lead section (`<h2>` `Tentang karya ini` / `About this work` + Lorem Ipsum overview).
- Opening placeholder gallery (`.vgal` / `.hgal` scrollable strip with explicit dimensions).
- `Proses` (`Process`) 5-column hairline-divided rows (`Kebutuhan`/`The brief`, `Riset dan ide`/`Research and idea`, `Kata kunci`/`Keywords` rendered as rectangular `1px`-bordered tags).
- Remaining 2-column gallery (`.vgal-rest` / `.vrow`) containing geometric SVG placeholders (`width`/`height`, `aspect-ratio`) plus an interactive **animated motion placeholder card** with a working `PAUSE` / `PLAY` button (`aria-pressed`, respects `prefers-reduced-motion` `R-39`).
- Bottom progression bar: `← beranda` (`← home`) on left, oversized `<Next Case Title> →` on right cycling through all 12 placeholder case studies.

### E. About View (`#tentang` / `#about`)
- Giant `<h1>`: `Tentang` / `About`.
- 5-column lead row (`.ab-lead`): 3-column Lorem Ipsum intro bio + 2-column `5:4` bordered `[FOTO PROFIL]` placeholder.
- Hairline-divided structured rows (`.case-proc`):
  - `Cerita singkat` (`Short story`): Lorem Ipsum paragraphs.
  - `Layanan` (`Services`): 4 placeholder service lines (`[Layanan 01]` .. `[Layanan 04]`).
  - `Cara saya bekerja` (`How I work`): 4 numbered principles (`01` .. `04` with `decimal-leading-zero`) written in concise Lorem Ipsum.
  - `Klien dan kolaborasi` (`Clients & collaborations`): 2-column grid of 4 honest placeholder partner cards (`[Klien Placeholder 01]` .. `[Klien Placeholder 04]`, never fake real-sounding companies `R-18`, `R-38`).
  - `Perangkat` (`Tools`): list of placeholder tool slots (`[Tool 01]` .. `[Tool 06]`).
- Bottom progression bar: `← beranda` (`← home`) on left, `Mari bekerja sama →` (`Let's work together →`) on right linking to `#kontak`.

## 7. Left to the Builder (Reasonable Defaults)
- Exact spacing scale (`clamp(...)` fluid values) and 3-state responsive layout tuning (`>= 1024px` desktop, `601px - 1023px` intermediate tablet, `<= 600px` mobile stack per `antislop-layoutmobile`).
- Exact monochrome geometric SVG placeholder compositions (unique visual rhythm per placeholder item so cards in carousel and strip thumbnails are visually distinct while unmistakably remaining placeholders).
- Full interactive verification via browser (`R-35`) across all views, pure category filtering, all 12 case studies, `ID`/`EN`, mobile/tablet/desktop widths, keyboard Tab/Enter/Escape, `antislop` Delivery Gate, and formal post-build audit in `anti-slop/audit-001-2026-12-12.md`.
