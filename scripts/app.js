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

function getChipImgMarkup(chip, isHeroLead = false) {
  const src = buildPlaceholderDataUri({
    id: chip.id,
    label: chip.label,
    ratioWidth: chip.ratioWidth,
    ratioHeight: chip.ratioHeight,
    variant: chip.variant
  });
  const priorityAttr = isHeroLead ? ' fetchpriority="high"' : '';
  return `<span class="chip" aria-hidden="true"><img src="${src}" width="${chip.ratioWidth}" height="${chip.ratioHeight}" alt=""${priorityAttr}></span>`;
}

export function renderStatementMarkup(lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const counts = getCategoryCounts(data.works);
  const chips = data.heroChips;
  const connectorAnd = activeLang === 'en' ? 'and' : 'dan';

  const roleMarkup = data.categories.map((cat, idx) => {
    const count = String(counts[cat.id] || 0).padStart(2, '0');
    const href = buildHash({ view: 'work', category: cat.id }, activeLang, data);
    const label = escapeHtml(cat.label[activeLang]);
    const chipInline = idx < data.categories.length - 1 && chips[idx + 2] ? ` ${getChipImgMarkup(chips[idx + 2], false)}` : '';
    const separator = idx === data.categories.length - 2 ? ` ${connectorAnd} ` : idx < data.categories.length - 1 ? ', ' : '.';

    return `<span class="role-group" data-category="${escapeHtml(cat.id)}"><a class="role-link" href="${href}" data-category="${escapeHtml(cat.id)}">${label}<span class="role-count">${count}</span></a></span>${chipInline}${separator}`;
  });

  const leadChip = getChipImgMarkup(chips[0], true);
  const midChip = getChipImgMarkup(chips[1], false);
  const roleChip = chips[6] ? ` ${getChipImgMarkup(chips[6], false)}` : '';

  return `<h1 class="statement">${escapeHtml(ui.hero.greeting)} ${leadChip} ${escapeHtml(ui.hero.ownerName)}, ${midChip} ${escapeHtml(ui.hero.primaryRole)}${roleChip}: ${roleMarkup.join('')}</h1>`;
}

export function renderHomeAndContactMarkup(lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const contact = data.contact[activeLang];
  const homeId = activeLang === 'en' ? 'home' : 'beranda';
  const contactId = activeLang === 'en' ? 'contact' : 'kontak';

  const socialItems = contact.socialLinks
    .map(
      (item) => `<li class="big-link-item">
        <button type="button" class="big-link" data-action="open-placeholder-modal" data-slot-name="${escapeHtml(item.label)}">${escapeHtml(item.label)}</button>
      </li>`
    )
    .join('');

  const touchPreviewBtns = data.categories
    .map((cat) => {
      const shortLabel = escapeHtml(cat.shortLabel[activeLang]);
      return `<button type="button" class="role-preview-btn" data-action="preview-role" data-category="${escapeHtml(cat.id)}" aria-expanded="false">${shortLabel}</button>`;
    })
    .join('');

  return `
    <section id="${homeId}" class="home" aria-label="${escapeHtml(ui.nav.backHome)}">
      <div class="stage">
        <div class="statement-wrap">
          ${renderStatementMarkup(activeLang, data)}
        </div>
        <div class="hint-row">
          <div class="touch-preview-bar" role="group" aria-label="${escapeHtml(ui.hero.previewLabel)}">
            <span class="touch-preview-label">${escapeHtml(ui.hero.previewLabel)}:</span>
            ${touchPreviewBtns}
          </div>
          <p class="hint" id="hero-hint">${escapeHtml(ui.hero.hintDesktop)}</p>
        </div>
      </div>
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

export function renderPreviewStripMarkup(categoryId, lang, data) {
  const activeLang = normalizeLanguage(lang);
  const ui = data.ui[activeLang];
  const cat = getCategoryById(categoryId, data);
  if (!cat) return '';

  const matchingWorks = filterWorksByCategory(data.works, categoryId);
  const thumbs = matchingWorks.slice(0, 3).map((work) => {
    const loc = work.locales[activeLang];
    const src = buildPlaceholderDataUri({
      id: work.slug,
      label: work.thumbLabel,
      ratioWidth: 320,
      ratioHeight: 240,
      variant: work.variant
    });
    return `<div class="strip-thumb"><img src="${src}" width="320" height="240" alt="${escapeHtml(loc.title)}"></div>`;
  });

  const countStr = String(matchingWorks.length).padStart(2, '0');
  const catHash = buildHash({ view: 'work', category: categoryId }, activeLang, data);

  return `
    <div class="strip-thumbs">${thumbs.join('')}</div>
    <div class="strip-meta">
      <span class="strip-caption">${escapeHtml(cat.shortLabel[activeLang])} · ${countStr} ${escapeHtml(ui.work.itemsWord)}</span>
      <a class="btn-outline" href="${catHash}">${escapeHtml(ui.hero.openCategory)} →</a>
      <button type="button" class="btn-outline" data-action="close-strip">${escapeHtml(ui.hero.closePreview)}</button>
    </div>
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
      const src = buildPlaceholderDataUri({
        id: work.slug,
        label: work.thumbLabel,
        ratioWidth: 800,
        ratioHeight: 640,
        variant: work.variant
      });
      const href = work.externalUrl || buildHash({ view: 'case', slug: work.slug }, activeLang, data);

      return `
        <article class="wc">
          <a class="wc-card-link" href="${escapeHtml(href)}" draggable="false">
            <div class="wc-media">
              <img src="${src}" width="800" height="640" alt="${escapeHtml(loc.title)}" draggable="false">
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
    .map((frame) => {
      const caption = frame.caption[activeLang] || frame.label;
      if (frame.motion) {
        return `
          <figure class="vframe">
            <div class="vframe-media">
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
      const src = buildPlaceholderDataUri({
        id: frame.id,
        label: frame.label,
        ratioWidth: frame.ratioWidth,
        ratioHeight: frame.ratioHeight,
        variant: frame.variant
      });
      return `
        <figure class="vframe">
          <div class="vframe-media">
            <img src="${src}" width="${frame.ratioWidth}" height="${frame.ratioHeight}" alt="${escapeHtml(caption)}">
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

      <div class="vrow">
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
      (item) => `<li>
        <h3 class="principles-title">${escapeHtml(item.title)}</h3>
        <p class="principles-body">${escapeHtml(item.body)}</p>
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
            <img src="${portraitSrc}" width="800" height="640" alt="${escapeHtml(about.portraitLabel)}">
          </div>
        </div>
      </div>

      <div class="case-proc">
        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.storyTitle)}</h2></div>
          <div class="col-span-3">${storyMarkup}</div>
        </section>

        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.servicesTitle)}</h2></div>
          <div class="col-span-3"><ul class="plain-list">${servicesMarkup}</ul></div>
        </section>

        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.principlesTitle)}</h2></div>
          <div class="col-span-3"><ol class="principles-list">${principlesMarkup}</ol></div>
        </section>

        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.clientsTitle)}</h2></div>
          <div class="col-span-3"><div class="client-grid">${clientsMarkup}</div></div>
        </section>

        <section class="proc-row grid5">
          <div class="col-span-2"><h2 class="sub-heading">${escapeHtml(about.sections.toolsTitle)}</h2></div>
          <div class="col-span-3"><ul class="kw">${toolsMarkup}</ul></div>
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
    activeStripCategory: null,
    stripPinned: false,
    suppressFocusOpen: false,
    lastFocusedBeforeModal: null,
    lastFocusedBeforeStrip: null,
    rafPending: false,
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
    previewStrip: document.getElementById('preview-strip'),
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

  function closePreviewStrip(restoreFocus = false) {
    state.activeStripCategory = null;
    state.stripPinned = false;
    els.previewStrip.hidden = true;
    els.previewStrip.innerHTML = '';

    const statement = appRoot.querySelector('.statement');
    if (statement) {
      statement.classList.remove('is-dimmed');
      statement.querySelectorAll('.role-group').forEach((g) => g.classList.remove('is-active'));
    }
    appRoot
      .querySelectorAll('.role-preview-btn')
      .forEach((btn) => btn.setAttribute('aria-expanded', 'false'));

    if (restoreFocus && state.lastFocusedBeforeStrip) {
      state.suppressFocusOpen = true;
      state.lastFocusedBeforeStrip.focus();
      state.lastFocusedBeforeStrip = null;
      requestAnimationFrame(() => {
        state.suppressFocusOpen = false;
      });
    }
  }

  function openPreviewStrip(categoryId, triggerEl = null, pinned = false) {
    const markup = renderPreviewStripMarkup(categoryId, state.lang, PORTFOLIO_DATA);
    if (!markup) return;

    state.activeStripCategory = categoryId;
    state.stripPinned = pinned;
    if (triggerEl) state.lastFocusedBeforeStrip = triggerEl;
    els.previewStrip.innerHTML = markup;
    els.previewStrip.hidden = false;

    const statement = appRoot.querySelector('.statement');
    if (statement) {
      statement.classList.add('is-dimmed');
      statement.querySelectorAll('.role-group').forEach((group) => {
        group.classList.toggle('is-active', group.dataset.category === categoryId);
      });
    }
    appRoot.querySelectorAll('.role-preview-btn').forEach((btn) => {
      btn.setAttribute('aria-expanded', btn.dataset.category === categoryId ? 'true' : 'false');
    });
  }

  function updateChipScrollProgress() {
    state.rafPending = false;
    const homeEl = appRoot.querySelector('.home');
    if (!homeEl) return;

    if (prefersReducedMotion() || window.innerWidth <= 600) {
      homeEl.style.setProperty('--chip-progress', '1');
      return;
    }

    const stageDistance = Math.max(1, homeEl.offsetHeight - window.innerHeight);
    const scrolled = Math.min(stageDistance, Math.max(0, window.scrollY - homeEl.offsetTop));
    const progress = Number((scrolled / stageDistance).toFixed(3));
    homeEl.style.setProperty('--chip-progress', String(progress));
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
    els.previewStrip.setAttribute('aria-label', ui.nav.previewLabel);
    els.footerOwner.textContent = `${PORTFOLIO_DATA.ownerPlaceholder[state.lang]}, ${PORTFOLIO_DATA.yearLabel}`;
    els.footerNote.textContent =
      state.lang === 'en' ? 'Placeholder Editorial Portfolio' : 'Placeholder Portofolio Editorial';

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
    const hint = document.getElementById('hero-hint');
    if (hint) {
      const ui = PORTFOLIO_DATA.ui[state.lang];
      hint.textContent = supportsHover() ? ui.hero.hintDesktop : ui.hero.hintTouch;
    }
    updateChipScrollProgress();

    appRoot.querySelectorAll('.role-group').forEach((group) => {
      const categoryId = group.dataset.category;
      const roleLink = group.querySelector('.role-link');

      group.addEventListener('mouseenter', () => {
        if (supportsHover() && !state.stripPinned) openPreviewStrip(categoryId, null, false);
      });
      group.addEventListener('mouseleave', (event) => {
        if (!supportsHover() || state.stripPinned) return;
        const nextTarget = event.relatedTarget;
        if (nextTarget && els.previewStrip.contains(nextTarget)) return;
        closePreviewStrip(false);
      });
      if (roleLink) {
        roleLink.addEventListener('focus', () => {
          if (state.suppressFocusOpen) {
            state.suppressFocusOpen = false;
            return;
          }
          if (supportsHover() && !state.stripPinned) openPreviewStrip(categoryId, roleLink, false);
        });
      }
    });

    appRoot.querySelectorAll('.role-preview-btn').forEach((previewBtn) => {
      const categoryId = previewBtn.dataset.category;
      previewBtn.addEventListener('click', () => {
        if (state.stripPinned && state.activeStripCategory === categoryId) {
          closePreviewStrip(false);
        } else {
          openPreviewStrip(categoryId, previewBtn, true);
        }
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

  function renderCurrentRoute() {
    const ui = PORTFOLIO_DATA.ui[state.lang];
    const route = parseHashRoute(window.location.hash, state.lang, PORTFOLIO_DATA);
    closePreviewStrip(false);
    syncChromeLabels(route);

    els.viewStatus.textContent = ui.nav.announcedView[route.view] || '';

    if (route.view === 'home' || route.view === 'contact') {
      appRoot.innerHTML = renderHomeAndContactMarkup(state.lang, PORTFOLIO_DATA);
      wireHomeInteractions();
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
    } else if (route.view === 'work') {
      appRoot.innerHTML = renderWorkViewMarkup(route.category, state.lang, PORTFOLIO_DATA);
      wireWorkInteractions();
      window.scrollTo({ top: 0, behavior: 'auto' });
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
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (route.view === 'about') {
      appRoot.innerHTML = renderAboutMarkup(state.lang, PORTFOLIO_DATA);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      appRoot.innerHTML = renderErrorMarkup(state.lang, PORTFOLIO_DATA);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  // Event wiring
  window.addEventListener('hashchange', renderCurrentRoute);
  window.addEventListener(
    'resize',
    () => {
      updateCarouselButtons();
      updateChipScrollProgress();
    },
    { passive: true }
  );
  window.addEventListener(
    'scroll',
    () => {
      if (!state.rafPending) {
        state.rafPending = true;
        requestAnimationFrame(updateChipScrollProgress);
      }
    },
    { passive: true }
  );

  els.langToggle.addEventListener('click', () => {
    const nextLang = state.lang === 'id' ? 'en' : 'id';
    const translatedHash = translateHash(window.location.hash, nextLang, PORTFOLIO_DATA);
    state.lang = nextLang;
    localStorage.setItem('portfolio_lang', nextLang);
    if (window.location.hash !== translatedHash) {
      window.location.hash = translatedHash;
    } else {
      renderCurrentRoute();
    }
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

  const handleStripFocusOut = () => {
    requestAnimationFrame(() => {
      if (state.stripPinned || els.previewStrip.hidden) return;
      const active = document.activeElement;
      if (active && (els.previewStrip.contains(active) || active.closest?.('.role-group'))) return;
      closePreviewStrip(false);
    });
  };
  appRoot.addEventListener('focusout', handleStripFocusOut);
  els.previewStrip.addEventListener('focusout', handleStripFocusOut);

  const stopGlobalDrag = () => {
    state.dragContext.isPointerDown = false;
  };
  window.addEventListener('pointerup', stopGlobalDrag);
  window.addEventListener('pointercancel', stopGlobalDrag);

  els.previewStrip.addEventListener('mouseleave', (event) => {
    if (!supportsHover() || state.stripPinned) return;
    const nextTarget = event.relatedTarget;
    if (nextTarget && nextTarget.closest && nextTarget.closest('.role-group')) return;
    closePreviewStrip(false);
  });

  els.previewStrip.addEventListener('click', (event) => {
    if (event.target.closest('[data-action="close-strip"]')) {
      closePreviewStrip(true);
    }
  });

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
    if (!els.previewStrip.hidden) closePreviewStrip(true);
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
