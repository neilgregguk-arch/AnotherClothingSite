/* Exercises the real renderer with stubbed Canvas/DOM; browser QA checks pixels. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/rain.js'),'utf8');
function boot(options={}) {
  const {reduced=false,width=1440,height=1000,dpr=3,missing=-1,opaque=false,desyncIgnored=false,legacy=false,pathMissing=false,imageError=false,coarse=false,paused=false}=options;
  const scheduled=new Map(),events={},clicks={},canvases=[],contexts=[],windowEvents={}; let next=0,intersection,resize,throwDraw=false,lost=false;
  const box={width,height},gradient={addColorStop(){}};
  function makeCanvas(){
    const id=canvases.length,c={_width:0,_height:0,writes:0,events:{},hidden:false,addEventListener(n,f){this.events[n]=f}};
    for(const key of ['width','height'])Object.defineProperty(c,key,{get:()=>c['_'+key],set:v=>{c['_'+key]=v;c.writes++}});
    const ctx=new Proxy({getContextAttributes:()=>({alpha:!opaque,desynchronized:desyncIgnored}),isContextLost:()=>lost,drawImage(){if(throwDraw)throw Error('lost resource');}}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'?()=>gradient:()=>{},set:(o,k,v)=>(o[k]=v,true)});
    c.getContext=(type,attrs)=>{c.attributes=attrs;return id===missing?null:ctx};canvases.push(c);contexts.push(ctx);return c;
  }
  const canvas=makeCanvas(),layer={dataset:{},querySelector:()=>canvas};
  const hero={dataset:{environmentPaused:String(paused)},getBoundingClientRect:()=>box,querySelector:()=>({})};
  const toggle={hidden:true,textContent:'',addEventListener:(n,f)=>clicks[n]=f};
  const preference={matches:reduced,addEventListener:(n,f)=>preference.change=f,addListener:f=>preference.change=f};if(legacy)delete preference.addEventListener;
  const document={hidden:false,querySelector:s=>s==='.hero'?hero:s==='.hero-rain'?layer:toggle,createElement:makeCanvas,addEventListener:(n,f)=>events[n]=f};
  class Image{naturalWidth=1536;naturalHeight=1024;set src(v){imageError?this.onerror():this.onload()}}
  vm.runInNewContext(source,{document,Image,Path2D:pathMissing?undefined:class{},matchMedia:q=>q.includes('pointer')?{matches:coarse}:preference,devicePixelRatio:dpr,getComputedStyle:()=>({backgroundPositionX:'72%',backgroundPositionY:'52%',filter:'none'}),requestAnimationFrame:f=>{scheduled.set(++next,f);return next},cancelAnimationFrame:id=>scheduled.delete(id),ResizeObserver:class{constructor(f){resize=f}observe(){}disconnect(){}},IntersectionObserver:class{constructor(f){intersection=f}observe(){}disconnect(){}},window:{addEventListener:(n,f)=>windowEvents[n]=f,ResizeObserver:true,IntersectionObserver:true}});
  return {canvas,canvases,contexts,layer,toggle,preference,document,events,clicks,scheduled,box,windowEvents,pause:value=>events['afterhours:environment-motion']({detail:{paused:value}}),intersect:v=>intersection([{isIntersecting:v}]),resize:()=>resize(),throwDraw:()=>throwDraw=true,lose:()=>lost=true,step(time=1000){const entry=scheduled.entries().next().value;if(entry){scheduled.delete(entry[0]);entry[1](time)}}};
}
let checks=0;const check=(actual,expected)=>{assert.equal(actual,expected);checks++};
const normal=boot();check(normal.layer.dataset.motion,'running');check(normal.layer.dataset.droplets,'22');check(normal.scheduled.size,1);
check(normal.canvas.attributes.alpha,true);check(normal.canvas.attributes.desynchronized,false);
normal.intersect(false);check(normal.layer.dataset.motion,'suspended');check(normal.scheduled.size,0);
normal.intersect(true);check(normal.scheduled.size,1);
normal.document.hidden=true;normal.events.visibilitychange();check(normal.scheduled.size,0);
normal.document.hidden=false;normal.events.visibilitychange();check(normal.scheduled.size,1);
normal.preference.matches=true;normal.preference.change();check(normal.layer.dataset.motion,'reduced');check(normal.scheduled.size,0);check(normal.canvas.hidden,false);
normal.preference.matches=false;normal.preference.change();check(normal.scheduled.size,1);
normal.pause(true);check(normal.layer.dataset.motion,'paused');check(normal.scheduled.size,0);
normal.pause(false);check(normal.layer.dataset.motion,'running');check(normal.scheduled.size,1);
const reduced=boot({reduced:true});check(reduced.layer.dataset.motion,'reduced');check(reduced.scheduled.size,0);
check(boot({reduced:true,legacy:true}).layer.dataset.motion,'reduced');
const mobile=boot({width:375,height:812});check(mobile.layer.dataset.droplets,'10');check(mobile.canvas.width,375);check(mobile.canvas.height,812);
const landscape=boot({width:844,height:440});check(landscape.canvas.width,844);
const large=boot({width:1920,height:1080});assert(large.canvas.width*large.canvas.height<=2400000);checks++;
const tablet=boot({width:1024,height:1024});assert(tablet.canvas.width*tablet.canvas.height<=650000);checks++;
const touch=boot({width:1366,height:1024,coarse:true});assert(touch.canvas.width*touch.canvas.height<=650000);checks++;
const writes=mobile.canvas.writes;mobile.resize();mobile.step();mobile.step();check(mobile.canvas.writes,writes);
mobile.box.width=430;mobile.resize();mobile.step();mobile.step();check(mobile.canvas.width,430);check(mobile.layer.dataset.motion,'running');
for(const options of [{missing:0},{missing:1},{missing:3},{opaque:true},{desyncIgnored:true},{pathMissing:true},{imageError:true}]){
 const f=boot(options);check(f.layer.dataset.renderer,'fallback');check(f.scheduled.size,0);check(f.canvas.hidden,true);check(f.canvas.width,1);
}
const errors=boot();errors.throwDraw();errors.step();check(errors.layer.dataset.failure,'render-error');check(errors.scheduled.size,0);check(errors.canvas.hidden,true);check(errors.canvases.every(c=>c.width===1&&c.height===1),true);
errors.resize();check(errors.scheduled.size,0);errors.pause(false);check(errors.scheduled.size,0);
const resizing=boot();resizing.box.height=900;resizing.throwDraw();resizing.resize();resizing.step();resizing.step();check(resizing.layer.dataset.renderer,'fallback');check(resizing.scheduled.size,0);
const lost=boot();lost.canvas.events.contextlost();check(lost.layer.dataset.failure,'context-lost');check(lost.canvas.hidden,true);check(lost.scheduled.size,0);
const lostFlag=boot();lostFlag.lose();lostFlag.step();check(lostFlag.layer.dataset.failure,'context-lost');check(lostFlag.scheduled.size,0);
const initiallyPaused=boot({paused:true});check(initiallyPaused.scheduled.size,0);check(initiallyPaused.layer.dataset.motion,'paused');initiallyPaused.pause(false);check(initiallyPaused.scheduled.size,1);
console.log(`${checks} checks passed: transparency, synchronised context, lifecycle, resize deduplication, mobile budgets and failure recovery.`);
