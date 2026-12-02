/* Preserve the approved storefront and opening while replacing only environmental effects. */
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),base='a153afae1fc1e2e8cbb821eb66d3005657fbfea8';
const old=f=>cp.execFileSync('git',['show',`${base}:${f}`],{cwd:root,maxBuffer:8*1024*1024});
const current=f=>fs.readFileSync(path.join(root,f));const text=b=>b.toString().replaceAll('\r\n','\n');let checks=0;
const check=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};
const assets=fs.readdirSync(path.join(root,'dist/assets'),{recursive:true}).filter(f=>fs.statSync(path.join(root,'dist/assets',f)).isFile()).map(f=>'dist/assets/'+f.replaceAll('\\','/'));
for(const f of ['dist/app.js','dist/collection.css','dist/header.css','dist/style.css','dist/rain.css','dist/rain.js',...assets])check(/\.(png|webp)$/.test(f)?current(f):text(current(f)),/\.(png|webp)$/.test(f)?old(f):text(old(f)),f);
const previous=text(old('dist/index.html')),next=text(current('dist/index.html'));
const heading=s=>s.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
check(heading(next).replace(/<[^>]+>/g,''),heading(previous).replace(/<[^>]+>/g,''),'headline content');
const copies=[...next.matchAll(/<div class="signal-copy"[^>]*>([\s\S]*?)<\/div>/g)];
check(copies.length,3,'three bounded visual layers');
check(copies.every(m=>m[1]===heading(next).replace(/^<h1[^>]*>|<\/h1>$/g,'')),true,'duplicates exactly match headline markup');
check(next.includes('class="headline-signal" aria-hidden="true" hidden'),true,'hidden progressive enhancement');
const normalise=s=>s.replace(/<h1[^>]*>[\s\S]*?<\/h1>/,'<h1>approved headline</h1>');
const withoutCopies=next.replace(/    <div class="headline-signal"[^>]*>(?:<div class="signal-copy"[^>]*>[\s\S]*?<\/div>){3}<\/div>\n/,'');
const expected=previous.replaceAll('Rain and headline animation','Rain and headline interference').replaceAll('rain and headline animation','rain and analogue headline interference');
check(normalise(withoutCopies),normalise(expected),'only headline wrappers, overlay and motion descriptions changed');
let css=text(old('dist/opening.css')).replace('.hero h1 .electrical-word,.hero h1 .electrical-letter{display:inline;color:inherit}\n','').replaceAll('.hero h1','.hero :is(h1,.signal-copy)')
 .replace('@media(prefers-reduced-motion:reduce){.hero .electrical-letter{opacity:1!important}}','@media(prefers-reduced-motion:reduce){.hero #hero-title{clip-path:none!important}.hero .headline-signal{display:none!important}}')
 .replace('.hero .electrical-letter{opacity:1!important}','.hero #hero-title{clip-path:none!important}.hero .headline-signal{display:none!important}');
check(text(current('dist/opening.css')).split('\n/* Local signal')[0],css,'approved geometry, font, scale, mask, palette and framing rules preserved');
check(fs.existsSync(path.join(root,'qa/hero-typography.cjs')),false,'obsolete electrical tests removed');
check(/electrical-letter|wordFloor|createFault|type-test|lighting-test|regionSVG|function geometry|laundrette\.png/.test(text(current('dist/hero-environment.js'))),false,'obsolete electrical implementation removed');
console.log(`${checks} scope checks passed: approved design, headline, photograph, rain, navigation, audio, bag, collection and assets preserved.`);
