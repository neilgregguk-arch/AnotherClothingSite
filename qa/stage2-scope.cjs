/* Protect Stage 02.1 and the Stage 01.2 opening; allow lighting calibration only. */
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),base='dc581b7a95f4f94796fbd437547589471bf1bc7c';
const old=f=>cp.execFileSync('git',['show',`${base}:${f}`],{cwd:root,maxBuffer:8*1024*1024});
const current=f=>fs.readFileSync(path.join(root,f));const text=b=>b.toString().replaceAll('\r\n','\n');let checks=0;
const assets=fs.readdirSync(path.join(root,'dist/assets'),{recursive:true}).filter(f=>fs.statSync(path.join(root,'dist/assets',f)).isFile()).map(f=>'dist/assets/'+f.replaceAll('\\','/'));
for(const f of ['dist/app.js','dist/collection.css','dist/header.css','dist/style.css','dist/rain.css',...assets]){if(/\.(png|webp)$/.test(f))assert.deepEqual(current(f),old(f),f);else assert.equal(text(current(f)),text(old(f)),f);checks++;}
const previous=text(old('dist/index.html')),next=text(current('dist/index.html'));
for(const [start,end] of [['<header class="ah-header">','</header>'],['<h1 id="hero-title">','</h1>']]){const extract=s=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start))+end.length);assert.equal(extract(next),extract(previous));checks++;}
const tail=s=>s.slice(s.indexOf('<section class="collection section laundrette"'));assert.equal(tail(next),tail(previous));checks++;
const before=text(old('dist/rain.js')),after=text(current('dist/rain.js'));
for(const [start,end] of [['  const SETTINGS','  const hero'],['  // Normal compositing','  const shapes'],['  const shapes','  function reconcile()']]){const extract=s=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start))).replace("paused = hero.dataset?.environmentPaused === 'true'",'paused = false');assert.equal(extract(after),extract(before));checks++;}
// Stage 01.3 may calibrate lighting only; protect the approved opening and rain in full.
const openingBase='57000a8ff4ae21d86bf273501966d3c898beb620';
for(const f of ['dist/index.html','dist/opening.css','dist/rain.js']){assert.equal(text(current(f)),text(cp.execFileSync('git',['show',`${openingBase}:${f}`],{cwd:root})),f);checks++;}
const lightingBefore=text(cp.execFileSync('git',['show',`${openingBase}:dist/hero-environment.js`],{cwd:root})),lightingAfter=text(current('dist/hero-environment.js'));
for(const [start,end] of [['  function geometry','  function eventProfile'],['    function reconcile()','    function regionSVG']]){const oldEnd=start.includes('geometry')?'  const frames=':end;const slice=(s,stop)=>s.slice(s.indexOf(start),s.indexOf(stop,s.indexOf(start)));assert.equal(slice(lightingAfter,end),slice(lightingBefore,oldEnd));checks++;}
console.log(`${checks} scope checks passed: approved composition, controls, geometry, rain, collection, application/audio and assets remain protected.`);
