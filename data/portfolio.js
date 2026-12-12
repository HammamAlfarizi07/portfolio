/**
 * Centralized bilingual (ID and EN) portfolio dictionary and placeholder works.
 * Replace placeholder strings, role names, and media frames with your real portfolio content.
 */

const LOREM_SENTENCE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const LOREM_PARAGRAPH =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';

const LOREM_SHORT =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio praesent libero.';

function createWorkItem(spec) {
  const { num, slug, categoryId, year, variant, ratio, keywordsId, keywordsEn } = spec;
  const padded = String(num).padStart(2, '0');
  return {
    slug,
    categoryId,
    variant,
    externalUrl: null,
    thumbLabel: `PLACEHOLDER ${padded}`,
    ratio,
    locales: {
      id: {
        title: `Lorem Ipsum Karya ${padded}`,
        year: `[Tahun ${year}]`,
        roleLabel: `[Peran Placeholder ${padded}]`,
        status: '[Status Placeholder]',
        aboutHeading: 'Tentang karya ini',
        overview: `${LOREM_PARAGRAPH}`,
        brief: `Lorem ipsum kebutuhan proyek ${padded}: ${LOREM_SENTENCE}`,
        research: `Lorem ipsum proses riset dan eksplorasi visual ${padded}: ${LOREM_PARAGRAPH}`,
        keywords: keywordsId
      },
      en: {
        title: `Lorem Ipsum Project ${padded}`,
        year: `[Year ${year}]`,
        roleLabel: `[Placeholder Role ${padded}]`,
        status: '[Placeholder Status]',
        aboutHeading: 'About this work',
        overview: `${LOREM_PARAGRAPH}`,
        brief: `Lorem ipsum project brief ${padded}: ${LOREM_SENTENCE}`,
        research: `Lorem ipsum research and visual exploration ${padded}: ${LOREM_PARAGRAPH}`,
        keywords: keywordsEn
      }
    },
    gallery: [
      {
        id: `${slug}-frame-01`,
        label: `PLACEHOLDER ${padded}.1`,
        ratioWidth: 1200,
        ratioHeight: 800,
        variant: variant,
        motion: false,
        caption: {
          id: `Bingkai galeri placeholder ${padded}.1 (${LOREM_SHORT})`,
          en: `Placeholder gallery frame ${padded}.1 (${LOREM_SHORT})`
        }
      },
      {
        id: `${slug}-frame-02`,
        label: `PLACEHOLDER ${padded}.2`,
        ratioWidth: 900,
        ratioHeight: 720,
        variant: variant + 1,
        motion: false,
        caption: {
          id: `Bingkai galeri placeholder ${padded}.2`,
          en: `Placeholder gallery frame ${padded}.2`
        }
      },
      {
        id: `${slug}-frame-03`,
        label: `MOTION PLACEHOLDER ${padded}.3`,
        ratioWidth: 900,
        ratioHeight: 720,
        variant: variant + 2,
        motion: true,
        caption: {
          id: `Pratinjau gerak placeholder ${padded}.3`,
          en: `Placeholder motion preview ${padded}.3`
        }
      },
      {
        id: `${slug}-frame-04`,
        label: `PLACEHOLDER ${padded}.4`,
        ratioWidth: 1200,
        ratioHeight: 800,
        variant: variant + 3,
        motion: false,
        caption: {
          id: `Bingkai galeri placeholder ${padded}.4`,
          en: `Placeholder gallery frame ${padded}.4`
        }
      }
    ]
  };
}

const CATEGORIES = [
  {
    id: 'kategori-01',
    slugs: { id: 'kategori-01', en: 'category-01' },
    label: { id: 'peran placeholder 01', en: 'placeholder role 01' },
    shortLabel: { id: 'Kategori 01', en: 'Category 01' }
  },
  {
    id: 'kategori-02',
    slugs: { id: 'kategori-02', en: 'category-02' },
    label: { id: 'peran placeholder 02', en: 'placeholder role 02' },
    shortLabel: { id: 'Kategori 02', en: 'Category 02' }
  },
  {
    id: 'kategori-03',
    slugs: { id: 'kategori-03', en: 'category-03' },
    label: { id: 'peran placeholder 03', en: 'placeholder role 03' },
    shortLabel: { id: 'Kategori 03', en: 'Category 03' }
  },
  {
    id: 'kategori-04',
    slugs: { id: 'kategori-04', en: 'category-04' },
    label: { id: 'peran placeholder 04', en: 'placeholder role 04' },
    shortLabel: { id: 'Kategori 04', en: 'Category 04' }
  }
];

const WORKS = [
  createWorkItem({
    num: 1,
    slug: 'karya-01',
    categoryId: 'kategori-01',
    year: '2026',
    variant: 0,
    ratio: '5/4',
    keywordsId: ['Placeholder A', 'Lorem Ipsum', 'Grid Swiss'],
    keywordsEn: ['Placeholder A', 'Lorem Ipsum', 'Swiss Grid']
  }),
  createWorkItem({
    num: 2,
    slug: 'karya-02',
    categoryId: 'kategori-01',
    year: '2026',
    variant: 1,
    ratio: '4/5',
    keywordsId: ['Placeholder B', 'Tipografi', 'Identitas'],
    keywordsEn: ['Placeholder B', 'Typography', 'Identity']
  }),
  createWorkItem({
    num: 3,
    slug: 'karya-03',
    categoryId: 'kategori-01',
    year: '2025',
    variant: 2,
    ratio: '5/4',
    keywordsId: ['Placeholder C', 'Monokrom', 'Sistem'],
    keywordsEn: ['Placeholder C', 'Monochrome', 'System']
  }),
  createWorkItem({
    num: 4,
    slug: 'karya-04',
    categoryId: 'kategori-02',
    year: '2026',
    variant: 3,
    ratio: '4/5',
    keywordsId: ['Editorial', 'Tata Letak', 'Lorem Ipsum'],
    keywordsEn: ['Editorial', 'Layout', 'Lorem Ipsum']
  }),
  createWorkItem({
    num: 5,
    slug: 'karya-05',
    categoryId: 'kategori-02',
    year: '2025',
    variant: 4,
    ratio: '5/4',
    keywordsId: ['Publikasi', 'Hierarki', 'Cetak'],
    keywordsEn: ['Publication', 'Hierarchy', 'Print']
  }),
  createWorkItem({
    num: 6,
    slug: 'karya-06',
    categoryId: 'kategori-02',
    year: '2025',
    variant: 5,
    ratio: '1/1',
    keywordsId: ['Laporan', 'Komposisi', 'Placeholder'],
    keywordsEn: ['Report', 'Composition', 'Placeholder']
  }),
  createWorkItem({
    num: 7,
    slug: 'karya-07',
    categoryId: 'kategori-03',
    year: '2026',
    variant: 0,
    ratio: '5/4',
    keywordsId: ['Visual Utama', 'Kampanye', 'Lorem Ipsum'],
    keywordsEn: ['Key Visual', 'Campaign', 'Lorem Ipsum']
  }),
  createWorkItem({
    num: 8,
    slug: 'karya-08',
    categoryId: 'kategori-03',
    year: '2025',
    variant: 1,
    ratio: '4/5',
    keywordsId: ['Poster', 'Arahan Seni', 'Placeholder'],
    keywordsEn: ['Poster', 'Art Direction', 'Placeholder']
  }),
  createWorkItem({
    num: 9,
    slug: 'karya-09',
    categoryId: 'kategori-03',
    year: '2024',
    variant: 2,
    ratio: '5/4',
    keywordsId: ['Pameran', 'Geometri', 'Struktur'],
    keywordsEn: ['Exhibition', 'Geometry', 'Structure']
  }),
  createWorkItem({
    num: 10,
    slug: 'karya-10',
    categoryId: 'kategori-04',
    year: '2026',
    variant: 3,
    ratio: '4/5',
    keywordsId: ['Eksperimen', 'Interaktif', 'Lorem Ipsum'],
    keywordsEn: ['Experiment', 'Interactive', 'Lorem Ipsum']
  }),
  createWorkItem({
    num: 11,
    slug: 'karya-11',
    categoryId: 'kategori-04',
    year: '2025',
    variant: 4,
    ratio: '5/4',
    keywordsId: ['Gerak', 'Konten', 'Placeholder'],
    keywordsEn: ['Motion', 'Content', 'Placeholder']
  }),
  createWorkItem({
    num: 12,
    slug: 'karya-12',
    categoryId: 'kategori-04',
    year: '2024',
    variant: 5,
    ratio: '1/1',
    keywordsId: ['Arsip', 'Konsep', 'Portofolio'],
    keywordsEn: ['Archive', 'Concept', 'Portfolio']
  })
];

export function getCategoryCounts(works) {
  const counts = {};
  for (const work of works) {
    counts[work.categoryId] = (counts[work.categoryId] || 0) + 1;
  }
  return counts;
}

export const PORTFOLIO_DATA = {
  languages: ['id', 'en'],
  ownerPlaceholder: {
    id: '[Nama Anda]',
    en: '[Your Name]'
  },
  yearLabel: '2026',
  categories: CATEGORIES,
  works: WORKS,
  heroChips: [
    { id: 'chip-01', label: 'IMG 01', variant: 0, ratioWidth: 240, ratioHeight: 180 },
    { id: 'chip-02', label: 'IMG 02', variant: 1, ratioWidth: 240, ratioHeight: 180 },
    { id: 'chip-03', label: 'IMG 03', variant: 2, ratioWidth: 240, ratioHeight: 180 },
    { id: 'chip-04', label: 'IMG 04', variant: 3, ratioWidth: 240, ratioHeight: 180 },
    { id: 'chip-05', label: 'IMG 05', variant: 4, ratioWidth: 240, ratioHeight: 180 },
    { id: 'chip-06', label: 'IMG 06', variant: 5, ratioWidth: 240, ratioHeight: 180 },
    { id: 'chip-07', label: 'IMG 07', variant: 0, ratioWidth: 240, ratioHeight: 180 }
  ],
  ui: {
    id: {
      siteTitle: '[Nama Anda], Portofolio Editorial (Placeholder)',
      skipToContent: 'Lewati ke konten utama',
      nav: {
        menuOpen: 'Menu',
        menuClose: 'Tutup menu',
        allWork: 'Semua karya',
        about: 'Tentang',
        contact: 'Kontak',
        switchLang: 'EN',
        switchLangLabel: 'Ganti bahasa ke Inggris',
        backHome: 'beranda',
        navLabel: 'Navigasi utama',
        previewLabel: 'Pratinjau kategori',
        caseNavLabel: 'Navigasi studi kasus',
        aboutNavLabel: 'Navigasi tentang',
        announcedView: {
          home: 'Menampilkan beranda',
          contact: 'Menuju bagian kontak',
          work: 'Menampilkan semua karya',
          about: 'Menampilkan halaman tentang',
          case: 'Menampilkan studi kasus',
          error: 'Halaman tidak ditemukan'
        }
      },
      hero: {
        greeting: 'Halo, saya',
        ownerName: '[Nama Anda]',
        primaryRole: '[profesi utama placeholder]',
        hintDesktop: 'arahkan kursor ke peran untuk pratinjau, atau klik untuk memfilter karya',
        hintTouch: 'ketuk tombol pratinjau peran atau pilih peran untuk membuka kategori',
        previewLabel: 'Pratinjau',
        openCategory: 'Buka kategori',
        closePreview: 'Tutup'
      },
      work: {
        heading: 'Semua karya',
        allFilter: 'Semua',
        prevScroll: 'Geser karya sebelumnya',
        nextScroll: 'Geser karya berikutnya',
        loading: 'Memuat daftar karya...',
        emptyTitle: 'Belum ada karya di kategori ini',
        emptyBody: 'Kategori ini masih kosong. Tambahkan entri di data/portfolio.js atau tampilkan semua karya.',
        resetFilter: 'Tampilkan semua karya',
        itemsWord: 'karya placeholder'
      },
      caseStudy: {
        metaCategory: 'Kategori',
        metaYear: 'Tahun',
        metaRole: 'Peran',
        metaStatus: 'Status',
        processTitle: 'Proses',
        briefLabel: 'Kebutuhan',
        researchLabel: 'Riset dan ide',
        keywordsLabel: 'Kata kunci',
        motionPause: 'PAUSE',
        motionPlay: 'PLAY',
        motionLabelActive: 'Animasi pratinjau aktif',
        motionLabelPaused: 'Animasi pratinjau dijeda'
      },
      error: {
        title: 'Halaman atau studi kasus tidak ditemukan',
        body: 'Tautan yang dibuka belum tersedia di data portofolio placeholder saat ini.',
        backToWork: 'Kembali ke Semua Karya',
        backToHome: 'Kembali ke Beranda'
      },
      modal: {
        placeholderTitle: 'Tautan Profil Placeholder',
        placeholderBody: 'Ini adalah slot tautan eksternal placeholder. Anda dapat mengganti URL tujuan asli pada file data/portfolio.js sebelum mempublikasikan situs.',
        slotLabel: 'Slot tujuan',
        close: 'Tutup'
      }
    },
    en: {
      siteTitle: '[Your Name], Editorial Portfolio (Placeholder)',
      skipToContent: 'Skip to main content',
      nav: {
        menuOpen: 'Menu',
        menuClose: 'Close menu',
        allWork: 'All work',
        about: 'About',
        contact: 'Contact',
        switchLang: 'ID',
        switchLangLabel: 'Switch language to Indonesian',
        backHome: 'home',
        navLabel: 'Main navigation',
        previewLabel: 'Category preview',
        caseNavLabel: 'Case study navigation',
        aboutNavLabel: 'About navigation',
        announcedView: {
          home: 'Showing home view',
          contact: 'Scrolled to contact section',
          work: 'Showing all work',
          about: 'Showing about view',
          case: 'Showing case study',
          error: 'Page not found'
        }
      },
      hero: {
        greeting: 'Hello, I am',
        ownerName: '[Your Name]',
        primaryRole: '[primary role placeholder]',
        hintDesktop: 'hover or focus a role for a preview strip, or click to filter works',
        hintTouch: 'tap a role preview control or open a role category directly',
        previewLabel: 'Preview',
        openCategory: 'Open category',
        closePreview: 'Close'
      },
      work: {
        heading: 'All work',
        allFilter: 'All',
        prevScroll: 'Scroll to previous works',
        nextScroll: 'Scroll to next works',
        loading: 'Loading works...',
        emptyTitle: 'No works in this category yet',
        emptyBody: 'This category currently has no items. Add entries in data/portfolio.js or show all works.',
        resetFilter: 'Show all works',
        itemsWord: 'placeholder works'
      },
      caseStudy: {
        metaCategory: 'Category',
        metaYear: 'Year',
        metaRole: 'Role',
        metaStatus: 'Status',
        processTitle: 'Process',
        briefLabel: 'The brief',
        researchLabel: 'Research and idea',
        keywordsLabel: 'Keywords',
        motionPause: 'PAUSE',
        motionPlay: 'PLAY',
        motionLabelActive: 'Motion preview running',
        motionLabelPaused: 'Motion preview paused'
      },
      error: {
        title: 'Page or case study not found',
        body: 'The requested hash route is not registered in the current placeholder portfolio data.',
        backToWork: 'Back to All Work',
        backToHome: 'Back to Home'
      },
      modal: {
        placeholderTitle: 'Placeholder External Link',
        placeholderBody: 'This is a placeholder external profile slot. Replace its URL inside data/portfolio.js before publishing your live site.',
        slotLabel: 'Target slot',
        close: 'Close'
      }
    }
  },
  contact: {
    id: {
      heading: 'Mari bekerja sama',
      lead: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${LOREM_SENTENCE}`,
      email: 'email@placeholder.example',
      copyEmail: 'Salin alamat email',
      copiedEmail: 'Email disalin ke papan klip',
      socialLinks: [
        { id: 'instagram', label: 'Instagram @[username]' },
        { id: 'behance', label: 'Behance / [username]' }
      ]
    },
    en: {
      heading: "Let's work together",
      lead: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${LOREM_SENTENCE}`,
      email: 'email@placeholder.example',
      copyEmail: 'Copy email address',
      copiedEmail: 'Email copied to clipboard',
      socialLinks: [
        { id: 'instagram', label: 'Instagram @[username]' },
        { id: 'behance', label: 'Behance / [username]' }
      ]
    }
  },
  about: {
    id: {
      heading: 'Tentang',
      lead: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${LOREM_PARAGRAPH}`,
      portraitLabel: 'FOTO PROFIL 5:4 PLACEHOLDER',
      ctaContact: 'Mari bekerja sama',
      sections: {
        storyTitle: 'Cerita singkat',
        servicesTitle: 'Layanan',
        principlesTitle: 'Cara saya bekerja',
        clientsTitle: 'Klien dan kolaborasi',
        toolsTitle: 'Perangkat'
      },
      storyParagraphs: [
        `Lorem ipsum paragraf pertama: ${LOREM_PARAGRAPH}`,
        `Lorem ipsum paragraf kedua: ${LOREM_PARAGRAPH}`
      ],
      services: [
        '[Layanan Placeholder 01] Lorem ipsum dolor sit amet',
        '[Layanan Placeholder 02] Consectetur adipiscing elit',
        '[Layanan Placeholder 03] Sed do eiusmod tempor incididunt',
        '[Layanan Placeholder 04] Ut labore et dolore magna aliqua'
      ],
      principles: [
        {
          title: 'Prinsip Lorem 01',
          body: LOREM_SENTENCE
        },
        {
          title: 'Prinsip Ipsum 02',
          body: LOREM_SENTENCE
        },
        {
          title: 'Prinsip Dolor 03',
          body: LOREM_SENTENCE
        },
        {
          title: 'Prinsip Amet 04',
          body: LOREM_SENTENCE
        }
      ],
      clients: [
        { title: '[Klien Placeholder 01]', note: 'Lorem ipsum kolaborasi 01' },
        { title: '[Instansi Placeholder 02]', note: 'Lorem ipsum kolaborasi 02' },
        { title: '[Studio Placeholder 03]', note: 'Lorem ipsum kolaborasi 03' },
        { title: '[Organisasi Placeholder 04]', note: 'Lorem ipsum kolaborasi 04' }
      ],
      tools: [
        '[Perangkat 01]',
        '[Perangkat 02]',
        '[Perangkat 03]',
        '[Perangkat 04]',
        '[Perangkat 05]',
        '[Perangkat 06]'
      ]
    },
    en: {
      heading: 'About',
      lead: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${LOREM_PARAGRAPH}`,
      portraitLabel: 'PORTRAIT 5:4 PLACEHOLDER',
      ctaContact: "Let's work together",
      sections: {
        storyTitle: 'Short story',
        servicesTitle: 'Services',
        principlesTitle: 'How I work',
        clientsTitle: 'Clients and collaborations',
        toolsTitle: 'Tools'
      },
      storyParagraphs: [
        `Lorem ipsum first paragraph: ${LOREM_PARAGRAPH}`,
        `Lorem ipsum second paragraph: ${LOREM_PARAGRAPH}`
      ],
      services: [
        '[Placeholder Service 01] Lorem ipsum dolor sit amet',
        '[Placeholder Service 02] Consectetur adipiscing elit',
        '[Placeholder Service 03] Sed do eiusmod tempor incididunt',
        '[Placeholder Service 04] Ut labore et dolore magna aliqua'
      ],
      principles: [
        {
          title: 'Principle Lorem 01',
          body: LOREM_SENTENCE
        },
        {
          title: 'Principle Ipsum 02',
          body: LOREM_SENTENCE
        },
        {
          title: 'Principle Dolor 03',
          body: LOREM_SENTENCE
        },
        {
          title: 'Principle Amet 04',
          body: LOREM_SENTENCE
        }
      ],
      clients: [
        { title: '[Placeholder Client 01]', note: 'Lorem ipsum collaboration 01' },
        { title: '[Placeholder Organization 02]', note: 'Lorem ipsum collaboration 02' },
        { title: '[Placeholder Studio 03]', note: 'Lorem ipsum collaboration 03' },
        { title: '[Placeholder Partner 04]', note: 'Lorem ipsum collaboration 04' }
      ],
      tools: [
        '[Tool 01]',
        '[Tool 02]',
        '[Tool 03]',
        '[Tool 04]',
        '[Tool 05]',
        '[Tool 06]'
      ]
    }
  }
};
