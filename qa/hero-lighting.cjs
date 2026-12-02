const assert = require('node:assert/strict');
const { SETTINGS, geometry, frames, eventProfile, createScheduler } = require('../dist/hero-environment.js');
let checks = 0;
const check = (actual, expected) => { assert.equal(actual, expected); checks++; };
for (const [w,h,x,y] of [[320,760,.89,.5],[375,812,.89,.5],[430,932,.89,.5],[768,1024,.78,.5],[1024,768,.78,.5],[1440,1000,.72,.52],[1920,1080,.72,.52],[844,390,.78,.5]]) {
  const g = geometry(w,h,x,y), scale = Math.max(w/1536,h/1024);
  for (const name of ['sign','tube']) {
    check(g[name].inFrame, true);
    check(Math.abs(g[name].core.left - ((w-1536*scale)*x + SETTINGS[name].core[0]*scale)) < .0001, true);
  }
}
check(geometry(1920,600,.72,.52).sign.inFrame, false);
check(geometry(1920,600,.72,.52).tube.inFrame, true);
check(SETTINGS.sign.regions[1].weight,.65);
check(SETTINGS.tube.regions[1].weight,.5);
check(SETTINGS.tube.regions[2].weight,.45);
for (const name of ['sign','tube']) {
  const c = SETTINGS[name], limit = name === 'sign' ? .88 : .75;
  check(c.patterns.length,3);
  for (const pattern of c.patterns) {
    const f = frames(name,1,pattern);
    check(f[0].opacity,0); check(f.at(-1).opacity,0);
    check(f.every(x=>x.opacity>=0 && x.opacity<=limit),true);
    check(Math.max(...f.map(x=>x.opacity))>=limit*.9,true);
    check(f.every((x,i)=>i===0 || x.offset>f[i-1].offset),true);
    // Include the flat near-blackout as one trough. Every down/up transition is slow.
    check(f.slice(1).every((x,i)=>(x.offset-f[i].offset)*c.duration[0]>=450),true);
    const troughs = f.filter((x,i)=>i>0&&i<f.length-1&&x.opacity>f[i-1].opacity&&x.opacity>f[i+1].opacity).map(x=>x.offset*c.duration[0]);
    for(let i=1;i<troughs.length;i++)check(troughs[i]-troughs[i-1]>1200,true);
    for (const region of c.regions.slice(1)) {
      const reflection = frames(name,region.weight,pattern);
      check(reflection.every((x,i)=>x.offset===f[i].offset&&Math.abs(x.opacity-f[i].opacity*region.weight)<1e-9),true);
    }
  }
  for (const value of [0,.499,.999999]) {
    let previous=-1;
    for(let i=0;i<6;i++) {
      const e=eventProfile(name,()=>value,previous);
      check(e.index!==previous,true); check(e.duration>=c.duration[0]&&e.duration<=c.duration[1],true);
      check(e.gain>=.92&&e.gain<=1,true); previous=e.index;
    }
  }
}
function harness(random=()=>0,playFailure=false) {
  let clock=0,next=0;const timers=new Map(),events=[],halts=[];
  const engine=createScheduler({setTimer:(fn,delay)=>{check(Number.isFinite(delay)&&delay>=0,true);timers.set(++next,{at:clock+delay,fn});return next;},clearTimer:id=>timers.delete(id),now:()=>clock,random,
    play:(name,hold,event)=>{if(playFailure)throw Error('renderer failure');events.push({name,hold,event,time:clock});},halt:name=>halts.push(name)});
  const advance=to=>{let guard=0;while(guard++<10000){const entry=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!entry||entry[1].at>to)break;timers.delete(entry[0]);clock=entry[1].at;entry[1].fn();}assert.ok(guard<10000,'no runaway timer');clock=to;};
  return {engine,timers,events,advance,halts};
}
const h=harness();
h.engine.setInFrame('sign',true);h.engine.setInFrame('tube',true);check(h.timers.size,0);
h.engine.setEnabled(true);check(h.timers.size,2);h.engine.setEnabled(true);check(h.timers.size,2);
h.advance(2000);check(h.events.length,1);check(h.events[0].name,'sign');
h.advance(5000);check(h.events.length,1);check(h.engine.snapshot().sign.active,true); // tube waits for sign + recovery gap
h.advance(5400);check(h.engine.snapshot().sign.active,false);
h.advance(6599);check(h.events.length,1);h.advance(6600);check(h.events[1].name,'tube');
h.engine.setEnabled(false);check(h.timers.size,0);check(h.engine.snapshot().tube.active,false);
h.advance(60000);check(h.events.length,2);
h.engine.setEnabled(true);check(h.timers.size,2);h.engine.setInFrame('sign',false);check(h.timers.size,1);
check(h.engine.trigger('sign'),false);h.engine.setInFrame('sign',true);
check(h.engine.trigger('sign',true),true);check(h.engine.trigger('sign',true),false);
h.advance(65000);check(h.engine.snapshot().sign.active,true);check(h.events.length,3); // held event blocks other source
h.engine.setEnabled(false);check(h.timers.size,0);check(h.engine.snapshot().sign.active,false);
check(h.engine.trigger('tube'),false);h.engine.stop();check(h.timers.size,0);
const failed=harness(()=>0,true);failed.engine.setInFrame('sign',true);failed.engine.setEnabled(true);
check(failed.engine.trigger('sign'),false);check(failed.engine.snapshot().sign.active,false);check(failed.engine.snapshot().sign.inFrame,false);check(failed.timers.size,0);
// Long combined schedules across deterministic random sequences: independent clocks,
// never overlapping, with at least 1.2 seconds at baseline between either source.
for(let seed=1;seed<=4;seed++) {
  let state=seed;const sim=harness(()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;});
  for(const n of ['sign','tube'])sim.engine.setInFrame(n,true);
  sim.engine.setEnabled(true);sim.advance(180000);
  check(sim.events.filter(e=>e.name==='sign').length>=5,true);check(sim.events.filter(e=>e.name==='tube').length>=4,true);
  for(let i=1;i<sim.events.length;i++){const a=sim.events[i-1],b=sim.events[i];check(b.time-(a.time+a.event.duration)>=SETTINGS.recoveryGap-.001,true);}
  for(const name of ['sign','tube']){const sequence=sim.events.filter(e=>e.name===name);check(new Set(sequence.map(e=>e.event.index)).size>=2,true);for(let i=1;i<sequence.length;i++)check(sequence[i].event.index!==sequence[i-1].event.index,true);}
  sim.engine.setEnabled(false);check(sim.timers.size,0);
}
console.log(`${checks} lighting checks passed: mapping, calibrated intensity, varied faults, synchronized reflections, combined-event interlock and lifecycle.`);
