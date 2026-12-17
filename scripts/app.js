import { PORTFOLIO_DATA, getCategoryCounts } from '../data/portfolio.js';
import { buildPlaceholderDataUri } from './placeholders.js';
import {
  normalizeLanguage,
  parseHashRoute,
  buildHash,
  translateHash,
  filterWorksByCategory,
  getAdjacentCase
} from './router.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCategoryById(categoryId, data) {
  return data.categories.find((cat) => cat.id === categoryId) || null;
}

export function encodeAssetSrc(relativePath) {
  if (!relativePath) return '';
  return (
    './' +
    String(relativePath)
      .replace(/^\/+/, '')
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/')
  );
}

export function renderIndexDrawerMarkup(categoryId, lang, data, options = {}) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const hi = ui.homeIndex;
  const cat = getCategoryById(categoryId, data);
  if (!cat) return '';

  const matchingWorks = filterWorksByCategory(data.works, categoryId);
  const catHash = buildHash({ view: 'work', category: categoryId }, activeLang, data);
  const isFirstRow = Boolean(options.isFirstRow);

  const cardsMarkup = matchingWorks
    .slice(0, 3)
    .map((work, idx) => {
      const loc = work.locales[activeLang];
      const thumbWidth = work.thumbWidth || 360;
      const thumbHeight = work.thumbHeight || 270;
      const src = work.thumbSrc
        ? encodeAssetSrc(work.thumbSrc)
        : buildPlaceholderDataUri({
            id: `${work.slug}-drawer`,
            label: work.thumbLabel,
            ratioWidth: 360,
            ratioHeight: 270,
            variant: work.variant
          });
      const caseHref = buildHash({ view: 'case', slug: work.slug }, activeLang, data);
      const priorityAttr = isFirstRow && idx === 0 ? ' fetchpriority="high"' : '';
      const loadingAttr = isFirstRow ? '' : ' loading="lazy"';

      return `
        <a class="index-drawer-card" href="${escapeHtml(caseHref)}">
          <div class="index-drawer-thumb">
            <img src="${escapeHtml(src)}" width="${thumbWidth}" height="${thumbHeight}" alt="${escapeHtml(loc.title)}" decoding="async"${loadingAttr}${priorityAttr}>
          </div>
          <span class="index-drawer-title">${escapeHtml(loc.title)}</span>
        </a>
      `;
    })
    .join('');

  return `
    <div class="index-drawer-content">
      <div class="index-drawer-cards">${cardsMarkup}</div>
      <div class="index-drawer-actions">
        <a class="btn-outline" href="${catHash}">${escapeHtml(hi.openCategory)} →</a>
      </div>
    </div>
  `;
}

export function renderHomeAndContactMarkup(lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const hi = ui.homeIndex;
  const contact = data.contact[activeLang];
  const homeId = activeLang === 'en' ? 'home' : 'beranda';
  const contactId = activeLang === 'en' ? 'contact' : 'kontak';
  const counts = getCategoryCounts(data.works);

  const rows = data.categories
    .map((cat, idx) => {
      const numStr = String(idx + 1).padStart(2, '0');
      const countStr = String(counts[cat.id] || 0).padStart(2, '0');
      const catHash = buildHash({ view: 'work', category: cat.id }, activeLang, data);
      const drawerId = `drawer-${escapeHtml(cat.id)}`;
      const drawerInner = renderIndexDrawerMarkup(cat.id, activeLang, data, { isFirstRow: idx === 0 });

      return `
        <li class="index-row" data-category="${escapeHtml(cat.id)}">
          <a class="index-row-link" href="${catHash}" data-category="${escapeHtml(cat.id)}">
            <span class="index-num">[${numStr}]</span>
            <span class="index-role">${escapeHtml(cat.label[activeLang])}</span>
            <span class="index-sub">${escapeHtml(cat.subtitle[activeLang])}</span>
            <span class="index-count">${countStr}</span>
            <span class="index-year">${escapeHtml(cat.yearRange)}</span>
          </a>
          <div class="index-row-drawer" id="${drawerId}" aria-hidden="true">
            <div class="index-row-drawer-inner">
              ${drawerInner}
            </div>
          </div>
        </li>
      `;
    })
    .join('');

  const socialItems = contact.socialLinks
    .map((item) => {
      if (item.url) {
        return `<li class="big-link-item">
        <a class="big-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)}</a>
      </li>`;
      }
      return `<li class="big-link-item">
        <button type="button" class="big-link" data-action="open-placeholder-modal" data-slot-name="${escapeHtml(item.label)}">${escapeHtml(item.label)}</button>
      </li>`;
    })
    .join('');

  return `
    <section id="${homeId}" class="home-layout-01" aria-label="${escapeHtml(ui.nav.backHome)}">
      <div class="home-topbar">
        <span class="muted-label">${escapeHtml(ui.nav.backHome)}</span>
        <h1 class="index-intro">${escapeHtml(hi.introRight)}</h1>
      </div>
      <ul class="index-list">${rows}</ul>
      <p class="home-footnote">${escapeHtml(hi.footnote)}</p>
    </section>
    <section id="${contactId}" class="contact-block" aria-labelledby="contact-heading">
      <h2 id="contact-heading" class="section-heading" tabindex="-1">${escapeHtml(contact.heading)}</h2>
      <ul class="big-links">
        ${socialItems}
        <li class="big-link-item">
          <a class="big-link" href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
          <button type="button" class="btn-outline" data-action="copy-email">${escapeHtml(contact.copyEmail)}</button>
          <span id="copy-feedback" class="sr-only" aria-live="polite"></span>
        </li>
      </ul>
      <p class="contact-lead">${escapeHtml(contact.lead)}</p>
    </section>
  `;
}

export function renderWorkGridMarkup(works, activeCategory, lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];

  if (!Array.isArray(works) || works.length === 0) {
    return `
      <div class="state-panel state-empty" data-empty-category="${escapeHtml(activeCategory || '')}">
        <h2>${escapeHtml(ui.work.emptyTitle)}</h2>
        <p>${escapeHtml(ui.work.emptyBody)}</p>
        <div class="state-actions">
          <button type="button" class="btn-outline" data-action="reset-filter">${escapeHtml(ui.work.resetFilter)}</button>
        </div>
      </div>
    `;
  }

  const cards = works
    .map((work, idx) => {
      const loc = work.locales[activeLang];
      const cat = getCategoryById(work.categoryId, data);
      const num = String(idx + 1).padStart(2, '0');
      const thumbWidth = work.thumbWidth || 800;
      const thumbHeight = work.thumbHeight || 640;
      const src = work.thumbSrc
        ? encodeAssetSrc(work.thumbSrc)
        : buildPlaceholderDataUri({
            id: work.slug,
            label: work.thumbLabel,
            ratioWidth: 800,
            ratioHeight: 640,
            variant: work.variant
          });
      const href = work.externalUrl || buildHash({ view: 'case', slug: work.slug }, activeLang, data);
      const priorityAttr = idx === 0 ? ' fetchpriority="high"' : '';
      const loadingAttr = idx >= 4 ? ' loading="lazy"' : '';

      return `
        <article class="wc">
          <a class="wc-card-link" href="${escapeHtml(href)}" draggable="false">
            <div class="wc-media">
              <img src="${escapeHtml(src)}" width="${thumbWidth}" height="${thumbHeight}" alt="${escapeHtml(loc.title)}" draggable="false" decoding="async"${loadingAttr}${priorityAttr}>
            </div>
            <div class="wc-body">
              <div class="wc-top">
                <span>${num}</span>
                <span>${escapeHtml(cat ? cat.shortLabel[activeLang] : '')}</span>
              </div>
              <h2 class="wc-title">${escapeHtml(loc.title)}</h2>
            </div>
          </a>
        </article>
      `;
    })
    .join('');

  return `
    <div class="works" id="works-scroller">
      <div class="wtrack">${cards}</div>
    </div>
  `;
}

export function renderWorkViewMarkup(activeCategory, lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const counts = getCategoryCounts(data.works);
  const filteredWorks = filterWorksByCategory(data.works, activeCategory);
  const totalCount = String(data.works.length).padStart(2, '0');

  const allPressed = activeCategory ? 'false' : 'true';
  const allBtn = `<button type="button" class="wcat-btn${!activeCategory ? ' is-active' : ''}" data-filter="" aria-pressed="${allPressed}"><span>${escapeHtml(ui.work.allFilter)}</span><span class="wcat-count">${totalCount}</span></button>`;

  const catButtons = data.categories
    .map((cat) => {
      const isSelected = activeCategory === cat.id;
      const count = String(counts[cat.id] || 0).padStart(2, '0');
      return `<button type="button" class="wcat-btn${isSelected ? ' is-active' : ''}" data-filter="${escapeHtml(cat.id)}" aria-pressed="${isSelected ? 'true' : 'false'}"><span>${escapeHtml(cat.shortLabel[activeLang])}</span><span class="wcat-count">${count}</span></button>`;
    })
    .join('');

  return `
    <section class="work-view" aria-labelledby="work-heading">
      <div class="work-head">
        <div>
          <h1 id="work-heading" class="work-title">${escapeHtml(ui.work.heading)}</h1>
          <div class="wcats" role="group" aria-label="${escapeHtml(ui.work.heading)}">
            ${allBtn}
            ${catButtons}
          </div>
        </div>
        <div class="work-controls">
          <button type="button" class="work-step-btn" data-action="scroll-prev" aria-label="${escapeHtml(ui.work.prevScroll)}">←</button>
          <button type="button" class="work-step-btn" data-action="scroll-next" aria-label="${escapeHtml(ui.work.nextScroll)}">→</button>
        </div>
      </div>
      ${renderWorkGridMarkup(filteredWorks, activeCategory, activeLang, data)}
    </section>
  `;
}

export function renderCaseStudyMarkup(work, index, total, lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const loc = work.locales[activeLang];
  const cat = getCategoryById(work.categoryId, data);
  const adj = getAdjacentCase(data.works, work.slug);
  const nextWork = adj.next || work;
  const nextLoc = nextWork.locales[activeLang];

  const catHash = buildHash({ view: 'work', category: work.categoryId }, activeLang, data);
  const homeHash = buildHash({ view: 'home' }, activeLang, data);
  const counterText = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

  const keywordsMarkup = loc.keywords.map((kw) => `<li>${escapeHtml(kw)}</li>`).join('');

  const galleryMarkup = work.gallery
    .map((frame, frameIdx) => {
      const caption = frame.caption[activeLang] || frame.label;
      const frameClass = frame.wide ? 'vframe vframe-wide' : 'vframe';
      const aspectStyle = `style="aspect-ratio: ${frame.ratioWidth} / ${frame.ratioHeight};"`;
      if (frame.motion) {
        return `
          <figure class="${frameClass}">
            <div class="vframe-media" ${aspectStyle}>
              <div class="motion-stage" role="img" aria-label="${escapeHtml(caption)}">
                <div class="motion-ring"></div>
                <div class="motion-bar"></div>
              </div>
              <button type="button" class="vbtn" data-action="toggle-motion" aria-pressed="true">${escapeHtml(ui.caseStudy.motionPause)}</button>
            </div>
            <figcaption class="vframe-caption">${escapeHtml(caption)}</figcaption>
          </figure>
        `;
      }
      const src = frame.src
        ? encodeAssetSrc(frame.src)
        : buildPlaceholderDataUri({
            id: frame.id,
            label: frame.label,
            ratioWidth: frame.ratioWidth,
            ratioHeight: frame.ratioHeight,
            variant: frame.variant
          });
      const loadingAttr = frameIdx === 0 ? ' fetchpriority="high"' : ' loading="lazy"';
      return `
        <figure class="${frameClass}">
          <div class="vframe-media" ${aspectStyle}>
            <img src="${escapeHtml(src)}" width="${frame.ratioWidth}" height="${frame.ratioHeight}" alt="${escapeHtml(caption)}" decoding="async"${loadingAttr}>
          </div>
          <figcaption class="vframe-caption">${escapeHtml(caption)}</figcaption>
        </figure>
      `;
    })
    .join('');

  return `
    <article class="editorial-view case-view">
      <div class="case-top">
        <a class="back-link" href="${catHash}">← ${escapeHtml(cat ? cat.shortLabel[activeLang] : ui.nav.allWork)}</a>
        <span class="case-counter">${counterText}</span>
      </div>

      <h1 class="page-title">${escapeHtml(loc.title)}</h1>

      <div class="case-meta">
        <div class="meta-cell">
          <span class="muted-label">${escapeHtml(ui.caseStudy.metaCategory)}</span>
          <span class="meta-value">${escapeHtml(cat ? cat.shortLabel[activeLang] : '')}</span>
        </div>
        <div class="meta-cell">
          <span class="muted-label">${escapeHtml(ui.caseStudy.metaYear)}</span>
          <span class="meta-value">${escapeHtml(loc.year)}</span>
        </div>
        <div class="meta-cell">
          <span class="muted-label">${escapeHtml(ui.caseStudy.metaRole)}</span>
          <span class="meta-value">${escapeHtml(loc.roleLabel)}</span>
        </div>
        <div class="meta-cell">
          <span class="muted-label">${escapeHtml(ui.caseStudy.metaStatus)}</span>
          <span class="meta-value">${escapeHtml(loc.status)}</span>
        </div>
      </div>

      <section class="case-desc grid5" aria-labelledby="case-about-heading">
        <div class="col-span-2">
          <h2 id="case-about-heading" class="sub-heading">${escapeHtml(loc.aboutHeading)}</h2>
        </div>
        <div class="col-span-3">
          <p class="lead-copy">${escapeHtml(loc.overview)}</p>
        </div>
      </section>

      <section class="case-proc" aria-labelledby="case-process-heading">
        <h2 id="case-process-heading" class="sr-only">${escapeHtml(ui.caseStudy.processTitle)}</h2>
        <div class="proc-row grid5">
          <div class="col-span-2"><span class="sub-heading">${escapeHtml(ui.caseStudy.briefLabel)}</span></div>
          <div class="col-span-3"><p class="lead-copy">${escapeHtml(loc.brief)}</p></div>
        </div>
        <div class="proc-row grid5">
          <div class="col-span-2"><span class="sub-heading">${escapeHtml(ui.caseStudy.researchLabel)}</span></div>
          <div class="col-span-3"><p>${escapeHtml(loc.research)}</p></div>
        </div>
        <div class="proc-row grid5">
          <div class="col-span-2"><span class="sub-heading">${escapeHtml(ui.caseStudy.keywordsLabel)}</span></div>
          <div class="col-span-3"><ul class="kw">${keywordsMarkup}</ul></div>
        </div>
      </section>

      <div class="vrow${work.gallery.length === 1 ? ' vrow--single' : ''}">
        ${galleryMarkup}
      </div>

      <nav class="case-next" aria-label="${escapeHtml(ui.nav.caseNavLabel)}">
        <a class="back-link" href="${homeHash}">← ${escapeHtml(ui.nav.backHome)}</a>
        <a class="next-link" href="#case-${escapeHtml(nextWork.slug)}">${escapeHtml(nextLoc.title)} →</a>
      </nav>
    </article>
  `;
}

export function renderAboutMarkup(lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const about = data.about[activeLang];
  const homeHash = buildHash({ view: 'home' }, activeLang, data);
  const contactHash = buildHash({ view: 'contact' }, activeLang, data);

  const portraitSrc = buildPlaceholderDataUri({
    id: 'about-portrait',
    label: about.portraitLabel,
    ratioWidth: 800,
    ratioHeight: 640,
    variant: 3
  });

  const storyMarkup = about.storyParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
  const servicesMarkup = about.services.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const principlesMarkup = about.principles
    .map(
      (item, idx) => `<li class="principle-row grid5">
        <div class="col-span-2 principle-head">
          <span class="principle-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span>
          <h3 class="principles-title">${escapeHtml(item.title)}</h3>
          <span class="principle-rule" aria-hidden="true"></span>
        </div>
        <div class="col-span-3">
          <p class="principles-body">${escapeHtml(item.body)}</p>
        </div>
      </li>`
    )
    .join('');
  const clientsMarkup = about.clients
    .map(
      (client) => `<article class="client-card">
        <h3>${escapeHtml(client.title)}</h3>
        <p>${escapeHtml(client.note)}</p>
      </article>`
    )
    .join('');
  const toolsMarkup = about.tools.map((tool) => `<li>${escapeHtml(tool)}</li>`).join('');

  return `
    <article class="editorial-view about-view">
      <h1 class="page-title">${escapeHtml(about.heading)}</h1>

      <div class="ab-lead grid5">
        <div class="col-span-3">
          <p class="lead-copy">${escapeHtml(about.lead)}</p>
        </div>
        <div class="col-span-2">
          <div class="portrait-box">
            <img src="${portraitSrc}" width="800" height="640" fetchpriority="high" alt="${escapeHtml(about.portraitLabel)}">
          </div>
        </div>
      </div>

      <div class="case-proc">
        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.storyTitle)}</h2></div>
          <div class="col-span-3"><div class="story-columns">${storyMarkup}</div></div>
        </section>

        <section class="proc-row grid5 about-split-row">
          <div class="col-span-2 about-col-stack">
            <h2 class="sub-heading">${escapeHtml(about.sections.servicesTitle)}</h2>
            <ul class="plain-list">${servicesMarkup}</ul>
          </div>
          <div class="col-span-3 about-col-stack">
            <h2 class="sub-heading">${escapeHtml(about.sections.toolsTitle)}</h2>
            <ul class="kw">${toolsMarkup}</ul>
          </div>
        </section>

        <section class="proc-row about-principles-section">
          <h2 class="sub-heading">${escapeHtml(about.sections.principlesTitle)}</h2>
          <ol class="principles-rows">${principlesMarkup}</ol>
        </section>

        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.clientsTitle)}</h2></div>
          <div class="col-span-3"><div class="client-grid">${clientsMarkup}</div></div>
        </section>
      </div>

      <nav class="case-next" aria-label="${escapeHtml(ui.nav.aboutNavLabel)}">
        <a class="back-link" href="${homeHash}">← ${escapeHtml(ui.nav.backHome)}</a>
        <a class="next-link" href="${contactHash}">${escapeHtml(about.ctaContact)} →</a>
      </nav>
    </article>
  `;
}

export function renderErrorMarkup(lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const workHash = buildHash({ view: 'work' }, activeLang, data);
  const homeHash = buildHash({ view: 'home' }, activeLang, data);

  return `
    <section class="editorial-view">
      <div class="state-panel">
        <h1>${escapeHtml(ui.error.title)}</h1>
        <p>${escapeHtml(ui.error.body)}</p>
        <div class="state-actions">
          <a class="btn-outline" href="${workHash}">${escapeHtml(ui.error.backToWork)}</a>
          <a class="btn-outline" href="${homeHash}">${escapeHtml(ui.error.backToHome)}</a>
        </div>
      </div>
    </section>
  `;
}

function mountPortfolioApp() {
  const appRoot = document.getElementById('app-root');
  if (!appRoot) return;

  const state = {
    lang: normalizeLanguage(localStorage.getItem('portfolio_lang') || document.documentElement.lang),
    expandedCategory: null,
    drawerPinned: false,
    hoverCloseTimer: null,
    suppressFocusOpen: false,
    lastFocusedBeforeModal: null,
    lastFocusedBeforeDrawer: null,
    dragContext: {
      scroller: null,
      isPointerDown: false,
      dragged: false,
      startX: 0,
      startScroll: 0
    }
  };

  const els = {
    body: document.body,
    skipLink: document.querySelector('.skip-link'),
    headerBackLink: document.getElementById('header-back-link'),
    mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
    primaryNav: document.getElementById('primary-nav'),
    navAllWork: document.getElementById('nav-all-work'),
    navAbout: document.getElementById('nav-about'),
    navContact: document.getElementById('nav-contact'),
    langToggle: document.getElementById('lang-toggle'),
    viewStatus: document.getElementById('view-status'),
    footerNote: document.getElementById('footer-note'),
    footerOwner: document.getElementById('footer-owner'),
    modal: document.getElementById('placeholder-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalBody: document.getElementById('modal-body'),
    modalSlotLabel: document.getElementById('modal-slot-label'),
    modalSlotValue: document.getElementById('modal-slot-value'),
    modalCloseBtn: document.getElementById('modal-close-btn')
  };

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHover = () =>
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function setMobileMenuOpen(open) {
    els.primaryNav.classList.toggle('is-open', open);
    els.mobileMenuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    const ui = PORTFOLIO_DATA.ui[state.lang];
    els.mobileMenuToggle.textContent = open ? ui.nav.menuClose : ui.nav.menuOpen;
  }

  function clearHoverCloseTimer() {
    if (state.hoverCloseTimer) {
      clearTimeout(state.hoverCloseTimer);
      state.hoverCloseTimer = null;
    }
  }

  function syncDrawerState() {
    appRoot.querySelectorAll('.index-row').forEach((row) => {
      const isExpanded = row.dataset.category === state.expandedCategory;
      row.classList.toggle('is-expanded', isExpanded);
      const drawer = row.querySelector('.index-row-drawer');
      if (drawer) {
        drawer.setAttribute('aria-hidden', isExpanded ? 'false' : 'true');
        if ('inert' in drawer) drawer.inert = !isExpanded;
      }
    });
  }

  function openIndexDrawer(categoryId, triggerEl = null, pinned = false) {
    clearHoverCloseTimer();
    if (!categoryId) return;
    state.expandedCategory = categoryId;
    state.drawerPinned = pinned;
    if (triggerEl) state.lastFocusedBeforeDrawer = triggerEl;
    syncDrawerState();
  }

  function closeIndexDrawer(restoreFocus = false) {
    clearHoverCloseTimer();
    state.expandedCategory = null;
    state.drawerPinned = false;
    syncDrawerState();

    if (restoreFocus && state.lastFocusedBeforeDrawer) {
      state.suppressFocusOpen = true;
      state.lastFocusedBeforeDrawer.focus();
      state.lastFocusedBeforeDrawer = null;
      requestAnimationFrame(() => {
        state.suppressFocusOpen = false;
      });
    }
  }

  function updateCarouselButtons() {
    const scroller = document.getElementById('works-scroller');
    const prevBtn = appRoot.querySelector('[data-action="scroll-prev"]');
    const nextBtn = appRoot.querySelector('[data-action="scroll-next"]');
    if (!scroller || !prevBtn || !nextBtn) return;

    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    prevBtn.disabled = scroller.scrollLeft <= 2;
    nextBtn.disabled = maxScroll <= 2 || scroller.scrollLeft >= maxScroll - 2;
  }

  function syncChromeLabels(route) {
    const ui = PORTFOLIO_DATA.ui[state.lang];
    document.documentElement.lang = state.lang;
    document.title = ui.siteTitle;

    els.skipLink.textContent = ui.skipToContent;
    els.navAllWork.textContent = ui.nav.allWork;
    els.navAllWork.href = buildHash({ view: 'work' }, state.lang, PORTFOLIO_DATA);
    els.navAbout.textContent = ui.nav.about;
    els.navAbout.href = buildHash({ view: 'about' }, state.lang, PORTFOLIO_DATA);
    els.navContact.textContent = ui.nav.contact;
    els.navContact.href = buildHash({ view: 'contact' }, state.lang, PORTFOLIO_DATA);
    els.langToggle.textContent = ui.nav.switchLang;
    els.langToggle.setAttribute('aria-label', ui.nav.switchLangLabel);
    els.primaryNav.setAttribute('aria-label', ui.nav.navLabel);
    els.footerOwner.textContent = `${PORTFOLIO_DATA.ownerPlaceholder[state.lang]}, ${PORTFOLIO_DATA.yearLabel}`;
    els.footerNote.textContent = ui.footerNote;

    els.modalTitle.textContent = ui.modal.placeholderTitle;
    els.modalBody.textContent = ui.modal.placeholderBody;
    els.modalSlotLabel.textContent = ui.modal.slotLabel;
    els.modalCloseBtn.textContent = ui.modal.close;

    els.navAllWork.removeAttribute('aria-current');
    els.navAbout.removeAttribute('aria-current');
    els.navContact.removeAttribute('aria-current');

    if (route.view === 'work') els.navAllWork.setAttribute('aria-current', 'page');
    if (route.view === 'about') els.navAbout.setAttribute('aria-current', 'page');
    if (route.view === 'contact') els.navContact.setAttribute('aria-current', 'page');

    const showBackHome = route.view === 'work' || route.view === 'about' || route.view === 'case' || route.view === 'error';
    if (route.view === 'case') {
      const work = PORTFOLIO_DATA.works[route.workIndex];
      const cat = work ? getCategoryById(work.categoryId, PORTFOLIO_DATA) : null;
      els.headerBackLink.hidden = false;
      els.headerBackLink.href = buildHash({ view: 'work', category: work?.categoryId }, state.lang, PORTFOLIO_DATA);
      els.headerBackLink.textContent = `← ${cat ? cat.shortLabel[state.lang] : ui.nav.allWork}`;
    } else if (showBackHome) {
      els.headerBackLink.hidden = false;
      els.headerBackLink.href = buildHash({ view: 'home' }, state.lang, PORTFOLIO_DATA);
      els.headerBackLink.textContent = `← ${ui.nav.backHome}`;
    } else {
      els.headerBackLink.hidden = true;
    }

    els.body.dataset.view = route.view === 'contact' ? 'home' : route.view;
    setMobileMenuOpen(false);
  }

  function wireHomeInteractions() {
    syncDrawerState();

    const listEl = appRoot.querySelector('.index-list');
    if (!listEl) return;

    listEl.querySelectorAll('.index-row').forEach((row) => {
      const categoryId = row.dataset.category;
      const rowLink = row.querySelector('.index-row-link');

      row.addEventListener('mouseenter', () => {
        if (supportsHover() && !state.drawerPinned) {
          openIndexDrawer(categoryId, null, false);
        }
      });

      row.addEventListener('mouseleave', (event) => {
        if (!supportsHover() || state.drawerPinned) return;
        const nextRow = event.relatedTarget?.closest?.('.index-row');
        if (nextRow) return;
        clearHoverCloseTimer();
        state.hoverCloseTimer = setTimeout(() => {
          if (!state.drawerPinned) closeIndexDrawer(false);
        }, 75);
      });

      if (rowLink) {
        rowLink.addEventListener('focus', () => {
          if (state.suppressFocusOpen) {
            state.suppressFocusOpen = false;
            return;
          }
          if (supportsHover() && !state.drawerPinned) {
            openIndexDrawer(categoryId, rowLink, false);
          }
        });
        rowLink.addEventListener('click', (event) => {
          if (!supportsHover() && state.expandedCategory !== categoryId) {
            event.preventDefault();
            openIndexDrawer(categoryId, rowLink, true);
          }
        });
      }
    });

    listEl.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (state.drawerPinned || !state.expandedCategory) return;
        const active = document.activeElement;
        if (active && listEl.contains(active)) return;
        closeIndexDrawer(false);
      });
    });
  }

  function wireWorkInteractions() {
    const scroller = document.getElementById('works-scroller');
    if (!scroller) return;

    updateCarouselButtons();
    scroller.addEventListener('scroll', updateCarouselButtons, { passive: true });
    scroller.addEventListener('dragstart', (event) => event.preventDefault());

    state.dragContext.scroller = scroller;
    state.dragContext.isPointerDown = false;
    state.dragContext.dragged = false;

    scroller.addEventListener(
      'wheel',
      (event) => {
        if (window.innerWidth <= 600) return;
        if (scroller.scrollWidth <= scroller.clientWidth) return;
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          scroller.scrollLeft += event.deltaY;
        }
      },
      { passive: false }
    );

    scroller.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || window.innerWidth <= 600) return;
      state.dragContext.isPointerDown = true;
      state.dragContext.dragged = false;
      state.dragContext.startX = event.clientX;
      state.dragContext.startScroll = scroller.scrollLeft;
    });

    scroller.addEventListener('pointermove', (event) => {
      if (!state.dragContext.isPointerDown) return;
      const dx = event.clientX - state.dragContext.startX;
      if (Math.abs(dx) > 6) state.dragContext.dragged = true;
      if (state.dragContext.dragged) scroller.scrollLeft = state.dragContext.startScroll - dx;
    });

    scroller.addEventListener(
      'click',
      (event) => {
        if (state.dragContext.dragged) {
          event.preventDefault();
          state.dragContext.dragged = false;
        }
      },
      true
    );
  }

  function wireMotionControls() {
    const reduced = prefersReducedMotion();
    if (reduced) {
      appRoot.querySelectorAll('.motion-stage').forEach((stage) => stage.classList.add('is-paused'));
      appRoot.querySelectorAll('[data-action="toggle-motion"]').forEach((btn) => {
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = PORTFOLIO_DATA.ui[state.lang].caseStudy.motionPlay;
      });
    }
  }

  function openPlaceholderModal(slotName, triggerEl) {
    state.lastFocusedBeforeModal = triggerEl;
    els.modalSlotValue.textContent = slotName;
    if (typeof els.modal.showModal === 'function') {
      els.modal.showModal();
    } else {
      els.modal.setAttribute('open', '');
    }
    els.modalCloseBtn.focus();
  }

  function closePlaceholderModal() {
    if (typeof els.modal.close === 'function' && els.modal.open) {
      els.modal.close();
    } else {
      els.modal.removeAttribute('open');
    }
    if (state.lastFocusedBeforeModal) {
      state.lastFocusedBeforeModal.focus();
      state.lastFocusedBeforeModal = null;
    }
  }

  function renderCurrentRoute(eventOrOptions) {
    const preserveScroll = Boolean(eventOrOptions && eventOrOptions.preserveScroll);
    const savedX = preserveScroll ? Number(eventOrOptions.scrollX) || 0 : 0;
    const savedY = preserveScroll ? Number(eventOrOptions.scrollY) || 0 : 0;

    const ui = PORTFOLIO_DATA.ui[state.lang];
    const route = parseHashRoute(window.location.hash, state.lang, PORTFOLIO_DATA);
    if (!preserveScroll) closeIndexDrawer(false);
    syncChromeLabels(route);

    els.viewStatus.textContent = ui.nav.announcedView[route.view] || '';

    if (route.view === 'home' || route.view === 'contact') {
      appRoot.innerHTML = renderHomeAndContactMarkup(state.lang, PORTFOLIO_DATA);
      wireHomeInteractions();
      if (!preserveScroll) {
        if (route.view === 'contact') {
          const contactId = state.lang === 'en' ? 'contact' : 'kontak';
          const contactSection = document.getElementById(contactId);
          const contactHeading = document.getElementById('contact-heading');
          if (contactSection) {
            contactSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          }
          if (contactHeading) contactHeading.focus({ preventScroll: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }
    } else if (route.view === 'work') {
      appRoot.innerHTML = renderWorkViewMarkup(route.category, state.lang, PORTFOLIO_DATA);
      wireWorkInteractions();
      if (!preserveScroll) window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (route.view === 'case') {
      const work = PORTFOLIO_DATA.works[route.workIndex];
      appRoot.innerHTML = renderCaseStudyMarkup(
        work,
        route.workIndex,
        route.totalWorks,
        state.lang,
        PORTFOLIO_DATA
      );
      wireMotionControls();
      if (!preserveScroll) window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (route.view === 'about') {
      appRoot.innerHTML = renderAboutMarkup(state.lang, PORTFOLIO_DATA);
      if (!preserveScroll) window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      appRoot.innerHTML = renderErrorMarkup(state.lang, PORTFOLIO_DATA);
      if (!preserveScroll) window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (preserveScroll) {
      window.scrollTo({ top: savedY, left: savedX, behavior: 'auto' });
    }
  }

  // Event wiring
  window.addEventListener('hashchange', renderCurrentRoute);
  window.addEventListener('resize', updateCarouselButtons, { passive: true });

  els.langToggle.addEventListener('click', () => {
    const savedX = window.scrollX;
    const savedY = window.scrollY;
    const nextLang = state.lang === 'id' ? 'en' : 'id';
    const translatedHash = translateHash(window.location.hash, nextLang, PORTFOLIO_DATA);
    state.lang = nextLang;
    localStorage.setItem('portfolio_lang', nextLang);
    if (window.location.hash && window.location.hash !== translatedHash) {
      history.replaceState(null, '', translatedHash);
    }
    renderCurrentRoute({ preserveScroll: true, scrollX: savedX, scrollY: savedY });
  });

  els.mobileMenuToggle.addEventListener('click', () => {
    const isOpen = els.primaryNav.classList.contains('is-open');
    setMobileMenuOpen(!isOpen);
  });

  els.primaryNav.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    setMobileMenuOpen(false);
    const href = link.getAttribute('href');
    if (href === window.location.hash) {
      event.preventDefault();
      renderCurrentRoute();
    }
  });

  els.headerBackLink.addEventListener('click', (event) => {
    const href = els.headerBackLink.getAttribute('href');
    if (href === window.location.hash) {
      event.preventDefault();
      renderCurrentRoute();
    }
  });

  const stopGlobalDrag = () => {
    state.dragContext.isPointerDown = false;
  };
  window.addEventListener('pointerup', stopGlobalDrag);
  window.addEventListener('pointercancel', stopGlobalDrag);

  els.modalCloseBtn.addEventListener('click', closePlaceholderModal);
  els.modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    closePlaceholderModal();
  });
  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) closePlaceholderModal();
  });

  appRoot.addEventListener('click', async (event) => {
    const filterBtn = event.target.closest('.wcat-btn');
    if (filterBtn) {
      const catId = filterBtn.dataset.filter || null;
      window.location.hash = buildHash({ view: 'work', category: catId }, state.lang, PORTFOLIO_DATA);
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === 'reset-filter') {
      window.location.hash = buildHash({ view: 'work', category: null }, state.lang, PORTFOLIO_DATA);
    } else if (action === 'scroll-prev' || action === 'scroll-next') {
      const scroller = document.getElementById('works-scroller');
      if (!scroller) return;
      const step = Math.max(280, Math.round(scroller.clientWidth * 0.68));
      scroller.scrollBy({
        left: action === 'scroll-next' ? step : -step,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    } else if (action === 'toggle-motion') {
      const stage = actionEl.closest('.vframe-media')?.querySelector('.motion-stage');
      if (!stage) return;
      const isCurrentlyRunning = actionEl.getAttribute('aria-pressed') === 'true';
      const nextRunning = !isCurrentlyRunning;
      stage.classList.toggle('is-paused', !nextRunning);
      actionEl.setAttribute('aria-pressed', nextRunning ? 'true' : 'false');
      const labels = PORTFOLIO_DATA.ui[state.lang].caseStudy;
      actionEl.textContent = nextRunning ? labels.motionPause : labels.motionPlay;
    } else if (action === 'open-placeholder-modal') {
      openPlaceholderModal(actionEl.dataset.slotName || '', actionEl);
    } else if (action === 'copy-email') {
      const contact = PORTFOLIO_DATA.contact[state.lang];
      try {
        await navigator.clipboard.writeText(contact.email);
      } catch {
        const helper = document.createElement('textarea');
        helper.value = contact.email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'absolute';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        helper.remove();
      }
      actionEl.textContent = contact.copiedEmail;
      const feedback = document.getElementById('copy-feedback');
      if (feedback) feedback.textContent = contact.copiedEmail;
      setTimeout(() => {
        actionEl.textContent = contact.copyEmail;
      }, 2400);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (state.expandedCategory) closeIndexDrawer(true);
    if (els.primaryNav.classList.contains('is-open')) {
      setMobileMenuOpen(false);
      els.mobileMenuToggle.focus();
    }
  });

  renderCurrentRoute();
}

if (typeof document !== 'undefined') {
  mountPortfolioApp();
}
