(() => {
  'use strict';

  // Lovey-dovey intro texts written in Om's natural voice for "my sweetu"
  const LOVEY_INTRO = [
    'hey my sweetu, i made this little thing just for you because honestly your eyes and that cute little face live in my head rent free all day',
    'ok listen my sweetu, i didnt even need any colors for this because you already look way too pretty in everything, just tap start and watch',
    'my sweetu you genuinely have no idea how adorable you look to me, every single time i see your pics i just end up smiling at my screen like an idiot',
    'made something small for my sweetu… kinda obsessed with how cute you are tbh, tap start whenever you’re ready to see it',
    'to my sweetu, out of everything in this whole world my favorite view is still just you, click start and let the pixels show you'
  ];

  // Improved, warm humanized captions after the portrait forms
  const REVEAL_CAPTIONS = [
    'idk how you manage to look this pretty every single time my sweetu, genuinely my favorite person to look at',
    'no colors needed at all, its just you my sweetu and honestly nothing else even comes close',
    'you looking back like this is literally my weakness my sweetu, please stay this cute forever',
    'tried putting how pretty you look into tiny pixels my sweetu, still doesn’t beat the real you tho'
  ];

  // 5 curated sections from the uploaded photos
  const SECTIONS = [
    { id: 'eyes', label: '1. Eyes', title: '1. Eyes', src: 'photos/pic1.png', gamma: 0.92 },
    { id: 'evening', label: '2. 7:32', title: '2. Evening', src: 'photos/pic2.png', gamma: 0.90 },
    { id: 'ride', label: '3. Ride', title: '3. Ride', src: 'photos/pic3.png', gamma: 0.92 },
    { id: 'specs', label: '4. Specs', title: '4. Specs', src: 'photos/pic4.png', gamma: 0.92 },
    { id: 'glow', label: '5. Glow', title: '5. Glow', src: 'photos/pic5.png', gamma: 0.90 }
  ];

  // Rich rose/pink/crimson palette for the colored pixel hearts & cute touch trail
  const HEART_COLORS = [
    [255, 46, 99],
    [255, 77, 109],
    [255, 117, 143],
    [255, 143, 163],
    [255, 179, 193],
    [247, 37, 133]
  ];

  // Crisp 7x6 pixel-art heart bitmap
  const HEART_BITMAP = [
    '0110110',
    '1111111',
    '1111111',
    '0111110',
    '0011100',
    '0001000'
  ];

  // Tiny 5x4 mini heart bitmap for the cute cursor & touch trail
  const MINI_HEART_BITMAP = [
    '01010',
    '11111',
    '01110',
    '00100'
  ];

  const HEARTS_DURATION = 3.0;
  const BUILD_DURATION = 5.8;

  const canvas = document.getElementById('pixelCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const cuteCursorEl = document.getElementById('cuteCursor');
  const sectionNav = document.getElementById('sectionNav');
  const sectionTabs = document.getElementById('sectionTabs');
  const introOverlay = document.getElementById('introOverlay');
  const sweetMessageEl = document.getElementById('sweetMessage');
  const sectionHintEl = document.getElementById('sectionHint');
  const startBtn = document.getElementById('startBtn');
  const phaseWhisper = document.getElementById('phaseWhisper');
  const revealFooter = document.getElementById('revealFooter');
  const revealCaptionEl = document.getElementById('revealCaption');
  const pauseBtn = document.getElementById('pauseBtn');
  const replayBtn = document.getElementById('replayBtn');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(window.location.search);

  if (params.get('clean') === '1') {
    sectionNav.classList.add('is-hidden');
  }

  sweetMessageEl.textContent = LOVEY_INTRO[Math.floor(Math.random() * LOVEY_INTRO.length)];

  const imageCache = new Map();

  const state = {
    activeSectionId: params.get('section') && SECTIONS.some((s) => s.id === params.get('section'))
      ? params.get('section')
      : SECTIONS[0].id,
    phase: 'idle', // 'idle' | 'hearts' | 'building' | 'portrait'
    phaseStart: 0,
    paused: false,
    pausedElapsed: 0,
    width: 0,
    height: 0,
    dpr: 1,
    cellSize: 2.8,
    portraitCenter: { x: 0, y: 0, radius: 220 },
    particles: [],
    stars: [],
    bokeh: [],
    trailItems: [], // Cute floating mini pixel hearts + sparkles following finger/cursor
    lastTrailAt: 0,
    portraitTargets: [],
    heartTargets: [],
    pointer: { x: -9999, y: -9999, active: false, smoothX: -100, smoothY: -100, isTouch: false },
    rafId: null
  };

  function getActiveSection() {
    return SECTIONS.find((s) => s.id === state.activeSectionId) || SECTIONS[0];
  }

  function renderSectionTabs() {
    sectionTabs.innerHTML = '';
    for (const sec of SECTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = 'section-tab' + (sec.id === state.activeSectionId ? ' is-active' : '');
      btn.setAttribute('aria-selected', sec.id === state.activeSectionId ? 'true' : 'false');
      btn.textContent = sec.label;
      btn.addEventListener('click', () => selectSection(sec.id));
      sectionTabs.appendChild(btn);
    }
    sectionHintEl.textContent = `${getActiveSection().title} · tap start whenever`;
  }

  function loadSectionImage(section) {
    if (imageCache.has(section.id)) {
      return Promise.resolve(imageCache.get(section.id));
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = section.src;
      img.onload = () => {
        imageCache.set(section.id, img);
        resolve(img);
      };
      img.onerror = reject;
    });
  }

  function resizeCanvas() {
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = Math.round(vw);
    state.height = Math.round(vh);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    initBackgroundAtmosphere();

    const activeImg = imageCache.get(state.activeSectionId);
    if (activeImg) {
      buildTargets(activeImg, getActiveSection());
      syncParticleTargets();
    }
  }

  function initBackgroundAtmosphere() {
    const area = state.width * state.height;
    const starCount = Math.min(110, Math.max(40, Math.floor(area / 9500)));
    state.stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * state.width,
      y: Math.random() * state.height,
      size: Math.random() < 0.78 ? 1.2 : 2.0,
      baseAlpha: 0.08 + Math.random() * 0.24,
      twinkleSpeed: 0.8 + Math.random() * 2.1,
      seed: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.1,
      vy: -0.04 - Math.random() * 0.12
    }));

    const bokehCount = state.width < 600 ? 6 : 10;
    state.bokeh = Array.from({ length: bokehCount }, () => ({
      x: Math.random() * state.width,
      y: Math.random() * state.height,
      r: 36 + Math.random() * 75,
      alpha: 0.015 + Math.random() * 0.022,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.1
    }));
  }

  function buildPortraitTargets(img, section) {
    const isMobile = state.width < 640;
    const topReserve = sectionNav.classList.contains('is-hidden') ? 20 : 56;
    const bottomReserve = isMobile ? 104 : 110;

    const availW = state.width * (isMobile ? 0.94 : 0.86);
    const availH = Math.max(240, state.height - topReserve - bottomReserve);

    const imgAspect = img.naturalWidth / img.naturalHeight;
    let drawW = Math.min(availW, availH * imgAspect, isMobile ? 440 : 620);
    let drawH = drawW / imgAspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * imgAspect;
    }

    const step = isMobile ? 2.5 : 3.1;
    state.cellSize = step;

    const cols = Math.max(85, Math.floor(drawW / step));
    const rows = Math.max(85, Math.floor(drawH / step));

    const offscreen = document.createElement('canvas');
    offscreen.width = cols;
    offscreen.height = rows;
    const octx = offscreen.getContext('2d', { willReadFrequently: true });
    octx.drawImage(img, 0, 0, cols, rows);

    const { data } = octx.getImageData(0, 0, cols, rows);

    const offsetX = (state.width - cols * step) * 0.5;
    const offsetY = topReserve + (availH - rows * step) * 0.46;

    state.portraitCenter = {
      x: state.width * 0.5,
      y: offsetY + rows * step * 0.45,
      radius: Math.max(drawW, drawH) * 0.62
    };

    const targets = [];

    for (let r = 0; r < rows; r++) {
      const vNorm = r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4;
        const red = data[idx];
        const green = data[idx + 1];
        const blue = data[idx + 2];

        let lum = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
        lum = Math.max(0, Math.min(1, (lum - 0.03) / 0.92));
        lum = Math.pow(lum, section.gamma);

        if (lum < 0.045) continue;

        const px = offsetX + c * step;
        const py = offsetY + r * step;

        const nx = (c / (cols - 1)) * 2 - 1;
        const ny = vNorm * 2 - 0.85;
        const radial = Math.min(1, Math.hypot(nx, ny) / 1.35);

        targets.push({
          x: px,
          y: py,
          lum,
          waveOrder: 0.06 + radial * 0.44 + Math.random() * 0.18
        });
      }
    }

    state.portraitTargets = targets;
  }

  function buildHeartTargets() {
    const isMobile = state.width < 640;
    const cx = state.width * 0.5;
    const cy = state.height * 0.48;
    const rx = Math.min(state.width * 0.37, 240);
    const ry = Math.min(state.height * 0.28, 230);

    const heartSpecs = [
      { dx: 0.00, dy: -0.02, px: isMobile ? 4.0 : 4.8, colorIdx: 0 },
      { dx: -0.52, dy: -0.35, px: isMobile ? 2.7 : 3.3, colorIdx: 1 },
      { dx: 0.54, dy: -0.32, px: isMobile ? 2.9 : 3.5, colorIdx: 2 },
      { dx: -0.78, dy: 0.12, px: isMobile ? 2.5 : 3.1, colorIdx: 3 },
      { dx: 0.76, dy: 0.16, px: isMobile ? 2.6 : 3.2, colorIdx: 5 },
      { dx: -0.45, dy: 0.52, px: isMobile ? 2.9 : 3.5, colorIdx: 1 },
      { dx: 0.46, dy: 0.50, px: isMobile ? 2.7 : 3.3, colorIdx: 0 },
      { dx: 0.02, dy: -0.78, px: isMobile ? 2.5 : 3.1, colorIdx: 4 },
      { dx: -0.26, dy: -0.62, px: isMobile ? 2.2 : 2.8, colorIdx: 2 },
      { dx: 0.28, dy: -0.60, px: isMobile ? 2.3 : 2.9, colorIdx: 5 },
      { dx: -0.82, dy: -0.68, px: isMobile ? 2.1 : 2.7, colorIdx: 3 },
      { dx: 0.84, dy: -0.66, px: isMobile ? 2.1 : 2.7, colorIdx: 1 },
      { dx: 0.00, dy: 0.80, px: isMobile ? 2.4 : 3.0, colorIdx: 0 },
      { dx: -0.18, dy: 0.34, px: isMobile ? 2.3 : 2.8, colorIdx: 4 }
    ];

    const targets = [];
    const rows = HEART_BITMAP.length;
    const cols = HEART_BITMAP[0].length;

    heartSpecs.forEach((spec, hIdx) => {
      const w = cols * spec.px;
      const h = rows * spec.px;
      const hx = cx + spec.dx * rx;
      const hy = cy + spec.dy * ry;
      const baseColor = HEART_COLORS[spec.colorIdx % HEART_COLORS.length];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (HEART_BITMAP[r][c] !== '1') continue;
          const isCenter = r >= 1 && r <= 3 && c >= 2 && c <= 4;
          const color = isCenter
            ? [
                Math.min(255, baseColor[0] + 25),
                Math.min(255, baseColor[1] + 45),
                Math.min(255, baseColor[2] + 45)
              ]
            : baseColor;

          targets.push({
            x: hx - w * 0.5 + c * spec.px,
            y: hy - h * 0.5 + r * spec.px,
            color,
            lum: 0.92,
            heartIndex: hIdx,
            size: Math.max(1.8, spec.px - 0.6)
          });
        }
      }
    });

    state.heartTargets = targets;
  }

  function buildTargets(img, section) {
    buildPortraitTargets(img, section);
    buildHeartTargets();
  }

  function createParticles(targetMode = 'hearts') {
    const count = state.portraitTargets.length;
    const heartCount = state.heartTargets.length;

    state.particles = Array.from({ length: count }, (_, i) => {
      const pTarget = state.portraitTargets[i];
      const hTarget = state.heartTargets[i % heartCount];

      const goldenAngle = i * 2.39996;
      const radius = 50 + Math.sqrt(i / Math.max(1, count)) * Math.max(state.width, state.height) * 0.58;
      const isPortrait = targetMode === 'portrait';
      const isBuilding = targetMode === 'building';

      return {
        x: isPortrait ? pTarget.x : state.width * 0.5 + Math.cos(goldenAngle) * radius,
        y: isPortrait ? pTarget.y : state.height * 0.5 + Math.sin(goldenAngle) * radius,
        vx: 0,
        vy: 0,
        tx: isPortrait || isBuilding ? pTarget.x : hTarget.x,
        ty: isPortrait || isBuilding ? pTarget.y : hTarget.y,
        px: pTarget.x,
        py: pTarget.y,
        hx: hTarget.x,
        hy: hTarget.y,
        heartIndex: hTarget.heartIndex,
        heartSize: hTarget.size,
        heartColor: hTarget.color,
        lum: isPortrait ? pTarget.lum : 0.05,
        targetLum: isPortrait || isBuilding ? pTarget.lum : hTarget.lum,
        portraitLum: pTarget.lum,
        waveOrder: pTarget.waveOrder,
        spiralAngle: (i % 360) * (Math.PI / 180) + Math.random() * 0.6,
        spiralTurns: (Math.random() < 0.5 ? 1 : -1) * (1.2 + Math.random() * 1.4),
        spiralRadius: 45 + Math.random() * (Math.min(state.width, state.height) * 0.36),
        phaseSeed: Math.random() * Math.PI * 2
      };
    });
  }

  function syncParticleTargets() {
    if (!state.particles.length || state.particles.length !== state.portraitTargets.length) {
      createParticles(state.phase === 'portrait' ? 'portrait' : state.phase === 'building' ? 'building' : 'hearts');
      return;
    }
    const heartCount = state.heartTargets.length;
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const pt = state.portraitTargets[i];
      const ht = state.heartTargets[i % heartCount];
      p.px = pt.x;
      p.py = pt.y;
      p.portraitLum = pt.lum;
      p.waveOrder = pt.waveOrder;
      p.hx = ht.x;
      p.hy = ht.y;
      p.heartIndex = ht.heartIndex;
      p.heartSize = ht.size;
      p.heartColor = ht.color;
      if (state.phase === 'portrait' || state.phase === 'building') {
        p.tx = p.px;
        p.ty = p.py;
        p.targetLum = p.portraitLum;
      } else if (state.phase === 'hearts') {
        p.tx = p.hx;
        p.ty = p.hy;
        p.targetLum = ht.lum;
      }
    }
  }

  // Spawn cute mini pixel hearts & twinkling sparkles on cursor move or phone tap/drag
  function spawnCuteTrail(x, y, burstCount = 1) {
    if (prefersReducedMotion.matches) return;
    for (let k = 0; k < burstCount; k++) {
      const isHeart = Math.random() < 0.62;
      const color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
      const angle = Math.random() * Math.PI * 2;
      const speed = burstCount > 1 ? 0.6 + Math.random() * 1.5 : 0.2 + Math.random() * 0.6;
      state.trailItems.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: -0.45 - Math.random() * 0.85 + Math.sin(angle) * speed * 0.4,
        life: 1,
        decay: burstCount > 1 ? 0.022 + Math.random() * 0.012 : 0.028 + Math.random() * 0.014,
        isHeart,
        color,
        pixel: isHeart ? (1.7 + Math.random() * 0.8) : (2.2 + Math.random() * 1.4)
      });
    }
    if (state.trailItems.length > 90) {
      state.trailItems.splice(0, state.trailItems.length - 90);
    }
  }

  function drawCuteTrailAndTouchHalo() {
    // Soft glowing touch halo directly under her fingertip on phone when touching/dragging
    if (state.pointer.active && state.pointer.isTouch) {
      const glow = ctx.createRadialGradient(
        state.pointer.x,
        state.pointer.y,
        2,
        state.pointer.x,
        state.pointer.y,
        34
      );
      glow.addColorStop(0, 'rgba(255, 118, 162, 0.34)');
      glow.addColorStop(0.55, 'rgba(255, 179, 198, 0.12)');
      glow.addColorStop(1, 'rgba(255, 118, 162, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(state.pointer.x, state.pointer.y, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = state.trailItems.length - 1; i >= 0; i--) {
      const t = state.trailItems[i];
      t.x += t.vx;
      t.y += t.vy;
      t.vx *= 0.97;
      t.life -= t.decay;
      if (t.life <= 0) {
        state.trailItems.splice(i, 1);
        continue;
      }

      const [r, g, b] = t.color;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(t.life * 0.9).toFixed(3)})`;

      if (t.isHeart) {
        const rows = MINI_HEART_BITMAP.length;
        const cols = MINI_HEART_BITMAP[0].length;
        const ox = t.x - (cols * t.pixel) * 0.5;
        const oy = t.y - (rows * t.pixel) * 0.5;
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            if (MINI_HEART_BITMAP[row][col] === '1') {
              ctx.fillRect(ox + col * t.pixel, oy + row * t.pixel, t.pixel - 0.25, t.pixel - 0.25);
            }
          }
        }
      } else {
        // Cute little 4-point pixel sparkle cross
        const s = t.pixel;
        ctx.fillStyle = `rgba(255, 240, 246, ${(t.life * 0.85).toFixed(3)})`;
        ctx.fillRect(t.x - s * 0.5, t.y - s * 1.3, s, s * 2.6);
        ctx.fillRect(t.x - s * 1.3, t.y - s * 0.5, s * 2.6, s);
      }
    }
  }

  async function selectSection(sectionId) {
    state.activeSectionId = sectionId;
    renderSectionTabs();

    const section = getActiveSection();
    try {
      const img = await loadSectionImage(section);
      buildTargets(img, section);
      if (state.phase !== 'idle') {
        startSequence();
      }
    } catch {
      sweetMessageEl.textContent = `couldn’t load ${section.title}`;
    }
  }

  async function startSequence() {
    const section = getActiveSection();
    let img = imageCache.get(section.id);
    if (!img) {
      startBtn.textContent = 'Loading...';
      try {
        img = await loadSectionImage(section);
      } catch {
        sweetMessageEl.textContent = `couldn’t load ${section.src}`;
        startBtn.textContent = 'Start';
        return;
      }
    }

    startBtn.textContent = 'Start';
    buildTargets(img, section);

    introOverlay.classList.add('is-hidden');
    revealFooter.classList.remove('is-visible');
    revealFooter.setAttribute('aria-hidden', 'true');
    phaseWhisper.classList.remove('is-visible');

    state.paused = false;
    pauseBtn.textContent = 'Pause';
    state.pausedElapsed = 0;

    createParticles('hearts');
    revealCaptionEl.textContent = REVEAL_CAPTIONS[Math.floor(Math.random() * REVEAL_CAPTIONS.length)];

    if (prefersReducedMotion.matches) {
      state.phase = 'portrait';
      state.phaseStart = performance.now();
      createParticles('portrait');
      revealFooter.classList.add('is-visible');
      revealFooter.setAttribute('aria-hidden', 'false');
      return;
    }

    state.phase = 'hearts';
    state.phaseStart = performance.now();
  }

  function transitionToBuilding(now) {
    state.phase = 'building';
    state.phaseStart = now;
    phaseWhisper.textContent = 'turning hearts into you, my sweetu…';
    phaseWhisper.classList.add('is-visible');

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      p.sx = p.x;
      p.sy = p.y;
      p.tx = p.px;
      p.ty = p.py;
      p.targetLum = p.portraitLum;
    }
  }

  function easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  function drawBackdrop(now, useTrailWash, elapsed) {
    if (useTrailWash) {
      ctx.fillStyle = 'rgba(5, 6, 10, 0.22)';
      ctx.fillRect(0, 0, state.width, state.height);

      if (state.phase === 'building' && elapsed < 2.2) {
        const ringT = elapsed / 2.2;
        const maxR = Math.max(state.width, state.height) * 0.52;
        ctx.strokeStyle = `rgba(255, 160, 190, ${(1 - ringT) * 0.22})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(state.width * 0.5, state.height * 0.48, ringT * maxR, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }

    const bgGrad = ctx.createRadialGradient(
      state.width * 0.5,
      state.height * 0.45,
      12,
      state.width * 0.5,
      state.height * 0.45,
      Math.max(state.width, state.height) * 0.74
    );
    bgGrad.addColorStop(0, '#0f131f');
    bgGrad.addColorStop(0.55, '#07090e');
    bgGrad.addColorStop(1, '#020306');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, state.width, state.height);

    for (const b of state.bokeh) {
      b.x += b.vx;
      b.y += b.vy;
      if (b.x < -b.r) b.x = state.width + b.r;
      if (b.x > state.width + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = state.height + b.r;
      if (b.y > state.height + b.r) b.y = -b.r;

      const orb = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      orb.addColorStop(0, `rgba(220, 228, 248, ${b.alpha})`);
      orb.addColorStop(1, 'rgba(220, 228, 248, 0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.phase === 'hearts') {
      const heartGlow = ctx.createRadialGradient(
        state.width * 0.5,
        state.height * 0.48,
        10,
        state.width * 0.5,
        state.height * 0.48,
        Math.min(state.width, state.height) * 0.45
      );
      heartGlow.addColorStop(0, 'rgba(255, 70, 120, 0.11)');
      heartGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = heartGlow;
      ctx.fillRect(0, 0, state.width, state.height);
    } else if (state.phase === 'portrait') {
      const halo = ctx.createRadialGradient(
        state.portraitCenter.x,
        state.portraitCenter.y,
        state.portraitCenter.radius * 0.08,
        state.portraitCenter.x,
        state.portraitCenter.y,
        state.portraitCenter.radius * 1.1
      );
      halo.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, state.width, state.height);
    }

    for (const s of state.stars) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.y < -4) s.y = state.height + 4;
      if (s.x < -4) s.x = state.width + 4;
      if (s.x > state.width + 4) s.x = -4;

      const twinkle = 0.55 + 0.45 * Math.sin(now * 0.001 * s.twinkleSpeed + s.seed);
      const alpha = s.baseAlpha * twinkle;
      ctx.fillStyle = `rgba(244, 246, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
  }

  function updateDesktopCuteCursor() {
    if (state.pointer.isTouch || !state.pointer.active) return;
    state.pointer.smoothX += (state.pointer.x - state.pointer.smoothX) * 0.38;
    state.pointer.smoothY += (state.pointer.y - state.pointer.smoothY) * 0.38;
    cuteCursorEl.style.transform = `translate3d(${state.pointer.smoothX - 8}px, ${state.pointer.smoothY - 8}px, 0)`;
  }

  function updateAndDraw(now) {
    state.rafId = requestAnimationFrame(updateAndDraw);
    updateDesktopCuteCursor();

    if (state.paused) return;

    const elapsed = state.phase === 'idle' ? 0 : (now - state.phaseStart) / 1000;
    const useTrailWash = state.phase === 'building' && !prefersReducedMotion.matches;
    drawBackdrop(now, useTrailWash, elapsed);

    if (state.phase === 'idle') {
      drawCuteTrailAndTouchHalo();
      return;
    }

    if (state.phase === 'hearts' && elapsed > HEARTS_DURATION) {
      transitionToBuilding(now);
    } else if (state.phase === 'building' && elapsed > BUILD_DURATION) {
      state.phase = 'portrait';
      phaseWhisper.classList.remove('is-visible');
      revealFooter.classList.add('is-visible');
      revealFooter.setAttribute('aria-hidden', 'false');
    }

    const baseDotSize = Math.max(1.4, state.cellSize - 0.7);
    const heartbeat = state.phase === 'hearts' ? Math.sin(elapsed * 4.6) * 3.2 : 0;
    const buildProgress = state.phase === 'building' ? Math.min(1, elapsed / BUILD_DURATION) : 1;

    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      let colorMix = 0;

      if (state.phase === 'hearts') {
        colorMix = 1;
        const floatY = Math.sin(elapsed * 2.2 + p.heartIndex * 0.9) * 5;
        const floatX = Math.cos(elapsed * 1.5 + p.heartIndex * 1.2) * 3.5;
        const targetX = p.tx + floatX;
        const targetY = p.ty + floatY + (p.heartIndex === 0 ? heartbeat * 0.35 : heartbeat * 0.15);

        if (!prefersReducedMotion.matches) {
          p.vx = (p.vx + (targetX - p.x) * 0.1) * 0.78;
          p.vy = (p.vy + (targetY - p.y) * 0.1) * 0.78;
          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = targetX;
          p.y = targetY;
        }
        p.lum += (p.targetLum - p.lum) * 0.1;
      } else if (state.phase === 'building') {
        const startT = p.waveOrder * 0.34;
        const span = 0.66;
        const localT = Math.max(0, Math.min(1, (buildProgress - startT) / span));
        const eased = easeInOutQuart(localT);

        colorMix = Math.max(0, 1 - eased * 1.35);

        const sx = p.sx !== undefined ? p.sx : p.hx;
        const sy = p.sy !== undefined ? p.sy : p.hy;
        const baseX = sx + (p.px - sx) * eased;
        const baseY = sy + (p.py - sy) * eased;

        const arc = Math.sin(localT * Math.PI);
        const angle = p.spiralAngle + localT * Math.PI * 2 * p.spiralTurns;
        const r = p.spiralRadius * arc * (1 - localT * 0.35);

        p.x = baseX + Math.cos(angle) * r;
        p.y = baseY + Math.sin(angle) * r * 0.82;
        p.lum += (p.targetLum - p.lum) * (0.04 + eased * 0.14);
      } else {
        colorMix = 0;
        if (!prefersReducedMotion.matches) {
          p.vx = (p.vx + (p.px - p.x) * 0.11) * 0.76;
          p.vy = (p.vy + (p.py - p.y) * 0.11) * 0.76;

          if (state.pointer.active) {
            const mdx = p.x - state.pointer.x;
            const mdy = p.y - state.pointer.y;
            const mdist = Math.hypot(mdx, mdy);
            const repelRadius = state.width < 640 ? 64 : 82;
            if (mdist < repelRadius && mdist > 0.1) {
              const force = ((repelRadius - mdist) / repelRadius) * 7.2;
              p.vx += (mdx / mdist) * force;
              p.vy += (mdy / mdist) * force;
            }
          }

          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = p.px;
          p.y = p.py;
        }
        p.lum += (p.targetLum - p.lum) * 0.12;
      }

      const shimmer =
        state.phase === 'portrait' && !prefersReducedMotion.matches
          ? Math.sin(now * 0.002 + p.phaseSeed) * 0.03
          : 0;
      const alpha = Math.max(0, Math.min(1, p.lum + shimmer));

      if (alpha < 0.025) continue;

      if (colorMix > 0.01) {
        const [hr, hg, hb] = p.heartColor;
        const whiteVal = Math.round(36 + alpha * 219);
        const r = Math.round(whiteVal + (hr - whiteVal) * colorMix);
        const g = Math.round(whiteVal + (hg - whiteVal) * colorMix);
        const b = Math.round(whiteVal + (hb - whiteVal) * colorMix);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      } else {
        const shade = Math.round(20 + alpha * 235);
        ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      }

      const size =
        state.phase === 'hearts'
          ? Math.max(1.8, p.heartSize * (0.8 + alpha * 0.22))
          : Math.max(1.1, baseDotSize * (0.42 + alpha * 0.62));

      ctx.fillRect(p.x, p.y, size, size);
    }

    drawCuteTrailAndTouchHalo();
  }

  // Unified pointer + mobile touch tracking across whole stage
  function handlePointerDown(e) {
    const isTouch = e.pointerType === 'touch';
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
    state.pointer.isTouch = isTouch;
    state.pointer.active = true;

    if (!isTouch) {
      cuteCursorEl.classList.add('is-visible');
    } else {
      cuteCursorEl.classList.remove('is-visible');
    }

    // Burst cute little hearts where she taps
    if (e.target === canvas || e.target === introOverlay || e.target.closest('.intro-card')) {
      spawnCuteTrail(e.clientX, e.clientY, isTouch ? 6 : 4);
    }
  }

  function handlePointerMove(e) {
    const isTouch = e.pointerType === 'touch';
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
    state.pointer.isTouch = isTouch;
    state.pointer.active = true;

    if (!isTouch) {
      cuteCursorEl.classList.add('is-visible');
    }

    const now = performance.now();
    const interval = isTouch ? 35 : 48;
    if (now - state.lastTrailAt > interval) {
      state.lastTrailAt = now;
      spawnCuteTrail(e.clientX, e.clientY, 1);
    }
  }

  function handlePointerEnd() {
    state.pointer.active = false;
    cuteCursorEl.classList.remove('is-visible');
  }

  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerup', handlePointerEnd, { passive: true });
  window.addEventListener('pointercancel', handlePointerEnd, { passive: true });
  document.addEventListener('mouseleave', handlePointerEnd);

  startBtn.addEventListener('click', startSequence);
  replayBtn.addEventListener('click', startSequence);

  pauseBtn.addEventListener('click', () => {
    state.paused = !state.paused;
    pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
    if (!state.paused) {
      state.phaseStart = performance.now() - state.pausedElapsed;
    } else {
      state.pausedElapsed = performance.now() - state.phaseStart;
    }
  });

  window.addEventListener('resize', resizeCanvas);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resizeCanvas);
  }

  // Boot
  renderSectionTabs();
  resizeCanvas();
  loadSectionImage(getActiveSection()).then((img) => {
    buildTargets(img, getActiveSection());
  });
  state.rafId = requestAnimationFrame(updateAndDraw);
})();
