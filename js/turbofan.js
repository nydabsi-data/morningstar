/* MORNING STAR - "The living turbofan" (line 'turbofan: leap' in a lesson body).
   A section view of a high-bypass turbofan (A320neo class) that runs: thrust lever with detents,
   ENG MASTER start / shutdown, N1 / N2 / EGT / FF read-outs and a synthesized engine sound (Web Audio, no files).
   Numbers are rounded teaching values, not a certified engine model. Rotation is drawn slower than real. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const tbl = (T, x) => {
    if (x <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    return T[T.length - 1][1];
  };
  const mix = (S, x) => {   // colour stops [[x,[r,g,b]],...] -> [r,g,b]
    if (x <= S[0][0]) return S[0][1];
    for (let i = 1; i < S.length; i++) if (x <= S[i][0]) { const a = S[i - 1], b = S[i], t = (x - a[0]) / (b[0] - a[0]); return [0, 1, 2].map((k) => a[1][k] + (b[1][k] - a[1][k]) * t); }
    return S[S.length - 1][1];
  };

  /* ---------- geometry: x = 0 inlet lip .. 1 plug tip, r = radius (nacelle max = 1) ---------- */
  const NAC_OUT = [[0, 0.9], [0.012, 0.95], [0.05, 0.99], [0.2, 1], [0.42, 0.97], [0.58, 0.86], [0.63, 0.8]];
  const NAC_IN = [[0, 0.9], [0.015, 0.86], [0.06, 0.865], [0.12, 0.88], [0.2, 0.87], [0.42, 0.83], [0.63, 0.78]];
  const CORE_OUT = [[0.215, 0.4], [0.235, 0.45], [0.3, 0.5], [0.5, 0.52], [0.62, 0.5], [0.75, 0.44], [0.86, 0.37]];
  const CORE_TIP = [[0.215, 0.4], [0.235, 0.41], [0.29, 0.395], [0.31, 0.385], [0.46, 0.335], [0.47, 0.4], [0.55, 0.4], [0.56, 0.35], [0.6, 0.37], [0.62, 0.38], [0.76, 0.43], [0.78, 0.42], [0.86, 0.35]];
  const HUB = [[0.04, 0], [0.06, 0.1], [0.09, 0.18], [0.12, 0.235], [0.15, 0.265], [0.2, 0.28], [0.3, 0.28], [0.46, 0.3], [0.47, 0.27], [0.55, 0.27], [0.56, 0.29], [0.6, 0.29], [0.62, 0.28], [0.76, 0.28], [0.8, 0.26], [0.9, 0.17], [0.97, 0.05], [0.985, 0]];
  const nacOut = (x) => tbl(NAC_OUT, x), nacIn = (x) => tbl(NAC_IN, x), coreOut = (x) => tbl(CORE_OUT, x), coreTip = (x) => tbl(CORE_TIP, x);
  const hub = (x) => (x < 0.04 || x > 0.985 ? 0 : tbl(HUB, x));
  const zero = () => 0;

  /* section colours (same lively pastels as the 3D parts view) */
  const C = { fan: '#9CC3FF', lpc: '#7FDDE3', hpc: '#86E3BE', comb: '#FFD45E', hpt: '#FFA3C6', lpt: '#FFBF8F', noz: '#C9B6FF', lp: '#7DB3FF', hp: '#FFA970', byp: '#BFE3FF' };
  /* rotor rows: x, chord w, spool (1 = LP / N1, 2 = HP / N2), blades drawn, colour */
  const ROWS = [{ x: 0.125, w: 0.05, sp: 1, n: 12, c: C.fan, fan: 1 }];
  [0.237, 0.257, 0.277].forEach((x) => ROWS.push({ x, w: 0.011, sp: 1, n: 10, c: C.lpc }));
  for (let i = 0; i < 10; i++) ROWS.push({ x: 0.316 + i * 0.0155, w: 0.0085, sp: 2, n: 10, c: C.hpc });
  [0.566, 0.592].forEach((x) => ROWS.push({ x, w: 0.012, sp: 2, n: 10, c: C.hpt }));
  for (let i = 0; i < 6; i++) ROWS.push({ x: 0.628 + i * 0.024, w: 0.013, sp: 1, n: 10, c: C.lpt });
  ROWS.forEach((R) => { R.r0 = hub(R.x) + 0.004; R.r1 = R.fan ? nacIn(R.x) - 0.012 : coreTip(R.x) - 0.004; });
  /* static vanes (stators / guide vanes) between the rotors */
  const VANES = [];
  [0.247, 0.267, 0.287].forEach((x) => VANES.push(x));
  for (let i = 0; i < 10; i++) VANES.push(0.3237 + i * 0.0155);
  VANES.push(0.558, 0.579, 0.605);
  for (let i = 0; i < 6; i++) VANES.push(0.64 + i * 0.024);

  /* ---------- engine model (A320neo-class, rounded) ---------- */
  const IDLE_N1 = 19.5, IDLE_N2 = 58.5, MAX_KN = 121;
  const DET = [{ p: 0, k: 'IDLE', n1: IDLE_N1 }, { p: 0.55, k: 'CL', n1: 85 }, { p: 0.8, k: 'FLX/MCT', n1: 93 }, { p: 1, k: 'TOGA', n1: 98 }];
  const leverN1 = (p) => { for (let i = 1; i < DET.length; i++) if (p <= DET[i].p) { const a = DET[i - 1], b = DET[i]; return a.n1 + (b.n1 - a.n1) * (p - a.p) / (b.p - a.p); } return DET[DET.length - 1].n1; };
  const detAt = (p) => DET.find((d) => Math.abs(d.p - p) < 0.012);

  function newEngine() { return { phase: 'run', lit: true, n1: IDLE_N1, n2: IDLE_N2, egt: 430, ff: 300, lever: 0, t: 0, ph1: 0, ph2: 0, ign: 0, events: [] }; }
  function stepEngine(E, dt) {
    const k = (tau) => 1 - Math.exp(-dt / tau);
    E.t += dt;
    if (E.phase === 'run') {
      const tgt = leverN1(E.lever), d = tgt - E.n1;
      const rate = d > 0 ? 0.12 + 1.2 * Math.pow(E.n1 / 100, 2) : 0.5;   // spool-up is slow from idle, faster once turning
      E.n1 += clamp(d * rate * dt, -12 * dt, 16 * dt);
      const f = clamp((E.n1 - IDLE_N1) / (98 - IDLE_N1), 0, 1.05);
      const n2ss = IDLE_N2 + (E.n1 - IDLE_N1) * (99 - IDLE_N2) / (98 - IDLE_N1);
      E.n2 += (n2ss - E.n2) * k(0.35);
      const acc = Math.max(0, d);
      E.egt += (430 + 470 * Math.pow(f, 1.25) + acc * 1.3 - E.egt) * k(1.6);
      E.ff += (300 + 3700 * Math.pow(f, 1.6) + acc * 14 - E.ff) * k(0.4);
    } else if (E.phase === 'start') {
      if (!E.lit) {
        E.n2 += (25 - E.n2) * k(4.5);                                  // air starter motors N2
        if (E.n2 >= 16) { E.lit = true; E.events.push('lightoff'); }
      } else {
        E.n2 += clamp((IDLE_N2 + 0.6 - E.n2) * 0.22, 1.1, 5) * dt;
        E.ff += ((E.n2 < 50 ? 260 : 300) - E.ff) * k(0.6);
        E.egt += ((E.n2 < 48 ? 640 : 430) - E.egt) * k(2.2);
      }
      if (!E.lit) E.egt += (15 + E.n2 * 0.6 - E.egt) * k(3);
      const n1t = E.n2 < 20 ? E.n2 * 0.12 : 2.4 + (E.n2 - 20) / (IDLE_N2 - 20) * (IDLE_N1 - 2.4);
      E.n1 += (n1t - E.n1) * k(1.5);
      if (E.n2 > 11 && E.n2 < 50) { E.ign += dt; if (E.ign > 0.55) { E.ign = 0; E.events.push('click'); } }
      if (E.lit && E.n2 >= IDLE_N2 - 0.3) E.phase = 'run';
    } else {   // stop / off: no fuel, the spools wind down
      E.lit = false; E.ff = 0;
      E.n2 += -E.n2 * k(5); E.n1 += -E.n1 * k(7);
      E.egt += (15 - E.egt) * k(E.phase === 'stop' ? 10 : 25);
      if (E.phase === 'stop' && E.n2 < 0.4 && E.n1 < 0.4) { E.phase = 'off'; E.n1 = E.n2 = 0; }
    }
    E.ph1 += TAU * (E.n1 / 100) * 2.8 * dt;    // drawn slower than real (LP ~ 4000 rpm at 100 %)
    E.ph2 += TAU * (E.n2 / 100) * 3.6 * dt;
  }
  const thrustKN = (E) => (E.lit ? MAX_KN * Math.pow(clamp(E.n1 / 98, 0, 1.05), 2.3) : 0);

  function phaseText(E) {
    if (E.phase === 'off') return ['ENGINE OFF', 'เครื่องยนต์ดับ · กดปุ่ม ENG MASTER เพื่อสตาร์ต (ปล่อยคันเร่งไว้ที่ IDLE)'];
    if (E.phase === 'stop') return ['SHUTDOWN', 'ตัดเชื้อเพลิง เปลวไฟในห้องเผาไหม้ดับทันที แกน N1 / N2 ค่อยๆ หมุนช้าลง (spool down) และ EGT เย็นลงเรื่อยๆ'];
    if (E.phase === 'start' && !E.lit) return ['STARTER', 'ลมอัดจาก APU หมุนแกน N2 (HP) ให้คอมเพรสเซอร์เริ่มอัดอากาศ · ยังไม่มีเชื้อเพลิง · รอ N2 ราว 16% จึงฉีดเชื้อเพลิงและจุดระเบิด'];
    if (E.phase === 'start') return ['IGNITION', 'ฉีดเชื้อเพลิง หัวจุดระเบิดทำงาน เกิด light-off · EGT พุ่งขึ้น แกน N1 (พัดลม) เริ่มหมุนตาม · สตาร์ตเตอร์ตัดออกที่ N2 ราว 50% แล้วเครื่องเร่งเองจนถึง IDLE'];
    const tgt = leverN1(E.lever), d = tgt - E.n1;
    if (d > 2) return ['SPOOL UP', 'เร่งเครื่อง: FADEC เพิ่มเชื้อเพลิง แกนหมุนเร็วขึ้นทีละน้อย ต้องใช้เวลาหลายวินาทีกว่าจะถึงแรงขับที่ตั้ง (ช่วงแรกจาก IDLE จะช้าสุด) · EGT ขึ้นนำไปก่อน'];
    if (d < -2) return ['SPOOL DOWN', 'ลดคันเร่ง: เชื้อเพลิงลดลง แกนหมุนช้าลง แรงขับและ EGT ลดตาม'];
    const dt = detAt(E.lever);
    if (dt && dt.k === 'IDLE') return ['IDLE', 'เดินเบา: แรงขับน้อยสุดขณะเครื่องยังติด ใช้ตอนแท็กซี่ ร่อนลง และหลังแตะพื้น · ลมเกือบทั้งหมดยังผ่าน bypass'];
    if (dt && dt.k === 'CL') return ['CL', 'Climb: ตำแหน่งปกติตลอดเที่ยวบินเมื่อเปิด Autothrust ระบบจะปรับแรงขับเองได้สูงสุดถึงค่า Climb'];
    if (dt && dt.k === 'FLX/MCT') return ['FLX / MCT', 'FLX = ขึ้นบินแบบลดแรงขับ (สมมติอุณหภูมิสูงกว่าจริง) เพื่อถนอมเครื่อง · MCT = แรงขับสูงสุดต่อเนื่อง ใช้เมื่อเครื่องยนต์ดับ 1 ตัว'];
    if (dt && dt.k === 'TOGA') return ['TOGA', 'Take-Off / Go-Around: แรงขับสูงสุด ใช้ขึ้นบินเต็มกำลังหรือยกเลิกการลงจอด · EGT สูงสุด ใบพัดหมุนเร็วจนปลายใบเกินความเร็วเสียง (เสียงหึ่งแบบเลื่อย)'];
    return ['MAN THR', 'คันเร่งอยู่ระหว่างช่อง = ตั้งแรงขับเอง (manual) · N1 เป้าหมายดูได้จากขีดสีฟ้าบนหน้าปัด N1'];
  }

  /* ---------- sound: everything synthesized ---------- */
  function makeSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC(), sr = ctx.sampleRate;
    const out = ctx.createGain(); out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 8; comp.attack.value = 0.005; comp.release.value = 0.25;
    out.connect(comp); comp.connect(ctx.destination);
    const wb = ctx.createBuffer(1, sr * 2, sr), bb = ctx.createBuffer(1, sr * 2, sr);
    const w = wb.getChannelData(0), b = bb.getChannelData(0);
    let last = 0;
    for (let i = 0; i < w.length; i++) { w[i] = Math.random() * 2 - 1; last = (last + 0.02 * w[i]) / 1.02; b[i] = last * 3.5; }
    const src = (buf) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
    const flt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
    const gain = (v) => { const g = ctx.createGain(); g.gain.value = v || 0; return g; };
    const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };
    const white = src(wb), brown = src(bb);
    const roarF = flt('lowpass', 300, 0.5), roarG = gain(); chain(white, roarF, roarG, out);
    const hissF = flt('bandpass', 4000, 0.7), hissG = gain(); chain(white, hissF, hissG, out);
    const rumF = flt('lowpass', 110, 0.7), rumG = gain(); chain(brown, rumF, rumG, out);
    const fanF = flt('lowpass', 2600, 0.8), fanG = gain(); chain(fanF, fanG, out);
    const fan1 = osc('triangle', 300), fan2 = osc('sine', 300); fan1.connect(fanF); fan2.connect(fanF);
    const buzz = osc('sawtooth', 60), buzzF = flt('lowpass', 1400, 1), buzzG = gain(); chain(buzz, buzzF, buzzG, out);
    const core = osc('sine', 1500), coreG = gain(); chain(core, coreG, out);
    const strt = osc('sawtooth', 400), strtF = flt('bandpass', 1800, 3), strtG = gain(); chain(strt, strtF, strtG, out);
    const lfo = osc('sine', 0.7), lfoG = gain(0); chain(lfo, lfoG, roarG.gain);   // slow wobble in the roar
    const S = { ctx, on: false, vol: 0.6 };
    S.update = (E) => {
      const t = ctx.currentTime, T = (p, v, tc) => p.setTargetAtTime(v, t, tc || 0.08);
      const f1 = E.n1 / 100, f2 = E.n2 / 100, th = thrustKN(E) / MAX_KN;
      T(out.gain, S.on ? S.vol * 0.9 : 0, 0.15);
      T(fan1.frequency, 40 + 1450 * f1); T(fan2.frequency, (40 + 1450 * f1) * 1.004);
      T(fanG.gain, 0.09 * clamp(f1 * 3, 0, 1) * (0.4 + 0.6 * f1));
      T(buzz.frequency, 28 + 62 * f1); T(buzzG.gain, 0.1 * clamp((E.n1 - 78) / 18, 0, 1));
      T(core.frequency, 900 + 2600 * f2); T(coreG.gain, 0.018 * clamp(f2 * 2, 0, 1));
      T(roarF.frequency, 200 + 2600 * th + 400 * f1); T(roarG.gain, 0.03 * f1 + 0.4 * th);
      T(lfoG.gain, 0.05 * th);
      T(hissF.frequency, 2500 + 3000 * f1); T(hissG.gain, 0.07 * f1 * f1);
      T(rumG.gain, E.lit ? 0.22 * (0.2 + th) : 0.03 * f2);
      const st = E.phase === 'start' && E.n2 < 50;
      T(strt.frequency, 250 + 55 * E.n2); T(strtG.gain, st ? 0.045 : 0, 0.3);
    };
    const burst = (dur, type, f, q, peak) => {
      const s = ctx.createBufferSource(); s.buffer = wb;
      const fl = flt(type, f, q), g = gain(0), t = ctx.currentTime;
      chain(s, fl, g, out);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + Math.min(0.01, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.start(t, Math.random()); s.stop(t + dur + 0.05);
    };
    S.event = (e) => { if (e === 'click') burst(0.05, 'bandpass', 3200, 1.2, 0.5); if (e === 'lightoff') burst(1.1, 'lowpass', 170, 0.8, 1.4); };
    return S;
  }

  /* ---------- widget ---------- */
  function mount(host) {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    host.innerHTML =
      '<div class="tf-top">' +
        '<span class="tf-seg" role="group" aria-label="มุมมอง"><button type="button" class="gb-b" data-act="v3" aria-pressed="false">3D</button><button type="button" class="gb-b on" data-act="v2" aria-pressed="true">2D ตัดขวาง</button></span>' +
        '<button type="button" class="tf-master on" data-act="master" aria-pressed="true"><i></i>ENG MASTER <b>ON</b></button>' +
        '<button type="button" class="gb-b" data-act="snd" aria-pressed="false">เสียง: ปิด</button>' +
        '<label class="tf-volw" title="ความดัง"><span>ความดัง</span><input class="tf-vol" type="range" min="0" max="100" value="60" aria-label="ความดังของเสียง"></label>' +
        '<button type="button" class="gb-b on" data-act="lab" aria-pressed="true">ชื่อชิ้นส่วน</button>' +
      '</div>' +
      '<div class="tf-main">' +
        '<div class="tf-stage"><canvas class="tf-cv" aria-label="ภาพตัดเครื่องยนต์ turbofan ที่กำลังทำงาน"></canvas><div class="tf-3d" hidden></div></div>' +
        '<div class="tf-lever"><div class="tf-rail" role="slider" tabindex="0" aria-label="คันเร่ง (thrust lever)" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
          '<div class="tf-slot"></div>' +
          DET.map((d) => '<button type="button" class="tf-det" style="--p:' + d.p + '" data-p="' + d.p + '">' + d.k + '</button>').join('') +
          '<div class="tf-handle" style="--p:0"><i></i></div>' +
        '</div><b class="tf-lv">IDLE</b></div>' +
      '</div>' +
      '<div class="tf-ecam">' +
        dial('n1', 'N1', '%') + dial('egt', 'EGT', '°C') +
        '<div class="tf-d"><small>N2</small><b data-v="n2">0</b><span>%</span></div>' +
        '<div class="tf-d"><small>FF</small><b data-v="ff">0</b><span>kg/h</span></div>' +
        '<div class="tf-d tf-thr"><small>แรงขับ</small><b data-v="kn">0</b><span>kN</span><i class="tf-bar"><i></i></i></div>' +
      '</div>' +
      '<p class="tf-phase" aria-live="polite"><b></b> <span></span></p>' +
      '<small class="tf-src">ลากคันเร่งขึ้น-ลง (หรือกดช่อง IDLE / CL / FLX/MCT / TOGA, ปุ่มลูกศรบนคีย์บอร์ด) · กด “เสียง” เพื่อฟังเสียงเครื่องยนต์ · ตัวเลขเป็นค่าประมาณของเครื่องยนต์ขนาด A320neo เพื่อการเรียนรู้ · ภาพหมุนช้ากว่าจริงเพื่อให้มองเห็นใบพัด</small>';

    function dial(k, name, unit) {
      return '<div class="tf-g"><svg viewBox="0 0 100 74" aria-hidden="true"><path class="tf-a0" d=""/><path class="tf-a1" data-a="' + k + '" d=""/>' +
        '<path class="tf-red" data-r="' + k + '" d=""/><line class="tf-tla" data-t="' + k + '"/><line class="tf-ndl" data-n="' + k + '"/></svg>' +
        '<div class="tf-gv"><b data-v="' + k + '">0</b><small>' + name + ' ' + unit + '</small></div></div>';
    }

    const E = newEngine();
    const cv = host.querySelector('.tf-cv'), stage = host.querySelector('.tf-stage'), g = cv.getContext('2d');
    const rail = host.querySelector('.tf-rail'), handle = host.querySelector('.tf-handle'), lvTxt = host.querySelector('.tf-lv');
    const phB = host.querySelector('.tf-phase b'), phS = host.querySelector('.tf-phase span');
    const V = {}; host.querySelectorAll('[data-v]').forEach((el) => { V[el.dataset.v] = el; });
    const bar = host.querySelector('.tf-bar i');
    const st = { seen: true, force: false, labels: true, dirty: true, raf: 0, last: 0, cw: 0, ch: 0, dpr: 1, snd: null, frame: 0, phase: '', view: '2d', v3: null, v3p: null };

    /* dials */
    const A0 = 210, SW = 240, CX = 50, CY = 44, RR = 36;
    const pt = (a, r) => [CX + r * Math.cos(a * Math.PI / 180), CY - r * Math.sin(a * Math.PI / 180)];
    const arc = (t0, t1, r) => { const a = A0 - SW * t0, b = A0 - SW * t1, p = pt(a, r), q = pt(b, r); return 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + (SW * (t1 - t0) > 180 ? 1 : 0) + ' 1 ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); };
    const SC = { n1: { max: 110, red: 104 }, egt: { max: 1200, red: 1060 } };
    host.querySelectorAll('.tf-a0').forEach((p) => p.setAttribute('d', arc(0, 1, RR)));
    Object.keys(SC).forEach((k) => host.querySelector('[data-r="' + k + '"]').setAttribute('d', arc(SC[k].red / SC[k].max, 1, RR)));
    const setLine = (el, t, r0, r1) => { const a = A0 - SW * clamp(t, 0, 1), p = pt(a, r0), q = pt(a, r1); el.setAttribute('x1', p[0]); el.setAttribute('y1', p[1]); el.setAttribute('x2', q[0]); el.setAttribute('y2', q[1]); };
    function readouts() {
      const n1 = E.n1, egt = E.egt;
      [['n1', n1], ['egt', egt]].forEach(([k, v]) => {
        const t = clamp(v / SC[k].max, 0, 1), a = host.querySelector('[data-a="' + k + '"]');
        a.setAttribute('d', t > 0.002 ? arc(0, t, RR) : '');
        a.style.stroke = k === 'egt' ? (v > 1060 ? '#FF5A5A' : v > 950 ? '#FFB347' : '#5FD6A8') : (v > 104 ? '#FF5A5A' : '#5FD6A8');
        setLine(host.querySelector('[data-n="' + k + '"]'), t, 6, RR + 2);
      });
      const tla = host.querySelector('[data-t="n1"]');
      setLine(tla, leverN1(E.lever) / SC.n1.max, RR + 3, RR + 10);
      host.querySelector('[data-t="egt"]').style.display = 'none';
      V.n1.textContent = n1.toFixed(1); V.egt.textContent = Math.round(egt);
      V.n2.textContent = E.n2.toFixed(1); V.ff.textContent = Math.round(E.ff / 10) * 10;
      const kn = thrustKN(E); V.kn.textContent = Math.round(kn); bar.style.width = (kn / MAX_KN * 100).toFixed(1) + '%';
      const p = phaseText(E), key = p[0] + p[1];
      if (key !== st.phase) { st.phase = key; phB.textContent = p[0]; phS.textContent = p[1]; host.dataset.phase = E.phase; }
      const m = host.querySelector('.tf-master'), on = E.phase === 'run' || E.phase === 'start';
      m.classList.toggle('on', on); m.setAttribute('aria-pressed', on); m.querySelector('b').textContent = on ? 'ON' : 'OFF';
    }

    /* thrust lever */
    function setLever(p, snap) {
      p = clamp(p, 0, 1);
      const near = DET.reduce((a, d) => (Math.abs(d.p - p) < Math.abs(a.p - p) ? d : a), DET[0]);
      if (Math.abs(near.p - p) < (snap ? 0.045 : 0.02)) p = near.p;   // detents pull the lever in
      E.lever = p;
      handle.style.setProperty('--p', p);
      rail.setAttribute('aria-valuenow', Math.round(p * 100));
      const d = detAt(p);
      lvTxt.textContent = d ? d.k : 'MAN ' + leverN1(p).toFixed(0) + '%';
      rail.setAttribute('aria-valuetext', lvTxt.textContent);
    }
    const fromPtr = (e) => {
      const r = rail.getBoundingClientRect(), hs = 26;
      return r.width > r.height ? (e.clientX - r.left - hs / 2) / (r.width - hs) : 1 - (e.clientY - r.top - hs / 2) / (r.height - hs);
    };
    let drag = false;
    rail.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.tf-det')) return;
      drag = true; rail.setPointerCapture(e.pointerId); setLever(fromPtr(e)); e.preventDefault();
    });
    rail.addEventListener('pointermove', (e) => { if (drag) setLever(fromPtr(e)); });
    const endDrag = (e) => { if (!drag) return; drag = false; setLever(fromPtr(e), true); };
    rail.addEventListener('pointerup', endDrag); rail.addEventListener('pointercancel', endDrag);
    host.querySelectorAll('.tf-det').forEach((b) => b.addEventListener('click', () => { setLever(+b.dataset.p); rail.focus(); }));
    rail.addEventListener('keydown', (e) => {
      const i = DET.findIndex((d) => d.p >= E.lever - 0.001);
      let p = null;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') p = E.lever + 0.02;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') p = E.lever - 0.02;
      else if (e.key === 'PageUp') p = DET[Math.min(DET.length - 1, DET[i] && DET[i].p > E.lever + 0.001 ? i : i + 1)].p;
      else if (e.key === 'PageDown') p = (DET.slice().reverse().find((d) => d.p < E.lever - 0.001) || DET[0]).p;
      else if (e.key === 'Home') p = 0; else if (e.key === 'End') p = 1;
      if (p != null) { e.preventDefault(); setLever(p); }
    });

    /* buttons */
    const sndBtn = host.querySelector('[data-act="snd"]'), vol = host.querySelector('.tf-vol');
    host.querySelector('.tf-top').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const act = b.dataset.act;
      if (act === 'master') {
        if (E.phase === 'run' || E.phase === 'start') E.phase = 'stop';
        else if (E.n2 < 12) { E.phase = 'start'; E.lit = false; E.t = 0; E.ign = 0; }
        else { phB.textContent = 'WAIT'; phS.textContent = 'รอให้ N2 ลดต่ำกว่า 12% ก่อนจึงสตาร์ตใหม่ได้'; st.phase = ''; return; }
      } else if (act === 'snd') {
        if (!st.snd) { try { st.snd = makeSound(); } catch (err) { st.snd = null; } }
        if (!st.snd) { sndBtn.textContent = 'เบราว์เซอร์นี้เล่นเสียงไม่ได้'; return; }
        st.snd.on = !st.snd.on; st.snd.vol = vol.value / 100;
        if (st.snd.on) st.snd.ctx.resume();
        sndBtn.classList.toggle('on', st.snd.on); sndBtn.setAttribute('aria-pressed', st.snd.on);
        sndBtn.textContent = st.snd.on ? 'เสียง: เปิด' : 'เสียง: ปิด';
      } else if (act === 'v3' || act === 'v2') {
        setView(act === 'v3' ? '3d' : '2d');
      } else if (act === 'lab') {
        st.labels = !st.labels; b.classList.toggle('on', st.labels); b.setAttribute('aria-pressed', st.labels);
      }
      kick();
    });
    vol.addEventListener('input', () => { if (st.snd) st.snd.vol = vol.value / 100; });

    /* particles: t 1 = core flow, 0 = bypass */
    const P = [];
    for (let i = 0; i < 180; i++) P.push({ t: i < 54 ? 1 : 0, x: Math.random() * 1.45 - 0.15, f: Math.random(), s: Math.random() < 0.5 ? 1 : -1, v: 0.85 + Math.random() * 0.3 });
    const flowV = (p) => {
      const b = E.n1 / 100;
      if (!p.t) return 0.55 * b + 0.02 * (E.n1 > 1);
      if (p.x < 0.47) return 0.36 * b + 0.015 * (E.n1 > 1);
      return (E.lit ? (p.x < 0.86 ? 0.75 : 1.05) : 0.4) * b + 0.015 * (E.n1 > 1);
    };
    const plumeOut = (x) => 0.35 + (x - 0.86) * 0.12;
    function rOf(p) {
      const x = p.x, f = p.f;
      if (x < 0.215) {
        const a = hub(x), o = x < 0 ? 0.86 : nacIn(x), q = p.t ? 0.02 + f * 0.16 : 0.26 + f * 0.72;
        return a + q * (o - a);
      }
      if (p.t) {
        if (x < 0.86) { const a = hub(x), o = coreTip(x); return a + (0.1 + 0.8 * f) * (o - a); }
        const a = hub(x), o = plumeOut(x); return a + (0.08 + 0.84 * f) * (o - a);
      }
      if (x < 0.63) { const a = coreOut(x), o = nacIn(x); return a + (0.1 + 0.8 * f) * (o - a); }
      const a = x < 0.86 ? coreOut(x) : plumeOut(x) + 0.02, o = 0.78 - (x - 0.63) * 0.12;
      return a + (0.1 + 0.8 * f) * (o - a);
    }
    const HOT = [[-0.2, [160, 205, 255]], [0.3, [170, 215, 250]], [0.46, [240, 230, 170]], [0.49, [255, 205, 95]], [0.55, [255, 125, 55]], [0.62, [255, 145, 95]], [0.78, [240, 172, 132]], [1.3, [222, 192, 172]]];
    const COLD = [[-0.2, [160, 205, 255]], [0.46, [215, 226, 238]], [1.3, [190, 200, 215]]];

    function resize() {
      const w = Math.max(260, Math.floor(stage.clientWidth));
      const h = Math.round(w * (w < 520 ? 0.66 : 0.56));
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w === st.cw && h === st.ch) return;
      st.cw = w; st.ch = h;
      cv.width = Math.round(w * st.dpr); cv.height = Math.round(h * st.dpr);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      st.dirty = true;
    }

    function draw(dt) {
      const W = st.cw, H = st.ch, small = W < 520;
      g.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      const m = small ? 30 : 44, ox = W * 0.07, Lp = W * 0.74, Rp = Math.min(Lp * 0.36, H / 2 - m), cy = H / 2;
      const X = (x) => ox + x * Lp, Y = (r) => cy - r * Rp;
      /* background */
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0F1828'); bg.addColorStop(1, '#16223A');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(150,175,210,.07)'; g.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 24) { g.beginPath(); g.moveTo(gx + 0.5, 0); g.lineTo(gx + 0.5, H); g.stroke(); }
      for (let gy = cy % 24; gy < H; gy += 24) { g.beginPath(); g.moveTo(0, gy + 0.5); g.lineTo(W, gy + 0.5); g.stroke(); }
      g.setLineDash([6, 5]); g.strokeStyle = 'rgba(200,215,235,.18)'; g.beginPath(); g.moveTo(0, cy); g.lineTo(W, cy); g.stroke(); g.setLineDash([]);

      const band = (fo, fi, x0, x1, style, one) => {
        const N = Math.max(2, Math.ceil((x1 - x0) / 0.004));
        const path = (sg) => {
          g.beginPath();
          for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; g.lineTo(X(x), cy - sg * fo(x) * Rp); }
          for (let i = N; i >= 0; i--) { const x = x0 + (x1 - x0) * i / N; g.lineTo(X(x), cy - sg * fi(x) * Rp); }
          g.closePath();
        };
        g.fillStyle = style; path(1); g.fill(); if (!one) { path(-1); g.fill(); }
      };
      /* flow channels */
      band(nacIn, hub, 0, 0.215, 'rgba(125,179,255,.07)');
      band(nacIn, coreOut, 0.215, 0.63, 'rgba(125,179,255,.09)');
      band(coreTip, hub, 0.215, 0.86, 'rgba(160,190,230,.06)');

      /* rotor rows, drawn from the side: each blade's span projects to r*cos(angle), so the rows visibly turn */
      const blurOf = (R) => clamp(((R.sp === 1 ? E.n1 * 2.8 : E.n2 * 3.6) / 100 / 60 * R.n - 0.2) / 0.5, 0, 1);
      const row = (R, near) => {
        const ph = R.sp === 1 ? E.ph1 : E.ph2, bl = blurOf(R), xc = X(R.x), hw = R.w * Lp / 2;
        g.fillStyle = R.c;
        for (let i = 0; i < R.n; i++) {
          const th = ph + i * TAU / R.n, s = Math.sin(th), c = Math.cos(th);
          if (near ? s < 0 : s >= 0) continue;
          const ya = cy - R.r0 * c * Rp, yb = cy - R.r1 * c * Rp, sk = hw * 0.55 * s;
          g.globalAlpha = (near ? 0.35 + 0.6 * s : 0.22) * (1 - 0.72 * bl);
          g.beginPath(); g.moveTo(xc - hw + sk, yb); g.lineTo(xc + hw + sk, yb); g.lineTo(xc + hw - sk, ya); g.lineTo(xc - hw - sk, ya); g.closePath(); g.fill();
        }
        if (near && bl > 0) {   // fast: the row turns into a soft disc
          [1, -1].forEach((sg) => {
            const y0 = cy - sg * R.r0 * Rp, y1 = cy - sg * R.r1 * Rp, gr = g.createLinearGradient(0, y0, 0, y1);
            gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, R.c);
            g.globalAlpha = 0.42 * bl; g.fillStyle = gr; g.fillRect(xc - hw, Math.min(y0, y1), hw * 2, Math.abs(y1 - y0));
          });
        }
        g.globalAlpha = 1;
      };
      ROWS.forEach((R) => row(R, false));

      /* inner body, spinner, shafts */
      const body = g.createLinearGradient(0, Y(0.3), 0, Y(-0.3)); body.addColorStop(0, '#5A6575'); body.addColorStop(0.5, '#3D4654'); body.addColorStop(1, '#5A6575');
      band(hub, zero, 0.04, 0.985, body, true);
      const spn = g.createLinearGradient(X(0.04), 0, X(0.15), 0); spn.addColorStop(0, '#E9EEF4'); spn.addColorStop(1, '#AAB4C2');
      band(hub, zero, 0.04, 0.15, spn, true);
      g.fillStyle = 'rgba(30,40,55,.6)'; g.fillRect(X(0.04), cy - 0.6, X(0.15) - X(0.04), 1.2);
      g.fillStyle = C.lp; g.globalAlpha = 0.95; g.fillRect(X(0.15), Y(0.045), X(0.775) - X(0.15), Y(-0.045) - Y(0.045));
      g.fillStyle = C.hp; [1, -1].forEach((sg) => g.fillRect(X(0.3), Math.min(Y(sg * 0.08), Y(sg * 0.125)), X(0.6) - X(0.3), Math.abs(Y(0.125) - Y(0.08))));
      g.globalAlpha = 1;
      /* disc webs from shaft to each rotor */
      ROWS.forEach((R) => {
        if (R.fan) return;
        g.strokeStyle = R.sp === 1 ? C.lp : C.hp; g.globalAlpha = 0.55; g.lineWidth = Math.max(1, R.w * Lp * 0.45);
        const r0 = R.sp === 1 ? 0.045 : 0.125;
        [1, -1].forEach((sg) => { g.beginPath(); g.moveTo(X(R.x), Y(sg * r0)); g.lineTo(X(R.x), Y(sg * R.r0)); g.stroke(); });
      });
      g.globalAlpha = 1;

      /* static vanes */
      g.fillStyle = 'rgba(150,162,178,.75)';
      VANES.forEach((x) => {
        const a = hub(x), o = coreTip(x), hw = 0.0035 * Lp;
        [1, -1].forEach((sg) => { g.beginPath(); g.moveTo(X(x) - hw, Y(sg * o)); g.lineTo(X(x) + hw, Y(sg * o)); g.lineTo(X(x) + hw * 2, Y(sg * a)); g.lineTo(X(x), Y(sg * a)); g.fill(); });
      });
      [0.29, 0.305].forEach((x, i) => {   // fan outlet guide vanes in the bypass duct
        const a = coreOut(x), o = nacIn(x), hw = 0.006 * Lp;
        g.fillStyle = i ? 'rgba(150,162,178,.35)' : 'rgba(170,182,198,.8)';
        [1, -1].forEach((sg) => { g.beginPath(); g.moveTo(X(x) - hw, Y(sg * o)); g.lineTo(X(x) + hw, Y(sg * o)); g.lineTo(X(x) + hw * 1.6, Y(sg * a)); g.lineTo(X(x) - hw * 0.4, Y(sg * a)); g.fill(); });
      });

      ROWS.forEach((R) => row(R, true));

      /* combustor: liner + flame that grows with fuel flow */
      g.strokeStyle = 'rgba(200,210,225,.55)'; g.lineWidth = 1.2;
      [1, -1].forEach((sg) => {
        const y0 = Y(sg * 0.385), y1 = Y(sg * 0.285);
        g.beginPath(); g.roundRect ? g.roundRect(X(0.472), Math.min(y0, y1), X(0.548) - X(0.472), Math.abs(y1 - y0), 6) : g.rect(X(0.472), Math.min(y0, y1), X(0.548) - X(0.472), Math.abs(y1 - y0)); g.stroke();
        g.fillStyle = '#C9D2DE'; g.beginPath(); g.arc(X(0.471), Y(sg * 0.335), Math.max(1.5, Rp * 0.018), 0, TAU); g.fill();
      });
      g.globalCompositeOperation = 'lighter';
      if (E.lit && E.ff > 0) {
        const fi = clamp(E.ff / 4000, 0.1, 1);
        [1, -1].forEach((sg) => {
          for (let j = 0; j < 6; j++) {
            const x = 0.478 + j * 0.012 + (Math.random() - 0.5) * 0.004, r = 0.335 + (Math.random() - 0.5) * 0.03;
            const rad = (0.014 + 0.026 * fi) * Lp * (0.8 + 0.4 * Math.random()) * (1 - j * 0.07);
            const gr = g.createRadialGradient(X(x), Y(sg * r), 0, X(x), Y(sg * r), rad);
            gr.addColorStop(0, 'rgba(255,245,190,' + (0.55 + 0.3 * fi) + ')'); gr.addColorStop(0.35, 'rgba(255,170,60,' + (0.35 + 0.3 * fi) + ')'); gr.addColorStop(1, 'rgba(255,90,30,0)');
            g.fillStyle = gr; g.beginPath(); g.arc(X(x), Y(sg * r), rad, 0, TAU); g.fill();
          }
        });
      }
      if (E.phase === 'start' && E.n2 > 11 && E.n2 < 50 && E.ign < 0.08) {   // igniter spark
        [1, -1].forEach((sg) => { g.fillStyle = 'rgba(200,230,255,.9)'; g.beginPath(); g.arc(X(0.49), Y(sg * 0.37), Rp * 0.025, 0, TAU); g.fill(); });
      }
      /* turbine heat glow, exhaust plume */
      const heat = clamp((E.egt - 250) / 750, 0, 1);
      if (heat > 0) {
        const tg = g.createLinearGradient(X(0.55), 0, X(0.8), 0); tg.addColorStop(0, 'rgba(255,90,40,' + (0.4 * heat) + ')'); tg.addColorStop(1, 'rgba(255,90,40,0)');
        band(coreTip, hub, 0.555, 0.8, tg);
      }
      const th = thrustKN(E) / MAX_KN;
      if (th > 0.005) {
        const pg = g.createLinearGradient(X(0.86), 0, X(1.3), 0); pg.addColorStop(0, 'rgba(255,150,90,' + (0.08 + 0.22 * th) + ')'); pg.addColorStop(1, 'rgba(255,150,90,0)');
        band(plumeOut, zero, 0.86, 1.32, pg, true); band((x) => -plumeOut(x), zero, 0.86, 1.32, pg, true);
        const bgj = g.createLinearGradient(X(0.63), 0, X(1.3), 0); bgj.addColorStop(0, 'rgba(190,228,255,' + (0.05 + 0.12 * th) + ')'); bgj.addColorStop(1, 'rgba(190,228,255,0)');
        band((x) => 0.78 - (x - 0.63) * 0.12, (x) => (x < 0.86 ? coreOut(x) : plumeOut(x)), 0.63, 1.32, bgj);
      }
      g.globalCompositeOperation = 'source-over';

      /* casing and nacelle (cut walls) */
      const cs = g.createLinearGradient(0, Y(0.52), 0, Y(0.33)); cs.addColorStop(0, '#8792A2'); cs.addColorStop(1, '#5D6878');
      band(coreOut, coreTip, 0.215, 0.86, cs, true);
      const cs2 = g.createLinearGradient(0, Y(-0.52), 0, Y(-0.33)); cs2.addColorStop(0, '#8792A2'); cs2.addColorStop(1, '#5D6878');
      band((x) => -coreOut(x), (x) => -coreTip(x), 0.215, 0.86, cs2, true);
      const nc = g.createLinearGradient(0, Y(1), 0, Y(0.8)); nc.addColorStop(0, '#E4E9EF'); nc.addColorStop(1, '#A7B1BE');
      band(nacOut, nacIn, 0, 0.63, nc, true);
      const nc2 = g.createLinearGradient(0, Y(-1), 0, Y(-0.8)); nc2.addColorStop(0, '#E4E9EF'); nc2.addColorStop(1, '#A7B1BE');
      band((x) => -nacOut(x), (x) => -nacIn(x), 0, 0.63, nc2, true);
      /* hatch lines on the cut walls, like a drawing section */
      g.save(); g.strokeStyle = 'rgba(40,50,65,.18)'; g.lineWidth = 1;
      for (let x = 0.03; x < 0.6; x += 0.022) [1, -1].forEach((sg) => { g.beginPath(); g.moveTo(X(x), Y(sg * (nacIn(x) + 0.012))); g.lineTo(X(x + 0.016), Y(sg * (nacOut(x + 0.016) - 0.012))); g.stroke(); });
      g.restore();

      /* particles */
      const vis = clamp(E.n1 / 12, 0.12, 1);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      P.forEach((p) => {
        const v = flowV(p) * p.v;
        p.x += v * dt;
        if (p.x > 1.32) { p.x = -0.15 - Math.random() * 0.05; p.f = Math.random(); }
        const r = rOf(p), y = Y(p.s * r), x = X(p.x);
        let col, a;
        if (p.t) { col = mix(E.lit ? HOT : COLD, p.x); a = 0.85 * (p.x > 0.86 ? 1 - (p.x - 0.86) / 0.46 : 1); }
        else { col = [190, 228, 255]; a = 0.6 * (p.x > 0.63 ? 1 - (p.x - 0.63) / 0.69 * 0.9 : 1); }
        if (p.x < 0) a *= 1 + p.x / 0.2;
        a *= vis; if (a <= 0.01) return;
        const len = Math.max(1.2, v * 0.06 * Lp);
        g.strokeStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + a.toFixed(3) + ')';
        g.lineWidth = p.t ? 1.9 : 1.5;
        g.beginPath(); g.moveTo(x - len, y); g.lineTo(x, y); g.stroke();
      });
      g.globalCompositeOperation = 'source-over';

      /* labels */
      if (st.labels) {
        const fs = small ? 9.5 : 12, font = getComputedStyle(host).fontFamily || 'sans-serif';
        g.font = '600 ' + fs + 'px ' + font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        const top = [['Fan', 0.125, 0.8, 0, C.fan], ['LPC', 0.257, 0.39, 1, C.lpc], ['HPC', 0.385, 0.35, 0, C.hpc], ['Combustor', 0.51, 0.36, 1, C.comb], ['HPT', 0.579, 0.35, 0, C.hpt], ['LPT', 0.69, 0.41, 1, C.lpt], ['Exhaust', 0.95, 0.2, 0, C.noz]];
        const bot = [['Spinner', 0.08, 0.13, 1, '#DDE3EA'], ['Bypass duct', 0.4, 0.68, 1, C.byp], ['HP shaft (N2)', 0.47, 0.1, 0, C.hp], ['LP shaft (N1)', 0.72, 0.03, 1, C.lp]];
        const yTop = [cy - Rp - m + fs + 2, cy - Rp - 6], yBot = [cy + Rp + m - 6, cy + Rp + fs + 4];
        const lab = (L, sg) => {
          const tx = X(L[1]), ty = sg > 0 ? yTop[L[3]] : yBot[L[3]], px = X(L[1]), py = Y(sg * L[2]);
          g.strokeStyle = 'rgba(225,232,242,.45)'; g.lineWidth = 1;
          g.beginPath(); g.moveTo(tx, sg > 0 ? ty + 3 : ty - fs - 1); g.lineTo(px, py); g.stroke();
          g.fillStyle = L[4]; g.beginPath(); g.arc(px, py, 2.6, 0, TAU); g.fill();
          g.lineWidth = 3; g.strokeStyle = 'rgba(12,20,34,.9)'; g.strokeText(L[0], tx, ty);
          g.fillStyle = '#E8EEF6'; g.fillText(L[0], tx, ty);
        };
        top.forEach((L) => lab(L, 1)); bot.forEach((L) => lab(L, -1));
      }

      /* front view of the fan (top right) */
      const ir = H * 0.15, ix = W - ir - 10, iy = ir + 10;
      const lip = g.createRadialGradient(ix - ir * 0.3, iy - ir * 0.3, ir * 0.2, ix, iy, ir);
      lip.addColorStop(0, '#F2F5F8'); lip.addColorStop(1, '#8F9AA9');
      g.fillStyle = lip; g.beginPath(); g.arc(ix, iy, ir, 0, TAU); g.fill();
      g.fillStyle = '#121A27'; g.beginPath(); g.arc(ix, iy, ir * 0.88, 0, TAU); g.fill();
      const fb = blurOf(ROWS[0]), ghosts = fb > 0.05 ? 4 : 1;
      for (let gh = 0; gh < ghosts; gh++) {
        g.globalAlpha = gh ? (0.5 * (1 - fb * 0.5)) / (gh + 1) : 1 - 0.6 * fb;
        for (let i = 0; i < 18; i++) {
          const a = -E.ph1 + i * TAU / 18 + gh * 0.05, r0 = ir * 0.28, r1 = ir * 0.86;
          const P2 = (ang, r) => [ix + r * Math.cos(ang), iy + r * Math.sin(ang)];
          const p1 = P2(a - 0.1, r0), p2 = P2(a + 0.12, r0), p3 = P2(a + 0.34, r1), p4 = P2(a + 0.14, r1), cA = P2(a + 0.3, r0 + (r1 - r0) * 0.55), cB = P2(a + 0.05, r0 + (r1 - r0) * 0.5);
          const bg2 = g.createLinearGradient(p1[0], p1[1], p3[0], p3[1]); bg2.addColorStop(0, '#7E8999'); bg2.addColorStop(1, '#D5DCE5');
          g.fillStyle = bg2; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.quadraticCurveTo(cA[0], cA[1], p3[0], p3[1]); g.lineTo(p4[0], p4[1]); g.quadraticCurveTo(cB[0], cB[1], p1[0], p1[1]); g.fill();
        }
      }
      g.globalAlpha = 1;
      if (fb > 0) { g.fillStyle = 'rgba(170,182,198,' + (0.35 * fb) + ')'; g.beginPath(); g.arc(ix, iy, ir * 0.86, 0, TAU); g.arc(ix, iy, ir * 0.28, 0, TAU, true); g.fill(); }
      const sp = g.createRadialGradient(ix - ir * 0.08, iy - ir * 0.08, 0, ix, iy, ir * 0.28); sp.addColorStop(0, '#F4F7FA'); sp.addColorStop(1, '#8D98A7');
      g.fillStyle = sp; g.beginPath(); g.arc(ix, iy, ir * 0.28, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = Math.max(1.4, ir * 0.05); g.lineCap = 'round';   // painted swirl on the spinner
      g.beginPath();
      for (let i = 0; i <= 30; i++) { const t = i / 30, a = -E.ph1 + t * 4.4, r = t * ir * 0.25; g.lineTo(ix + r * Math.cos(a), iy + r * Math.sin(a)); }
      g.stroke();
      g.fillStyle = 'rgba(225,232,242,.7)'; g.font = '600 ' + (small ? 9 : 10.5) + 'px ' + (getComputedStyle(host).fontFamily || 'sans-serif'); g.textAlign = 'center';
      g.fillText('FRONT VIEW', ix, iy + ir + (small ? 11 : 13));
    }

    /* loop */
    function tick(now) {
      st.raf = 0;
      if (!host.isConnected) { if (st.snd) { try { st.snd.ctx.close(); } catch (e) { /* closed */ } } if (st.v3) st.v3.dispose(); return; }
      const dt = Math.min(0.1, st.last ? (now - st.last) / 1000 : 1 / 60); st.last = now;
      stepEngine(E, dt);
      const ev = E.events.splice(0);
      if (st.snd) { if (st.snd.on) ev.forEach(st.snd.event); st.snd.update(E); }
      if (st.view === '3d' && st.v3) st.v3.frame(E, dt, st.labels, ev); else { resize(); draw(dt); }
      if (++st.frame % 3 === 0 || st.dirty) readouts();
      st.dirty = false;
      kick();
    }
    function kick() { if (!st.raf && (st.seen || st.force) && !document.hidden) st.raf = requestAnimationFrame(tick); }
    function audioState() {
      if (!st.snd) return;
      const want = st.snd.on && st.seen && !document.hidden;
      if (want) st.snd.ctx.resume(); else if (st.snd.ctx.state === 'running') st.snd.ctx.suspend();
    }
    if (window.IntersectionObserver) new IntersectionObserver((es) => { st.seen = es[0].isIntersecting; if (!st.seen) st.last = 0; audioState(); kick(); }).observe(host);
    document.addEventListener('visibilitychange', () => { st.last = 0; audioState(); kick(); });
    if (window.ResizeObserver) new ResizeObserver(() => { st.dirty = true; kick(); }).observe(stage);
    /* 3D view (js/turbofan3d.js + three.js from a CDN): shown by default once it loads; offline / no WebGL -> stays 2D */
    const box3 = host.querySelector('.tf-3d');
    function load3d() {
      if (st.v3p) return st.v3p;
      st.v3p = new Promise((ok, bad) => {
        if (window.MSTurbofan3D) return ok();
        const s = document.createElement('script'); s.src = 'js/turbofan3d.js?v=1'; s.onload = ok; s.onerror = bad; document.head.appendChild(s);
      }).then(() => window.MSTurbofan3D.create(box3, GEO)).then((v) => { st.v3 = v; return v; });
      st.v3p.catch(() => { const b = host.querySelector('[data-act="v3"]'); b.disabled = true; b.title = 'ภาพ 3D ใช้ไม่ได้บนอุปกรณ์นี้ (ต้องมี WebGL และอินเทอร์เน็ต)'; setView('2d'); });
      return st.v3p;
    }
    function setView(v) {
      st.view = v;
      const on3 = v === '3d' && !!st.v3;
      box3.hidden = !on3; cv.hidden = on3;
      host.querySelectorAll('.tf-seg .gb-b').forEach((b) => { const me = b.dataset.act === (v === '3d' ? 'v3' : 'v2'); b.classList.toggle('on', me); b.setAttribute('aria-pressed', me); });
      if (v === '3d' && !st.v3) load3d().then(() => { if (st.view === '3d') setView('3d'); }).catch(() => {});
      st.dirty = true; kick();
    }
    if (window.WebGLRenderingContext) setView('3d');
    setLever(0); resize(); readouts(); kick();
    /* hooks for tests / other scripts */
    host._tf = { E, setLever, force: (on) => { st.force = on; kick(); }, run: (sec) => { for (let t = 0; t < sec; t += 1 / 60) stepEngine(E, 1 / 60); E.events.length = 0; readouts(); }, setView, view: () => st };
  }

  const GEO = { hub, coreTip, coreOut, nacIn, ROWS, VANES };
  window.MSTurbofan = { mount: (root) => (root || document).querySelectorAll('.nt-turbofan').forEach(mount), geo: GEO };
})();
