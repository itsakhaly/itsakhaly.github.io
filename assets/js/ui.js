/* itsakhaly portfolio: page interactions (source: src/js/ui.js)
   - certificate and poster lightbox
   - 3D thesis book and page-turning reader
   - top navigation and phone menu */
'use strict';

/* ---------- certificate and poster lightbox ---------- */
{
const lb = document.getElementById('lb'), lbImg = lb.querySelector('img');
document.querySelectorAll('.poster').forEach(c=>{ const o=()=>{ lbImg.src=c.dataset.full; lbImg.alt=c.getAttribute('aria-label').replace('View ',''); lb._t=performance.now(); lb.classList.add('open'); };
  c.addEventListener('click',o); c.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); o(); } }); });
document.querySelectorAll('.cert').forEach(b=>{ let lastTap=0, tipT;
  const openCert = () => { b.classList.remove('tip'); lbImg.src = b.dataset.full; lbImg.alt = b.getAttribute('aria-label').replace('View ',''); lb._t = performance.now(); lb.classList.add('open'); };
  b.addEventListener('dblclick', e=>{ e.preventDefault(); e.stopPropagation(); openCert(); });
  b.addEventListener('pointerup', e=>{ if (e.pointerType === 'mouse') return; const n = performance.now();
    if (n - lastTap < 380){ lastTap = 0; e.preventDefault(); openCert(); return; }
    lastTap = n; b.classList.add('tip'); clearTimeout(tipT); tipT = setTimeout(()=>b.classList.remove('tip'), 2600); });
  b.addEventListener('keydown', e=>{ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openCert(); } });
});
const closeLb = ()=>{ if (performance.now() - (lb._t||0) < 450) return; lb.classList.remove('open'); };
lb.addEventListener('click', closeLb); addEventListener('keydown', e=>{ if(e.key === 'Escape') closeLb(); });
}

/* ---------- 3D thesis book and reader ---------- */
(()=>{const tpl=document.getElementById('bookTpl');if(!tpl)return;
const mk=slot=>{slot.appendChild(tpl.content.cloneNode(true));return slot.querySelector('.book')};
function spin(book,host,idle){let ry=26,rx=8,drag=null,t0=performance.now(),last=0;
  const set=()=>book.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
  host.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ry,rx,m:0};host.setPointerCapture&&host.setPointerCapture(e.pointerId)});
  host.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m=Math.max(drag.m,Math.abs(dx)+Math.abs(dy));
    ry=drag.ry+dx*.45;rx=Math.max(-35,Math.min(35,drag.rx-dy*.3));set();last=performance.now()});
  const up=()=>{if(drag){host._moved=drag.m>6;drag=null}};host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
  (function loop(n){if(!drag&&n-last>1800&&idle()){ry+=(18+Math.sin((n-t0)/2600)*16-ry)*.03;rx+=(8-rx)*.03;set()}requestAnimationFrame(loop)})(t0);
  return{reset:()=>{ry=26;rx=8;set()}}}

function reader(lb){
  const fb=lb.querySelector('.fb'),nEl=lb.querySelector('.fbn'),pv=lb.querySelector('.prev'),nx=lb.querySelector('.next');
  const P=i=>`url(assets/thesis/thesis-p${i}.jpg)`, COVER='url(assets/covers/thesis-front.jpg)';
  const names=['Cover','Title page','Author declaration','Acknowledgement','Abstract','Abstrak','Back cover'];
  let mode='',leaves=[],cur=0,pw=0;
  const face=(cls,img)=>`<div class="${cls}"${img?` style="background-image:${img}"`:''}></div>`;
  function build(){
    const spread=innerWidth>=760; if((spread?'s':'m')===mode) return; mode=spread?'s':'m';
    const spec=spread?[['fr cv',COVER,'bk ep',''],['fr',P(1),'bk',P(2)],['fr',P(3),'bk',P(4)],['fr',P(5),'bk ep',''],['fr ep','','bk lth','']]
      :[['fr cv',COVER],['fr',P(1)],['fr',P(2)],['fr',P(3)],['fr',P(4)],['fr',P(5)],['fr lth','']];
    fb.innerHTML=spec.map(s=>`<div class="leaf">${face(s[0],s[1])}${s[2]?face(s[2],s[3]):''}</div>`).join('');
    leaves=[...fb.children]; cur=Math.min(cur,leaves.length); layout();
  }
  function layout(){
    const spread=mode==='s', vw=innerWidth, vh=innerHeight;
    pw=Math.floor(Math.min(spread?vw*.45:vw*.96, (vh-170)/1.294)); const ph=Math.round(pw*1.294);
    fb.style.width=(spread?2*pw:pw)+'px'; fb.style.height=ph+'px';
    leaves.forEach(l=>{l.style.width=pw+'px';l.style.left=(spread?pw:0)+'px'}); paint(true);
  }
  function paint(instant){
    const N=leaves.length, spread=mode==='s';
    leaves.forEach((l,i)=>{const f=i<cur;
      if(instant){l.style.transition='none'; requestAnimationFrame(()=>l.style.transition='')}
      l.style.transform=f?'rotateY(-180deg)':'rotateY(0)';
      if(!spread) l.style.opacity=f?0:1;
      l.style.zIndex=f?i+1:N-i;});
    fb.style.transform=spread?(cur===0?`translateX(${-pw/2}px)`:cur===N?`translateX(${pw/2}px)`:'none'):'none';
    const k=spread?(cur===0?0:cur===N?6:null):Math.min(cur,6);
    nEl.textContent=k===null?['','Title page','Declaration · Acknowledgement','Abstract · Abstrak','End'][cur]:names[k];
    pv.disabled=cur===0; nx.disabled=cur===N;
  }
  function go(d){const N=leaves.length,n=Math.max(0,Math.min(N,cur+d)); if(n===cur)return;
    const l=leaves[d>0?cur:n]; cur=n; paint(false); l.style.zIndex=200;
    clearTimeout(l._t); l._t=setTimeout(()=>paint(false),820);}
  pv.onclick=e=>{e.stopPropagation();go(-1)}; nx.onclick=e=>{e.stopPropagation();go(1)};
  let sx=null; fb.addEventListener('pointerdown',e=>{sx=e.clientX});
  fb.addEventListener('pointerup',e=>{if(sx===null)return; const dx=e.clientX-sx; sx=null;
    if(Math.abs(dx)>40) go(dx<0?1:-1); else { const r=fb.getBoundingClientRect(); go(e.clientX>r.left+r.width/2||cur===0?1:-1); }});
  addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return; if(e.key==='ArrowRight')go(1); if(e.key==='ArrowLeft')go(-1)});
  addEventListener('resize',()=>{if(!lb.classList.contains('on'))return; build(); layout()});
  return {reset(){build();cur=0;},layout(){build();layout()}};
}
document.querySelectorAll('.bookstage').forEach(st=>{
  const b=mk(st.querySelector('.bk-slot'));spin(b,st,()=>true);
  const lb=document.getElementById('bookLb');const ctl=reader(lb);
  const open=()=>{if(st._moved){st._moved=false;return}ctl.reset();lb.classList.add('on');ctl.layout();const w=lb.querySelector('.wave');if(w&&!w.children.length)w.innerHTML=[...w.dataset.wave].map((c,i)=>`<span style="--i:${i}">${c===" "?"&nbsp;":c}</span>`).join("")};
  st.addEventListener('click',open);st.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  const close=()=>lb.classList.remove('on');lb.querySelector('.lbx').onclick=close;
  lb.addEventListener('click',e=>{if(e.target===lb)close()});addEventListener('keydown',e=>{if(e.key==='Escape')close()});
});})();

/* ---------- navigation ---------- */
(()=>{const nav=document.querySelector('nav'),menu=nav.querySelector('.menu'),links=[...nav.querySelectorAll('ul a')];
const navH=()=>Math.round(nav.getBoundingClientRect().bottom+8);
const setNavH=()=>document.documentElement.style.setProperty('--navh',navH()+'px');setNavH();addEventListener('resize',setNavH);
menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
// jump straight to the start of a section; re-aim after the scroll settles in case the page height changed on the way
// (phone address bars hiding, images or fonts loading), so it never stops halfway
const targetY=id=>{const s=document.querySelector(id);if(!s)return null;
  if(id==='#hero')return 0; if(id==='#strengths')return s.offsetTop;
  return Math.max(0,Math.round(s.getBoundingClientRect().top+scrollY-navH()));};
let aim=null;
function goTo(id){const y=targetY(id);if(y===null)return;
  document.querySelector(id).querySelectorAll('.reveal').forEach(r=>r.classList.add('in'));
  const run=aim={id,tries:0};scrollTo({top:y,behavior:'smooth'});
  let last=-1,still=0;
  (function watch(){if(aim!==run)return;
    if(Math.abs(scrollY-last)<1)still++;else still=0; last=scrollY;
    if(still>=6){const y2=targetY(id);
      if(Math.abs(scrollY-y2)>2&&run.tries<4){run.tries++;still=0;scrollTo({top:y2,behavior:run.tries>1?'auto':'smooth'});}
      else{aim=null;return;}}
    requestAnimationFrame(watch);})();}
['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,()=>{aim=null},{passive:true}));
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2||!document.querySelector(id))return;
  e.preventDefault();nav.classList.remove('open');menu.setAttribute('aria-expanded',false);goTo(id);history.replaceState(null,'',id);}));
addEventListener('click',e=>{if(!nav.contains(e.target))nav.classList.remove('open')});
const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
const mark=()=>{const y=innerHeight*.35;let k=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<y)k=i});links.forEach((a,i)=>a.classList.toggle('on',i===k))};
addEventListener('scroll',mark,{passive:true});mark();})();
