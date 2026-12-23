/* ==========================================================================
   Vishwakarma Furniture — Lightweight Native JS (Zero Libraries)
   1. Mobile menu drawer
   2. Smooth scroll fade-up (IntersectionObserver)
   3. Subtle 3D tilt on service cards (desktop fine-pointer only)
   4. Lazy-load Google Map when user scrolls near #contact
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. Mobile Navigation Menu ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  const setMenuOpen = (open) => {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.classList.toggle('is-open', open);
    mobileMenu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  };

  menuBtn?.addEventListener('click', () => {
    setMenuOpen(!mobileMenu.classList.contains('is-open'));
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenuOpen(false);
  });

  /* ---------- 2. Subtle Scroll Fade-Up ---------- */
  const fadeEls = document.querySelectorAll('.fade-up');
  if (reduced || !('IntersectionObserver' in window)) {
    fadeEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const fadeObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    fadeEls.forEach((el) => fadeObserver.observe(el));
  }

  /* ---------- 3. Subtle 3D Tilt on Service Cards (Desktop only) ---------- */
  if (!reduced && finePointer) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 6).toFixed(2);
        const ry = (x * 6).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 4. Lazy-Load Google Map on Scroll ---------- */
  const mapFrame = document.getElementById('lazyMap');
  const mapBox = document.getElementById('mapBox');
  const mapPlaceholder = document.getElementById('mapPlaceholder');

  if (mapFrame && mapBox) {
    const loadMap = () => {
      const src = mapFrame.getAttribute('data-src');
      if (!src || mapFrame.getAttribute('src')) return;
      mapFrame.addEventListener('load', () => {
        if (mapPlaceholder) mapPlaceholder.style.display = 'none';
      });
      mapFrame.setAttribute('src', src);
    };

    if ('IntersectionObserver' in window) {
      const mapObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            loadMap();
            observer.disconnect();
          });
        },
        { rootMargin: '250px 0px' }
      );
      mapObserver.observe(mapBox);
    } else {
      loadMap();
    }
  }
})();
