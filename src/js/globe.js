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

/* ---------- lighting: gives the globe a lit side and a shaded side, and lights the aircraft ---------- */
scene.add(new THREE.AmbientLight(0xbfd4ff, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(-5, 6, 8); scene.add(sun);
const rim = new THREE.DirectionalLight(0x6fa8ff, 1.2); rim.position.set(6, -2, -4); scene.add(rim);
earth.children[0].material = new THREE.MeshStandardMaterial({color:0x0f2c4b, roughness:.85, metalness:.05});

/* ---------- flight: a 3D airliner on the Zanzibar - Kuala Lumpur great circle, towing an n8n workflow ---------- */
const ALT = R*1.13;                                              // cruising height above the map
const KS = isMobile() ? 1.45 : 1;                                // larger on phones, where the globe is small

const U = ZNZ.clone().normalize(), KUL = ll(2.75, 101.7).normalize();
const N = new THREE.Vector3().crossVectors(U, KUL).normalize(), V = new THREE.Vector3().crossVectors(N, U);
const onRoute = (a, h=ALT) => U.clone().multiplyScalar(Math.cos(a)).addScaledVector(V, Math.sin(a)).multiplyScalar(h);
const tangentAt = a => U.clone().multiplyScalar(-Math.sin(a)).addScaledVector(V, Math.cos(a));
const train = new THREE.Group(); earth.add(train);              // everything rides the route together

// aircraft model: nose along +Z, wings along X, up +Y
function makeAirliner(){
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({color:0xf4f7fb, roughness:.38, metalness:.25});
  const navy = new THREE.MeshStandardMaterial({color:0x1d4f91, roughness:.45, metalness:.2});
  const grey = new THREE.MeshStandardMaterial({color:0x9aa6b8, roughness:.5, metalness:.5});
  const glass = new THREE.MeshStandardMaterial({color:0x0b1a2e, roughness:.2, metalness:.6});
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,.30,20), white); body.rotation.x = Math.PI/2; g.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.036,20,14), white); nose.scale.z = 1.9; nose.position.z = .15; g.add(nose);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(.03,16,10,0,Math.PI*2,0,Math.PI/2.6), glass); cockpit.position.set(0,.012,.19); cockpit.rotation.x = .35; g.add(cockpit);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.036,.12,20), white); tail.rotation.x = -Math.PI/2; tail.position.z = -.21; tail.scale.y = 1; g.add(tail);
  const swept = (span, root, tipC, sweep, t) => { const s = new THREE.Shape();
    s.moveTo(0, root/2); s.lineTo(span, root/2 - sweep); s.lineTo(span, root/2 - sweep - tipC); s.lineTo(0, -root/2); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {depth:t, bevelEnabled:false}); geo.translate(0,0,-t/2); return geo; };
  [1,-1].forEach(side => {
    const w = new THREE.Mesh(swept(.21,.10,.035,.075,.008), white); w.rotation.x = Math.PI/2; w.scale.x = side; w.position.set(0,-.012,.01); w.rotation.z = side*.06; g.add(w);
    const st = new THREE.Mesh(swept(.075,.05,.022,.035,.006), white); st.rotation.x = Math.PI/2; st.scale.x = side; st.position.set(0,.004,-.22); g.add(st);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(.017,.015,.06,16), grey); eng.rotation.x = Math.PI/2; eng.position.set(side*.075,-.034,.035); g.add(eng);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(.006,.02,.03), grey); pylon.position.set(side*.075,-.02,.03); g.add(pylon);
    const tipLight = new THREE.Mesh(new THREE.SphereGeometry(.009,10,8), new THREE.MeshBasicMaterial({color: side > 0 ? 0x22ff88 : 0xff3b3b}));
    tipLight.position.set(side*.21,-.01,-.06); tipLight.userData.blink = side > 0 ? 0 : .5; g.add(tipLight);
  });
  const fin = new THREE.Mesh(swept(.09,.07,.03,.05,.006), navy); fin.rotation.set(0, Math.PI/2, Math.PI/2); fin.position.set(0,.03,-.2); g.add(fin);
  const strobe = new THREE.Mesh(new THREE.SphereGeometry(.008,10,8), new THREE.MeshBasicMaterial({color:0xffffff})); strobe.position.set(0,.125,-.27); strobe.userData.strobe = true; g.add(strobe);
  return g;
}
const aircraft = makeAirliner(); train.add(aircraft);
{ const up = U.clone(), fwd = V.clone(), right = new THREE.Vector3().crossVectors(up, fwd);
  aircraft.userData.base = new THREE.Matrix4().makeBasis(right, up, fwd).setPosition(onRoute(0)).multiply(new THREE.Matrix4().makeScale(KS, KS, KS)); }
// soft shadow on the map under the aircraft
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(0,0,0,.55)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c); })();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.42*KS,.3*KS), new THREE.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false}));
shadow.position.copy(U.clone().multiplyScalar(R*1.006)); shadow.lookAt(U.clone().multiplyScalar(R*2)); train.add(shadow);

// n8n nodes: a card that turns to face you along the route, an upright icon and a name
const NODE_W = .5*KS, NODE_H = .36*KS, NODE_A = NODE_W/ALT;            // card size and its length along the route (radians)
const NODES = [
  {name:'Business', color:'#3b82f6', icon:['M4 20V14M9 20V10M14 20v-5M19 20V8M3 9l5-4 5 3 7-5M16 3h4v4'], at:-.40*KS},
  {name:'Data', color:'#10b981', icon:['M5 5.5a7 2.5 0 1 0 14 0a7 2.5 0 1 0 -14 0','M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5'], at:-.80*KS},
  {name:'AI', color:'#a855f7', icon:['M12 5a3 3 0 0 0-5.6-1.5A3 3 0 0 0 4 7.5a3 3 0 0 0-.5 5.5A3 3 0 0 0 6 18a3 3 0 0 0 6 .5V5z','M12 9h3M12 13h5M12 17h3'], dots:[[16.5,9],[18.5,13],[16.5,17]], at:-1.20*KS, last:true},
];
const TAIL_AT = -.105*KS;                                           // tow point at the aircraft's tail
function canvasTex(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return {c, x:c.getContext('2d'), t}; }
function drawCard(n, state, spin){
  const {c, x, t} = n.card, W = c.width, H = c.height, r = 34, b = 7;
  x.clearRect(0,0,W,H);
  const path = new Path2D(), L = b, T = b, Rr = W-b, B = H-b, rl = n.last ? (B-T)/2 : r;   // the last node has a rounded tail (left = back)
  path.moveTo(L+rl, T); path.lineTo(Rr-r, T); path.quadraticCurveTo(Rr, T, Rr, T+r); path.lineTo(Rr, B-r); path.quadraticCurveTo(Rr, B, Rr-r, B);
  path.lineTo(L+rl, B); n.last ? path.arc(L+rl, (T+B)/2, rl, Math.PI/2, Math.PI*1.5) : (path.quadraticCurveTo(L, B, L, B-r), path.lineTo(L, T+r), path.quadraticCurveTo(L, T, L+r, T));
  path.closePath();
  x.fillStyle = '#2e3141'; x.fill(path);
  x.lineWidth = b; x.strokeStyle = state === 'ok' ? '#3ec476' : '#5e6278'; x.stroke(path);
  if (state === 'run'){ x.save(); x.lineWidth = b+2; x.strokeStyle = '#ff6d5a'; x.setLineDash([60, 9999]); x.lineDashOffset = -spin; x.stroke(path); x.restore(); }
  t.needsUpdate = true;
}
function iconTex(n){ const {c, x, t} = canvasTex(128,128); x.scale(128/24,128/24); x.lineWidth = 1.8; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = n.color;
  n.icon.forEach(d => x.stroke(new Path2D(d))); (n.dots||[]).forEach(([cx,cy]) => { x.beginPath(); x.arc(cx,cy,1.2,0,Math.PI*2); x.stroke(); }); t.needsUpdate = true; return t; }
function labelTex(text){ const {c, x, t} = canvasTex(256,64); x.font = '600 34px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 8; x.fillStyle = '#d4d8e3'; x.fillText(text, 128, 34); t.needsUpdate = true; return t; }
function badgeTex(){ const {c, x, t} = canvasTex(64,64); x.fillStyle = '#3ec476'; x.beginPath(); x.arc(32,32,26,0,Math.PI*2); x.fill();
  x.strokeStyle = '#08121f'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(19,33); x.lineTo(28,42); x.lineTo(45,23); x.stroke(); t.needsUpdate = true; return t; }
function handleTex(ok){ const {c, x, t} = canvasTex(64,64); x.fillStyle = ok ? '#123322' : '#0b1626'; x.strokeStyle = ok ? '#3ec476' : '#a9afc2'; x.lineWidth = 9;
  x.beginPath(); x.arc(32,32,24,0,Math.PI*2); x.fill(); x.stroke(); t.needsUpdate = true; return t; }
const HANDLE = [handleTex(false), handleTex(true)], BADGE = badgeTex();
const sprite = (map, w, h, order=5) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map, transparent:true, depthWrite:false})); s.scale.set(w, h, 1); s.renderOrder = order; return s; };
const handles = [];
const addHandle = a => { const s = sprite(HANDLE[0], .085*KS, .085*KS, 7); s.position.copy(onRoute(a)); s.userData.a = a; train.add(s); handles.push(s); return s; };
NODES.forEach(n => {
  n.card = canvasTex(256, 184); drawCard(n, 'idle', 0);
  n.mesh = new THREE.Mesh(new THREE.PlaneGeometry(NODE_W, NODE_H), new THREE.MeshBasicMaterial({map:n.card.t, transparent:true, side:THREE.DoubleSide, depthWrite:false}));
  n.mesh.renderOrder = 4; n.mesh.position.copy(onRoute(n.at)); train.add(n.mesh);
  n.icon = sprite(iconTex(n), .19*KS, .19*KS, 6); n.icon.position.copy(onRoute(n.at)); train.add(n.icon);
  n.label = sprite(labelTex(n.name), .44*KS, .11*KS, 6); train.add(n.label);
  n.badge = sprite(BADGE, .1*KS, .1*KS, 8); n.badge.visible = false; train.add(n.badge);
  n.front = addHandle(n.at + NODE_A/2); if (!n.last) n.back = addHandle(n.at - NODE_A/2);
});
const tailHandle = addHandle(TAIL_AT);
// connectors along the route: grey wire, with a green fill that runs from the aircraft to each node in turn
const edges = NODES.map((n,i) => { const a0 = i ? NODES[i-1].at - NODE_A/2 : TAIL_AT, a1 = n.at + NODE_A/2;
  const pts = []; for (let k=0;k<=24;k++) pts.push(onRoute(a0 + (a1-a0)*k/24));
  const curve = new THREE.CatmullRomCurve3(pts);
  const base = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, .011, 8), new THREE.MeshBasicMaterial({color:0x8d93a8, transparent:true}));
  const run = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, .016, 8), new THREE.MeshBasicMaterial({color:0x3ec476, transparent:true}));
  run.geometry.setDrawRange(0, 0); train.add(base, run); return {base, run, n, out: i ? NODES[i-1].back : tailHandle, prev: i ? NODES[i-1] : null}; });

const CYCLE = 6.4, STEP = 1.25, EDGE = .7;                       // seconds: whole run, per node, wire fill
const flight = { speed: reduce ? 0 : .085, a: -.55, boost: 1 };
const tmp = {w:new THREE.Vector3(), t:new THREE.Vector3(), v:new THREE.Vector3(), q:new THREE.Quaternion(), pq:new THREE.Quaternion(), m:new THREE.Matrix4(), b:new THREE.Vector3(), up:new THREE.Vector3()};
function flyJet(t, dt){
  // hurry while the whole train is behind the globe, so the empty stretch is short
  const camDir = tmp.v.copy(camera.position).sub(globe.position).normalize();
  const facing = a => onRoute(a).applyQuaternion(train.quaternion).applyQuaternion(earth.quaternion).normalize().dot(camDir);
  const goal = facing(0) < -.08 && facing(NODES[NODES.length-1].at) < .42 ? 7 : 1;   // aircraft out of sight, chain at the rim or beyond
  flight.boost += (goal - flight.boost)*Math.min(1, dt*2.5);
  flight.a += flight.speed*flight.boost*dt;
  train.quaternion.setFromAxisAngle(N, flight.a);
  // aircraft: gentle bank and pitch, blinking navigation lights
  aircraft.matrix.copy(aircraft.userData.base).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(t*.7)*.04, 0, Math.sin(t*.45)*.12)));
  aircraft.matrix.decompose(aircraft.position, aircraft.quaternion, aircraft.scale);
  aircraft.children.forEach(m => { if (m.userData.blink !== undefined) m.visible = ((t + m.userData.blink) % 1) < .55;
    if (m.userData.strobe) m.visible = (t % 1.4) < .08 || ((t % 1.4) > .2 && (t % 1.4) < .28); });
  // n8n run state
  const c = reduce ? 4.5 : t % CYCLE, fade = c > 5.6 ? 1 - (c - 5.6)/.8 : 1;
  camera.getWorldDirection(tmp.v); tmp.up.set(0,1,0).applyQuaternion(camera.quaternion);
  train.getWorldQuaternion(tmp.pq); const inv = tmp.pq.clone().invert();
  NODES.forEach((n,i) => {
    const t0 = i*STEP, p = Math.max(0, Math.min(1, (c - t0)/EDGE)), run = c >= t0 + EDGE && c < t0 + STEP, ok = c >= t0 + STEP && c < 5.9;
    const e = edges[i]; e.run.geometry.setDrawRange(0, Math.floor(p*48)*8*6); e.run.material.opacity = fade;
    e.out.material.map = HANDLE[p > 0 && fade > .5 ? 1 : 0]; n.front.material.map = HANDLE[p >= 1 && fade > .5 ? 1 : 0];
    const state = run ? 'run' : ok ? 'ok' : 'idle';
    if (state !== n.state || run){ drawCard(n, state, t*420); n.state = state; }
    // card lies along the route (front towards the aircraft) and turns about that line to face the camera
    n.mesh.getWorldPosition(tmp.w); tmp.t.copy(tangentAt(n.at)).applyQuaternion(tmp.pq).normalize();
    const view = camera.position.clone().sub(tmp.w).normalize(), nrm = view.addScaledVector(tmp.t, -view.dot(tmp.t)).normalize();
    tmp.b.crossVectors(nrm, tmp.t); tmp.m.makeBasis(tmp.t, tmp.b, nrm); tmp.q.setFromRotationMatrix(tmp.m); n.mesh.quaternion.copy(inv).multiply(tmp.q);
    // name under the card and a success tick on its corner, placed in screen terms
    const down = tmp.up.clone().negate().applyQuaternion(inv), sideW = tmp.t.clone().applyQuaternion(inv);
    n.label.position.copy(n.mesh.position).addScaledVector(down, NODE_H*.82);
    n.badge.position.copy(n.mesh.position).addScaledVector(down, NODE_H*.42).addScaledVector(sideW, -NODE_W*.42);
    // fade a node out as it turns edge-on near the globe's rim, instead of letting it crumple
    const edge = Math.abs(camera.position.clone().sub(tmp.w).normalize().dot(tmp.t));
    n.vis = 1 - Math.max(0, Math.min(1, (edge - .55)/.3));
    n.mesh.material.opacity = n.icon.material.opacity = n.label.material.opacity = n.vis;
    n.badge.visible = ok && fade > .5 && n.vis > .3; n.badge.material.opacity = n.vis;
    n.front.material.opacity = n.vis; if (n.back) n.back.material.opacity = n.vis;
  });
  edges.forEach(e => { const v = Math.min(e.n.vis, e.prev ? e.prev.vis : 1); e.base.material.opacity = v; e.run.material.opacity *= v; });
  tailHandle.material.opacity = 1;
}

// Zanzibar name tag, drawn in the scene so the aircraft and nodes pass in front of it
const znzTag = (() => { const c = document.createElement('canvas'); c.width = 320; c.height = 96; const x = c.getContext('2d');
  x.font = '600 34px Inter, system-ui, sans-serif'; const w = x.measureText('Zanzibar').width + 56, h = 58, l = 4, tp = 4;
  const r = 16; x.beginPath(); x.roundRect ? x.roundRect(l, tp, w, h, r) : x.rect(l, tp, w, h);
  x.fillStyle = 'rgba(7,20,35,.78)'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,209,102,.5)'; x.stroke();
  x.fillStyle = '#ffd166'; x.textBaseline = 'middle'; x.letterSpacing = '2px'; x.fillText('Zanzibar', l + 28, tp + h/2 + 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, transparent:true, depthWrite:false}));
  const k = .62*KS; s.scale.set(k, k*96/320, 1); s.center.set(-.06, -.32); s.renderOrder = 3; s.position.copy(ZNZ); earth.add(s); return s; })();
function placeZnz(){ const w = pin.getWorldPosition(new THREE.Vector3()), n = w.clone().sub(globe.position);
  const f = Math.max(0, Math.min(1, (n.z/(R*globe.scale.x) - .15)/.25)); znzTag.material.opacity = f; znzTag.visible = f > .01; }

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
  if (idle){ earth.rotation.y += (HOME_Y - earth.rotation.y)*.01; earth.rotation.x += (HOME_X - earth.rotation.x)*.01; }
  const s = 1 + (t*.8 % 1)*1.6; ring.scale.setScalar(s); ring.material.opacity = 1 - (t*.8 % 1);
}
