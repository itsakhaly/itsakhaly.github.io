/* itsakhaly portfolio: 3D scene (source: src/js/main.js; globe.js and bubble-shader.js are inlined at build) */
import * as THREE from 'three';
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth < 900;
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x071423, 0);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x071423, 0.04);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 0, 9);

{{GLOBE_JS}}

/* ---------- shared helpers ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0,0,1),0), hp = new THREE.Vector3();
function planePoint(cx, cy){ ndc.set(cx/innerWidth*2-1, -(cy/innerHeight)*2+1); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(plane, hp); return hp.clone(); }
const v3 = new THREE.Vector3();
function toScreen(p){ v3.copy(p).project(camera); return [(v3.x*.5+.5)*innerWidth, (-v3.y*.5+.5)*innerHeight]; }
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;

function waveText(el, txt){ el.innerHTML = [...txt].map((c,i)=>`<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); el.setAttribute('aria-label', txt); }
document.querySelectorAll('[data-wave]').forEach(el=>waveText(el, el.dataset.wave));

const tip = document.getElementById('tip');
function showTip(el){ tip.innerHTML = `<b></b><span></span>`; tip.querySelector('b').textContent = el.dataset.n || ''; tip.querySelector('span').textContent = el.dataset.d || '';
  tip.classList.add('show'); const b = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.min(Math.max(10, b.left+b.width/2-w/2), innerWidth-w-10)+'px';
  tip.style.top = (b.top - h - 10 > 70 ? b.top - h - 10 : b.bottom + 10)+'px'; }
function hideTip(){ tip.classList.remove('show'); document.querySelectorAll('.tool.on').forEach(t=>t.classList.remove('on')); }
function bindTip(el){ el.addEventListener('mouseenter',()=>showTip(el)); el.addEventListener('mouseleave',hideTip);
  el.addEventListener('click',e=>{ if(el.tagName==='A' && matchMedia('(hover:hover)').matches) return; if(el.classList.contains('tool')){ e.stopPropagation(); hideTip(); el.classList.add('on'); showTip(el);} }); }
document.querySelectorAll('.tool,.icon').forEach(bindTip);
addEventListener('click', hideTip); addEventListener('scroll', ()=>{ if(!matchMedia('(hover:hover)').matches) hideTip(); }, {passive:true});


/* ---------- core strength bubbles ---------- */
{{SHADER_JS}}
const defs = [
  {key:'biz', name:'Business', hex:0x3b82f6, css:'#3b82f6', ang:150, title:'Business', k:'Development &amp; Strategy',
   line:'Finding the right customers, partners and markets, and setting the direction to win them.',
   skills:[['Business development','Opening new customers, partners and markets, and turning interest into deals.'],['Market research','Visitor numbers, routes, prices and demand, read to find real opportunities.'],['Competitor analysis','What competitors offer and charge, to find the gap a business can own.'],['Partner relations','Lasting relationships with hotels, tour operators, agencies and airlines.']]},
  {key:'data', name:'Data', hex:0x10b981, css:'#10b981', ang:30, title:'Data', k:'Analytics &amp; Intelligence',
   line:'Clean data and clear numbers that show what is really happening.',
   skills:[['Data cleaning &amp; ETL','Messy exports turned into clean, reliable data.'],['Dashboards','Power BI and web dashboards that show the picture at a glance.'],['Statistics','Surveys and regression analysis, as in my final-year research.'],['Scripting','Apps Script that takes the repetitive work away.']]},
  {key:'ai', name:'AI', hex:0xa855f7, css:'#a855f7', ang:270, title:'AI', k:'Automation &amp; Innovation',
   line:'AI and automation that do the heavy lifting, from enquiries to content.',
   skills:[['AI agents','Assistants that answer, qualify and route enquiries.'],['AI-assisted development','Tools and sites built fast with Claude Code and Codex.'],['AI video &amp; voice','Promotional content with Google Flow and ElevenLabs.']]},
];
const avLines = {biz:'Airline, airport and travel partnerships, route opportunities and passenger markets.', data:'Flight, route and passenger data turned into clear decisions.', ai:'AI agents and automation for bookings, enquiries and aviation reporting.'};
const combos = {
  'biz+data':{k:'Business + Data', title:'Market Intelligence', line:'Business sense backed by numbers, so opportunities like new routes or visitor markets are spotted early.'},
  'ai+data':{k:'Data + AI', title:'Smart Automation', line:'Pipelines and agents that collect, clean and report data on their own, without manual work.'},
  'ai+biz':{k:'Business + AI', title:'AI-Powered Growth', line:'AI on the customer side: enquiry flows and agents that capture, qualify and follow up every lead.'},
  'all':{k:'Business + Data + AI', title:'Intelligent Business Solutions', line:'All three together: understanding the market, proving it with data, and automating the work with AI, to drive smarter growth.'},
};
const avCombos = {
  'biz+data':{title:'Route &amp; Market Intelligence', line:'Traffic, route and visitor data used to find new routes, markets and partners for airlines, airports and tour operators.'},
  'ai+data':{title:'Automated Flight &amp; Passenger Insights', line:'Pipelines and AI that track flights, arrivals and passenger trends and report them automatically.'},
  'ai+biz':{title:'AI-Powered Bookings &amp; Sales', line:'AI agents that answer travel and charter enquiries, qualify leads and drive bookings for airlines, operators and travel agencies.'},
  'all':{title:'Intelligent Aviation Business Solutions', line:'Market insight, data and AI combined to help aviation and travel businesses grow passengers, routes and revenue.'},
};
const AV = {c:new THREE.Vector2(0,-1.25), t:new THREE.Vector2(0,-1.25), r:2.6};
const group = new THREE.Group(); scene.add(group);
const overlay = document.getElementById('overlay'), pop = document.getElementById('pop'), hintEl = document.getElementById('hint'), play = document.getElementById('play');

function textSprite(txt, color, spacing, maxW, hgt){
  const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 120, pad = 40;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({map:tex, transparent:true, depthTest:false, depthWrite:false});
  const spr = new THREE.Sprite(mat); spr.renderOrder = 50;
  const draw = () => {
    x.font = `800 ${fs}px Inter, system-ui, sans-serif`;
    const chars = [...txt.toUpperCase()], ws = chars.map(ch=>x.measureText(ch).width), sp = fs*spacing;
    const tw = ws.reduce((a,b)=>a+b,0) + sp*(chars.length-1);
    c.width = Math.ceil(tw + pad*2); c.height = fs + pad*2;
    x.font = `800 ${fs}px Inter, system-ui, sans-serif`; x.textBaseline = 'middle'; x.fillStyle = color;
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 28;
    let cx = pad; chars.forEach((ch,i)=>{ x.fillText(ch, cx, c.height/2 + fs*.04); cx += ws[i] + sp; });
    tex.needsUpdate = true;
    const ratio = c.width / c.height, w = Math.min(maxW, hgt*ratio); spr.scale.set(w, w/ratio, 1);
  };
  draw(); document.fonts && document.fonts.load(`800 ${fs}px Inter`).then(draw);
  return spr;
}
defs.forEach((d,i)=>{
  d.mesh = new THREE.Mesh(new THREE.SphereGeometry(1,64,48), bubbleMat(d.hex)); d.mesh.renderOrder = i; d.mesh.userData.def = d; group.add(d.mesh);
  d.u = new THREE.Vector2(Math.cos(d.ang*Math.PI/180), Math.sin(d.ang*Math.PI/180));
  d.pos = new THREE.Vector2(); d.target = new THREE.Vector2(); d.glow = 0;
  d.spr = textSprite(d.name, d.css, .1, 1.45, .4); d.mesh.add(d.spr);
});
const SR = 0.8;
const avMesh = new THREE.Mesh(new THREE.SphereGeometry(1,72,54), bubbleMat(0xcfe3ff)); avMesh.renderOrder = -1; group.add(avMesh);
const avSpr = textSprite('Aviation', '#e6eef8', .32, .8, .14); avMesh.add(avSpr);
const HOME = {biz:[-2.55,2.85], data:[0,3.0], ai:[2.55,2.85]};
const homes = () => defs.forEach(d=>d.target.set(...HOME[d.key]));
const mergeAt = (cx, cy) => { defs.forEach(d=>d.target.set(cx + d.u.x*.46, cy + d.u.y*.46)); touched(); };
const mergeAll = () => mergeAt(0, 2.55);
homes(); defs.forEach(d=>d.pos.copy(d.target));
document.getElementById('mergeBtn').onclick = mergeAll;
document.getElementById('resetBtn').onclick = () => { homes(); AV.t.set(0,-1.25); };
document.getElementById('avBtn').onclick = () => mergeAt(AV.t.x, AV.t.y + .15);
let box = {c:new THREE.Vector3(), k:1, r:null};
function measure(){ const r = play.getBoundingClientRect(), cx = r.left+r.width/2, cy = r.top+r.height/2;
  const c = planePoint(cx, cy), W = planePoint(r.left, cy).distanceTo(planePoint(r.right, cy)), H = planePoint(cx, r.top).distanceTo(planePoint(cx, r.bottom));
  box = {c, k: Math.min(W/8.2, H/8.3), r}; }
const toWorld = p => new THREE.Vector3(box.c.x + p.x*box.k, box.c.y + p.y*box.k, 0);
const sticky = document.querySelector('#strengths .sticky');
let drag = null, hover = null, hoverAv = false, everTouched = false;
function touched(){ if(!everTouched){ everTouched = true; waveText(hintEl, 'Try them inside Aviation'); } }
function pick(cx, cy){ ndc.set(cx/innerWidth*2-1, -(cy/innerHeight)*2+1); ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(defs.map(d=>d.mesh)); return h.length ? h[0].object.userData.def : null; }
const local = (cx, cy) => { const w = planePoint(cx, cy); return new THREE.Vector2((w.x-box.c.x)/box.k, (w.y-box.c.y)/box.k); };
sticky.addEventListener('contextmenu', e=>{ if(!e.target.closest('button,a')) e.preventDefault(); });
sticky.addEventListener('pointerdown', e=>{ if(e.target.closest('button,#pop,a')) return; const d = pick(e.clientX, e.clientY);
  if(d){ drag = {d, off: d.pos.clone().sub(local(e.clientX, e.clientY))}; }
  else if(ray.intersectObject(avMesh).length){ drag = {av:true, off: AV.c.clone().sub(local(e.clientX, e.clientY))}; }
  else return;
  sticky.setPointerCapture(e.pointerId); touched(); });
sticky.addEventListener('pointermove', e=>{
  if(drag){ const p = local(e.clientX, e.clientY).add(drag.off);
    if(drag.av){ AV.t.set(clamp(p.x, -1.4, 1.4), clamp(p.y, -1.5, 0)); return; }
    p.x = clamp(p.x, -3.3, 3.3); p.y = clamp(p.y, -3.3, 3.3); drag.d.target.copy(p); return; }
  if(e.pointerType === 'mouse'){ hover = pick(e.clientX, e.clientY); sticky.style.cursor = hover || ray.intersectObject(avMesh).length ? 'grab' : ''; } });
const endDrag = () => { drag = null; };
sticky.addEventListener('pointerup', endDrag); sticky.addEventListener('pointercancel', endDrag);
sticky.addEventListener('touchstart', e=>{ const t = e.touches[0]; if(t && !e.target.closest('button,#pop,a') && (pick(t.clientX, t.clientY) || ray.intersectObject(avMesh).length)) e.preventDefault(); }, {passive:false});
const over = (a,b) => a.pos.distanceTo(b.pos) < SR*1.45;
const inAv = d => d.pos.distanceTo(AV.c) < AV.r - .35;
let current = '', lastPair = '';
function stateKey(){ const [B,D,A] = defs, bd = over(B,D), da = over(D,A), ba = over(B,A);
  if (bd && da && ba) return 'all';
  const pairs = []; if(bd) pairs.push('biz+data'); if(da) pairs.push('ai+data'); if(ba) pairs.push('ai+biz');
  if (pairs.length){ if(!pairs.includes(lastPair)) lastPair = pairs[pairs.length-1]; return lastPair; }
  lastPair = ''; if (drag) return drag.av ? 'aviation' : drag.d.key; return ''; }
function ctx(key){ if (key === 'aviation') return 'gen'; const inv = key === 'all' ? defs : defs.filter(d=>key.includes(d.key)); return inv.length && inv.every(inAv) ? 'av' : 'gen'; }
function fill(full){ const [key, where] = full.split('|'), av = where === 'av', c = combos[key], d = defs.find(x=>x.key===key);
  if (key === 'aviation'){ pop.innerHTML = `<div class="k">My degree</div><h4>Aviation</h4><p>Bachelor of Business Administration in Airline and Airport Management, Lincoln University College. The industry I studied and where I apply my strengths. Drop a strength inside to see how.</p>`; return; }
  const tag = av ? '<span style="color:#dbe7f3">· in aviation</span>' : '<span>· any industry</span>';
  if (c) { const a = av ? avCombos[key] : c; pop.innerHTML = `<div class="k">${c.k} ${tag}</div><h4>${a.title}</h4><p>${a.line}</p>`; }
  else pop.innerHTML = `<div class="k" style="color:${d.css}">${d.k} ${av ? tag : ''}</div><h4>${d.title}</h4><p>${av ? avLines[d.key] : d.line}</p><div class="pills">${d.skills.map(([n,t])=>`<span data-n="${n.replace(/&amp;/g,'&')}" data-d="${t}">${n}</span>`).join('')}</div>`;
  pop.querySelectorAll('.pills span').forEach(bindTip); }

/* ---------- layout + loop ---------- */
const stext = document.querySelector('.stext'), sec = document.getElementById('strengths');
let mouse = {x:0, y:0};
addEventListener('pointermove', e=>{ mouse.x = e.clientX/innerWidth-.5; mouse.y = e.clientY/innerHeight-.5; }, {passive:true});
function resize(){ renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const clock = new THREE.Clock();
function frame(){
  const t = clock.getElapsedTime(), vh = innerHeight, sy = scrollY;
  camera.position.x += (mouse.x*.3 - camera.position.x)*.04;
  camera.position.y += (-mouse.y*.2 - camera.position.y)*.04;
  camera.lookAt(camera.position.x*.5, camera.position.y*.5, 0);
  camera.updateMatrixWorld();

  // globe sits inside the hero visual
  const hr = document.getElementById('heroVis').getBoundingClientRect();
  globe.visible = hr.bottom > 0;
  if (globe.visible){
    const c = planePoint(hr.left+hr.width/2, hr.top+hr.height/2);
    const wpp = planePoint(hr.left, hr.top+hr.height/2).distanceTo(planePoint(hr.right, hr.top+hr.height/2)) / hr.width;
    globe.position.copy(c); globe.scale.setScalar(Math.min(hr.width, hr.height)*0.3*wpp / 2.2);
    idleGlobe(t);
  }
  { const dt = Math.min(t - (frame.last || t), .05); frame.last = t; flyJet(t, dt); placeZnz(); }

  // bubbles
  measure();
  const top = sec.offsetTop, h = sec.offsetHeight - vh;
  const enter = ease(clamp((sy - (top - vh*.85))/(vh*.85)));
  const leave = clamp((sy - (top + h))/(vh*.7));
  const alive = enter > .01 && leave < 1;
  group.visible = alive;
  defs.forEach((d,i)=>{
    d.pos.lerp(d.target, drag && drag.d === d ? .35 : .08);
    const fly = 1 - enter, bob = reduce ? 0 : Math.sin(t*.9 + i*2.1)*.06;
    const p = new THREE.Vector2(d.pos.x + d.u.x*fly*2.5, d.pos.y + d.u.y*fly*2.5 + bob);
    d.mesh.position.copy(toWorld(p)); d.mesh.position.y += leave*3; d.mesh.position.z = (drag && drag.d === d) ? .2 : .05;
    d.mesh.scale.setScalar(box.k * SR * (drag && drag.d === d ? 1.06 : 1));
    const u = d.mesh.material.uniforms; u.uTime.value = t + i*3; u.uAlpha.value = enter*(1-leave); u.uGlow.value += (d.glow - u.uGlow.value)*.1;
    d.spr.material.opacity = enter*(1-leave);
  });
  AV.c.lerp(AV.t, drag && drag.av ? .35 : .08);
  avMesh.position.copy(toWorld(new THREE.Vector2(AV.c.x, AV.c.y - (1-enter)*1.5))); avMesh.position.y += leave*3; avMesh.position.z = -.4;
  avMesh.scale.setScalar(box.k*AV.r); const au = avMesh.material.uniforms; au.uTime.value = t*.6; au.uAlpha.value = enter*(1-leave)*.55;
  const avHot = defs.some(inAv); au.uGlow.value += ((avHot ? .8 : 0) - au.uGlow.value)*.08;
  avSpr.material.opacity = enter*(1-leave)*.9;
  const base = alive && enter > .9 ? stateKey() : '';
  const key = base ? base + '|' + ctx(base) : '';
  defs.forEach(d=>d.glow = base && base !== 'aviation' && (base === 'all' || base.includes(d.key)) ? 1 : 0);
  if (key !== current){ current = key; hideTip(); if (key){ fill(key); pop.classList.remove('show'); void pop.offsetWidth; pop.classList.add('show'); } else pop.classList.remove('show'); }
  if (key){
    const inv = base === 'aviation' ? [{mesh:avMesh}] : base === 'all' ? defs : defs.filter(d=>base.includes(d.key));
    const cx = inv.reduce((s,d)=>s+d.mesh.position.x,0)/inv.length, topY = base === 'aviation' ? avMesh.position.y + box.k*AV.r*.9 : Math.max(...inv.map(d=>d.mesh.position.y)) + box.k*SR*.95;
    const [px] = toScreen(new THREE.Vector3(cx, 0, 0)), [,py] = toScreen(new THREE.Vector3(cx, topY, 0));
    const w = pop.offsetWidth/2 + 8, r = box.r, lo = isMobile() ? w : Math.max(w, r.left + w*.6), hi = isMobile() ? innerWidth - w : Math.min(innerWidth - w, r.right);
    pop.style.left = clamp(px, lo, hi)+'px'; pop.style.top = Math.max(py - 6, pop.offsetHeight + 70)+'px';
  }
  stext.style.opacity = isMobile() && key ? .2 : 1;

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}
