const assert=require('node:assert/strict');
const {SETTINGS,geometry,frames,createScheduler}=require('../dist/hero-environment.js');
let checks=0;const check=(actual,expected)=>{assert.equal(actual,expected);checks++};
for(const [w,h,x,y] of [[320,760,.89,.5],[375,812,.89,.5],[430,932,.89,.5],[768,1024,.78,.5],[1024,768,.78,.5],[1440,1000,.72,.52],[1920,1080,.72,.52],[844,390,.78,.5]]){
 const g=geometry(w,h,x,y);check(g.sign.inFrame,true);check(g.tube.inFrame,true);
 const scale=Math.max(w/1536,h/1024);for(const name of ['sign','tube']){check(Math.abs(g[name].core.left-((w-1536*scale)*x+SETTINGS[name].core[0]*scale))<.0001,true);}
}
check(geometry(1920,600,.72,.52).sign.inFrame,false);check(geometry(1920,600,.72,.52).tube.inFrame,true);
for(const name of ['sign','tube']){
 const f=frames(name,1);check(f[0].opacity,0);check(f.at(-1).opacity,0);check(f.every(x=>x.opacity>=0&&x.opacity<=.27),true);
 const troughs=f.filter((x,i)=>i>0&&i<f.length-1&&x.opacity>f[i-1].opacity&&x.opacity>f[i+1].opacity).map(x=>x.offset*SETTINGS[name].duration);
 for(let i=1;i<troughs.length;i++)check(troughs[i]-troughs[i-1]>1000,true);
 const reflect=frames(name,SETTINGS[name].regions.at(-1).weight);check(reflect.every((x,i)=>x.offset===f[i].offset&&x.opacity<=f[i].opacity),true);
}
let clock=0,next=0,events=[],halted=[],timers=new Map();
const engine=createScheduler({setTimer:(fn,delay)=>{timers.set(++next,{at:clock+delay,fn});return next},clearTimer:id=>timers.delete(id),play:(name,hold)=>events.push({name,hold,time:clock}),halt:name=>halted.push(name),random:()=>0});
function advance(to){for(let guard=0;guard<100;guard++){const entry=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!entry||entry[1].at>to)break;timers.delete(entry[0]);clock=entry[1].at;entry[1].fn();}clock=to;}
engine.setInFrame('sign',true);engine.setInFrame('tube',true);check(timers.size,0);engine.setEnabled(true);check(timers.size,2);
advance(5000);check(events.length,1);check(events[0].name,'sign');check(engine.snapshot().sign.active,true);check(engine.snapshot().tube.active,false);
advance(8200);check(engine.snapshot().sign.active,false);check(engine.snapshot().sign.count,1);
advance(11000);check(events.length,2);check(events[1].name,'tube');check(engine.snapshot().tube.active,true);
engine.setEnabled(false);check(timers.size,0);check(engine.snapshot().tube.active,false);advance(60000);check(events.length,2);
engine.setEnabled(true);check(timers.size,2);engine.setEnabled(true);check(timers.size,2);
engine.setInFrame('sign',false);check(timers.size,1);check(engine.trigger('sign'),false);
engine.setInFrame('sign',true);check(timers.size,2);check(engine.trigger('sign',true),true);check(engine.snapshot().sign.active,true);
engine.setEnabled(false);check(engine.snapshot().sign.active,false);check(timers.size,0);
check(engine.trigger('tube'),false);engine.stop();check(timers.size,0);
// A drawing failure cannot keep an active event or schedule another one.
const failed=createScheduler({setTimer:()=>1,clearTimer:()=>{},play:()=>{throw Error('unsupported renderer')},halt:()=>{}});failed.setInFrame('sign',true);failed.setEnabled(true);check(failed.trigger('sign'),false);check(failed.snapshot().sign.active,false);check(failed.snapshot().sign.inFrame,false);
console.log(`${checks} lighting checks passed: coordinate mapping, clipped-source suppression, bounded slow keyframes, reflected timing and scheduler lifecycle.`);
