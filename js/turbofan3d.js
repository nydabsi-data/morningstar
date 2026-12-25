/* MORNING STAR - 3D view of "the living turbofan" (loaded by js/turbofan.js when the 3D view is shown).
   Driven by the same engine model, thrust lever, ENG MASTER and sound as the 2D section view.
   Original geometry with the proportions of an A320neo-class high-bypass engine: nacelle with a cutaway quarter,
   spinner, wide-chord fan, guide vanes, booster, HP compressor, annular combustor, HP / LP turbines, shafts and plug.
   three.js 0.160 from a CDN; every mesh is built here from a few profiles. Rotation is drawn slower than real. */
(function () {
  'use strict';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  let threeP = null;
  const loadThree = () => threeP || (threeP = import(THREE_URL).catch((e) => { threeP = null; throw e; }));
  const TAU = Math.PI * 2, LX = 2.8, CUT = Math.PI;        // engine length in nacelle radii; cutaway keeps the back half of the ring (the half facing the camera is open)
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const AX = (x) => (0.5 - x) * LX;                                // x 0 = inlet lip .. 1 = plug tip -> axial (inlet at +)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* smooth curve through points that never overshoots (monotone cubic) */
  function spline(P) {
    const n = P.length, dx = [], m = [], s = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; s[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / s[i - 1] + (dx[i] + 2 * dx[i - 1]) / s[i]);
    return (x) => {
      if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
      let i = 0; while (x > P[i + 1][0]) i++;
      const h = dx[i], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
    };
  }
  /* profile points [r, x] of f between x0 and x1 */
  const run = (f, x0, x1, n) => { const o = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; o.push([f(x), x]); } return o; };

  /* nacelle: smooth lip (half circle), outer cowl and inner wall, read off side views of LEAP / GTF class nacelles */
  const OUT = spline([[0.022, 0.918], [0.06, 0.962], [0.12, 0.988], [0.2, 1], [0.3, 0.996], [0.42, 0.968], [0.52, 0.915], [0.6, 0.85], [0.63, 0.82]]);
  const IN = spline([[0.022, 0.87], [0.06, 0.858], [0.1, 0.866], [0.125, 0.875], [0.16, 0.872], [0.25, 0.862], [0.42, 0.83], [0.63, 0.795]]);
  const LIP = { x: 0.022, r: 0.894, q: 0.024 };
  const lipArc = (a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([LIP.r + LIP.q * Math.sin(a), LIP.x + LIP.q * Math.cos(a)]); } return o; };
  const SPIN = spline([[0.035, 0], [0.045, 0.06], [0.065, 0.125], [0.09, 0.18], [0.12, 0.23], [0.155, 0.266]]);

  /* parts named by the labels: x along the engine, r radius, int = inside (only seen with the cutaway) */
  const LAB = [
    { k: 'Fan', t: 'พัดลม (N1)', x: 0.125, r: 0.66, f: 1.62 },
    { k: 'Spinner', t: 'กรวยหน้า', x: 0.07, r: 0.13, f: 0.9 },
    { k: 'Nacelle', t: 'ฝาครอบเครื่องยนต์', x: 0.3, r: 1.0, f: 0.75 },
    { k: 'LPC', t: 'คอมเพรสเซอร์แรงดันต่ำ', x: 0.257, r: 0.35, int: 1 },
    { k: 'HPC', t: 'คอมเพรสเซอร์แรงดันสูง', x: 0.39, r: 0.33, int: 1 },
    { k: 'Combustor', t: 'ห้องเผาไหม้', x: 0.51, r: 0.34, int: 1 },
    { k: 'HPT', t: 'กังหันแรงดันสูง', x: 0.58, r: 0.33, int: 1 },
    { k: 'LPT', t: 'กังหันแรงดันต่ำ', x: 0.69, r: 0.37, int: 1 },
    { k: 'Bypass duct', t: 'ช่องลมบายพาส', x: 0.46, r: 0.67, int: 1 },
    { k: 'LP shaft (N1)', t: 'เพลาแกนต่ำ', x: 0.7, r: 0.06, int: 1 },
    { k: 'HP shaft (N2)', t: 'เพลาแกนสูง', x: 0.44, r: 0.11, int: 1 },
    { k: 'Exhaust', t: 'ท่อไอเสีย', x: 0.93, r: 0.2, f: 0.5 },
    /* accessory gearbox group: shown when the view is focused on it (ph = angle round the axis, bottom = pi/2) */
    { k: 'Gearbox (AGB)', t: 'กล่องเฟืองขับอุปกรณ์', x: 0.4, r: 0.94, gb: 1, ph: 1.45 },
    { k: 'Starter', t: 'สตาร์ตเตอร์ ใช้ลมจาก APU', x: 0.29, r: 0.905, gb: 1, ph: 1.2 },
    { k: 'Radial drive shaft', t: 'เพลาส่งกำลังจากแกน N2', x: 0.3, r: 0.68, gb: 1, ph: 1.5708 },
    { k: 'Fuel pump · IDG', t: 'ปั๊มน้ำมัน · เครื่องปั่นไฟ', x: 0.5, r: 0.885, gb: 1, ph: 1.62 }
  ];

  function create(el, geo) {
    return loadThree().then((T) => build(T, el, geo));
  }

  function build(T, el, geo) {
    const { hub, coreTip, coreOut, nacIn, ROWS, VANES } = geo;
    const rd = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05;
    rd.outputColorSpace = T.SRGBColorSpace;
    rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
    el.innerHTML = '<div class="tf3-tools"><button type="button" class="gb-b on" data-v="cut">ผ่าครึ่ง</button><button type="button" class="gb-b" data-v="spin">หมุนเอง</button><button type="button" class="gb-b" data-v="home">มุมเริ่มต้น</button><button type="button" class="gb-b" data-v="in" aria-label="ซูมเข้า">+</button><button type="button" class="gb-b" data-v="out" aria-label="ซูมออก">−</button></div>' +
      '<div class="tf3-lab"><svg></svg></div><small class="tf3-hint">ลากเพื่อหมุนรอบเครื่องยนต์ · ลูกกลิ้ง / ถ่างนิ้วเพื่อซูม</small>';
    el.insertBefore(rd.domElement, el.firstChild);
    const cv = rd.domElement; cv.className = 'tf3-cv';
    const labBox = el.querySelector('.tf3-lab'), svg = labBox.querySelector('svg');
    const keep = [];
    const K = (x) => { keep.push(x); return x; };

    /* ---------- scene, studio lighting and a soft environment for reflections ---------- */
    const sc = new T.Scene();
    const cam = new T.PerspectiveCamera(30, 1.6, 0.05, 80);
    const env = new T.Scene();
    const sg = new T.SphereGeometry(30, 48, 24), col = [];
    const cTop = new T.Color(0xEAF1FF), cHor = new T.Color(0x8FA2BE), cLow = new T.Color(0x151B26);
    for (let i = 0; i < sg.attributes.position.count; i++) { const y = sg.attributes.position.getY(i) / 30, c = y > 0 ? cHor.clone().lerp(cTop, Math.pow(y, 0.7)) : cHor.clone().lerp(cLow, Math.min(1, -y * 2.2)); col.push(c.r, c.g, c.b); }
    sg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    env.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    [[8, 9, 6, 9, 4], [-10, 5, -4, 6, 3], [2, 12, -8, 12, 2]].forEach((b) => { const p = new T.Mesh(new T.PlaneGeometry(b[3], b[4]), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })); p.position.set(b[0], b[1], b[2]); p.lookAt(0, 0, 0); env.add(p); });   // softboxes = highlights on the paint
    const pm = new T.PMREMGenerator(rd); sc.environment = pm.fromScene(env, 0.02).texture; pm.dispose();
    env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    sc.add(new T.HemisphereLight(0xDDE8FF, 0x1C2638, 0.55));
    const key = new T.DirectionalLight(0xFFFFFF, 2.4); key.position.set(4, 7, 6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 25 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
    sc.add(key);
    const rim = new T.DirectionalLight(0x9CC3FF, 1.2); rim.position.set(-6, 3, -5); sc.add(rim);
    const fill = new T.DirectionalLight(0xFFE6CC, 0.45); fill.position.set(3, -4, 4); sc.add(fill);
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), K(new T.ShadowMaterial({ opacity: 0.32 })));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.22; floor.receiveShadow = true; sc.add(floor);

    /* ---------- textures (painted on canvases) ---------- */
    const canvasTex = (w, h, paint, srgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb !== false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return K(t); };
    /* cowl paint: seams between inlet cowl / fan cowl / thrust reverser, rows of fasteners, latches under the fan cowl */
    const vOf = (x) => (x - 0.06) / 0.57;
    const cowlTex = canvasTex(2048, 512, (g, W, H) => {
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#EEF1F5'); bg.addColorStop(1, '#F6F8FA'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      const yv = (x) => (1 - vOf(x)) * H;
      [0.118, 0.4].forEach((x) => {
        const y = yv(x); g.fillStyle = 'rgba(64,72,86,.55)'; g.fillRect(0, y - 1.2, W, 2.4);
        g.fillStyle = 'rgba(120,130,145,.55)'; for (let u = 6; u < W; u += 16) { g.beginPath(); g.arc(u, y - 6, 1.6, 0, TAU); g.arc(u + 8, y + 6, 1.6, 0, TAU); g.fill(); }
      });
      g.fillStyle = 'rgba(64,72,86,.5)'; [0.25, 0.75].forEach((u) => g.fillRect(u * W - 1, yv(0.4), 2, yv(0.118) - yv(0.4)));   // fan cowl split lines (bottom, top)
      g.fillStyle = 'rgba(160,168,180,.9)'; g.strokeStyle = 'rgba(70,78,92,.6)'; g.lineWidth = 1.5;
      [0.17, 0.25, 0.33].forEach((x) => { const y = yv(x); g.beginPath(); g.rect(0.25 * W - 30, y - 7, 60, 14); g.fill(); g.stroke(); });   // latches
      g.fillStyle = 'rgba(64,72,86,.35)'; for (let u = 0; u < W; u += W / 12) g.fillRect(u, yv(0.62), 1.5, yv(0.4) - yv(0.62));   // reverser cascade panel lines
    });
    const linerTex = canvasTex(256, 256, (g, W, H) => {
      g.fillStyle = '#3C424B'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(12,14,18,.75)';
      for (let y = 4; y < H; y += 8) for (let x = (y / 8 % 2) * 4 + 2; x < W; x += 8) { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }
    });
    linerTex.wrapS = linerTex.wrapT = T.RepeatWrapping; linerTex.repeat.set(48, 2);
    /* spinner: dark cone with the white spiral painted on it (a real visual cue that the fan is turning) */
    const spinTex = canvasTex(512, 256, (g, W, H) => {
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#454A53'); bg.addColorStop(1, '#23262C'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#F4F6F9'; g.lineCap = 'round';
      [-2 * W, -W, 0, W].forEach((o) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const v = i / 90; g.lineTo(o + (0.05 + 1.5 * v) * W, (1 - v) * H); } g.lineWidth = 26; g.stroke(); });   // about 1.5 turns from tip to base
    });
    const dotTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    const plumeTex = canvasTex(128, 256, (g, W, H) => {
      for (let x = 0; x < W; x++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(x * 0.37) * Math.sin(x * 0.11 + 1)); for (let y = 0; y < H; y += 2) { g.fillStyle = 'rgba(255,255,255,' + (a * (0.6 + 0.4 * Math.sin(y * TAU / 64 * 2 + x))).toFixed(3) + ')'; g.fillRect(x, y, 1, 2); } }
    });
    plumeTex.wrapS = plumeTex.wrapT = T.RepeatWrapping;
    const blurTex = canvasTex(256, 256, (g) => {
      for (let i = 0; i < 18; i++) { const a = i * TAU / 18; g.fillStyle = 'rgba(190,198,210,.16)'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, a, a + 0.22); g.fill(); }
      const r = g.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, 'rgba(170,180,195,0)'); r.addColorStop(0.42, 'rgba(170,180,195,.35)'); r.addColorStop(0.95, 'rgba(200,208,220,.5)'); r.addColorStop(1, 'rgba(200,208,220,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    });

    /* ---------- materials ---------- */
    const DS = T.DoubleSide;
    const M = {
      cowl: new T.MeshPhysicalMaterial({ color: 0xffffff, map: cowlTex, roughness: 0.3, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.12, side: DS }),
      lip: new T.MeshStandardMaterial({ color: 0xD9DEE5, metalness: 0.95, roughness: 0.18, side: DS }),
      liner: new T.MeshStandardMaterial({ color: 0xffffff, map: linerTex, metalness: 0.35, roughness: 0.75, side: DS }),
      duct: new T.MeshStandardMaterial({ color: 0x9AA3AF, metalness: 0.55, roughness: 0.42, side: DS }),
      cap: new T.MeshStandardMaterial({ color: 0xFFB38A, metalness: 0, roughness: 0.62, side: DS }),
      core: new T.MeshPhysicalMaterial({ color: 0xC3CAD3, metalness: 0.35, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3, side: DS }),
      noz: new T.MeshStandardMaterial({ color: 0xB9AB98, metalness: 0.9, roughness: 0.3, side: DS }),
      casing: new T.MeshStandardMaterial({ color: 0x59606A, metalness: 0.85, roughness: 0.36, side: DS }),
      hub: new T.MeshStandardMaterial({ color: 0x7A828D, metalness: 0.9, roughness: 0.3, side: DS }),
      plug: new T.MeshStandardMaterial({ color: 0x9C8F7E, metalness: 0.85, roughness: 0.34, side: DS }),
      spin: new T.MeshPhysicalMaterial({ map: spinTex, metalness: 0.15, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.1, side: DS }),
      fan: new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.3, side: DS }),
      comp: new T.MeshStandardMaterial({ color: 0xCDD3DB, metalness: 0.95, roughness: 0.24, side: DS }),
      hpt: new T.MeshStandardMaterial({ color: 0xA89C8C, metalness: 0.9, roughness: 0.32, emissive: 0x000000, side: DS }),
      lpt: new T.MeshStandardMaterial({ color: 0xB0A595, metalness: 0.9, roughness: 0.32, emissive: 0x000000, side: DS }),
      vane: new T.MeshStandardMaterial({ color: 0x8E96A1, metalness: 0.85, roughness: 0.4, side: DS }),
      disk: new T.MeshStandardMaterial({ color: 0xA3AAB4, metalness: 0.9, roughness: 0.3, side: DS }),
      liner2: new T.MeshStandardMaterial({ color: 0xA59580, metalness: 0.8, roughness: 0.4, emissive: 0x000000, side: DS }),
      lp: new T.MeshStandardMaterial({ color: 0x7DB3FF, metalness: 0.35, roughness: 0.35 }),
      hp: new T.MeshStandardMaterial({ color: 0xFFA970, metalness: 0.35, roughness: 0.35 }),
      pylon: new T.MeshPhysicalMaterial({ color: 0xE6EAF0, metalness: 0.1, roughness: 0.35, clearcoat: 0.6 }),
      flame: new T.MeshBasicMaterial({ color: 0xFF8A3D, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: DS }),
      flame2: new T.MeshBasicMaterial({ color: 0xFFD98A, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: DS }),
      plumeC: new T.MeshBasicMaterial({ color: 0xFF9A5A, map: plumeTex, vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: DS }),
      plumeB: new T.MeshBasicMaterial({ color: 0x9CC8FF, map: plumeTex.clone(), vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: DS }),
      blur: new T.MeshBasicMaterial({ map: blurTex, transparent: true, opacity: 0, depthWrite: false, side: DS })
    };
    M.plumeB.map.needsUpdate = true; keep.push(M.plumeB.map);
    Object.values(M).forEach(K);

    /* ---------- geometry helpers ---------- */
    const geoOf = (pos, nor, uv, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); if (!nor) g.computeVertexNormals(); return K(g); };
    /* body of revolution round the engine axis (local y) from profile [r, x]; analytic normals, winding made to agree */
    function revolve(prof, phiLen, segs) {
      const n = prof.length, S = segs || 120, pl = phiLen || TAU, pos = [], nor = [], uv = [], idx = [];
      const len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], (prof[i][1] - prof[i - 1][1]) * LX));
      const tot = len[n - 1] || 1;
      const n2 = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], dr = b[0] - a[0], dy = AX(b[1]) - AX(a[1]), l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
      for (let i = 0; i < n; i++) for (let j = 0; j <= S; j++) {
        const f = pl * j / S, s = Math.sin(f), c = Math.cos(f), r = prof[i][0];
        pos.push(r * s, AX(prof[i][1]), r * c); nor.push(n2[i][0] * s, n2[i][1], n2[i][0] * c); uv.push(f / TAU, len[i] / tot);
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + 1, c = a + S + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      for (let i = 0; i < n - 1; i++) {   // flip the winding if it disagrees with the normals
        const a = i * (S + 1) + (S >> 1), b = a + 1, c = a + S + 1, P = (k) => new T.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
        const cr = P(c).sub(P(a)).cross(P(b).sub(P(a)));
        if (cr.lengthSq() < 1e-12) continue;
        if (cr.dot(new T.Vector3(nor[a * 3], nor[a * 3 + 1], nor[a * 3 + 2])) < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; }
        break;
      }
      return geoOf(pos, nor, uv, idx);
    }
    /* flat cut face of a closed profile, standing in the plane at angle phi */
    function capMesh(loop, phi, mat) {
      const sh = new T.Shape(loop.map((p) => new T.Vector2(p[0], AX(p[1]))));
      const m = new T.Mesh(K(new T.ShapeGeometry(sh, 2)), mat); m.rotation.y = phi - Math.PI / 2; m.castShadow = m.receiveShadow = true; return m;
    }
    /* twisted, cambered blade with thickness: span r0..r1, chord along the stagger angle, wrapped round the cylinder */
    function bladeGeo(o) {
      const NS = o.NS || 8, NC = o.NC || 10, pos = [], col = [], idx = [];
      for (let sd = 0; sd < 2; sd++) for (let i = 0; i <= NS; i++) {
        const s = i / NS, r = o.r0 + (o.r1 - o.r0) * s, b = o.st0 + (o.st1 - o.st0) * s, c = o.ch0 + (o.ch1 - o.ch0) * s;
        for (let k = 0; k <= NC; k++) {
          const u = k / NC, a = (u - 0.5) * c, q = o.cam * c * 4 * u * (1 - u) + (sd ? -1 : 1) * o.th * c * 1.3 * Math.sqrt(u) * (1 - u);
          const tg = a * Math.sin(b) + q * Math.cos(b) + (o.le || 0) * s * s, ax = o.y - a * Math.cos(b) + q * Math.sin(b) - (o.sw || 0) * s * s * (0.6 + u * 0.4);
          const an = tg / r; pos.push(r * Math.sin(an), ax, r * Math.cos(an));
          if (o.col) { const cc = o.col(u, s); col.push(cc[0], cc[1], cc[2]); }
        }
      }
      const W = NC + 1, S = (NS + 1) * W;
      for (let sd = 0; sd < 2; sd++) for (let i = 0; i < NS; i++) for (let k = 0; k < NC; k++) { const a = sd * S + i * W + k, b = a + 1, c = a + W, d = c + 1; if (sd) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
      const t0 = NS * W, t1 = S + NS * W;
      for (let k = 0; k < NC; k++) idx.push(t0 + k, t0 + k + 1, t1 + k, t0 + k + 1, t1 + k + 1, t1 + k);
      const g = geoOf(pos, null, null, idx);
      if (o.col) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      return g;
    }
    const ring = (g, mat, n, parent, cast) => {
      const im = new T.InstancedMesh(g, mat, n), m4 = new T.Matrix4();
      for (let j = 0; j < n; j++) { m4.makeRotationY(j * TAU / n); im.setMatrixAt(j, m4); }
      im.castShadow = cast !== false; im.receiveShadow = true; parent.add(im); return im;
    };
    const mesh = (g, mat, parent) => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

    /* ---------- the engine (built along local y, turned so the axis lies along world x, inlet to the left after the mirror below) ---------- */
    /* mirrored left-right so the inlet faces left and the cut-open quarter sits on the right of the view */
    const eng = new T.Group(), flip = new T.Group(); eng.rotation.z = -Math.PI / 2; flip.scale.x = -1; flip.add(eng); sc.add(flip);
    const lp = new T.Group(), hp = new T.Group(), shell = new T.Group(); eng.add(lp, hp, shell);
    const outPts = run(OUT, LIP.x, 0.63, 60), inPts = run(IN, LIP.x, 0.63, 60);
    const nacLoop = outPts.concat([[0.795, 0.63]], inPts.slice().reverse(), lipArc(270, 90, 18).slice(1, -1));
    const coreLoop = run(coreOut, 0.215, 0.86, 70).concat(run(coreTip, 0.86, 0.215, 70).slice(1));
    const hubLoop = run(hub, 0.155, 0.8, 70).concat(run((x) => Math.max(0.15, hub(x) - 0.03), 0.8, 0.155, 70).slice(1));
    const combLoop = [], flameLoop = [], flame2Loop = [];
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * TAU, ca = Math.cos(a), sa = Math.sin(a), pw = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.55);
      combLoop.push([0.338 + 0.052 * pw(sa), 0.512 + 0.038 * pw(ca)]);
      flameLoop.push([0.338 + 0.036 * pw(sa), 0.516 + 0.03 * pw(ca)]);
      flame2Loop.push([0.338 + 0.02 * pw(sa), 0.508 + 0.016 * pw(ca)]);
    }
    function buildShell(cut) {
      shell.children.slice().forEach((c) => shell.remove(c));
      const pl = cut ? CUT : TAU; shell.rotation.y = cut ? Math.PI / 2 : 0;   // kept half runs from the bottom round the back to the top
      mesh(revolve(run(OUT, 0.06, LIP.x, 6).concat(lipArc(90, 270, 24).slice(1, -1), run(IN, LIP.x, 0.06, 6)), pl), M.lip, shell);
      mesh(revolve(run(OUT, 0.06, 0.63, 70), pl), M.cowl, shell);
      mesh(revolve([[0.82, 0.63], [0.795, 0.63]], pl), M.duct, shell);
      mesh(revolve(run(IN, 0.06, 0.108, 8), pl), M.liner, shell);
      mesh(revolve(run(IN, 0.108, 0.63, 60), pl), M.duct, shell);
      mesh(revolve(run(coreOut, 0.215, 0.63, 50), pl), M.duct, shell);
      mesh(revolve(run(coreOut, 0.63, 0.77, 20), pl), M.core, shell);
      mesh(revolve(run(coreOut, 0.77, 0.86, 14), pl), M.noz, shell);
      mesh(revolve([[0.37, 0.86], [0.35, 0.86]], pl), M.noz, shell);
      mesh(revolve(run(coreTip, 0.215, 0.86, 90), pl), M.casing, shell);
      mesh(revolve(run(hub, 0.155, 0.8, 90), pl), M.hub, shell);
      mesh(revolve(run((x) => Math.max(0.15, hub(x) - 0.03), 0.155, 0.8, 60), pl), M.hub, shell);
      const cb = mesh(revolve(combLoop, pl, 96), M.liner2, shell); cb.castShadow = false;
      if (cut) [0, CUT].forEach((f) => { shell.add(capMesh(nacLoop, f, M.cap)); shell.add(capMesh(coreLoop, f, M.cap)); shell.add(capMesh(hubLoop, f, M.cap)); });
    }
    /* parts that are never cut: plug, flame, spinner, shafts, blades, disks, vanes */
    mesh(revolve(run(hub, 0.8, 0.985, 30).concat([[0, 0.985]]), TAU, 96), M.plug, eng);
    const fl1 = new T.Mesh(revolve(flameLoop, TAU, 96), M.flame), fl2 = new T.Mesh(revolve(flame2Loop, TAU, 96), M.flame2); fl1.renderOrder = fl2.renderOrder = 2; eng.add(fl1, fl2);
    const spinner = mesh(revolve(run(SPIN, 0.035, 0.155, 30), TAU, 96), M.spin, lp);
    mesh(revolve([[0.266, 0.155], [0.272, 0.19], [0.276, 0.215]], TAU, 96), M.hub, lp);   // fan disk rim
    const shaftL = mesh(K(new T.CylinderGeometry(0.055, 0.055, (0.82 - 0.13) * LX, 32)), M.lp, lp); shaftL.position.y = AX((0.82 + 0.13) / 2);
    const shaftH = mesh(K(new T.CylinderGeometry(0.112, 0.112, (0.6 - 0.3) * LX, 40, 1, true)), M.hp, hp); shaftH.position.y = AX(0.45);
    mesh(K(new T.RingGeometry(0.06, 0.112, 40)), M.hp, hp).rotation.x = -Math.PI / 2;   // (tiny end ring keeps the HP tube from looking hollow at the cut)
    hp.children[hp.children.length - 1].position.y = AX(0.3);
    /* fan: 18 wide-chord swept blades, carbon-grey with a bright metal leading edge */
    const fanG = bladeGeo({ r0: 0.235, r1: 0.866, y: AX(0.125), ch0: 0.15, ch1: 0.4, st0: 0.45, st1: 1.12, cam: 0.07, th: 0.05, sw: 0.05, le: 0.06, NS: 16, NC: 18,
      col: (u, s) => (u < 0.07 ? [0.82, 0.84, 0.88] : [0.22 + 0.06 * s, 0.25 + 0.06 * s, 0.31 + 0.07 * s]) });
    ring(fanG, M.fan, 18, lp);
    const blurDisc = new T.Mesh(K(new T.RingGeometry(0.26, 0.87, 96)), M.blur); blurDisc.rotation.x = -Math.PI / 2; blurDisc.position.y = AX(0.108); blurDisc.renderOrder = 3; lp.add(blurDisc);
    /* rotor rows (booster, HPC, HPT, LPT) with their disks; stator vanes between them stand still */
    ROWS.forEach((R) => {
      if (R.fan) return;
      const turb = R.x > 0.55, y = AX(R.x), ch = R.w * LX * (turb ? 1.15 : 1.25);
      const g = turb ? bladeGeo({ r0: R.r0, r1: R.r1, y, ch0: ch, ch1: ch * 0.95, st0: -0.35, st1: -0.55, cam: -0.22, th: 0.16, NS: 4, NC: 8 })
        : bladeGeo({ r0: R.r0, r1: R.r1, y, ch0: ch * 1.05, ch1: ch, st0: 0.62, st1: 0.86, cam: 0.08, th: 0.08, NS: 4, NC: 8 });
      const n = R.x < 0.3 ? 40 : R.x < 0.5 ? 48 : R.x < 0.61 ? 44 : 64;
      ring(g, R.x > 0.61 ? M.lpt : turb ? M.hpt : M.comp, n, R.sp === 1 ? lp : hp);
      const bore = R.sp === 1 ? 0.08 : 0.125, w = R.w * LX * 0.3, hr = hub(R.x) - 0.03;
      mesh(revolve([[bore, R.x - w / LX], [hr, R.x - w / LX * 0.6], [hr, R.x + w / LX * 0.6], [bore, R.x + w / LX], [bore, R.x - w / LX]], TAU, 64), M.disk, R.sp === 1 ? lp : hp);
    });
    VANES.forEach((x) => {
      const turb = x > 0.55, r0 = hub(x) + 0.004, r1 = coreTip(x) - 0.004, ch = (turb ? 0.014 : 0.009) * LX;
      ring(bladeGeo({ r0, r1, y: AX(x), ch0: ch, ch1: ch, st0: turb ? 0.6 : -0.45, st1: turb ? 0.7 : -0.5, cam: turb ? 0.2 : -0.06, th: 0.1, NS: 3, NC: 6 }), M.vane, x < 0.5 ? 48 : 40, eng, false);
    });
    /* outlet guide vanes in the bypass duct + the struts that hold the core */
    ring(bladeGeo({ r0: coreOut(0.3) - 0.01, r1: IN(0.3) + 0.004, y: AX(0.3), ch0: 0.1, ch1: 0.11, st0: -0.12, st1: -0.18, cam: 0.05, th: 0.08, NS: 6, NC: 8 }), M.vane, 40, eng, false);
    /* pylon on top (world coordinates: axial along x, up = y) */
    const py = [[0.26, 0.98], [0.36, 1.14], [0.98, 1.14], [0.94, 1.0], [0.9, 0.47], [0.74, 0.51], [0.63, 0.81], [0.44, 0.97]];
    const pyG = K(new T.ExtrudeGeometry(new T.Shape(py.map((p) => new T.Vector2(AX(p[0]), p[1]))), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 4 }));
    const pylon = new T.Mesh(pyG, M.pylon); pylon.position.z = -0.07; pylon.castShadow = pylon.receiveShadow = true; flip.add(pylon);   // inside the mirror, so it stays on top of the engine, behind the fan
    /* accessory gearbox (AGB) under the fan case, inside the cowl: a curved cast housing, the air starter on its front face,
       fuel pump, oil pump and IDG (generator) on the faces, and the radial drive shaft that takes power off the N2 spool
       through a bypass strut. The cowl turns see-through when the view is focused on it. */
    const gbM = K(new T.MeshStandardMaterial({ color: 0x9C8F7A, metalness: 0.55, roughness: 0.48 }));
    const stM = K(new T.MeshStandardMaterial({ color: 0xC9A15A, metalness: 0.75, roughness: 0.32, emissive: 0x2AA8FF, emissiveIntensity: 0 }));
    const accM = K(new T.MeshStandardMaterial({ color: 0x7E8794, metalness: 0.7, roughness: 0.38 }));
    const agb = new T.Group(); eng.add(agb);
    const gbLoop = [[0.872, 0.33], [0.94, 0.335], [0.94, 0.465], [0.872, 0.47], [0.872, 0.33]], g0 = 1.0, gL = 0.95;
    const gbBody = mesh(revolve(gbLoop, gL, 24), gbM, agb); gbBody.rotation.y = g0;
    [g0, g0 + gL].forEach((f) => { const c = capMesh(gbLoop, f, gbM); agb.add(c); });
    const along = (r, x, ph, len, rad, mat, segs) => {   // cylinder lying along the engine axis at (r, x, angle)
      const m = mesh(K(new T.CylinderGeometry(rad, rad * 0.92, len * LX, segs || 24)), mat, agb);
      m.position.set(r * Math.sin(ph), AX(x), r * Math.cos(ph)); return m;
    };
    const starter = along(0.905, 0.29, 1.2, 0.08, 0.04, stM, 28);
    along(0.905, 0.248, 1.2, 0.012, 0.03, accM);                        // starter air inlet flange
    along(0.9, 0.3, 1.62, 0.06, 0.03, accM);                            // oil pump
    along(0.885, 0.5, 1.62, 0.06, 0.03, accM);                          // fuel pump
    along(0.885, 0.5, 1.28, 0.075, 0.036, accM);                        // IDG
    const rds = mesh(K(new T.CylinderGeometry(0.016, 0.016, 0.39, 14)), accM, agb);
    rds.rotation.z = -Math.PI / 2; rds.position.set(0.675, AX(0.3), 0);   // radial drive shaft (bottom = +x in local space)
    const tgb = mesh(K(new T.BoxGeometry(0.06, 0.05, 0.08)), gbM, agb); tgb.position.set(0.49, AX(0.3), 0);   // transfer gearbox on the core
    /* exhaust plumes: hot core jet and the cool bypass jet, streaky and fading */
    const plumeC = new T.Mesh(revolve([[0.35, 0.86], [0.31, 1.05], [0.26, 1.3], [0.2, 1.7]], TAU, 64), M.plumeC);
    const plumeB = new T.Mesh(revolve([[0.8, 0.63], [0.76, 0.85], [0.7, 1.1], [0.62, 1.45]], TAU, 72), M.plumeB);
    [plumeC, plumeB].forEach((p) => {   // fade in at the nozzle, out downstream (vertex colours, so the scrolling streaks keep the fade fixed)
      const uvs = p.geometry.attributes.uv, c = [];
      for (let i = 0; i < uvs.count; i++) { const v = uvs.getY(i), k = Math.min(1, v / 0.08) * Math.pow(1 - v, 1.8); c.push(k, k, k); }
      p.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3)); p.renderOrder = 4; eng.add(p);
    });
    /* combustor light (lights the inside of the cut casing) */
    const fireL = new T.PointLight(0xFF8A3D, 0, 1.6, 2);
    fireL.position.set(0.338 * Math.sin(1.75 * Math.PI), AX(0.51), 0.338 * Math.cos(1.75 * Math.PI)); eng.add(fireL);

    /* ---------- airflow particles (bypass cool, core heats up after the combustor) ---------- */
    const NP = 560, pts = [], pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3);
    for (let i = 0; i < NP; i++) pts.push({ t: i < 170 ? 1 : 0, x: Math.random() * 1.6 - 0.2, f: Math.random(), a: Math.random() * TAU, v: 0.85 + Math.random() * 0.3 });
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pPos, 3)); pg.setAttribute('color', new T.BufferAttribute(pCol, 3)); K(pg);
    const pMat = K(new T.PointsMaterial({ size: 0.035, map: dotTex, vertexColors: true, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
    const cloud = new T.Points(pg, pMat); cloud.frustumCulled = false; cloud.renderOrder = 5; eng.add(cloud);
    const plumeOut = (x) => 0.35 - (x - 0.86) * 0.2;
    function rOf(p) {
      const x = p.x, f = p.f;
      if (x < 0.215) { const a = x < 0.04 ? 0 : hub(x), o = x < 0 ? 0.86 : nacIn(x), q = p.t ? 0.02 + f * 0.16 : 0.26 + f * 0.72; return a + q * (o - a); }
      if (p.t) { if (x < 0.86) { const a = hub(x), o = coreTip(x); return a + (0.1 + 0.8 * f) * (o - a); } const a = x < 0.985 ? hub(x) : 0, o = Math.max(a + 0.02, plumeOut(x)); return a + (0.08 + 0.84 * f) * (o - a); }
      if (x < 0.63) { const a = coreOut(x), o = nacIn(x); return a + (0.1 + 0.8 * f) * (o - a); }
      const a = x < 0.86 ? coreOut(x) : plumeOut(x) + 0.02, o = 0.78 - (x - 0.63) * 0.12; return a + (0.1 + 0.8 * f) * (o - a);
    }
    const heat = (x, lit) => {
      if (!lit || x < 0.46) { const k = clamp((x - 0.2) / 0.26, 0, 1) * (lit ? 1 : 0.3); return [0.55 + 0.4 * k, 0.75 + 0.15 * k, 1 - 0.35 * k]; }
      if (x < 0.56) return [1, 0.62 - (x - 0.46) * 2.2, 0.25];
      const k = clamp((x - 0.56) / 0.6, 0, 1); return [1, 0.45 + 0.25 * k, 0.25 + 0.35 * k];
    };

    /* ---------- camera, orbit and buttons ---------- */
    const HOME = { yaw: Math.PI - 0.78, pitch: 0.3, zoom: 1 };   // front-left three-quarter view: inlet to the left, cut on the right
    const st = { yaw: HOME.yaw, pitch: HOME.pitch, zoom: 1, spin: false, cut: true, w: 0, h: 0, lab: -1, l1: 0, l2: 0, flash: 0, t: 0, dead: false, tgt: [0.05, 0.1, 0], goal: null, foc: 'whole', xr: 0 };
    buildShell(true);
    /* part picker (left): the camera glides to each part. World x = (x - 0.5) * LX (inlet left); the cut quarter faces +z and up */
    const W0 = (x) => (x - 0.5) * LX;
    const FOCUS = {
      whole: { yaw: HOME.yaw, pitch: 0.3, zoom: 1, tgt: [0.05, 0.1, 0], n: 'ทั้งเครื่อง', d: 'turbofan ขนาด A320neo · อากาศราว 90% ผ่าน bypass อีก 10% เข้าแกนกลาง' },
      fan: { yaw: Math.PI - 0.5, pitch: 0.14, zoom: 2.3, tgt: [W0(0.12), 0, 0], lab: ['Fan', 'Spinner', 'Nacelle', 'Bypass duct', 'LPC'], n: 'Fan', d: 'พัดลมหน้า 18 ใบหมุนด้วยแกน N1 ดันอากาศผ่าน bypass ให้แรงขับส่วนใหญ่' },
      comb: { yaw: Math.PI / 2 + 0.3, pitch: 0.6, zoom: 2.1, tgt: [W0(0.5), 0.2, 0.14], lab: ['Combustor', 'HPC', 'HPT', 'HP shaft (N2)'], n: 'Combustor', d: 'ห้องเผาไหม้รูปวงแหวน ฉีดเชื้อเพลิงผสมอากาศอัด จุดติดแล้วเผาต่อเนื่อง' },
      turb: { yaw: Math.PI / 2 - 0.3, pitch: 0.55, zoom: 2.6, tgt: [W0(0.66), 0.2, 0.16], lab: ['HPT', 'LPT', 'LP shaft (N1)', 'HP shaft (N2)', 'Combustor'], n: 'Turbine', d: 'HPT ร้อนที่สุด ขับ compressor ผ่านแกน N2 · LPT ขับ fan ผ่านแกน N1' },
      noz: { yaw: 0.6, pitch: 0.16, zoom: 2.3, tgt: [W0(0.93), 0, 0], lab: ['Exhaust', 'LPT', 'Bypass duct', 'LP shaft (N1)'], n: 'Nozzle', d: 'ท่อไอเสียและกรวยท้าย เร่งไอร้อนออกด้านหลัง ส่วนลม bypass ออกรอบนอก' },
      gear: { yaw: Math.PI / 2 + 0.3, pitch: -0.38, zoom: 3.2, tgt: [W0(0.4), -0.84, 0.2], lab: ['Gearbox (AGB)', 'Starter', 'Radial drive shaft', 'Fuel pump · IDG'], n: 'Gearbox · Starter', d: 'กล่องเฟืองใต้ฝาครอบรับกำลังจากแกน N2 ขับปั๊มและเครื่องปั่นไฟ · ตอนสตาร์ต ลมจาก APU หมุน starter ย้อนเข้าไปหมุนแกน N2' }
    };
    el.insertAdjacentHTML('afterbegin', '<div class="tf3-focus"><label><span>ดูส่วน</span><select aria-label="เลือกส่วนของเครื่องยนต์">' +
      [['whole', 'Whole · ทั้งเครื่อง'], ['fan', 'Fan · พัดลม'], ['comb', 'Combustor · ห้องเผาไหม้'], ['turb', 'Turbine · กังหัน'], ['noz', 'Nozzle · ท่อไอเสีย'], ['gear', 'Gearbox – Starter']]
        .map((o) => '<option value="' + o[0] + '">' + esc(o[1]) + '</option>').join('') + '</select></label><p></p></div>');
    const sel = el.querySelector('.tf3-focus select'), fNote = el.querySelector('.tf3-focus p');
    function focus(k) {
      const F = FOCUS[k] || FOCUS.whole; st.foc = k; st.spin = false;
      const sb = el.querySelector('[data-v="spin"]'); if (sb) sb.classList.remove('on');
      if (k !== 'whole' && k !== 'gear' && !st.cut) { st.cut = true; buildShell(true); const cb = el.querySelector('[data-v="cut"]'); if (cb) { cb.classList.add('on'); cb.textContent = 'ผ่าครึ่ง'; } }
      /* turn the shortest way round */
      let y = F.yaw; while (y - st.yaw > Math.PI) y -= TAU; while (st.yaw - y > Math.PI) y += TAU;
      st.goal = { yaw: y, pitch: F.pitch, zoom: F.zoom, tgt: F.tgt.slice() };
      fNote.textContent = F.d;
    }
    sel.addEventListener('change', () => focus(sel.value));
    fNote.textContent = FOCUS.whole.d;
    const pts2 = new Map(); let drag = null, pinch = null;
    const gap = () => { const v = [...pts2.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
    cv.addEventListener('pointerdown', (e) => { st.goal = null; pts2.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId); if (pts2.size === 2) { drag = null; pinch = { d: gap(), z: st.zoom }; } else drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; });
    cv.addEventListener('pointermove', (e) => {
      if (!pts2.has(e.pointerId)) return; pts2.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts2.size === 2) { st.zoom = clamp(pinch.z * gap() / (pinch.d || 1), 0.6, 4); return; }
      if (drag) { st.yaw = drag.yaw - (e.clientX - drag.x) * 0.008; st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.006, -0.25, 1.3); }
    });
    const up = (e) => { pts2.delete(e.pointerId); if (pts2.size < 2) pinch = null; if (!pts2.size) drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); st.goal = null; st.zoom = clamp(st.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.6, 4); }, { passive: false });
    el.querySelector('.tf3-tools').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const v = b.dataset.v;
      if (v === 'cut') { st.cut = !st.cut; b.classList.toggle('on', st.cut); b.textContent = st.cut ? 'ผ่าครึ่ง' : 'ปิดฝา'; buildShell(st.cut); }
      if (v === 'spin') { st.spin = !st.spin; b.classList.toggle('on', st.spin); }
      if (v === 'home') { focus('whole'); sel.value = 'whole'; }
      if (v === 'in' || v === 'out') st.goal = null, st.zoom = clamp(st.zoom * (v === 'in' ? 1.25 : 0.8), 0.6, 4);
    });

    function size() {
      const w = Math.max(260, Math.floor(el.clientWidth)), h = Math.round(w * (w < 520 ? 0.8 : 0.56));
      const cz = rd.domElement.clientWidth ? rd.domElement.getBoundingClientRect().width / rd.domElement.clientWidth : 1;   // the lesson's own zoom
      const pr = Math.min(2.5, Math.max(2, (window.devicePixelRatio || 1) * (cz || 1) * 1.25));   // supersampled a little so edges and lettering stay crisp
      if (w === st.w && h === st.h && pr === st.pr) return;
      st.w = w; st.h = h; st.pr = pr; rd.setPixelRatio(pr); rd.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    }

    /* ---------- labels: tag + leader line for each part, placed away from the engine centre ---------- */
    const v3 = new T.Vector3();
    const tags = LAB.map((L) => { const d = document.createElement('div'); d.className = 'tf3-tag'; d.innerHTML = '<b>' + esc(L.k) + '</b><small>' + esc(L.t) + '</small>'; labBox.appendChild(d); return d; });
    function labels(on) {
      labBox.hidden = !on; if (!on) return;
      const W = st.w, H = st.h, cen = new T.Vector3(0, 0, 0).project(cam), cx = (cen.x + 1) / 2 * W, cy = (1 - cen.y) / 2 * H;
      const fb = el.querySelector('.tf3-focus'), top = fb ? fb.offsetTop + fb.offsetHeight + 8 : 74;   // left column starts below the part picker
      const items = [];
      LAB.forEach((L, i) => {
        const tg = tags[i];
        const FL = FOCUS[st.foc] && FOCUS[st.foc].lab;   // a picked part shows only its own labels
        if (FL ? FL.indexOf(L.k) < 0 : L.gb) { tg.style.display = 'none'; return; }
        if (L.int && !st.cut) { tg.style.display = 'none'; return; }
        /* interior parts: point into the middle of the cut quarter; outside parts: the side facing the camera */
        let ph = 1.9 * Math.PI;
        if (L.gb) ph = L.ph; else
        if (!L.int) { const cp = cam.position; ph = Math.atan2(-cp.y, cp.z); }
        v3.set(L.r * Math.sin(ph), AX(L.x), L.r * Math.cos(ph)); eng.localToWorld(v3); v3.project(cam);
        if (v3.z > 1) { tg.style.display = 'none'; return; }
        const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H;
        tg.style.display = '';
        items.push({ i, x, y, w: tg.offsetWidth || 90, h: tg.offsetHeight || 30, tg });
      });
      /* tags stand in two columns beside the engine (left / right of its outline), stacked in the order of their parts */
      let x0 = W, x1 = 0;
      [0, 0.3, 0.63, 0.98].forEach((x) => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8, r = x < 0.7 ? 1 : 0.4; v3.set(r * Math.sin(a), AX(x), r * Math.cos(a)); eng.localToWorld(v3); v3.project(cam); const sx = (v3.x + 1) / 2 * W; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); } });
      [items.filter((it) => it.x < cx), items.filter((it) => it.x >= cx)].forEach((col, side) => {
        col.sort((a, b) => a.y - b.y);
        col.forEach((it) => { it.tx = side ? Math.min(W - it.w - 4, Math.max(x1 + 14, it.x + 24)) : Math.max(4, Math.min(x0 - 14 - it.w, it.x - 24 - it.w)); it.ty = it.y - it.h / 2; });
        let y = side ? 44 : top; col.forEach((it) => { it.ty = Math.max(it.ty, y); y = it.ty + it.h + 5; });
        y = H - 26; for (let i = col.length - 1; i >= 0; i--) { const it = col[i]; it.ty = Math.min(it.ty, y - it.h); y = it.ty - 5; }
      });
      let lines = '';
      items.forEach((it) => {
        it.tx = clamp(it.tx, 4, W - it.w - 4); it.ty = clamp(it.ty, it.tx < W / 2 ? top : 44, H - it.h - 26);
        it.tg.style.transform = 'translate(' + Math.round(it.tx) + 'px,' + Math.round(it.ty) + 'px)';
        const ex = clamp(it.x, it.tx, it.tx + it.w), ey = clamp(it.y, it.ty, it.ty + it.h);
        lines += '<line x1="' + it.x.toFixed(1) + '" y1="' + it.y.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '"/><circle cx="' + it.x.toFixed(1) + '" cy="' + it.y.toFixed(1) + '" r="2.6"/>';
      });
      svg.innerHTML = lines;
    }

    /* ---------- one frame: follow the engine model ---------- */
    const cE = new T.Color();
    function frame(E, dt, labOn, ev) {
      if (st.dead) return;
      size();
      st.t += dt;
      (ev || []).forEach((k) => { if (k === 'lightoff') st.flash = 1; });
      st.flash = Math.max(0, st.flash - dt * 1.6);
      if (st.spin && !drag) st.yaw += dt * 0.22;
      /* spools: slowed visual speed; fan clockwise seen from the front */
      st.l1 += TAU * (E.n1 / 100) * 1.5 * dt; st.l2 += TAU * (E.n2 / 100) * 2.2 * dt;
      lp.rotation.y = -st.l1; hp.rotation.y = -st.l2;
      M.blur.opacity = clamp((E.n1 - 40) / 55, 0, 1) * 0.55;
      /* fire, heat and jets */
      const fl = E.lit ? clamp(E.ff / 4000, 0, 1) : 0, fk = 0.85 + 0.15 * Math.sin(st.t * 31) * Math.sin(st.t * 17 + 1);
      M.flame.opacity = clamp((0.25 + 0.75 * fl) * (E.lit ? 1 : 0) * fk + st.flash * 0.9, 0, 1);
      M.flame2.opacity = clamp((0.2 + 0.8 * fl) * (E.lit ? 1 : 0) * fk * 0.9 + st.flash, 0, 1);
      fireL.intensity = (E.lit ? 0.6 + 2.6 * fl : 0) * fk + st.flash * 4;
      const hot = clamp((E.egt - 350) / 600, 0, 1);
      M.hpt.emissive.copy(cE.setRGB(0.55, 0.12, 0.02)).multiplyScalar(hot * 0.9);
      M.lpt.emissive.copy(cE.setRGB(0.45, 0.1, 0.02)).multiplyScalar(hot * 0.35);
      M.liner2.emissive.copy(cE.setRGB(0.6, 0.2, 0.04)).multiplyScalar(hot * 0.6 + st.flash * 0.5);
      const thr = E.lit ? Math.pow(clamp(E.n1 / 98, 0, 1.05), 2) : 0;
      M.plumeC.opacity = clamp(thr * 0.55 + (E.lit ? 0.06 : 0), 0, 0.6); M.plumeB.opacity = clamp(Math.pow(E.n1 / 100, 2) * 0.09, 0, 0.1);
      M.plumeC.map.offset.y -= dt * (0.3 + 2.2 * thr); M.plumeB.map.offset.y -= dt * (0.3 + 1.8 * E.n1 / 100);
      /* particles */
      const b = E.n1 / 100, on = E.n1 > 1 ? 1 : 0;
      pts.forEach((p, i) => {
        const v = !p.t ? 0.5 * b + 0.02 * on : p.x < 0.47 ? 0.34 * b + 0.015 * on : (E.lit ? (p.x < 0.86 ? 0.7 : 1.0) : 0.4) * b + 0.015 * on;
        p.x += v * p.v * dt * 0.55;
        if (p.x > (p.t ? 1.55 : 1.3)) { p.x = -0.22 - Math.random() * 0.1; p.f = Math.random(); p.a = Math.random() * TAU; }
        const r = rOf(p), y = AX(p.x), k = clamp(Math.min((p.x + 0.22) / 0.15, ((p.t ? 1.55 : 1.3) - p.x) / 0.35), 0, 1);
        pPos[i * 3] = r * Math.sin(p.a); pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = r * Math.cos(p.a);
        const c = p.t ? heat(p.x, E.lit) : [0.62, 0.8, 1];
        pCol[i * 3] = c[0] * k; pCol[i * 3 + 1] = c[1] * k; pCol[i * 3 + 2] = c[2] * k;
      });
      pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
      pMat.opacity = on ? 0.35 + 0.55 * b : 0;
      /* camera */
      /* glide to the picked part (eased), and see through the cowl when the gearbox is picked */
      if (st.goal) {
        const g = st.goal, k = 1 - Math.exp(-dt * 4);
        st.yaw += (g.yaw - st.yaw) * k; st.pitch += (g.pitch - st.pitch) * k; st.zoom += (g.zoom - st.zoom) * k;
        for (let i = 0; i < 3; i++) st.tgt[i] += (g.tgt[i] - st.tgt[i]) * k;
        if (Math.abs(g.yaw - st.yaw) + Math.abs(g.pitch - st.pitch) + Math.abs(g.zoom - st.zoom) < 0.002) st.goal = null;
      }
      st.xr += ((st.foc === 'gear' ? 1 : 0) - st.xr) * (1 - Math.exp(-dt * 4));
      const xr = st.xr > 0.02; if (M.cowl.transparent !== xr) { M.cowl.transparent = xr; M.cowl.depthWrite = !xr; M.cowl.needsUpdate = true; } M.cowl.opacity = 1 - 0.85 * st.xr;
      stM.emissiveIntensity = E.phase === 'start' ? 0.55 + 0.35 * Math.sin(st.t * 9) : 0;   // starter lit while it turns the engine
      starter.rotation.y += (E.phase === 'start' ? E.n2 / 100 * 30 : 0) * dt;
      const fit = 6.6 / Math.min(1, cam.aspect / 1.45), d = fit / st.zoom, tgt = st.tgt;
      cam.position.set(tgt[0] + d * Math.cos(st.pitch) * Math.cos(st.yaw), tgt[1] + d * Math.sin(st.pitch), tgt[2] + d * Math.cos(st.pitch) * Math.sin(st.yaw));
      cam.lookAt(tgt[0], tgt[1], tgt[2]);
      rd.render(sc, cam);
      labels(labOn);
    }
    function dispose() {
      if (st.dead) return; st.dead = true;
      sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      keep.forEach((x) => { try { x.dispose(); } catch (e) { /* gone */ } });
      if (sc.environment) sc.environment.dispose();
      rd.dispose();
    }
    size();
    return { frame, dispose, st, show: (on) => { el.hidden = !on; } };
  }

  window.MSTurbofan3D = { create };
})();
