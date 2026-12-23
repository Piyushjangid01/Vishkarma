/* ==========================================================================
   Vishwakarma Furniture — Showroom Interactions (Zero Libraries)
   Hero Slider · Discover By Space Tabs · Glass Compare · Gallery · FAQ · Map
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Mobile Menu ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const setMenu = (open) => {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  };
  menuBtn?.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
  mobileMenu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- 2. Hero Banner Slider ---------- */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.h-dot'));
  let sIdx = 0;
  let timer = null;

  const goSlide = (i) => {
    sIdx = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === sIdx));
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === sIdx));
  };

  const resetAuto = () => {
    if (reduced || slides.length < 2) return;
    clearInterval(timer);
    timer = setInterval(() => goSlide(sIdx + 1), 5800);
  };

  dots.forEach((d) => {
    d.addEventListener('click', () => {
      goSlide(Number(d.getAttribute('data-slide')));
      resetAuto();
    });
  });
  resetAuto();

  /* ---------- 3. Discover By Space Tabs ---------- */
  const spaceTabs = Array.from(document.querySelectorAll('.space-tab'));
  const spaceImg = document.getElementById('spaceImg');
  const spaceBadge = document.getElementById('spaceBadge');
  const spaceTitle = document.getElementById('spaceTitle');
  const spaceText = document.getElementById('spaceText');
  const spaceList = document.getElementById('spaceList');
  const spaceWa = document.getElementById('spaceWa');

  spaceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      spaceTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (spaceImg) {
        spaceImg.src = tab.getAttribute('data-img');
        spaceImg.alt = tab.getAttribute('data-title');
      }
      if (spaceBadge) {
        const b = tab.getAttribute('data-badge') || '';
        spaceBadge.textContent = b;
        spaceBadge.classList.toggle('img-pill--dark', b.toLowerCase().includes('real'));
      }
      if (spaceTitle) spaceTitle.textContent = tab.getAttribute('data-title') || '';
      if (spaceText) spaceText.textContent = tab.getAttribute('data-text') || '';
      if (spaceList) {
        const items = (tab.getAttribute('data-bullets') || '').split('|').filter(Boolean);
        spaceList.innerHTML = items.map((line) => `<li>${line}</li>`).join('');
      }
      if (spaceWa) {
        const topic = tab.getAttribute('data-wa') || 'aluminium and glass work';
        spaceWa.href = `https://wa.me/919425127417?text=${encodeURIComponent(`Hello Vishwakarma Furniture, I would like a quote for ${topic}.`)}`;
      }
    });
  });

  /* ---------- 4. Glass Compare Slider ---------- */
  const cmpRange = document.getElementById('cmpRange');
  const cmpClear = document.getElementById('cmpClear');
  const cmpLine = document.getElementById('cmpLine');
  const cmpBtns = document.querySelectorAll('.cmp-btn');

  const setCmp = (val) => {
    const p = Math.max(5, Math.min(95, Number(val)));
    if (cmpClear) cmpClear.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    if (cmpLine) cmpLine.style.left = `${p}%`;
  };

  if (cmpRange) {
    setCmp(cmpRange.value);
    cmpRange.addEventListener('input', (e) => {
      setCmp(e.target.value);
      cmpBtns.forEach((b) => b.classList.remove('is-active'));
    });
    cmpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        cmpBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const v = Number(btn.getAttribute('data-val'));
        cmpRange.value = v;
        setCmp(v);
      });
    });
  }

  /* ---------- 5. Compact Gallery Filter & Lightbox ---------- */
  const galPills = document.querySelectorAll('.gal-pill');
  const cards = Array.from(document.querySelectorAll('.g-card'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  const lbWa = document.getElementById('lbWa');
  let vis = cards;
  let lIdx = -1;

  galPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.getAttribute('data-filter');
      galPills.forEach((p) => p.classList.toggle('is-active', p === pill));
      cards.forEach((c) => c.classList.toggle('is-hidden', cat !== 'all' && c.getAttribute('data-cat') !== cat));
    });
  });

  const openLb = (card) => {
    vis = cards.filter((c) => !c.classList.contains('is-hidden'));
    lIdx = vis.indexOf(card);
    if (lIdx === -1 || !lightbox) return;
    const img = card.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    const t = card.getAttribute('data-title') || '';
    lbTitle.textContent = t;
    lbSub.textContent = card.getAttribute('data-sub') || '';
    if (lbWa) lbWa.href = `https://wa.me/919425127417?text=${encodeURIComponent(`Hello Vishwakarma Furniture, I would like details about ${t}.`)}`;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLb = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  cards.forEach((c) => {
    c.addEventListener('click', () => openLb(c));
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(c); }
    });
  });

  document.getElementById('lbClose')?.addEventListener('click', closeLb);
  document.getElementById('lbPrev')?.addEventListener('click', () => vis.length && openLb(vis[(lIdx - 1 + vis.length) % vis.length]));
  document.getElementById('lbNext')?.addEventListener('click', () => vis.length && openLb(vis[(lIdx + 1) % vis.length]));
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) closeLb();
      else setMenu(false);
    } else if (lightbox?.classList.contains('is-open') && vis.length) {
      if (e.key === 'ArrowRight') openLb(vis[(lIdx + 1) % vis.length]);
      if (e.key === 'ArrowLeft') openLb(vis[(lIdx - 1 + vis.length) % vis.length]);
    }
  });

  /* ---------- 6. Scroll Reveal ---------- */
  const revEls = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revObs = new IntersectionObserver((entries, o) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        o.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revEls.forEach((el) => revObs.observe(el));
  }

  /* ---------- 7. Lazy Google Map ---------- */
  const lazyMap = document.getElementById('lazyMap');
  const mapBox = document.getElementById('mapBox');
  const mapWait = document.getElementById('mapWait');
  if (lazyMap && mapBox) {
    const loadMap = () => {
      if (lazyMap.getAttribute('src')) return;
      lazyMap.addEventListener('load', () => { if (mapWait) mapWait.style.display = 'none'; });
      lazyMap.setAttribute('src', lazyMap.getAttribute('data-src'));
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries, o) => {
        if (entries.some((e) => e.isIntersecting)) { loadMap(); o.disconnect(); }
      }, { rootMargin: '260px 0px' }).observe(mapBox);
    } else loadMap();
  }
})();
