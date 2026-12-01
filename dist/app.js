const $=s=>document.querySelector(s);
const items=[{id:'hoodie',name:'The Last Bus Hoodie',price:85,color:'Washed charcoal',category:'layers',description:'An oversized silhouette, a roomy hood, and a small reminder of where you belong. Your companion for the long way home.',detail:'Concept: heavyweight loopback cotton · relaxed fit · chest embroidery',sizes:['XS','S','M','L','XL']},{id:'tee',name:'The 02:17 Tee',price:38,color:'Faded stone',category:'layers',description:'A faded stone tee with a time worth remembering. Easy, roomy, and ready for one more song.',detail:'Concept: washed cotton jersey · boxy fit · screen-printed graphic',sizes:['XS','S','M','L','XL']},{id:'cap',name:'The Night Shift Cap',price:28,color:'Washed charcoal',category:'extras',description:'For bad hair and good nights. A low-profile six-panel cap with our quietly embroidered signature.',detail:'Concept: cotton twill · adjustable strap · embroidered wordmark',sizes:['One size']}];
let bag=[];try{bag=JSON.parse(localStorage.getItem('afterhours-bag')||'[]').filter(x=>items.some(p=>p.id===x.id&&p.sizes.includes(x.size))&&Number.isInteger(x.qty)&&x.qty>0)}catch{};
// The catalogue retains its category data and filter function for future expansion.
const productViews = {
  hoodie: [
    { file:'hoodie-campaign', label:'Back view', alt:'The Last Bus Hoodie worn from behind inside the laundrette, with cream back embroidery', width:1024, height:1536 },
    { file:'hoodie-front', label:'Front view', alt:'Front of the washed charcoal hoodie, showing its hood, kangaroo pocket and copper chest embroidery', width:1024, height:1536 },
    { file:'hoodie-detail', label:'Fabric & embroidery', alt:'Close view of charcoal cotton, tonal drawcord and copper AFTERHOURS embroidery', width:1024, height:768 }
  ],
  tee: [
    { file:'tee-front', label:'Front view', alt:'Faded stone 02:17 Tee on a steel folding counter, showing the AFTERHOURS and Last Bus Home print', width:1024, height:1536 },
    { file:'tee-detail', label:'Print detail', alt:'Close view of the distressed AFTERHOURS, 02:17 and Last Bus Home print on stone cotton', width:1024, height:768 }
  ],
  cap: [
    { file:'cap-campaign', label:'Front view', alt:'Washed charcoal six-panel Night Shift Cap on a laundrette counter, with copper AFTERHOURS embroidery', width:1024, height:768 },
    { file:'cap-detail', label:'Embroidery detail', alt:'Close view of copper AFTERHOURS embroidery, cotton twill and stitching on the charcoal cap', width:1024, height:768 }
  ]
};
const imagePath = (view, width) => `assets/garments/${view.file}-${width}.webp`;
function productPhoto(view, extra='') {
  return `<img src="${imagePath(view,480)}" srcset="${imagePath(view,480)} 480w, ${imagePath(view,1024)} 1024w" sizes="(max-width:700px) 90vw, (max-width:1100px) 55vw, 700px" width="${view.width}" height="${view.height}" alt="${view.alt}" decoding="async" ${extra}>`;
}
function renderProducts(filter='all') {
  $('#products').innerHTML=items.filter(p=>filter==='all'||p.category===filter).map(p=>{
    const views=productViews[p.id];
    return `<article class="collection-piece piece-${p.id}"><button class="piece-open" data-product="${p.id}" aria-haspopup="dialog" aria-controls="product-dialog" aria-label="Explore ${p.name}, £${p.price}"><span class="piece-photo">${productPhoto(views[0],'loading="lazy"')}<img class="piece-alternate" data-alternate="${imagePath(views[1],1024)}" width="${views[1].width}" height="${views[1].height}" alt="" aria-hidden="true" decoding="async"></span><span class="piece-caption"><span class="piece-name">${p.name}</span><span class="piece-price">£${p.price}</span><span class="piece-colour">${p.color}</span><span class="piece-invitation">View piece</span></span></button></article>`;
  }).join('');
  document.querySelectorAll('[data-product]').forEach(button=>{
    button.onclick=()=>openProduct(button.dataset.product, button);
    button.addEventListener('pointerenter',event=>{
      if(event.pointerType==='touch' || !matchMedia('(hover: hover) and (pointer: fine)').matches)return;
      const alt=button.querySelector('[data-alternate]');
      if(alt.getAttribute('src'))return;
      alt.onload=()=>button.classList.add('has-alternate');
      alt.src=alt.dataset.alternate;
    });
  });
}
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});renderProducts(b.dataset.filter)});
let productTrigger;
$('#product-dialog').addEventListener('close',()=>{if(productTrigger?.isConnected)productTrigger.focus({preventScroll:true});});
function openProduct(id, trigger=document.activeElement) {
  const p=items.find(x=>x.id===id);if(!p)return;
  productTrigger=trigger;
  const views=productViews[id];
  $('#product-detail').innerHTML=`<div class="product-layout"><div class="product-gallery"><div class="gallery-stage">${productPhoto(views[0],'class="gallery-photo" loading="eager"')}</div><div class="gallery-views" role="group" aria-label="Photographs of ${p.name}">${views.map((v,i)=>`<button class="gallery-view" data-view="${i}" aria-label="Show ${v.label.toLowerCase()}" aria-pressed="${i===0}"><img src="${imagePath(v,160)}" width="160" height="${Math.round(v.height*160/v.width)}" alt="" decoding="async"><span>${v.label==='Fabric & embroidery'?'Fabric detail':v.label==='Embroidery detail'?'Embroidery':v.label}</span></button>`).join('')}</div><p class="gallery-caption" id="photo-caption" role="status">${views[0].label}</p></div><div class="product-information"><h2 id="product-title">${p.name}</h2><p class="product-price">£${p.price}</p><p class="product-colour">${p.color}</p><p>${p.description}</p><p class="product-material">${p.detail}</p><p id="size-label">${p.sizes.length===1?'Size':'Choose your size'}</p><div class="sizes" role="group" aria-labelledby="size-label">${p.sizes.map(s=>`<button class="size" aria-pressed="false">${s}</button>`).join('')}</div><button class="product-add" id="add">Add to bag</button><p id="size-feedback" aria-live="polite"></p><p class="product-concept">Fictional garment. Generated concept photography.</p></div></div>`;
  let selectedView=0;
  const showView=index=>{
    selectedView=index;const view=views[index],photo=$('#product-dialog .gallery-photo');
    // Update the same image node: keyboard focus stays on the selected view button.
    photo.alt=view.alt;photo.width=view.width;photo.height=view.height;
    photo.srcset=`${imagePath(view,480)} 480w, ${imagePath(view,1024)} 1024w`;
    photo.src=imagePath(view,480);
    $('#photo-caption').textContent=view.label;
    document.querySelectorAll('#product-dialog [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.view)===index)));
  };
  document.querySelectorAll('#product-dialog [data-view]').forEach(b=>b.onclick=()=>showView(Number(b.dataset.view)));
  $('#product-dialog .gallery-views').addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?views.length-1:(selectedView+(event.key==='ArrowRight'?1:-1)+views.length)%views.length;
    showView(next);$(`#product-dialog [data-view="${next}"]`).focus();
  });
  let size=null;
  document.querySelectorAll('#product-dialog .size').forEach(b=>b.onclick=()=>{size=b.textContent;document.querySelectorAll('#product-dialog .size').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#size-feedback').textContent=''});
  if(p.sizes.length===1)$('#product-dialog .size').click();
  $('#add').onclick=()=>{if(!size){$('#size-feedback').textContent='Choose a size to add this piece.';return}const match=bag.find(x=>x.id===id&&x.size===size);if(match)match.qty++;else bag.push({id,size,qty:1});saveBag();$('#product-dialog').close();toast(`${p.name} added to your bag.`)};
  $('#product-dialog').showModal();$('#product-dialog').scrollTop=0;
}
function saveBag(){try{localStorage.setItem('afterhours-bag',JSON.stringify(bag))}catch{}renderBag()}
function renderBag(){$('#bag-count').textContent=bag.reduce((n,x)=>n+x.qty,0);$('#bag-items').innerHTML=bag.length?bag.map((x,i)=>{const p=items.find(p=>p.id===x.id);return `<div class="bag-row"><strong>${p.name}</strong><span>£${p.price*x.qty}</span><small>${p.color} / ${x.size} / Qty ${x.qty}</small><button data-remove="${i}" aria-label="Remove ${p.name}, ${x.size}">Remove</button></div>`}).join(''):'<p class="empty">The night is young. Your bag is empty.</p>';$('#total').textContent='£'+bag.reduce((n,x)=>n+items.find(p=>p.id===x.id).price*x.qty,0);document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{bag.splice(Number(b.dataset.remove),1);saveBag()})}
$('#bag-open').onclick=()=>{$('#bag-dialog').showModal()};$('#continue').onclick=()=>{$('#bag-dialog').close();$('#collection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
const voices=[['The night bus driver','“You see a different city from up here. Everyone’s on their way somewhere. Sometimes the best bit is the journey.”'],['The laundrette regular','“I come for the quiet. Forty minutes, nowhere to be. Just the spin cycle and whatever’s on the radio.”'],['The closing shift','“There’s always that one song after everyone’s gone. We turn it up. Then we clean the floor.”'],['The walk home','“We took the long way. Missed three turns. Saw the sun come up. Would do it all again.”']];let call=0;function voice(){const v=voices[call++%voices.length];$('#caller').textContent=v[0];$('#message').textContent=v[1]}$('#phone-open').onclick=()=>{voice();$('#phone-dialog').showModal()};$('#another-call').onclick=voice;$('#credits-open').onclick=()=>$('#credits-dialog').showModal();let toastTimer;function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000)}
let audioCtx,noise,ambientGain;$('#sound').onclick=async()=>{try{if(!audioCtx){audioCtx=new AudioContext();const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),data=buffer.getChannelData(0);let v=0;for(let i=0;i<data.length;i++){v=(v+Math.random()*.04-.02)*.98;data[i]=v}noise=audioCtx.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;ambientGain=audioCtx.createGain();ambientGain.gain.value=.4;noise.connect(filter).connect(ambientGain).connect(audioCtx.destination);noise.start()}const enabled=$('#sound').getAttribute('aria-pressed')!=='true';await(enabled?audioCtx.resume():audioCtx.suspend());$('#sound').setAttribute('aria-pressed',String(enabled));$('#sound span').textContent=enabled?'On':'Off'}catch{toast('Street sounds are unavailable in this browser.')}};
renderProducts();renderBag();
