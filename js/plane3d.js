/* MORNING STAR - simple 3D aircraft viewer (line 'plane3d: airbus' in a lesson body).
   Shapes are built from a few numbers per model (length, span, fuselage width, engines, wingtip),
   drawn on a canvas with flat shading. Not exact models: proportions only, all at the same scale. */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* L length, b span, d fuselage width, h height factor (A380 = 2 decks), e engines, ed engine fan, tip, fin height (x d), tail colour */
  const SETS = {
    airbus: [
      { id: 'a220', n: 'A220-300', L: 38.7, b: 35.1, d: 3.7, e: 2, ed: 2.0, tip: 'none', fin: 1.6, sw: 24, spec: 'บินครั้งแรก 2015 · ~3,400 nm · สูงสุด 160 คน',
        t: ['เลข 2 น้อยสุด = ลำเล็กสุดของ Airbus · เดิมคือ Bombardier CS300 จากแคนาดา', 'เครื่องยนต์ดูใหญ่มากเมื่อเทียบกับลำตัว · ปลายปีกเรียบ ไม่มี sharklet', 'แถวที่นั่ง 2-3 · หน้าต่างผู้โดยสารบานใหญ่'] },
      { id: 'a320', n: 'A320neo', L: 37.6, b: 35.8, d: 3.95, e: 2, ed: 2.2, tip: 'sharklet', fin: 1.55, sw: 25, spec: 'บินครั้งแรก 2014 · 3,400 nm · สูงสุด 180 คน',
        t: ['ตระกูล A320: A318 < A319 < A320 < A321 เลขท้ายยิ่งมาก ลำยิ่งยาว', 'neo = New Engine Option · เครื่องยนต์ใหญ่ขึ้น + sharklet ปลายปีกตั้งขึ้น', 'ดูจากหาง: ปลายหาง Airbus เป็นกรวยกลม ส่วน 737 ปลายหางแบนเหมือนใบมีด'] },
      { id: 'a321', n: 'A321neo', L: 44.5, b: 35.8, d: 3.95, e: 2, ed: 2.2, tip: 'sharklet', fin: 1.55, sw: 25, spec: 'บินครั้งแรก 2016 · 4,000 nm · สูงสุด 220 คน',
        t: ['ปีกเท่า A320 แต่ลำตัวยาวกว่าเกือบ 7 m จึงดู “ผอมยาว”', 'มีประตูฉุกเฉินเหนือปีกและประตูเพิ่ม · การบินไทยใช้ A321neo บินในประเทศและภูมิภาค', 'รุ่น LR / XLR บินไกลจนข้ามทวีปได้ด้วยเครื่องลำตัวแคบ'] },
      { id: 'a330', n: 'A330-900neo', L: 63.7, b: 64, d: 5.64, e: 2, ed: 2.8, tip: 'sharklet', fin: 1.45, sw: 30, spec: 'บินครั้งแรก 2017 · 7,200 nm · สูงสุด 335 คน',
        t: ['A330 = ลำตัวกว้าง 2 เครื่องยนต์ · พี่น้อง A340 มี 4 เครื่องยนต์ · จำว่า “A340 มีเลข 4 = 4 เครื่อง”', 'ลำตัวกว้างเท่ากับ A300 / A310 รุ่นพี่', 'neo มีปีกยาวขึ้นและ sharklet โค้ง'] },
      { id: 'a350', n: 'A350-900', L: 66.8, b: 64.75, d: 5.96, e: 2, ed: 3.0, tip: 'curve', fin: 1.5, sw: 31, mask: 1, spec: 'บินครั้งแรก 2013 · 8,000 nm · สูงสุด 325 คน',
        t: ['“หน้ากากแรคคูน”: กรอบสีดำรอบหน้าต่างห้องนักบิน', 'ปลายปีกโค้งงอขึ้นเหมือนปีกนก · ลำตัวคาร์บอนคอมโพสิต · XWB = eXtra Wide Body', 'ฝูงบินหลักของการบินไทย'] },
      { id: 'a35k', n: 'A350-1000', L: 73.8, b: 64.75, d: 5.96, e: 2, ed: 3.0, tip: 'curve', fin: 1.5, sw: 31, mask: 1, spec: 'บินครั้งแรก 2016 · 8,700 nm · สูงสุด 410 คน',
        t: ['A350 ยืดยาวขึ้น 7 m · บินไกลที่สุดในตระกูล Airbus ที่ผลิตอยู่', 'ล้อหลักข้างละ 6 ล้อ (A350-900 ข้างละ 4) ใช้แยก 2 รุ่น', 'รุ่น ULR / Project Sunrise ของ Qantas บินซิดนีย์–ลอนดอนตรง'] },
      { id: 'a380', n: 'A380-800', L: 72.7, b: 79.75, d: 7.14, h: 1.18, e: 4, ed: 3.0, tip: 'fence', fin: 1.3, sw: 33, deck: 1, spec: 'บินครั้งแรก 2005 · 8,000 nm · สูงสุด 853 คน',
        t: ['2 ชั้นเต็มลำ + 4 เครื่องยนต์ = A380 แน่นอน (747 มี “หนอก” 2 ชั้นแค่ช่วงหน้า)', 'ปีกกว้างเกือบ 80 m ใหญ่จนสนามบินต้องปรับทางขับและงวง 2 ชั้น', 'ผู้ใช้มากที่สุด Emirates · เลิกผลิตปี 2021'] }
    ]
  };

  /* ---------- mesh ---------- */
  function build(m) {
    const F = [], R = m.d / 2, H = R * (m.h || 1), L = m.L, NS = 24;
    const prof = (t) => {
      if (t < 0.14) { const u = t / 0.14; return [Math.sqrt(1 - (1 - u) * (1 - u)) * 0.98 + 0.02, -0.12 * (1 - u)]; }
      if (t > 0.72) { const u = (t - 0.72) / 0.28; return [1 - 0.86 * u, 0.55 * u]; }
      return [1, 0];
    };
    const ts = [0, 0.01, 0.025, 0.05, 0.08, 0.11, 0.14, 0.3, 0.5, 0.72, 0.8, 0.88, 0.95, 1];
    const rings = ts.map((t) => { const p = prof(t), x = L / 2 - t * L, out = [];
      for (let k = 0; k < NS; k++) { const a = k / NS * 2 * Math.PI; out.push([x, p[1] * H + Math.cos(a) * H * p[0], Math.sin(a) * R * p[0]]); }
      return out; });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < NS; k++) {
      const k2 = (k + 1) % NS, ang = (k + 0.5) / NS * 2 * Math.PI, t = (ts[i] + ts[i + 1]) / 2;
      const top = Math.cos(ang) > 0.15, side = Math.abs(Math.sin(ang)) > 0.35;
      let col = Math.cos(ang) < -0.35 ? 'belly' : 'body';
      if (t > 0.03 && t < 0.075 && top && Math.cos(ang) < 0.85) col = 'glass';
      if (m.mask && t > 0.025 && t < 0.09 && top && Math.cos(ang) < 0.9) col = 'glass';
      if (m.deck && t > 0.16 && t < 0.7 && side && Math.cos(ang) > 0.5 && Math.cos(ang) < 0.66) col = 'win';
      if (t > 0.16 && t < 0.7 && side && Math.cos(ang) > 0 && Math.cos(ang) < 0.2) col = 'win';
      F.push({ p: [rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]], c: col });
    }
    /* wings */
    const half = m.b / 2, rc = L * 0.2, tc = rc * 0.27, sw = Math.tan(m.sw * Math.PI / 180), dih = Math.tan(5.5 * Math.PI / 180);
    const xr = L / 2 - L * 0.36, yr = -H * 0.45;
    const wing = (s) => {
      const z0 = R * 0.6 * s, z1 = half * s, len = half - R * 0.6;
      const A = [xr, yr, z0], B = [xr - rc, yr, z0], Ct = [xr - len * sw - tc, yr + len * dih, z1], D = [xr - len * sw, yr + len * dih, z1];
      const th = 0.12 * m.d / 4;
      const up = (q, d) => [q[0], q[1] + d, q[2]];
      F.push({ p: [A, B, Ct, D].map((q) => up(q, th)), c: 'wing' }, { p: [A, B, Ct, D].map((q) => up(q, -th)), c: 'wingb' });
      F.push({ p: [up(A, th), up(D, th), up(D, -th), up(A, -th)], c: 'wing' });
      /* wingtip */
      const h = half * 0.09;
      if (m.tip === 'sharklet') F.push({ p: [D, Ct, [Ct[0] - tc * 0.3, Ct[1] + h, z1 + 0.25 * s], [D[0] - tc * 0.75, D[1] + h, z1 + 0.25 * s]], c: 'tail' });
      if (m.tip === 'curve') { const M1 = [D[0] - tc * 0.2, D[1] + h * 0.45, z1 + 1.2 * s], M2 = [Ct[0] - tc * 0.1, Ct[1] + h * 0.35, z1 + 1.2 * s];
        F.push({ p: [D, Ct, M2, M1], c: 'wing' }, { p: [M1, M2, [Ct[0] - tc * 0.25, Ct[1] + h * 1.1, z1 + 1.5 * s], [D[0] - tc * 0.9, D[1] + h * 1.1, z1 + 1.5 * s]], c: 'tail' }); }
      if (m.tip === 'fence') F.push({ p: [[D[0] + 0.6, D[1] - h * 0.4, z1], [D[0] - tc * 0.6, D[1] + h * 0.6, z1], [Ct[0], Ct[1] + h * 0.6, z1], [Ct[0] + 0.3, Ct[1] - h * 0.4, z1]], c: 'tail' });
      /* engines */
      const at = m.e === 4 ? [0.36, 0.64] : [0.36];
      at.forEach((f) => {
        const z = (R * 0.6 + len * f) * s, xl = xr - len * f * sw, yw = yr + len * f * dih, r = m.ed / 2, el = m.ed * 2.1;
        const cx0 = xl + el * 0.55, cy = yw - r * 1.15, n = 10;
        const ring = (x, rr) => Array.from({ length: n }, (_, k) => { const a = k / n * 2 * Math.PI; return [x, cy + Math.cos(a) * rr, z + Math.sin(a) * rr]; });
        const r0 = ring(cx0, r * 1.02), r1 = ring(cx0 - el * 0.55, r * 1.05), r2 = ring(cx0 - el, r * 0.62);
        for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; F.push({ p: [r0[k], r0[k2], r1[k2], r1[k]], c: 'eng' }, { p: [r1[k], r1[k2], r2[k2], r2[k]], c: 'eng2' }); }
        F.push({ p: r0, c: 'fan' });
        F.push({ p: [[xl - 0.5, yw, z], [xl - el * 0.7, yw, z], [cx0 - el * 0.8, cy + r * 0.6, z], [cx0 - el * 0.2, cy + r * 0.6, z]], c: 'eng' });
      });
    };
    wing(1); wing(-1);
    /* tailplane + fin */
    const hs = m.b * 0.19, hc = L * 0.085, xh = -L / 2 + L * 0.13, yh = H * 0.35, hsw = Math.tan(33 * Math.PI / 180);
    [1, -1].forEach((s) => F.push({ p: [[xh, yh, R * 0.3 * s], [xh - hc, yh, R * 0.3 * s], [xh - hs * hsw - hc * 0.4, yh + hs * 0.08, hs * s], [xh - hs * hsw, yh + hs * 0.08, hs * s]], c: 'wing' }));
    const fh = m.d * m.fin, fx = -L / 2 + L * 0.19, fc = L * 0.15;
    F.push({ p: [[fx, H * 0.75, 0], [fx - fc, H * 0.95, 0], [fx - fc - fh * 0.35, H + fh, 0], [fx - fh * 0.9, H + fh, 0]], c: 'tail' });
    return F;
  }

  const PAL = {
    light: { body: [246, 248, 251], belly: [205, 212, 222], glass: [32, 40, 58], win: [70, 92, 130], wing: [214, 220, 228], wingb: [170, 178, 190], eng: [190, 198, 210], eng2: [150, 158, 172], fan: [52, 58, 72], tail: [44, 92, 168], shadow: 'rgba(30,40,60,.13)' },
    dark: { body: [226, 230, 238], belly: [168, 176, 190], glass: [20, 26, 40], win: [60, 80, 118], wing: [190, 198, 210], wingb: [140, 148, 162], eng: [170, 178, 192], eng2: [128, 136, 150], fan: [36, 40, 52], tail: [92, 146, 230], shadow: 'rgba(0,0,0,.35)' }
  };

  function mount(host) {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    const list = SETS[(host.dataset.set || 'airbus').trim()] || SETS.airbus;
    host.innerHTML = '<div class="p3-chips">' + list.map((m, i) => '<button type="button" class="gb-chip' + (i ? '' : ' on') + '" data-i="' + i + '">' + esc(m.n) + '</button>').join('') + '</div>' +
      '<div class="p3-stage"><canvas class="p3-cv" aria-label="โมเดล 3 มิติ ลากเพื่อหมุน"></canvas>' +
      '<div class="p3-tools"><button type="button" class="gb-b on" data-act="real">ขนาดเทียบกันจริง</button><button type="button" class="gb-b" data-act="spin">หมุนเอง</button></div></div>' +
      '<div class="p3-info" aria-live="polite"></div>' +
      '<small class="p3-src">ลากเพื่อหมุน · โมเดลจำลองสัดส่วนคร่าวๆ ไม่ใช่แบบจริง · ทุกรุ่นใช้มาตราส่วนเดียวกัน</small>';
    const cv = host.querySelector('.p3-cv'), ctx = cv.getContext('2d'), info = host.querySelector('.p3-info'), stage = host.querySelector('.p3-stage');
    const maxSpan = Math.max.apply(null, list.map((m) => Math.max(m.b, m.L)));
    const st = { i: 0, yaw: -2.3, pitch: 0.42, spin: true, real: true, w: 0, h: 0, mesh: build(list[0]), dirty: true };
    function size() {
      const w = Math.min(stage.clientWidth || 360, 760), h = Math.round(w * 0.62), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); st.w = w; st.h = h; st.dirty = true;
    }
    function show() {
      const m = list[st.i];
      info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(m.n) + '</b><small>ยาว ' + m.L + ' m · ปีกกว้าง ' + m.b + ' m · ' + (m.e === 4 ? '4' : '2') + ' เครื่องยนต์</small></div><p>' + esc(m.spec) + '</p>' +
        '<p class="p3-trick"><b>ทริคจำ</b></p><ul>' + m.t.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
    }
    function draw() {
      const m = list[st.i], P = document.documentElement.classList.contains('dark') ? PAL.dark : PAL.light;
      const w = st.w, h = st.h; ctx.clearRect(0, 0, w, h);
      const scale = (w * 0.86) / (st.real ? maxSpan : Math.max(m.b, m.L)) * 0.74;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const tr = (q) => { const x1 = q[0] * cy + q[2] * sy, z1 = -q[0] * sy + q[2] * cy; const y2 = q[1] * cp - z1 * sp, z2 = q[1] * sp + z1 * cp; return [x1, y2, z2]; };
      const fov = 420, pr = (v) => { const k = fov / (fov + v[2]); return [w / 2 + v[0] * scale * k, h * 0.54 - v[1] * scale * k]; };
      /* ground shadow */
      const gy = -m.d * 1.7;
      ctx.fillStyle = P.shadow; ctx.beginPath();
      st.mesh.forEach((f) => { if (f.c === 'fan') return; f.p.forEach((q, i) => { const p = pr(tr([q[0], gy, q[2]])); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); });
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fill('nonzero'); ctx.restore();
      const Lt = [0.35, 0.8, 0.45], Ln = Math.hypot(Lt[0], Lt[1], Lt[2]);
      const faces = st.mesh.map((f) => {
        const v = f.p.map(tr), a = v[0], b = v[1], c = v[2];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1;
        const lam = Math.abs((nx * Lt[0] + ny * Lt[1] + nz * Lt[2]) / nl / Ln);
        return { v, z: v.reduce((s, q) => s + q[2], 0) / v.length, k: 0.45 + 0.55 * lam, c: f.c };
      }).sort((p, q) => q.z - p.z);
      faces.forEach((f) => {
        const col = P[f.c] || P.body, k = f.k;
        ctx.fillStyle = 'rgb(' + Math.round(col[0] * k) + ',' + Math.round(col[1] * k) + ',' + Math.round(col[2] * k) + ')';
        ctx.beginPath(); f.v.forEach((q, i) => { const p = pr(q); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
      });
      /* 10 m ruler */
      const px10 = 10 * scale; ctx.strokeStyle = ctx.fillStyle = getComputedStyle(host).getPropertyValue('--pen').trim() || '#2B2D42';
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(14, h - 14); ctx.lineTo(14 + px10, h - 14); ctx.moveTo(14, h - 19); ctx.lineTo(14, h - 9); ctx.moveTo(14 + px10, h - 19); ctx.lineTo(14 + px10, h - 9); ctx.stroke();
      ctx.font = '12px "IBM Plex Sans Thai", sans-serif'; ctx.textBaseline = 'bottom'; ctx.fillText('10 m', 18 + px10, h - 8);
    }
    let raf = 0, last = 0, drag = null;
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (!host.isConnected) { cancelAnimationFrame(raf); return; }
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (st.spin && !drag) { st.yaw += dt * 0.0005; st.dirty = true; }
      if (st.dirty && st.w) { st.dirty = false; draw(); }
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i != null) { st.i = +b.dataset.i; st.mesh = build(list[st.i]); host.querySelectorAll('.p3-chips .gb-chip').forEach((x) => x.classList.toggle('on', x === b)); show(); st.dirty = true; }
      if (b.dataset.act === 'real') { st.real = !st.real; b.classList.toggle('on', st.real); st.dirty = true; }
      if (b.dataset.act === 'spin') { st.spin = !st.spin; b.classList.toggle('on', st.spin); }
    });
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; st.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; st.pitch = Math.max(-1.2, Math.min(1.3, drag.pitch + (e.clientY - drag.y) * 0.01)); st.dirty = true; });
    const up = () => { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    host.querySelector('[data-act="spin"]').classList.add('on');
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    new MutationObserver(() => { st.dirty = true; }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    size(); show(); raf = requestAnimationFrame(tick);
  }
  window.MSPlane3D = { mount: (root) => (root || document).querySelectorAll('.nt-plane3d').forEach(mount) };
})();
