/* ---------- star field ---------- */
{
  const n = isMobile() ? 600 : 1300, g = new THREE.BufferGeometry(), p = new Float32Array(n*3);
  for (let i=0;i<n;i++){ p[i*3]=(Math.random()-.5)*40; p[i*3+1]=(Math.random()-.5)*40; p[i*3+2]=-Math.random()*30-3; }
  g.setAttribute('position', new THREE.BufferAttribute(p,3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({color:0x5fa8d3,size:.03,transparent:true,opacity:.5})));
}

/* ---------- map globe: world land dots, Tanzania lit, Zanzibar brightest ---------- */
const GEO = {{LAND}};
const R = 2.2;
const ll = (lat, lon, r=R) => { const ph=(90-lat)*Math.PI/180, th=(lon+180)*Math.PI/180;
  return new THREE.Vector3(-r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph), r*Math.sin(ph)*Math.sin(th)); };
const globe = new THREE.Group(); scene.add(globe);
const earth = new THREE.Group(); globe.add(earth);           // rotates (user drag)
earth.add(new THREE.Mesh(new THREE.SphereGeometry(R*.99,64,48), new THREE.MeshBasicMaterial({color:0x0b2138})));
function dots(arr, r, color, size, opacity){
  const n = arr.length/2, p = new Float32Array(n*3);
  for (let i=0;i<n;i++){ const v = ll(arr[i*2], arr[i*2+1], r); p.set([v.x,v.y,v.z], i*3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p,3));
  return new THREE.Points(g, new THREE.PointsMaterial({color, size, transparent:true, opacity, sizeAttenuation:true}));
}
earth.add(dots(GEO.land, R*1.003, 0x3a6fa3, .036, .75));
earth.add(dots(GEO.tz, R*1.006, 0x7cc4ff, .05, .95));
earth.add(dots(GEO.my, R*1.006, 0x2dd4bf, .05, .95));   // Malaysia: lived and worked
// Zanzibar: glowing pin with a pulse ring
const ZNZ = ll(-6.16, 39.2, R*1.012);
const pin = new THREE.Mesh(new THREE.SphereGeometry(.055,20,20), new THREE.MeshBasicMaterial({color:0xffd166}));
pin.position.copy(ZNZ); earth.add(pin);
const ring = new THREE.Mesh(new THREE.RingGeometry(.07,.095,40), new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,side:THREE.DoubleSide}));
ring.position.copy(ZNZ); ring.lookAt(ZNZ.clone().multiplyScalar(2)); earth.add(ring);
// atmosphere rim
earth.add(new THREE.Mesh(new THREE.SphereGeometry(R*1.08,64,48), new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.BackSide,
  vertexShader:`varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`varying vec3 vN; void main(){ float f=pow(.75-dot(vN,vec3(0,0,1.)),3.); gl_FragColor=vec4(.3,.6,1.,1.)*f*.9; }`})));
// home rotation: Tanzania facing the viewer
const HOME_Y = Math.atan2(ZNZ.x, ZNZ.z) * -1, HOME_X = 0.12;
earth.rotation.set(HOME_X, HOME_Y, 0);

/* ---------- jet towing the three strengths on a rope ---------- */
const orbit = new THREE.Group(); globe.add(orbit);            // does not follow the user's drag
orbit.rotation.set(0.5, 0, -0.38);
const OR = R*1.42;
const jetGeo = new THREE.BufferGeometry();
jetGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
  0,0,.26,  -.2,0,-.12,  0,.02,-.05,   0,0,.26,  .2,0,-.12,  0,.02,-.05,   0,.0,-.05, 0,.11,-.16, 0,0,-.16 ]),3));
jetGeo.computeVertexNormals();
const jet = new THREE.Mesh(jetGeo, new THREE.MeshBasicMaterial({color:0xffffff, side:THREE.DoubleSide}));
jet.visible = false; orbit.add(jet);
const jetEl = document.querySelector('.jet');
const pA = new THREE.Vector3(), pB = new THREE.Vector3();
const onOrbit = (a, dr=0, dy=0) => new THREE.Vector3(Math.cos(a)*(OR+dr), dy, Math.sin(a)*(OR+dr));
const towEls = [...document.querySelectorAll('.tow')];
let jetA = 0;
const flight = { speed: reduce ? 0 : .3 };
const gc = new THREE.Vector3(), ge = new THREE.Vector3();
const disc = {x:0, y:0, r:0, z:0, depth:1};
function measureDisc(){                          // the globe's outline on screen, used to hide what passes behind it
  gc.copy(globe.position).project(camera); ge.copy(globe.position); ge.x += R*globe.scale.x*1.015; ge.project(camera);
  disc.x = (gc.x*.5+.5)*innerWidth; disc.y = (-gc.y*.5+.5)*innerHeight; disc.r = Math.abs((ge.x-gc.x)*.5*innerWidth);
  disc.z = globe.position.z; disc.depth = R*globe.scale.x*1.4; }
const behind = w => w.z < disc.z;
const depthF = w => Math.max(0, Math.min(1, ((w.z - disc.z)/disc.depth + 1)/2));   // 0 far side, 1 near side
function placeOcc(el, x, y, w, ox, oy){            // depth cue plus a cut-out where the globe covers the element
  const f = depthF(w), k = .8 + .26*f;
  el.style.transform = `translate(${x - ox}px,${y - oy}px) scale(${k.toFixed(3)})`;
  el.style.transformOrigin = `${ox}px ${oy}px`;
  el.style.opacity = globe.visible ? (.5 + .5*f).toFixed(3) : 0;
  if (behind(w)){ const m = `radial-gradient(circle ${disc.r.toFixed(1)}px at ${(disc.x - x + ox).toFixed(1)}px ${(disc.y - y + oy).toFixed(1)}px, transparent ${(disc.r-.5).toFixed(1)}px, #000 ${(disc.r+.5).toFixed(1)}px)`;
    el.style.webkitMaskImage = m; el.style.maskImage = m; }
  else if (el.style.maskImage){ el.style.webkitMaskImage = ''; el.style.maskImage = ''; }
}

/* tow rope: a verlet chain pinned to the plane's tail, so it trails, sags and sways like a real banner tow */
const RN = 25, SPAN = 2.5, SEG = OR*SPAN/(RN-1);   // rope ends at the last (AI) node
const TOW_AT = [8, 16, 24];
const node = [], prev = [];
for (let i=0;i<RN;i++){ const p = onOrbit(.05 + i*SPAN/(RN-1)); node.push(p.clone()); prev.push(p.clone()); }
function stepRope(){
  node[0].copy(onOrbit(jetA + .045)); prev[0].copy(node[0]);
  for (let i=1;i<RN;i++){
    const p = node[i], v = p.clone().sub(prev[i]).multiplyScalar(.965);
    prev[i].copy(p); p.add(v);
    const r = Math.hypot(p.x, p.z); const k = 1 + (OR - r)*.09;    // airflow keeps it on the flight path
    p.x *= k; p.z *= k;
    const sag = -.07*Math.sin(Math.PI*i/(RN-1)) - (TOW_AT.includes(i) ? .02 : 0);
    p.y += (sag - p.y)*.06;                                           // gentle, steady sag below the path
  }
  for (let it=0; it<8; it++) for (let i=1;i<RN;i++){
    const a = node[i-1], b = node[i], d = b.clone().sub(a), L = d.length() || 1e-6, diff = (L - SEG)/L;
    if (i === 1) b.addScaledVector(d, -diff); else { a.addScaledVector(d, diff*.5); b.addScaledVector(d, -diff*.5); }
  }
}
const scr = (v)=>{ v3.copy(v); orbit.localToWorld(v3); const w = v3.clone(); v3.project(camera); return {x:(v3.x*.5+.5)*innerWidth, y:(-v3.y*.5+.5)*innerHeight, w}; };
/* n8n-style run: plane (trigger) -> Business -> Data -> AI, replayed in a loop */
const ropeBack = document.querySelector('#ropeSvg .back'), ropeFront = document.querySelector('#ropeSvg .front');
const occC = document.getElementById('occC');
const CYCLE = 6.4, STEP = 1.25, EDGE = .7;      // seconds: whole loop, per node, edge travel
function runState(t){
  const c = reduce ? 4.5 : t % CYCLE, fade = c > 5.6 ? 1 - (c - 5.6)/.8 : 1;
  return [0,1,2].map(k => { const t0 = k*STEP, p = Math.max(0, Math.min(1, (c - t0)/EDGE));
    return {p, run: c >= t0 + EDGE && c < t0 + STEP + .05, ok: c >= t0 + STEP && c < 5.9, fade}; });
}
function flyJet(t, dt){
  const steps = Math.max(1, Math.round(dt/(1/60)));
  for (let s=0; s<steps; s++){ jetA -= flight.speed/60; stepRope(); }
  measureDisc(); occC.setAttribute('cx', disc.x.toFixed(1)); occC.setAttribute('cy', disc.y.toFixed(1)); occC.setAttribute('r', disc.r.toFixed(1));
  const P = scr(onOrbit(jetA)), A = scr(onOrbit(jetA - .05));
  const ang = Math.atan2(A.y - P.y, A.x - P.x)*180/Math.PI + 90, jw = jetEl.offsetWidth/2;
  placeOcc(jetEl, P.x, P.y, P.w, jw, jw); jetEl.style.transform += ` rotate(${ang.toFixed(1)}deg)`;

  const pts = node.map(n => { const s = scr(n); s.b = behind(s.w); return s; });
  const st = runState(t), IDX = [0, ...TOW_AT];
  // each node lines up with the rope like a carriage: its front handle faces the plane, its back handle the next node
  const nodes = towEls.map((el,i) => { const k = TOW_AT[i], p = pts[k], q = pts[Math.max(0, k-3)];
    const a = Math.atan2(q.y - p.y, q.x - p.x), card = el.firstElementChild, hw = card.offsetWidth/2;
    const c = Math.cos(a), s = Math.sin(a);
    return {el, card, p, a, hw, hh: card.offsetHeight/2, inH:{x:p.x + c*hw, y:p.y + s*hw, b:p.b}, outH:{x:p.x - c*hw, y:p.y - s*hw, b:p.b}}; });
  let back = '', front = '';
  const put = (isBack, svg) => { if (isBack) back += svg; else front += svg; };
  const handle = (x, y, b, ok) => put(b, `<circle class="e-h${ok ? ' ok' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2"/>`);
  for (let k=0; k<3; k++){
    const n1 = nodes[k], n0 = k ? nodes[k-1] : null;
    const mid = trimPoly(pts.slice(IDX[k], IDX[k+1]+1), (n0 ? n0.hw : 16)*1.4, n1.hw*1.4), s = st[k];
    const seg = [n0 ? n0.outH : mid[0], ...mid.slice(1, -1), n1.inH];   // ends sit exactly on the node handles
    if (!globe.visible || seg.length < 2) continue;
    eachRun(seg, (run, b) => put(b, `<path class="e-base" d="${smooth(run)}"/>`));
    if (s.p > 0){ const part = partPoly(seg, s.p);
      if (part.length > 1) eachRun(part, (run, b) => put(b, `<path class="e-run" style="opacity:${s.fade.toFixed(2)}" d="${smooth(run)}"/>`)); }
    const done = s.p >= 1 && s.fade > .5;
    const o = seg[0], z = seg[seg.length-1];
    handle(o.x, o.y, o.b, s.p > 0 && s.fade > .5);   // output: plane tail or the previous node's back
    handle(z.x, z.y, z.b, done);                      // input: this node's front
  }
  ropeBack.innerHTML = back; ropeFront.innerHTML = front;
  nodes.forEach((n,i) => { const deg = (n.a*180/Math.PI).toFixed(1);
    placeOcc(n.el, n.p.x, n.p.y, n.p.w, n.el.offsetWidth/2, n.hh);
    n.card.style.transform = `rotate(${deg}deg)`; n.card.firstElementChild.style.transform = `rotate(${-deg}deg)`;
    n.el.classList.toggle('run', st[i].run); n.el.classList.toggle('ok', st[i].ok); });
}
function eachRun(poly, fn){                       // split a polyline where it crosses behind/in front of the globe
  let run = [poly[0]], b = poly[0].b;
  for (let i=1;i<poly.length;i++){ const p = poly[i]; run.push(p);
    if (p.b !== b){ fn(run, b || p.b); run = [p]; b = p.b; } }
  if (run.length > 1) fn(run, b);
}
function partPoly(poly, f){                       // the first fraction f of a polyline, by length
  let total = 0; for (let i=1;i<poly.length;i++) total += Math.hypot(poly[i].x-poly[i-1].x, poly[i].y-poly[i-1].y);
  const out = cutStart(poly.slice().reverse(), total*(1-f)).reverse(); return out; }
function smooth(run){ let d = `M${run[0].x.toFixed(1)},${run[0].y.toFixed(1)}`;
  for (let i=1;i<run.length-1;i++){ const mx = (run[i].x+run[i+1].x)/2, my = (run[i].y+run[i+1].y)/2; d += `Q${run[i].x.toFixed(1)},${run[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`; }
  const l = run[run.length-1]; return d + `L${l.x.toFixed(1)},${l.y.toFixed(1)}`; }
function cutStart(poly, dist){ let acc = 0;
  for (let i=0;i<poly.length-1;i++){ const a = poly[i], b = poly[i+1], L = Math.hypot(b.x-a.x, b.y-a.y);
    if (acc + L >= dist){ const f = (dist-acc)/(L||1); return [{x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f, b:f < .5 ? a.b : b.b}, ...poly.slice(i+1)]; }
    acc += L; }
  return poly.slice(-1); }
function trimPoly(poly, a, b){ const p = cutStart(poly, a); return cutStart(p.slice().reverse(), b).reverse(); }
const znzLabel = document.getElementById('znz');
function placeZnz(){ const w = pin.getWorldPosition(new THREE.Vector3()); const n = w.clone().sub(globe.position);
  const facing = n.z > .3*R*globe.scale.x; v3.copy(w).project(camera);
  znzLabel.style.transform = `translate(${(v3.x*.5+.5)*innerWidth}px,${(-v3.y*.5+.5)*innerHeight}px)`;
  znzLabel.style.opacity = globe.visible && facing ? 1 : 0; }

/* drag to spin the globe (vertical swipes still scroll the page on phones) */
let spin = null, lastSpin = -10;
const heroVisEl = document.getElementById('heroVis');
heroVisEl.addEventListener('pointerdown', e=>{ spin = {x:e.clientX, y:e.clientY, ry:earth.rotation.y, rx:earth.rotation.x}; heroVisEl.setPointerCapture(e.pointerId); heroVisEl.classList.add('spinning'); });
heroVisEl.addEventListener('pointermove', e=>{ if(!spin) return;
  earth.rotation.y = spin.ry + (e.clientX - spin.x)*.009;
  earth.rotation.x = Math.max(-.9, Math.min(.9, spin.rx + (e.clientY - spin.y)*.006)); lastSpin = performance.now()/1000; });
const endSpin = ()=>{ spin = null; heroVisEl.classList.remove('spinning'); };
heroVisEl.addEventListener('pointerup', endSpin); heroVisEl.addEventListener('pointercancel', endSpin);
function idleGlobe(t){
  if (spin) return;
  const idle = t - lastSpin > 2.5;
  if (idle){ const ty = HOME_Y + Math.sin(t*.18)*.35; earth.rotation.y += (ty - earth.rotation.y)*.01; earth.rotation.x += (HOME_X - earth.rotation.x)*.01; }
  const s = 1 + (t*.8 % 1)*1.6; ring.scale.setScalar(s); ring.material.opacity = 1 - (t*.8 % 1);
}
