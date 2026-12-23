/* ==========================================================================
   Vishwakarma Furniture — Lightweight Interactive JS (Zero Libraries)
   Mobile Menu · Scroll Reveal · Gallery Filter · Lightbox · Lazy Google Map
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Mobile Navigation ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  const setMenu = (open) => {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.classList.toggle('is-open', open);
    mobileMenu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  };

  menuBtn?.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
  mobileMenu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- 2. Gentle Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => obs.observe(el));
  }

  /* ---------- 3. Filterable Work Gallery ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      workCards.forEach((card) => {
        const show = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });
    });
  });

  /* ---------- 4. Gallery Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  const lbClose = document.getElementById('lbClose');
  let activeCards = workCards;
  let currentIdx = -1;

  const openLb = (card) => {
    activeCards = workCards.filter((c) => !c.classList.contains('is-hidden'));
    currentIdx = activeCards.indexOf(card);
    if (currentIdx === -1 || !lightbox) return;
    const img = card.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = card.querySelector('strong')?.textContent || '';
    lbSub.textContent = card.querySelector('figcaption span')?.textContent || '';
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

  workCards.forEach((card) => {
    card.addEventListener('click', () => openLb(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLb(card);
      }
    });
  });

  lbClose?.addEventListener('click', closeLb);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLb();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) closeLb();
      else setMenu(false);
    } else if (lightbox?.classList.contains('is-open') && activeCards.length) {
      if (e.key === 'ArrowRight') openLb(activeCards[(currentIdx + 1) % activeCards.length]);
      if (e.key === 'ArrowLeft') openLb(activeCards[(currentIdx - 1 + activeCards.length) % activeCards.length]);
    }
  });

  /* ---------- 5. Lazy-Load Google Map ---------- */
  const lazyMap = document.getElementById('lazyMap');
  const mapBox = document.getElementById('mapBox');
  const mapWait = document.getElementById('mapWait');

  if (lazyMap && mapBox) {
    const loadMap = () => {
      if (lazyMap.getAttribute('src')) return;
      lazyMap.addEventListener('load', () => {
        if (mapWait) mapWait.style.display = 'none';
      });
      lazyMap.setAttribute('src', lazyMap.getAttribute('data-src'));
    };

    if ('IntersectionObserver' in window) {
      const mapObs = new IntersectionObserver(
        (entries, o) => {
          if (entries.some((e) => e.isIntersecting)) {
            loadMap();
            o.disconnect();
          }
        },
        { rootMargin: '250px 0px' }
      );
      mapObs.observe(mapBox);
    } else {
      loadMap();
    }
  }
})();
