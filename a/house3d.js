/* Maison Nuages — 3D dollhouse viewer v2. Needs THREE (r128) and THREE.OrbitControls.
   Furniture is built from model.json f3 (plan positions + photos 12.12.2026). */
window.House3D = function (el0, M, opts) {
  let el = el0;
  opts = opts || {};
  const T = THREE, FH = 3.9, WH = 3.35, SL = 0.3, CUT = 2.45;
  const BASE = opts.base || 'a/3d/';
  const LV = { cokol: -3.0, etazh1: 0, etazh2: FH }, WHL = { cokol: 2.7, etazh1: WH, etazh2: WH };
  const cx = (M.bbox[0] + M.bbox[2]) / 2, cy = (M.bbox[1] + M.bbox[3]) / 2;
  const X = x => (x - cx) / 1000, Z = y => -(y - cy) / 1000;
  const W = () => el.clientWidth, H = () => el.clientHeight;

  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!opts.shot, alpha: false });
  renderer.setPixelRatio(Math.min(opts.shot ? 1 : 2, window.devicePixelRatio || 1));
  renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.physicallyCorrectLights = false;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'pan-y';
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, W() / H(), 0.1, 400);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minPolarAngle = 0.12; controls.maxPolarAngle = 1.25;
  controls.minDistance = 5; controls.maxDistance = 70; controls.enablePan = false; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.8;
  if (T.TOUCH) controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_ROTATE };
  let userMoved = false; controls.addEventListener('start', () => { userMoved = true; if (opts.onInteract) opts.onInteract() });

  /* ---------- textures ---------- */
  function tex(draw, size, rep) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / rep, 1 / rep); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) };
  // herringbone walnut parquet (IMG_1475): zig-zag columns of 0.6 x 0.1 m planks, texture = 1.2 m
  const parquet = tex((g, s) => {
    g.fillStyle = '#3e2a1e'; g.fillRect(0, 0, s, s);
    const u = s / 12, L = u * 6, c = Math.SQRT1_2;
    let n = 0;
    for (let col = -1; col < 4; col++) for (let r = -12; r < 24; r++) {
      const x0 = col * 2 * L * c, y0 = r * u / c;
      [[1, 0], [-1, L * c]].forEach(([dir, ox]) => {
        const v = rnd(n++), l = 24 + v * 13, sat = 32 + rnd(n * 3) * 12;
        g.save(); g.translate(x0 + ox + (dir < 0 ? L * c : 0), y0 + (dir < 0 ? -L * c + u * c : 0)); g.rotate(dir * -Math.PI / 4 + (dir < 0 ? Math.PI / 2 : 0));
        g.fillStyle = `hsl(24,${sat}%,${l}%)`; g.fillRect(0, 0, L - 1.5, u - 1.5);
        for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(20,10,5,${0.06 + rnd(n * 7 + k) * 0.06})`; g.fillRect(rnd(n + k) * L, rnd(n * 2 + k) * u, L * 0.3, 1) }
        g.restore();
      });
    }
  }, 1024, 1.2);
  // octagon tile with black / olive-gold dots (IMG_1709), module 0.33 m
  const octa = tex((g, s) => {
    g.fillStyle = '#d6d0c6'; g.fillRect(0, 0, s, s);
    const n = 4, c = s / n, k = c * 0.21;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = i * c + c / 2, y = j * c + c / 2, a = c / 2 - 1.5, b = a - k * 0.7;
      g.fillStyle = '#f4f2ee'; g.beginPath();
      [[-b, -a], [b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b]].forEach((p, q) => q ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.closePath(); g.fill();
    }
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const x = i * c, y = j * c; g.fillStyle = (i + j) % 2 ? '#141414' : '#9a8250';
      g.beginPath(); g.moveTo(x, y - k); g.lineTo(x + k, y); g.lineTo(x, y + k); g.lineTo(x - k, y); g.closePath(); g.fill();
    }
  }, 512, 1.32);
  // chess: white squares alternate with dark ones; dark squares alternate black / olive-gold (IMG_1700), square 0.45 m
  const chess = tex((g, s) => {
    const n = 4, c = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 === 0 ? '#f2efe9' : (i % 2 ? '#121212' : '#8a7446'); g.fillRect(i * c, j * c, c, c);
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.strokeRect(i * c + .5, j * c + .5, c - 1, c - 1);
    }
  }, 512, 1.8);
  const stone = tex((g, s) => {
    g.fillStyle = '#e4ddd0'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) { const v = 205 + rnd(i) * 40 | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 16},.35)`; g.fillRect(rnd(i + 1) * s, rnd(i + 2) * s, 2, 2) }
    g.strokeStyle = '#cfc6b6'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * s / 2, 0); g.lineTo(i * s / 2, s); g.moveTo(0, i * s / 2); g.lineTo(s, i * s / 2); g.stroke() }
  }, 512, 1.2);
  const deck = tex((g, s) => { g.fillStyle = '#ddd4c4'; g.fillRect(0, 0, s, s); g.strokeStyle = '#cabfac'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(0, i * s / 2); g.lineTo(s, i * s / 2); g.moveTo(i * s / 2, 0); g.lineTo(i * s / 2, s); g.stroke() } }, 256, 1.2);
  const woodT = tex((g, s) => { g.fillStyle = '#c08a52'; g.fillRect(0, 0, s, s); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#b57f48' : '#c9955c'; g.fillRect(0, i * s / 16, s, s / 16 - 1) } }, 256, 1.2);
  const grassT = tex((g, s) => { g.fillStyle = '#8f9d70'; g.fillRect(0, 0, s, s); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${60 + rnd(i) * 40},${90 + rnd(i + 7) * 40},50,.25)`; g.fillRect(rnd(i + 2) * s, rnd(i + 3) * s, 2, 6) } }, 256, 3);
  const gravel = tex((g, s) => {
    g.fillStyle = '#c9bda6'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6000; i++) { const v = 150 + rnd(i) * 80 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 24})`; g.beginPath(); g.arc(rnd(i + 1) * s, rnd(i + 2) * s, 1 + rnd(i + 3) * 2.2, 0, 7); g.fill() }
    const p = s / 2, gap = p * 0.16;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 96 + ((i * 3 + j * 5) % 4) * 6; g.fillStyle = `rgb(${v},${v + 2},${v + 4})`; g.fillRect(i * p + gap / 2, j * p + gap / 2, p - gap, p - gap) }
  }, 512, 1.4);
  const pave = tex((g, s) => {   // light paving slabs with white pebble joints
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(200,195,185,${rnd(i) * .6})`; g.beginPath(); g.arc(rnd(i + 1) * s, rnd(i + 2) * s, 1.5, 0, 7); g.fill() }
    const gp = s * 0.05; g.fillStyle = '#d9cdb7';
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.fillRect(i * s / 2 + gp / 2, j * s / 2 + gp / 2, s / 2 - gp, s / 2 - gp);
  }, 256, 1.3);
  const ptile = tex((g, s) => { g.fillStyle = '#e6ddcd'; g.fillRect(0, 0, s, s); g.strokeStyle = '#d2c7b4'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * s / 2, 0); g.lineTo(i * s / 2, s); g.moveTo(0, i * s / 2); g.lineTo(s, i * s / 2); g.stroke() } }, 256, 1.2);
  const boucle = tex((g, s) => { g.fillStyle = '#808080'; g.fillRect(0, 0, s, s); for (let i = 0; i < 2500; i++) { const v = 110 + rnd(i) * 40 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(rnd(i + 1) * s, rnd(i + 2) * s, 1.3, 0, 7); g.fill() } }, 128, 0.25);
  const loader = new T.TextureLoader();
  const img = (n, rep) => { const t = loader.load(BASE + n + '.jpg', () => { if (opts.onTex) opts.onTex() }); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / rep, 1 / rep) } return t };
  const mosaic = img('mosaic', 0.55);
  const FLOOR = { parquet, tile: octa, chess, stone, deck, wood: woodT, mosaic };

  const mats = {};
  const mat = (c, o) => { const key = c + JSON.stringify(o || {}); if (!o && mats[key]) return mats[key]; const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o || {})); if (!o) mats[key] = m; return m };
  const fab = c => { const k = 'fab' + c; if (!mats[k]) mats[k] = new T.MeshStandardMaterial({ color: c, roughness: 0.95, bumpMap: boucle, bumpScale: 0.004 }); return mats[k] };
  const M_WALL = mat('#e4dccf'), M_CUT = mat('#2b3336', { roughness: 0.9 }), M_SLAB = mat('#ebe5da'),
    M_WHITE = mat('#fbfaf7'), M_BRASS = mat('#b8924a', { metalness: 0.75, roughness: 0.32 }), M_BLACK = mat('#151515', { roughness: 0.35 }),
    M_GLASS = new T.MeshPhysicalMaterial({ color: '#8fa7b0', transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0, emissive: '#000000' }),
    M_SGLASS = new T.MeshPhysicalMaterial({ color: '#dfeef0', transparent: true, opacity: 0.22, roughness: 0.02 }),
    M_LEAF = mat('#4c5f40'), M_OLIVE = mat('#6c7a5c'), M_POT = mat('#ece6dc'), M_WATER = new T.MeshStandardMaterial({ color: '#4fb5c9', roughness: 0.12, metalness: 0.1, emissive: '#000000' }),
    M_GROUND = new T.MeshStandardMaterial({ map: grassT, roughness: 1 }), M_PAVE = new T.MeshStandardMaterial({ map: pave, roughness: 0.8 }), M_IRON = mat('#25282a', { roughness: 0.5, metalness: 0.3 }),
    M_FRAME = mat('#fdfdfb', { roughness: 0.5 }), M_CERAM = mat('#ffffff', { roughness: 0.18 }), M_MARBLE = mat('#f3f0ea', { roughness: 0.22 }),
    M_CRYSTAL = new T.MeshPhysicalMaterial({ color: '#fffaf0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, emissive: '#ffd9a0', emissiveIntensity: 0.05 }),
    M_SHADE = new T.MeshStandardMaterial({ color: '#f6f1e6', roughness: 0.9, emissive: '#ffd59a', emissiveIntensity: 0, side: T.DoubleSide }),
    M_MIRROR = mat('#cfd6d8', { metalness: 0.95, roughness: 0.06 }), M_PHOT = mat('#8a4a3c'), M_SHUT = new T.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.7, bumpMap: null }), M_BLOOM = mat('#d9547a');
  const glow = [];  // materials that light up in the evening
  glow.push(M_SHADE);

  /* ---------- geometry helpers ---------- */
  function shape(poly) {
    const pts = r => r.map(p => new T.Vector2(X(p[0]), -Z(p[1])));
    const s = new T.Shape(pts(poly[0])); poly.slice(1).forEach(h => { if (h.length > 2) s.holes.push(new T.Path(pts(h))) }); return s;
  }
  function prism(poly, y0, h, mm, cast) {
    const g = new T.ExtrudeGeometry(shape(poly), { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
    const m = new T.Mesh(g, mm); m.castShadow = cast !== false; m.receiveShadow = true; return m;
  }
  function boxAt(x0, y0, w, d, ya, h, m, cast) {
    const g = new T.BoxGeometry(w / 1000, h, d / 1000), o = new T.Mesh(g, m);
    o.position.set(X(x0 + w / 2), ya + h / 2, Z(y0 + d / 2)); o.castShadow = cast !== false; o.receiveShadow = true; return o;
  }
  // local-space helpers (metres, origin at floor centre of the piece, front = +Z)
  function bx(gr, w, h, d, m, x, y, z, cast) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x || 0, (y || 0) + h / 2, z || 0); o.castShadow = cast !== false; o.receiveShadow = true; gr.add(o); return o }
  const rrCache = {};
  function rr(gr, w, h, d, r, m, x, y, z) {
    r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    const key = [w, h, d, r].map(v => v.toFixed(3)).join(',');
    let g = rrCache[key];
    if (!g) {
      const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r;
      s.moveTo(-a, -d / 2); s.lineTo(a, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -b); s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, d / 2, a, d / 2);
      s.lineTo(-a, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -d / 2, -a, -d / 2);
      g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * r), bevelEnabled: true, bevelSize: r * 0.9, bevelThickness: r, bevelSegments: 3, curveSegments: 4 });
      g.rotateX(-Math.PI / 2); g.translate(0, r, 0); rrCache[key] = g;
    }
    const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; gr.add(o); return o;
  }
  function cyl(gr, r, h, m, x, y, z, seg, r2) { const o = new T.Mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, h, seg || 24), m); o.position.set(x || 0, (y || 0) + h / 2, z || 0); o.castShadow = true; o.receiveShadow = true; gr.add(o); return o }
  function sph(gr, r, m, x, y, z, sx, sy, sz, det) { const o = new T.Mesh(new T.IcosahedronGeometry(r, det == null ? 1 : det), m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); o.castShadow = true; gr.add(o); return o }
  const FACE = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };

  /* ---------- furniture library ---------- */
  function sofa(g, w, d, col, opt) {
    const F = fab(col), seatH = 0.42, back = 0.22, arm = 0.2;
    const al = opt.armL, ar = opt.armR, x0 = -w / 2 + (al ? arm : 0), x1 = w / 2 - (ar ? arm : 0);
    rr(g, w, 0.24, d, 0.04, F, 0, 0.06, 0);
    rr(g, x1 - x0, 0.17, d - back - 0.02, 0.06, F, (x0 + x1) / 2, 0.29, back / 2);
    rr(g, w, 0.82 - 0.06, back, 0.08, F, 0, 0.06, -d / 2 + back / 2);
    if (al) rr(g, arm, 0.6, d, 0.07, F, -w / 2 + arm / 2, 0.06, 0);
    if (ar) rr(g, arm, 0.6, d, 0.07, F, w / 2 - arm / 2, 0.06, 0);
    const n = Math.max(2, Math.round((x1 - x0) / 0.55)), pc = opt.pil || [];
    for (let i = 0; i < n; i++) { const px = x0 + (i + 0.5) * (x1 - x0) / n; const p = rr(g, 0.44, 0.42, 0.13, 0.05, fab(pc[i % Math.max(1, pc.length)] || col), px, 0.44, -d / 2 + back + 0.08); p.rotation.x = -0.18 }
    [[-w / 2 + 0.06, -d / 2 + 0.06], [w / 2 - 0.06, -d / 2 + 0.06], [-w / 2 + 0.06, d / 2 - 0.06], [w / 2 - 0.06, d / 2 - 0.06]].forEach(p => cyl(g, 0.02, 0.06, M_BLACK, p[0], 0, p[1], 8));
  }
  function armchair(g, s, col) {
    const F = fab(col);
    rr(g, s, 0.4, s * 0.92, 0.09, F, 0, 0.04, 0);
    rr(g, s * 0.66, 0.12, s * 0.62, 0.05, F, 0, 0.36, s * 0.08);
    const bk = rr(g, s, 0.42, 0.2, 0.09, F, 0, 0.3, -s * 0.36); bk.rotation.x = -0.12;
    rr(g, 0.18, 0.28, s * 0.85, 0.08, F, -s / 2 + 0.09, 0.3, 0); rr(g, 0.18, 0.28, s * 0.85, 0.08, F, s / 2 - 0.09, 0.3, 0);
  }
  function tubChair(g, s, col) {
    const F = fab(col), r = s / 2;
    cyl(g, r * 0.92, 0.42, F, 0, 0.02, 0, 28);
    const back = new T.Mesh(new T.CylinderGeometry(r, r, 0.4, 28, 1, true, Math.PI * 0.6, Math.PI * 0.8), new T.MeshStandardMaterial({ color: col, roughness: 0.95, side: T.DoubleSide, bumpMap: boucle, bumpScale: 0.004 }));
    back.position.y = 0.42 + 0.2 - 0.02; back.castShadow = true; g.add(back);
    const rim = new T.Mesh(new T.TorusGeometry(r * 0.96, 0.07, 10, 28, Math.PI * 0.8), F); rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI * 0.1 + Math.PI; rim.position.y = 0.78; rim.castShadow = true; g.add(rim);
    const back2 = new T.Mesh(new T.CylinderGeometry(r - 0.08, r - 0.06, 0.36, 28, 1, true, Math.PI * 0.6, Math.PI * 0.8), F); back2.position.y = 0.6; back2.material = back.material; g.add(back2);
  }
  function wicker(g, s) {
    const R = mat('#b9946a'), F = fab('#f1ece3');
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => cyl(g, 0.018, 0.42, R, p[0] * s * 0.4, 0, p[1] * s * 0.38, 8));
    bx(g, s * 0.86, 0.06, s * 0.8, R, 0, 0.36, 0);
    rr(g, s * 0.8, 0.12, s * 0.74, 0.04, F, 0, 0.4, 0.02);
    const b = bx(g, s * 0.86, 0.45, 0.05, R, 0, 0.45, -s * 0.38); b.rotation.x = -0.15;
    bx(g, 0.05, 0.22, s * 0.8, R, -s * 0.43, 0.42, 0); bx(g, 0.05, 0.22, s * 0.8, R, s * 0.43, 0.42, 0);
    rr(g, s * 0.7, 0.5, 0.05, 0.02, F, 0.05, 0.46, -s * 0.3);
  }
  function dchair(g, cush) {
    const R = mat('#b38a5c'), L = M_BRASS;
    [[-.2, -.18], [.2, -.18], [-.2, .2], [.2, .2]].forEach(p => cyl(g, 0.013, 0.44, L, p[0], 0, p[1], 6));
    rr(g, 0.48, 0.07, 0.46, 0.03, R, 0, 0.42, 0);
    rr(g, 0.42, 0.06, 0.4, 0.025, fab(cush || '#efe9df'), 0, 0.48, 0.02);
    const bk = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.38, 16, 1, true, Math.PI * 0.7, Math.PI * 0.6), new T.MeshStandardMaterial({ color: '#b38a5c', roughness: 0.9, side: T.DoubleSide }));
    bk.position.set(0, 0.68, 0.08); bk.castShadow = true; g.add(bk);
  }
  function ochair(g) {
    const Lt = mat('#a9683c', { roughness: 0.6 });
    cyl(g, 0.03, 0.4, M_BLACK, 0, 0.02, 0, 8);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, b = bx(g, 0.3, 0.03, 0.04, M_BLACK, Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15); b.rotation.y = -a }
    rr(g, 0.52, 0.1, 0.5, 0.04, Lt, 0, 0.42, 0); const bk = rr(g, 0.52, 0.42, 0.08, 0.035, Lt, 0, 0.5, -0.24); bk.rotation.x = -0.12;
    rr(g, 0.06, 0.18, 0.4, 0.02, Lt, -0.27, 0.5, 0); rr(g, 0.06, 0.18, 0.4, 0.02, Lt, 0.27, 0.5, 0);
  }
  function table(g, w, d, top, base) {
    rr(g, w, 0.04, d, 0.015, mat(top, { roughness: 0.22 }), 0, 0.72, 0);
    const B = mat(base, { roughness: 0.5 });
    if (w > 1.6) { rr(g, 0.5, 0.7, 0.34, 0.08, B, -w * 0.28, 0.02, 0); rr(g, 0.5, 0.7, 0.34, 0.08, B, w * 0.28, 0.02, 0) }
    else cyl(g, 0.12, 0.72, B, 0, 0, 0, 16, 0.08);
  }
  function rtable(g, r, h, col, base) {
    cyl(g, r, 0.035, mat(col, { roughness: 0.25 }), 0, h - 0.035, 0, 40);
    if (r > 0.35) { cyl(g, 0.28, 0.06, mat(base || '#2a2827', { metalness: base ? 0.7 : 0, roughness: 0.4 }), 0, 0, 0, 24); cyl(g, 0.07, h - 0.08, mat(base || '#2a2827', { metalness: base ? 0.7 : 0, roughness: 0.4 }), 0, 0.05, 0, 16) }
    else if (r > 0.3) cyl(g, r * 0.8, h - 0.035, mat(col, { roughness: 0.4 }), 0, 0, 0, 40, r * 0.7);
    else { cyl(g, 0.012, h - 0.035, M_BLACK, 0, 0, 0, 8); cyl(g, r * 0.7, 0.015, M_BLACK, 0, 0, 0, 20) }
  }
  function cab(g, w, d, h, col, o) {
    const C = mat(col, { roughness: 0.55 }), leg = o.legs ? 0.12 : 0.03;
    bx(g, w, h - leg, d, C, 0, leg, 0);
    if (o.legs) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => bx(g, 0.03, leg, 0.03, M_BLACK, p[0] * (w / 2 - 0.05), 0, p[1] * (d / 2 - 0.05)));
    const n = Math.max(2, Math.round(w / 0.5));
    for (let i = 1; i < n; i++) bx(g, 0.006, h - leg - 0.06, 0.006, mat('#000000', { transparent: true, opacity: 0.25 }), -w / 2 + i * w / n, leg + 0.03, d / 2 + 0.002, false);
    if (o.ribs) for (let i = 0; i < Math.round(w / 0.03); i++) bx(g, 0.012, h - leg - 0.04, 0.008, C, -w / 2 + 0.015 + i * 0.03, leg + 0.02, d / 2 + 0.004, false);
    if (o.lamp) tlamp(g, o.lamp, 0, h, 0);
    if (o.vase) { cyl(g, 0.08, 0.28, M_POT, w * 0.25, h, 0, 16, 0.05); for (let i = 0; i < 9; i++) { const p = cyl(g, 0.03, 0.55, mat('#efe6d3'), w * 0.25 + Math.sin(i * 2.1) * 0.1, h + 0.25, Math.cos(i * 1.7) * 0.06, 6, 0.07); p.rotation.z = Math.sin(i * 1.3) * 0.5 } }
  }
  function tlamp(g, col, x, y, z) {
    const b = cyl(g, 0.09, 0.32, mat(col, { roughness: 0.25 }), x, y, z, 16, 0.06);
    const sh = cyl(g, 0.17, 0.24, M_SHADE, x, y + 0.36, z, 20, 0.13); sh.material = M_SHADE;
  }
  function flamp(g, h, col, shade, baseCol) {
    if (baseCol) { cyl(g, 0.12, h * 0.62, mat(col, { roughness: 0.5 }), 0, 0, 0, 20, 0.07) } else { cyl(g, 0.14, 0.02, M_BRASS, 0, 0, 0, 20); cyl(g, 0.012, h - 0.25, M_BRASS, 0, 0, 0, 8) }
    const sh = cyl(g, 0.22, 0.3, M_SHADE, 0, h - 0.3, 0, 24, 0.19);
  }
  function plant(g, kind, h, r, noPot) {
    if (kind === 'vase') { cyl(g, 0.22, h * 0.55, M_POT, 0, 0, 0, 24, 0.12); for (let i = 0; i < 12; i++) { const s = cyl(g, 0.006, h * 0.6, mat('#b49c74'), Math.sin(i) * 0.05, h * 0.5, Math.cos(i * 1.3) * 0.05, 4); s.rotation.set(Math.sin(i * 2.3) * 0.45, 0, Math.cos(i * 1.7) * 0.45); sph(g, 0.06, mat('#e8dcc4'), Math.sin(i * 2.3) * 0.25, h * 1.02, Math.cos(i * 1.7) * 0.25, 1, 1.4, 1, 0) } return }
    const potH = noPot ? 0 : kind === 'olive' ? 0.6 : 0.4;
    if (!noPot) cyl(g, Math.max(0.18, r * 0.9), potH, M_POT, 0, 0, 0, 20, Math.max(0.2, r));
    if (kind === 'ball') { const rb = noPot ? Math.max(0.2, r) : 0.25; sph(g, rb, M_LEAF, 0, potH + (noPot ? h - rb : 0.22), 0, 1, noPot ? h / (2 * rb) : 0.9, 1); return }
    if (kind === 'cone') { const c = new T.Mesh(new T.ConeGeometry(0.17, 0.6, 10), M_LEAF); c.position.y = potH + 0.3; c.castShadow = true; g.add(c); return }
    cyl(g, 0.025, h - potH - 0.3, mat('#6c5a45'), 0, potH, 0, 6);
    const L = kind === 'olive' ? M_OLIVE : kind === 'photinia' ? M_PHOT : M_LEAF, cr = Math.max(0.28, r * 0.9), n = kind === 'tree' || kind === 'oleander' ? 12 : 9;
    for (let i = 0; i < n; i++) sph(g, (0.22 + rnd(i) * 0.12) * cr / 0.28, L, Math.sin(i * 2.4) * cr, h - 0.35 * cr / 0.28 + Math.cos(i * 1.9) * 0.2 * cr / 0.28, Math.cos(i * 2.4) * cr, 1, 0.8, 1, 0);
    if (kind === 'oleander') for (let i = 0; i < 26; i++) sph(g, 0.06, M_BLOOM, Math.sin(i * 1.7) * cr * 1.05, h - 0.2 + Math.cos(i * 2.3) * 0.45, Math.cos(i * 1.7) * cr * 1.05, 1, 1, 1, 0);
  }
  function chand(g, kind, r, drop) {
    const top = 0;
    cyl(g, 0.008, drop * 0.4, M_BRASS, 0, -drop * 0.4, 0, 6);
    if (kind === 'brass') {
      cyl(g, 0.04, 0.12, M_BRASS, 0, -drop * 0.5, 0, 12);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * r, z = Math.sin(a) * r; const arm = bx(g, r, 0.012, 0.012, M_BRASS, x / 2, -drop * 0.45, z / 2, false); arm.rotation.y = -a; cyl(g, 0.012, 0.1, M_BRASS, x, -drop * 0.45, z, 6); const s = cyl(g, 0.055, 0.1, M_SHADE, x, -drop * 0.35, z, 12, 0.04) }
      return;
    }
    const C = kind === 'color' ? mat('#f2d7a4', { roughness: 0.1, emissive: '#ffcc88', emissiveIntensity: 0 }) : M_CRYSTAL;
    if (kind === 'color') glow.push(C);
    const n = kind === 'crystal' ? 3 : 2;
    for (let t = 0; t < n; t++) {
      const rr_ = r * (1 - t * 0.28), y = -drop + t * 0.18;
      const ring = new T.Mesh(new T.CylinderGeometry(rr_, rr_ * 0.92, 0.2, 24, 1, true), C); ring.position.y = y + 0.1; g.add(ring);
    }
    cyl(g, r * 0.35, 0.1, M_BRASS, 0, -drop * 0.42, 0, 16);
    const bulb = sph(g, r * 0.4, mat('#fff4dd', { emissive: '#ffd9a0', emissiveIntensity: 0 }), 0, -drop + 0.2, 0, 1, 1, 1, 1); glow.push(bulb.material);
  }
  function counter(g, w, d, opt) {
    const S = mat('#a1a592', { roughness: 0.55 });
    bx(g, w, 0.1, d - 0.06, M_BLACK, 0, 0, -0.03); bx(g, w, 0.78, d, S, 0, 0.1, 0);
    const n = Math.max(1, Math.round(w / 0.6));
    for (let i = 0; i < n; i++) { const px = -w / 2 + (i + 0.5) * w / n; bx(g, w / n - 0.06, 0.64, 0.01, mat('#959a86', { roughness: 0.55 }), px, 0.17, d / 2 + 0.002, false); cyl(g, 0.012, 0.012, M_BRASS, px + w / n * 0.35, 0.78, d / 2 + 0.01, 8).rotation.x = Math.PI / 2 }
    bx(g, w + 0.02, 0.03, d + 0.02, M_MARBLE, 0, 0.88, 0.01);
  }
  function upper(g, w, d, h) {
    const S = mat('#a1a592', { roughness: 0.55 });
    bx(g, w, h, d, S, 0, 0, 0);
    const n = Math.max(1, Math.round(w / 0.5));
    for (let i = 0; i < n; i++) bx(g, w / n - 0.1, h - 0.14, 0.01, new T.MeshPhysicalMaterial({ color: '#e9eadf', roughness: 0.1, transparent: true, opacity: 0.7 }), -w / 2 + (i + 0.5) * w / n, 0.07, d / 2 + 0.003, false);
  }
  function tall(g, w, d, h) {
    const C = mat('#e9e3d4', { roughness: 0.5 }); bx(g, w, h, d, C, 0, 0, 0);
    const half = w / 2;
    bx(g, half - 0.08, 0.58, 0.012, M_BLACK, -half / 2, 0.95, d / 2 + 0.002, false); bx(g, half - 0.08, 0.38, 0.012, M_BLACK, -half / 2, 1.58, d / 2 + 0.002, false);
    bx(g, half - 0.08, 0.8, 0.012, mat('#1a1715', { roughness: 0.15 }), half / 2, 0.12, d / 2 + 0.002, false);
    for (let i = 0; i < 5; i++) bx(g, half - 0.14, 0.015, 0.014, mat('#a27a4f'), half / 2, 0.2 + i * 0.14, d / 2 + 0.004, false);
  }
  function fireplace(g, w, d, h) {
    bx(g, w, h, d, M_WHITE, 0, 0, 0);
    for (let i = 0; i < Math.round(w / 0.05); i++) bx(g, 0.022, h - 0.2, 0.02, M_WHITE, -w / 2 + 0.025 + i * 0.05, 0.1, d / 2 + 0.01);
    bx(g, Math.min(1.0, w * 0.75), 0.42, 0.04, M_BLACK, 0, 0.62, d / 2 + 0.025, false);
    const fl = bx(g, Math.min(0.8, w * 0.6), 0.1, 0.02, mat('#ff9b3d', { emissive: '#ff7a1a', emissiveIntensity: 1.4 }), 0, 0.66, d / 2 + 0.05, false);
  }
  function shower(g, w, d, glassSide, tile) {
    bx(g, w, 0.04, d, M_CERAM, 0, 0, 0);
    if (tile) { const t = mat(tile, { roughness: 0.3 }); bx(g, w, 2.2, 0.02, t, 0, 0.04, -d / 2 + 0.01); bx(g, 0.02, 2.2, d, t, -w / 2 + 0.01, 0.04, 0) }
    const gs = bx(g, 0.012, 2.0, d, M_SGLASS, w / 2 - 0.006, 0.04, 0, false); bx(g, 0.02, 0.02, d, M_BRASS, w / 2 - 0.006, 2.04, 0, false);
    cyl(g, 0.12, 0.012, M_BRASS, -w / 4, 2.1, -d / 4, 4).rotation.y = Math.PI / 4;
  }
  function vanity(g, w, d, col, mir) {
    bx(g, w, 0.5, d, mat(col, { roughness: 0.4 }), 0, 0.35, 0);
    rr(g, w, 0.12, d, 0.03, M_CERAM, 0, 0.82, 0.01);
    bx(g, 0.05, 0.18, 0.05, M_BRASS, 0, 0.94, -d / 2 + 0.06);
    if (mir) { bx(g, Math.min(w, 0.9), 1.0, 0.03, M_BRASS, 0, 1.15, -d / 2 + 0.015); bx(g, Math.min(w, 0.9) - 0.06, 0.94, 0.01, M_MIRROR, 0, 1.18, -d / 2 + 0.035, false) }
  }
  function toilet(g) { rr(g, 0.38, 0.32, 0.55, 0.1, M_CERAM, 0, 0.28, 0.02); bx(g, 0.2, 0.14, 0.01, M_BRASS, 0, 1.0, -0.3, false) }
  function tub(g, w, d) {
    const o = new T.Mesh(new T.CylinderGeometry(0.5, 0.46, 0.58, 40), M_CERAM); o.scale.set(w, 1, d); o.position.y = 0.29; o.castShadow = true; g.add(o);
    const i = new T.Mesh(new T.CylinderGeometry(0.47, 0.42, 0.02, 40), mat('#e3ecef', { roughness: 0.1 })); i.scale.set(w * 0.94, 1, d * 0.86); i.position.y = 0.575; g.add(i);
    bx(g, 0.04, 1.0, 0.04, M_BRASS, w / 2 + 0.12, 0, 0);
  }
  function bed(g, w, d, duvet, head, tall, pil) {
    const H = fab(head);
    bx(g, w, 0.3, d, H, 0, 0.04, 0.02);
    rr(g, w - 0.06, 0.24, d - 0.12, 0.05, M_WHITE, 0, 0.3, 0.04);
    rr(g, w + 0.04, 0.08, d * 0.7, 0.03, fab(duvet), 0, 0.5, d * 0.15);
    bx(g, w + 0.06, 0.32, 0.02, fab(duvet), 0, 0.24, d / 2 + 0.05, false);
    const hb = rr(g, w + 0.14, tall, 0.14, 0.07, H, 0, 0.04, -d / 2 - 0.02);
    const np = w > 1.7 ? 2 : 1;
    for (let i = 0; i < np; i++) { const px = (i - (np - 1) / 2) * w / np; rr(g, w / np - 0.12, 0.16, 0.42, 0.07, M_WHITE, px, 0.52, -d / 2 + 0.3); if (pil) rr(g, w / np - 0.3, 0.32, 0.12, 0.05, fab(pil), px, 0.56, -d / 2 + 0.5).rotation.x = -0.3 }
  }
  function night(g, s, h, col, lamp, round) {
    const C = mat(col, { roughness: 0.5 });
    if (round) cyl(g, s / 2, h, C, 0, 0, 0, 24); else bx(g, s, h, s * 0.85, C, 0, 0, 0);
    tlamp(g, lamp, 0, h, 0);
  }
  function wardrobe(g, w, d, h) {
    bx(g, w, h, d, M_WHITE, 0, 0, 0); const n = Math.max(2, Math.round(w / 0.5));
    for (let i = 0; i < n; i++) { const px = -w / 2 + (i + 0.5) * w / n; bx(g, w / n - 0.12, h * 0.42, 0.012, mat('#f2efe8'), px, h * 0.08, d / 2, false); bx(g, w / n - 0.12, h * 0.36, 0.012, mat('#f2efe8'), px, h * 0.56, d / 2, false); bx(g, 0.012, 0.25, 0.02, M_BRASS, px + (i % 2 ? -1 : 1) * (w / n / 2 - 0.08), h * 0.45, d / 2 + 0.012, false) }
  }
  function bookcase(g, w, d, h) {
    bx(g, w, h, d, M_WHITE, 0, 0, 0); const n = Math.max(2, Math.round(w / 0.55));
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + (i + 0.5) * w / n;
      for (let s = 0; s < 4; s++) for (let b = 0; b < 6; b++) bx(g, 0.03, 0.22 + rnd(i * 50 + s * 7 + b) * 0.06, 0.18, mat(['#7a5c46', '#c9b79a', '#4d5a62', '#a6483f', '#e0d6c4'][(i + s + b) % 5]), px - 0.2 + b * 0.07, 0.9 + s * 0.38, d / 2 - 0.12, false);
      bx(g, w / n - 0.06, h - 0.95, 0.01, new T.MeshPhysicalMaterial({ color: '#dfe7e8', roughness: 0.05, transparent: true, opacity: 0.35 }), px, 0.85, d / 2 + 0.005, false);
    }
  }
  function closet(g, w, d, h) {
    const C = mat('#b9ab9c', { roughness: 0.6 });
    bx(g, w, h, 0.03, C, 0, 0, -d / 2 + 0.015); bx(g, w, 0.03, d, C, 0, h - 0.03, 0); bx(g, w, 0.03, d, C, 0, 1.05, 0);
    const n = Math.max(1, Math.round(w / 0.8)); for (let i = 0; i <= n; i++) bx(g, 0.025, h, d, C, -w / 2 + i * w / n, 0, 0);
    for (let i = 0; i < Math.round(w / 0.07); i++) bx(g, 0.03, 0.75, d * 0.75, mat(['#ece6db', '#2f3135', '#c7b9a6', '#7d6b5c', '#f5f2ed'][i % 5]), -w / 2 + 0.06 + i * 0.07, 1.3, 0, false);
    bx(g, w - 0.04, 0.25, d - 0.04, mat('#a8998a'), 0, 0.05, 0.02);
  }
  function desk(g, w, d) {
    const S = mat('#a8b3a4', { roughness: 0.5 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => cyl(g, 0.035, 0.7, S, p[0] * (w / 2 - 0.08), 0, p[1] * (d / 2 - 0.08), 10, 0.025));
    bx(g, w, 0.12, d, S, 0, 0.62, 0); bx(g, w * 0.6, 0.006, d * 0.55, mat('#b06a35', { roughness: 0.6 }), 0, 0.74, 0.03, false);
    const lx = w * 0.32, lz = -d * 0.28; const ring = new T.Mesh(new T.TorusGeometry(0.11, 0.015, 8, 24), M_BRASS); ring.position.set(lx, 0.88, lz); g.add(ring); cyl(g, 0.05, 0.02, M_BRASS, lx, 0.745, lz, 12);
    cyl(g, 0.19, 0.24, M_SHADE, lx, 1.0, lz, 4, 0.14).rotation.y = Math.PI / 4;
    bx(g, 0.24, 0.05, 0.16, mat('#1e2a3a'), -w * 0.3, 0.745, -d * 0.25, false);
  }
  function lounger(g, w, d) { const Wd = mat('#b88f62'); bx(g, w, 0.26, d, Wd, 0, 0, 0); rr(g, w - 0.04, 0.1, d - 0.04, 0.03, fab('#f6f3ee'), 0, 0.26, 0) }
  function painting(g, w, h, t) {
    bx(g, w + 0.06, h + 0.06, 0.035, mat('#1b1b1b', { roughness: 0.4 }), 0, -0.03, 0);
    bx(g, w + 0.01, h + 0.01, 0.04, M_BRASS, 0, -0.005, 0, false);
    const p = new T.Mesh(new T.PlaneGeometry(w - 0.04, h - 0.04), new T.MeshStandardMaterial({ map: img(t), roughness: 0.8 })); p.position.set(0, h / 2, 0.022); g.add(p);
  }
  function mirror(g, dia) {
    const r = new T.Mesh(new T.TorusGeometry(dia / 2, 0.045, 12, 48), M_BRASS); r.position.set(0, dia / 2, 0.03); g.add(r);
    const m = new T.Mesh(new T.CircleGeometry(dia / 2 - 0.02, 48), M_MIRROR); m.position.set(0, dia / 2, 0.02); g.add(m);
  }

  /* curtains: folded panels at both sides of a window, or a roman blind */
  function curtains(g, w, h, col, blind) {
    if (blind) { const m = fab(blind); bx(g, w * 0.92, 0.55, 0.06, m, 0, h - 0.62, 0); for (let i = 0; i < 3; i++) rr(g, w * 0.92, 0.1, 0.1, 0.04, m, 0, h - 0.62 + i * 0.14, 0.02); return }
    const m = new T.MeshStandardMaterial({ color: col, roughness: 0.95, side: T.DoubleSide });
    const pw = 0.42, geo = new T.PlaneGeometry(pw, h, 12, 1); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / pw + 0.5) * Math.PI * 6) * 0.035);
    geo.computeVertexNormals();
    [-1, 1].forEach(s => { const c = new T.Mesh(geo, m); c.position.set(s * (w / 2 + pw / 2 - 0.08), h / 2, 0); c.castShadow = true; g.add(c) });
    bx(g, w + pw * 2, 0.03, 0.04, M_BRASS, 0, h + 0.02, 0, false);
  }

  /* place one f3 item */
  function place(F, y0, it, ceil) {
    const g = new T.Group();
    let cxm, cym, Wm, Dm, ang = 0;
    if (it.cx != null) { cxm = it.cx; cym = it.cy; ang = (it.f || 0) * Math.PI / 180; Wm = Dm = it.r * 2 / 1000 }
    else { cxm = it.x + it.w / 2; cym = it.y + it.d / 2; ang = FACE[it.face] != null ? FACE[it.face] : 0; const ns = !it.face || it.face === 'N' || it.face === 'S'; Wm = (ns ? it.w : it.d) / 1000; Dm = (ns ? it.d : it.w) / 1000 }
    const k = it.k;
    switch (k) {
      case 'inlay': { const bw = (it.bw || 450) / 1000; bx(g, Wm, 0.004, Dm, mat(it.border || '#8a7550', { roughness: 0.25 }), 0, 0.016, 0, false); const tx = FLOOR[it.mat].clone(); tx.needsUpdate = true; tx.repeat.set((Wm - 2 * bw) * FLOOR[it.mat].repeat.x, (Dm - 2 * bw) * FLOOR[it.mat].repeat.y); const m = new T.MeshStandardMaterial({ map: tx, roughness: 0.25 }); bx(g, Wm - 2 * bw, 0.004, Dm - 2 * bw, m, 0, 0.019, 0, false); break }
      case 'stair': {   // straight stone flight rising toward plan S (+Z), glass rail with brass handrail on the open side
        const n = it.n || 22, rise = (it.rise || 3.9) / n, run = Dm / n, sm = new T.MeshStandardMaterial({ map: stone, roughness: 0.5 });
        for (let i = 0; i < n; i++) bx(g, Wm, rise * (i + 1), run + 0.005, sm, 0, 0, -Dm / 2 + run * (i + 0.5));
        const gl = new T.Mesh(new T.BoxGeometry(0.015, 1, Dm), M_SGLASS); gl.scale.y = 0.95; gl.position.set(Wm / 2, 0, 0);
        const L = Math.hypot(Dm, it.rise || 3.9), ang_ = Math.atan2(it.rise || 3.9, Dm);
        const rail = new T.Mesh(new T.BoxGeometry(0.02, 0.9, L), M_SGLASS); rail.position.set(Wm / 2, (it.rise || 3.9) / 2 + 0.45, 0); rail.rotation.x = -ang_; g.add(rail);
        const hr = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, L, 10), mat('#c9a878', { roughness: 0.5 })); hr.rotation.x = Math.PI / 2 - ang_; hr.position.set(Wm / 2, (it.rise || 3.9) / 2 + 0.92, 0); g.add(hr);
        break }
      case 'landing': { const sm = new T.MeshStandardMaterial({ map: stone, roughness: 0.5 }); bx(g, Wm, 0.22, Dm, sm, 0, -0.22, 0); break }
      case 'grail': { const L = Math.max(Wm, Dm), along = Wm >= Dm; const gp = bx(g, along ? L : 0.015, 0.95, along ? 0.015 : L, M_SGLASS, 0, 0.05, 0, false); const hr = bx(g, along ? L : 0.06, 0.05, along ? 0.06 : L, mat('#c9a878', { roughness: 0.5 }), 0, 1.0, 0); break }
      case 'podium': { const m = new T.MeshStandardMaterial({ map: stone, roughness: 0.6 }); bx(g, Wm, it.h, Dm, m, 0, 0, 0); break }
      case 'rug': { const m = it.tex ? new T.MeshStandardMaterial({ map: img(it.tex), roughness: 1 }) : fab(it.col); bx(g, Wm, 0.012, Dm, m, 0, 0.002, 0, false); break }
      case 'rrug': { const m = new T.Mesh(new T.CylinderGeometry(it.r / 1000, it.r / 1000, it.fluffy ? 0.03 : 0.012, 48), fab(it.col)); m.position.y = 0.015; m.receiveShadow = true; g.add(m); break }
      case 'sofa': {
        const side = it.arms || ''; let L = false, R = false;
        for (const c of side) { const v = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[c]; const lx = v[0] * Math.cos(ang) - v[1] * Math.sin(ang); if (lx > 0.5) R = true; else if (lx < -0.5) L = true }
        sofa(g, Wm, Dm, it.col, { armL: L, armR: R, pil: it.pil }); break
      }
      case 'chaise': { const Fb = fab(it.col); rr(g, Wm, 0.24, Dm, 0.04, Fb, 0, 0.06, 0); rr(g, Wm - 0.04, 0.16, Dm - 0.04, 0.06, Fb, 0, 0.29, 0); break }
      case 'arm': armchair(g, Wm, it.col); break;
      case 'tub_chair': tubChair(g, Wm, it.col); break;
      case 'wicker': wicker(g, Wm); break;
      case 'dchair': dchair(g, it.cush); break;
      case 'ochair': ochair(g); break;
      case 'table': table(g, Wm, Dm, it.top, it.base); break;
      case 'rtable': rtable(g, it.r / 1000, it.h || 0.5, it.col, it.base); break;
      case 'cab': cab(g, Wm, Dm, it.h, it.col, it); break;
      case 'tv': bx(g, Wm, it.h, 0.04, mat('#0d0f10', { roughness: 0.2 }), 0, 0, 0); break;
      case 'painting': painting(g, Wm, it.h, it.tex); break;
      case 'mirror': mirror(g, it.h); break;
      case 'plant': plant(g, it.kind, it.h || 1, it.r / 1000); break;
      case 'flamp': flamp(g, it.h, it.col, it.shade, it.base); break;
      case 'bowl': cyl(g, 0.12, 0.12, mat('#e8e2d8'), 0, 0, 0, 20, 0.07); break;
      case 'chand': chand(g, it.kind, it.r / 1000, it.drop); break;
      case 'counter': counter(g, Wm, Dm); break;
      case 'upper': upper(g, Wm, Dm, it.h); break;
      case 'tall': tall(g, Wm, Dm, it.h); break;
      case 'sink': { bx(g, Wm, 0.01, Dm, mat('#e6e2da', { roughness: 0.2 }), 0, 0.912, 0, false); const f = new T.Mesh(new T.TorusGeometry(0.12, 0.012, 8, 16, Math.PI), M_BRASS); f.position.set(0, 1.0, 0); f.rotation.y = ang; g.add(f); break }
      case 'hob': bx(g, Wm, 0.01, Dm, M_BLACK, 0, 0.912, 0, false); break;
      case 'fireplace': fireplace(g, Wm, Dm, Math.min(it.h, CUT - 0.03)); break;
      case 'shower': shower(g, Wm, Dm, it.glass, it.tile); break;
      case 'vanity': vanity(g, Wm, Dm, it.col, it.mirror); break;
      case 'toilet': toilet(g); break;
      case 'tub': tub(g, Wm, Dm); break;
      case 'bed': bed(g, Wm, Dm, it.duvet, it.head, it.tall, it.pil); break;
      case 'night': night(g, Wm, it.h, it.col, it.lamp, it.round); break;
      case 'pouf': cyl(g, it.r / 1000, 0.42, fab(it.col), 0, 0, 0, 24); break;
      case 'wardrobe': wardrobe(g, Wm, Dm, 2.4); break;
      case 'bookcase': bookcase(g, Wm, Dm, 2.5); break;
      case 'closet': closet(g, Wm, Dm, 2.4); break;
      case 'desk': desk(g, Wm, Dm); break;
      case 'lounger': lounger(g, Wm, Dm); break;
    }
    g.position.set(X(cxm), y0 + (it.z || 0), Z(cym)); g.rotation.y = ang;
    if (k === 'chand') { g.userData.ceil = true; g.position.y = y0 + (it.z || 3.35) }
    if (k === 'painting' || k === 'mirror' || k === 'tv') { /* hang on the wall surface */ }
    return g;
  }

  /* ---------- site ---------- */
  const site = new T.Group(); scene.add(site);
  const S = M.site;
  const WK = M.walkway, holeR = WK ? [WK.hole] : [];
  const bigR = [[cx - 60000, cy - 60000], [cx + 60000, cy - 60000], [cx + 60000, cy + 60000], [cx - 60000, cy + 60000]];
  site.add(prism([bigR].concat(holeR), -0.13, 0.03, [M_GROUND, M_GROUND], false));
  const pl = S.plot, plotR = [[pl[0], pl[1]], [pl[2], pl[1]], [pl[2], pl[3]], [pl[0], pl[3]]];
  site.add(prism([plotR].concat(holeR), -0.07, 0.035, [M_PAVE, M_PAVE], false));
  const walk = new T.Group(); scene.add(walk);
  if (WK) {
    const z0 = LV.cokol;
    WK.floor.forEach(f => walk.add(boxAt(f[0], f[1], f[2], f[3], z0 - 0.06, 0.06, M_PAVE, false)));
    WK.walls.forEach(f => { walk.add(boxAt(f[0], f[1], f[2], f[3], z0, -z0 + 0.25, M_WALL)); walk.add(boxAt(f[0] - 30, f[1] - 30, f[2] + 60, f[3] + 60, 0.25, 0.06, M_WHITE)) });
    (WK.stairs || []).forEach(st => { const run = (st.a1 - st.a0) / st.n, rise = -z0 / st.n;
      for (let i = 0; i < st.n; i++) walk.add(st.axis === 'y' ? boxAt(st.c0, st.a0 + i * run, st.c1 - st.c0, st.a1 - st.a0 - i * run, z0 + i * rise, rise, M_PAVE) : boxAt(st.a0 + i * run, st.c0, st.a1 - st.a0 - i * run, st.c1 - st.c0, z0 + i * rise, rise, M_PAVE)) });
  }
  site.add(boxAt(S.pool[0] - 400, S.pool[1] - 400, S.pool[2] - S.pool[0] + 800, S.pool[3] - S.pool[1] + 800, 0, 0.06, mat('#e7dfd1', { roughness: 0.7 })));
  const water = boxAt(S.pool[0] + 150, S.pool[1] + 150, S.pool[2] - S.pool[0] - 300, S.pool[3] - S.pool[1] - 300, 0.05, 0.02, M_WATER, false); site.add(water);
  const P = S.parking, pw = P[2] - P[0], pd = P[3] - P[1];
  site.add(boxAt(P[0], P[1], pw, pd, 2.7, 0.12, new T.MeshStandardMaterial({ map: deck, roughness: 0.8 })));
  // pavilion: solid wall to the street (garage doors), breeze-block lattice to the yard, open towards the house
  const latt = tex((g, s) => { g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, s, s); g.fillStyle = '#5e5a55'; const c = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * c + c / 2, j * c + c / 2, c * 0.3, 0, 7); g.fill() } }, 128, 0.6);
  const M_LAT = new T.MeshStandardMaterial({ map: latt, roughness: 0.8 });
  site.add(boxAt(P[0], P[3] - 200, pw, 200, 0, 2.7, M_WALL));                       // street side
  [[0.06, 0.45], [0.53, 0.45]].forEach(q => site.add(boxAt(P[0] + pw * q[0], P[3] + 5, pw * q[1] - 120, 30, 0.05, 2.3, mat('#d8ccb6', { roughness: 0.6 }), false)));
  const latM = (len) => { const t = latt.clone(); t.needsUpdate = true; t.repeat.set(len / 600, 2.7 / 0.6); return new T.MeshStandardMaterial({ map: t, roughness: 0.8 }) };
  site.add(boxAt(P[0], P[1], pw, 200, 0, 2.7, latM(pw)));                               // lattice toward the pool (south)
  site.add(boxAt(P[2] - 200, P[1], 200, pd, 0, 2.7, latM(pd)));                         // lattice toward the yard and gate path (east)
  site.add(boxAt(P[0], P[1], 200, pd, 0, 2.7, M_WALL));                                 // solid along the west fence
  [[P[0], P[1], pw, 150], [P[0], P[3] - 150, pw, 150], [P[0], P[1], 150, pd], [P[2] - 150, P[1], 150, pd]].forEach(f => site.add(boxAt(f[0], f[1], f[2], f[3], 2.82, 0.9, M_WALL)));
  const P0 = S.plot; [[P0[0], P0[1], P0[2] - P0[0], 200], [P0[0], P0[3] - 200, P0[2] - P0[0], 200], [P0[0], P0[1], 200, P0[3] - P0[1]], [P0[2] - 200, P0[1], 200, P0[3] - P0[1]]].forEach(f => site.add(boxAt(f[0], f[1], f[2], f[3], 0, 1.9, M_WALL)));
  // cypresses along the east fence, laurel hedge, garden bed at the gate
  for (let y = -21500; y < -5400; y += 1150) { const c = new T.Mesh(new T.ConeGeometry(0.42, 4.0, 10), M_LEAF); c.position.set(X(34700), 2.0, Z(y)); c.castShadow = true; site.add(c) }
  const sg = new T.Group(); site.add(sg);
  (M.garden || []).forEach(p => { const gg = new T.Group(); plant(gg, p[3] || 'ball', p[4] || 1.2, (p[2] || 300) / 1000, true); gg.position.set(X(p[0]), 0, Z(p[1])); sg.add(gg) });
  if (M.roofstair) {   // black steel stair from the back-door landing up to the roof parapet
    const r = M.roofstair, L = Math.abs(r.x1 - r.x0) / 1000, rise = r.z1 - r.z0, ang = Math.atan2(rise, L), len = Math.hypot(L, rise), w = r.w / 1000;
    const st = new T.Group(); st.position.set((X(r.x0) + X(r.x1)) / 2, r.z0 + rise / 2, Z(r.y)); st.rotation.z = (r.x1 < r.x0 ? -1 : 1) * ang; site.add(st);
    [-1, 1].forEach(sd => { bx(st, len, 0.18, 0.04, M_IRON, 0, -0.09, sd * w / 2); bx(st, len, 0.04, 0.04, M_IRON, 0, 0.9, sd * w / 2) });
    const n = Math.round(rise / 0.2); for (let i = 0; i < n; i++) { const s_ = bx(st, 0.24, 0.03, w, M_IRON, -len / 2 + (i + 0.5) * len / n, 0, 0); s_.rotation.z = -(r.x1 < r.x0 ? -1 : 1) * ang }
    for (let i = 0; i <= 8; i++) bx(st, 0.03, 0.9, 0.03, M_IRON, -len / 2 + i * len / 8, 0, w / 2);
    const land = new T.Group(); land.position.set(X(r.x0) + (r.x1 < r.x0 ? 0.6 : -0.6), 0, Z(r.y)); site.add(land); bx(land, 1.4, 0.06, w + 0.3, M_IRON, 0, r.z0, 0);
  }

  /* ---------- floors ---------- */
  const levels = {}, lights = [], glass = [];
  const pip = (pt, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if (((a[1] > pt[1]) !== (b[1] > pt[1])) && (pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0])) c = !c } return c };
  ['cokol', 'etazh1', 'etazh2'].forEach(k => {
    const F = M[k], y0 = LV[k], g = new T.Group(); g.userData.base = y0; levels[k] = g; scene.add(g);
    const slab = k === 'etazh1' ? M.etazh2.enc : (F.encF || F.enc);
    g.add(prism(slab, y0 - SL, SL, [M_SLAB, M_SLAB]));
    const footM = new T.MeshStandardMaterial({ map: stone, roughness: 0.6 }); F.foot.forEach(p => g.add(prism(p, y0 - 0.02, 0.02, [footM, M_SLAB], false)));
    F.rooms.forEach(r => { const fm = new T.MeshStandardMaterial({ map: FLOOR[r.mat] || stone, roughness: r.mat === 'tile' || r.mat === 'chess' ? 0.3 : r.mat === 'parquet' ? 0.6 : 0.7 }); g.add(prism(r.poly, y0, 0.015, [fm, fm], false)) });
    const wg = new T.Group(); wg.position.y = y0; g.add(wg); g.userData.walls = wg;
    const WHk = WHL[k];
    F.walls.forEach(p => wg.add(prism(p, 0, WHk, [M_CUT, M_WALL])));
    (F.skin || []).forEach(b => wg.add(boxAt(b[0], b[1], b[2], b[3], b[4], b[5], M_WALL)));
    (F.skinGlass || []).forEach(b => { const gw = b[2] > b[3]; const gl = boxAt(b[0] + (gw ? 0 : b[2] / 2 - 15), b[1] + (gw ? b[3] / 2 - 15 : 0), gw ? b[2] : 30, gw ? 30 : b[3], b[4], b[5], M_GLASS, false); glass.push(gl); wg.add(gl) });
    F.cols.forEach(p => wg.add(prism(p, 0, WHk, [M_CUT, M_WHITE])));
    const wins = F.win || [];
    const isWin = o => wins.some(w => o.x < w.x + w.w && o.x + o.w > w.x && o.y < w.y + w.d && o.y + o.d > w.y);
    F.open.filter(o => Math.min(o.w, o.d) <= 500).forEach(o => {
      const win = k === 'cokol' ? o.ext : isWin(o), lin = win ? 2.85 : 2.4;
      wg.add(boxAt(o.x, o.y, o.w, o.d, lin, WHk - lin, M_WALL));
    });
    wins.forEach(w => {
      const along = w.inn === 'N' || w.inn === 'S', len = (along ? w.w : w.d) / 1000, thk = (along ? w.d : w.w) / 1000, h = 2.85;
      const wgp = new T.Group(); wgp.position.set(X(w.x + w.w / 2), 0, Z(w.y + w.d / 2)); wgp.rotation.y = FACE[w.inn]; wg.add(wgp);
      const gl = bx(wgp, len, h, 0.02, M_GLASS, 0, 0, 0, false); glass.push(gl);
      bx(wgp, len, 0.06, 0.08, M_FRAME, 0, h - 0.06, 0); bx(wgp, 0.06, h, 0.08, M_FRAME, -len / 2 + 0.03, 0, 0); bx(wgp, 0.06, h, 0.08, M_FRAME, len / 2 - 0.03, 0, 0);
      bx(wgp, len, 0.05, 0.07, M_FRAME, 0, h - 0.62, 0); if (len > 0.9) bx(wgp, 0.05, h - 0.62, 0.07, M_FRAME, 0, 0, 0);
      if (!w.noshut && w.inn !== 'N' && len <= 1.75) [-1, 1].forEach(sd => { const sh = bx(wgp, len / 2, 2.55, 0.035, M_SHUT, sd * (len * 0.75 + 0.06), 0.05, -thk / 2 - 0.03); });
      if (w.cur || w.blind) { const cg = new T.Group(); cg.position.z = thk / 2 + 0.12; wgp.add(cg); curtains(cg, len, 3.05, w.cur, w.blind) }
    });
    (F.f3 || []).forEach(it => it.k === 'stair' || it.k === 'landing' ? wg.add(place(F, 0, it)) : g.add(place(F, y0, it)));
    if (!F.f3) legacyFurn(F, y0, g);
    if (k === 'etazh2' && M.terrace2) {
      const tr = M.terrace2, sb = tr.slab, rl = tr.rail, tm = new T.MeshStandardMaterial({ map: ptile, roughness: 0.45 });
      g.add(boxAt(sb[0], sb[1], sb[2] - sb[0], sb[3] - sb[1], y0 - SL - 0.35, SL + 0.35 - 0.02, M_WHITE));
      g.add(boxAt(sb[0] + 10, sb[1] + 10, sb[2] - sb[0] - 20, sb[3] - sb[1] - 20, y0 - 0.02, 0.02, tm, false));
      const rh = 1.0, run = (a, b, fixed, alongX) => {
        const L = Math.abs(b - a), n = Math.round(L / 115);
        const bar = (p, w, d, ya, h) => g.add(alongX ? boxAt(p, fixed - d / 2, w, d, ya, h, M_IRON) : boxAt(fixed - d / 2, p, d, w, ya, h, M_IRON));
        bar(Math.min(a, b), L, 45, y0 + rh - 0.05, 0.05); bar(Math.min(a, b), L, 30, y0 + 0.08, 0.03);
        for (let i = 1; i < n; i++) bar(Math.min(a, b) + i * L / n - 9, 18, 18, y0 + 0.08, rh - 0.1);
      };
      run(rl.x0, rl.x1, rl.y1, true); run(rl.y0, rl.y1, rl.x0, false); run(rl.y0, rl.y1, rl.x1, false);
      rl.posts.forEach(q => { g.add(boxAt(q[0] - 120, q[1] - 120, 240, 240, y0, rh + 0.08, M_WHITE)); g.add(boxAt(q[0] - 150, q[1] - 150, 300, 300, y0 + rh + 0.08, 0.06, M_WHITE)) });
    }
    F.rooms.forEach(r => {
      if (!r.name || r.mat === 'deck') return;
      const L = new T.PointLight('#ffc98a', 0, 8, 1.8); L.position.set(X(r.lx), y0 + 2.6, Z(r.ly)); g.add(L); lights.push(L); L.userData.level = k;
    });
  });
  function legacyFurn(F, y0, g) {
    F.furn.forEach(f => {
      const t = f.t, ya = y0 + (f.z || 0), m = f.col ? mat(`rgb(${f.col.map(v => Math.round(v * 255)).join(',')})`) : mat('#e4dccd');
      if (t === 'rug' || t === 'rrug') { g.add(t === 'rug' ? boxAt(f.x, f.y, f.w, f.d, ya + 0.015, 0.012, fab('#e2d8c6'), false) : (() => { const o = new T.Mesh(new T.CylinderGeometry(f.r / 1000, f.r / 1000, 0.012, 40), fab('#e2d8c6')); o.position.set(X(f.cx), ya + 0.02, Z(f.cy)); return o })()); return }
      if (f.cx != null) { const o = new T.Mesh(new T.CylinderGeometry(f.r / 1000, f.r / 1000, f.t === 'plant' ? 0.6 : 0.5, 20), f.t === 'plant' ? M_LEAF : m); o.position.set(X(f.cx), ya + 0.3, Z(f.cy)); o.castShadow = true; g.add(o); return }
      const h = f.h || (t === 'bed' ? 0.55 : t === 'wardrobe' ? 2.0 : t === 'counter' ? 0.9 : t === 'tv' ? 0.6 : 0.5);
      g.add(boxAt(f.x, f.y, f.w, f.d, ya + (t === 'tv' ? 1.0 : 0), h, t === 'bed' ? M_WHITE : t === 'wardrobe' ? M_WHITE : m));
    });
  }
  // roof, parapet, cornices, AC units by the back parapet
  const roof = new T.Group(); scene.add(roof); roof.userData.base = 2 * FH;
  roof.add(prism(M.etazh2.enc, 2 * FH - SL, SL + 0.05, [M_SLAB, M_WALL]));
  roof.add(prism(M.etazh2.enc, 2 * FH, 0.06, [new T.MeshStandardMaterial({ map: gravel, roughness: 1 }), M_WALL], false));
  M.etazh1.cornice.forEach(p => { const c = prism(p, FH - SL - 0.05, 0.4, [M_WHITE, M_WHITE]); c.userData.ceil = true; levels.etazh1.add(c) });
  M.etazh2.cornice.forEach(p => roof.add(prism(p, 2 * FH - SL - 0.05, 0.45, [M_WHITE, M_WHITE])));
  M.parapet.forEach(p => roof.add(prism(p, 2 * FH, 0.75, [M_WHITE, M_WALL])));
  [[24400, -18300], [25400, -18300], [26400, -18300]].forEach(p => { const a = boxAt(p[0] - 400, p[1] - 150, 800, 300, 2 * FH + 0.06, 0.6, mat('#eeeeea')); roof.add(a) });
  levels.roof = roof;
  // clone materials per level so fading one level does not touch another
  Object.values(levels).forEach(g => g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(x => cl(x)) : cl(o.material) } }));
  function cl(m) { const c = m.clone(); c.userData.op = m.opacity; c.userData.src = m; if (glow.includes(m)) glow.push(c); return c }

  /* ---------- sun & time ---------- */
  const hemi = new T.HemisphereLight('#fff8ee', '#b9ae9b', 0.7); scene.add(hemi);
  const sun = new T.DirectionalLight('#fff1dc', 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 140 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun); scene.add(sun.target);
  const fillIn = new T.AmbientLight('#ffe2b8', 0); scene.add(fillIn);
  const LAT = 44.585, LON = 37.99, TZ = 3, FRONT_AZ = 317;   // terrace facade faces north-west
  function sunPos(month, hour) {   // NOAA approximation, day 15 of the month, local time UTC+3
    const doy = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][month];
    const g = 2 * Math.PI / 365 * (doy - 1 + (hour - 12) / 24);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const tst = hour * 60 + eq + 4 * LON - 60 * TZ, ha = (tst / 4 - 180) * Math.PI / 180, la = LAT * Math.PI / 180;
    const cz = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha), zen = Math.acos(Math.max(-1, Math.min(1, cz)));
    let az = Math.acos(Math.max(-1, Math.min(1, (Math.sin(la) * Math.cos(zen) - Math.sin(dec)) / (Math.cos(la) * Math.sin(zen))))) * 180 / Math.PI;
    if (ha > 0) az = (az + 180) % 360; else az = (540 - az) % 360;
    return { el: 90 - zen * 180 / Math.PI, az };
  }
  function dirFromAz(az) { const d = (az - FRONT_AZ) * Math.PI / 180; return new T.Vector3(Math.sin(d), 0, -Math.cos(d)) }
  const DAY = new T.Color('#eae6de'), DUSK = new T.Color('#c9a98f'), NIGHT = new T.Color('#141b21');
  let state = { month: 5, hour: 13, night: 0 };
  function setSun(month, hour) {
    state.month = month; state.hour = hour;
    const s = sunPos(month, hour), el = s.el;
    const d = dirFromAz(s.az), e = Math.max(el, 2) * Math.PI / 180;
    sun.position.copy(d.multiplyScalar(60 * Math.cos(e))).setY(60 * Math.sin(e)); sun.target.position.set(0, 0, 0);
    const day = Math.max(0, Math.min(1, (el + 2) / 10)), warm = Math.max(0, Math.min(1, 1 - el / 25));
    sun.intensity = 1.55 * day * (0.55 + 0.45 * Math.min(1, el / 30));
    sun.color.setHSL(0.09 - warm * 0.03, 0.55 + warm * 0.3, 0.9 - warm * 0.18);
    hemi.intensity = 0.12 + 0.42 * day; hemi.color.setHSL(0.1, 0.4, 0.55 + 0.37 * day);
    const night = 1 - day; state.night = night;
    const bg = el > 8 ? DAY.clone() : el > -2 ? DUSK.clone().lerp(DAY, Math.max(0, el) / 8) : DUSK.clone().lerp(NIGHT, Math.min(1, (-2 - el) / 6));
    if (scene.userData.bg0) scene.userData.bg0 = bg; else scene.background = bg; M_GROUND.color.setScalar(0.35 + 0.65 * day);
    lightsOn(Math.max(0, Math.min(1, (6 - el) / 8)));
    renderer.toneMappingExposure = 0.92 - night * 0.08;
    return s;
  }
  function lightsOn(on) {
    lights.forEach(L => { L.intensity = on * 1.6 });
    fillIn.intensity = on * 0.25;
    glow.forEach(m => { if (m.emissiveIntensity != null) m.emissiveIntensity = on * 1.6 });
    glass.forEach(o => (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.emissive && m.emissive.set('#ffb766'); m.emissiveIntensity = on * 0.6 }));
    scene.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === '4fb5c9') { o.material.emissive = new T.Color('#2bc4e0'); o.material.emissiveIntensity = on * 0.9 } });
  }
  function setTime(t) {   // legacy 0..1 day->evening slider
    return setSun(state.month, 13 + t * 9);
  }

  /* ---------- views ---------- */
  const VIEWS = {
    all: { pos: [19, 19, -29], tgt: [-0.5, 1.6, 0.8] },
    sw: { pos: [-21, 22, 23], tgt: [-2.0, -0.5, 0.5] },
    cokol: { pos: [-6, 17, 12], tgt: [-4.2, -3.0, -0.9] },
    etazh1: { pos: [-2.5, 20.5, -11.5], tgt: [0, 0, 0.8] },
    etazh2: { pos: [-2.5, 24.4, -11.5], tgt: [0, 3.9, 0.8] }
  };
  let cur = 'all', anim = null, running = true, cutMode = true;
  function levelTargets(k) {
    const order = ['cokol', 'etazh1', 'etazh2', 'roof'], idx = (k === 'all' || k === 'sw') ? 99 : order.indexOf(k);
    return order.map((n, i) => ({ n, lift: i > idx ? 14 + (i - idx) * 4 : 0, op: i > idx ? 0 : 1, cut: i === idx && cutMode ? CUT / WH : 1 }));
  }
  function show(k, instant, view) {
    cur = k; const v = view || VIEWS[k], st = { cp: camera.position.clone(), ct: controls.target.clone(), lv: {} };
    const tg = levelTargets(k);
    tg.forEach(t => { const g = levels[t.n]; st.lv[t.n] = { y: g.position.y, op: g.userData.op == null ? 1 : g.userData.op, ty: t.lift, top: t.op, c: g.userData.walls ? g.userData.walls.scale.y : 1, tc: t.cut } });
    site.visible = k !== 'cokol'; walk.visible = true;
    anim = { t0: performance.now(), dur: instant ? 1 : 1400, st, v };
    controls.minDistance = k === 'all' || k === 'sw' ? 14 : 5; controls.maxPolarAngle = k === 'all' || k === 'sw' ? 1.42 : 1.25;
  }
  function setOp(g, op) {
    g.userData.op = op; g.visible = op > 0.01;
    g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { const base = m.userData.op == null ? 1 : m.userData.op; m.transparent = op < 0.999 || base < 1; m.opacity = base * op; m.depthWrite = op > 0.5 || base < 1 && false }) });
    g.traverse(o => { if (o.isLight) o.visible = op > 0.5 });
  }
  function ceilVis(g, on) { g.children.forEach(c => { if (c.userData.ceil) c.visible = on }) }
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  /* ---------- explode (scroll scene) ---------- */
  let explode = null, posed = false; const XBG = new T.Color('#161c1f');
  function setExplode(p, focus) {   // p: 0 assembled -> 1 floors apart; focus: level name shown solid, others dimmed
    explode = p; anim = null; posed = false;
    const sep = [0, 1, 2, 3].map(i => i * p * 3.6);
    ['cokol', 'etazh1', 'etazh2', 'roof'].forEach((n, i) => { const g = levels[n]; g.position.y = sep[i]; const o = !focus || focus === n ? 1 : 0.22; if (Math.abs((g.userData.op == null ? 1 : g.userData.op) - o) > 0.01) setOp(g, o); if (g.userData.walls) g.userData.walls.scale.y = focus === n ? CUT / WH : 1; ceilVis(g, false) });
    site.visible = p < 0.04; walk.visible = p < 0.04;
    if (p >= 0.04) { if (!scene.userData.bg0) scene.userData.bg0 = scene.background; scene.background = XBG } else if (scene.userData.bg0) { scene.background = scene.userData.bg0; scene.userData.bg0 = null }
  }

  /* ---------- hotspots ---------- */
  function spots(k) {
    if (k === 'all' || k === 'sw' || explode != null) return [];
    return M[k].labels.map(l => ({ name: l[0], area: l[1], mm: l[2], p: new T.Vector3(X(l[2][0]), LV[k] + 1.0 + levels[k].position.y, Z(l[2][1])) }));
  }
  function project(list) {
    const w = W(), h = H(), dir = new T.Vector3(); camera.getWorldDirection(dir);
    return list.map(s => { const v = s.p.clone().project(camera); return Object.assign({}, s, { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, xp: (v.x + 1) / 2, yp: (1 - v.y) / 2, vis: v.z < 1 }) });
  }
  // fly into a room (eye height), walls of the floor back to full height
  function fly(k, mm, cb) {
    const p = new T.Vector3(X(mm[0]), LV[k] + 1.55, Z(mm[1]));
    const dir = new T.Vector3().subVectors(p, camera.position).setY(0).normalize();
    const v = { pos: [p.x - dir.x * 1.6, p.y + 0.2, p.z - dir.z * 1.6], tgt: [p.x + dir.x * 2, p.y - 0.2, p.z + dir.z * 2] };
    const st = { cp: camera.position.clone(), ct: controls.target.clone(), lv: {} };
    const g = levels[k]; st.lv[k] = { y: g.position.y, op: 1, ty: g.position.y, top: 1, c: g.userData.walls.scale.y, tc: 1 };
    ceilVis(g, true);
    anim = { t0: performance.now(), dur: 1100, st, v, cb };
  }
  // camera pose for "photo from this point"
  function pose(k, P, instant, cb) {
    const st = { cp: camera.position.clone(), ct: controls.target.clone(), lv: {}, fov: camera.fov };
    levelTargets(k).forEach(t => { const g = levels[t.n]; st.lv[t.n] = { y: g.position.y, op: g.userData.op == null ? 1 : g.userData.op, ty: 0, top: 1, c: g.userData.walls ? g.userData.walls.scale.y : 1, tc: 1 } });
    Object.values(levels).forEach(g => ceilVis(g, true));
    anim = { t0: performance.now(), dur: instant ? 1 : 1500, st, v: { pos: P.pos, tgt: P.tgt, fov: P.fov }, cb };
  }

  function frame(now) {
    if (anim) {
      const q = Math.min(1, (now - anim.t0) / anim.dur), e = ease(q);
      camera.position.lerpVectors(anim.st.cp, new T.Vector3(...anim.v.pos), e);
      controls.target.lerpVectors(anim.st.ct, new T.Vector3(...anim.v.tgt), e);
      if (anim.v.fov) { camera.fov = anim.st.fov + (anim.v.fov - anim.st.fov) * e; camera.updateProjectionMatrix() }
      else if (camera.fov !== 32) { camera.fov = camera.fov + (32 - camera.fov) * e; camera.updateProjectionMatrix() }
      for (const n in anim.st.lv) { const s = anim.st.lv[n], g = levels[n]; g.position.y = s.y + (s.ty - s.y) * e; setOp(g, s.op + (s.top - s.op) * e); if (g.userData.walls) g.userData.walls.scale.y = s.c + (s.tc - s.c) * e }
      if (q >= 1) { const cb = anim.cb; anim = null; if (cur !== 'pose') Object.keys(levels).forEach(n => ceilVis(levels[n], !(levels[n].userData.walls && levels[n].userData.walls.scale.y < 0.99))); if (cb) cb() }
    }
    const tg = controls.target; tg.x = Math.max(-13, Math.min(13, tg.x)); tg.z = Math.max(-11, Math.min(11, tg.z)); tg.y = Math.max(-3.5, Math.min(9, tg.y));
    if (!anim && explode == null && !posed) controls.update(); else if (posed || anim) camera.lookAt(controls.target);
    renderer.render(scene, camera);
    if (opts.onFrame) opts.onFrame(project(spots(cur)));
    if (!opts.shot && running) requestAnimationFrame(frame);
  }
  function resize() { camera.aspect = W() / H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H()) }
  const ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(el);
  setSun(opts.month != null ? opts.month : 5, opts.hour != null ? opts.hour : 13);
  if (opts.time) setTime(opts.time);
  show(opts.view || 'all', true);
  camera.position.set(...VIEWS[opts.view || 'all'].pos); controls.target.set(...VIEWS[opts.view || 'all'].tgt);
  if (!opts.shot) requestAnimationFrame(frame);
  return {
    show: (k, instant) => { if (scene.userData.bg0) { scene.background = scene.userData.bg0; scene.userData.bg0 = null } explode = null; posed = false; controls.enabled = true; show(k, instant) }, setTime, setSun, sunPos, spots: () => project(spots(cur)),
    renderNow: () => { if (anim) { anim.t0 = -1e9 } frame(performance.now()); return project(spots(cur)) },
    canvas: renderer.domElement, camera, controls, levels, fly: (mm, cb) => fly(cur, mm, cb), pose: (k, P, instant, cb) => { explode = null; posed = true; controls.enabled = false; pose(k, P, instant, cb) },
    unpose: () => { posed = false; controls.enabled = true },
    setExplode, orbit: (az, el, dist, tgt) => { const t = new T.Vector3(...(tgt || [0, 1.5, 0])); camera.position.set(t.x + dist * Math.cos(el) * Math.sin(az), t.y + dist * Math.sin(el), t.z + dist * Math.cos(el) * Math.cos(az)); controls.target.copy(t); camera.lookAt(t) },
    pause: () => { running = false }, resume: () => { if (!running) { running = true; requestAnimationFrame(frame) } },
    project: p => project([{ p: new T.Vector3(p[0], p[1], p[2]) }])[0],
    mount: e => { el = e; e.appendChild(renderer.domElement); if (ro) { ro.disconnect(); ro.observe(e) } resize() },
    view: () => cur, setCut: v => { cutMode = v }, dispose: () => { running = false; renderer.dispose() }
  };
};
