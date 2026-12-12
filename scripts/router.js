/**
 * Pure bilingual (ID / EN) hash router and work filter helpers.
 */

const HOME_HASHES = new Set(['', 'beranda', 'home']);
const CONTACT_HASHES = new Set(['kontak', 'contact']);
const ABOUT_HASHES = new Set(['tentang', 'about']);
const WORK_PREFIXES = new Set(['semua-karya', 'all-work']);
const EMPTY_CATEGORY_SLUGS = new Set(['kosong', 'empty']);

export function normalizeLanguage(lang) {
  if (typeof lang !== 'string') return 'id';
  return lang.trim().toLowerCase() === 'en' ? 'en' : 'id';
}

function resolveCategoryId(rawSegment, data) {
  if (!rawSegment) return null;
  const normalized = rawSegment.trim().toLowerCase();
  if (!normalized) return null;
  if (EMPTY_CATEGORY_SLUGS.has(normalized)) return 'kosong';

  const match = data.categories.find(
    (cat) =>
      cat.id.toLowerCase() === normalized ||
      cat.slugs.id.toLowerCase() === normalized ||
      cat.slugs.en.toLowerCase() === normalized
  );
  return match ? match.id : '__unknown__';
}

export function getCategorySlugForLang(categoryId, lang, data) {
  const activeLang = normalizeLanguage(lang);
  if (!categoryId) return null;
  if (categoryId === 'kosong') return activeLang === 'en' ? 'empty' : 'kosong';
  const found = data.categories.find((cat) => cat.id === categoryId);
  return found ? found.slugs[activeLang] : categoryId;
}

export function parseHashRoute(hash, lang, data) {
  const totalWorks = Array.isArray(data?.works) ? data.works.length : 0;
  const raw = String(hash || '').replace(/^#/, '').trim();
  const [headPart, ...restParts] = raw.split('/');
  const head = (headPart || '').toLowerCase();

  if (HOME_HASHES.has(head) && restParts.length === 0) {
    return { view: 'home', category: null, slug: null, workIndex: -1, totalWorks };
  }
  if (CONTACT_HASHES.has(head) && restParts.length === 0) {
    return { view: 'contact', category: null, slug: null, workIndex: -1, totalWorks };
  }
  if (ABOUT_HASHES.has(head) && restParts.length === 0) {
    return { view: 'about', category: null, slug: null, workIndex: -1, totalWorks };
  }
  if (WORK_PREFIXES.has(head) && restParts.length <= 1) {
    const categoryId = resolveCategoryId(restParts[0] || '', data);
    if (categoryId === '__unknown__') {
      return { view: 'error', category: null, slug: raw, workIndex: -1, totalWorks };
    }
    return { view: 'work', category: categoryId, slug: null, workIndex: -1, totalWorks };
  }
  if (head.startsWith('case-') && restParts.length === 0) {
    const caseSlug = head.slice(5);
    const workIndex = data.works.findIndex((work) => work.slug.toLowerCase() === caseSlug);
    if (workIndex >= 0) {
      return {
        view: 'case',
        category: data.works[workIndex].categoryId,
        slug: data.works[workIndex].slug,
        workIndex,
        totalWorks
      };
    }
    return { view: 'error', category: null, slug: caseSlug || raw, workIndex: -1, totalWorks };
  }

  return { view: 'error', category: null, slug: raw || 'unknown', workIndex: -1, totalWorks };
}

export function buildHash(route, lang, data) {
  const activeLang = normalizeLanguage(lang);
  switch (route?.view) {
    case 'home':
      return activeLang === 'en' ? '#home' : '#beranda';
    case 'contact':
      return activeLang === 'en' ? '#contact' : '#kontak';
    case 'about':
      return activeLang === 'en' ? '#about' : '#tentang';
    case 'work': {
      const base = activeLang === 'en' ? '#all-work' : '#semua-karya';
      if (!route.category) return base;
      const catSlug = getCategorySlugForLang(route.category, activeLang, data);
      return `${base}/${catSlug}`;
    }
    case 'case':
      return `#case-${route.slug}`;
    default:
      return route?.slug ? `#${route.slug}` : activeLang === 'en' ? '#home' : '#beranda';
  }
}

export function translateHash(hash, targetLang, data) {
  const lang = normalizeLanguage(targetLang);
  const parsed = parseHashRoute(hash, lang, data);
  if (parsed.view === 'error') {
    return hash || buildHash({ view: 'home' }, lang, data);
  }
  return buildHash(parsed, lang, data);
}

export function filterWorksByCategory(works, categoryId) {
  if (!Array.isArray(works)) return [];
  if (!categoryId) return [...works];
  return works.filter((work) => work.categoryId === categoryId);
}

export function getAdjacentCase(works, slug) {
  if (!Array.isArray(works) || works.length === 0) {
    return { current: null, next: null, index: -1, total: 0 };
  }
  const index = works.findIndex((work) => work.slug === slug);
  if (index < 0) {
    return { current: null, next: null, index: -1, total: works.length };
  }
  const next = works[(index + 1) % works.length];
  return {
    current: works[index],
    next,
    index,
    total: works.length
  };
}
