/* Foreground water on glass. No dependencies; all counts/speed/visibility tune here. */
(() => {
  'use strict';
  const SETTINGS = Object.freeze({
    desktopDrops: 22, mobileDrops: 10,
    desktopBeads: 72, mobileBeads: 38,
    speed: 1, visibility: .88,
    maxDpr: 1.5, maxPixels: 2400000, fps: 30,
    mobileMaxDpr: 1, mobileMaxPixels: 650000
  });
  const hero = document.querySelector('.hero');
  const layer = document.querySelector('.hero-rain');
  const canvas = layer?.querySelector('canvas');
  const toggle = document.querySelector('#rain-toggle');
  if (!hero || !canvas) return;
  // Keep the photograph in CSS. This optional canvas never owns the backdrop.
  let raf = 0, resizeRaf = 0, failed = false, resizeObserver, intersectionObserver;
  const buffers = [canvas];
  function fallback(reason) {
    if (failed) return;
    failed = true;
    cancelAnimationFrame(raf); cancelAnimationFrame(resizeRaf);
    raf = resizeRaf = 0;
    resizeObserver?.disconnect(); intersectionObserver?.disconnect();
    layer.dataset.renderer = 'fallback'; layer.dataset.motion = 'static';
    layer.dataset.failure = reason;
    if (toggle) toggle.hidden = true;
    // Hide before releasing backing stores, including a potentially opaque/lost surface.
    canvas.hidden = true;
    for (const buffer of buffers) { try { buffer.width = 1; buffer.height = 1; } catch {} }
  }
  const guard = callback => (...args) => {
    if (failed) return;
    try { return callback(...args); } catch { fallback('render-error'); }
  };
  const makeCanvas = () => {
    const buffer = document.createElement('canvas'); buffers.push(buffer); return buffer;
  };
  canvas.addEventListener('contextlost', () => fallback('context-lost'));
  try {
  // Normal compositing is essential for transparent water underneath DOM text.
  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: false });
  const attributes = ctx?.getContextAttributes?.();
  if (!ctx || attributes?.alpha === false || attributes?.desynchronized === true) { fallback('context-unavailable'); return; }
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  const staticLayer = makeCanvas();
  const scene = makeCanvas();
  const stat = staticLayer.getContext('2d');
  const sceneCtx = scene.getContext('2d');
  if (!stat || !sceneCtx || typeof Path2D === 'undefined') { fallback('unsupported-context'); return; }
  const shapes = [
    'M-.1-1C-.55-.9-1-.2-.83.55C-.7 1.1 .56 1.13 .86.5C1.04-.12 .4-.73-.1-1Z',
    'M.12-1C-.3-.87-.89-.25-.91.39C-.96 1.06 .35 1.14 .78.64C1.18.1 .65-.8 .12-1Z',
    'M-.25-1C-.68-.63-.87.08-.76.58C-.61 1.18 .61 1.12 .91.44C1.03-.25 .24-.73-.25-1Z',
    'M.06-1C-.51-.86-.94-.02-.79.62C-.6 1.13 .62 1.09 .86.38C.99-.22 .53-.9 .06-1Z'
  ].map(p => new Path2D(p));
  // Prepaint the water surface once: curvature, a teal rim and a warm reflected edge.
  const skins = shapes.map(shape => {
    const c = makeCanvas(); c.width = 48; c.height = 80;
    const s = c.getContext('2d'); s.translate(24, 40); s.scale(21, 35);
    const fill = s.createLinearGradient(-1, -.8, 1, .9);
    fill.addColorStop(0, 'rgba(198,224,211,.48)');
    fill.addColorStop(.18, 'rgba(10,34,27,.03)');
    fill.addColorStop(.72, 'rgba(5,20,15,.06)');
    fill.addColorStop(1, 'rgba(210,161,103,.33)');
    s.fillStyle = fill; s.fill(shape);
    s.lineWidth = .12; s.strokeStyle = 'rgba(0,7,4,.7)'; s.stroke(shape);
    s.beginPath(); s.moveTo(-.54, -.3); s.quadraticCurveTo(-.39, -.72, -.03, -.76);
    s.lineWidth = .085; s.lineCap = 'round'; s.strokeStyle = 'rgba(211,234,220,.8)'; s.stroke();
    return c;
  });
  const trail = makeCanvas(); trail.width = 12; trail.height = 180;
  const tc = trail.getContext('2d'); const wet = tc.createLinearGradient(0, 0, 0, 180);
  wet.addColorStop(0, 'rgba(180,212,192,0)'); wet.addColorStop(.35, 'rgba(122,185,161,.08)');
  wet.addColorStop(1, 'rgba(192,222,200,.31)'); tc.fillStyle = wet;
  tc.beginPath(); tc.moveTo(6, 0); tc.bezierCurveTo(5, 35, 3, 120, 2, 180);
  tc.lineTo(10, 180); tc.bezierCurveTo(8, 95, 7, 45, 6, 0); tc.fill();
  tc.strokeStyle = 'rgba(0,15,9,.12)'; tc.lineWidth = 1; tc.beginPath(); tc.moveTo(8, 55); tc.lineTo(10, 180); tc.stroke();
  let width = 0, height = 0, dpr = 1, drops = [], beads = [];
  let last = 0, ready = false, visible = true, paused = false;
  let staticDirty = true;
  const random = (a, b) => a + Math.random() * (b - a);
  function resetDrop(d, initial) {
    d.x = random(12, width - 12); d.y = initial ? random(16, height * .85) : random(-18, height * .28);
    d.w = random(2.3, 4.7); d.h = d.w * random(1.35, 2.15);
    d.age = initial ? random(1, 6) : 0; d.life = random(8, 18); d.hold = random(.15, 2.8);
    d.v = random(7, 22); d.base = random(12, 33); d.phase = random(0, Math.PI * 2);
    d.trail = random(40, 160); d.variant = Math.floor(random(0, skins.length)); d.merge = 0;
  }
  function resetBead(b) {
    b.x = random(5, width - 5); b.y = random(5, height - 5);
    b.w = random(.8, 2.2); b.h = b.w * random(1.1, 1.7);
    b.variant = Math.floor(random(0, skins.length)); b.active = true; b.returnIn = 0;
  }
  function drawDrop(target, d, alpha, stretch = 1) {
    const w = d.w, h = d.h * stretch;
    target.save(); target.globalAlpha = alpha;
    target.translate(d.x, d.y); target.scale(w, h);
    target.save(); target.clip(shapes[d.variant]);
    // A small, inverted magnification of the scene gives the bead its water lens.
    const sw = Math.max(2, w * 3.1 * dpr), sh = Math.max(2, h * 2.8 * dpr);
    const sx = Math.max(0, Math.min(scene.width - sw, d.x * dpr - sw / 2));
    const sy = Math.max(0, Math.min(scene.height - sh, d.y * dpr - sh / 2));
    target.scale(1, -1);
    target.drawImage(scene, sx, sy, sw, sh, -1, -1, 2, 2);
    target.restore(); target.drawImage(skins[d.variant], -1.15, -1.15, 2.3, 2.3); target.restore();
  }
  function paintStatic() {
    stat.setTransform(dpr, 0, 0, dpr, 0, 0); stat.clearRect(0, 0, width, height);
    for (const b of beads) if (b.active) drawDrop(stat, b, .58 * SETTINGS.visibility);
    staticDirty = false;
  }
  function draw() {
    if (ctx.isContextLost?.()) { fallback('context-lost'); return; }
    if (staticDirty) paintStatic();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);
    ctx.drawImage(staticLayer, 0, 0, width, height);
    for (const d of drops) {
      const fade = Math.min(1, d.age * 2, Math.max(0, (d.life - d.age) * 1.3));
      const sliding = d.age > d.hold;
      const length = sliding ? Math.min(d.trail, 18 + Math.max(0, d.age - d.hold) * d.v) : 15;
      ctx.globalAlpha = fade * SETTINGS.visibility;
      ctx.drawImage(trail, d.x - 1.3, d.y - length, 2.6, length);
      drawDrop(ctx, d, fade * SETTINGS.visibility, 1 + (sliding ? Math.min(.3, d.v / 150) : 0) + d.merge);
    }
    ctx.globalAlpha = 1;
  }
  function update(dt) {
    for (const b of beads) if (!b.active) { b.returnIn -= dt; if (b.returnIn <= 0) { resetBead(b); staticDirty = true; } }
    for (const d of drops) {
      d.age += dt; d.merge *= Math.max(0, 1 - dt * 4);
      if (d.age > d.hold) {
        const target = d.base * (.7 + .45 * Math.sin(d.age * .9 + d.phase));
        d.v += (target - d.v) * dt * 1.4;
        d.y += d.v * dt * SETTINGS.speed;
        for (const b of beads) if (b.active && Math.abs(b.y - d.y) < d.h + b.h && Math.abs(b.x - d.x) < d.w + b.w) {
          b.active = false; b.returnIn = random(6, 13); d.w = Math.min(5.6, d.w + b.w * .22); d.merge = .18; staticDirty = true;
        }
      }
      if (d.y > height + d.h || d.age >= d.life) resetDrop(d, false);
    }
  }
  function frame(time) {
    raf = 0;
    const elapsed = time - last;
    if (last && elapsed < 1000 / SETTINGS.fps) { raf = requestAnimationFrame(runFrame); return; }
    const dt = last ? Math.min(.08, elapsed / 1000) : 0;
    last = time; update(dt); draw();
    if (!failed) raf = requestAnimationFrame(runFrame);
  }
  const runFrame = guard(frame);
  function reconcile() {
    if (failed) return;
    const reduced = preference.matches;
    if (toggle) toggle.hidden = reduced || !ready;
    if (toggle) toggle.textContent = paused ? 'Resume rain' : 'Pause rain';
    const run = ready && visible && !document.hidden && !paused && !reduced;
    layer.dataset.motion = reduced ? 'reduced' : paused ? 'paused' : run ? 'running' : 'suspended';
    if (run && !raf) { last = 0; raf = requestAnimationFrame(runFrame); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
    if (ready && !run) draw();
  }
  function resize() {
    resizeRaf = 0;
    const box = hero.getBoundingClientRect();
    if (!box.width || !box.height || !image.naturalWidth) return;
    // Include landscape phones/tablets without changing droplet counts or art direction.
    const compact = box.width <= 1024 || matchMedia('(pointer: coarse)').matches;
    const nextDpr = Math.min(devicePixelRatio || 1,
      compact ? SETTINGS.mobileMaxDpr : SETTINGS.maxDpr,
      Math.sqrt((compact ? SETTINGS.mobileMaxPixels : SETTINGS.maxPixels) / (box.width * box.height)));
    if (ready && width === box.width && height === box.height && dpr === nextDpr) return;
    cancelAnimationFrame(raf); raf = 0; last = 0;
    width = box.width; height = box.height; dpr = nextDpr;
    for (const c of [canvas, scene, staticLayer]) { c.width = Math.floor(width * dpr); c.height = Math.floor(height * dpr); }
    const photo = getComputedStyle(hero.querySelector('.hero-photo'));
    const px = parseFloat(photo.backgroundPositionX) / 100 || .72;
    const py = parseFloat(photo.backgroundPositionY) / 100 || .5;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
    sceneCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sceneCtx.filter = photo.filter === 'none' ? 'none' : photo.filter;
    sceneCtx.drawImage(image, (width - iw) * px, (height - ih) * py, iw, ih);
    const mobile = width <= 700;
    drops = Array.from({ length: mobile ? SETTINGS.mobileDrops : SETTINGS.desktopDrops }, () => { const d = {}; resetDrop(d, true); return d; });
    beads = Array.from({ length: mobile ? SETTINGS.mobileBeads : SETTINGS.desktopBeads }, () => { const b = {}; resetBead(b); return b; });
    staticDirty = true; ready = true; draw();
    if (failed) return;
    layer.dataset.renderer = 'canvas'; layer.dataset.droplets = String(drops.length);
    layer.dataset.buffer = `${canvas.width}x${canvas.height}`;
    reconcile();
  }
  const resizeSafely = guard(resize);
  const reconcileSafely = guard(reconcile);
  const queueResize = () => { if (!failed && !resizeRaf) resizeRaf = requestAnimationFrame(resizeSafely); };
  if ('ResizeObserver' in window) { resizeObserver = new ResizeObserver(queueResize); resizeObserver.observe(hero); }
  // Also catches DPR/orientation changes whose CSS box happens to be unchanged.
  window.addEventListener('resize', queueResize, { passive: true });
  if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver(guard(entries => { visible = entries[0].isIntersecting; reconcile(); }));
    intersectionObserver.observe(hero);
  }
  document.addEventListener('visibilitychange', reconcileSafely);
  if (preference.addEventListener) preference.addEventListener('change', reconcileSafely);
  else preference.addListener(reconcileSafely);
  toggle?.addEventListener('click', guard(() => { paused = !paused; reconcile(); }));
  image.onload = resizeSafely;
  image.onerror = () => fallback('image-unavailable');
  image.src = 'assets/laundrette.png';
  } catch { fallback('initialisation-error'); }
})();
