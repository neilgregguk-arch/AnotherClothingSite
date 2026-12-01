/* Node-only lifecycle checks. Canvas drawing is stubbed; visual QA uses a real browser. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/rain.js'),'utf8');
function boot({reduced=false,width=1440,height=1000,contextMissing=false}={}){
  const scheduled=new Map(),events={},clicks={};let next=0,intersection;
  const gradient={addColorStop(){}};
  const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'?()=>gradient:()=>{},set:(o,k,v)=>(o[k]=v,true)});
  const makeCanvas=()=>({width:0,height:0,getContext:()=>ctx});
  const canvas=makeCanvas();if(contextMissing)canvas.getContext=()=>null;
  const layer={dataset:{},querySelector:()=>canvas};
  const hero={getBoundingClientRect:()=>({width,height}),querySelector:()=>({})};
  const toggle={hidden:true,textContent:'',addEventListener:(n,f)=>clicks[n]=f};
  const preference={matches:reduced,addEventListener:(n,f)=>preference.change=f};
  const document={hidden:false,querySelector:s=>s==='.hero'?hero:s==='.hero-rain'?layer:toggle,createElement:makeCanvas,addEventListener:(n,f)=>events[n]=f};
  class Image{naturalWidth=1536;naturalHeight=1024;set src(v){this.onload()}}
  vm.runInNewContext(source,{document,Image,Path2D:class{},matchMedia:()=>preference,devicePixelRatio:3,getComputedStyle:()=>({backgroundPositionX:'72%',backgroundPositionY:'52%',filter:'none'}),requestAnimationFrame:f=>{scheduled.set(++next,f);return next},cancelAnimationFrame:id=>scheduled.delete(id),ResizeObserver:class{observe(){}},IntersectionObserver:class{constructor(f){intersection=f}observe(){}},window:{addEventListener(){},ResizeObserver:true,IntersectionObserver:true}});
  return{canvas,layer,toggle,preference,document,events,clicks,scheduled,intersect:v=>intersection([{isIntersecting:v}])};
}
let checks=0;const check=(actual,expected)=>{assert.equal(actual,expected);checks++};
const normal=boot();check(normal.layer.dataset.motion,'running');check(normal.layer.dataset.droplets,'22');check(normal.scheduled.size,1);
normal.intersect(false);check(normal.layer.dataset.motion,'suspended');check(normal.scheduled.size,0);
normal.intersect(true);check(normal.scheduled.size,1);
normal.document.hidden=true;normal.events.visibilitychange();check(normal.scheduled.size,0);
normal.document.hidden=false;normal.events.visibilitychange();check(normal.scheduled.size,1);
normal.preference.matches=true;normal.preference.change();check(normal.layer.dataset.motion,'reduced');check(normal.scheduled.size,0);check(normal.toggle.hidden,true);
normal.preference.matches=false;normal.preference.change();check(normal.scheduled.size,1);
normal.clicks.click();check(normal.layer.dataset.motion,'paused');check(normal.scheduled.size,0);
normal.clicks.click();check(normal.layer.dataset.motion,'running');check(normal.scheduled.size,1);
const reduced=boot({reduced:true});check(reduced.layer.dataset.motion,'reduced');check(reduced.scheduled.size,0);
const mobile=boot({width:375,height:812});check(mobile.layer.dataset.droplets,'10');
const large=boot({width:1920,height:1080});assert(large.canvas.width*large.canvas.height<=2403000);checks++;
const fallback=boot({contextMissing:true});check(fallback.layer.dataset.renderer,'fallback');check(fallback.scheduled.size,0);
console.log(`${checks} lifecycle checks passed: reduced motion, visibility, offscreen/pause, counts, pixel cap and fallback.`);
