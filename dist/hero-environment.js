/* Original AFTERHOURS signal treatment; no CodePen source or assets are embedded. */
(() => {
  'use strict';
  const SETTINGS = Object.freeze({
    first: [2200, 3800], interval: [5000, 12000], minimumRest: 1800,
    patterns: {
      tracking: {duration: [1150, 1400], displacement: [.09, .13], weight: 4},
      tearing: {duration: [1250, 1500], displacement: [.14, .20], weight: 3},
      ghost: {duration: [1300, 1500], displacement: [.055, .09], weight: 3},
      compound: {duration: [1700, 1900], displacement: [.18, .23], weight: 1}
    },
    ghostOpacity: .23
  });
  const between = (range, random) => range[0] + random() * (range[1] - range[0]);
  function createEvent(random = Math.random, previous = null, requested = null) {
    const weighted = Object.entries(SETTINGS.patterns).flatMap(([name, p]) => Array(p.weight).fill(name)).filter(name => name !== previous?.name);
    const name = Object.prototype.hasOwnProperty.call(SETTINGS.patterns, requested) ? requested : weighted[Math.min(weighted.length - 1, Math.floor(random() * weighted.length))];
    const config = SETTINGS.patterns[name], dx = between(config.displacement, random) * (random() < .5 ? -1 : 1);
    const band = (range, height, shift, ghost = false) => {
      const top = between(range, random);
      return {top, bottom: top + between(height, random), left: 0, right: 100, dx: shift, ghost};
    };
    let bands;
    if (name === 'tracking') bands = [band([15, 27], [3, 5], dx), band([65, 77], [4, 6], -dx * .8)];
    if (name === 'tearing') bands = [band([32, 54], [11, 16], dx)];
    if (name === 'ghost') bands = [{...band([28, 58], [11, 17], dx, true), left: 4, right: 92}];
    if (name === 'compound') bands = [band([27, 39], [11, 14], dx), band([70, 80], [3, 5], -dx * .65), band([9, 14], [5, 8], -dx * .4, true)];
    return {name, duration: between(config.duration, random), bands};
  }
  function cutout(bands) {
    const holes = bands.filter(b => !b.ghost);
    if (!holes.length) return 'none';
    // Even-odd polygons subtract just the replaced horizontal bands. Bridges have zero area.
    const points = ['0% 0%', '100% 0%', '100% 100%', '0% 100%', '0% 0%'];
    for (const b of holes) points.push(`0% ${b.top}%`, `100% ${b.top}%`, `100% ${b.bottom}%`, `0% ${b.bottom}%`, `0% ${b.top}%`, '0% 0%');
    return `polygon(evenodd,${points.join(',')})`;
  }
  const slice = b => `inset(${b.top}% ${100 - b.right}% ${100 - b.bottom}% ${b.left}%)`;
  function createScheduler({setTimer, clearTimer, play, halt, onState = () => {}, random = Math.random, now = Date.now, timings = SETTINGS, requested = () => null}) {
    let enabled = false, available = true, timer = 0, finish = 0, active = null;
    let previous = null, count = 0, quietUntil = 0;
    const snapshot = () => ({enabled, available, active, count});
    const announce = () => onState(snapshot());
    function cancel() {
      clearTimer(timer); clearTimer(finish); timer = finish = 0;
      if (active) quietUntil = Math.max(quietUntil, now() + SETTINGS.minimumRest);
      active = null; halt();
    }
    function schedule(first) {
      if (!enabled || !available) return;
      timer = setTimer(() => { timer = 0; trigger(); }, between(timings[first ? 'first' : 'interval'], random));
    }
    function trigger(type = null, hold = false) {
      if (!enabled || !available || active) return false;
      clearTimer(timer); timer = 0;
      if (now() < quietUntil) {
        timer = setTimer(() => { timer = 0; trigger(type, hold); }, quietUntil - now());
        return false;
      }
      const event = createEvent(random, previous, type || requested());
      active = event; previous = event; count++; announce();
      try { play(event, hold); }
      catch { cancel(); available = false; announce(); return false; }
      if (!hold) finish = setTimer(() => {
        finish = 0; cancel(); announce(); schedule(false);
      }, event.duration);
      return true;
    }
    return {
      snapshot, trigger,
      setEnabled(value) {
        if (value === enabled) return;
        enabled = value;
        if (enabled) schedule(true); else cancel();
        announce();
      },
      stop() { enabled = false; cancel(); announce(); }
    };
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {SETTINGS, createEvent, cutout, slice, createScheduler}; return;
  }
  const hero = document.querySelector('.hero'), headline = document.querySelector('#hero-title');
  const overlay = document.querySelector('.headline-signal'), button = document.querySelector('#rain-toggle'), sound = document.querySelector('#sound');
  if (!hero || !headline || !overlay || !button) return;
  const layers = [...overlay.querySelectorAll('.signal-copy')];
  const notify = paused => document.dispatchEvent(new CustomEvent('afterhours:environment-motion', {detail: {paused}}));
  let scheduler, visible = true, manualPaused = false, ready = false;
  function restore() {
    headline.style.clipPath = 'none'; overlay.hidden = true;
    for (const layer of layers) {
      layer.dataset.used = 'false'; layer.style.animation = 'none';
      layer.style.clipPath = 'none'; layer.style.transform = 'none';
    }
  }
  try {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'), forced = matchMedia('(forced-colors: active)');
    ready = layers.length === 3 && typeof CSS !== 'undefined' && CSS.supports('clip-path', cutout([{top: 20, bottom: 25}])) && getComputedStyle(layers[0]).position === 'absolute';
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const params = local ? new URLSearchParams(location.search) : null;
    const test = params?.get('signal-test'), demo = test === 'demo';
    let demoIndex = 0;
    function play(event, hold) {
      restore(); overlay.hidden = false;
      event.bands.forEach((band, i) => {
        const layer = layers[i];
        layer.style.clipPath = slice(band);
        layer.style.setProperty('--signal-dx', band.dx + 'em');
        layer.style.setProperty('--signal-opacity', String(band.ghost ? SETTINGS.ghostOpacity : 1));
        layer.dataset.used = 'true';
        layer.style.transform = hold ? `translateX(${band.dx}em)` : 'none';
        const animation = band.ghost ? 'ghost' : event.name === 'tracking' ? 'tracking' : 'tearing';
        if (!hold) layer.style.animation = `signal-${animation} ${event.duration}ms cubic-bezier(.2,.65,.35,1) both`;
      });
      // Apply the cut only after replacement fragments are ready. Any exception restores the H1.
      headline.style.clipPath = cutout(event.bands);
    }
    scheduler = createScheduler({setTimer: setTimeout, clearTimer: clearTimeout, play, halt: restore,
      timings: demo ? {first: [700, 700], interval: [2000, 2000]} : SETTINGS,
      requested: () => demo ? ['tracking', 'tearing', 'ghost', 'compound'][demoIndex++ % 4] : null,
      onState: state => {
        headline.dataset.signal = state.active?.name || 'none';
        headline.dataset.events = String(state.count);
        if (!state.available) {ready = false; headline.dataset.motion = 'unavailable';}
      }
    });
    function reconcile() {
      const blocked = reduced.matches || forced.matches, paused = manualPaused || blocked;
      hero.dataset.environmentPaused = String(paused);
      hero.dataset.environmentMotion = blocked ? 'reduced' : manualPaused ? 'paused' : 'enabled';
      button.setAttribute('aria-pressed', String(!paused)); button.disabled = blocked; button.hidden = false;
      const note = document.querySelector('#environment-note');
      if (note) note.textContent = blocked ? (reduced.matches ? 'Animation is off for your reduced-motion preference. Sound is separate.' : 'Animation is off in forced-colors mode. Sound is separate.') : 'Pauses or resumes rain and analogue headline interference together. Sound is controlled separately.';
      button.title = blocked ? 'Environmental animation is off for your display preferences' : paused ? 'Resume rain and headline interference' : 'Pause rain and headline interference';
      notify(paused); scheduler.setEnabled(ready && visible && !document.hidden && !paused);
      if (!ready || paused || !visible || document.hidden) restore();
      headline.dataset.motion = blocked ? 'reduced' : manualPaused ? 'paused' : !ready ? 'unavailable' : visible && !document.hidden ? 'enabled' : 'suspended';
    }
    button.addEventListener('click', () => {
      manualPaused = !manualPaused; reconcile();
      const status = document.querySelector('#environment-state');
      if (status) status.textContent = manualPaused ? 'Rain and headline interference paused.' : 'Rain and headline interference enabled.';
    });
    const syncSound = () => {if (sound) sound.title = sound.getAttribute('aria-pressed') === 'true' ? 'Mute street sounds' : 'Enable street sounds';};
    syncSound();
    if (sound && typeof MutationObserver !== 'undefined') new MutationObserver(syncSound).observe(sound, {attributes: true, attributeFilter: ['aria-pressed']});
    for (const query of [reduced, forced]) {if (query.addEventListener) query.addEventListener('change', reconcile); else query.addListener(reconcile);}
    document.addEventListener('visibilitychange', reconcile);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {visible = entries[0].isIntersecting; reconcile();}).observe(hero);
    else window.addEventListener('scroll', () => {const b = hero.getBoundingClientRect(); visible = b.bottom > 0 && b.top < innerHeight; reconcile();}, {passive: true});
    reconcile();
    if (local && Object.prototype.hasOwnProperty.call(SETTINGS.patterns, test)) setTimeout(() => scheduler.trigger(test, params.get('hold') === '1'), 500);
  } catch {
    scheduler?.stop(); restore(); headline.dataset.motion = 'unavailable';
    hero.dataset.environmentPaused = 'true'; button.hidden = true; notify(true);
  }
})();
