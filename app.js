/* ==========================================================================
   Vishwakarma Furniture — 3D Motion Engine
   Three.js Hero 3D Sculpture · GSAP + ScrollTrigger · Lenis · Lightbox
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesktop = () => window.innerWidth >= 901;

  const header = document.getElementById('siteHeader');
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const intro = document.getElementById('glassIntro');
  const railSpan = document.querySelector('.scroll-rail span');

  let lenis = null;

  /* ---------- 1. Header & Mobile Drawer ---------- */
  const onScrollChrome = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 36);
    if (railSpan) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      railSpan.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    }
  };
  window.addEventListener('scroll', onScrollChrome, { passive: true });
  onScrollChrome();

  const toggleDrawer = (open) => {
    if (!menuBtn || !drawer) return;
    menuBtn.classList.toggle('is-open', open);
    drawer.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('locked', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };

  menuBtn?.addEventListener('click', () => toggleDrawer(!drawer.classList.contains('is-open')));
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleDrawer(false)));

  /* ---------- 2. Interactive 3D Gallery Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  const lbClose = document.getElementById('lbClose');
  const workCards = Array.from(document.querySelectorAll('.w-card'));
  let lbIndex = -1;

  const openLightbox = (idx) => {
    const card = workCards[idx];
    if (!card || !lightbox) return;
    lbIndex = idx;
    const img = card.querySelector('img');
    const title = card.querySelector('strong')?.textContent || '';
    const sub = card.querySelector('figcaption span')?.textContent || '';
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = title;
    lbSub.textContent = sub;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    if (lenis) lenis.stop();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
    if (lenis) lenis.start();
  };

  workCards.forEach((card, i) => {
    card.addEventListener('click', () => openLightbox(i));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) closeLightbox();
      else if (drawer?.classList.contains('is-open')) toggleDrawer(false);
    } else if (lightbox?.classList.contains('is-open')) {
      if (e.key === 'ArrowRight') openLightbox((lbIndex + 1) % workCards.length);
      if (e.key === 'ArrowLeft') openLightbox((lbIndex - 1 + workCards.length) % workCards.length);
    }
  });

  /* ---------- 3. Lazy-Load Google Map on Scroll ---------- */
  const lazyMap = document.getElementById('lazyMap');
  const mapFrame = document.getElementById('mapFrame');
  const mapWait = document.getElementById('mapWait');
  if (lazyMap && mapFrame) {
    const mountMap = () => {
      if (lazyMap.getAttribute('src')) return;
      lazyMap.addEventListener('load', () => {
        if (mapWait) mapWait.style.display = 'none';
      });
      lazyMap.setAttribute('src', lazyMap.getAttribute('data-src'));
    };
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries, o) => {
        if (entries.some((e) => e.isIntersecting)) {
          mountMap();
          o.disconnect();
        }
      }, { rootMargin: '300px 0px' });
      obs.observe(mapFrame);
    } else {
      mountMap();
    }
  }

  /* ---------- 4. Volumetric Mouse Glare & 3D Tilt (Desktop Fine Pointer) ---------- */
  if (finePointer && !reduced) {
    document.querySelectorAll('.glass-3d').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });

    document.querySelectorAll('.tilt-3d').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1100px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 5. Live Three.js 3D Aluminium & Glass Architectural Scene ---------- */
  const initHero3D = () => {
    const canvas = document.getElementById('hero3dCanvas');
    if (!canvas || reduced || typeof window.THREE === 'undefined') return;

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 100);
    camera.position.set(0, 0.2, 8.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

    // Studio warm gold & cool rim lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const keyLight = new THREE.DirectionalLight(0xf4d69c, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd9a861, 4.5, 22);
    rimLight.position.set(-4, -2, 4);
    scene.add(rimLight);

    const coolLight = new THREE.DirectionalLight(0x9fb8d8, 0.9);
    coolLight.position.set(-6, 4, -5);
    scene.add(coolLight);

    // Group for extruded aluminium + glass floating monolith frames
    const sculpture = new THREE.Group();
    sculpture.position.set(window.innerWidth > 1080 ? 2.15 : 0.4, 0.15, 0);
    scene.add(sculpture);

    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xd9a861,
      metalness: 0.92,
      roughness: 0.24,
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1b1d24,
      metalness: 0.85,
      roughness: 0.32,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce6ef,
      transparent: true,
      opacity: 0.2,
      roughness: 0.08,
      metalness: 0.1,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
    });

    const makeGlassFrame = (w, h, d, zPos, rotY, hasMullion) => {
      const g = new THREE.Group();
      const border = 0.11;

      const top = new THREE.Mesh(new THREE.BoxGeometry(w, border, d), frameMat);
      top.position.y = h / 2 - border / 2;
      const bot = top.clone();
      bot.position.y = -h / 2 + border / 2;

      const left = new THREE.Mesh(new THREE.BoxGeometry(border, h, d), frameMat);
      left.position.x = -w / 2 + border / 2;
      const right = left.clone();
      right.position.x = w / 2 - border / 2;

      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - border * 1.4, h - border * 1.4), glassMat);

      // Hairline gold metallic inlay rim
      const rim = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.02, h + 0.02, d + 0.02)),
        new THREE.LineBasicMaterial({ color: 0xf4d69c, transparent: true, opacity: 0.55 })
      );

      g.add(top, bot, left, right, pane, rim);

      if (hasMullion) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.065, h - border, d * 0.85), goldEdgeMat);
        g.add(mullion);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w - border, 0.06, d * 0.85), frameMat);
        rail.position.y = 0.15;
        g.add(rail);
      }

      g.position.z = zPos;
      g.rotation.y = rotY;
      return g;
    };

    const panelA = makeGlassFrame(2.7, 3.65, 0.16, 0.2, -0.28, true);
    const panelB = makeGlassFrame(2.15, 2.95, 0.13, -0.95, 0.34, false);
    panelB.position.set(-1.35, -0.35, -1.05);
    const panelC = makeGlassFrame(1.45, 2.1, 0.1, 0.85, 0.42, false);
    panelC.position.set(1.45, 0.72, 0.75);

    sculpture.add(panelA, panelB, panelC);

    // Subtle floating gold architectural dust motes
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xf4d69c, size: 0.045, transparent: true, opacity: 0.55 })
    );
    scene.add(dust);

    let mx = 0, my = 0;
    window.addEventListener('pointermove', (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const onResize = () => {
      const w = canvas.clientWidth;
      const h = Math.max(1, canvas.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      sculpture.position.x = w > 1080 ? 2.15 : 0.25;
      sculpture.scale.setScalar(w > 700 ? 1 : 0.72);
    };
    window.addEventListener('resize', onResize, { passive: true });
    onResize();

    let heroVisible = true;
    const heroEl = document.getElementById('home');
    if ('IntersectionObserver' in window && heroEl) {
      new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
      }, { threshold: 0.02 }).observe(heroEl);
    }

    const clock = new THREE.Clock();
    const tick = () => {
      requestAnimationFrame(tick);
      if (!heroVisible || document.hidden) return;
      const t = clock.getElapsedTime();

      sculpture.rotation.y += ((mx * 0.34 + Math.sin(t * 0.28) * 0.14) - sculpture.rotation.y) * 0.045;
      sculpture.rotation.x += ((-my * 0.18 + Math.cos(t * 0.22) * 0.05) - sculpture.rotation.x) * 0.045;
      panelA.position.y = Math.sin(t * 0.7) * 0.12;
      panelB.position.y = -0.35 + Math.cos(t * 0.55) * 0.15;
      panelC.position.y = 0.72 + Math.sin(t * 0.9 + 1) * 0.1;
      dust.rotation.y = t * 0.025;

      renderer.render(scene, camera);
    };
    tick();
  };

  initHero3D();

  /* ---------- Reduced Motion Fallback ---------- */
  if (reduced || typeof window.gsap === 'undefined') {
    intro?.classList.add('is-done');
    document.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = `${el.getAttribute('data-count')}${el.getAttribute('data-suffix') || ''}`;
    });
    return;
  }

  /* ---------- 6. GSAP + ScrollTrigger + Lenis Smooth Choreography ---------- */
  gsap.registerPlugin(ScrollTrigger);

  if (isDesktop() && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.3 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -64 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Hero 3D word reveal
  const words = document.querySelectorAll('.hero-title .word-3d');
  const heroExtras = document.querySelectorAll('.hero-pill, .hero-lead, .hero-ctas, .hero-float-card');
  const runHeroIn = () => {
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from(words, { yPercent: 110, rotateX: -52, opacity: 0, duration: 0.95, stagger: 0.07 })
      .from(heroExtras, { y: 26, opacity: 0, duration: 0.72, stagger: 0.07 }, '-=0.55');
  };

  // 3D Hinged Glass Door Intro (< 1.5s, once per session)
  const INTRO_KEY = 'vf_3d_intro_v1';
  const seen = (() => {
    try { return sessionStorage.getItem(INTRO_KEY) === '1'; } catch { return false; }
  })();

  if (intro && !seen) {
    document.body.classList.add('locked');
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* ignore */ }
    gsap.timeline({
      onComplete: () => {
        intro.classList.add('is-done');
        document.body.classList.remove('locked');
        ScrollTrigger.refresh();
      },
    })
      .from('.intro-crest', { scale: 0.72, opacity: 0, duration: 0.34, ease: 'power3.out' })
      .from('.intro-center strong, .intro-center span', { y: 12, opacity: 0, duration: 0.25, stagger: 0.05 }, '-=0.14')
      .to('.intro-center', { opacity: 0, scale: 0.92, duration: 0.22, ease: 'power2.in' }, '+=0.14')
      .to('.intro-leaf--left', { rotateY: -102, xPercent: -12, duration: 0.78, ease: 'power4.inOut' }, '-=0.06')
      .to('.intro-leaf--right', { rotateY: 102, xPercent: 12, duration: 0.78, ease: 'power4.inOut' }, '<')
      .add(() => runHeroIn(), '-=0.5');
  } else {
    intro?.classList.add('is-done');
    runHeroIn();
  }

  // Hero backdrop parallax
  gsap.to('.hero-bg-photo', {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Count-up stats
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const state = { v: 0 };
    gsap.to(state, {
      v: end,
      duration: 1.5,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = `${Math.round(state.v)}${suffix}`; },
    });
  });

  // Process beam draw
  gsap.to('.process-beam span', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: '.process-wrap', start: 'top 82%', end: 'bottom 60%', scrub: 0.6 },
  });

  // Desktop vs Mobile Scroll Choreography
  const mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', () => {
    // Horizontal Services 3D Rail
    const rail = document.getElementById('servicesRail');
    const prog = document.getElementById('railProgress');
    if (rail) {
      const dist = () => Math.max(0, rail.scrollWidth - window.innerWidth + 64);
      gsap.to(rail, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: '#services',
          start: 'top 8%',
          end: () => `+=${dist() + 260}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (prog) prog.style.transform = `scaleX(${0.15 + self.progress * 0.85})`;
          },
        },
      });
    }

    // 3D Hinged Glass Doors swinging physically open
    gsap.timeline({
      scrollTrigger: {
        trigger: '#showcase',
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
      },
    })
      .to('.portal-door--left', { rotateY: -108, ease: 'power2.inOut' }, 0)
      .to('.portal-door--right', { rotateY: 108, ease: 'power2.inOut' }, 0)
      .from('.portal-copy', { y: 36, opacity: 0.15, ease: 'power2.out' }, 0.18)
      .from('.p-stat', { y: 24, opacity: 0, stagger: 0.08, ease: 'power2.out' }, 0.24)
      .to('.portal-cue', { opacity: 0, y: 12 }, 0.3);
  });

  mm.add('(max-width: 900px)', () => {
    gsap.timeline({
      scrollTrigger: { trigger: '#showcase', start: 'top 78%', end: 'bottom 35%', scrub: 0.6 },
    })
      .to('.portal-door--left', { rotateY: -100, ease: 'none' }, 0)
      .to('.portal-door--right', { rotateY: 100, ease: 'none' }, 0)
      .to('.portal-cue', { opacity: 0 }, 0.35);
  });

  // Subtle 3D reveal on sections
  document.querySelectorAll('[data-up]').forEach((el) => {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Magnetic Buttons & Custom Cursor (Desktop)
  if (finePointer) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.22);
      });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    if (dot && ring) {
      const dx = gsap.quickTo(dot, 'x', { duration: 0.08 });
      const dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
      const rx = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
      const ry = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });
      let shown = false;

      window.addEventListener('pointermove', (e) => {
        if (!shown) { shown = true; dot.style.opacity = '1'; ring.style.opacity = '1'; }
        dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      }, { passive: true });

      document.querySelectorAll('[data-cursor]').forEach((el) => {
        el.addEventListener('pointerenter', () => {
          ring.textContent = el.getAttribute('data-cursor') || '';
          ring.classList.add('is-label');
        });
        el.addEventListener('pointerleave', () => {
          ring.textContent = '';
          ring.classList.remove('is-label');
        });
      });
    }
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
