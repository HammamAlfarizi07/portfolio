import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PORTFOLIO_DATA, getCategoryCounts } from '../data/portfolio.js';
import { buildPlaceholderSvg, buildPlaceholderDataUri } from '../scripts/placeholders.js';
import {
  normalizeLanguage,
  parseHashRoute,
  buildHash,
  translateHash,
  filterWorksByCategory,
  getAdjacentCase
} from '../scripts/router.js';
import {
  renderHomeAndContactMarkup,
  renderIndexDrawerMarkup,
  renderWorkGridMarkup,
  renderCaseStudyMarkup,
  renderAboutMarkup,
  renderErrorMarkup
} from '../scripts/app.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSET_DIR = path.join(ROOT_DIR, 'asset');
const IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;

function collectStrings(value, out = []) {
  if (typeof value === 'string') {
    out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

function listAllImageAssets(dirPath) {
  const out = [];
  for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...listAllImageAssets(abs));
    } else if (entry.isFile() && IMAGE_EXT_RE.test(entry.name)) {
      const rel = path.relative(ROOT_DIR, abs).replaceAll('\\', '/');
      out.push(rel);
    }
  }
  return out.sort();
}

test('Task 1: PORTFOLIO_DATA provides bilingual dictionaries, 4 real design categories, 15 works, and user contact details', () => {
  assert.deepEqual(PORTFOLIO_DATA.languages, ['id', 'en']);
  assert.deepEqual(
    PORTFOLIO_DATA.categories.map((c) => c.id),
    ['desain-3d', 'desain-cover-buku', 'desain-logo', 'desain-sosial-media']
  );
  assert.equal(PORTFOLIO_DATA.works.length, 15);

  for (const lang of ['id', 'en']) {
    assert.ok(PORTFOLIO_DATA.ui[lang]?.nav?.allWork);
    assert.ok(PORTFOLIO_DATA.ui[lang]?.nav?.about);
    assert.ok(PORTFOLIO_DATA.ui[lang]?.nav?.contact);
    assert.ok(PORTFOLIO_DATA.ui[lang]?.homeIndex?.introRight);
    assert.ok(PORTFOLIO_DATA.ui[lang]?.homeIndex?.footnote);
    assert.ok(PORTFOLIO_DATA.about[lang]?.storyParagraphs?.length >= 2);
    assert.ok(PORTFOLIO_DATA.about[lang]?.services?.length === 4);
    assert.ok(PORTFOLIO_DATA.about[lang]?.principles?.length === 4);
    assert.ok(PORTFOLIO_DATA.about[lang]?.clients?.length === 4);
    assert.ok(PORTFOLIO_DATA.about[lang]?.tools?.length === 6);

    const contact = PORTFOLIO_DATA.contact[lang];
    assert.equal(contact?.email, 'masham.alfarizi@gmail.com');
    assert.ok(contact?.lead?.includes('Lorem ipsum'));
    const igLink = contact?.socialLinks?.find((item) => item.id === 'instagram');
    assert.equal(igLink?.label, 'Instagram @masham.alfrz');
    assert.equal(igLink?.url, 'https://www.instagram.com/masham.alfrz/');
  }

  for (const cat of PORTFOLIO_DATA.categories) {
    assert.ok(cat.subtitle?.id && cat.subtitle?.en);
    assert.ok(cat.yearRange && cat.yearRange.length > 0);
  }
});

test('Task 1: getCategoryCounts computes exact counts matching the uploaded assets per category', () => {
  const counts = getCategoryCounts(PORTFOLIO_DATA.works);
  assert.deepEqual(counts, {
    'desain-3d': 4,
    'desain-cover-buku': 2,
    'desain-logo': 2,
    'desain-sosial-media': 7
  });
});

test('Asset Integrity: every work references valid existing image files, excludes archives, and covers all uploaded images', () => {
  const referenced = new Set();

  for (const work of PORTFOLIO_DATA.works) {
    assert.match(work.slug, /^[a-z0-9-]+$/);
    assert.equal(work.externalUrl, null);
    assert.ok(typeof work.thumbSrc === 'string' && work.thumbSrc.startsWith('asset/'));
    assert.ok(Number.isInteger(work.thumbWidth) && work.thumbWidth > 0);
    assert.ok(Number.isInteger(work.thumbHeight) && work.thumbHeight > 0);
    assert.equal(IMAGE_EXT_RE.test(work.thumbSrc), true, `Non-image thumbSrc: ${work.thumbSrc}`);

    const thumbAbs = path.join(ROOT_DIR, work.thumbSrc);
    assert.equal(existsSync(thumbAbs), true, `Missing thumbSrc file on disk: ${work.thumbSrc}`);
    referenced.add(work.thumbSrc);

    assert.ok(Array.isArray(work.gallery) && work.gallery.length >= 1);
    for (const frame of work.gallery) {
      assert.equal(frame.motion, false);
      assert.ok(typeof frame.src === 'string' && frame.src.startsWith('asset/'));
      assert.equal(frame.src.toLowerCase().endsWith('.zip'), false);
      assert.equal(IMAGE_EXT_RE.test(frame.src), true, `Non-image gallery src: ${frame.src}`);
      assert.ok(Number.isInteger(frame.ratioWidth) && frame.ratioWidth > 0);
      assert.ok(Number.isInteger(frame.ratioHeight) && frame.ratioHeight > 0);

      const frameAbs = path.join(ROOT_DIR, frame.src);
      assert.equal(existsSync(frameAbs), true, `Missing gallery file on disk: ${frame.src}`);
      referenced.add(frame.src);
    }

    for (const lang of ['id', 'en']) {
      const loc = work.locales[lang];
      assert.ok(loc.title.length > 0);
      assert.ok(loc.year.length > 0);
      assert.ok(loc.roleLabel.length > 0);
      assert.ok(loc.status.length > 0);
      assert.ok(loc.aboutHeading.length > 0);
      assert.ok(loc.overview.includes('Lorem ipsum'));
      assert.ok(loc.brief.includes('Lorem ipsum'));
      assert.ok(loc.research.includes('Lorem ipsum'));
      assert.ok(Array.isArray(loc.keywords) && loc.keywords.length >= 2);
    }
  }

  const allImagesOnDisk = listAllImageAssets(ASSET_DIR);
  assert.equal(allImagesOnDisk.length, 75);
  for (const rel of allImagesOnDisk) {
    assert.equal(referenced.has(rel), true, `Uploaded asset image is not displayed in portfolio data: ${rel}`);
  }
});

test('Task 1: PORTFOLIO_DATA and HTML/CSS/JS contain zero em dashes or double-hyphen pauses (R-02)', () => {
  const strings = collectStrings(PORTFOLIO_DATA);
  assert.ok(strings.length > 100);
  for (const text of strings) {
    assert.equal(text.includes('\u2014'), false, `Unexpected em dash in: ${text}`);
    assert.equal(text.includes(' -- '), false, `Unexpected double hyphen in: ${text}`);
  }
  for (const relPath of ['index.html', 'scripts/app.js', 'styles/main.css']) {
    const content = readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    assert.equal(content.includes('\u2014'), false, `Unexpected em dash in ${relPath}`);
  }
});

test('Task 1: placeholder SVG generator still supports fallback/about portrait without errors', () => {
  const svgA = buildPlaceholderSvg({
    id: 'about-portrait',
    label: 'FOTO PROFIL 5:4 PLACEHOLDER',
    ratioWidth: 800,
    ratioHeight: 640,
    variant: 3
  });
  const svgB = buildPlaceholderSvg({
    id: 'test-escaped',
    label: 'PLACEHOLDER <02>',
    ratioWidth: 800,
    ratioHeight: 600,
    variant: 1
  });

  assert.ok(svgA.startsWith('<svg '));
  assert.ok(svgA.includes('viewBox="0 0 800 640"'));
  assert.ok(svgB.includes('PLACEHOLDER &lt;02&gt;'));
  assert.notEqual(svgA, svgB);

  const uri = buildPlaceholderDataUri({
    id: 'about-portrait',
    label: 'FOTO PROFIL 5:4 PLACEHOLDER',
    ratioWidth: 800,
    ratioHeight: 640,
    variant: 3
  });
  assert.ok(uri.startsWith('data:image/svg+xml;charset=utf-8,'));
});

test('Task 2: normalizeLanguage defaults unknown codes to id', () => {
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage('EN'), 'en');
  assert.equal(normalizeLanguage('id'), 'id');
  assert.equal(normalizeLanguage('fr'), 'id');
  assert.equal(normalizeLanguage(null), 'id');
});

test('Task 2: parseHashRoute resolves home, contact, about, work, real category slugs, empty, and error routes', () => {
  assert.equal(parseHashRoute('', 'id', PORTFOLIO_DATA).view, 'home');
  assert.equal(parseHashRoute('#beranda', 'id', PORTFOLIO_DATA).view, 'home');
  assert.equal(parseHashRoute('#home', 'en', PORTFOLIO_DATA).view, 'home');
  assert.equal(parseHashRoute('#kontak', 'id', PORTFOLIO_DATA).view, 'contact');
  assert.equal(parseHashRoute('#contact', 'en', PORTFOLIO_DATA).view, 'contact');
  assert.equal(parseHashRoute('#tentang', 'id', PORTFOLIO_DATA).view, 'about');
  assert.equal(parseHashRoute('#about', 'en', PORTFOLIO_DATA).view, 'about');

  assert.deepEqual(parseHashRoute('#semua-karya', 'id', PORTFOLIO_DATA), {
    view: 'work',
    category: null,
    slug: null,
    workIndex: -1,
    totalWorks: 15
  });
  assert.deepEqual(parseHashRoute('#all-work/book-cover-design', 'en', PORTFOLIO_DATA), {
    view: 'work',
    category: 'desain-cover-buku',
    slug: null,
    workIndex: -1,
    totalWorks: 15
  });
  assert.deepEqual(parseHashRoute('#semua-karya/kosong', 'id', PORTFOLIO_DATA), {
    view: 'work',
    category: 'kosong',
    slug: null,
    workIndex: -1,
    totalWorks: 15
  });
  assert.deepEqual(parseHashRoute('#case-cover-laporan-praktikum', 'id', PORTFOLIO_DATA), {
    view: 'case',
    category: 'desain-cover-buku',
    slug: 'cover-laporan-praktikum',
    workIndex: 4,
    totalWorks: 15
  });
  assert.deepEqual(parseHashRoute('#case-tidak-ada', 'id', PORTFOLIO_DATA), {
    view: 'error',
    category: null,
    slug: 'tidak-ada',
    workIndex: -1,
    totalWorks: 15
  });
  assert.deepEqual(parseHashRoute('#halaman-asal', 'id', PORTFOLIO_DATA), {
    view: 'error',
    category: null,
    slug: 'halaman-asal',
    workIndex: -1,
    totalWorks: 15
  });
});

test('Task 2: translateHash preserves deep routes and real category filters across ID and EN', () => {
  assert.equal(translateHash('#semua-karya/desain-3d', 'en', PORTFOLIO_DATA), '#all-work/3d-design');
  assert.equal(translateHash('#all-work/logo-design', 'id', PORTFOLIO_DATA), '#semua-karya/desain-logo');
  assert.equal(translateHash('#semua-karya/desain-sosial-media', 'en', PORTFOLIO_DATA), '#all-work/social-media-design');
  assert.equal(translateHash('#semua-karya/kosong', 'en', PORTFOLIO_DATA), '#all-work/empty');
  assert.equal(translateHash('#all-work/empty', 'id', PORTFOLIO_DATA), '#semua-karya/kosong');
  assert.equal(translateHash('#tentang', 'en', PORTFOLIO_DATA), '#about');
  assert.equal(translateHash('#contact', 'id', PORTFOLIO_DATA), '#kontak');
  assert.equal(translateHash('#case-cover-laporan-praktikum', 'en', PORTFOLIO_DATA), '#case-cover-laporan-praktikum');
  assert.equal(buildHash({ view: 'work', category: 'desain-sosial-media' }, 'en', PORTFOLIO_DATA), '#all-work/social-media-design');
});

test('Task 2: filterWorksByCategory filters real categories strictly and getAdjacentCase wraps cleanly', () => {
  assert.equal(filterWorksByCategory(PORTFOLIO_DATA.works, null).length, 15);
  const covers = filterWorksByCategory(PORTFOLIO_DATA.works, 'desain-cover-buku');
  assert.deepEqual(
    covers.map((w) => w.slug),
    ['cover-laporan-praktikum', 'cover-majalah-depan']
  );
  assert.deepEqual(filterWorksByCategory(PORTFOLIO_DATA.works, 'kosong'), []);

  const lastWork = PORTFOLIO_DATA.works[14];
  const firstWork = PORTFOLIO_DATA.works[0];
  const adj = getAdjacentCase(PORTFOLIO_DATA.works, lastWork.slug);
  assert.equal(adj.current?.slug, lastWork.slug);
  assert.equal(adj.next?.slug, firstWork.slug);
  assert.equal(adj.index, 14);
  assert.equal(adj.total, 15);
});

test('Task 3: index.html ships complete landmarks, skip link, safe viewport, and non-blocking scripts', () => {
  const html = readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html lang="id">/);
  assert.match(html, /<a class="skip-link" href="#main-content">/);
  assert.match(html, /<header\b[^>]*>/);
  assert.match(html, /<nav\b[^>]*aria-label=/);
  assert.match(html, /<main id="main-content"[^>]*>/);
  assert.match(html, /id="view-status"[^>]*class="sr-only"/);
  assert.match(html, /<footer class="site-footer"[^>]*>/);
  assert.match(html, /<dialog id="placeholder-modal"[^>]*>/);
  assert.equal(html.includes('aria-label="Tutup dialog"'), false);
  assert.equal(/user-scalable=no|maximum-scale=1/i.test(html), false);
  assert.match(html, /<script type="module" src="\.\/scripts\/app\.js(\?[^"]*)?"><\/script>/);
  assert.equal(html.includes('\u2014'), false);
});

test('Task 3: styles/main.css enforces palette contrast, object-fit contain for artwork, focus indicator, 3 breakpoints, and reduced motion', () => {
  const css = readFileSync(path.join(ROOT_DIR, 'styles/main.css'), 'utf8');

  assert.match(css, /--bg:\s*#FFFFFF/i);
  assert.match(css, /--fg:\s*#040707/i);
  assert.match(css, /--muted:\s*#5C6161/i);
  assert.match(css, /--line:\s*#E3E4E4/i);
  assert.match(css, /--surface-ph:\s*#F3F4F4/i);

  assert.match(css, /\.index-drawer-thumb img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(css, /\.wc-media img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(css, /\.vframe-media img\s*\{[^}]*object-fit:\s*contain/);

  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.match(css, /cursor:\s*pointer/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /@media\s*\(max-width:\s*1023px\)/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)/);
  assert.match(css, /\.contact-block\s*\{[^}]*scroll-margin-top:\s*var\(--nav-h\)/);

  const blurMatches = css.match(/backdrop-filter\s*:/g) || [];
  assert.ok(blurMatches.length >= 1 && blurMatches.length <= 2);

  const checker = 'C:\\Users\\hamam\\.gemini\\config\\skills\\antislop-human\\contrast-check.py';
  const fgOut = execFileSync('python', [checker, '#040707', '#FFFFFF'], { encoding: 'utf8' });
  const mutedOut = execFileSync('python', [checker, '#5C6161', '#FFFFFF'], { encoding: 'utf8' });
  assert.match(fgOut, /normal text \(4\.5:1\):\s*PASS/);
  assert.match(mutedOut, /normal text \(4\.5:1\):\s*PASS/);
});

test('Task 4: renderWorkGridMarkup renders encoded real asset thumbnails, disables drag, and handles empty state', () => {
  const emptyHtml = renderWorkGridMarkup([], 'kosong', 'id', PORTFOLIO_DATA);
  assert.match(emptyHtml, /class="state-panel state-empty"/);
  assert.match(emptyHtml, /Belum ada karya di kategori ini/);
  assert.match(emptyHtml, /data-action="reset-filter"/);

  const covers = filterWorksByCategory(PORTFOLIO_DATA.works, 'desain-cover-buku');
  const filteredHtml = renderWorkGridMarkup(covers, 'desain-cover-buku', 'id', PORTFOLIO_DATA);
  assert.equal((filteredHtml.match(/class="wc"/g) || []).length, 2);
  assert.match(filteredHtml, /class="wc-card-link"[^>]*draggable="false"/);
  assert.match(filteredHtml, /<img[^>]*draggable="false"/);
  assert.match(filteredHtml, /src="\.\/asset\/desain-cover-buku\/Cover%20Laporan%20Praktikum\.png"/);
  assert.match(filteredHtml, /width="595" height="842"/);
  assert.match(filteredHtml, /href="#case-cover-laporan-praktikum"/);
  assert.match(filteredHtml, /href="#case-cover-majalah-depan"/);
});

test('Task 4: renderCaseStudyMarkup renders real images with explicit aspect ratios and localization', () => {
  const booth = PORTFOLIO_DATA.works[0];
  const caseHtml = renderCaseStudyMarkup(booth, 0, 15, 'id', PORTFOLIO_DATA);
  assert.match(caseHtml, /<h1 class="page-title">Booth Design Tumb<\/h1>/i);
  assert.equal((caseHtml.match(/class="meta-cell"/g) || []).length, 4);
  assert.match(caseHtml, /class="kw"/);
  assert.match(caseHtml, /src="\.\/asset\/desain-3d\/Booth%20Design%20Tumb\/Render1\.png"/);
  assert.match(caseHtml, /style="aspect-ratio:\s*1920\s*\/\s*1080;"/);
  assert.match(caseHtml, /fetchpriority="high"/);
  assert.match(caseHtml, /loading="lazy"/);
  assert.match(caseHtml, /decoding="async"/);
  assert.match(caseHtml, /href="#case-meja-belajar"/);

  const ichipWork = PORTFOLIO_DATA.works.find((w) => w.slug === 'logo-kompetisi-ichip');
  assert.ok(ichipWork);
  assert.equal(ichipWork.gallery.length, 8);
  const ichipHtml = renderCaseStudyMarkup(ichipWork, 6, 15, 'id', PORTFOLIO_DATA);
  assert.match(ichipHtml, /src="\.\/asset\/desain-logo\/Logo%20Kompetisi%20I-CHIP\/0\.png"/);
  assert.match(ichipHtml, /style="aspect-ratio:\s*1620\s*\/\s*2025;"/);

  const ppkoLogoWork = PORTFOLIO_DATA.works.find((w) => w.slug === 'logo-program-studi-ppko-2025');
  assert.ok(ppkoLogoWork);
  assert.equal(ppkoLogoWork.gallery.length, 4);
  const ppkoLogoHtml = renderCaseStudyMarkup(ppkoLogoWork, 7, 15, 'id', PORTFOLIO_DATA);
  assert.match(ppkoLogoHtml, /Desain%20Grafis\.png/);
  assert.match(ppkoLogoHtml, /Penerbitan\.png/);
  assert.match(ppkoLogoHtml, /Teknik%20Industri%20Cetak%20Kemasan\.png/);
  assert.match(ppkoLogoHtml, /Teknologi%20Rekayasa%20Cetak%20dan%20Grafis%203%20Dimensi\.png/);

  const trisulaWork = PORTFOLIO_DATA.works.find((w) => w.slug === 'ppko-2026-trisula');
  assert.ok(trisulaWork);
  assert.equal(trisulaWork.gallery.length, 9);
  const trisulaHtml = renderCaseStudyMarkup(trisulaWork, 9, 15, 'en', PORTFOLIO_DATA);
  assert.match(trisulaHtml, /src="\.\/asset\/desain-sosial-media\/instagram-ppko-2026\/Apa%20itu%20TRISULA\/Apa%20Itu%20Trisula\.png"/);
  assert.match(trisulaHtml, /style="aspect-ratio:\s*2160\s*\/\s*2700;"/);

  const kuliahUmumWork = PORTFOLIO_DATA.works.find((w) => w.slug === 'teknologicetak-recap-kuliah-umum');
  assert.ok(kuliahUmumWork);
  assert.equal(kuliahUmumWork.gallery.length, 6);
  const kuliahUmumHtml = renderCaseStudyMarkup(kuliahUmumWork, 8, 15, 'id', PORTFOLIO_DATA);
  assert.match(kuliahUmumHtml, /Recap%20Kuliah%20Umum\/1\.png/);

  const feedWork = PORTFOLIO_DATA.works.find((w) => w.slug === 'porosfm-feed-reels');
  assert.ok(feedWork);
  const feedHtml = renderCaseStudyMarkup(feedWork, 14, 15, 'id', PORTFOLIO_DATA);
  assert.match(feedHtml, /class="vframe vframe-wide"/);
  assert.match(feedHtml, /Cover%20Reels%20-%20Kita%20Anak%20IT!%20\(1\)\.png/);

  const coverWork = PORTFOLIO_DATA.works.find((w) => w.slug === 'cover-laporan-praktikum');
  const coverEn = renderCaseStudyMarkup(coverWork, 4, 15, 'en', PORTFOLIO_DATA);
  assert.match(coverEn, /class="vrow vrow--single"/);
  assert.equal(coverEn.includes('Navigasi studi kasus'), false);

  const aboutEn = renderAboutMarkup('en', PORTFOLIO_DATA);
  assert.match(aboutEn, /<h1 class="page-title">About<\/h1>/);
  assert.match(aboutEn, /width="800" height="640" fetchpriority="high"/);
  assert.match(aboutEn, /class="story-columns"/);
  assert.match(aboutEn, /class="proc-row grid5 about-split-row"/);
  assert.match(aboutEn, /class="principles-rows"/);
  assert.equal((aboutEn.match(/class="principle-row grid5"/g) || []).length, 4);
  assert.match(aboutEn, /<span class="principle-num" aria-hidden="true">01<\/span>/);
  assert.match(aboutEn, /<span class="principle-rule" aria-hidden="true"><\/span>/);
  assert.equal((aboutEn.match(/class="client-card"/g) || []).length, 4);
  assert.match(aboutEn, /href="#contact"/);
  assert.equal(aboutEn.includes('Navigasi tentang'), false);

  const errorHtml = renderErrorMarkup('id', PORTFOLIO_DATA);
  assert.match(errorHtml, /Halaman atau studi kasus tidak ditemukan/);
  assert.match(errorHtml, /href="#semua-karya"/);
  assert.match(errorHtml, /href="#beranda"/);
});

test('Revision Layout 01: only Layout 01 exists (Layouts 02 and 03 removed cleanly)', () => {
  const js = readFileSync(path.join(ROOT_DIR, 'scripts/app.js'), 'utf8');
  const css = readFileSync(path.join(ROOT_DIR, 'styles/main.css'), 'utf8');
  const dataFile = readFileSync(path.join(ROOT_DIR, 'data/portfolio.js'), 'utf8');

  assert.equal(js.includes('layout-switcher'), false);
  assert.equal(js.includes('split-40-60'), false);
  assert.equal(js.includes('editorial-grid'), false);
  assert.equal(css.includes('split-40-60'), false);
  assert.equal(css.includes('editorial-grid'), false);
  assert.equal(dataFile.includes('homeLayouts'), false);
});

test('Revision Layout 01: renders 4 category rows with encoded real artwork previews and user Instagram + Email links', () => {
  const homeIdHtml = renderHomeAndContactMarkup('id', PORTFOLIO_DATA);
  assert.match(homeIdHtml, /class="home-layout-01"/);
  assert.equal((homeIdHtml.match(/class="index-row"/g) || []).length, 4);
  assert.equal((homeIdHtml.match(/class="index-row-drawer"/g) || []).length, 4);
  assert.match(homeIdHtml, /fetchpriority="high"/);
  assert.equal(homeIdHtml.includes('index-preview-btn'), false);
  assert.equal(homeIdHtml.includes('index-drawer-close'), false);
  assert.equal(homeIdHtml.includes('aria-expanded'), false);
  assert.match(homeIdHtml, /id="drawer-desain-3d"[^>]*aria-hidden="true"/);
  assert.match(homeIdHtml, /id="kontak"/);

  assert.match(
    homeIdHtml,
    /<a class="big-link" href="https:\/\/www\.instagram\.com\/masham\.alfrz\/" target="_blank" rel="noopener noreferrer">Instagram @masham\.alfrz<\/a>/
  );
  assert.match(homeIdHtml, /<a class="big-link" href="mailto:masham\.alfarizi@gmail\.com">masham\.alfarizi@gmail\.com<\/a>/);
  assert.equal(homeIdHtml.includes('Behance'), false);
  assert.equal(homeIdHtml.includes('email@placeholder.example'), false);

  const drawerHtml = renderIndexDrawerMarkup('desain-3d', 'id', PORTFOLIO_DATA, { isFirstRow: true });
  assert.equal((drawerHtml.match(/class="index-drawer-card"/g) || []).length, 3);
  assert.equal(drawerHtml.includes('index-drawer-close'), false);
  assert.match(drawerHtml, /src="\.\/asset\/desain-3d\/Booth%20Design%20Tumb\/Render1\.png"/);
  assert.match(drawerHtml, /href="#case-booth-design-tumb"/);
  assert.match(drawerHtml, /href="#case-ruang-tamu"/);
  assert.match(drawerHtml, /href="#semua-karya\/desain-3d"/);

  const logoDrawerHtml = renderIndexDrawerMarkup('desain-logo', 'id', PORTFOLIO_DATA);
  assert.equal((logoDrawerHtml.match(/class="index-drawer-card"/g) || []).length, 2);
  assert.match(logoDrawerHtml, /href="#case-logo-kompetisi-ichip"/);
  assert.match(logoDrawerHtml, /href="#case-logo-program-studi-ppko-2025"/);
  assert.match(logoDrawerHtml, /Logo%20Kompetisi%20I-CHIP\/0\.png/);

  const socialDrawerHtml = renderIndexDrawerMarkup('desain-sosial-media', 'id', PORTFOLIO_DATA);
  assert.match(socialDrawerHtml, /href="#case-teknologicetak-recap-kuliah-umum"/);
  assert.match(socialDrawerHtml, /href="#case-ppko-2026-trisula"/);

  const homeEnHtml = renderHomeAndContactMarkup('en', PORTFOLIO_DATA);
  assert.match(homeEnHtml, /id="contact"/);
  assert.match(homeEnHtml, /3d design/);
});

test('Revision Layout 01: CSS styles accordion grid-template-rows and rightward clip/slide reveal', () => {
  const css = readFileSync(path.join(ROOT_DIR, 'styles/main.css'), 'utf8');
  const js = readFileSync(path.join(ROOT_DIR, 'scripts/app.js'), 'utf8');

  assert.match(css, /\.index-row-drawer\s*\{[^}]*grid-template-rows:\s*0fr/);
  assert.match(css, /\.index-row\.is-expanded\s+\.index-row-drawer\s*\{[^}]*grid-template-rows:\s*1fr/);
  assert.match(css, /\.index-drawer-content\s*\{[^}]*translateX\([^)]*\)[^}]*clip-path:\s*inset\(0 100% 0 0\)/);
  assert.match(css, /\.index-row\.is-expanded\s+\.index-drawer-content\s*\{[^}]*translateX\(0\)[^}]*clip-path:\s*inset\(0 0 0 0\)/);
  assert.match(js, /suppressFocusOpen/);
  assert.match(js, /addEventListener\('focusout'/);
  assert.match(js, /els\.primaryNav\.addEventListener\('click'/);
  assert.match(js, /window\.addEventListener\('pointerup'/);
  assert.match(js, /behavior:\s*prefersReducedMotion\(\)\s*\?\s*'auto'\s*\:\s*'smooth'/);
});

test('Regression: language toggle uses replaceState and preserveScroll so switching ID/EN never scrolls down', () => {
  const js = readFileSync(path.join(ROOT_DIR, 'scripts/app.js'), 'utf8');

  assert.match(js, /preserveScroll/);
  assert.match(js, /history\.replaceState\(null,\s*'',\s*translatedHash\)/);
  assert.equal(/els\.langToggle\.addEventListener\('click'[\s\S]*?window\.location\.hash\s*=\s*translatedHash/.test(js), false);
});
