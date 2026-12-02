const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {SETTINGS,createEvent,cutout,slice,createScheduler}=require('../dist/hero-environment.js');
let checks=0;const check=(a,b)=>{assert.deepEqual(a,b);checks++;};
for(const name of Object.keys(SETTINGS.patterns))for(const value of [0,.499,.999999]){
 const e=createEvent(()=>value,null,name),config=SETTINGS.patterns[name];
 check(e.name,name);check(e.duration>=config.duration[0]&&e.duration<=config.duration[1],true);
 check(e.bands.length>=1&&e.bands.length<=3,true);
 check(e.bands.every(b=>b.top>=0&&b.bottom<=100&&b.bottom>b.top&&b.left>=0&&b.right<=100&&Math.abs(b.dx)<=.23),true);
 const solid=e.bands.filter(b=>!b.ghost);check(solid.reduce((sum,b)=>sum+b.bottom-b.top,0)<=20,true);
 check(e.bands.filter(b=>b.ghost).length<=1,true);
 check(name==='ghost'?cutout(e.bands)==='none':cutout(e.bands).startsWith('polygon(evenodd,'),true);
 check(e.bands.every(b=>slice(b).startsWith('inset(')),true);
 if(solid.length===2){check(solid[0].bottom<solid[1].top,true);check(solid[0].dx*solid[1].dx<0,true);}
}
check(SETTINGS.patterns.compound.weight<SETTINGS.patterns.tracking.weight,true);check(SETTINGS.ghostOpacity<=.25,true);
function clockHarness(){let time=0,next=0;const timers=new Map();return {timers,now:()=>time,setTimer:(fn,delay)=>{check(Number.isFinite(delay)&&delay>=0,true);timers.set(++next,{at:time+delay,fn});return next;},clearTimer:id=>timers.delete(id),advance(to){let guard=0;while(guard++<10000){const e=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!e||e[1].at>to)break;timers.delete(e[0]);time=e[1].at;e[1].fn();}assert.ok(guard<10000);time=to;}};}
for(let seed=1;seed<=4;seed++){
 let state=seed;const c=clockHarness(),events=[];
 const engine=createScheduler({...c,random:()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;},play:e=>events.push({...e,time:c.now()}),halt(){}});
 engine.setEnabled(true);c.advance(180000);
 check(events.length>=12,true);check(new Set(events.map(e=>e.name)).size>=3,true);
 check(events[0].time>=2200&&events[0].time<=3800,true);
 for(let i=1;i<events.length;i++){check(events[i].time-events[i-1].time-events[i-1].duration>=5000-.001,true);check(events[i].name!==events[i-1].name,true);}
 engine.setEnabled(false);check(c.timers.size,0);check(engine.snapshot().active,null);
}
const c=clockHarness(),events=[],engine=createScheduler({...c,random:()=>0,play:e=>events.push(e),halt(){}});
engine.setEnabled(true);engine.setEnabled(true);check(c.timers.size,1);
check(engine.trigger('compound',true),true);check(engine.trigger('tearing'),false);check(c.timers.size,0);
engine.setEnabled(false);engine.setEnabled(true);check(engine.trigger('tracking'),false);c.advance(1799);check(events.length,1);c.advance(1800);check(events.length,2);engine.stop();check(c.timers.size,0);
const source=fs.readFileSync(path.join(__dirname,'../dist/hero-environment.js'),'utf8');
function boot(options={}){
 const clock=clockHarness(),media={},listeners={},clicks={},messages=[];let intersection,sets=0;
 const layers=Array.from({length:3},()=>({dataset:{},style:{setProperty(k,v){if(options.partialFailure&&++sets===3)throw Error('style resource failure');this[k]=v;}}}));
 const headline={dataset:{},style:{}},overlay={hidden:true,querySelectorAll:()=>layers};
 const hero={dataset:{},getBoundingClientRect:()=>({top:0,bottom:1000})};
 const button={hidden:true,attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener:(n,f)=>clicks[n]=f};
 const note={},status={},sound={getAttribute:()=> 'false'};
 const document={hidden:false,querySelector:s=>({'.hero':hero,'#hero-title':headline,'.headline-signal':overlay,'#rain-toggle':button,'#sound':sound,'#environment-note':note,'#environment-state':status})[s],addEventListener:(n,f)=>listeners[n]=f,dispatchEvent:e=>messages.push(e.detail.paused)};
 const window={IntersectionObserver:true,addEventListener(){}};
 vm.runInNewContext(source,{document,window,location:{hostname:options.local?'localhost':'public.example',search:options.search||'?signal-test=demo'},URLSearchParams,innerHeight:1000,
  setTimeout:clock.setTimer,clearTimeout:clock.clearTimer,Date:{now:clock.now},Math:Object.assign(Object.create(Math),{random:()=>0}),
  CSS:{supports:()=>!options.unsupported},getComputedStyle:()=>({position:options.badStyles?'static':'absolute'}),
  matchMedia(query){if(options.initFailure)throw Error('initialization failure');return media[query]={matches:query.includes('reduced-motion')?!!options.reduced:false,addEventListener(n,f){this.change=f;}};},
  IntersectionObserver:class{constructor(fn){intersection=fn;}observe(){}},MutationObserver:class{observe(){}},CustomEvent:class{constructor(type,o){this.detail=o.detail;}}});
 return {clock,layers,headline,hero,overlay,button,note,status,document,listeners,media,messages,click:()=>clicks.click(),intersect:v=>intersection([{isIntersecting:v}])};
}
const live=boot();check(live.button.hidden,false);check(live.button.attributes['aria-pressed'],'true');check(live.note.textContent.includes('analogue headline interference'),true);
live.clock.advance(2199);check(live.headline.dataset.signal,'none'); // public demo query is ignored
live.clock.advance(2200);check(live.headline.dataset.signal,'tracking');check(live.overlay.hidden,false);check(live.layers.filter(l=>l.dataset.used==='true').length,2);check(live.headline.style.clipPath.startsWith('polygon(evenodd,'),true);
live.click();check(live.headline.style.clipPath,'none');check(live.overlay.hidden,true);check(live.clock.timers.size,0);check(live.layers.every(l=>l.style.animation==='none'),true);check(live.messages.at(-1),true);check(live.status.textContent,'Rain and headline interference paused.');
live.click();check(live.clock.timers.size,1);live.intersect(false);check(live.clock.timers.size,0);check(live.headline.dataset.motion,'suspended');check(live.overlay.hidden,true);live.intersect(true);check(live.clock.timers.size,1);
live.document.hidden=true;live.listeners.visibilitychange();check(live.clock.timers.size,0);check(live.headline.style.clipPath,'none');live.document.hidden=false;live.listeners.visibilitychange();check(live.clock.timers.size,1);
const reduced=live.media['(prefers-reduced-motion: reduce)'];reduced.matches=true;reduced.change();check(live.headline.dataset.motion,'reduced');check(live.button.disabled,true);check(live.overlay.hidden,true);check(live.clock.timers.size,0);reduced.matches=false;reduced.change();check(live.clock.timers.size,1);
const forced=live.media['(forced-colors: active)'];forced.matches=true;forced.change();check(live.clock.timers.size,0);check(live.headline.style.clipPath,'none');
for(const options of [{reduced:true},{unsupported:true},{badStyles:true},{initFailure:true}]){const b=boot(options);check(b.overlay.hidden,true);check(b.headline.style.clipPath,'none');check(b.clock.timers.size,0);check(b.headline.dataset.motion,options.reduced?'reduced':'unavailable');}
const partial=boot({partialFailure:true});partial.clock.advance(2200);check(partial.headline.dataset.motion,'unavailable');check(partial.headline.style.clipPath,'none');check(partial.overlay.hidden,true);check(partial.clock.timers.size,0);check(partial.layers.every(l=>l.style.animation==='none'),true);check(partial.messages.at(-1),false);
const demo=boot({local:true});demo.clock.advance(700);check(demo.headline.dataset.signal,'tracking');demo.clock.advance(3850);check(demo.headline.dataset.signal,'tearing');
const held=boot({local:true,search:'?signal-test=ghost&hold=1'});held.clock.advance(500);check(held.headline.dataset.signal,'ghost');check(held.headline.style.clipPath,'none');check(held.layers[0].style.animation,'none');check(held.layers[0].style['--signal-opacity'],'0.23');held.click();check(held.overlay.hidden,true);
const css=fs.readFileSync(path.join(__dirname,'../dist/opening.css'),'utf8');
check(css.includes('overflow:clip;pointer-events:none;user-select:none'),true);check(css.includes('.hero .headline-signal{display:none!important}'),true);check(css.includes('.hero #hero-title{clip-path:none!important}'),true);
check(/electrical-letter|wordFloor|createFault|type-test|lighting-region|regionSVG/.test(source+css),false);
console.log(`${checks} signal checks passed: bounded slices, rare compound patterns, non-overlapping scheduling, controls, preferences, lifecycle, unsupported CSS and failure recovery.`);
