import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

test('Task 1: PORTFOLIO_DATA provides complete bilingual dictionaries, 4 categories, and 12 works', () => {
  assert.deepEqual(PORTFOLIO_DATA.languages, ['id', 'en']);
  assert.equal(PORTFOLIO_DATA.categories.length, 4);
  assert.equal(PORTFOLIO_DATA.works.length, 12);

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
    assert.ok(PORTFOLIO_DATA.contact[lang]?.email);
  }

  for (const cat of PORTFOLIO_DATA.categories) {
    assert.ok(cat.subtitle?.id && cat.subtitle?.en);
    assert.match(cat.yearRange, /^\d{4}-\d{4}$/);
  }
});

test('Task 1: getCategoryCounts computes exact counts matching 3 works per category', () => {
  const counts = getCategoryCounts(PORTFOLIO_DATA.works);
  assert.deepEqual(counts, {
    'kategori-01': 3,
    'kategori-02': 3,
    'kategori-03': 3,
    'kategori-04': 3
  });
});

test('Task 1: every work item has bilingual case study payloads with >= 3 gallery frames and 1 motion frame', () => {
  for (const work of PORTFOLIO_DATA.works) {
    assert.match(work.slug, /^karya-\d{2}$/);
    assert.ok(work.categoryId.startsWith('kategori-'));
    assert.equal(work.externalUrl, null);
    assert.ok(work.gallery.length >= 3);
    assert.ok(work.gallery.some((frame) => frame.motion === true));

    for (const lang of ['id', 'en']) {
      const loc = work.locales[lang];
      assert.ok(loc.title.length > 0);
      assert.ok(loc.year.length > 0);
      assert.ok(loc.roleLabel.length > 0);
      assert.ok(loc.status.length > 0);
      assert.ok(loc.aboutHeading.length > 0);
      assert.ok(loc.overview.length > 0);
      assert.ok(loc.brief.length > 0);
      assert.ok(loc.research.length > 0);
      assert.ok(Array.isArray(loc.keywords) && loc.keywords.length >= 2);
    }
  }
});

test('Task 1: PORTFOLIO_DATA contains zero em dashes or double-hyphen pauses (R-02)', () => {
  const strings = collectStrings(PORTFOLIO_DATA);
  assert.ok(strings.length > 100);
  for (const text of strings) {
    assert.equal(text.includes('\u2014'), false, `Unexpected em dash in: ${text}`);
    assert.equal(text.includes(' -- '), false, `Unexpected double hyphen in: ${text}`);
  }
});

test('Task 1: placeholder SVG generator creates distinct valid monochrome SVGs and data URIs', () => {
  const svgA = buildPlaceholderSvg({
    id: 'karya-01',
    label: 'PLACEHOLDER 01',
    ratioWidth: 800,
    ratioHeight: 600,
    variant: 0
  });
  const svgB = buildPlaceholderSvg({
    id: 'karya-02',
    label: 'PLACEHOLDER <02>',
    ratioWidth: 800,
    ratioHeight: 600,
    variant: 1
  });

  assert.ok(svgA.startsWith('<svg '));
  assert.ok(svgA.includes('viewBox="0 0 800 600"'));
  assert.ok(svgA.includes('PLACEHOLDER 01'));
  assert.ok(svgB.includes('PLACEHOLDER &lt;02&gt;'));
  assert.notEqual(svgA, svgB);

  const uri = buildPlaceholderDataUri({
    id: 'karya-01',
    label: 'PLACEHOLDER 01',
    ratioWidth: 800,
    ratioHeight: 600,
    variant: 0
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

test('Task 2: parseHashRoute resolves home, contact, about, work, pure category, empty, and error routes', () => {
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
    totalWorks: 12
  });
  assert.deepEqual(parseHashRoute('#all-work/category-02', 'en', PORTFOLIO_DATA), {
    view: 'work',
    category: 'kategori-02',
    slug: null,
    workIndex: -1,
    totalWorks: 12
  });
  assert.deepEqual(parseHashRoute('#semua-karya/kosong', 'id', PORTFOLIO_DATA), {
    view: 'work',
    category: 'kosong',
    slug: null,
    workIndex: -1,
    totalWorks: 12
  });
  assert.deepEqual(parseHashRoute('#case-karya-05', 'id', PORTFOLIO_DATA), {
    view: 'case',
    category: 'kategori-02',
    slug: 'karya-05',
    workIndex: 4,
    totalWorks: 12
  });
  assert.deepEqual(parseHashRoute('#case-tidak-ada', 'id', PORTFOLIO_DATA), {
    view: 'error',
    category: null,
    slug: 'tidak-ada',
    workIndex: -1,
    totalWorks: 12
  });
  assert.deepEqual(parseHashRoute('#halaman-asal', 'id', PORTFOLIO_DATA), {
    view: 'error',
    category: null,
    slug: 'halaman-asal',
    workIndex: -1,
    totalWorks: 12
  });
});

test('Task 2: translateHash preserves deep routes and category filters across ID and EN', () => {
  assert.equal(translateHash('#semua-karya/kategori-02', 'en', PORTFOLIO_DATA), '#all-work/category-02');
  assert.equal(translateHash('#all-work/category-03', 'id', PORTFOLIO_DATA), '#semua-karya/kategori-03');
  assert.equal(translateHash('#semua-karya/kosong', 'en', PORTFOLIO_DATA), '#all-work/empty');
  assert.equal(translateHash('#all-work/empty', 'id', PORTFOLIO_DATA), '#semua-karya/kosong');
  assert.equal(translateHash('#tentang', 'en', PORTFOLIO_DATA), '#about');
  assert.equal(translateHash('#contact', 'id', PORTFOLIO_DATA), '#kontak');
  assert.equal(translateHash('#case-karya-05', 'en', PORTFOLIO_DATA), '#case-karya-05');
  assert.equal(buildHash({ view: 'work', category: 'kategori-04' }, 'en', PORTFOLIO_DATA), '#all-work/category-04');
});

test('Task 2: filterWorksByCategory filters strictly and getAdjacentCase wraps cleanly', () => {
  assert.equal(filterWorksByCategory(PORTFOLIO_DATA.works, null).length, 12);
  const cat2 = filterWorksByCategory(PORTFOLIO_DATA.works, 'kategori-02');
  assert.deepEqual(
    cat2.map((w) => w.slug),
    ['karya-04', 'karya-05', 'karya-06']
  );
  assert.deepEqual(filterWorksByCategory(PORTFOLIO_DATA.works, 'kosong'), []);

  const adj = getAdjacentCase(PORTFOLIO_DATA.works, 'karya-12');
  assert.equal(adj.current?.slug, 'karya-12');
  assert.equal(adj.next?.slug, 'karya-01');
  assert.equal(adj.index, 11);
  assert.equal(adj.total, 12);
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

test('Task 3: styles/main.css enforces palette contrast, 0px radius, focus indicator, 3 breakpoints, and reduced motion', () => {
  const css = readFileSync(path.join(ROOT_DIR, 'styles/main.css'), 'utf8');

  assert.match(css, /--bg:\s*#FFFFFF/i);
  assert.match(css, /--fg:\s*#040707/i);
  assert.match(css, /--muted:\s*#5C6161/i);
  assert.match(css, /--line:\s*#E3E4E4/i);
  assert.match(css, /--surface-ph:\s*#F3F4F4/i);

  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.match(css, /cursor:\s*pointer/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /@media\s*\(max-width:\s*1023px\)/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)/);
  assert.match(css, /\.contact-block\s*\{[^}]*scroll-margin-top:\s*var\(--nav-h\)/);

  // R-10: backdrop-filter strictly limited to .nav-blur
  const blurMatches = css.match(/backdrop-filter\s*:/g) || [];
  assert.ok(blurMatches.length >= 1 && blurMatches.length <= 2);

  // Run antislop contrast checker against declared text tokens
  const checker = 'C:\\Users\\hamam\\.gemini\\config\\skills\\antislop-human\\contrast-check.py';
  const fgOut = execFileSync('python', [checker, '#040707', '#FFFFFF'], { encoding: 'utf8' });
  const mutedOut = execFileSync('python', [checker, '#5C6161', '#FFFFFF'], { encoding: 'utf8' });
  assert.match(fgOut, /normal text \(4\.5:1\):\s*PASS/);
  assert.match(mutedOut, /normal text \(4\.5:1\):\s*PASS/);
});

test('Task 4: renderWorkGridMarkup supports pure filtering, disables native drag, and handles empty state', () => {
  const emptyHtml = renderWorkGridMarkup([], 'kosong', 'id', PORTFOLIO_DATA);
  assert.match(emptyHtml, /class="state-panel state-empty"/);
  assert.match(emptyHtml, /Belum ada karya di kategori ini/);
  assert.match(emptyHtml, /data-action="reset-filter"/);

  const filteredHtml = renderWorkGridMarkup(PORTFOLIO_DATA.works.slice(0, 3), 'kategori-01', 'id', PORTFOLIO_DATA);
  assert.equal((filteredHtml.match(/class="wc"/g) || []).length, 3);
  assert.match(filteredHtml, /class="wc-card-link"[^>]*draggable="false"/);
  assert.match(filteredHtml, /<img[^>]*draggable="false"/);
  assert.match(filteredHtml, /href="#case-karya-01"/);
  assert.match(filteredHtml, /href="#case-karya-03"/);
  assert.equal(filteredHtml.includes('#case-karya-04'), false);
});

test('Task 4: renderCaseStudyMarkup, renderAboutMarkup, and renderErrorMarkup localize properly', () => {
  const caseHtml = renderCaseStudyMarkup(PORTFOLIO_DATA.works[0], 0, 12, 'id', PORTFOLIO_DATA);
  assert.match(caseHtml, /<h1 class="page-title">Lorem Ipsum Karya 01<\/h1>/i);
  assert.equal((caseHtml.match(/class="meta-cell"/g) || []).length, 4);
  assert.match(caseHtml, /class="kw"/);
  assert.match(caseHtml, /<button type="button" class="vbtn" data-action="toggle-motion" aria-pressed="true">PAUSE<\/button>/);
  assert.match(caseHtml, /href="#case-karya-02"/);

  const caseEn = renderCaseStudyMarkup(PORTFOLIO_DATA.works[0], 0, 12, 'en', PORTFOLIO_DATA);
  assert.equal(caseEn.includes('Navigasi studi kasus'), false);

  const aboutEn = renderAboutMarkup('en', PORTFOLIO_DATA);
  assert.match(aboutEn, /<h1 class="page-title">About<\/h1>/);
  assert.match(aboutEn, /width="800" height="640"/);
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

test('Revision Layout 01: renders 4 clean index rows without Preview/Close buttons and keeps slide-down drawers', () => {
  const homeIdHtml = renderHomeAndContactMarkup('id', PORTFOLIO_DATA);
  assert.match(homeIdHtml, /class="home-layout-01"/);
  assert.equal((homeIdHtml.match(/class="index-row"/g) || []).length, 4);
  assert.equal((homeIdHtml.match(/class="index-row-drawer"/g) || []).length, 4);
  assert.match(homeIdHtml, /fetchpriority="high"/);
  assert.equal(homeIdHtml.includes('index-preview-btn'), false);
  assert.equal(homeIdHtml.includes('index-drawer-close'), false);
  assert.equal(homeIdHtml.includes('aria-expanded'), false);
  assert.match(homeIdHtml, /id="drawer-kategori-01"[^>]*aria-hidden="true"/);
  assert.match(homeIdHtml, /id="kontak"/);

  const drawerHtml = renderIndexDrawerMarkup('kategori-01', 'id', PORTFOLIO_DATA);
  assert.equal((drawerHtml.match(/class="index-drawer-card"/g) || []).length, 3);
  assert.equal(drawerHtml.includes('index-drawer-close'), false);
  assert.match(drawerHtml, /href="#case-karya-01"/);
  assert.match(drawerHtml, /href="#case-karya-03"/);
  assert.match(drawerHtml, /href="#semua-karya\/kategori-01"/);

  const homeEnHtml = renderHomeAndContactMarkup('en', PORTFOLIO_DATA);
  assert.match(homeEnHtml, /id="contact"/);
  assert.match(homeEnHtml, /placeholder role 01/);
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
  assert.match(js, /behavior:\s*prefersReducedMotion\(\)\s*\?\s*'auto'\s*:\s*'smooth'/);
});

test('Regression: language toggle uses replaceState and preserveScroll so switching ID/EN never scrolls down', () => {
  const js = readFileSync(path.join(ROOT_DIR, 'scripts/app.js'), 'utf8');

  assert.match(js, /preserveScroll/);
  assert.match(js, /history\.replaceState\(null,\s*'',\s*translatedHash\)/);
  assert.equal(/els\.langToggle\.addEventListener\('click'[\s\S]*?window\.location\.hash\s*=\s*translatedHash/.test(js), false);
});
