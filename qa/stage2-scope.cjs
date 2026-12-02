/* Stage 01.4 changes hero effects only. Protect the approved storefront and rain. */
const fs = require('node:fs'), cp = require('node:child_process'), assert = require('node:assert/strict'), path = require('node:path');
const root = path.join(__dirname, '..'), base = 'de6bb5d187402dab2e7dd5fc15972150ee22fa73';
const old = f => cp.execFileSync('git', ['show', `${base}:${f}`], {cwd: root, maxBuffer: 8*1024*1024});
const current = f => fs.readFileSync(path.join(root, f));
const text = b => b.toString().replaceAll('\r\n', '\n');let checks = 0;
const check = (a,b,label) => {assert.deepEqual(a,b,label);checks++;};
const assets = fs.readdirSync(path.join(root, 'dist/assets'), {recursive: true}).filter(f => fs.statSync(path.join(root, 'dist/assets', f)).isFile()).map(f => 'dist/assets/' + f.replaceAll('\\','/'));
for (const f of ['dist/app.js','dist/collection.css','dist/header.css','dist/style.css','dist/rain.css','dist/rain.js',...assets]) {
  check(/\.(png|webp)$/.test(f) ? current(f) : text(current(f)), /\.(png|webp)$/.test(f) ? old(f) : text(old(f)), f);
}
const previous = text(old('dist/index.html')), next = text(current('dist/index.html'));
const heading = s => s.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
check(heading(next).replace(/<[^>]+>/g, ''), heading(previous).replace(/<[^>]+>/g, ''), 'headline text');
check(heading(next).includes('aria-label="Nothing good happens early."'), true, 'single accessible heading name');
const normalise = s => s.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '<h1>approved headline</h1>');
const expected = previous.replace('<div class="hero-shade"><div class="hero-lighting" aria-hidden="true"></div></div>', '<div class="hero-shade"></div>')
  .replaceAll('Rain and lighting animation','Rain and headline animation').replaceAll('Pause rain and lighting','Pause rain and headline animation').replaceAll('rain and electrical lighting together','rain and headline animation together');
check(normalise(next), normalise(expected), 'only hero mask and motion description markup changed');
let css = text(old('dist/opening.css')).replace('.hero .hero-lighting{position:absolute;inset:0;overflow:hidden;pointer-events:none}\n','').replace('.hero .lighting-region{position:absolute;display:block;opacity:0;pointer-events:none}\n','')
  .replace('.hero h1 .opening-last{display:inline;color:var(--paper)}', '.hero h1 .opening-last{display:inline;color:var(--paper)}\n.hero h1 .electrical-word,.hero h1 .electrical-letter{display:inline;color:inherit}')
  .replace('.hero .lighting-region{opacity:0!important}', '.hero .electrical-letter{opacity:1!important}').replace('.hero .hero-lighting{display:none}', '.hero .electrical-letter{opacity:1!important}');
check(text(current('dist/opening.css')), css, 'all approved layout, palette, crop and typography rules preserved');
check(fs.existsSync(path.join(root, 'qa/hero-lighting.cjs')), false, 'obsolete photographic-lighting tests removed');
check(/hero-lighting|lighting-region|regionSVG|ResizeObserver|laundrette\.png|function geometry/.test(text(current('dist/hero-environment.js'))), false, 'photographic lighting system removed');
console.log(`${checks} scope checks passed: approved headline design, photograph, rain, navigation, audio, shopping, collection and assets preserved.`);
