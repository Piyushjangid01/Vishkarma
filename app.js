/* ==========================================================================
   Vishwakarma Furniture — Bright Architectural 3D Engine
   Three.js Studio 3D Sliding Door · Live Materiality Configurator
   Exploded Isometric Layers · Spatial 3D Coverflow · Tilt Cards
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. Mobile Drawer ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const setDrawer = (open) => {
    if (!menuBtn || !mobileDrawer) return;
    menuBtn.classList.toggle('is-open', open);
    mobileDrawer.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
  };
  menuBtn?.addEventListener('click', () => setDrawer(!mobileDrawer.classList.contains('is-open')));
  mobileDrawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  /* ---------- 2. Scroll Reveal & Exploded 3D Engineering Layers ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const engStage = document.getElementById('engStage');

  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    engStage?.classList.add('is-exploded');
  } else {
    const revObs = new IntersectionObserver((entries, o) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        o.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => revObs.observe(el));

    if (engStage) {
      new IntersectionObserver(([entry]) => {
        engStage.classList.toggle('is-exploded', entry.isIntersecting);
      }, { threshold: 0.35 }).observe(engStage);
    }
  }

  /* ---------- 3. Live Daylight 3D Three.js Aluminium Sliding Door ---------- */
  const initHero3D = () => {
    const canvas = document.getElementById('hero3d');
    if (!canvas || typeof window.THREE === 'undefined') return;
    const THREE = window.THREE;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch { return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0.3, 0.25, 7.6);

    // Daylight studio lights (switchable via Morning / Noon / Golden Hour)
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfff4df, 2.1);
    sun.position.set(4, 6, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xdbe8f6, 0.9);
    fill.position.set(-5, 3, 4);
    scene.add(fill);

    // Studio floor catching soft architectural shadow
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.12 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Main 3D Architectural Sliding Door/Window Rig
    const rig = new THREE.Group();
    scene.add(rig);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a2c22, metalness: 0.65, roughness: 0.34 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb68a5c, metalness: 0.88, roughness: 0.22 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6eff5,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
    });

    // Load crisp sunlit architectural courtyard photo behind the 3D glass door
    const texLoader = new THREE.TextureLoader();
    const acpTex = texLoader.load('./assets/webp/showcase-window.webp');
    const backPanel = new THREE.Mesh(
      new THREE.BoxGeometry(3.96, 3.62, 0.08),
      new THREE.MeshStandardMaterial({ map: acpTex, roughness: 0.5, metalness: 0.05 })
    );
    backPanel.position.set(0, 0, -0.45);
    backPanel.receiveShadow = true;
    rig.add(backPanel);

    // Outer Architectural Frame
    const W = 4.3, H = 3.9, D = 0.28, T = 0.18;
    const makeBar = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    rig.add(
      makeBar(W, T, D, 0, H / 2 - T / 2, 0, frameMat),
      makeBar(W, T, D, 0, -H / 2 + T / 2, 0, frameMat),
      makeBar(T, H, D, -W / 2 + T / 2, 0, 0, frameMat),
      makeBar(T, H, D, W / 2 - T / 2, 0, 0, frameMat),
      // Bottom brushed silver stainless track
      makeBar(W - T * 2, 0.04, D * 0.9, 0, -H / 2 + T + 0.015, 0, brassMat)
    );

    // Fixed glass leaf (Left)
    const buildSash = (w, h, zPos) => {
      const g = new THREE.Group();
      const sT = 0.12;
      g.add(
        makeBar(w, sT, 0.1, 0, h / 2 - sT / 2, 0, frameMat),
        makeBar(w, sT, 0.1, 0, -h / 2 + sT / 2, 0, frameMat),
        makeBar(sT, h, 0.1, -w / 2 + sT / 2, 0, 0, frameMat),
        makeBar(sT, h, 0.1, w / 2 - sT / 2, 0, 0, frameMat),
        makeBar(w - sT * 2, 0.055, 0.08, 0, 0.12, 0, brassMat)
      );
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - sT * 1.8, h - sT * 1.8), glassMat);
      g.add(pane);
      g.position.z = zPos;
      return g;
    };

    const leafW = (W - T * 2) * 0.52;
    const leafH = H - T * 2 - 0.04;
    const fixedSash = buildSash(leafW, leafH, -0.05);
    fixedSash.position.x = -((W - T * 2) / 2 - leafW / 2);

    const slidingSash = buildSash(leafW, leafH, 0.08);
    const closedX = (W - T * 2) / 2 - leafW / 2;
    const openX = -((W - T * 2) / 2 - leafW / 2) + 0.18;
    slidingSash.position.x = closedX;
    // Handle on sliding sash
    slidingSash.add(makeBar(0.055, 0.58, 0.14, -leafW / 2 + 0.18, 0, 0.06, brassMat));

    rig.add(fixedSash, slidingSash);

    // Subtle floating anodized frame accent behind
    const deco = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.38, H + 0.38, 0.02)),
      new THREE.LineBasicMaterial({ color: 0x8e643c, transparent: true, opacity: 0.35 })
    );
    deco.position.z = -0.68;
    rig.add(deco);

    // Interaction: Drag / Hover to rotate in 3D + Sun Presets + Open/Close Sash
    let targetRY = -0.26;
    let targetRX = 0.06;
    let isDragging = false;
    let prevX = 0, prevY = 0;
    let isOpen = false;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = Math.max(1, canvas.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      rig.scale.setScalar(w < 460 ? 0.8 : 0.94);
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener('pointerup', () => { isDragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        targetRY = Math.max(-0.75, Math.min(0.75, targetRY + (e.clientX - prevX) * 0.006));
        targetRX = Math.max(-0.28, Math.min(0.32, targetRX + (e.clientY - prevY) * 0.004));
        prevX = e.clientX;
        prevY = e.clientY;
      } else if (finePointer) {
        const nx = (e.clientX / window.innerWidth - 0.5) * 0.36;
        const ny = (e.clientY / window.innerHeight - 0.5) * 0.16;
        targetRY = -0.22 + nx;
        targetRX = 0.06 + ny;
      }
    }, { passive: true });

    // Time-of-day sunlight switcher
    const sunPresets = {
      morning: { pos: [-5, 4, 5], color: 0xfff0d8, intensity: 1.9 },
      noon: { pos: [1, 8, 5], color: 0xffffff, intensity: 2.25 },
      golden: { pos: [6, 2.2, 4.5], color: 0xffd093, intensity: 2.4 },
    };

    document.querySelectorAll('.sun-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sun-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const p = sunPresets[btn.getAttribute('data-sun')];
        if (!p) return;
        sun.position.set(...p.pos);
        sun.color.setHex(p.color);
        sun.intensity = p.intensity;
      });
    });

    // Open / Close sliding sash button
    const sashBtn = document.getElementById('sashToggle');
    sashBtn?.addEventListener('click', () => {
      isOpen = !isOpen;
      sashBtn.textContent = isOpen ? 'Close Door' : 'Slide Door Open';
    });

    // Live 3D Aluminium Frame Finish Switcher right on Hero
    document.querySelectorAll('.hero-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('.hero-dot').forEach((d) => d.classList.remove('is-active'));
        dot.classList.add('is-active');
        const hex = dot.getAttribute('data-color');
        if (hex) frameMat.color.set(hex);
      });
    });

    let heroVisible = true;
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; }).observe(document.getElementById('home'));

    const clock = new THREE.Clock();
    const loop = () => {
      requestAnimationFrame(loop);
      if (!heroVisible || document.hidden) return;
      const t = clock.getElapsedTime();
      const autoIdle = reduced ? 0 : Math.sin(t * 0.5) * 0.04;
      rig.rotation.y += (targetRY + autoIdle - rig.rotation.y) * 0.06;
      rig.rotation.x += (targetRX - rig.rotation.x) * 0.06;
      const goalX = isOpen ? openX : closedX;
      slidingSash.position.x += (goalX - slidingSash.position.x) * 0.07;
      renderer.render(scene, camera);
    };
    loop();
  };
  initHero3D();

  /* ---------- 4. Interactive 3D Materiality Configurator ---------- */
  const cfgOuter = document.getElementById('cfgOuter');
  const cfgAcp = document.getElementById('cfgAcp');
  const cfgGlassFixed = document.getElementById('cfgGlassFixed');
  const cfgGlassSlide = document.getElementById('cfgGlassSlide');
  const cfgSlideLeaf = document.getElementById('cfgSlideLeaf');
  const cfgSlideRange = document.getElementById('cfgSlideRange');
  const cfgSummary = document.getElementById('cfgSummary');
  const cfgWaBtn = document.getElementById('cfgWaBtn');

  const state = { type: 'Sliding Window', frame: 'Matte Bronze', glass: 'Clear Toughened', acp: 'Woodgrain Teak' };
  const unit3d = document.getElementById('unit3d');

  const syncConfigurator = () => {
    if (cfgSummary) {
      cfgSummary.innerHTML = `Selected: <strong>${state.type}</strong> · <strong>${state.frame}</strong> · <strong>${state.glass}</strong> · <strong>${state.acp}</strong>`;
    }
    if (cfgWaBtn) {
      const msg = `Hello Vishwakarma Furniture, I configured a design on your website:\n- Type: ${state.type}\n- Frame: ${state.frame}\n- Glass: ${state.glass}\n- ACP Panel: ${state.acp}\nPlease share an estimate.`;
      cfgWaBtn.href = `https://wa.me/919425127417?text=${encodeURIComponent(msg)}`;
    }
  };

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const mode = btn.getAttribute('data-mode');
      if (unit3d) unit3d.setAttribute('data-mode', mode);
      state.type = btn.textContent.trim();
      syncConfigurator();
    });
  });

  document.querySelectorAll('[data-frame]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-frame]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      cfgOuter?.style.setProperty('--cfg-frame', btn.getAttribute('data-frame'));
      state.frame = btn.getAttribute('data-label');
      syncConfigurator();
    });
  });

  document.querySelectorAll('[data-glass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-glass]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const cls = `unit-glass glass-${btn.getAttribute('data-glass')}`;
      if (cfgGlassFixed) cfgGlassFixed.className = cls;
      if (cfgGlassSlide) cfgGlassSlide.className = cls;
      state.glass = btn.getAttribute('data-label');
      syncConfigurator();
    });
  });

  document.querySelectorAll('[data-acp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-acp]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (cfgAcp) cfgAcp.className = `unit-acp unit-acp--${btn.getAttribute('data-acp')}`;
      state.acp = btn.getAttribute('data-label');
      syncConfigurator();
    });
  });

  cfgSlideRange?.addEventListener('input', (e) => {
    const pct = Number(e.target.value);
    if (cfgSlideLeaf) cfgSlideLeaf.style.transform = `translateX(-${pct * 0.88}%)`;
  });
  syncConfigurator();

  /* ---------- 5. Spatial 3D Coverflow Gallery ---------- */
  const cfItems = Array.from(document.querySelectorAll('.cf-item'));
  const cfDotsWrap = document.getElementById('cfDots');
  let cfIndex = 0;

  const renderCoverflow = () => {
    const total = cfItems.length;
    const isNarrow = window.innerWidth < 680;
    const stepX = isNarrow ? 120 : 250;

    cfItems.forEach((item, i) => {
      let off = i - cfIndex;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      const abs = Math.abs(off);
      const tx = off * stepX;
      const tz = -abs * 140;
      const ry = off === 0 ? 0 : off < 0 ? 28 : -28;
      const scale = abs === 0 ? 1 : Math.max(0.72, 1 - abs * 0.14);
      const opacity = abs > 2 ? 0 : Math.max(0.45, 1 - abs * 0.25);

      item.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${scale})`;
      item.style.zIndex = String(10 - abs);
      item.style.opacity = String(opacity);
      item.style.pointerEvents = abs > 2 ? 'none' : 'all';
    });

    if (cfDotsWrap) {
      cfDotsWrap.querySelectorAll('.cf-dot').forEach((d, idx) => d.classList.toggle('is-active', idx === cfIndex));
    }
  };

  if (cfItems.length) {
    if (cfDotsWrap) {
      cfItems.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'cf-dot';
        dot.setAttribute('aria-label', `View photo ${i + 1}`);
        dot.addEventListener('click', () => { cfIndex = i; renderCoverflow(); });
        cfDotsWrap.appendChild(dot);
      });
    }

    document.getElementById('cfPrev')?.addEventListener('click', () => {
      cfIndex = (cfIndex - 1 + cfItems.length) % cfItems.length;
      renderCoverflow();
    });
    document.getElementById('cfNext')?.addEventListener('click', () => {
      cfIndex = (cfIndex + 1) % cfItems.length;
      renderCoverflow();
    });

    cfItems.forEach((item, i) => {
      item.addEventListener('click', () => {
        if (i === cfIndex) openLightbox(item);
        else { cfIndex = i; renderCoverflow(); }
      });
    });

    window.addEventListener('resize', renderCoverflow, { passive: true });
    renderCoverflow();
  }

  /* ---------- 6. Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  const lbClose = document.getElementById('lbClose');

  function openLightbox(item) {
    if (!lightbox || !item) return;
    const img = item.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = item.querySelector('strong')?.textContent || '';
    lbSub.textContent = item.querySelector('figcaption span')?.textContent || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  const closeLb = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  lbClose?.addEventListener('click', closeLb);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLb(); setDrawer(false); }
  });

  /* ---------- 7. Subtle 3D Tilt on Bento Cards ---------- */
  if (finePointer && !reduced) {
    document.querySelectorAll('.b-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- 8. Lazy-Load Full-Color Google Map ---------- */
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
      }, { rootMargin: '250px 0px' }).observe(mapBox);
    } else loadMap();
  }
})();
