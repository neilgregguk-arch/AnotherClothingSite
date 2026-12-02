const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const path = require('node:path');
const {WORDS, SETTINGS, createFault, frames, createScheduler} = require('../dist/hero-environment.js');
let checks = 0;
const check = (actual, expected) => { assert.equal(actual, expected); checks++; };
for (const type of ['letter', 'adjacent', 'word']) {
  for (const value of [0, .49, .999999]) {
    let previous = null;
    for (let i = 0; i < 6; i++) {
      const e = createFault(() => value, previous, type), f = frames(e);
      check(e.type, type); check(e.word !== previous?.word, true); check(e.pattern !== previous?.pattern, true);
      check(e.start >= 0 && e.start + e.count <= WORDS[e.word].length, true);
      check(e.count < WORDS.join('').length, true);
      check(type === 'letter' ? e.count === 1 : type === 'adjacent' ? e.count >= 2 && e.count <= 3 : e.count === WORDS[e.word].length, true);
      check(f[0].opacity, 1); check(f.at(-1).opacity, 1);
      check(f.every(x => x.opacity >= (type === 'word' ? .28 : .12) && x.opacity <= 1), true);
      check(Math.min(...f.map(x => x.opacity)) <= .3, true);
      check(f.slice(1).every((x, j) => (x.offset - f[j].offset) * e.duration >= 540 - .001), true);
      const troughs = f.filter((x, j) => j > 0 && j < f.length - 1 && x.opacity < f[j-1].opacity && x.opacity < f[j+1].opacity);
      for (let j = 1; j < troughs.length; j++) check((troughs[j].offset - troughs[j-1].offset) * e.duration > 1500, true);
      previous = e;
    }
  }
}
function clockHarness() {
  let time = 0, next = 0; const timers = new Map();
  return {timers, now: () => time, setTimer: (fn, delay) => {check(Number.isFinite(delay) && delay >= 0, true);timers.set(++next, {at: time + delay, fn});return next;}, clearTimer: id => timers.delete(id),
    advance(to) {let guard = 0;while(guard++ < 10000) {const e = [...timers].sort((a,b) => a[1].at - b[1].at)[0];if(!e || e[1].at > to) break;timers.delete(e[0]);time = e[1].at;e[1].fn();}assert.ok(guard < 10000);time = to;}};
}
for(let seed = 1; seed <= 4; seed++) {
  let state = seed;const clock = clockHarness(), events = [];
  const engine = createScheduler({...clock, random: () => {state = (state * 1664525 + 1013904223) >>> 0;return state / 4294967296;}, play: e => events.push({...e, time: clock.now()}), halt() {}});
  engine.setEnabled(true);clock.advance(180000);
  check(events.length >= 6, true);check(new Set(events.map(e => e.type)).size, 3);check(new Set(events.map(e => e.pattern)).size, 3);
  check(events[0].time >= 2200 && events[0].time <= 3800, true);
  for(let i = 1; i < events.length; i++) {
    check(events[i].time - events[i-1].time - events[i-1].duration >= SETTINGS.interval[0] - .001, true);
    check(events[i].type !== events[i-1].type, true);check(events[i].word !== events[i-1].word, true);
  }
  engine.setEnabled(false);check(clock.timers.size, 0);check(engine.snapshot().active, null);
}
// Held development targets cannot overlap, and cancelling also enforces baseline rest.
const c = clockHarness(), events = [], engine = createScheduler({...c, random: () => 0, play: e => events.push(e), halt() {}});
engine.setEnabled(true);check(c.timers.size, 1);engine.setEnabled(true);check(c.timers.size, 1);
check(engine.trigger('word', true), true);check(engine.trigger('letter'), false);check(c.timers.size, 0);
engine.setEnabled(false);check(engine.snapshot().active, null);check(c.timers.size, 0);
engine.setEnabled(true);check(engine.trigger('adjacent'), false);c.advance(1499);check(events.length, 1);c.advance(1500);check(events.length, 2);
engine.stop();check(c.timers.size, 0);check(engine.trigger(), false);

// Execute the actual browser controller with small DOM/animation stubs.
const source = fs.readFileSync(path.join(__dirname, '../dist/hero-environment.js'), 'utf8');
function boot(options = {}) {
  const clock = clockHarness(), media = {}, listeners = {}, clicks = {}, animations = [], messages = [];
  let intersection, scroll, failures = 0;
  const words = WORDS.map(text => [...text].map(textContent => ({textContent, style: {opacity: '1'}, animate(keyframes) {
    if (options.drawFailure && ++failures === 3) throw Error('animation resource failure');
    const a = {keyframes, cancelled: false, cancel() {this.cancelled = true;}};animations.push(a);return a;
  }})));
  const letters = words.flat(), headline = {dataset: {}, animate: options.unavailable ? undefined : () => {}, querySelectorAll: selector => selector === '.electrical-letter' ? letters : words.map(w => ({querySelectorAll: () => w}))};
  const hero = {dataset: {}, getBoundingClientRect: () => ({bottom: options.offscreen ? -10 : 1000, top: 0})};
  const button = {hidden: true, attributes: {}, setAttribute(k,v) {this.attributes[k] = v;}, addEventListener: (n,f) => clicks[n] = f};
  const sound = {getAttribute: () => 'false'}, note = {}, status = {};
  const document = {hidden: false, timeline: {currentTime: 0}, querySelector: selector => ({'.hero': hero, '#hero-title': headline, '#rain-toggle': button, '#sound': sound, '#environment-note': note, '#environment-state': status})[selector], addEventListener: (n,f) => listeners[n] = f, dispatchEvent: e => messages.push(e.detail.paused)};
  const window = {IntersectionObserver: true, addEventListener(n,f) {if(n === 'scroll') scroll = f;}};
  vm.runInNewContext(source, {document, window, location: {hostname: 'public.example', search: '?type-test=word&hold=1'}, innerHeight: 1000,
    setTimeout: clock.setTimer, clearTimeout: clock.clearTimer, Date: {now: clock.now}, Math: Object.assign(Object.create(Math), {random: () => 0}),
    matchMedia(query) {if(options.initFailure) throw Error('initialization failure');return media[query] = {matches: query.includes('reduced-motion') ? !!options.reduced : false, addEventListener(n,f) {this.change = f;}};},
    IntersectionObserver: class {constructor(fn) {intersection = fn;}observe() {}}, MutationObserver: class {observe() {}}, CustomEvent: class {constructor(type,options) {this.type = type;this.detail = options.detail;}}});
  return {clock, words, letters, headline, hero, button, note, status, animations, document, listeners, media, messages,
    click: () => clicks.click(), intersect: value => intersection([{isIntersecting: value}])};
}
const live = boot();check(live.button.hidden, false);check(live.button.attributes['aria-pressed'], 'true');
check(live.note.textContent.includes('rain and headline'), true);check(live.messages.at(-1), false);
live.clock.advance(2200);check(live.headline.dataset.fault, 'letter');check(live.animations.length, 1);
live.click();check(live.headline.dataset.fault, 'none');check(live.clock.timers.size, 0);check(live.animations.every(a => a.cancelled), true);check(live.letters.every(l => l.style.opacity === '1'), true);check(live.messages.at(-1), true);check(live.status.textContent, 'Rain and headline animation paused.');
live.click();check(live.clock.timers.size, 1);live.intersect(false);check(live.clock.timers.size, 0);check(live.headline.dataset.motion, 'suspended');live.intersect(true);check(live.clock.timers.size, 1);
live.document.hidden = true;live.listeners.visibilitychange();check(live.headline.dataset.motion, 'suspended');check(live.clock.timers.size, 0);live.document.hidden = false;live.listeners.visibilitychange();check(live.clock.timers.size, 1);
live.clock.advance(4400);const preference = live.media['(prefers-reduced-motion: reduce)'];preference.matches = true;preference.change();check(live.button.disabled, true);check(live.headline.dataset.motion, 'reduced');check(live.letters.every(l => l.style.opacity === '1'), true);check(live.clock.timers.size, 0);
preference.matches = false;preference.change();check(live.button.disabled, false);check(live.clock.timers.size, 1);
const forced = live.media['(forced-colors: active)'];forced.matches = true;forced.change();check(live.headline.dataset.motion, 'reduced');check(live.clock.timers.size, 0);
const reduced = boot({reduced: true});check(reduced.clock.timers.size, 0);check(reduced.headline.dataset.motion, 'reduced');check(reduced.button.disabled, true);check(reduced.letters.every(l => l.style.opacity === '1'), true);
const unavailable = boot({unavailable: true});check(unavailable.headline.dataset.motion, 'unavailable');check(unavailable.messages.at(-1), false);check(unavailable.button.hidden, false);check(unavailable.clock.timers.size, 0);
const broken = boot({initFailure: true});check(broken.headline.dataset.motion, 'unavailable');check(broken.button.hidden, true);check(broken.messages.at(-1), true);check(broken.letters.every(l => l.style.opacity === '1'), true);
// A fault affecting several letters can fail after the first animation was created.
const partial = boot();partial.clock.advance(2200);partial.click();partial.click();partial.clock.advance(4400);
check(partial.headline.dataset.fault, 'adjacent');check(partial.animations.length >= 3, true);
const resourceFailure = boot({drawFailure: true});resourceFailure.clock.advance(2200);resourceFailure.click();resourceFailure.click();resourceFailure.clock.advance(4400);
check(resourceFailure.headline.dataset.motion, 'unavailable');check(resourceFailure.headline.dataset.fault, 'none');check(resourceFailure.clock.timers.size, 0);check(resourceFailure.animations.every(a => a.cancelled), true);check(resourceFailure.letters.every(l => l.style.opacity === '1'), true);check(resourceFailure.messages.at(-1), false);
const failClock = clockHarness();let cancelled = false;
const failed = createScheduler({...failClock, random: () => 0, play() {throw Error('failed');}, halt() {cancelled = true;}});
failed.setEnabled(true);failClock.advance(2200);check(failed.snapshot().available, false);check(failed.snapshot().active, null);check(failClock.timers.size, 0);check(cancelled, true);
console.log(`${checks} typography checks passed: target bounds, varied faults, residual lettering, safe timing, controller lifecycle, preferences and failure recovery.`);
