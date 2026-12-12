/**
 * Centralized bilingual (ID and EN) portfolio dictionary grounded in real user assets.
 * Design commentary and process descriptions intentionally remain Lorem Ipsum per user request.
 */

const LOREM_SENTENCE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const LOREM_PARAGRAPH =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';

const LOREM_SHORT =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio praesent libero.';

function createArtworkWork(spec) {
  const {
    slug,
    categoryId,
    variant = 0,
    yearId = '[Tahun]',
    yearEn = '[Year]',
    roleId,
    roleEn,
    titleId,
    titleEn,
    thumbSrc,
    thumbWidth,
    thumbHeight,
    keywordsId,
    keywordsEn,
    frames
  } = spec;

  return {
    slug,
    categoryId,
    variant,
    externalUrl: null,
    thumbSrc,
    thumbWidth,
    thumbHeight,
    thumbLabel: titleId,
    locales: {
      id: {
        title: titleId,
        year: yearId,
        roleLabel: roleId,
        status: '[Status Placeholder]',
        aboutHeading: 'Tentang karya ini',
        overview: `${LOREM_PARAGRAPH}`,
        brief: `Lorem ipsum kebutuhan proyek (${titleId}): ${LOREM_SENTENCE}`,
        research: `Lorem ipsum proses eksplorasi desain (${titleId}): ${LOREM_PARAGRAPH}`,
        keywords: keywordsId
      },
      en: {
        title: titleEn,
        year: yearEn,
        roleLabel: roleEn,
        status: '[Placeholder Status]',
        aboutHeading: 'About this work',
        overview: `${LOREM_PARAGRAPH}`,
        brief: `Lorem ipsum project brief (${titleEn}): ${LOREM_SENTENCE}`,
        research: `Lorem ipsum design exploration (${titleEn}): ${LOREM_PARAGRAPH}`,
        keywords: keywordsEn
      }
    },
    gallery: frames.map((frame, index) => ({
      id: `${slug}-frame-${String(index + 1).padStart(2, '0')}`,
      src: frame.src,
      label: frame.label || `${titleId} ${String(index + 1).padStart(2, '0')}`,
      ratioWidth: frame.width,
      ratioHeight: frame.height,
      variant: (variant + index) % 6,
      motion: false,
      wide: Boolean(frame.wide) || frame.width / frame.height >= 2,
      caption: {
        id: `${frame.label || titleId}: ${LOREM_SHORT}`,
        en: `${frame.label || titleEn}: ${LOREM_SHORT}`
      }
    }))
  };
}

const CATEGORIES = [
  {
    id: 'desain-3d',
    slugs: { id: 'desain-3d', en: '3d-design' },
    label: { id: 'desain 3d', en: '3d design' },
    shortLabel: { id: 'Desain 3D', en: '3D Design' },
    subtitle: {
      id: 'Lorem ipsum visualisasi ruang & pemodelan 3D',
      en: 'Lorem ipsum spatial visualization & 3D modeling'
    },
    yearRange: 'Arsip'
  },
  {
    id: 'desain-cover-buku',
    slugs: { id: 'desain-cover-buku', en: 'book-cover-design' },
    label: { id: 'desain cover buku', en: 'book cover design' },
    shortLabel: { id: 'Desain Cover Buku', en: 'Book Cover Design' },
    subtitle: {
      id: 'Lorem ipsum tata letak editorial & sampul cetak',
      en: 'Lorem ipsum editorial layout & print covers'
    },
    yearRange: 'Arsip'
  },
  {
    id: 'desain-logo',
    slugs: { id: 'desain-logo', en: 'logo-design' },
    label: { id: 'desain logo', en: 'logo design' },
    shortLabel: { id: 'Desain Logo', en: 'Logo Design' },
    subtitle: {
      id: 'Lorem ipsum identitas visual, sayembara & logo PPKO 2025',
      en: 'Lorem ipsum visual identity, competition & PPKO 2025 logos'
    },
    yearRange: '2025'
  },
  {
    id: 'desain-sosial-media',
    slugs: { id: 'desain-sosial-media', en: 'social-media-design' },
    label: { id: 'desain sosial media', en: 'social media design' },
    shortLabel: { id: 'Desain Sosial Media', en: 'Social Media Design' },
    subtitle: {
      id: 'Lorem ipsum konten feed, reels & kampanye visual',
      en: 'Lorem ipsum social feed, reels & visual campaigns'
    },
    yearRange: '2025-2026'
  }
];

const WORKS = [
  // 1. Desain 3D (4 karya)
  createArtworkWork({
    slug: 'booth-design-tumb',
    categoryId: 'desain-3d',
    variant: 0,
    roleId: 'Desain 3D',
    roleEn: '3D Design',
    titleId: 'Booth Design Tumb',
    titleEn: 'Booth Design Tumb',
    thumbSrc: 'asset/desain-3d/Booth Design Tumb/Render1.png',
    thumbWidth: 1920,
    thumbHeight: 1080,
    keywordsId: ['Desain 3D', 'Booth Pameran', 'Render'],
    keywordsEn: ['3D Design', 'Exhibition Booth', 'Render'],
    frames: [
      { src: 'asset/desain-3d/Booth Design Tumb/Render1.png', width: 1920, height: 1080, label: 'Render Utama (Render1)' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR1.png', width: 1920, height: 1080, label: 'Sudut Visual FR1' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR2.png', width: 1920, height: 1080, label: 'Sudut Visual FR2' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR3.png', width: 1920, height: 1080, label: 'Sudut Visual FR3' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR4.png', width: 1920, height: 1080, label: 'Sudut Visual FR4' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR5.png', width: 1920, height: 1080, label: 'Sudut Visual FR5' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR6.png', width: 1920, height: 1080, label: 'Sudut Visual FR6' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR7.png', width: 1920, height: 1080, label: 'Sudut Visual FR7' },
      { src: 'asset/desain-3d/Booth Design Tumb/FR8.png', width: 1920, height: 1080, label: 'Sudut Visual FR8' }
    ]
  }),
  createArtworkWork({
    slug: 'meja-belajar',
    categoryId: 'desain-3d',
    variant: 1,
    roleId: 'Desain 3D',
    roleEn: '3D Design',
    titleId: 'Meja Belajar',
    titleEn: 'Study Desk (Meja Belajar)',
    thumbSrc: 'asset/desain-3d/Meja Belajar/1.png',
    thumbWidth: 1920,
    thumbHeight: 1080,
    keywordsId: ['Desain 3D', 'Furnitur', 'Interior'],
    keywordsEn: ['3D Design', 'Furniture', 'Interior'],
    frames: [
      { src: 'asset/desain-3d/Meja Belajar/1.png', width: 1920, height: 1080, label: 'Tampilan 01' },
      { src: 'asset/desain-3d/Meja Belajar/2.png', width: 1920, height: 1080, label: 'Tampilan 02' },
      { src: 'asset/desain-3d/Meja Belajar/3.png', width: 1920, height: 1080, label: 'Tampilan 03' }
    ]
  }),
  createArtworkWork({
    slug: 'ruang-tamu',
    categoryId: 'desain-3d',
    variant: 2,
    roleId: 'Desain 3D',
    roleEn: '3D Design',
    titleId: 'Ruang Tamu',
    titleEn: 'Living Room (Ruang Tamu)',
    thumbSrc: 'asset/desain-3d/Ruang Tamu/1.png',
    thumbWidth: 1920,
    thumbHeight: 1080,
    keywordsId: ['Desain 3D', 'Interior', 'Visualisasi'],
    keywordsEn: ['3D Design', 'Interior', 'Visualization'],
    frames: [
      { src: 'asset/desain-3d/Ruang Tamu/1.png', width: 1920, height: 1080, label: 'Tampilan 01' },
      { src: 'asset/desain-3d/Ruang Tamu/2.png', width: 1920, height: 1080, label: 'Tampilan 02' }
    ]
  }),
  createArtworkWork({
    slug: 'rumah-3d',
    categoryId: 'desain-3d',
    variant: 3,
    roleId: 'Desain 3D',
    roleEn: '3D Design',
    titleId: 'Rumah',
    titleEn: 'House Model (Rumah)',
    thumbSrc: 'asset/desain-3d/Rumah/Rumah1.png',
    thumbWidth: 1920,
    thumbHeight: 1080,
    keywordsId: ['Desain 3D', 'Arsitektur', 'Eksterior'],
    keywordsEn: ['3D Design', 'Architecture', 'Exterior'],
    frames: [
      { src: 'asset/desain-3d/Rumah/Rumah1.png', width: 1920, height: 1080, label: 'Rumah 01' },
      { src: 'asset/desain-3d/Rumah/Rumah2.png', width: 1920, height: 1080, label: 'Rumah 02' }
    ]
  }),

  // 2. Desain Cover Buku (2 karya)
  createArtworkWork({
    slug: 'cover-laporan-praktikum',
    categoryId: 'desain-cover-buku',
    variant: 4,
    roleId: 'Desain Cover Buku',
    roleEn: 'Book Cover Design',
    titleId: 'Cover Laporan Praktikum',
    titleEn: 'Practicum Report Cover',
    thumbSrc: 'asset/desain-cover-buku/Cover Laporan Praktikum.png',
    thumbWidth: 595,
    thumbHeight: 842,
    keywordsId: ['Cover Buku', 'Editorial', 'Laporan'],
    keywordsEn: ['Book Cover', 'Editorial', 'Report'],
    frames: [
      {
        src: 'asset/desain-cover-buku/Cover Laporan Praktikum.png',
        width: 595,
        height: 842,
        label: 'Cover Laporan Praktikum'
      }
    ]
  }),
  createArtworkWork({
    slug: 'cover-majalah-depan',
    categoryId: 'desain-cover-buku',
    variant: 5,
    roleId: 'Desain Cover Buku',
    roleEn: 'Book Cover Design',
    titleId: 'Cover Majalah Depan',
    titleEn: 'Magazine Front Cover',
    thumbSrc: 'asset/desain-cover-buku/Cover Majalah Depan.png',
    thumbWidth: 595,
    thumbHeight: 791,
    keywordsId: ['Cover Majalah', 'Publikasi', 'Tipografi'],
    keywordsEn: ['Magazine Cover', 'Publication', 'Typography'],
    frames: [
      {
        src: 'asset/desain-cover-buku/Cover Majalah Depan.png',
        width: 595,
        height: 791,
        label: 'Cover Majalah Depan'
      }
    ]
  }),

  // 3. Desain Logo (5 karya - Kompetisi I-CHIP + Logo Program Studi Event PPKO 2025)
  createArtworkWork({
    slug: 'logo-kompetisi-ichip',
    categoryId: 'desain-logo',
    variant: 0,
    roleId: 'Desain Logo',
    roleEn: 'Logo Design',
    titleId: 'Logo I-CHIP UMJ (Sayembara Logo)',
    titleEn: 'I-CHIP UMJ Logo (Competition)',
    thumbSrc: 'asset/desain-logo/Logo Kompetisi I-CHIP/0.png',
    thumbWidth: 1620,
    thumbHeight: 2025,
    keywordsId: ['Desain Logo', 'I-CHIP UMJ', 'Sayembara Logo'],
    keywordsEn: ['Logo Design', 'I-CHIP UMJ', 'Logo Competition'],
    frames: [
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/0.png', width: 1620, height: 2025, label: 'Konsep Utama Logo I-CHIP UMJ' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/1.png', width: 1620, height: 2025, label: 'Presentasi Slide 01' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/2.png', width: 1620, height: 2025, label: 'Presentasi Slide 02' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/3.png', width: 1620, height: 2025, label: 'Presentasi Slide 03' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/4.png', width: 1620, height: 2025, label: 'Presentasi Slide 04' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/5.png', width: 1620, height: 2025, label: 'Presentasi Slide 05' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/6.png', width: 1620, height: 2025, label: 'Aplikasi Identitas 06' },
      { src: 'asset/desain-logo/Logo Kompetisi I-CHIP/7.png', width: 1620, height: 2025, label: 'Aplikasi Bordir & Merchandise 07' }
    ]
  }),
  createArtworkWork({
    slug: 'logo-desain-grafis-ppko-2025',
    categoryId: 'desain-logo',
    variant: 0,
    yearId: '2025',
    yearEn: '2025',
    roleId: 'Desain Logo',
    roleEn: 'Logo Design',
    titleId: 'Logo Desain Grafis (PPKO 2025)',
    titleEn: 'Graphic Design Logo (PPKO 2025)',
    thumbSrc: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Desain Grafis.png',
    thumbWidth: 12726,
    thumbHeight: 12727,
    keywordsId: ['Desain Logo', 'PPKO 2025', 'Desain Grafis'],
    keywordsEn: ['Logo Design', 'PPKO 2025', 'Graphic Design'],
    frames: [
      {
        src: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Desain Grafis.png',
        width: 12726,
        height: 12727,
        label: 'Logo Desain Grafis - Event PPKO 2025'
      }
    ]
  }),
  createArtworkWork({
    slug: 'logo-penerbitan-ppko-2025',
    categoryId: 'desain-logo',
    variant: 1,
    yearId: '2025',
    yearEn: '2025',
    roleId: 'Desain Logo',
    roleEn: 'Logo Design',
    titleId: 'Logo Penerbitan (PPKO 2025)',
    titleEn: 'Publishing Logo (PPKO 2025)',
    thumbSrc: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Penerbitan.png',
    thumbWidth: 12727,
    thumbHeight: 12727,
    keywordsId: ['Desain Logo', 'PPKO 2025', 'Penerbitan'],
    keywordsEn: ['Logo Design', 'PPKO 2025', 'Publishing'],
    frames: [
      {
        src: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Penerbitan.png',
        width: 12727,
        height: 12727,
        label: 'Logo Penerbitan - Event PPKO 2025'
      }
    ]
  }),
  createArtworkWork({
    slug: 'logo-tick-ppko-2025',
    categoryId: 'desain-logo',
    variant: 2,
    yearId: '2025',
    yearEn: '2025',
    roleId: 'Desain Logo',
    roleEn: 'Logo Design',
    titleId: 'Logo Teknik Industri Cetak Kemasan',
    titleEn: 'Packaging Printing Engineering Logo',
    thumbSrc: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Teknik Industri Cetak Kemasan.png',
    thumbWidth: 12726,
    thumbHeight: 12726,
    keywordsId: ['Desain Logo', 'PPKO 2025', 'Cetak Kemasan'],
    keywordsEn: ['Logo Design', 'PPKO 2025', 'Packaging Printing'],
    frames: [
      {
        src: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Teknik Industri Cetak Kemasan.png',
        width: 12726,
        height: 12726,
        label: 'Logo Teknik Industri Cetak Kemasan - Event PPKO 2025'
      }
    ]
  }),
  createArtworkWork({
    slug: 'logo-trcg3d-ppko-2025',
    categoryId: 'desain-logo',
    variant: 3,
    yearId: '2025',
    yearEn: '2025',
    roleId: 'Desain Logo',
    roleEn: 'Logo Design',
    titleId: 'Logo TRCG 3 Dimensi (PPKO 2025)',
    titleEn: '3D Printing & Graphics Tech Logo',
    thumbSrc: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Teknologi Rekayasa Cetak dan Grafis 3 Dimensi.png',
    thumbWidth: 12727,
    thumbHeight: 12726,
    keywordsId: ['Desain Logo', 'PPKO 2025', 'Grafis 3 Dimensi'],
    keywordsEn: ['Logo Design', 'PPKO 2025', '3D Graphics Tech'],
    frames: [
      {
        src: 'asset/desain-logo/Logo Program Studi - Event PPKO 2025/Teknologi Rekayasa Cetak dan Grafis 3 Dimensi.png',
        width: 12727,
        height: 12726,
        label: 'Logo Teknologi Rekayasa Cetak dan Grafis 3 Dimensi - Event PPKO 2025'
      }
    ]
  }),

  // 4. Desain Sosial Media (7 karya; 3 thumbnail ringan teratas tampil di laci beranda)
  createArtworkWork({
    slug: 'teknologicetak-recap-kuliah-umum',
    categoryId: 'desain-sosial-media',
    variant: 3,
    yearId: '2026',
    yearEn: '2026',
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'teknologicetak.id: Recap Kuliah Umum',
    titleEn: 'teknologicetak.id: Guest Lecture Recap',
    thumbSrc: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/1.png',
    thumbWidth: 1080,
    thumbHeight: 1350,
    keywordsId: ['Sosial Media', 'teknologicetak.id', 'Kuliah Umum'],
    keywordsEn: ['Social Media', 'teknologicetak.id', 'Guest Lecture'],
    frames: [
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/1.png', width: 1080, height: 1350, label: 'Recap Kuliah Umum 01' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/2.png', width: 1080, height: 1350, label: 'Recap Kuliah Umum 02' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/3.png', width: 1080, height: 1350, label: 'Recap Kuliah Umum 03' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/4.png', width: 1080, height: 1350, label: 'Recap Kuliah Umum 04' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/5.png', width: 1080, height: 1350, label: 'Recap Kuliah Umum 05' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap Kuliah Umum/6.png', width: 1080, height: 1350, label: 'Recap Kuliah Umum 06' }
    ]
  }),
  createArtworkWork({
    slug: 'ppko-2026-trisula',
    categoryId: 'desain-sosial-media',
    variant: 4,
    yearId: '2026',
    yearEn: '2026',
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'PPKO 2026: Apa itu TRISULA',
    titleEn: 'PPKO 2026: About TRISULA',
    thumbSrc: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Apa Itu Trisula.png',
    thumbWidth: 2160,
    thumbHeight: 2700,
    keywordsId: ['Sosial Media', 'PPKO 2026', 'TRISULA'],
    keywordsEn: ['Social Media', 'PPKO 2026', 'TRISULA'],
    frames: [
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Apa Itu Trisula.png', width: 2160, height: 2700, label: 'Mengenal TRISULA 01' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Apa Itu Trisula 2.png', width: 2160, height: 2700, label: 'Mengenal TRISULA 02' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Apa Itu Trisula 3.png', width: 2160, height: 2700, label: 'Mengenal TRISULA 03' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Reveal Desa.png', width: 2160, height: 2700, label: 'Reveal Desa 01' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Reveal Desa 2.png', width: 2160, height: 2700, label: 'Reveal Desa 02' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Reveal Logo.png', width: 2160, height: 2700, label: 'Reveal Logo 01' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Reveal Logo 2.png', width: 2160, height: 2700, label: 'Reveal Logo 02' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Reveal Logo 3.png', width: 2160, height: 2700, label: 'Reveal Logo 03' },
      { src: 'asset/desain-sosial-media/instagram-ppko-2026/Apa itu TRISULA/Reveal Logo 4.png', width: 2160, height: 2700, label: 'Reveal Logo 04' }
    ]
  }),
  createArtworkWork({
    slug: 'poros-apresiasi-2025',
    categoryId: 'desain-sosial-media',
    variant: 4,
    yearId: '2025',
    yearEn: '2025',
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'Poros Apresiasi 2025',
    titleEn: 'Poros Apresiasi 2025',
    thumbSrc: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah.png',
    thumbWidth: 1080,
    thumbHeight: 1350,
    keywordsId: ['Sosial Media', 'Poros FM', 'Apresiasi 2025'],
    keywordsEn: ['Social Media', 'Poros FM', 'Appreciation 2025'],
    frames: [
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah.png', width: 1080, height: 1350, label: 'Slide 01' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah2.png', width: 1080, height: 1350, label: 'Slide 02' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah3.png', width: 1080, height: 1350, label: 'Slide 03' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah4.png', width: 1080, height: 1350, label: 'Slide 04' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah5.png', width: 1080, height: 1350, label: 'Slide 05' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah6.png', width: 1080, height: 1350, label: 'Slide 06' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah7.png', width: 1080, height: 1350, label: 'Slide 07' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/Poros Apresiasi 2025/Merah8.png', width: 1080, height: 1350, label: 'Slide 08' }
    ]
  }),
  createArtworkWork({
    slug: 'porosfm-in-numbers',
    categoryId: 'desain-sosial-media',
    variant: 5,
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'Poros FM: In Numbers',
    titleEn: 'Poros FM: In Numbers',
    thumbSrc: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/1.png',
    thumbWidth: 1080,
    thumbHeight: 1350,
    keywordsId: ['Sosial Media', 'Poros FM', 'In Numbers'],
    keywordsEn: ['Social Media', 'Poros FM', 'In Numbers'],
    frames: [
      { src: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/1.png', width: 1080, height: 1350, label: 'In Numbers 01' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/2.png', width: 1080, height: 1350, label: 'In Numbers 02' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/3.png', width: 1080, height: 1350, label: 'In Numbers 03' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/in numbers (1).png', width: 1080, height: 1350, label: 'Variasi 01' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/in numbers (2).png', width: 1080, height: 1350, label: 'Variasi 02' },
      { src: 'asset/desain-sosial-media/instagram-porosfm/InNumbers/in numbers (3).png', width: 1080, height: 1350, label: 'Variasi 03' }
    ]
  }),
  createArtworkWork({
    slug: 'teknologicetak-recap',
    categoryId: 'desain-sosial-media',
    variant: 0,
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'teknologicetak.id: Recap',
    titleEn: 'teknologicetak.id: Recap',
    thumbSrc: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (1).png',
    thumbWidth: 1080,
    thumbHeight: 1350,
    keywordsId: ['Sosial Media', 'teknologicetak.id', 'Carousel'],
    keywordsEn: ['Social Media', 'teknologicetak.id', 'Carousel'],
    frames: [
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (1).png', width: 1080, height: 1350, label: 'Recap 01' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (2).png', width: 1080, height: 1350, label: 'Recap 02' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (3).png', width: 1080, height: 1350, label: 'Recap 03' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (4).png', width: 1080, height: 1350, label: 'Recap 04' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (5).png', width: 1080, height: 1350, label: 'Recap 05' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (6).png', width: 1080, height: 1350, label: 'Recap 06' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (7).png', width: 1080, height: 1350, label: 'Recap 07' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (8).png', width: 1080, height: 1350, label: 'Recap 08' },
      { src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Recap/Recap (9).png', width: 1080, height: 1350, label: 'Recap 09' }
    ]
  }),
  createArtworkWork({
    slug: 'teknologicetak-visi-misi',
    categoryId: 'desain-sosial-media',
    variant: 1,
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'teknologicetak.id: Visi & Misi',
    titleEn: 'teknologicetak.id: Vision & Mission',
    thumbSrc: 'asset/desain-sosial-media/instagram-teknologicetak.id/Visi, Misi dan Keunggulan/Visi Keilmuan dan Keunggulan - 1.jpg',
    thumbWidth: 2160,
    thumbHeight: 2700,
    keywordsId: ['Sosial Media', 'teknologicetak.id', 'Visi Misi'],
    keywordsEn: ['Social Media', 'teknologicetak.id', 'Vision Mission'],
    frames: [
      {
        src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Visi, Misi dan Keunggulan/Visi Keilmuan dan Keunggulan - 1.jpg',
        width: 2160,
        height: 2700,
        label: 'Visi Keilmuan & Keunggulan 01'
      },
      {
        src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Visi, Misi dan Keunggulan/Visi Keilmuan dan Keunggulan - 2.jpg',
        width: 2160,
        height: 2700,
        label: 'Visi Keilmuan & Keunggulan 02'
      },
      {
        src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Visi, Misi dan Keunggulan/Visi, Misi dan Keunggulan - 1.png',
        width: 2160,
        height: 2700,
        label: 'Visi, Misi & Keunggulan 01'
      },
      {
        src: 'asset/desain-sosial-media/instagram-teknologicetak.id/Visi, Misi dan Keunggulan/Visi, Misi dan Keunggulan - 2.png',
        width: 2160,
        height: 2700,
        label: 'Visi, Misi & Keunggulan 02'
      }
    ]
  }),
  createArtworkWork({
    slug: 'porosfm-feed-reels',
    categoryId: 'desain-sosial-media',
    variant: 2,
    roleId: 'Desain Sosial Media',
    roleEn: 'Social Media Design',
    titleId: 'Poros FM: Grid Feed & Cover Reels',
    titleEn: 'Poros FM: Feed Grid & Reels Covers',
    thumbSrc: 'asset/desain-sosial-media/instagram-porosfm/Cover Reels - Porsi.png',
    thumbWidth: 1080,
    thumbHeight: 1920,
    keywordsId: ['Sosial Media', 'Poros FM', 'Feed & Reels'],
    keywordsEn: ['Social Media', 'Poros FM', 'Feed & Reels'],
    frames: [
      {
        src: 'asset/desain-sosial-media/instagram-porosfm/Grid Feed.png',
        width: 6220,
        height: 2700,
        label: 'Grid Feed Instagram Poros FM',
        wide: true
      },
      {
        src: 'asset/desain-sosial-media/instagram-porosfm/Cover Reels - Kita Anak IT! (1).png',
        width: 1620,
        height: 2880,
        label: 'Cover Reels - Kita Anak IT!'
      },
      {
        src: 'asset/desain-sosial-media/instagram-porosfm/Cover Reels - Porsi.png',
        width: 1080,
        height: 1920,
        label: 'Cover Reels - Porsi'
      }
    ]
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
  ui: {
    id: {
      siteTitle: '[Nama Anda], Portofolio Desain Editorial',
      footerNote: 'Portofolio Desain Editorial',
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
      homeIndex: {
        introRight: 'Halo, saya [Nama Anda]. [Profesi utama placeholder].',
        openCategory: 'Buka kategori',
        footnote: 'arahkan kursor ke baris kategori untuk melihat karya, klik untuk membuka kategori'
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
        itemsWord: 'karya'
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
        body: 'Tautan yang dibuka belum tersedia di data portofolio saat ini.',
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
      siteTitle: '[Your Name], Editorial Design Portfolio',
      footerNote: 'Editorial Design Portfolio',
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
      homeIndex: {
        introRight: 'Hello, I am [Your Name]. [Primary role placeholder].',
        openCategory: 'Open category',
        footnote: 'hover a category row to slide out previews, click to open category'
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
        itemsWord: 'works'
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
        body: 'The requested hash route is not registered in the current portfolio data.',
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
      email: 'masham.alfarizi@gmail.com',
      copyEmail: 'Salin alamat email',
      copiedEmail: 'Email disalin ke papan klip',
      socialLinks: [
        {
          id: 'instagram',
          label: 'Instagram @masham.alfrz',
          url: 'https://www.instagram.com/masham.alfrz/'
        }
      ]
    },
    en: {
      heading: "Let's work together",
      lead: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${LOREM_SENTENCE}`,
      email: 'masham.alfarizi@gmail.com',
      copyEmail: 'Copy email address',
      copiedEmail: 'Email copied to clipboard',
      socialLinks: [
        {
          id: 'instagram',
          label: 'Instagram @masham.alfrz',
          url: 'https://www.instagram.com/masham.alfrz/'
        }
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
