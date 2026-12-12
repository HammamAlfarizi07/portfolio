import test from 'node:test';
import assert from 'node:assert/strict';

import { PORTFOLIO_DATA, getCategoryCounts } from '../data/portfolio.js';
import { buildPlaceholderSvg, buildPlaceholderDataUri } from '../scripts/placeholders.js';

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

test('Task 1: PORTFOLIO_DATA provides complete bilingual dictionaries, 4 categories, 12 works, and 7 hero chips', () => {
  assert.deepEqual(PORTFOLIO_DATA.languages, ['id', 'en']);
  assert.equal(PORTFOLIO_DATA.categories.length, 4);
  assert.equal(PORTFOLIO_DATA.works.length, 12);
  assert.equal(PORTFOLIO_DATA.heroChips.length, 7);

  for (const lang of ['id', 'en']) {
    assert.ok(PORTFOLIO_DATA.ui[lang]?.nav?.allWork);
    assert.ok(PORTFOLIO_DATA.ui[lang]?.nav?.about);
    assert.ok(PORTFOLIO_DATA.ui[lang]?.nav?.contact);
    assert.ok(PORTFOLIO_DATA.about[lang]?.storyParagraphs?.length >= 2);
    assert.ok(PORTFOLIO_DATA.about[lang]?.services?.length === 4);
    assert.ok(PORTFOLIO_DATA.about[lang]?.principles?.length === 4);
    assert.ok(PORTFOLIO_DATA.about[lang]?.clients?.length === 4);
    assert.ok(PORTFOLIO_DATA.about[lang]?.tools?.length === 6);
    assert.ok(PORTFOLIO_DATA.contact[lang]?.email);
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
