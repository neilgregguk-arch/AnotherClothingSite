/* Local darkening of existing lights. All coordinates are pixels in laundrette.png. */
(() => {
  'use strict';
  const SETTINGS = Object.freeze({
    source: { width:1536, height:1024 },
    recoveryGap:1200, // Baseline illumination between all source events; no overlapping faults.
    sign: {
      first:[2000,4000], interval:[8000,20000], duration:[3400,4000],
      patterns:[
        {name:'partial-recovery',offsets:[0,.22,.42,.64,.82,1],levels:[0,.65,.25,.88,.35,0]},
        {name:'single-dip',offsets:[0,.32,.58,1],levels:[0,.83,.46,0]},
        {name:'near-blackout',offsets:[0,.3,.48,.72,1],levels:[0,.88,.88,.38,0]}
      ],
      core:[1248,187,250,72],
      regions:[{box:[1210,152,326,150],weight:1,shape:'sign'}, {box:[1255,755,281,269],weight:.65,shape:'reflection'}]
    },
    tube: {
      first:[5000,9000], interval:[12000,30000], duration:[3200,3600],
      patterns:[
        {name:'partial-recovery',offsets:[0,.22,.42,.64,.82,1],levels:[0,.52,.18,.75,.25,0]},
        {name:'single-dip',offsets:[0,.34,.6,1],levels:[0,.72,.35,0]},
        {name:'near-blackout',offsets:[0,.3,.48,.72,1],levels:[0,.75,.75,.3,0]}
      ],
      core:[998,304,211,20],
      regions:[{box:[982,286,245,63],weight:1,shape:'tube'}, {box:[1010,375,190,150],weight:.5,shape:'reflection'}, {box:[1010,785,210,220],weight:.45,shape:'reflection'}]
    }
  });
  const names=['sign','tube'];
  function geometry(width,height,px,py) {
    const scale=Math.max(width/SETTINGS.source.width,height/SETTINGS.source.height);
    const x=(width-SETTINGS.source.width*scale)*px,y=(height-SETTINGS.source.height*scale)*py;
    const box=b=>({left:x+b[0]*scale,top:y+b[1]*scale,width:b[2]*scale,height:b[3]*scale});
    return Object.fromEntries(names.map(name=>{
      const core=box(SETTINGS[name].core);
      const iw=Math.max(0,Math.min(width,core.left+core.width)-Math.max(0,core.left));
      const ih=Math.max(0,Math.min(height,core.top+core.height)-Math.max(0,core.top));
      return [name,{core,inFrame:iw>4&&ih>4&&iw*ih>core.width*core.height*.03,regions:SETTINGS[name].regions.map(r=>box(r.box))}];
    }));
  }
  function eventProfile(name,random=Math.random,previous=-1) {
    const config=SETTINGS[name],count=config.patterns.length;
    // Never repeat the immediately preceding pattern for this source.
    const index=previous<0?Math.floor(random()*count):(previous+1+Math.floor(random()*(count-1)))%count;
    return {...config.patterns[index],index,duration:config.duration[0]+random()*(config.duration[1]-config.duration[0]),gain:.92+random()*.08};
  }
  const frames=(name,weight,event=SETTINGS[name].patterns[0])=>event.offsets.map((offset,i)=>({offset,opacity:event.levels[i]*weight,easing:'cubic-bezier(.4,0,.2,1)'}));
  // Independent clocks, with a shared interlock for high-contrast fault events.
  function createScheduler({setTimer,clearTimer,play,halt,onState=()=>{},random=Math.random,now=Date.now}) {
    let enabled=false,quietUntil=0;
    const states=Object.fromEntries(names.map(n=>[n,{inFrame:false,active:false,timer:0,finish:0,count:0,lastPattern:-1,ends:0}]));
    const snapshot=()=>({enabled,...Object.fromEntries(names.map(n=>[n,{...states[n]}]))});
    const announce=()=>onState(snapshot());
    const clear=name=>{const s=states[name];clearTimer(s.timer);clearTimer(s.finish);s.timer=s.finish=0;if(s.active)quietUntil=Math.max(quietUntil,now()+SETTINGS.recoveryGap);s.active=false;s.ends=0;halt(name);};
    function schedule(name,first){const s=states[name];if(!enabled||!s.inFrame)return;const range=SETTINGS[name][first?'first':'interval'];s.timer=setTimer(()=>{s.timer=0;trigger(name);},range[0]+random()*(range[1]-range[0]));}
    function trigger(name,hold=false){
      const s=states[name];if(!s||!enabled||!s.inFrame||s.active)return false;
      clearTimer(s.timer);s.timer=0;
      const other=names.find(n=>n!==name&&states[n].active);
      const wait=other?Number.isFinite(states[other].ends)?Math.max(SETTINGS.recoveryGap,states[other].ends-now()+SETTINGS.recoveryGap):SETTINGS.recoveryGap:quietUntil-now();
      if(other||wait>0){s.timer=setTimer(()=>{s.timer=0;trigger(name,hold);},Math.max(1,wait));return false;}
      clear(name);
      const event=eventProfile(name,random,s.lastPattern);s.lastPattern=event.index;s.active=true;s.count++;s.ends=hold?Infinity:now()+event.duration;announce();
      try{play(name,hold,event);}catch{clear(name);s.inFrame=false;announce();return false;}
      if(!hold)s.finish=setTimer(()=>{s.finish=0;clear(name);announce();schedule(name,false);},event.duration);
      return true;
    }
    return {
      setEnabled(value){if(value===enabled)return;enabled=value;for(const name of names){if(enabled&&states[name].inFrame)schedule(name,true);else clear(name);}announce();},
      setInFrame(name,value){const s=states[name];if(s.inFrame===value)return;s.inFrame=value;if(!value)clear(name);else if(enabled)schedule(name,true);announce();},
      trigger,snapshot,
      stop(){enabled=false;for(const n of names)clear(n);announce();}
    };
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={SETTINGS,geometry,frames,eventProfile,createScheduler};return;}
  const hero=document.querySelector('.hero'),layer=hero?.querySelector('.hero-lighting');
  const button=document.querySelector('#rain-toggle'),sound=document.querySelector('#sound');
  if(!hero||!layer||!button)return;
  const notify=paused=>document.dispatchEvent(new CustomEvent('afterhours:environment-motion',{detail:{paused}}));
  let scheduler,resizeFrame=0,ready=false,visible=true,manualPaused=false;
  try {
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),forced=matchMedia('(forced-colors: active)');
    const nodes={sign:[],tube:[]},animations={sign:[],tube:[]};
    const testParams=['localhost','127.0.0.1','[::1]'].includes(location.hostname)?new URLSearchParams(location.search):null;
    const testName=names.includes(testParams?.get('lighting-test'))?testParams.get('lighting-test'):null;
    function halt(name){for(const a of animations[name])a.cancel();animations[name]=[];for(const n of nodes[name])n.style.opacity='0';}
    function play(name,hold,event){
      const start=document.timeline?.currentTime,gain=hold?1:event.gain;
      nodes[name].forEach((node,i)=>{
        const weight=SETTINGS[name].regions[i].weight*gain;
        if(hold){node.style.opacity=String(Math.max(...SETTINGS[name].patterns.flatMap(p=>p.levels))*weight);return;}
        const a=node.animate(frames(name,weight,event),{duration:event.duration,fill:'none'});
        animations[name].push(a);
        if(start!==null&&start!==undefined)a.startTime=start;
      });
    }
    scheduler=createScheduler({setTimer:setTimeout,clearTimer:clearTimeout,play,halt,onState:state=>{
      layer.dataset.active=names.filter(n=>state[n].active).join(',')||'none';
      for(const n of names){layer.dataset[n+'Events']=String(state[n].count);layer.dataset[n+'Pattern']=String(state[n].lastPattern);layer.dataset[n+'Visible']=String(state[n].inFrame);}
    }});
    function reconcile(){
      const blocked=reduced.matches||forced.matches,paused=manualPaused||blocked;
      hero.dataset.environmentPaused=String(paused);
      hero.dataset.environmentMotion=blocked?'reduced':manualPaused?'paused':'enabled';
      button.setAttribute('aria-pressed',String(!paused));button.disabled=blocked;button.hidden=false;
      const note=document.querySelector('#environment-note');
      if(note)note.textContent=blocked?(reduced.matches?'Animation is off for your reduced-motion preference. Sound is separate.':'Animation is off in forced-colors mode. Sound is separate.'):'Pauses or resumes rain and electrical lighting together. Sound is controlled separately.';
      button.title=blocked?'Environmental animation is off for your display preferences':paused?'Resume rain and lighting':'Pause rain and lighting';
      notify(paused);
      scheduler.setEnabled(ready&&visible&&!document.hidden&&!paused);
      layer.dataset.motion=blocked?'reduced':manualPaused?'paused':!ready?'unavailable':visible&&!document.hidden?'enabled':'suspended';
    }
    button.addEventListener('click',()=>{manualPaused=!manualPaused;reconcile();const status=document.querySelector('#environment-state');if(status)status.textContent=manualPaused?'Rain and lighting animation paused.':'Rain and lighting animation enabled.';});
    const syncSound=()=>{if(sound)sound.title=sound.getAttribute('aria-pressed')==='true'?'Mute street sounds':'Enable street sounds';};
    syncSound();
    if(sound&&typeof MutationObserver!=='undefined')new MutationObserver(syncSound).observe(sound,{attributes:true,attributeFilter:['aria-pressed']});
    const listen=query=>query.addEventListener?query.addEventListener('change',reconcile):query.addListener(reconcile);
    listen(reduced);listen(forced);document.addEventListener('visibilitychange',reconcile);
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;reconcile();}).observe(hero);
    else window.addEventListener('scroll',()=>{const b=hero.getBoundingClientRect();visible=b.bottom>0&&b.top<innerHeight;reconcile();},{passive:true});
    function disableLighting(){ready=false;scheduler.stop();layer.replaceChildren();layer.dataset.motion='unavailable';}
    function layout(){
      resizeFrame=0;if(!ready)return;
      try {
        const b=hero.getBoundingClientRect(),photo=getComputedStyle(hero.querySelector('.hero-photo'));
        if(!b.width||!b.height)return;
        const pos=value=>value==='center'?.5:value==='left'||value==='top'?0:value==='right'||value==='bottom'?1:parseFloat(value)/100;
        const px=pos(photo.backgroundPositionX),py=pos(photo.backgroundPositionY);
        if(!Number.isFinite(px)||!Number.isFinite(py))throw Error('Unknown photographic position');
        const mapped=geometry(b.width,b.height,px,py);
        for(const name of names){
          const show=mapped[name].inFrame&&(!testName||testName===name);
          mapped[name].regions.forEach((box,i)=>{const node=nodes[name][i];node.style.left=box.left+'px';node.style.top=box.top+'px';node.style.width=box.width+'px';node.style.height=box.height+'px';node.style.display=show?'block':'none';});
          scheduler.setInFrame(name,show);
        }
        reconcile();
      }catch{disableLighting();}
    }
    const queueResize=()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(layout);};
    window.addEventListener('resize',queueResize,{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(queueResize).observe(hero);
    function regionSVG(name,index,region){
      const [,,w,h]=region.box,id='ah-light-'+name+'-'+index;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.classList.add('lighting-region');svg.dataset.light=name;svg.dataset.region=String(index);
      svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('preserveAspectRatio','none');
      const core=name==='sign'?[38,35,250,72]:[16,18,211,20];
      // The tube is interrupted by the window mullion. Follow its two luminous
      // segments rather than painting across the frame or neighbouring glass.
      const tubePaint=`<linearGradient id="${id}-tube" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="22" y2="36"><stop stop-color="#14271f" stop-opacity="0"/><stop offset=".2" stop-color="#14271f"/><stop offset=".8" stop-color="#14271f"/><stop offset="1" stop-color="#14271f" stop-opacity="0"/></linearGradient>`;
      const defs=`<defs>${region.shape==='tube'?tubePaint:''}<radialGradient id="${id}-halo"><stop stop-color="#06100b" stop-opacity="${region.shape==='reflection'?1:.38}"/><stop offset=".55" stop-color="#06100b" stop-opacity="${region.shape==='reflection'?.55:.22}"/><stop offset="1" stop-color="#06100b" stop-opacity="0"/></radialGradient><linearGradient id="${id}-edge"><stop stop-color="white" stop-opacity="0"/><stop offset=".045" stop-color="white"/><stop offset=".955" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><linearGradient id="${id}-core" x2="0" y2="1"><stop stop-color="#06100b" stop-opacity="0"/><stop offset=".12" stop-color="#06100b"/><stop offset=".88" stop-color="#06100b"/><stop offset="1" stop-color="#06100b" stop-opacity="0"/></linearGradient><mask id="${id}-mask"><rect x="${core[0]}" y="${core[1]}" width="${core[2]}" height="${core[3]}" fill="url(#${id}-edge)"/></mask></defs>`;
      svg.innerHTML=defs+`<ellipse cx="${w/2}" cy="${h/2}" rx="${w/2}" ry="${h/2}" fill="url(#${id}-halo)"/>`+(region.shape==='tube'?`<path d="M20 23L92 24L92 34L18 33Z M110 24L225 26L225 35L110 34Z" fill="url(#${id}-tube)"/>`:region.shape==='reflection'?'':`<rect x="${core[0]}" y="${core[1]}" width="${core[2]}" height="${core[3]}" fill="url(#${id}-core)" mask="url(#${id}-mask)"/>`);
      layer.append(svg);return svg;
    }
    if(typeof layer.animate==='function'){
      for(const n of names)nodes[n]=SETTINGS[n].regions.map((r,i)=>regionSVG(n,i,r));
      const image=new Image();image.onload=()=>{
        if(image.naturalWidth!==SETTINGS.source.width||image.naturalHeight!==SETTINGS.source.height){disableLighting();return;}
        ready=true;layout();
        // Local-only alignment/test URLs; ignored on the public site. No debug UI.
        if(testName&&!reduced.matches&&!forced.matches)setTimeout(()=>scheduler.trigger(testName,testParams.get('hold')==='1'),500);
      };image.onerror=disableLighting;image.src='assets/laundrette.png';
    }
    reconcile();
  }catch{
    scheduler?.stop();cancelAnimationFrame(resizeFrame);layer.replaceChildren();
    hero.dataset.environmentPaused='true';button.hidden=true;notify(true);
  }
})();
