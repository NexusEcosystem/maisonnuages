/* Maison Nuages — 3D dollhouse viewer. Needs THREE (r128) and THREE.OrbitControls. */
window.House3D = function (el, M, opts) {
  opts = opts || {};
  const T = THREE, FH = 3.9, WH = 3.35, SL = 0.3;
  const LV = { cokol: -3.0, etazh1: 0, etazh2: FH }, WHL = { cokol: 2.7, etazh1: WH, etazh2: WH };
  const cx = (M.bbox[0] + M.bbox[2]) / 2, cy = (M.bbox[1] + M.bbox[3]) / 2;
  const X = x => (x - cx) / 1000, Z = y => -(y - cy) / 1000;         // plan up (+Y, terrace side) -> -z
  const W = () => el.clientWidth, H = () => el.clientHeight;

  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!opts.shot, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, W() / H(), 0.5, 400);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = 1.32; controls.minDistance = 4; controls.maxDistance = 90;
  controls.enablePan = true; controls.screenSpacePanning = false; controls.zoomToCursor = true;

  /* ---------- textures ---------- */
  function tex(draw, size, rep) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / rep, 1 / rep); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const parquet = tex((g, s) => {
    g.fillStyle = '#b98a5c'; g.fillRect(0, 0, s, s);
    const w = s / 8, l = w * 4;
    for (let i = -8; i < 16; i++) for (let j = -8; j < 16; j++) {
      const x = i * w * 2, y = j * w * 2 + (i % 2) * w;
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4 * ((i + j) % 2 ? 1 : -1));
      g.fillStyle = `hsl(28,${38 + ((i * 7 + j * 3) % 9)}%,${50 + ((i * 5 + j * 11) % 12)}%)`; g.fillRect(0, 0, l, w - 1.5); g.restore();
    }
  }, 512, 1.6);
  const octa = tex((g, s) => {
    g.fillStyle = '#e9e0cf'; g.fillRect(0, 0, s, s); g.strokeStyle = '#cdbfa5'; g.lineWidth = 2;
    const n = 4, c = s / n, k = c * 0.29;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const x = i * c, y = j * c; g.fillStyle = (i + j) % 2 ? '#1e1e1e' : '#b8924a';
      g.beginPath(); g.moveTo(x, y - k); g.lineTo(x + k, y); g.lineTo(x, y + k); g.lineTo(x - k, y); g.closePath(); g.fill();
      g.strokeRect(x + k * 0.7, y - c / 2 + 1, c - k * 1.4, c - 2);
    }
  }, 512, 2.4);
  const chess = tex((g, s) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#202020' : '#efe9de'; g.fillRect(i * s / 4, j * s / 4, s / 4, s / 4) } }, 256, 1.6);
  const stone = tex((g, s) => { g.fillStyle = '#d9d4cb'; g.fillRect(0, 0, s, s); g.strokeStyle = '#c7c0b4'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * s / 2, 0); g.lineTo(i * s / 2, s); g.moveTo(0, i * s / 2); g.lineTo(s, i * s / 2); g.stroke() } }, 256, 1.2);
  const deck = tex((g, s) => { g.fillStyle = '#d8d0c2'; g.fillRect(0, 0, s, s); g.strokeStyle = '#c5bba9'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * s / 4); g.lineTo(s, i * s / 4); g.moveTo((i % 2) * s / 2, 0); g.stroke() } }, 256, 2.4);
  const woodT = tex((g, s) => { g.fillStyle = '#c89b63'; g.fillRect(0, 0, s, s); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#bf9058' : '#cfa46e'; g.fillRect(0, i * s / 16, s, s / 16 - 1) } }, 256, 1.2);
  const grassT = tex((g, s) => { g.fillStyle = '#9aa77f'; g.fillRect(0, 0, s, s); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${60 + Math.random() * 40},${90 + Math.random() * 40},50,.25)`; g.fillRect(Math.random() * s, Math.random() * s, 2, 6) } }, 256, 3);
  const gravel = tex((g, s) => {
    g.fillStyle = '#c9bda6'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6000; i++) { const v = 150 + Math.random() * 80 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 24})`; g.beginPath(); g.arc(Math.random() * s, Math.random() * s, 1 + Math.random() * 2.2, 0, 7); g.fill() }
    const p = s / 2, gap = p * 0.16;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 96 + ((i * 3 + j * 5) % 4) * 6; g.fillStyle = `rgb(${v},${v + 2},${v + 4})`; g.fillRect(i * p + gap / 2, j * p + gap / 2, p - gap, p - gap) }
  }, 512, 1.4);
  const ptile = tex((g, s) => { g.fillStyle = '#e6ddcd'; g.fillRect(0, 0, s, s); g.strokeStyle = '#d2c7b4'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * s / 2, 0); g.lineTo(i * s / 2, s); g.moveTo(0, i * s / 2); g.lineTo(s, i * s / 2); g.stroke() } }, 256, 1.2);
  const FLOOR = { parquet, tile: octa, chess, stone, deck, wood: woodT };

  const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o || {}));
  const M_WALL = mat('#f4efe7'), M_CUT = mat('#2b3336', { roughness: 0.9 }), M_SLAB = mat('#ebe5da'), M_FAB = mat('#ece4d6'), M_FAB2 = mat('#ddd2c0'),
    M_WOOD = mat('#a9825a'), M_DARK = mat('#3a3d3f', { roughness: 0.5 }), M_WHITE = mat('#fbfaf7'), M_BRASS = mat('#b8924a', { metalness: 0.6, roughness: 0.35 }),
    M_GLASS = new T.MeshPhysicalMaterial({ color: '#4d5f68', transparent: true, opacity: 0.72, roughness: 0.05, metalness: 0, emissive: '#000000' }),
    M_LEAF = mat('#7d8f69'), M_POT = mat('#e7e0d4'), M_RUG = mat('#e2d8c6'), M_GREEN = mat('#8d9b74'), M_WATER = new T.MeshStandardMaterial({ color: '#5fb0c2', roughness: 0.15, metalness: 0.1, emissive: '#000000' }),
    M_GROUND = new T.MeshStandardMaterial({ map: grassT, roughness: 1 }), M_PAVE = mat('#ddd6ca'), M_BURG = mat('#7a2a33'), M_IRON = mat('#25282a', { roughness: 0.5, metalness: 0.3 });

  /* ---------- helpers ---------- */
  function shape(poly) {
    const pts = r => r.map(p => new T.Vector2(X(p[0]), -Z(p[1])));
    const s = new T.Shape(pts(poly[0])); poly.slice(1).forEach(h => { if (h.length > 2) s.holes.push(new T.Path(pts(h))) }); return s;
  }
  function prism(poly, y0, h, mats, cast) {
    const g = new T.ExtrudeGeometry(shape(poly), { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
    const m = new T.Mesh(g, mats); m.castShadow = cast !== false; m.receiveShadow = true; return m;
  }
  function boxAt(x0, y0, w, d, ya, h, m, cast) {  // plan mm box
    const g = new T.BoxGeometry(w / 1000, h, d / 1000), o = new T.Mesh(g, m);
    o.position.set(X(x0 + w / 2), ya + h / 2, Z(y0 + d / 2)); o.castShadow = cast !== false; o.receiveShadow = true; return o;
  }
  function cyl(cx_, cy_, r, ya, h, m, seg) {
    const o = new T.Mesh(new T.CylinderGeometry(r / 1000, r / 1000, h, seg || 32), m); o.position.set(X(cx_), ya + h / 2, Z(cy_)); o.castShadow = true; o.receiveShadow = true; return o;
  }

  const deckMat = () => new T.MeshStandardMaterial({ map: deck, roughness: 0.8 });
  /* ---------- site ---------- */
  const site = new T.Group(); scene.add(site);
  const S = M.site;
  const WK = M.walkway, holeR = WK ? [WK.hole] : [];
  const bigR = [[cx - 45000, cy - 45000], [cx + 45000, cy - 45000], [cx + 45000, cy + 45000], [cx - 45000, cy + 45000]];
  const ground = prism([bigR].concat(holeR), -0.06, 0.03, [M_GROUND, M_GROUND], false); site.add(ground);
  const ss = { material: new T.MeshStandardMaterial({ color: '#e9e3d8' }) };
  const pl = S.plot, plotR = [[pl[0], pl[1]], [pl[2], pl[1]], [pl[2], pl[3]], [pl[0], pl[3]]];
  site.add(prism([plotR].concat(holeR), -0.02, 0.02, [M_GREEN, M_GREEN], false));
  const walk = new T.Group(); scene.add(walk);
  if (WK) {
    const site = walk, z0 = LV.cokol;
    WK.floor.forEach(f => site.add(boxAt(f[0], f[1], f[2], f[3], z0 - 0.06, 0.06, M_PAVE, false)));
    WK.walls.forEach(f => { site.add(boxAt(f[0], f[1], f[2], f[3], z0, -z0 + 0.25, M_WALL)); site.add(boxAt(f[0] - 30, f[1] - 30, f[2] + 60, f[3] + 60, 0.25, 0.06, M_WHITE)) });
    (WK.stairs || []).forEach(st => { const run = (st.a1 - st.a0) / st.n, rise = -z0 / st.n;
      for (let i = 0; i < st.n; i++) site.add(st.axis === 'y' ? boxAt(st.c0, st.a0 + i * run, st.c1 - st.c0, st.a1 - st.a0 - i * run, z0 + i * rise, rise, M_PAVE) : boxAt(st.a0 + i * run, st.c0, st.a1 - st.a0 - i * run, st.c1 - st.c0, z0 + i * rise, rise, M_PAVE)) });
  }
  site.add(boxAt(S.pool[0] - 400, S.pool[1] - 400, S.pool[2] - S.pool[0] + 800, S.pool[3] - S.pool[1] + 800, 0, 0.06, M_PAVE));
  site.add(boxAt(S.pool[0] + 150, S.pool[1] + 150, S.pool[2] - S.pool[0] - 300, S.pool[3] - S.pool[1] - 300, 0.05, 0.02, M_WATER, false));
  site.add(boxAt(13600, -9400, 10700, 1850, 0, 0.05, M_PAVE));
  const park = boxAt(S.parking[0], S.parking[1], S.parking[2] - S.parking[0], S.parking[3] - S.parking[1], 0, 2.7, M_WALL); site.add(park);
  site.add(boxAt(S.parking[0], S.parking[1], S.parking[2] - S.parking[0], S.parking[3] - S.parking[1], 2.7, 0.12, deckMat()));
  [[S.parking[0], S.parking[1], S.parking[2] - S.parking[0], 150], [S.parking[0], S.parking[3] - 150, S.parking[2] - S.parking[0], 150], [S.parking[0], S.parking[1], 150, S.parking[3] - S.parking[1]], [S.parking[2] - 150, S.parking[1], 150, S.parking[3] - S.parking[1]]].forEach(f => site.add(boxAt(f[0], f[1], f[2], f[3], 2.7, 1.0, M_WALL)));
  // fence
  const P0 = S.plot; [[P0[0], P0[1], P0[2] - P0[0], 200], [P0[0], P0[3] - 200, P0[2] - P0[0], 200], [P0[0], P0[1], 200, P0[3] - P0[1]], [P0[2] - 200, P0[1], 200, P0[3] - P0[1]]].forEach(f => site.add(boxAt(f[0], f[1], f[2], f[3], 0, 1.9, M_WALL)));
  // trees: cypress along east fence, olives
  for (let y = -21500; y < -5400; y += 1400) { const c = new T.Mesh(new T.ConeGeometry(0.45, 4.2, 10), M_LEAF); c.position.set(X(34650), 2.1, Z(y)); c.castShadow = true; site.add(c) }
  [].forEach(p => { const t = new T.Mesh(new T.SphereGeometry(1.1, 16, 12), M_LEAF); t.position.set(X(p[0]), 2.2, Z(p[1])); t.scale.y = 0.8; t.castShadow = true; site.add(t); site.add(cyl(p[0], p[1], 80, 0, 1.4, M_WOOD, 8)) });

  /* ---------- floors ---------- */
  const levels = {}, lights = [], glass = [];
  const capMats = (side) => [M_CUT, side];
  ['cokol', 'etazh1', 'etazh2'].forEach(k => {
    const F = M[k], y0 = LV[k], g = new T.Group(); g.userData.base = y0; levels[k] = g; scene.add(g);
    const slab = k === 'etazh1' ? M.etazh2.enc : F.enc;
    g.add(prism(slab, y0 - SL, SL, [M_SLAB, M_SLAB]));
    F.foot.forEach(p => g.add(prism(p, y0 - 0.02, 0.02, [M_SLAB, M_SLAB], false)));
    F.rooms.forEach(r => { const fm = new T.MeshStandardMaterial({ map: FLOOR[r.mat] || stone, roughness: r.mat === 'tile' || r.mat === 'chess' ? 0.35 : 0.7 }); g.add(prism(r.poly, y0, 0.015, [fm, fm], false)) });
    const wg = new T.Group(); wg.position.y = y0; g.add(wg); g.userData.walls = wg;
    const WHk = WHL[k];
    F.walls.forEach(p => wg.add(prism(p, 0, WHk, capMats(M_WALL))));
    (F.skin || []).forEach(b => wg.add(boxAt(b[0], b[1], b[2], b[3], b[4], b[5], M_WALL)));
    (F.skinGlass || []).forEach(b => { const gw = b[2] > b[3]; const gl = boxAt(b[0] + (gw ? 0 : b[2] / 2 - 15), b[1] + (gw ? b[3] / 2 - 15 : 0), gw ? b[2] : 30, gw ? 30 : b[3], b[4], b[5], M_GLASS, false); glass.push(gl); wg.add(gl) });
    F.cols.forEach(p => wg.add(prism(p, 0, WHk, capMats(M_WHITE))));
    F.open.forEach(o => {
      const lin = Math.min(o.ext ? 2.75 : 2.35, WHk - 0.3);
      wg.add(boxAt(o.x, o.y, o.w, o.d, lin, WHk - lin, M_WALL));
      if (o.ext) { const gl = boxAt(o.x + (o.w > o.d ? 0 : o.w / 2 - 15), o.y + (o.w > o.d ? o.d / 2 - 15 : 0), o.w > o.d ? o.w : 30, o.w > o.d ? 30 : o.d, 0, lin, M_GLASS, false); glass.push(gl); wg.add(gl) }
    });
    // furniture
    F.furn.forEach(f => {
      const t = f.t, ya = y0 + (f.z || 0);
      if (t === 'rug' || t === 'rrug') { g.add(t === 'rug' ? boxAt(f.x, f.y, f.w, f.d, ya + 0.015, 0.012, M_RUG, false) : cyl(f.cx, f.cy, f.r, ya + 0.015, 0.012, M_RUG)); return }
      if (t === 'sofa') {
        g.add(boxAt(f.x, f.y, f.w, f.d, ya, 0.42, M_FAB));
        const b = f.back, th = 220;
        const bx = b === 'W' ? [f.x, f.y, th, f.d] : b === 'E' ? [f.x + f.w - th, f.y, th, f.d] : b === 'N' ? [f.x, f.y + f.d - th, f.w, th] : [f.x, f.y, f.w, th];
        g.add(boxAt(bx[0], bx[1], bx[2], bx[3], ya, 0.82, M_FAB2)); return
      }
      if (t === 'bed') {
        g.add(boxAt(f.x, f.y, f.w, f.d, ya, 0.32, M_WOOD)); g.add(boxAt(f.x + 40, f.y + 40, f.w - 80, f.d - 80, ya + 0.32, 0.2, M_WHITE));
        const hb = 130, b = f.head, hx = b === 'W' ? [f.x - 40, f.y, hb, f.d] : b === 'E' ? [f.x + f.w - hb + 40, f.y, hb, f.d] : b === 'N' ? [f.x, f.y + f.d - hb + 40, f.w, hb] : [f.x, f.y - 40, f.w, hb];
        g.add(boxAt(hx[0], hx[1], hx[2], hx[3], ya, 1.15, M_FAB2));
        const blanket = b === 'S' ? [f.x + 20, f.y + f.d * 0.42, f.w - 40, f.d * 0.58 - 20] : b === 'N' ? [f.x + 20, f.y + 20, f.w - 40, f.d * 0.58] : b === 'W' ? [f.x + f.w * 0.42, f.y + 20, f.w * 0.58 - 20, f.d - 40] : [f.x + 20, f.y + 20, f.w * 0.58, f.d - 40];
        g.add(boxAt(blanket[0], blanket[1], blanket[2], blanket[3], ya + 0.52, 0.05, M_FAB2, false)); return
      }
      if (t === 'chair') { const o = new T.Group(); const s = new T.Mesh(new T.BoxGeometry(0.46, 0.46, 0.46), M_FAB); s.position.y = 0.23; const bk = new T.Mesh(new T.BoxGeometry(0.46, 0.5, 0.08), M_FAB2); bk.position.set(0, 0.7, -0.19); o.add(s, bk); o.children.forEach(c => { c.castShadow = true }); o.position.set(X(f.cx), ya, Z(f.cy)); o.rotation.y = -(f.ang || 0) * Math.PI / 180; g.add(o); return }
      if (t === 'arm') {
        const o = new T.Group(), w = f.r * 2 / 1000, mm = f.round ? M_BURG : M_FAB;
        if (f.round) { const s = new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, 0.42, 28), mm); s.position.y = 0.21; const bk = new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, 0.75, 28, 1, true, Math.PI * 0.55, Math.PI * 0.9), mm); bk.position.y = 0.375; bk.material = mm.clone(); bk.material.side = T.DoubleSide; o.add(s, bk) }
        else { const s = new T.Mesh(new T.BoxGeometry(w, 0.42, w * 0.95), mm); s.position.y = 0.21; const bk = new T.Mesh(new T.BoxGeometry(w, 0.78, 0.16), M_FAB2); bk.position.set(0, 0.39, -w * 0.4); o.add(s, bk) }
        o.children.forEach(c => { c.castShadow = true }); o.position.set(X(f.cx), ya, Z(f.cy)); o.rotation.y = -(f.ang || 0) * Math.PI / 180; g.add(o); return
      }
      if (t === 'table') { g.add(boxAt(f.x, f.y, f.w, f.d, ya + 0.71, 0.04, f.col && f.col[0] > 0.9 ? M_WHITE : M_WOOD)); g.add(boxAt(f.x + f.w * 0.3, f.y + f.d * 0.3, f.w * 0.4, f.d * 0.4, ya, 0.71, M_DARK)); return }
      if (t === 'rtable') { const top = f.col && f.col[0] < 0.5 ? M_DARK : f.col && f.col[0] > 0.9 ? M_WHITE : M_WOOD; const h = f.r > 300 ? 0.75 : 0.5; g.add(cyl(f.cx, f.cy, f.r, ya + h - 0.04, 0.04, top)); g.add(cyl(f.cx, f.cy, 60, ya, h - 0.04, M_DARK, 12)); return }
      if (t === 'plant') { g.add(cyl(f.cx, f.cy, f.r * 0.8, ya, 0.45, M_POT)); const s = new T.Mesh(new T.SphereGeometry(f.r * 1.5 / 1000, 12, 10), M_LEAF); s.position.set(X(f.cx), ya + 0.45 + f.r * 1.2 / 1000, Z(f.cy)); s.castShadow = true; g.add(s); if (f.tree) { g.add(cyl(f.cx, f.cy, 35, ya + 0.45, 0.8, M_WOOD, 8)); s.position.y = ya + 1.55; s.scale.set(1, 1.1, 1) } return }
      if (t === 'counter') { g.add(boxAt(f.x, f.y, f.w, f.d, ya, 0.9, mat('#a9b4a0'))); g.add(boxAt(f.x, f.y, f.w, f.d, ya + 0.9, 0.04, M_WHITE)); return }
      if (t === 'wardrobe') { g.add(boxAt(f.x, f.y, f.w, f.d, ya, 2.3, M_WHITE)); return }
      if (t === 'tv') { g.add(boxAt(f.x, f.y, f.w, f.d, ya + 1.0, 0.75, M_DARK)); return }
      if (t === 'cyl') { const h = f.r > 200 ? 1.5 : 0.8; const c = f.col; g.add(cyl(f.cx, f.cy, f.r, ya, h, mat(c ? `rgb(${c.map(v => Math.round(v * 255)).join(',')})` : '#ddd'))); return }
      if (t === 'box') { const c = f.col, m = c ? mat(`rgb(${c.map(v => Math.round(v * 255)).join(',')})`) : M_FAB; g.add(boxAt(f.x, f.y, f.w, f.d, ya, f.h || 0.8, m)); return }
    });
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
    // room lights (evening)
    F.rooms.forEach(r => {
      if (!r.name || r.mat === 'deck') return;
      const L = new T.PointLight('#ffc98a', 0, 9, 1.6); L.position.set(X(r.lx), y0 + 2.7, Z(r.ly)); g.add(L); lights.push(L);
      const bulb = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), new T.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffcc88', emissiveIntensity: 0 })); bulb.position.copy(L.position); g.add(bulb); L.userData.bulb = bulb;
    });
    g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(x => x.clone()) : o.material.clone(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => { mm.userData.op = mm.opacity }) } });
  });
  // roof + parapet + cornices
  const roof = new T.Group(); scene.add(roof); roof.userData.base = 2 * FH;
  roof.add(prism(M.etazh2.enc, 2 * FH - SL, SL + 0.05, [M_SLAB, M_WALL]));
  roof.add(prism(M.etazh2.enc, 2 * FH, 0.06, [new T.MeshStandardMaterial({ map: gravel, roughness: 1 }), M_WALL], false));
  M.etazh1.cornice.forEach(p => levels.etazh1.add(prism(p, FH - SL - 0.05, 0.4, [M_WHITE, M_WHITE])));
  M.etazh2.cornice.forEach(p => roof.add(prism(p, 2 * FH - SL - 0.05, 0.45, [M_WHITE, M_WHITE])));
  M.parapet.forEach(p => roof.add(prism(p, 2 * FH, 0.75, [M_WHITE, M_WALL])));
  roof.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(x => x.clone()) : o.material.clone() } });
  levels.roof = roof;

  /* ---------- light ---------- */
  const hemi = new T.HemisphereLight('#fff8ee', '#b9ae9b', 0.75); scene.add(hemi);
  const sun = new T.DirectionalLight('#fff1dc', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun); scene.add(sun.target);
  const DAY = new T.Color('#f2ede4'), NIGHT = new T.Color('#1a2229');
  let tod = 0;
  function setTime(t) {
    tod = t; const a = 0.6 + t * 2.0;
    sun.position.set(Math.cos(a) * 40, 10 + Math.sin(Math.PI * (1 - t)) * 30 * (1 - t) + 4, 25 - t * 20);
    sun.intensity = 2.3 * Math.pow(1 - t, 1.3) + 0.05;
    sun.color.setHSL(0.09 - t * 0.04, 0.7, 0.85 - t * 0.25);
    hemi.intensity = 0.8 - t * 0.6; hemi.color.setHSL(0.1 + t * 0.5, 0.5, 0.92 - t * 0.5);
    const bg = DAY.clone().lerp(NIGHT, t); scene.background = bg; ss.material.color.copy(new T.Color('#e9e3d8').lerp(new T.Color('#151b20'), t));
    M_GROUND.color.setScalar(1 - t * 0.75);
    const on = Math.max(0, (t - 0.45) / 0.55);
    lights.forEach(L => { L.intensity = on * 2.2; L.userData.bulb.material.emissiveIntensity = on * 2 });
    scene.traverse(o => { if (o.isMesh && o.material && o.material.type === 'MeshPhysicalMaterial') { o.material.emissive.set('#ffb766'); o.material.emissiveIntensity = on * 0.9; o.material.opacity = 0.28 + on * 0.35 } });
    scene.traverse(o => { if (o.isMesh && o.material === M_WATER || (o.isMesh && o.material && o.material.color && o.material.color.getHexString && o.material.color.getHexString() === '5fb0c2')) { o.material.emissive = new T.Color('#2bc4e0'); o.material.emissiveIntensity = on * 0.9 } });
    renderer.toneMappingExposure = 1.05 - t * 0.15;
  }

  /* ---------- views ---------- */
  const VIEWS = {
    all: { pos: [19, 19, -29], tgt: [-0.5, 1.6, 0.8] },
    sw: { pos: [-21, 22, 23], tgt: [-2.0, -0.5, 0.5] },
    cokol: { pos: [-3.9, 14.4, 9.2], tgt: [-4.2, -3.0, -0.9] },
    etazh1: { pos: [-2, 27, -19], tgt: [0, 0, 1.2] },
    etazh2: { pos: [-2, 30, -19], tgt: [0, 3.9, 1.2] }
  };
  let cur = 'all', anim = null, running = true;
  function levelTargets(k) {
    const order = ['cokol', 'etazh1', 'etazh2', 'roof'], idx = (k === 'all' || k === 'sw') ? 99 : order.indexOf(k);
    return order.map((n, i) => ({ n, lift: i > idx ? 14 + (i - idx) * 4 : 0, op: i > idx ? 0 : 1, cut: i === idx ? 0.72 : 1 }));
  }
  function show(k, instant) {
    cur = k; const v = VIEWS[k], st = { cp: camera.position.clone(), ct: controls.target.clone(), lv: {} };
    const tg = levelTargets(k);
    tg.forEach(t => { const g = levels[t.n]; st.lv[t.n] = { y: g.position.y, op: g.userData.op == null ? 1 : g.userData.op, ty: t.lift, top: t.op, c: g.userData.walls ? g.userData.walls.scale.y : 1, tc: t.cut } });
    site.visible = k !== 'cokol';
    anim = { t0: performance.now(), dur: instant ? 1 : 1500, st, v };
  }
  function setOp(g, op) {
    g.userData.op = op; g.visible = op > 0.01;
    g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { const base = m.userData.op == null ? 1 : m.userData.op; m.transparent = op < 0.999 || base < 1; m.opacity = base * op; m.depthWrite = op > 0.5 }) });
  }
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  /* ---------- hotspots ---------- */
  const hot = [];
  function spots(k) {
    if (k === 'all' || k === 'sw') return [];
    return M[k].labels.map(l => ({ name: l[0], area: l[1], p: new T.Vector3(X(l[2][0]), LV[k] + 1.2, Z(l[2][1])) }));
  }
  function project(list) {
    const w = W(), h = H();
    return list.map(s => { const v = s.p.clone().project(camera); return Object.assign({}, s, { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, xp: (v.x + 1) / 2, yp: (1 - v.y) / 2 }) });
  }

  function frame(now) {
    if (anim) {
      const q = Math.min(1, (now - anim.t0) / anim.dur), e = ease(q);
      camera.position.lerpVectors(anim.st.cp, new T.Vector3(...anim.v.pos), e);
      controls.target.lerpVectors(anim.st.ct, new T.Vector3(...anim.v.tgt), e);
      for (const n in anim.st.lv) { const s = anim.st.lv[n], g = levels[n]; g.position.y = s.y + (s.ty - s.y) * e; setOp(g, s.op + (s.top - s.op) * e); if (g.userData.walls) g.userData.walls.scale.y = s.c + (s.tc - s.c) * e }
      if (q >= 1) anim = null;
    }
    const tg = controls.target; tg.x = Math.max(-11, Math.min(11, tg.x)); tg.z = Math.max(-9, Math.min(9, tg.z)); tg.y = Math.max(-3.5, Math.min(9, tg.y));
    controls.update(); renderer.render(scene, camera);
    if (opts.onFrame) opts.onFrame(project(spots(cur)));
    if (!opts.shot && running) requestAnimationFrame(frame);
  }
  function resize() { camera.aspect = W() / H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H()) }
  new ResizeObserver(resize).observe(el);
  setTime(opts.time || 0); show(opts.view || 'all', true);
  camera.position.set(...VIEWS[opts.view || 'all'].pos); controls.target.set(...VIEWS[opts.view || 'all'].tgt);
  requestAnimationFrame(frame);
  return {
    show, setTime, spots: () => project(spots(cur)),
    renderNow: () => { if (anim) { anim.t0 = -1e9 } frame(performance.now()); return project(spots(cur)) },
    canvas: renderer.domElement,
    pause: () => { running = false },
    resume: () => { if (!running) { running = true; requestAnimationFrame(frame) } },
    view: () => cur
  };
};
