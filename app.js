/* ==========================================================================
   Vishwakarma Furniture — Flagship Showroom Interactions (Zero Libraries)
   1. Full-bleed Hero crossfade slider + auto-advance
   2. Solid header on scroll + fullscreen menu overlay
   3. Hover/click Systems Index preview switcher
   4. Clear ↔ Privacy Frosted glass simulator
   5. Fullscreen museum lightbox (Arrow / Escape keys)
   6. Scroll reveal + Lazy-load Google Map
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Header Scroll State & Fullscreen Menu ---------- */
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navOverlay = document.getElementById('navOverlay');

  const updateHeader = () => {
    header?.classList.toggle('is-solid', window.scrollY > 56 || navOverlay?.classList.contains('is-open'));
    const bar = document.getElementById('readBar');
    if (bar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    }
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const setMenu = (open) => {
    if (!menuToggle || !navOverlay) return;
    menuToggle.classList.toggle('is-open', open);
    navOverlay.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    navOverlay.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    updateHeader();
  };

  menuToggle?.addEventListener('click', () => setMenu(!navOverlay.classList.contains('is-open')));
  navOverlay?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- 2. Full-Bleed Hero Slider ---------- */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const tabs = Array.from(document.querySelectorAll('.hero-tab'));
  let slideIdx = 0;
  let timer = null;

  const showSlide = (i) => {
    slideIdx = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === slideIdx));
    tabs.forEach((t, idx) => t.classList.toggle('is-active', idx === slideIdx));
  };

  const startAuto = () => {
    if (reduced || slides.length < 2) return;
    clearInterval(timer);
    timer = setInterval(() => showSlide(slideIdx + 1), 6200);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      showSlide(Number(tab.getAttribute('data-slide')));
      startAuto();
    });
  });
  startAuto();

  /* ---------- 3. Interactive Systems Index Switcher ---------- */
  const sysItems = Array.from(document.querySelectorAll('.sys-item'));
  const sysImg = document.getElementById('sysImg');
  const sysCaption = document.getElementById('sysCaption');
  const sysDesc = document.getElementById('sysDesc');
  const sysWa = document.getElementById('sysWa');

  const activateSystem = (btn) => {
    sysItems.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    const nextSrc = btn.getAttribute('data-img');
    if (sysImg && nextSrc && sysImg.getAttribute('src') !== nextSrc) {
      sysImg.classList.add('is-swap');
      setTimeout(() => {
        sysImg.setAttribute('src', nextSrc);
        sysImg.setAttribute('alt', btn.getAttribute('data-wa') || '');
        sysImg.classList.remove('is-swap');
      }, 140);
    }
    if (sysCaption) sysCaption.textContent = btn.getAttribute('data-caption') || '';
    if (sysDesc) sysDesc.textContent = btn.getAttribute('data-desc') || '';
    if (sysWa) {
      const name = btn.getAttribute('data-wa') || 'your systems';
      sysWa.href = `https://wa.me/919425127417?text=${encodeURIComponent(`Hello Vishwakarma Furniture, I would like details about ${name}.`)}`;
    }
  };

  sysItems.forEach((btn) => {
    btn.addEventListener('click', () => activateSystem(btn));
    btn.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover)').matches) activateSystem(btn);
    });
  });

  /* ---------- 4. Clear ↔ Privacy Frosted Glass Simulator ---------- */
  const compareRange = document.getElementById('compareRange');
  const compareClear = document.getElementById('compareClear');
  const compareDivider = document.getElementById('compareDivider');

  const setCompare = (val) => {
    const pct = Math.max(4, Math.min(96, Number(val)));
    if (compareClear) compareClear.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    if (compareDivider) compareDivider.style.left = `${pct}%`;
  };

  if (compareRange) {
    setCompare(compareRange.value);
    compareRange.addEventListener('input', (e) => {
      setCompare(e.target.value);
      document.querySelectorAll('.cmp-preset').forEach((b) => b.classList.remove('is-active'));
    });
    document.querySelectorAll('.cmp-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cmp-preset').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const v = Number(btn.getAttribute('data-val'));
        compareRange.value = v;
        setCompare(v);
      });
    });
  }

  /* Horizontal gallery rail arrows */
  const printRail = document.getElementById('compactGrid');
  document.getElementById('galPrev')?.addEventListener('click', () => {
    printRail?.scrollBy({ left: -340, behavior: 'smooth' });
  });
  document.getElementById('galNext')?.addEventListener('click', () => {
    printRail?.scrollBy({ left: 340, behavior: 'smooth' });
  });

  /* ---------- 5. Compact Gallery Filter & Museum Lightbox ---------- */
  const galTabs = Array.from(document.querySelectorAll('.gal-tab'));
  const shots = Array.from(document.querySelectorAll('.lb-shot'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  let visibleShots = shots;
  let lbIdx = -1;

  galTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-filter');
      galTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      shots.forEach((card) => {
        const show = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  const openLb = (fig) => {
    visibleShots = shots.filter((c) => !c.classList.contains('is-hidden'));
    lbIdx = visibleShots.indexOf(fig);
    if (lbIdx === -1 || !lightbox) return;
    const img = fig.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = fig.getAttribute('data-title') || '';
    lbSub.textContent = fig.getAttribute('data-sub') || '';
    const lbWa = document.getElementById('lbWa');
    if (lbWa) {
      lbWa.href = `https://wa.me/919425127417?text=${encodeURIComponent(`Hello Vishwakarma Furniture, I would like details about ${lbTitle.textContent}.`)}`;
    }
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

  shots.forEach((fig) => {
    fig.addEventListener('click', () => openLb(fig));
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(fig); }
    });
  });

  document.getElementById('lbClose')?.addEventListener('click', closeLb);
  document.getElementById('lbPrev')?.addEventListener('click', () => {
    if (visibleShots.length) openLb(visibleShots[(lbIdx - 1 + visibleShots.length) % visibleShots.length]);
  });
  document.getElementById('lbNext')?.addEventListener('click', () => {
    if (visibleShots.length) openLb(visibleShots[(lbIdx + 1) % visibleShots.length]);
  });
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) closeLb();
      else setMenu(false);
    } else if (lightbox?.classList.contains('is-open') && visibleShots.length) {
      if (e.key === 'ArrowRight') openLb(visibleShots[(lbIdx + 1) % visibleShots.length]);
      if (e.key === 'ArrowLeft') openLb(visibleShots[(lbIdx - 1 + visibleShots.length) % visibleShots.length]);
    }
  });

  /* ---------- 6. Subtle Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revObs = new IntersectionObserver((entries, o) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        o.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => revObs.observe(el));
  }

  /* ---------- 7. Lazy-Load Google Map ---------- */
  const lazyMap = document.getElementById('lazyMap');
  const mapWrap = document.getElementById('mapWrap');
  const mapWait = document.getElementById('mapWait');
  if (lazyMap && mapWrap) {
    const loadMap = () => {
      if (lazyMap.getAttribute('src')) return;
      lazyMap.addEventListener('load', () => { if (mapWait) mapWait.style.display = 'none'; });
      lazyMap.setAttribute('src', lazyMap.getAttribute('data-src'));
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries, o) => {
        if (entries.some((e) => e.isIntersecting)) { loadMap(); o.disconnect(); }
      }, { rootMargin: '260px 0px' }).observe(mapWrap);
    } else loadMap();
  }
})();
