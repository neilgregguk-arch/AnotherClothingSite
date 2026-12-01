/* Stage-specific protection of the approved opening and unrelated application logic. */
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),base='48e119034aa8dd772877edf8a47f21be823cd7e5';
const before=f=>cp.execFileSync('git',['show',`${base}:${f}`],{cwd:root,maxBuffer:8*1024*1024});
const current=f=>fs.readFileSync(path.join(root,f));let checks=0;
const normal=b=>b.toString().replaceAll('\r\n','\n');
for(const f of ['dist/style.css','dist/header.css','dist/opening.css','dist/rain.css','dist/rain.js','dist/assets/laundrette.png','dist/assets/header-wordmark.svg']){if(f.endsWith('.png'))assert.deepEqual(current(f),before(f),f);else assert.equal(normal(current(f)),normal(before(f)),f);checks++;}
const oldApp=normal(before('dist/app.js')),newApp=normal(current('dist/app.js'));
assert.equal(newApp.slice(newApp.indexOf('function saveBag()')),oldApp.slice(oldApp.indexOf('function saveBag()')));checks++;
assert.equal(newApp.split('const items=')[1].split('let bag=')[0],oldApp.split('const items=')[1].split('let bag=')[0]);checks++;
const strip=s=>s.replace('<link rel="stylesheet" href="collection.css">','').replace(/<section class="collection section[^"]*"[\s\S]*?(?=<section class="story")/,'COLLECTION\n').replace('<button class="close" aria-label="Close product">Close</button>','<button class="close" aria-label="Close product">×</button>').replace('Campaign and garment photographs are AI-generated concept imagery.','The campaign image was created with AI. Product illustrations were drawn for this site.');
assert.equal(strip(normal(current('dist/index.html'))),strip(normal(before('dist/index.html'))));checks++;
const files=fs.readdirSync(path.join(root,'dist/assets/garments'));assert.equal(files.length,21);checks++;
for(const f of files)assert(fs.statSync(path.join(root,'dist/assets/garments',f)).size<250000);checks++;
console.log(`${checks} Stage 02 scope/asset checks passed; approved opening, product data and existing bag/audio/payphone logic preserved.`);

