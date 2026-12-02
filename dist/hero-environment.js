/* Local darkening of existing lights. All coordinates are pixels in laundrette.png. */
(() => {
  'use strict';
  const SETTINGS = Object.freeze({
    source: { width:1536, height:1024 },
    sign: {
      first:[5000,8000], interval:[15000,40000], duration:3200,
      offsets:[0,.24,.43,.64,.82,1], levels:[0,.20,.13,.27,.08,0],
      core:[1248,187,250,72],
      regions:[{box:[1210,152,326,150],weight:1,shape:'sign'}, {box:[1255,755,281,269],weight:.28,shape:'reflection'}]
    },
    tube: {
      first:[11000,14000], interval:[20000,45000], duration:2800,
      offsets:[0,.28,.46,.72,1], levels:[0,.15,.10,.23,0],
      core:[998,304,211,20],
      regions:[{box:[982,286,245,63],weight:1,shape:'tube'}, {box:[1010,375,190,150],weight:.22,shape:'reflection'}, {box:[1010,785,210,220],weight:.12,shape:'reflection'}]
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
  const frames=(name,weight)=>SETTINGS[name].offsets.map((offset,i)=>({offset,opacity:SETTINGS[name].levels[i]*weight,easing:'cubic-bezier(.4,0,.2,1)'}));
  // Scheduler is separate from drawing so lifecycle/cancellation can be checked without a GPU.
  function createScheduler({setTimer,clearTimer,play,halt,onState=()=>{},random=Math.random}) {
    let enabled=false;
    const states=Object.fromEntries(names.map(n=>[n,{inFrame:false,active:false,timer:0,finish:0,count:0}]));
    const snapshot=()=>({enabled,...Object.fromEntries(names.map(n=>[n,{...states[n]}]))});
    const announce=()=>onState(snapshot());
    const clear=name=>{const s=states[name];clearTimer(s.timer);clearTimer(s.finish);s.timer=s.finish=0;s.active=false;halt(name);};
    function schedule(name,first){const s=states[name];if(!enabled||!s.inFrame)return;const range=SETTINGS[name][first?'first':'interval'];s.timer=setTimer(()=>{s.timer=0;trigger(name);},range[0]+random()*(range[1]-range[0]));}
    function trigger(name,hold=false){
      const s=states[name];if(!s||!enabled||!s.inFrame)return false;
      clear(name);s.active=true;s.count++;announce();
      try{play(name,hold);}catch{clear(name);s.inFrame=false;announce();return false;}
      if(!hold)s.finish=setTimer(()=>{s.finish=0;s.active=false;halt(name);announce();schedule(name,false);},SETTINGS[name].duration);
      return true;
    }
    return {
      setEnabled(value){if(value===enabled)return;enabled=value;for(const name of names){if(enabled&&states[name].inFrame)schedule(name,true);else clear(name);}announce();},
      setInFrame(name,value){const s=states[name];if(s.inFrame===value)return;s.inFrame=value;if(!value)clear(name);else if(enabled)schedule(name,true);announce();},
      trigger,snapshot,
      stop(){enabled=false;for(const n of names)clear(n);announce();}
    };
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={SETTINGS,geometry,frames,createScheduler};return;}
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
    function play(name,hold){
      const start=document.timeline?.currentTime,gain=hold?1:.86+Math.random()*.14;
      nodes[name].forEach((node,i)=>{
        const weight=SETTINGS[name].regions[i].weight*gain;
        if(hold){node.style.opacity=String(Math.max(...SETTINGS[name].levels)*weight);return;}
        const a=node.animate(frames(name,weight),{duration:SETTINGS[name].duration,fill:'none'});
        animations[name].push(a);
        if(start!==null&&start!==undefined)a.startTime=start;
      });
    }
    scheduler=createScheduler({setTimer:setTimeout,clearTimer:clearTimeout,play,halt,onState:state=>{
      layer.dataset.active=names.filter(n=>state[n].active).join(',')||'none';
      for(const n of names){layer.dataset[n+'Events']=String(state[n].count);layer.dataset[n+'Visible']=String(state[n].inFrame);}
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
      const defs=`<defs><radialGradient id="${id}-halo"><stop stop-color="#06100b" stop-opacity="${region.shape==='reflection'?1:.38}"/><stop offset=".55" stop-color="#06100b" stop-opacity="${region.shape==='reflection'?.55:.22}"/><stop offset="1" stop-color="#06100b" stop-opacity="0"/></radialGradient><linearGradient id="${id}-edge"><stop stop-color="white" stop-opacity="0"/><stop offset=".045" stop-color="white"/><stop offset=".955" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><linearGradient id="${id}-core" x2="0" y2="1"><stop stop-color="#06100b" stop-opacity="0"/><stop offset=".12" stop-color="#06100b"/><stop offset=".88" stop-color="#06100b"/><stop offset="1" stop-color="#06100b" stop-opacity="0"/></linearGradient><mask id="${id}-mask"><rect x="${core[0]}" y="${core[1]}" width="${core[2]}" height="${core[3]}" fill="url(#${id}-edge)"/></mask></defs>`;
      svg.innerHTML=defs+`<ellipse cx="${w/2}" cy="${h/2}" rx="${w/2}" ry="${h/2}" fill="url(#${id}-halo)"/>`+(region.shape==='reflection'?'':`<rect x="${core[0]}" y="${core[1]}" width="${core[2]}" height="${core[3]}" fill="url(#${id}-core)" mask="url(#${id}-mask)"/>`);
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
