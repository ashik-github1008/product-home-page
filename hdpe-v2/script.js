/**
 * script.js — Complete HDPE Product Page (v2)
 * Modules:
 *  1. Sticky bar (scroll-triggered)
 *  2. Mobile nav burger menu
 *  3. Image carousel (navigation, thumbs, autoplay, touch/swipe)
 *  4. Carousel zoom (mouse-tracking lens)
 *  5. Manufacturing process stepper
 *  6. Applications horizontal-scroll drag
 *  7. Modal system (quote + datasheet)
 *  8. Form submissions & toast notifications
 *  9. Placeholder image fallbacks
 */

'use strict';

/* ── tiny helpers ── */
const qs  = (s, r = document) => r.querySelector(s);
const qsa = (s, r = document) => r.querySelectorAll(s);

/* ════════════════════════════════════════════════════════════
   1. STICKY BAR
   ════════════════════════════════════════════════════════════ */
(function stickyBar() {
  const bar    = qs('#stickyBar');
  const topnav = qs('#topnav');
  if (!bar || !topnav) return;

  let lastY   = 0;
  let ticking = false;

  function update() {
    const y    = window.pageYOffset;
    const down = y > lastY;
    const past = y > topnav.offsetHeight + 40;

    if (past && down) {
      bar.classList.add('visible');
      bar.removeAttribute('aria-hidden');
      document.body.classList.add('sticky-on');
    } else if (!down || !past) {
      bar.classList.remove('visible');
      bar.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('sticky-on');
    }

    lastY   = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
})();

/* ════════════════════════════════════════════════════════════
   2. MOBILE NAV
   ════════════════════════════════════════════════════════════ */
(function mobileNav() {
  const btn = qs('#burgerBtn');
  const nav = qs('#mobileNav');
  if (!btn || !nav) return;

  let open = false;
  btn.addEventListener('click', () => {
    open = !open;
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    // animate burger into X
    const spans = qsa('span', btn);
    if (open) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
})();

/* ════════════════════════════════════════════════════════════
   3. IMAGE CAROUSEL
   ════════════════════════════════════════════════════════════ */
(function carousel() {
  const track  = qs('#carouselTrack');
  const thumbs = qsa('.carousel__thumb');
  const prev   = qs('#prevBtn');
  const next   = qs('#nextBtn');
  if (!track) return;

  const slides     = qsa('.carousel__slide', track);
  const total      = slides.length;
  let current      = 0;
  let autoplayId   = null;
  let touchStart   = 0;

  function goTo(idx) {
    current = ((idx % total) + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    thumbs.forEach((t, i) => {
      t.classList.toggle('active', i === current);
      t.setAttribute('aria-selected', String(i === current));
    });
  }

  function advance()   { goTo(current + 1); }
  function retreat()   { goTo(current - 1); }
  function resetAuto() { clearInterval(autoplayId); autoplayId = setInterval(advance, 5000); }

  prev?.addEventListener('click', () => { retreat(); resetAuto(); });
  next?.addEventListener('click', () => { advance(); resetAuto(); });
  thumbs.forEach(t => t.addEventListener('click', () => { goTo(+t.dataset.thumb); resetAuto(); }));

  const carouselEl = qs('#carousel');
  carouselEl?.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { retreat(); resetAuto(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { advance(); resetAuto(); e.preventDefault(); }
  });

  // Touch/swipe
  track.addEventListener('touchstart', e => { touchStart = e.changedTouches[0].screenX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const d = touchStart - e.changedTouches[0].screenX;
    if (Math.abs(d) > 40) { d > 0 ? advance() : retreat(); resetAuto(); }
  }, { passive: true });

  carouselEl?.addEventListener('mouseenter', () => clearInterval(autoplayId));
  carouselEl?.addEventListener('mouseleave', resetAuto);

  goTo(0);
  resetAuto();
})();

/* ════════════════════════════════════════════════════════════
   4. CAROUSEL ZOOM (mouse-tracking lens)
   ════════════════════════════════════════════════════════════ */
(function carouselZoom() {
  qsa('.carousel__slide').forEach(slide => {
    const zImg = slide.querySelector('.zoom-img');
    if (!zImg) return;
    slide.addEventListener('mousemove', e => {
      const r = slide.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width)  * 100;
      const y = ((e.clientY - r.top)  / r.height) * 100;
      zImg.style.transformOrigin = `${x}% ${y}%`;
    });
  });
})();

/* ════════════════════════════════════════════════════════════
   5. MANUFACTURING PROCESS STEPPER
   ════════════════════════════════════════════════════════════ */
(function processStepper() {
  const steps  = qsa('.process-step');
  const panels = qsa('.process-panel');
  if (!steps.length) return;

  function activate(idx) {
    steps.forEach((s, i) => s.classList.toggle('active', i === idx));
    panels.forEach((p, i) => p.classList.toggle('active', i === idx));
  }

  steps.forEach((step, i) => {
    step.addEventListener('click', () => activate(i));
    step.setAttribute('role', 'button');
    step.setAttribute('tabindex', '0');
    step.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { activate(i); e.preventDefault(); }
    });
  });
})();

/* ════════════════════════════════════════════════════════════
   6. APPLICATIONS TRACK — DRAG-TO-SCROLL
   ════════════════════════════════════════════════════════════ */
(function appsDrag() {
  const wrap = qs('.apps-track-wrap');
  const prevB = qs('#appsPrev');
  const nextB = qs('#appsNext');
  if (!wrap) return;

  let isDown = false, startX = 0, scrollLeft = 0;

  wrap.addEventListener('mousedown', e => {
    isDown = true; startX = e.pageX - wrap.offsetLeft; scrollLeft = wrap.scrollLeft;
    wrap.style.userSelect = 'none';
  });
  document.addEventListener('mouseup', () => { isDown = false; wrap.style.userSelect = ''; });
  wrap.addEventListener('mousemove', e => {
    if (!isDown) return;
    const x    = e.pageX - wrap.offsetLeft;
    const walk = (x - startX) * 1.2;
    wrap.scrollLeft = scrollLeft - walk;
  });

  const CARD_W = 280 + 16;
  prevB?.addEventListener('click', () => { wrap.scrollBy({ left: -CARD_W, behavior: 'smooth' }); });
  nextB?.addEventListener('click', () => { wrap.scrollBy({ left:  CARD_W, behavior: 'smooth' }); });
})();

/* ════════════════════════════════════════════════════════════
   7. MODAL SYSTEM
   ════════════════════════════════════════════════════════════ */
(function modals() {
  const quoteModal     = qs('#quoteModal');
  const datasheetModal = qs('#datasheetModal');

  function open(overlay) {
    if (!overlay) return;
    overlay.classList.add('open');
    overlay.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const first = overlay.querySelector('button, input, select, textarea, [href]');
      first?.focus();
    }, 60);
  }

  function close(overlay) {
    if (!overlay) return;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Quote openers
  ['heroQuoteBtn','navQuoteBtn','mobileQuoteBtn','stickyQuoteBtn','builtQuoteBtn','notFoundBtn','ctaBandBtn'].forEach(id => {
    qs(`#${id}`)?.addEventListener('click', () => open(quoteModal));
  });
  qs('#closeQuoteModal')?.addEventListener('click', () => close(quoteModal));

  // Datasheet openers
  ['stickyDatasheetBtn','specsDatasheetBtn'].forEach(id => {
    qs(`#${id}`)?.addEventListener('click', () => open(datasheetModal));
  });
  qs('#closeDatasheetModal')?.addEventListener('click', () => close(datasheetModal));

  // Resource download buttons — open datasheet modal
  ['res1Btn','res2Btn','res3Btn'].forEach(id => {
    qs(`#${id}`)?.addEventListener('click', e => { e.preventDefault(); open(datasheetModal); });
  });

  // Specs button scrolls
  qs('#heroSpecsBtn')?.addEventListener('click', () => {
    qs('#specs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Overlay click to close
  [quoteModal, datasheetModal].forEach(m => {
    m?.addEventListener('click', e => { if (e.target === m) close(m); });
  });

  // Escape to close
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (quoteModal?.classList.contains('open'))     close(quoteModal);
      if (datasheetModal?.classList.contains('open')) close(datasheetModal);
    }
  });

  // Focus trap
  function trapFocus(overlay, e) {
    if (!overlay.classList.contains('open')) return;
    const focusable = [...overlay.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )].filter(el => !el.disabled);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  quoteModal?.addEventListener('keydown',     e => trapFocus(quoteModal, e));
  datasheetModal?.addEventListener('keydown', e => trapFocus(datasheetModal, e));

  /* ── Form submissions ── */
  qs('#submitQuote')?.addEventListener('click', () => {
    const name  = qs('#qName')?.value.trim();
    const email = qs('#qEmail')?.value.trim();
    if (!name || !email) { showToast('Please fill in your name and email.', 'warn'); return; }
    close(quoteModal);
    showToast('Quote request submitted! We\'ll respond within 24 hours.', 'success');
    qs('#qName').value = qs('#qEmail').value = qs('#qCompany').value = qs('#qPhone').value = qs('#qMsg').value = '';
  });

  qs('#sendDs')?.addEventListener('click', () => {
    const email = qs('#dsEmail')?.value.trim();
    if (!email) { showToast('Please enter your email address.', 'warn'); return; }
    close(datasheetModal);
    showToast('Datasheet bundle sent — check your inbox!', 'success');
  });

  // FAQ catalogue
  qs('.faq-email-row .btn')?.addEventListener('click', () => {
    const email = qs('.faq-email-row input')?.value.trim();
    if (!email) { showToast('Enter your email address first.', 'warn'); return; }
    showToast('Catalogue request received! Check your inbox shortly.', 'success');
    qs('.faq-email-row input').value = '';
  });
})();

/* ════════════════════════════════════════════════════════════
   8. TOAST NOTIFICATIONS
   ════════════════════════════════════════════════════════════ */
(function initToast() {
  const c = document.createElement('div');
  c.id    = 'toastContainer';
  document.body.appendChild(c);
  window._toastEl = c;
})();

function showToast(msg, type = 'success') {
  const c = window._toastEl; if (!c) return;
  const map = {
    success: { bg: '#f0fdf4', border: '#86efac', text: '#166534', icon: '✓' },
    warn:    { bg: '#fffbeb', border: '#fcd34d', text: '#92400e', icon: '⚠' },
    error:   { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b', icon: '✕' },
  };
  const { bg, border, text, icon } = map[type] || map.success;
  const t = document.createElement('div');
  t.setAttribute('role', 'alert');
  t.style.cssText = `background:${bg};border:1.5px solid ${border};color:${text};padding:.7rem 1rem;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:.875rem;font-weight:500;box-shadow:0 4px 16px rgba(0,0,0,.12);display:flex;align-items:center;gap:.5rem;pointer-events:auto;max-width:300px;opacity:0;transform:translateY(8px);transition:opacity 220ms ease,transform 220ms ease;`;
  t.innerHTML = `<span style="font-size:1em">${icon}</span>${msg}`;
  c.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translateY(0)'; }));
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(8px)'; setTimeout(() => t.remove(), 250); }, 4500);
}

/* ════════════════════════════════════════════════════════════
   9. PLACEHOLDER IMAGE FALLBACKS (SVG canvas)
   ════════════════════════════════════════════════════════════ */
(function placeholders() {
  const map = {
    'product-1': { label: 'HDPE Pipe Installation',  bg: '#1A3FAA' },
    'product-2': { label: 'HDPE Coil Pipe',          bg: '#1E4D8C' },
    'product-3': { label: 'Fusion Joint Detail',     bg: '#163580' },
    'product-4': { label: 'Large Diameter Coil',     bg: '#0F2766' },
    'app-1':     { label: 'Polymer Manufacturing',   bg: '#065F46' },
    'app-2':     { label: 'Polymer Manufacturing',   bg: '#064E3B' },
    'app-3':     { label: 'Municipal Water Supply',  bg: '#1E3A5F' },
    'app-4':     { label: 'Industrial Process',      bg: '#3B1F0F' },
    'app-5':     { label: 'Agricultural Irrigation', bg: '#1A4A2E' },
    'process-1': { label: 'Raw Material Selection',  bg: '#2D3748' },
    'process-2': { label: 'Extrusion Process',       bg: '#1A2A40' },
  };

  function makeSVG(label, bg) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="${bg}"/>
      <rect x="60" y="60" width="680" height="480" rx="16" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.12)" stroke-width="1.5"/>
      <ellipse cx="400" cy="295" rx="190" ry="65" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5"/>
      <rect x="210" y="230" width="380" height="130" fill="rgba(255,255,255,.06)"/>
      <line x1="210" y1="230" x2="590" y2="230" stroke="rgba(255,255,255,.3)" stroke-width="5"/>
      <line x1="210" y1="360" x2="590" y2="360" stroke="rgba(255,255,255,.3)" stroke-width="5"/>
      <ellipse cx="210" cy="295" rx="22" ry="65" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.35)" stroke-width="5"/>
      <ellipse cx="590" cy="295" rx="22" ry="65" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.25)" stroke-width="5"/>
      <text x="400" y="500" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="600" fill="rgba(255,255,255,.6)">${label}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  document.querySelectorAll('img[src^="assets/"]').forEach(img => {
    const key = img.src.split('/').pop().replace(/\.[^.]+$/, '');
    const info = map[key];
    if (!info) return;
    img.addEventListener('error', function h() {
      img.removeEventListener('error', h);
      img.src = makeSVG(info.label, info.bg);
    });
    if (!img.complete || img.naturalWidth === 0) img.src = img.src;
  });
})();
