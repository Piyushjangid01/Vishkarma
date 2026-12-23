/* ==========================================================================
   Vishwakarma Furniture — Lightweight Native JS (Zero Libraries)
   Only IntersectionObserver for:
   1. Fade-up on scroll (.reveal)
   2. Sliding glass door opening gallery (#glassDoorFrame)
   ========================================================================== */

(() => {
  'use strict';

  const revealEls = document.querySelectorAll('.reveal');
  const doorFrame = document.getElementById('glassDoorFrame');

  // If browser lacks IntersectionObserver or user prefers reduced motion, show everything immediately
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    if (doorFrame) doorFrame.classList.add('is-open');
    return;
  }

  // Fade-up observer for sections and cards
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  // Sliding glass door observer (opens gallery smoothly after Hero)
  if (doorFrame) {
    const doorObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-open');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    doorObserver.observe(doorFrame);
  }
})();
