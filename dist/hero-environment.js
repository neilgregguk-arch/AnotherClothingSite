/* Electrical headline faults. The campaign photograph and rain renderer are independent. */
(() => {
  'use strict';
  const WORDS = ['Nothing', 'good', 'happens', 'early'];
  const SETTINGS = Object.freeze({
    first: [2200, 3800],
    interval: [10000, 22000], // Quiet time after complete recovery.
    minimumRest: 1500,       // Also applies after cancellation and development triggers.
    wordFloor: .28,         // Larger targets retain more residual lettering.
    patterns: [
      {name: 'single-dip', duration: [2800, 3400], offsets: [0, .32, .6, 1], levels: [1, .18, .3, 1]},
      {name: 'slow-redip', duration: [3600, 4200], offsets: [0, .22, .42, .64, .82, 1], levels: [1, .26, .64, .12, .38, 1]},
      {name: 'low-hold', duration: [3000, 3800], offsets: [0, .3, .48, .72, 1], levels: [1, .16, .16, .42, 1]}
    ]
  });
  const between = (range, random) => range[0] + random() * (range[1] - range[0]);
  const pick = (count, random) => Math.min(count - 1, Math.floor(random() * count));
  function createFault(random = Math.random, previous = null, requested = null) {
    const types = ['letter', 'adjacent', 'word'];
    const choices = types.filter(type => type !== previous?.type);
    const type = types.includes(requested) ? requested : choices[pick(choices.length, random)];
    const words = WORDS.map((_, i) => i).filter(i => i !== previous?.word);
    const word = words[pick(words.length, random)];
    const count = type === 'word' ? WORDS[word].length : type === 'adjacent' ? 2 + pick(2, random) : 1;
    const start = type === 'word' ? 0 : pick(WORDS[word].length - count + 1, random);
    const patterns = SETTINGS.patterns.map((_, i) => i).filter(i => i !== previous?.pattern);
    const pattern = patterns[pick(patterns.length, random)], config = SETTINGS.patterns[pattern];
    return {type, word, start, count, pattern, name: config.name,
      duration: between(config.duration, random), depth: .92 + random() * .08};
  }
  function frames(event) {
    const pattern = SETTINGS.patterns[event.pattern];
    return pattern.offsets.map((offset, i) => ({offset,
      opacity: Math.max(event.type === 'word' ? SETTINGS.wordFloor : 0, 1 - (1 - pattern.levels[i]) * event.depth),
      easing: 'cubic-bezier(.4,0,.2,1)'}));
  }
  // One shared fault circuit: selected letters animate in phase, with no overlapping events.
  function createScheduler({setTimer, clearTimer, play, halt, onState = () => {}, random = Math.random, now = Date.now}) {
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
      timer = setTimer(() => { timer = 0; trigger(); }, between(SETTINGS[first ? 'first' : 'interval'], random));
    }
    function trigger(type = null, hold = false) {
      if (!enabled || !available || active) return false;
      clearTimer(timer); timer = 0;
      if (now() < quietUntil) {
        timer = setTimer(() => { timer = 0; trigger(type, hold); }, quietUntil - now());
        return false;
      }
      const event = createFault(random, previous, type);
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
    module.exports = {WORDS, SETTINGS, createFault, frames, createScheduler}; return;
  }
  const hero = document.querySelector('.hero'), headline = document.querySelector('#hero-title');
  const button = document.querySelector('#rain-toggle'), sound = document.querySelector('#sound');
  if (!hero || !headline || !button) return;
  const letters = [...headline.querySelectorAll('.electrical-letter')];
  const notify = paused => document.dispatchEvent(new CustomEvent('afterhours:environment-motion', {detail: {paused}}));
  let scheduler, animations = [], visible = true, manualPaused = false, ready = false;
  function restore() {
    for (const animation of animations) { try { animation.cancel(); } catch {} }
    animations = [];
    for (const letter of letters) letter.style.opacity = '1';
  }
  try {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const forced = matchMedia('(forced-colors: active)');
    const words = [...headline.querySelectorAll('[data-electrical-word]')].map(word => [...word.querySelectorAll('.electrical-letter')]);
    ready = words.length === WORDS.length && words.every((word, i) => word.map(l => l.textContent).join('') === WORDS[i]) && typeof headline.animate === 'function';
    function play(event, hold) {
      const targets = words[event.word].slice(event.start, event.start + event.count);
      const keyframes = frames(event), start = document.timeline?.currentTime;
      for (const letter of targets) {
        if (hold) { letter.style.opacity = String(Math.min(...keyframes.map(f => f.opacity))); continue; }
        const animation = letter.animate(keyframes, {duration: event.duration, fill: 'none'});
        animations.push(animation);
        if (start !== null && start !== undefined) animation.startTime = start;
      }
    }
    scheduler = createScheduler({setTimer: setTimeout, clearTimer: clearTimeout, play, halt: restore, onState: state => {
      headline.dataset.fault = state.active?.type || 'none';
      headline.dataset.pattern = state.active?.name || 'none';
      headline.dataset.target = state.active ? `${state.active.word}:${state.active.start}:${state.active.count}` : '';
      headline.dataset.events = String(state.count);
      if (!state.available) { ready = false; headline.dataset.motion = 'unavailable'; }
    }});
    function reconcile() {
      const blocked = reduced.matches || forced.matches, paused = manualPaused || blocked;
      hero.dataset.environmentPaused = String(paused);
      hero.dataset.environmentMotion = blocked ? 'reduced' : manualPaused ? 'paused' : 'enabled';
      button.setAttribute('aria-pressed', String(!paused)); button.disabled = blocked; button.hidden = false;
      const note = document.querySelector('#environment-note');
      if (note) note.textContent = blocked ? (reduced.matches ? 'Animation is off for your reduced-motion preference. Sound is separate.' : 'Animation is off in forced-colors mode. Sound is separate.') : 'Pauses or resumes rain and headline animation together. Sound is controlled separately.';
      button.title = blocked ? 'Environmental animation is off for your display preferences' : paused ? 'Resume rain and headline animation' : 'Pause rain and headline animation';
      notify(paused);
      scheduler.setEnabled(ready && visible && !document.hidden && !paused);
      if (!ready || paused || !visible || document.hidden) restore();
      headline.dataset.motion = blocked ? 'reduced' : manualPaused ? 'paused' : !ready ? 'unavailable' : visible && !document.hidden ? 'enabled' : 'suspended';
    }
    button.addEventListener('click', () => {
      manualPaused = !manualPaused; reconcile();
      const status = document.querySelector('#environment-state');
      if (status) status.textContent = manualPaused ? 'Rain and headline animation paused.' : 'Rain and headline animation enabled.';
    });
    const syncSound = () => { if (sound) sound.title = sound.getAttribute('aria-pressed') === 'true' ? 'Mute street sounds' : 'Enable street sounds'; };
    syncSound();
    if (sound && typeof MutationObserver !== 'undefined') new MutationObserver(syncSound).observe(sound, {attributes: true, attributeFilter: ['aria-pressed']});
    for (const query of [reduced, forced]) {
      if (query.addEventListener) query.addEventListener('change', reconcile); else query.addListener(reconcile);
    }
    document.addEventListener('visibilitychange', reconcile);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; reconcile(); }).observe(hero);
    else window.addEventListener('scroll', () => { const b = hero.getBoundingClientRect(); visible = b.bottom > 0 && b.top < innerHeight; reconcile(); }, {passive: true});
    reconcile();
    // Development-only isolated targets; these parameters are ignored on the public hostname.
    if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      const params = new URLSearchParams(location.search), type = params.get('type-test');
      if (['letter', 'adjacent', 'word'].includes(type)) setTimeout(() => scheduler.trigger(type, params.get('hold') === '1'), 500);
    }
  } catch {
    scheduler?.stop(); restore(); headline.dataset.motion = 'unavailable';
    hero.dataset.environmentPaused = 'true'; button.hidden = true; notify(true);
  }
})();
