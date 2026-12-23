/* ==========================================================================
   Vishwakarma Furniture — Motion & Interactions
   GSAP + ScrollTrigger + Lenis · 60fps Mobile · Reduced-Motion Safe
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const intro = document.getElementById('glassIntro');

  let lenis = null;

  /* ---------- 1. Header Scroll State & Active Nav ---------- */
  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ---------- 2. Mobile Navigation Drawer ---------- */
  const setDrawer = (open) => {
    mobileDrawer.classList.toggle('is-open', open);
    menuToggle.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);
    if (lenis) {
      open ? lenis.stop() : lenis.start();
    }
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.contains('is-open');
    setDrawer(!isOpen);
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
      setDrawer(false);
    }
  });

  /* ---------- 3. Before / After Interactive Craft Slider ---------- */
  const baStage = document.getElementById('baStage');
  const baRange = document.getElementById('baRange');
  const baBefore = document.getElementById('baBefore');
  const baHandle = document.getElementById('baHandle');
  const baBeforeImg = document.getElementById('baBeforeImg');
  const baAfterImg = document.getElementById('baAfterImg');
  const baTabs = document.querySelectorAll('.ba-tab');

  const setSliderPos = (val) => {
    const clamped = Math.max(4, Math.min(96, Number(val)));
    baBefore.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    baHandle.style.left = `${clamped}%`;
  };

  if (baRange && baBefore && baHandle) {
    setSliderPos(baRange.value);
    baRange.addEventListener('input', (e) => setSliderPos(e.target.value));

    baTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        baTabs.forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        const src = tab.getAttribute('data-img');
        const alt = tab.getAttribute('data-alt');
        if (src) {
          baBeforeImg.src = src;
          baAfterImg.src = src;
          baBeforeImg.alt = `${alt} — Architectural draft`;
          baAfterImg.alt = `${alt} — Completed installation`;
        }
        setSliderPos(50);
        baRange.value = 50;
      });
    });

    // Subtle pointer drag cue on stage
    baStage?.addEventListener('pointerdown', () => {
      if (baRange) baRange.focus({ preventScroll: true });
    });
  }

  /* ---------- 4. Active Section Highlight in Nav ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-40% 0px -48% 0px' }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------- 5. Opening Glass Door Intro (< 1.6s, First Visit Only) ---------- */
  const INTRO_KEY = 'vf_intro_seen_v2';
  const hasSeenIntro = (() => {
    try {
      return sessionStorage.getItem(INTRO_KEY) === '1';
    } catch {
      return false;
    }
  })();

  const markIntroSeen = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* ignore storage restrictions */
    }
  };

  /* ---------- Reduced Motion Fallback ---------- */
  if (prefersReducedMotion || typeof window.gsap === 'undefined') {
    if (intro) intro.classList.add('is-hidden');
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = el.getAttribute('data-count');
      const suffix = el.getAttribute('data-suffix') || '';
      el.textContent = `${target}${suffix}`;
    });
    return;
  }

  /* ---------- 6. Initialize GSAP + ScrollTrigger + Lenis ---------- */
  gsap.registerPlugin(ScrollTrigger);

  // Smooth anchor scrolling helper
  const initSmoothScroll = () => {
    if (typeof window.Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  };

  // Run Lenis only on non-reduced-motion desktops/capable devices
  if (window.innerWidth >= 900) {
    initSmoothScroll();
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -68 });
      } else {
        const y = target.getBoundingClientRect().top + window.scrollY - 68;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  /* ---------- 7. Hero Word-by-Word Reveal + Intro Sequence ---------- */
  const heroWords = document.querySelectorAll('.hero-title .word');
  const heroFadeEls = document.querySelectorAll('.hero-badge, .hero-lead, .hero-ctas, .hero-meta-cell');

  const playHeroReveal = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from(heroWords, {
      yPercent: 112,
      opacity: 0,
      duration: 0.9,
      stagger: 0.065,
    }).from(
      heroFadeEls,
      {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.06,
      },
      '-=0.55'
    );
  };

  if (intro && !hasSeenIntro) {
    document.body.classList.add('is-locked');
    markIntroSeen();

    const introTl = gsap.timeline({
      onComplete: () => {
        intro.classList.add('is-hidden');
        document.body.classList.remove('is-locked');
        ScrollTrigger.refresh();
      },
    });

    // Total runtime ~1.55s (strictly under 2s!)
    introTl
      .from('.intro-logo-wrap', { scale: 0.78, opacity: 0, duration: 0.36, ease: 'power3.out' })
      .from('.intro-wordmark, .intro-sub', { y: 12, opacity: 0, duration: 0.28, stagger: 0.06, ease: 'power3.out' }, '-=0.16')
      .to('.intro-brand', { scale: 0.94, opacity: 0, duration: 0.24, ease: 'power2.in' }, '+=0.18')
      .to('.intro-door--left', { xPercent: -102, duration: 0.74, ease: 'power4.inOut' }, '-=0.08')
      .to('.intro-door--right', { xPercent: 102, duration: 0.74, ease: 'power4.inOut' }, '<')
      .add(() => playHeroReveal(), '-=0.48');
  } else {
    if (intro) intro.classList.add('is-hidden');
    playHeroReveal();
  }

  /* ---------- 8. Hero Background Parallax ---------- */
  gsap.to('.hero-bg', {
    yPercent: 16,
    scale: 1.08,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  /* ---------- 9. 20+ Years & Stat Count-Up ---------- */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const endValue = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const counter = { val: 0 };

    gsap.to(counter, {
      val: endValue,
      duration: 1.65,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true,
      },
      onUpdate: () => {
        el.textContent = `${Math.round(counter.val)}${suffix}`;
      },
    });
  });

  /* ---------- 10. Scroll-Linked Aluminium Window Opening ---------- */
  const mm = gsap.matchMedia();

  // Desktop: pinned theatrical sliding sashes
  mm.add('(min-width: 901px)', () => {
    const winTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#window-experience',
        start: 'top top',
        end: '+=125%',
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
      },
    });

    winTl
      .to('.window-sash--left', { xPercent: -94, ease: 'power2.inOut' }, 0)
      .to('.window-sash--right', { xPercent: 94, ease: 'power2.inOut' }, 0)
      .from('.window-reveal-text', { y: 36, opacity: 0.15, ease: 'power2.out' }, 0.15)
      .from('.window-preview-card', { scale: 0.9, y: 28, opacity: 0, ease: 'power2.out' }, 0.22)
      .to('.window-track-label', { opacity: 0, y: 10, ease: 'power1.in' }, 0.35);

    /* ---------- 11. Desktop Horizontal Services Scroll ---------- */
    const track = document.getElementById('servicesTrack');
    const progressFill = document.getElementById('servicesProgress');

    if (track) {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

      const hScroll = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: '#services',
          start: 'top 10%',
          end: () => `+=${getScrollAmount() + 260}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressFill) {
              const scale = 0.14 + self.progress * 0.86;
              progressFill.style.transform = `scaleX(${scale})`;
            }
          },
        },
      });
      return () => {
        hScroll.kill();
      };
    }
  });

  // Mobile: smooth lightweight non-pinned sash scrub (60fps native swipe on Services!)
  mm.add('(max-width: 900px)', () => {
    const winMobileTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#window-experience',
        start: 'top 78%',
        end: 'bottom 35%',
        scrub: 0.6,
      },
    });
    winMobileTl
      .to('.window-sash--left', { xPercent: -90, ease: 'none' }, 0)
      .to('.window-sash--right', { xPercent: 90, ease: 'none' }, 0)
      .to('.window-track-label', { opacity: 0, ease: 'none' }, 0.4);
  });

  /* ---------- 12. Curtain Photo Reveals ---------- */
  document.querySelectorAll('.curtain-reveal').forEach((wrap) => {
    const img = wrap.querySelector('img');
    gsap.fromTo(
      wrap,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.05,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 86%',
          once: true,
        },
      }
    );
    if (img) {
      gsap.from(img, {
        scale: 1.14,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 86%',
          once: true,
        },
      });
    }
  });

  /* ---------- 13. Subtle Card & Section Stagger Reveals ---------- */
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 30,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  /* ---------- 14. Magnetic Buttons & Desktop Custom Cursor ---------- */
  if (isFinePointer) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        xTo(relX * 0.24);
        yTo(relY * 0.24);
      });

      btn.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });

    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');

    if (dot && ring) {
      const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
      const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });
      const ringX = gsap.quickTo(ring, 'x', { duration: 0.3, ease: 'power3.out' });
      const ringY = gsap.quickTo(ring, 'y', { duration: 0.3, ease: 'power3.out' });

      let visible = false;
      window.addEventListener('pointermove', (e) => {
        if (!visible) {
          visible = true;
          dot.style.opacity = '1';
          ring.style.opacity = '1';
        }
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        visible = false;
        dot.style.opacity = '0';
        ring.style.opacity = '0';
      });

      document.querySelectorAll('[data-cursor]').forEach((target) => {
        target.addEventListener('pointerenter', () => {
          const label = target.getAttribute('data-cursor');
          ring.textContent = label || '';
          ring.classList.add('is-active');
        });
        target.addEventListener('pointerleave', () => {
          ring.textContent = '';
          ring.classList.remove('is-active');
        });
      });

      document.querySelectorAll('a, button, .service-slide, .bento-card').forEach((target) => {
        if (target.hasAttribute('data-cursor')) return;
        target.addEventListener('pointerenter', () => ring.classList.add('is-hover'));
        target.addEventListener('pointerleave', () => ring.classList.remove('is-hover'));
      });
    }
  }

  /* Refresh triggers once images finish loading */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
