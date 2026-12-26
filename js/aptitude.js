/* MORNING STAR - aptitude tests (#subject/aptitude/test/<id>), opened by js/study.js.
   Every run makes new questions, so the tests can be practised again and again.
   API: window.APT.open(el, id, host) / APT.stop() / APT.TESTS / APT.gen(id, i)
   host = { lang, best(id) -> number|null, finish(id, pct, more), back: '#…', lesson(id) -> '#…' }
   Question text is made by functions, so a language switch in the middle of a test redraws the same question. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const nf = (n) => Number(n).toLocaleString('en-US');
  let host = null, view = null, lang = 'th';
  const L = (th, en) => lang === 'en' ? en : th;

  /* ---------- Test list ---------- */
  const TESTS = {
    series: { th: 'อนุกรมตัวเลข', en: 'Number series', cat: ['ตรรกะ', 'Logical'], kind: 'mc', n: 15, secs: 360,
      sub: ['หาตัวเลขถัดไปของชุด', 'Find the next number'],
      rules: [['ดูว่าตัวเลขเปลี่ยนไปอย่างไร แล้วเลือกตัวถัดไป', 'See how the numbers change, then choose the next one'], ['คิดในใจ ไม่ใช้เครื่องคิดเลข', 'Work in your head, no calculator']] },
    math: { th: 'คณิตคิดเร็ว', en: 'Mental maths', cat: ['คำนวณ', 'Numerical'], kind: 'mc', n: 20, secs: 480,
      sub: ['บวก ลบ คูณ หาร เปอร์เซ็นต์ และโจทย์การบิน', 'Arithmetic, percentages and flying sums'],
      rules: [['มีทั้งเลขล้วนและโจทย์ความเร็ว เวลา น้ำมัน การลดระดับ', 'Plain sums, plus speed, time, fuel and descent questions'], ['คิดในใจ ไม่ใช้เครื่องคิดเลข', 'Work in your head, no calculator']] },
    rotation: { th: 'หมุนภาพเครื่องบิน', en: 'Aircraft rotation', cat: ['มิติสัมพันธ์', 'Spatial'], kind: 'mc', n: 15, secs: 240,
      sub: ['หาลำที่เหมือนต้นแบบ และบอกทิศหัวเครื่อง', 'Match the turned aircraft and read its heading'],
      rules: [['ต้นแบบมีจุดแดงที่ปีกซ้าย และแถบเหลืองที่หางขวา หาลำที่เป็นลำเดียวกันแต่ถูกหมุน', 'The model has a red dot on the left wing and a yellow bar on the right tail. Find the same aircraft, turned'], ['บางข้อให้บอกทิศที่หัวเครื่องชี้ไป', 'Some questions ask where the nose points']] },
    jigsaw: { th: 'ประกอบชิ้นส่วน', en: 'Spatial jigsaw', cat: ['มิติสัมพันธ์', 'Spatial'], kind: 'mc', n: 12, secs: 300,
      sub: ['เลือกชิ้นที่เติมช่องว่างได้พอดี', 'Choose the piece that fills the gap'],
      rules: [['หมุนชิ้นส่วนได้ แต่พลิกกลับด้านไม่ได้', 'A piece may be turned, but not flipped over']] },
    attitude: { th: 'อ่านเครื่องวัดท่าบิน', en: 'Attitude indicator', cat: ['มิติสัมพันธ์', 'Spatial'], kind: 'mc', n: 15, secs: 240,
      sub: ['ดูเส้นขอบฟ้าแล้วบอกท่าทางของเครื่อง', 'Read the horizon and tell how the aircraft sits'],
      rules: [['สัญลักษณ์เครื่องบินสีเหลืองอยู่กับที่ เส้นขอบฟ้าเป็นตัวขยับ', 'The yellow aircraft symbol stays still; the horizon moves'], ['บางข้อตอบเป็นภาพเครื่องบินที่มองจากด้านหลัง', 'Some answers are pictures of the aircraft seen from behind']] },
    memory: { th: 'จำคำสั่ง ATC', en: 'ATC memory', cat: ['ความจำ', 'Memory'], kind: 'mc', n: 10, secs: 300,
      sub: ['จำตัวเลขจากคำสั่ง แล้วตอบหลังข้อความหายไป', 'Remember the numbers after the message is gone'],
      rules: [['คำสั่งแสดงครั้งเดียว 5–9 วินาที แล้วหายไป', 'Each message is shown once, for 5 to 9 seconds'], ['เริ่มที่ 3 รายการ แล้วเพิ่มเป็น 5 รายการ', 'It starts with 3 items and grows to 5'], ['ห้ามจดลงกระดาษ', 'Do not write anything down']] },
    joystick: { th: 'บังคับจอยสติ๊ก', en: 'Joystick tracking', cat: ['มือกับตา', 'Hand-eye'], kind: 'joy', secs: 60,
      sub: ['ประคองจุดให้อยู่ในวงที่เคลื่อนที่', 'Keep the dot inside the moving ring'],
      rules: [['บังคับได้ 3 ทาง: ลากคันบังคับบนจอ · ปุ่มลูกศรหรือ W A S D · จอยสติ๊ก USB จริง', 'Three ways to control: drag the on-screen stick · arrow keys or W A S D · a real USB joystick'], ['จุดมีแรงเฉื่อยและมีลมพัด คะแนนคือเวลาที่อยู่ในวง', 'The dot has inertia and there is wind. Your score is the time spent in the ring']] },
    multitask: { th: 'ทำหลายอย่างพร้อมกัน', en: 'Multitasking', cat: ['หลายงาน', 'Multitask'], kind: 'multi', secs: 90,
      sub: ['เลขคณิต ไฟเตือน และมาตรวัด ในเวลาเดียวกัน', 'Sums, warning lights and a gauge at once'],
      rules: [['เลขคณิต: ตอบว่าสมการถูก (F) หรือผิด (J)', 'Sums: is the equation right (F) or wrong (J)?'], ['ไฟเตือน: กดดวงที่ติดภายใน 2.5 วินาที (ปุ่ม 1–4)', 'Lights: press the lit one within 2.5 seconds (keys 1–4)'], ['มาตรวัด: เข็มเข้าโซนแดงเมื่อไร กด "ปรับ" (Space)', 'Gauge: when the needle enters a red zone, press Reset (Space)']] }
  };

  /* ---------- Shared helpers ---------- */
  function numOptions(ans, gen) {
    const out = [ans], seen = new Set([ans]);
    for (let g = 0; out.length < 4 && g < 300; g++) {
      const c = gen();
      if (Number.isFinite(c) && !seen.has(c) && c >= 0) { seen.add(c); out.push(c); }
    }
    for (let k = 1; out.length < 4; k++) if (!seen.has(ans + k)) { seen.add(ans + k); out.push(ans + k); }
    shuffle(out);
    return { opts: out, a: out.indexOf(ans) };
  }

  /* ---------- 1. Number series ---------- */
  function genSeries() {
    const t = rnd(0, 8);
    let seq, next, ex;
    if (t === 0) {
      const d = pick([3, 4, 5, 6, 7, 8, 9, 11, 12, 15, -3, -4, -6, -7, -9]), a = d < 0 ? rnd(60, 99) : rnd(2, 40);
      seq = [0, 1, 2, 3, 4].map((i) => a + d * i); next = a + d * 5;
      ex = () => d > 0 ? L('เพิ่มขึ้นทีละ ' + d, 'Add ' + d + ' each time') : L('ลดลงทีละ ' + (-d), 'Take away ' + (-d) + ' each time');
    } else if (t === 1) {
      const a = rnd(1, 6), r = pick([2, 3]);
      seq = [0, 1, 2, 3, 4].map((i) => a * Math.pow(r, i)); next = a * Math.pow(r, 5);
      ex = () => L('คูณด้วย ' + r + ' ทุกครั้ง', 'Multiply by ' + r + ' each time');
    } else if (t === 2) {
      const a = rnd(1, 20), d = rnd(1, 5), k = rnd(1, 3); seq = [a];
      for (let i = 0; i < 4; i++) seq.push(seq[i] + d + k * i);
      next = seq[4] + d + k * 4;
      const ds = [0, 1, 2, 3, 4].map((i) => '+' + (d + k * i)).join(', ');
      ex = () => L('ผลต่างเพิ่มขึ้นทีละ ' + k + ' (' + ds + ')', 'The step grows by ' + k + ' (' + ds + ')');
    } else if (t === 3) {
      const a = rnd(1, 15), d1 = rnd(2, 6), b = rnd(20, 60), d2 = pick([-3, -2, 2, 3, 5]);
      seq = []; for (let i = 0; i < 4; i++) { seq.push(a + d1 * i); if (i < 3) seq.push(b + d2 * i); }
      next = b + d2 * 3;
      ex = () => L('สองชุดสลับกัน: ชุดแรกเพิ่มทีละ ' + d1 + ' ชุดที่สอง' + (d2 > 0 ? 'เพิ่มทีละ ' + d2 : 'ลดทีละ ' + (-d2)) + ' ตัวถัดไปอยู่ในชุดที่สอง',
        'Two series take turns: the first adds ' + d1 + ', the second ' + (d2 > 0 ? 'adds ' + d2 : 'takes away ' + (-d2)) + '. The next number belongs to the second');
    } else if (t === 4) {
      const n0 = rnd(1, 6), c = rnd(0, 5);
      seq = [0, 1, 2, 3, 4].map((i) => (n0 + i) * (n0 + i) + c); next = (n0 + 5) * (n0 + 5) + c;
      ex = () => L('เลขยกกำลังสอง', 'Square numbers') + ' n²' + (c ? ' + ' + c : '') + ', n = ' + n0 + ', ' + (n0 + 1) + ', ' + (n0 + 2) + ', …';
    } else if (t === 5) {
      seq = [rnd(1, 5), rnd(2, 7)];
      while (seq.length < 6) seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
      next = seq[4] + seq[5];
      ex = () => L('แต่ละตัวเท่ากับสองตัวก่อนหน้าบวกกัน', 'Each number is the sum of the two before it') + ' (' + seq[4] + ' + ' + seq[5] + ')';
    } else if (t === 6) {
      const m = pick([2, 3]), c = rnd(1, 6); seq = [rnd(1, 5)];
      for (let i = 0; i < 5; i++) seq.push(i % 2 === 0 ? seq[i] * m : seq[i] + c);
      next = seq[5] + c;                         // the 6th step (i = 5) is a "+c" step
      ex = () => L('สลับกันระหว่าง ×' + m + ' และ +' + c, 'Take turns: ×' + m + ', then +' + c);
    } else if (t === 7) {
      const c = pick([1, 2, 3, -1, -2]); seq = [rnd(3, 7)];
      for (let i = 0; i < 4; i++) seq.push(seq[i] * 2 + c);
      next = seq[4] * 2 + c;
      ex = () => L('คูณ 2 แล้ว' + (c > 0 ? 'บวก ' + c : 'ลบ ' + (-c)), 'Double, then ' + (c > 0 ? 'add ' + c : 'take away ' + (-c)));
    } else {
      const k = rnd(1, 5), r = pick([2, 3]);
      seq = [5, 4, 3, 2, 1].map((p) => k * Math.pow(r, p)); next = k;
      ex = () => L('หารด้วย ' + r + ' ทุกครั้ง', 'Divide by ' + r + ' each time');
    }
    const step = Math.max(2, Math.abs(next - seq[seq.length - 1]));
    const o = numOptions(next, () => next + pick([-1, 1]) * pick([1, 2, rnd(1, step), step, Math.round(step / 2) || 1]));
    return { q: () => '<div class="apt-seq">' + seq.map(nf).join('<i>,</i> ') + '<i>,</i> <b>?</b></div>', opts: () => o.opts.map(nf), a: o.a, ex, seq, next };
  }

  /* ---------- 2. Mental maths ---------- */
  function genMath() {
    const t = rnd(0, 11);
    let q, ans, unit = () => '', ex;
    const MIN = () => L(' นาที', ' min');
    if (t === 0) { const a = rnd(120, 899), b = rnd(45, 499); q = () => a + ' + ' + b; ans = a + b; ex = () => a + ' + ' + b + ' = ' + ans; }
    else if (t === 1) { const a = rnd(300, 999), b = rnd(45, a - 50); q = () => a + ' − ' + b; ans = a - b; ex = () => a + ' − ' + b + ' = ' + ans; }
    else if (t === 2) { const a = rnd(12, 49), b = rnd(3, 9); q = () => a + ' × ' + b; ans = a * b; ex = () => a + ' × ' + b + ' = ' + ans; }
    else if (t === 3) { const b = rnd(3, 12), r = rnd(6, 40); q = () => (b * r) + ' ÷ ' + b; ans = r; ex = () => (b * r) + ' ÷ ' + b + ' = ' + r; }
    else if (t === 4) { const p = pick([10, 15, 20, 25, 30, 40, 50, 75]), y = 20 * rnd(2, 30); q = () => L(p + '% ของ ' + y, p + '% of ' + y); ans = p * y / 100; ex = () => y + ' × ' + p + ' ÷ 100 = ' + ans; }
    else if (t === 5 || t === 6) {
      let gs, mins, d;
      do { gs = pick([90, 100, 120, 150, 180, 210, 240]); mins = pick([10, 12, 15, 20, 30, 40, 45]); d = gs * mins / 60; } while (d % 1);
      if (t === 5) { q = () => L('ความเร็วภาคพื้น ' + gs + ' kt บินนาน ' + mins + ' นาที ได้ระยะทางกี่ NM', 'Ground speed ' + gs + ' kt for ' + mins + ' minutes. How many NM?'); ans = d; unit = () => ' NM'; ex = () => gs + ' × ' + mins + ' ÷ 60 = ' + d + ' NM'; }
      else { q = () => L('ระยะทาง ' + d + ' NM ความเร็วภาคพื้น ' + gs + ' kt ใช้เวลากี่นาที', d + ' NM at a ground speed of ' + gs + ' kt. How many minutes?'); ans = mins; unit = MIN; ex = () => d + ' ÷ ' + gs + ' × 60 = ' + mins + MIN(); }
    }
    else if (t === 7) {
      let rate, mins, f;
      do { rate = pick([6, 8, 9, 10, 12, 14]); mins = pick([30, 45, 90, 120, 150]); f = rate * mins / 60; } while (f % 1);
      q = () => L('อัตราสิ้นเปลือง ' + rate + ' แกลลอน/ชม. บินนาน ' + mins + ' นาที ใช้น้ำมันกี่แกลลอน', 'Fuel flow ' + rate + ' gal/h for ' + mins + ' minutes. How many gallons?');
      ans = f; unit = () => ' gal'; ex = () => rate + ' × ' + mins + ' ÷ 60 = ' + f + ' gal';
    }
    else if (t === 8) { const rate = pick([500, 700, 1000]), m = rnd(3, 12), alt = rate * m; q = () => L('ลดระดับ ' + nf(alt) + ' ft ด้วยอัตรา ' + rate + ' ft/นาที ใช้เวลากี่นาที', 'Descend ' + nf(alt) + ' ft at ' + rate + ' ft/min. How many minutes?'); ans = m; unit = MIN; ex = () => nf(alt) + ' ÷ ' + rate + ' = ' + m + MIN(); }
    else if (t === 9) {
      const tas = 5 * rnd(20, 40), w = rnd(5, 35), hd = Math.random() < 0.5; ans = hd ? tas - w : tas + w;
      q = () => L('TAS ' + tas + ' kt ' + (hd ? 'ลมปะทะหน้า ' : 'ลมส่งท้าย ') + w + ' kt ความเร็วภาคพื้นเท่าใด', 'TAS ' + tas + ' kt, ' + (hd ? 'headwind ' : 'tailwind ') + w + ' kt. What is the ground speed?');
      unit = () => ' kt'; ex = () => tas + (hd ? ' − ' : ' + ') + w + ' = ' + ans + ' kt';
    }
    else if (t === 10) { const k = rnd(3, 12); ans = 3 * k; q = () => L('กฎ 3:1 ต้องลดระดับ ' + nf(k * 1000) + ' ft ควรเริ่มลดห่างจากจุดหมายกี่ NM', '3:1 rule: ' + nf(k * 1000) + ' ft to lose. How many NM out should you start down?'); unit = () => ' NM'; ex = () => L('ทุก 1,000 ft ใช้ระยะ 3 NM: ', '3 NM for every 1,000 ft: ') + k + ' × 3 = ' + ans + ' NM'; }
    else { const f = pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8]]), base = f[1] * rnd(4, 30); ans = base / f[1] * f[0]; q = () => L(f[0] + '/' + f[1] + ' ของ ' + base, f[0] + '/' + f[1] + ' of ' + base); ex = () => base + ' ÷ ' + f[1] + ' × ' + f[0] + ' = ' + ans; }
    const o = numOptions(ans, () => pick([ans + rnd(1, 9), ans - rnd(1, 9), ans + 10, ans - 10, Math.round(ans * 1.1), Math.round(ans * 0.9), ans * 2]));
    return { q: () => '<div class="apt-math">' + q() + (t < 5 || t === 11 ? ' = ?' : '') + '</div>', opts: () => o.opts.map((n) => nf(n) + unit()), a: o.a, ex, ans };
  }

  /* ---------- 3. Aircraft rotation ---------- */
  // dot = side of the red dot (-1 left wing, 1 right), bar = side of the yellow tail bar; the model is (-1, 1)
  const planeG = (rot, dot, bar) => '<g transform="rotate(' + rot + ')">' +
    '<path class="ap-w" d="M-5,-8 L-46,12 L-46,19 L-5,11Z M5,-8 L46,12 L46,19 L5,11Z M-4,30 L-19,40 L-19,45 L-4,41Z M4,30 L19,40 L19,45 L4,41Z"/>' +
    '<path class="ap-b" d="M0,-48 C5,-43 6,-33 6,-20 L6,28 C6,36 3,43 0,47 C-3,43 -6,36 -6,28 L-6,-20 C-6,-33 -5,-43 0,-48Z"/>' +
    '<path class="ap-g" d="M-4,-35 Q0,-41 4,-35 L3.4,-31 Q0,-33 -3.4,-31Z"/>' +
    '<circle class="ap-dot" cx="' + dot * 38 + '" cy="13" r="6"/><rect class="ap-bar" x="' + (bar > 0 ? 7 : -19) + '" y="37" width="12" height="6" rx="1"/></g>';
  const planeSvg = (rot, dot, bar) => '<svg class="apt-plane" viewBox="-54 -54 108 108" aria-hidden="true">' + planeG(rot, dot, bar) + '</svg>';
  const DIRS = ['N 360°', 'NE 045°', 'E 090°', 'SE 135°', 'S 180°', 'SW 225°', 'W 270°', 'NW 315°'];
  function genRotation(i) {
    if (i % 3 === 2) {                           // heading question
      const h = rnd(0, 7), cand = [(h + 4) % 8, (8 - h) % 8, (h + 2) % 8, (h + 6) % 8, (h + 1) % 8].filter((v, k, a) => v !== h && a.indexOf(v) === k);
      const o = shuffle([h].concat(shuffle(cand).slice(0, 3)));
      const compass = '<svg class="apt-compass" viewBox="-60 -60 120 120" aria-hidden="true"><circle class="ap-ring" r="57"/><text x="0" y="-45">N</text>' +
        '<g transform="scale(.72)">' + planeG(h * 45, -1, 1) + '</g></svg>';
      return { q: () => '<div class="apt-fig">' + compass + '</div><p class="apt-ask">' + L('หัวเครื่องชี้ไปทิศใด (มองจากด้านบน ทิศเหนืออยู่บน)', 'Which way does the nose point? (Seen from above, north is up)') + '</p>',
        opts: () => o.map((k) => DIRS[k]), a: o.indexOf(h), ex: () => L('หัวเครื่องชี้ไปทาง ', 'The nose points to ') + DIRS[h] };
    }
    const r0 = rnd(0, 11) * 30, used = new Set([r0]);
    const o = shuffle([[-1, 1], [1, -1], [1, 1], [-1, -1]]).map((v) => { let r; do { r = rnd(0, 23) * 15; } while (used.has(r)); used.add(r); return { v, r }; });
    return { q: () => '<div class="apt-fig">' + planeSvg(r0, -1, 1) + '<small>' + L('ต้นแบบ', 'Model') + '</small></div><p class="apt-ask">' + L('ลำใดเป็นลำเดียวกับต้นแบบที่ถูกหมุน', 'Which one is the model, turned?') + '</p>',
      opts: () => o.map((x) => planeSvg(x.r, x.v[0], x.v[1])), a: o.findIndex((x) => x.v[0] === -1 && x.v[1] === 1), grid: true,
      ex: () => L('หันตามหัวเครื่องแล้ว ลำที่ถูกมีจุดแดงที่ปีกซ้ายและแถบเหลืองที่หางขวา ลำอื่นสลับข้างอย่างน้อยหนึ่งจุด', 'Facing the way the nose points, the right one has the red dot on the left wing and the yellow bar on the right tail. The others have at least one mark on the wrong side') };
  }

  /* ---------- 4. Spatial jigsaw ---------- */
  const N = 4;
  const nb = (c) => [[c[0] - 1, c[1]], [c[0] + 1, c[1]], [c[0], c[1] - 1], [c[0], c[1] + 1]];
  const ck = (c) => c[0] + ',' + c[1];
  function connected(cells) {
    if (!cells.length) return false;
    const set = new Set(cells.map(ck)), seen = new Set([ck(cells[0])]), st = [cells[0]];
    while (st.length) nb(st.pop()).forEach((n) => { const k = ck(n); if (set.has(k) && !seen.has(k)) { seen.add(k); st.push(n); } });
    return seen.size === cells.length;
  }
  function norm(cells) {
    const r0 = Math.min.apply(null, cells.map((c) => c[0])), c0 = Math.min.apply(null, cells.map((c) => c[1]));
    return cells.map((c) => [c[0] - r0, c[1] - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  const rot90 = (cells) => norm(cells.map((c) => [c[1], -c[0]]));
  const mirror = (cells) => norm(cells.map((c) => [c[0], -c[1]]));
  function rotKeys(cells) { const out = []; let s = norm(cells); for (let k = 0; k < 4; k++) { out.push(s.map(ck).join(';')); s = rot90(s); } return out; }
  function shapeSvg(cells) {                     // every piece in the same 4 x 4 frame, so sizes can be compared
    const h = Math.max.apply(null, cells.map((c) => c[0])) + 1, w = Math.max.apply(null, cells.map((c) => c[1])) + 1, s = 20, z = N * s;
    return '<svg class="apt-shape" viewBox="-2 -2 ' + (z + 4) + ' ' + (z + 4) + '" aria-hidden="true">' +
      cells.map((c) => '<rect class="ap-cell" x="' + ((z - w * s) / 2 + c[1] * s) + '" y="' + ((z - h * s) / 2 + c[0] * s) + '" width="' + s + '" height="' + s + '" rx="3"/>').join('') + '</svg>';
  }
  function genJigsaw() {
    for (;;) {
      const all = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) all.push([r, c]);
      const k = rnd(6, 9), A = [pick(all)], inA = new Set([ck(A[0])]);
      for (let g = 0; A.length < k && g < 200; g++) {
        const n = pick(nb(pick(A)));
        if (n[0] >= 0 && n[0] < N && n[1] >= 0 && n[1] < N && !inA.has(ck(n))) { inA.add(ck(n)); A.push(n); }
      }
      const B = all.filter((c) => !inA.has(ck(c)));
      if (A.length !== k || !connected(B)) continue;
      const seen = new Set(rotKeys(B)), outs = [];
      const fits = (cells) => Math.max.apply(null, cells.map((c) => c[0])) < N && Math.max.apply(null, cells.map((c) => c[1])) < N;
      const tryAdd = (cells) => { const kk = rotKeys(cells); if (!fits(cells) || kk.some((x) => seen.has(x))) return; kk.forEach((x) => seen.add(x)); outs.push(cells); };
      tryAdd(mirror(B));
      for (let g = 0; outs.length < 3 && g < 400; g++) {   // near misses: one square moved
        const nB = norm(B), rm = nB.splice(rnd(0, nB.length - 1), 1)[0], set = new Set(nB.map(ck)), cand = [];
        nB.forEach((c) => nb(c).forEach((n) => { if (!set.has(ck(n)) && ck(n) !== ck(rm)) cand.push(n); }));
        if (!cand.length) continue;
        const nc = nB.concat([pick(cand)]);
        if (connected(nc)) tryAdd(norm(nc));
      }
      if (outs.length < 3) continue;
      const spin = (cells) => { let s = norm(cells); for (let r = rnd(0, 3); r > 0; r--) s = rot90(s); return s; };
      const o = shuffle([{ c: spin(B), ok: true }].concat(outs.map((c) => ({ c: spin(c), ok: false }))));
      const board = '<svg class="apt-board" viewBox="-2 -2 ' + (N * 30 + 4) + ' ' + (N * 30 + 4) + '" aria-hidden="true">' +
        all.map((c) => inA.has(ck(c)) ? '<rect class="ap-full" x="' + c[1] * 30 + '" y="' + c[0] * 30 + '" width="30" height="30" rx="4"/>'
          : '<rect class="ap-gap" x="' + (c[1] * 30 + 2) + '" y="' + (c[0] * 30 + 2) + '" width="26" height="26" rx="4"/>').join('') + '</svg>';
      return { q: () => '<div class="apt-fig">' + board + '</div><p class="apt-ask">' + L('ชิ้นใดเติมช่องเส้นประให้เต็มพอดี (หมุนได้ แต่ไม่พลิก)', 'Which piece fills the dashed gap? (Turn it, but do not flip it)') + '</p>',
        opts: () => o.map((x) => shapeSvg(x.c)), a: o.findIndex((x) => x.ok), grid: true, pieces: o, gap: B,
        ex: () => L('ชิ้นที่ถูกหมุนแล้วตรงกับช่องว่างทุกช่อง ชิ้นอื่นต่างไป 1 ช่อง หรือเป็นภาพกลับด้าน', 'The right piece matches every square of the gap once turned. The others differ by one square or are mirror images') };
    }
  }

  /* ---------- 5. Attitude indicator ----------
     bank > 0 = left wing down: the horizon turns clockwise on the instrument; pitch > 0 = nose up: the horizon drops */
  let uid = 0;
  function adiSvg(bank, pitch) {
    const id = 'adi' + (++uid);
    return '<svg class="apt-adi" viewBox="-60 -60 120 120" aria-hidden="true"><defs><clipPath id="' + id + '"><circle r="54"/></clipPath></defs><g clip-path="url(#' + id + ')"><g transform="rotate(' + bank + ')"><g transform="translate(0 ' + pitch * 1.6 + ')">' +
      '<rect class="ad-sky" x="-90" y="-130" width="180" height="130"/><rect class="ad-gnd" x="-90" y="0" width="180" height="130"/><path class="ad-hz" d="M-90 0H90"/>' +
      [10, 20].map((p) => '<path class="ad-ln" d="M-14 ' + (-p * 1.6) + 'h28M-14 ' + p * 1.6 + 'h28"/>').join('') + '</g></g></g>' +
      '<circle class="ad-rim" r="54"/><path class="ad-ac" d="M-34 0h20l6 7M34 0h-20l-6 7"/><circle class="ad-ac2" r="2.6"/></svg>';
  }
  const rearSvg = (bank) => '<svg class="apt-rear" viewBox="-54 -40 108 80" aria-hidden="true"><path class="ap-hz" d="M-52 0H52"/><g transform="rotate(' + (-bank) + ')"><path class="ap-w" d="M-46 -3L-7 4V9L-46 0ZM46 -3L7 4V9L46 0Z"/><path class="ap-w" d="M-1.6 -26H1.6L3 -8H-3Z"/><path class="ap-w" d="M-17 -8L0 -5L17 -8V-5.5L0 -1L-17 -5.5Z"/><circle class="ap-b" cy="3" r="9"/><circle class="ap-b" cx="-20" cy="9" r="4"/><circle class="ap-b" cx="20" cy="9" r="4"/></g></svg>';
  const attText = (b, p) => (b ? L((b > 0 ? 'เอียงซ้าย ' : 'เอียงขวา ') + Math.abs(b) + '°', (b > 0 ? 'Left bank ' : 'Right bank ') + Math.abs(b) + '°') : L('ปีกระดับ', 'Wings level')) + ' · ' +
    (p ? (p > 0 ? L('หัวขึ้น', 'nose up') : L('หัวลง', 'nose down')) : L('หัวระดับ', 'nose level'));
  function genAttitude(i) {
    const pic = i % 2 === 1, b = pick([-45, -30, -20, 20, 30, 45]), p = pick([-10, 0, 10]);
    const ex = () => attText(b, pic ? 0 : p) + ' — ' + L('เส้นขอบฟ้าเอียงสวนทางกับเครื่องเสมอ ปีกข้างที่ต่ำคือข้างที่จมลงหาพื้นดินสีน้ำตาล' + (pic || !p ? '' : p > 0 ? ' เห็นท้องฟ้ามากกว่า = หัวขึ้น' : ' เห็นพื้นดินมากกว่า = หัวลง'),
      'The horizon always tilts opposite to the aircraft. The low wing is the one nearer the brown ground' + (pic || !p ? '' : p > 0 ? '. More sky = nose up' : '. More ground = nose down'));
    if (pic) {
      const near = Math.abs(b) === 45 ? 20 : 45, o = shuffle([b, -b, Math.sign(b) * near, -Math.sign(b) * near]);
      return { q: () => '<div class="apt-fig">' + adiSvg(b, 0) + '</div><p class="apt-ask">' + L('มองจากด้านหลัง เครื่องบินอยู่ในท่าใด', 'Seen from behind, how does the aircraft sit?') + '</p>', opts: () => o.map(rearSvg), a: o.indexOf(b), grid: true, ex, att: [b, 0] };
    }
    const alt = p ? -p : pick([-10, 10]), o = shuffle([[b, p], [-b, p], [b, alt], [-b, alt]]);
    return { q: () => '<div class="apt-fig">' + adiSvg(b, p) + '</div><p class="apt-ask">' + L('เครื่องบินอยู่ในท่าใด', 'What is the aircraft doing?') + '</p>', opts: () => o.map((x) => attText(x[0], x[1])), a: o.findIndex((x) => x[0] === b && x[1] === p), ex, att: [b, p] };
  }

  /* ---------- 6. ATC memory ---------- */
  const ITEMS = [
    { th: 'ทิศ (Heading)', en: 'Heading', mk: () => String(rnd(1, 72) * 5).padStart(3, '0'), near: (v) => String(((+v + pick([-90, -50, -20, -10, 10, 20, 50, 90]) + 719) % 360) + 1).padStart(3, '0') },
    { th: 'ระดับบิน (Flight level)', en: 'Flight level', mk: () => 'FL' + rnd(10, 39) * 10, near: (v) => 'FL' + Math.min(400, Math.max(80, +v.slice(2) + pick([-100, -50, -20, -10, 10, 20, 50, 100]))) },
    { th: 'ความเร็ว (Speed)', en: 'Speed', mk: () => rnd(16, 32) * 10 + ' kt', near: (v) => Math.max(140, parseInt(v, 10) + pick([-40, -20, -10, 10, 20, 40])) + ' kt' },
    { th: 'ความถี่วิทยุ (Frequency)', en: 'Frequency', mk: () => rnd(118, 135) + '.' + pick(['100', '250', '300', '450', '500', '650', '700', '850', '900']), near: (v) => { const a = v.split('.'); return Math.random() < 0.5 ? Math.min(136, Math.max(118, +a[0] + pick([-3, -1, 1, 3]))) + '.' + a[1] : a[0] + '.' + pick(['100', '250', '300', '450', '500', '650', '700', '850', '900']); } },
    { th: 'รหัส Squawk', en: 'Squawk', mk: () => [rnd(1, 6), rnd(0, 7), rnd(0, 7), rnd(0, 7)].join(''), near: (v) => { const a = v.split(''), i = rnd(0, 2); if (Math.random() < 0.5 && a[i] !== a[i + 1] && !(i === 0 && a[1] === '0')) [a[i], a[i + 1]] = [a[i + 1], a[i]]; else a[rnd(1, 3)] = String(rnd(0, 7)); return a.join(''); } }
  ];
  function genMemory(i) {
    const n = i < 3 ? 3 : i < 7 ? 4 : 5, its = shuffle(ITEMS.slice()).slice(0, n).map((t) => ({ t, v: t.mk() })), ask = pick(its), o = [ask.v];
    for (let g = 0; o.length < 4 && g < 500; g++) { const c = ask.t.near(ask.v); if (!o.includes(c)) o.push(c); }
    shuffle(o);
    const list = () => '<dl class="apt-memo">' + its.map((x) => '<div><dt>' + L(x.t.th, x.t.en) + '</dt><dd>' + x.v + '</dd></div>').join('') + '</dl>';
    return { memo: list, memoSecs: 2 * n - 1, q: () => '<p class="apt-math">' + L(ask.t.th + ' ที่สั่งคือเท่าใด', 'What was the ' + ask.t.en.toLowerCase() + '?') + '</p>', opts: () => o, a: o.indexOf(ask.v), ex: () => L('คำสั่งเต็ม: ', 'Full message: ') + its.map((x) => L(x.t.th, x.t.en) + ' ' + x.v).join(' · ') };
  }

  /* ================= More formats, from reviews of real Thai exams and the common international batteries ================= */
  const svg = (w, h, cls, inner) => '<svg class="' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>';
  const ask = (th, en) => '<p class="apt-ask">' + L(th, en) + '</p>';
  const fig = (s) => '<div class="apt-fig">' + s + '</div>';

  /* ---------- 9. Scanning: pairs that add up / two lines that differ ---------- */
  function genScan(i) {
    if (i % 5 === 4) {                           // compare two lines
      const SIM = { O: '0', 0: 'O', 1: 'I', I: '1', S: '5', 5: 'S', B: '8', 8: 'B', Z: '2', 2: 'Z', D: 'O', C: 'G', G: 'C', U: 'V', V: 'U', E: 'F', F: 'E', M: 'N', N: 'M', P: 'R', R: 'P' };
      const n = rnd(20, 24), a = Array.from({ length: n }, () => pick(Object.keys(SIM))), b = a.slice(), k = rnd(0, 6), at = shuffle(a.map((_, j) => j)).slice(0, k).sort((x, y) => x - y);
      at.forEach((j) => { b[j] = SIM[a[j]]; });
      const o = numOptions(k, () => k + pick([-3, -2, -1, 1, 2, 3]));
      return { q: () => '<pre class="apt-two">' + a.join('') + '\n' + b.join('') + '</pre>' + ask('สองบรรทัดนี้ต่างกันกี่ตำแหน่ง', 'In how many places do the two lines differ?'), opts: () => o.opts.map(String), a: o.a, ans: k, lines: [a, b],
        ex: () => k ? L('ต่างกันที่ตำแหน่ง ', 'They differ at place ') + at.map((j) => (j + 1) + ' (' + a[j] + '/' + b[j] + ')').join(', ') : L('เหมือนกันทุกตัว', 'They are the same') };
    }
    const sum = i < 6 ? 10 : i < 15 ? 9 : 7;
    let d, hit;
    do {
      d = [rnd(1, 9)]; while (d.length < 18) { const w = sum - d[d.length - 1]; d.push(Math.random() < 0.28 && w >= 0 && w <= 9 ? w : rnd(1, 9)); }
      hit = []; for (let j = 0; j < 17; j++) if (d[j] + d[j + 1] === sum) hit.push(d[j] + '+' + d[j + 1]);
    } while (hit.length < 2 || hit.length > 8);
    const o = numOptions(hit.length, () => hit.length + pick([-3, -2, -1, 1, 2, 3]));
    return { q: () => '<div class="apt-digits">' + d.join('') + '</div>' + ask('มีเลขสองตัวที่ติดกันแล้วรวมได้ ' + sum + ' กี่คู่', 'How many neighbouring pairs add up to ' + sum + '?'), opts: () => o.opts.map(String), a: o.a, digits: d, sum, ans: hit.length,
      ex: () => hit.length + L(' คู่: ', ' pairs: ') + hit.join(', ') + L(' (เลขตัวเดียวกันใช้ได้ทั้งคู่ซ้ายและคู่ขวา)', ' (one digit may belong to the pair on its left and on its right)') };
  }

  /* ---------- Line figures on a dot lattice; seg = 'x,y,x,y' with the smaller point first ---------- */
  const sg = (a, b, c, d) => a < c || (a === c && b < d) ? [a, b, c, d].join() : [c, d, a, b].join();
  const mapSeg = (l, f) => l.map((s) => { const v = s.split(',').map(Number), p = f(v[0], v[1]), q = f(v[2], v[3]); return sg(p[0], p[1], q[0], q[1]); }).sort();
  const segRots = (l, m) => { const o = []; for (let k = 0; k < 4; k++) { o.push(l.slice().sort().join(' ')); l = mapSeg(l, (x, y) => [m - y, x]); } return o; };
  const segFlip = (l, m) => mapSeg(l, (x, y) => [m - x, y]);
  function walk(n, m) {                          // n joined segments on an (m+1) x (m+1) lattice
    for (;;) {
      const s = new Set(), pts = [[rnd(0, m), rnd(0, m)]];
      for (let g = 0; g < 60 && s.size < n; g++) { const p = pick(pts), q = [p[0] + rnd(-1, 1), p[1] + rnd(-1, 1)]; if ((q[0] === p[0] && q[1] === p[1]) || q.some((v) => v < 0 || v > m)) continue; s.add(sg(p[0], p[1], q[0], q[1])); pts.push(q); }
      const l = [...s].sort(), xs = l.join().split(',').map(Number), X = xs.filter((_, i) => i % 2 === 0), Y = xs.filter((_, i) => i % 2);
      if (l.length === n && Math.min(...X) === 0 && Math.max(...X) === m && Math.min(...Y) === 0 && Math.max(...Y) === m) return l;
    }
  }
  function chiral() { for (;;) { const l = walk(rnd(4, 5), 2), r = segRots(l, 2); if (new Set(r).size === 4 && !r.includes(segFlip(l, 2).join(' '))) return l; } }
  const segPath = (l, k, o) => 'M' + l.map((s) => { const v = s.split(',').map((x) => +x * k + o); return v[0] + ' ' + v[1] + 'L' + v[2] + ' ' + v[3]; }).join('M');
  const glyph = (l, rot, extra) => svg(80, 80, 'apt-gl', '<g transform="rotate(' + (rot || 0) + ' 40 40)"><path class="af-ln" d="' + segPath(l, 22, 18) + '"/>' + (extra || '') + '</g>');

  /* ---------- 10. Picture reasoning: 3 x 3 matrix, odd one out, A is to B ---------- */
  const SH = [(f) => '<circle class="af-' + f + '" r="9"/>', (f) => '<rect class="af-' + f + '" x="-8" y="-8" width="16" height="16"/>', (f) => '<path class="af-' + f + '" d="M0-10L10 8H-10Z"/>', (f) => '<path class="af-' + f + '" d="M0-11L9 0L0 11L-9 0Z"/>'];
  const mcell = (s, n, f) => { const P = [[[0, 0]], [[-13, 0], [13, 0]], [[-13, 11], [13, 11], [0, -13]]][n - 1]; return P.map((p) => '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' + SH[s](f) + '</g>').join(''); };
  const picOpt = (s, n, f) => svg(70, 70, 'apt-gl', '<g transform="translate(35 35)">' + mcell(s, n, f) + '</g>');
  const FL = ['no', 'mid', 'full'];
  function genFigure(i) {
    const t = i % 4;
    if (t < 2) {
      const sh = shuffle([0, 1, 2, 3]).slice(0, 3), ns = shuffle([1, 2, 3]), fs = shuffle([0, 1, 2]), k = pick([1, 2]), byRow = Math.random() < 0.5;
      const at = (r, c) => [sh[(c + k * r) % 3], ns[byRow ? r : (c + (3 - k) * r) % 3], fs[byRow ? c : r]], A = at(2, 2);
      const o = shuffle([A, [sh.find((x) => x !== A[0]), A[1], A[2]], [A[0], A[1] % 3 + 1, A[2]], [A[0], A[1], (A[2] + 1) % 3]]);
      let g = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const v = at(r, c); g += '<g transform="translate(' + (32 + c * 60) + ' ' + (32 + r * 60) + ')"><rect class="af-box" x="-30" y="-30" width="60" height="60"/>' + (r === 2 && c === 2 ? '<text y="8">?</text>' : mcell(v[0], v[1], FL[v[2]])) + '</g>'; }
      return { q: () => fig(svg(184, 184, 'apt-mx', g)) + ask('ช่องสุดท้ายควรเป็นภาพใด', 'Which picture goes in the last box?'), opts: () => o.map((v) => picOpt(v[0], v[1], FL[v[2]])), a: o.indexOf(A), grid: true,
        ex: () => L('ดูทีละอย่าง: รูปทรงครบสามแบบในทุกแถวและทุกหลัก ', 'Check one thing at a time: every row and column has all three shapes; ') + (byRow ? L('จำนวนเท่ากันทั้งแถว และการระบายเหมือนกันทั้งหลัก', 'the number is the same along a row and the shading is the same down a column') : L('จำนวนครบ 1–3 ในทุกแถว และการระบายเหมือนกันทั้งแถว', 'each row has 1, 2 and 3 of them and the shading is the same along a row')) };
    }
    if (t === 2) {                               // odd one out: three turned copies and one mirror image
      const l = chiral(), f = segFlip(l, 2), rs = shuffle([0, 90, 180, 270, 45, 135, 225, 315]).slice(0, 4), a = rnd(0, 3);
      return { q: () => ask('ภาพใดไม่เข้าพวก', 'Which one is the odd one out?'), opts: () => rs.map((r, k) => glyph(k === a ? f : l, r)), a, grid: true, segs: [l, f], ex: () => L('อีกสามภาพเป็นรูปเดียวกันที่ถูกหมุน ภาพนี้เป็นภาพกลับด้าน', 'The other three are the same figure turned. This one is a mirror image') };
    }
    const T = [[(l) => mapSeg(l, (x, y) => [2 - y, x]), 'หมุนตามเข็ม 90°', 'turn 90° clockwise'], [(l) => mapSeg(l, (x, y) => [y, 2 - x]), 'หมุนทวนเข็ม 90°', 'turn 90° anticlockwise'], [(l) => segFlip(l, 2), 'กลับซ้ายขวา', 'flip left to right'], [(l) => mapSeg(l, (x, y) => [x, 2 - y]), 'กลับบนล่าง', 'flip top to bottom']];
    let A, C; do { A = chiral(); C = chiral(); } while (segRots(A, 2).includes(C.join(' ')));
    const k = rnd(0, 3), o = shuffle([0, 1, 2, 3]);
    const row = () => '<div class="apt-ana">' + glyph(A) + '<b>›</b>' + glyph(T[k][0](A)) + '<i></i>' + glyph(C) + '<b>›</b><span>?</span></div>';
    return { q: () => row() + ask('ภาพแรกเปลี่ยนเป็นภาพที่สองอย่างไร ให้เปลี่ยนภาพที่สามแบบเดียวกัน', 'Change the third picture the way the first became the second'), opts: () => o.map((x) => glyph(T[x][0](C))), a: o.indexOf(k), grid: true, ex: () => L('กฎคือ ' + T[k][1], 'The rule: ' + T[k][2]) };
  }

  /* ---------- 11. Mirror image and paper folding ---------- */
  function sheet(cells, w, fold) {
    return svg(w * 20 + 8, 88, 'apt-sh', '<rect class="af-paper" x="4" y="4" width="' + w * 20 + '" height="80"/>' + cells.map((c) => '<circle class="af-dot" cx="' + (14 + c[1] * 20) + '" cy="' + (14 + c[0] * 20) + '" r="7"/>').join('') + (fold ? '<path class="af-fold" d="M' + (4 + w * 10) + ' 0V88"/>' : ''));
  }
  function genFold(i) {
    if (i % 2 === 0) {
      const l = chiral(), v = [segFlip(l, 2), l, mapSeg(l, (x, y) => [x, 2 - y]), mapSeg(l, (x, y) => [2 - x, 2 - y])], o = shuffle([0, 1, 2, 3]);
      return { q: () => '<div class="apt-ana mir">' + glyph(l) + '<u></u><span>?</span></div>' + ask('กระจกตั้งอยู่ด้านขวาของภาพ (เส้นหนา) ภาพสะท้อนเป็นแบบใด', 'The mirror stands on the right (thick line). What is the reflection?'), opts: () => o.map((x) => glyph(v[x])), a: o.indexOf(0), grid: true, segs: v,
        ex: () => L('กระจกตั้งข้างภาพ: ซ้ายสลับขวา บนล่างเหมือนเดิม จุดที่ใกล้กระจกยังอยู่ใกล้กระจก', 'With the mirror at the side, left and right swap; top and bottom stay. What is near the mirror stays near it') };
    }
    for (;;) {
      const lf = [], rt = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { if (Math.random() < 0.3) lf.push([r, c]); if (Math.random() < 0.3) rt.push([r, c]); }
      if (lf.length < 2 || rt.length < 2) continue;
      const uni = (a, b) => [...new Set(a.concat(b).map(String))].sort().map((s) => s.split(',').map(Number)), mr = rt.map((c) => [c[0], 1 - c[1]]);
      const v = [uni(lf, mr), uni(lf, rt), uni(lf.map((c) => [c[0], 1 - c[1]]), mr), uni(lf, mr.map((c) => [3 - c[0], c[1]]))];
      if (new Set(v.map(String)).size < 4) continue;
      const o = shuffle([0, 1, 2, 3]), all = lf.concat(rt.map((c) => [c[0], c[1] + 2]));
      return { q: () => fig(sheet(all, 4, true)) + ask('กระดาษใส พับครึ่งขวามาทับครึ่งซ้ายตามเส้นประ จะเห็นจุดแบบใด', 'Clear paper: fold the right half over the left along the dashed line. Which dots do you see?'), opts: () => o.map((x) => sheet(v[x], 2)), a: o.indexOf(0), grid: true, fold: [lf, rt, v[0]],
        ex: () => L('จุดฝั่งซ้ายอยู่ที่เดิม จุดฝั่งขวากลับซ้ายขวา: จุดที่ชิดเส้นพับยังชิดเส้นพับ แล้วรวมกัน', 'The left dots stay. The right dots flip: a dot next to the fold stays next to it. Then put both together') };
    }
  }

  /* ---------- 12. Cubes: net, rolling die, counting blocks, side view ---------- */
  const NETS = ['.#..,####,.#..', '#...,####,...#', '.#..,####,#...', '##..,.###,.#..', '#...,####,..#.', '##..,.##.,..##', '#...,####,#...', '.##.,##..,.#..,.#..'].map((s) => { const o = []; s.split(',').forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') o.push([y, x]); })); return o; });
  const neg = (v) => v.map((x) => -x || 0);
  function foldNet(cells) {                      // -> outward normal of each square after folding
    const out = {}, has = new Set(cells.map(ck)), st = [[cells[0], [0, 0, 1], [1, 0, 0], [0, -1, 0]]];
    while (st.length) {
      const [c, n, r, d] = st.pop(); if (out[ck(c)]) continue; out[ck(c)] = n;
      [[[c[0], c[1] + 1], r, neg(n), d], [[c[0], c[1] - 1], neg(r), n, d], [[c[0] + 1, c[1]], d, r, neg(n)], [[c[0] - 1, c[1]], neg(d), r, n]].forEach((x) => { if (has.has(ck(x[0]))) st.push(x); });
    }
    return cells.map((c) => out[ck(c)]);
  }
  const netSvg = (cells, lab) => { const w = Math.max(...cells.map((c) => c[1])) + 1, h = Math.max(...cells.map((c) => c[0])) + 1; return svg(w * 34 + 4, h * 34 + 4, 'apt-net', cells.map((c, i) => '<g transform="translate(' + (c[1] * 34 + 2) + ' ' + (c[0] * 34 + 2) + ')"><rect class="af-face" width="34" height="34"/><text x="17" y="24">' + lab[i] + '</text></g>').join('')); };
  const dieSvg = (t, f, r) => svg(120, 124, 'apt-die', '<path class="af-face" d="M60 6L110 34L60 62L10 34Z"/><path class="af-face s2" d="M10 34L60 62V118L10 90Z"/><path class="af-face s3" d="M110 34L60 62V118L110 90Z"/><text x="60" y="43">' + t + '</text><text x="35" y="86">' + f + '</text><text x="85" y="86">' + r + '</text>');
  // iso drawing of towers h[row][col]; row 2 is the front (left face), column 2 the right side. Returns null if any tower top is fully hidden
  function towers(h) {
    const cubes = []; h.forEach((row, r) => row.forEach((n, c) => { for (let z = 0; z < n; z++) cubes.push([r, c, z]); }));
    cubes.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
    const P = (r, c, z) => [100 + (c - r) * 22, 78 + (r + c) * 12.7 - z * 25.4], pt = (a) => a.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    let s = '';
    cubes.forEach(([r, c, z]) => {
      const f = [[P(r, c, z + 1), P(r, c + 1, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c, z + 1)], [P(r + 1, c, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c + 1, z), P(r + 1, c, z)], [P(r, c + 1, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c + 1, z), P(r, c + 1, z)]];
      f.forEach((q, k) => { s += '<path class="af-face' + ['', ' s2', ' s3'][k] + '" d="M' + pt(q) + 'Z"/>'; });
    });
    // a tower top (or part of it) must be visible: test its two halves against every nearer cube
    const vis = (r, c) => { const z = h[r][c]; if (!z) return false; const at = (a, b) => (h[a] && h[a][b]) || 0;
      const cov = (side) => { for (let k = 1; k < 4; k++) { if (at(r + k, c + k) >= z + k) return true; if (side ? at(r + k - 1, c + k) >= z + k : at(r + k, c + k - 1) >= z + k) return true; } return false; };
      return !cov(0) || !cov(1); };
    if (!h.every((row, r) => row.every((n, c) => vis(r, c)))) return null;
    return svg(200, 160, 'apt-tw', s);
  }
  const bars = (v) => svg(68, 68, 'apt-gl', v.map((n, i) => Array.from({ length: n }, (_, k) => '<rect class="af-face" x="' + (4 + i * 20) + '" y="' + (44 - k * 20) + '" width="20" height="20"/>').join('')).join(''));
  function genCube(i) {
    const t = i % 4;
    if (t === 0) {
      const net = pick(NETS), lab = shuffle(['A', 'B', 'C', 'D', 'E', 'F']), n = foldNet(net), k = rnd(0, 5), op = n.findIndex((v) => String(v) === String(neg(n[k])));
      const o = shuffle([op].concat(shuffle([0, 1, 2, 3, 4, 5].filter((x) => x !== k && x !== op)).slice(0, 3)));
      return { q: () => fig(netSvg(net, lab)) + ask('พับเป็นกล่องแล้ว หน้าใดอยู่ตรงข้ามกับ ' + lab[k], 'Fold it into a box. Which face is opposite ' + lab[k] + '?'), opts: () => o.map((x) => lab[x]), a: o.indexOf(op), net, normals: n, ex: () => lab[k] + L(' ตรงข้ามกับ ', ' is opposite ') + lab[op] + L(' — ในแถวตรง หน้าที่เว้นหนึ่งช่องจะอยู่ตรงข้ามกันเสมอ', '. In a straight row, faces with one square between them are always opposite') };
    }
    if (t === 1) {
      let s; const all = [1, 2, 3, 4, 5, 6]; do { s = shuffle(all.slice()).slice(0, 3); } while (s[0] + s[1] === 7 || s[1] + s[2] === 7 || s[0] + s[2] === 7);
      let [T, F, R] = s; const steps = Array.from({ length: i < 8 ? 2 : 3 }, () => rnd(0, 3)), N = [['ขวา', 'right'], ['ซ้าย', 'left'], ['ไปข้างหลัง', 'away from you'], ['เข้าหาตัว', 'towards you']];
      steps.forEach((d) => { const B = 7 - T; if (d === 0) { [T, R] = [7 - R, T]; } else if (d === 1) { [T, R] = [R, B]; } else if (d === 2) { [T, F] = [F, B]; } else { [T, F] = [7 - F, T]; } });
      const o = shuffle([T].concat(shuffle(all.filter((x) => x !== T)).slice(0, 3)));
      return { q: () => fig(dieSvg(s[0], s[1], s[2])) + '<p class="apt-ask">' + L('ลูกเต๋านี้หน้าตรงข้ามรวมกันได้ 7 กลิ้ง ', 'Opposite faces add up to 7. Roll it ') + '<b>' + steps.map((d) => L(N[d][0], N[d][1])).join(' › ') + '</b>' + L(' หน้าบนเป็นเลขใด (ด้านซ้ายของภาพคือด้านที่หันเข้าหาตัว)', '. Which number is on top? (The left face in the picture is the one facing you)') + '</p>', opts: () => o.map(String), a: o.indexOf(T),
        ex: () => L('ไล่ทีละครั้ง: กลิ้งขวา หน้าซ้ายขึ้นมาอยู่บน · กลิ้งไปข้างหลัง หน้าที่หันเข้าหาตัวขึ้นมาอยู่บน · ได้เลข ', 'One roll at a time: rolling right brings the left face up; rolling away brings the face towards you up. Answer: ') + T };
    }
    let h, pic; do { h = [0, 1, 2].map(() => [0, 1, 2].map(() => rnd(1, 3))); pic = towers(h); } while (!pic);
    if (t === 2) {
      const n = h.flat().reduce((a, b) => a + b, 0), o = numOptions(n, () => n + pick([-3, -2, -1, 1, 2, 3]));
      return { q: () => fig(pic) + ask('มีลูกบาศก์ทั้งหมดกี่ลูก (ฐาน 3 × 3 ไม่มีช่องโหว่ข้างใน)', 'How many cubes are there? (3 × 3 base, no gaps inside)'), opts: () => o.opts.map(String), a: o.a, h, ans: n, ex: () => L('นับทีละแถวจากหลังมาหน้า: ', 'Row by row from the back: ') + h.map((r) => '(' + r.join('+') + ')').join(' + ') + ' = ' + n };
    }
    const fr = [0, 1, 2].map((c) => Math.max(h[0][c], h[1][c], h[2][c])), cand = []; for (let a = 1; a < 4; a++) for (let b = 1; b < 4; b++) for (let c = 1; c < 4; c++) if (String([a, b, c]) !== String(fr)) cand.push([a, b, c]);
    const near = cand.filter((v) => v.reduce((s, x, k) => s + Math.abs(x - fr[k]), 0) <= 2), o = shuffle([fr].concat(shuffle(near).slice(0, 3)));
    return { q: () => fig(pic) + ask('มองตรงจากด้านซ้ายล่างของภาพ (ด้านสีกลาง) จะเห็นรูปใด', 'Look straight at the lower-left side (the mid-tone faces). What do you see?'), opts: () => o.map(bars), a: o.indexOf(fr), grid: true, h, ex: () => L('แต่ละหลักเห็นแค่กองที่สูงที่สุดในแนวนั้น จากซ้ายไปขวา: ', 'In each line you only see the tallest tower. Left to right: ') + fr.join(', ') };
  }

  /* ---------- 13. Hidden figure ---------- */
  const ALLSEG = (() => { const s = new Set(); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) [[1, 0], [0, 1], [1, 1], [1, -1]].forEach((d) => { const X = x + d[0], Y = y + d[1]; if (X < 4 && Y < 4 && Y >= 0) s.add(sg(x, y, X, Y)); }); return [...s]; })();
  const shift = (l, dx, dy) => mapSeg(l, (x, y) => [x + dx, y + dy]);
  const hides = (big, l) => { const B = new Set(big); return [0, 1].some((dx) => [0, 1].some((dy) => shift(l, dx, dy).every((s) => B.has(s)))); };
  const hidPic = (b, hi) => svg(80, 80, 'apt-gl', '<path class="af-thin" d="' + segPath(b, 22, 7) + '"/>' + (hi ? '<path class="af-hi" d="' + segPath(hi, 22, 7) + '"/>' : ''));
  const where = (big, l) => { const d = [[0, 0], [1, 0], [0, 1], [1, 1]].find((q) => shift(l, q[0], q[1]).every((s) => big.includes(s))); return d ? shift(l, d[0], d[1]) : null; };
  function genHidden(i) {
    if (i % 2) {   // the other way round: one picture, four figures, only one of them is in it
      for (;;) {
        const o = [0, 1, 2, 3].map(() => walk(5, 2)), a = rnd(0, 3), s = new Set(shift(o[a], rnd(0, 1), rnd(0, 1)));
        shuffle(ALLSEG.slice()).forEach((x) => { if (s.size < 15) s.add(x); }); const b = [...s];
        if (o.some((l, k) => hides(b, l) !== (k === a))) continue;
        return { q: () => fig(hidPic(b)) + ask('ในภาพนี้มีรูปใดซ่อนอยู่ (ขนาดและทิศเท่าเดิม ไม่หมุน)', 'Which of these figures is hidden in the picture? (Same size, not turned)'), opts: () => o.map((l) => glyph(l)), a, grid: true, hid: [o, b], ex: () => '<span class="apt-mini">' + hidPic(b, where(b, o[a])) + '</span> ' + L('รูปที่ซ่อนอยู่คือเส้นหนา', 'The hidden figure is the thick line') };
      }
    }
    const l = walk(5, 2), mk = (yes) => { for (;;) { const base = shift(l, rnd(0, 1), rnd(0, 1)), drop = pick(base), s = new Set(yes ? base : base.filter((x) => x !== drop)); shuffle(ALLSEG.slice()).forEach((x) => { if (s.size < 17 && (yes || x !== drop)) s.add(x); }); const b = [...s]; if (hides(b, l) === yes) return b; } };
    const a = rnd(0, 3), o = [0, 1, 2, 3].map((k) => mk(k === a)), at = [[0, 0], [1, 0], [0, 1], [1, 1]].find((d) => shift(l, d[0], d[1]).every((s) => o[a].includes(s)));
    const pic = (b, hi) => svg(80, 80, 'apt-gl', '<path class="af-thin" d="' + segPath(b, 22, 7) + '"/>' + (hi ? '<path class="af-hi" d="' + segPath(hi, 22, 7) + '"/>' : ''));
    return { q: () => fig(glyph(l)) + ask('รูปนี้ซ่อนอยู่ในภาพใด (ขนาดและทิศเท่าเดิม ไม่หมุน)', 'Which picture hides this figure? (Same size, not turned)'), opts: () => o.map((b) => pic(b)), a, grid: true, hid: [l, o], ex: () => '<span class="apt-mini">' + pic(o[a], shift(l, at[0], at[1])) + '</span> ' + L('รูปที่ซ่อนอยู่คือเส้นหนา', 'The hidden figure is the thick line') };
  }

  /* ---------- 14. Logic gates ---------- */
  const OPS = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b };
  const gateSvg = (g) => svg(300, 150, 'apt-gt', ['A', 'B', 'C', 'D'].map((n, i) => '<text x="12" y="' + (25 + i * 34) + '">' + n + '</text><path class="af-w" d="M22 ' + (20 + i * 34) + 'H70"/>').join('') + '<path class="af-w" d="M130 37H155V62H175M130 105H155V80H175M235 71H266"/>' +
    [[70, 17, g[0]], [70, 85, g[1]], [175, 51, g[2]]].map((b) => '<rect class="af-face" x="' + b[0] + '" y="' + b[1] + '" width="60" height="40" rx="8"/><text x="' + (b[0] + 30) + '" y="' + (b[1] + 26) + '">' + b[2] + '</text>').join('') + '<circle class="af-lamp" cx="280" cy="71" r="13"/>');
  function genGates(i) {
    for (;;) {
      const K = Object.keys(OPS), pool = i < 4 ? K.slice(0, 2) : i < 8 ? K.slice(0, 4) : K, g = [pick(pool), pick(pool), pick(pool)], on = [], off = [];
      for (let v = 0; v < 16; v++) { const b = [v >> 3 & 1, v >> 2 & 1, v >> 1 & 1, v & 1]; (OPS[g[2]](OPS[g[0]](b[0], b[1]), OPS[g[1]](b[2], b[3])) ? on : off).push(b); }
      if (!on.length || off.length < 3) continue;
      const A = pick(on), o = shuffle([A].concat(shuffle(off).slice(0, 3))), x = OPS[g[0]](A[0], A[1]), y = OPS[g[1]](A[2], A[3]);
      return { q: () => fig(gateSvg(g)) + ask('อินพุตชุดใดทำให้ไฟติด (ได้ 1)', 'Which inputs light the lamp (output 1)?'), opts: () => o.map((b) => 'A = ' + b[0] + '   B = ' + b[1] + '   C = ' + b[2] + '   D = ' + b[3]), a: o.indexOf(A), gates: g, combos: o,
        ex: () => A[0] + ' ' + g[0] + ' ' + A[1] + ' = ' + x + ' · ' + A[2] + ' ' + g[1] + ' ' + A[3] + ' = ' + y + ' · ' + x + ' ' + g[2] + ' ' + y + ' = 1' };
    }
  }

  /* ---------- 15. Mechanical reasoning ---------- */
  const cw = (d) => d ? L('ตามเข็มนาฬิกา', 'clockwise') : L('ทวนเข็มนาฬิกา', 'anticlockwise');
  const spin = (x, y, r) => '<path class="af-ar" d="M' + (x - r) + ' ' + y + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y - r) + 'l-5 -4m5 4l-5 5"/>';
  const gear = (x, r, t) => '<circle class="af-teeth" cx="' + x + '" cy="60" r="' + (r - 2) + '" stroke-dasharray="' + (Math.PI * (r - 2) / t).toFixed(3) + '"/><circle class="af-face" cx="' + x + '" cy="60" r="' + (r - 5) + '"/><text x="' + x + '" y="66">' + t + '</text>';
  function genMech(i) {
    const t = i % 5;
    if (t < 2) {                                 // gears / belt: direction and speed of the last wheel
      const S = pick([[10, 20], [20, 10], [10, 30], [30, 10], [20, 40], [40, 20], [40, 10], [10, 40]]), rpm = pick([60, 120, 180, 240]), out = rpm * S[0] / S[1], bad = rpm * S[1] / S[0];
      let pic, same, qt;
      if (t === 0) {
        const T = i % 2 ? [S[0], S[1]] : [S[0], pick([10, 20, 30]), S[1]]; same = T.length % 2 === 1;
        const R = T.map((v) => 14 + v * 0.55); let x = 6, s = ''; T.forEach((v, k) => { x += R[k]; s += gear(x, R[k], v) + (k ? '' : spin(x, 60, R[k] + 7)); x += R[k] - 4; });
        pic = svg(x + 14, 116, 'apt-mc', '<g transform="translate(6 0)">' + s + '</g>');
        qt = () => L('ตัวเลขคือจำนวนฟัน เฟืองซ้ายสุดหมุนตามเข็ม ' + rpm + ' รอบ/นาที เฟืองขวาสุดหมุนอย่างไร', 'The numbers are teeth. The left gear turns clockwise at ' + rpm + ' rpm. How does the right gear turn?');
      } else {
        same = Math.random() < 0.5; const R = S.map((v) => 12 + v * 0.7), X = [48, 190], y1 = 60 - R[0], y2 = 60 - R[1], z1 = 60 + R[0], z2 = 60 + R[1];
        pic = svg(240, 120, 'apt-mc', '<path class="af-w" d="M' + X[0] + ' ' + y1 + 'L' + X[1] + ' ' + (same ? y2 : z2) + 'M' + X[0] + ' ' + z1 + 'L' + X[1] + ' ' + (same ? z2 : y2) + '"/>' + X.map((x, k) => '<circle class="af-face" cx="' + x + '" cy="60" r="' + R[k] + '"/><text x="' + x + '" y="66">' + S[k] + '</text>').join('') + spin(X[0], 60, R[0] + 7));
        qt = () => L('ตัวเลขคือเส้นผ่านศูนย์กลาง (ซม.) ล้อซ้ายหมุนตามเข็ม ' + rpm + ' รอบ/นาที ล้อขวาหมุนอย่างไร', 'The numbers are diameters (cm). The left wheel turns clockwise at ' + rpm + ' rpm. How does the right wheel turn?');
      }
      const A = [same, out], o = shuffle([A, [!same, out], [same, bad], [!same, bad]]);
      return { q: () => fig(pic) + '<p class="apt-ask">' + qt() + '</p>', opts: () => o.map((v) => cw(v[0]) + ' ' + nf(v[1]) + L(' รอบ/นาที', ' rpm')), a: o.indexOf(A), ans: out,
        ex: () => (t ? (same ? L('สายพานไม่ไขว้: หมุนทางเดียวกัน', 'Open belt: same direction') : L('สายพานไขว้: หมุนสวนกัน', 'Crossed belt: opposite direction')) : L('เฟืองที่ขบกันหมุนสวนกันทีละตัว', 'Meshing gears turn opposite ways, one after another')) + ' · ' + rpm + ' × ' + S[0] + ' ÷ ' + S[1] + ' = ' + out + L(' รอบ/นาที', ' rpm') };
    }
    let pic, q, ans, unit, ex;
    if (t === 2) {
      let w, a, b; do { w = 5 * rnd(2, 12); a = rnd(2, 6); b = rnd(2, 6); ans = w * a / b; } while (ans % 1 || a === b); unit = ' kg';
      pic = svg(260, 110, 'apt-mc', '<path class="af-w" d="M' + (130 - a * 18) + ' 60H' + (130 + b * 18) + '"/><path class="af-face" d="M130 62L142 98H118Z"/><rect class="af-face" x="' + (113 - a * 18) + '" y="26" width="34" height="32"/><text x="' + (130 - a * 18) + '" y="48">' + w + '</text><rect class="af-face" x="' + (113 + b * 18) + '" y="26" width="34" height="32"/><text x="' + (130 + b * 18) + '" y="48">?</text><text x="' + (130 - Math.max(32, a * 9)) + '" y="80">' + a + ' m</text><text x="' + (130 + Math.max(32, b * 9)) + '" y="80">' + b + ' m</text>');
      q = () => L('คานสมดุล น้ำหนักด้านขวาเท่าใด', 'The beam balances. What is the weight on the right?'); ex = () => L('น้ำหนัก × ระยะ ต้องเท่ากันสองข้าง: ', 'Weight × distance must match: ') + w + ' × ' + a + ' ÷ ' + b + ' = ' + ans + ' kg';
    } else if (t === 3) {
      const n = rnd(2, 5); ans = 10 * rnd(2, 12); const w = ans * n; unit = ' kg';
      pic = svg(200, 150, 'apt-mc', '<path class="af-w" d="M20 10H180"/><rect class="af-face" x="50" y="18" width="80" height="18" rx="9"/><rect class="af-face" x="50" y="84" width="80" height="18" rx="9"/><path class="af-thin" d="' + Array.from({ length: n }, (_, k) => 'M' + (60 + k * 60 / (n - 1)) + ' 36V84').join('') + 'M130 27Q152 27 152 48V104m-5 -8l5 8l5 -8M90 102V112"/><rect class="af-face" x="62" y="112" width="56" height="30"/><text x="90" y="133">' + w + '</text><text x="172" y="100">?</text>');
      q = () => L('ยกน้ำหนัก ' + w + ' kg ให้นิ่ง ต้องดึงเชือกด้วยแรงเท่ากับกี่ kg (รอกเบาและลื่น)', 'To hold ' + w + ' kg, how hard must you pull, in kg? (Light pulleys, no friction)'); ex = () => L('มีเชือกช่วยรับน้ำหนัก ' + n + ' เส้น: ', n + ' ropes carry the load: ') + w + ' ÷ ' + n + ' = ' + ans + ' kg';
    } else {
      const a = pick([2, 4, 5]), k = pick([3, 4, 5, 10]), f = 10 * rnd(1, 9); ans = f * k; unit = ' N';
      pic = svg(240, 120, 'apt-mc', '<path class="af-liq" d="M30 50V104H210V50H140V84H60V50Z"/><path class="af-w" d="M30 26V104H210V26M60 26V84H140V26"/><rect class="af-face" x="31" y="42" width="28" height="9"/><rect class="af-face" x="141" y="42" width="68" height="9"/><path class="af-thin" d="M45 12V38m-5 -7l5 7l5 -7M175 38V12m-5 7l5 -7l5 7"/><text x="72" y="22">' + f + ' N</text><text x="196" y="22">?</text><text x="45" y="76" class="sm">' + a + '</text><text x="175" y="76" class="sm">' + a * k + ' cm²</text>');
      q = () => L('กดลูกสูบเล็กด้วยแรง ' + f + ' N ลูกสูบใหญ่ยกได้กี่ N', 'Push the small piston with ' + f + ' N. How many N lift the large one?'); ex = () => L('ความดันเท่ากัน แรงมากขึ้นตามพื้นที่: ', 'Same pressure, so force grows with area: ') + f + ' × ' + a * k + ' ÷ ' + a + ' = ' + ans + ' N';
    }
    const o = numOptions(ans, () => Math.round(pick([ans * 2, ans / 2, ans * 1.5, ans + 5, ans - 5, ans + 10, ans - 10])));
    return { q: () => fig(pic) + '<p class="apt-ask">' + q() + '</p>', opts: () => o.opts.map((v) => nf(v) + unit), a: o.a, ans, ex };
  }

  /* ---------- 16. Radio compass (RBI): heading + relative bearing ---------- */
  const pad3 = (d) => String((d + 359) % 360 + 1).padStart(3, '0') + '°';
  const rbiSvg = (rb) => svg(150, 150, 'apt-rb', '<circle class="ap-ring" cx="75" cy="75" r="70"/>' + Array.from({ length: 12 }, (_, k) => '<path class="af-w" transform="rotate(' + k * 30 + ' 75 75)" d="M75 7V' + (k % 3 ? 14 : 19) + '"/>').join('') + [['0', 75, 33], ['9', 123, 80], ['18', 75, 128], ['27', 28, 80]].map((v) => '<text x="' + v[1] + '" y="' + v[2] + '">' + v[0] + '</text>').join('') +
    '<path class="af-ac" d="M75 62V90M61 74H89M69 88H81"/><g transform="rotate(' + rb + ' 75 75)"><path class="af-nd" d="M75 128V26M66 40L75 24L84 40"/></g>');
  function genNav(i) {
    const pos = i % 2 === 1, st = pos ? 45 : 10, h = rnd(1, 360 / st) * st, rb = rnd(1, 360 / st - 1) * st, qdm = (h + rb) % 360;
    const sum = () => 'HDG ' + pad3(h) + ' + RB ' + pad3(rb) + ' = ' + (h + rb > 360 ? (h + rb) + ' − 360 = ' : '') + pad3(qdm);
    const top = () => '<div class="apt-nav"><div><small>HEADING</small><b>' + pad3(h) + '</b></div>' + rbiSvg(rb) + '</div>';
    if (!pos) { const o = numOptions(qdm || 360, () => ((pick([qdm + 180, h - rb + 720, rb, qdm + 20, qdm - 20, qdm + 90]) + 359) % 360) + 1); return { q: () => top() + ask('ต้องบินทิศใดเพื่อเข้าหาสถานี (ไม่มีลม)', 'Which heading takes you to the station? (No wind)'), opts: () => o.opts.map(pad3), a: o.a, ans: qdm || 360, nav: [h, rb], ex: sum }; }
    const D = [['เหนือ N', 'north'], ['ตะวันออกเฉียงเหนือ NE', 'north-east'], ['ตะวันออก E', 'east'], ['ตะวันออกเฉียงใต้ SE', 'south-east'], ['ใต้ S', 'south'], ['ตะวันตกเฉียงใต้ SW', 'south-west'], ['ตะวันตก W', 'west'], ['ตะวันตกเฉียงเหนือ NW', 'north-west']], a = (qdm / 45 + 4) % 8;
    const o = shuffle([a, (a + 4) % 8].concat(shuffle([1, 2, 3, 5, 6, 7].map((k) => (a + k) % 8)).slice(0, 2)));
    return { q: () => top() + ask('เครื่องบินอยู่ทางทิศใดของสถานี', 'Where is the aircraft, seen from the station?'), opts: () => o.map((k) => L(D[k][0], D[k][1])), a: o.indexOf(a), nav: [h, rb], ex: () => sum() + L(' คือทิศไปหาสถานี เราจึงอยู่ฝั่งตรงข้าม: ', ' leads to the station, so we are on the opposite side: ') + L(D[a][0], D[a][1]) };
  }

  /* ---------- 17. Word table memory: one 5 x 5 table, a counting task in between, then 20 boxes to recall ---------- */
  const WORDS = 'BANK BELT BIRD BLUE BOAT BOOK CAKE CARD CELL CODE COLD CORN DESK DOOR DUST FACE FARM FIRE FISH FLAG FOOT GATE GOLD HAND HEAD HILL HOLD HOME HORN IRON JUMP KING LAKE LAMP LEAF LINE MILK MOON NECK NINE NOON PARK RAIN RING ROAD ROCK ROOF ROPE SALT SHIP SNOW STAR TREE WALL WIND WOOD'.split(' ');
  function batchGrid() {
    const w = shuffle(WORDS.slice()).slice(0, 20), at = shuffle(Array.from({ length: 25 }, (_, k) => k)), cell = {}; w.forEach((x, k) => { cell[at[k]] = x; });
    const tab = (f) => '<div class="apt-tab">' + Array.from({ length: 25 }, (_, k) => f(k)).join('') + '</div>', full = () => tab((k) => '<i' + (cell[k] ? '' : ' class="off"') + '>' + (cell[k] || '') + '</i>');
    const [R, C] = pick([[2, 3], [3, 3], [2, 4], [3, 4]]); let sq = 0; for (let k = 0; k < R; k++) sq += (R - k) * (C - k);
    const o = numOptions(sq, () => sq + pick([-4, -3, -2, -1, 1, 2, 3, 4]));
    let g = ''; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) g += '<rect class="af-box" x="' + (3 + c * 32) + '" y="' + (3 + r * 32) + '" width="32" height="32"/>';
    const out = [{ memo: full, memoSecs: 120, q: () => fig(svg(C * 32 + 6, R * 32 + 6, 'apt-sq', g)) + ask('คั่นความจำ: มีสี่เหลี่ยมจัตุรัสทุกขนาดรวมกี่รูป', 'A break for your memory: how many squares of any size?'), opts: () => o.opts.map(String), a: o.a, ans: sq, ex: () => Array.from({ length: R }, (_, k) => (R - k) * (C - k)).join(' + ') + ' = ' + sq }];
    shuffle(Object.keys(cell).map(Number)).forEach((p) => { const op = shuffle([cell[p]].concat(shuffle(w.filter((x) => x !== cell[p])).slice(0, 3)));
      out.push({ q: () => tab((k) => '<i class="' + (k === p ? 'ask' : cell[k] ? '' : 'off') + '">' + (k === p ? '?' : '') + '</i>') + ask('ช่องนี้คือคำใด', 'Which word was here?'), opts: () => op, a: op.indexOf(cell[p]), ex: () => L('แถว ', 'Row ') + (Math.floor(p / 5) + 1) + L(' หลัก ', ', column ') + (p % 5 + 1) + ' = ' + cell[p] }); });
    return out;
  }

  /* ---------- 18. Short-term memory: three 4 x 4 tables (10, 13, 16 items), one sum after each, then six boxes ---------- */
  function batchStm() {
    const M = window.MSMem, out = [];
    [10, 13, 16].forEach((m, r) => {
      const t = M.table(m, 16), tab = (f) => '<div class="apt-tab t4">' + Array.from({ length: 16 }, (_, k) => f(k)).join('') + '</div>', have = Object.values(t), s = M.sum();
      out.push({ memo: () => '<p class="apt-ask">' + L('ตารางที่ ', 'Table ') + (r + 1) + '/3</p>' + tab((k) => '<i' + (t[k] ? '' : ' class="off"') + '>' + (t[k] ? M.html(t[k]) : '') + '</i>'), memoSecs: 60, q: () => '<p class="apt-math">' + s.t + ' = ?</p>' + ask('คำถามกวน: ตอบให้เร็ว อย่าลืมตาราง', 'Distraction: be quick and keep the table in mind'), opts: () => s.o.map(String), a: s.o.indexOf(s.r), ans: s.r, ex: () => s.t + ' = ' + s.r });
      shuffle(Object.keys(t).map(Number)).slice(0, 6).forEach((p) => { const op = shuffle([t[p]].concat(shuffle(have.filter((x) => x !== t[p])).slice(0, 3)));
        out.push({ q: () => tab((k) => '<i class="' + (k === p ? 'ask' : t[k] ? '' : 'off') + '">' + (k === p ? '?' : '') + '</i>') + ask('ช่องนี้คืออะไร', 'What was in this box?'), opts: () => op.map(M.html), a: op.indexOf(t[p]), ex: () => L('แถว ', 'Row ') + ((p >> 2) + 1) + L(' ช่อง ', ', box ') + (p % 4 + 1) + ' = ' + M.nm(t[p], L) }); });
    });
    return out;
  }

  Object.assign(TESTS, {
    stm: { th: 'Short-term memory 4 × 4', en: 'Short-term memory 4 × 4', kind: 'mc', n: 21, secs: 420, sub: ['จำตารางเลข ตัวอักษร และรูป มีคำถามกวนก่อนตอบ', 'A table of digits, letters and symbols, with a distraction first'],
      rules: [['มี 3 ตาราง ตารางละ 10, 13 และ 16 ช่อง ดูได้ตารางละ 60 วินาที', 'Three tables with 10, 13 and 16 items, 60 seconds each'], ['ตารางหายแล้วมีคำถามกวน 1 ข้อ จากนั้นถาม 6 ช่อง', 'Then one distraction question and six boxes'], ['ห้ามจดลงกระดาษ', 'Do not write anything down']] },
    figure: { th: 'อนุกรมภาพและภาพต่างพวก', en: 'Picture reasoning', kind: 'mc', n: 20, secs: 600, sub: ['ตาราง 9 ช่อง ภาพต่างพวก และภาพคู่สัมพันธ์', '3 × 3 matrix, odd one out, and A is to B'],
      rules: [['แยกดูทีละอย่าง: รูปทรง จำนวน การระบาย การหมุน', 'Look at one thing at a time: shape, number, shading, turning']] },
    gates: { th: 'ลอจิกเกต', en: 'Logic gates', kind: 'mc', n: 12, secs: 360, sub: ['หาอินพุตที่ทำให้ไฟติด', 'Find the inputs that light the lamp'],
      rules: [['AND = ต้องเป็น 1 ทั้งคู่ · OR = มี 1 อย่างน้อยหนึ่งตัว · XOR = ต่างกัน · NAND และ NOR = ผลตรงข้ามของ AND และ OR', 'AND = both 1 · OR = at least one 1 · XOR = different · NAND and NOR = the reverse of AND and OR']] },
    scan: { th: 'สแกนตัวเลข', en: 'Scanning', kind: 'mc', n: 25, secs: 300, sub: ['นับคู่ที่รวมได้ตามกำหนด และเทียบสองบรรทัด', 'Count pairs that add up, and compare two lines'],
      rules: [['ข้อ 1–6 รวมได้ 10 · ข้อ 7–15 รวมได้ 9 · ข้อ 16 ขึ้นไปรวมได้ 7 อ่านเงื่อนไขทุกข้อ', 'Questions 1–6: 10 · 7–15: 9 · from 16: 7. Read the target each time'], ['ทุกข้อที่ห้าเป็นการเทียบสองบรรทัด', 'Every fifth question compares two lines']] },
    mech: { th: 'กลไกและแรง', en: 'Mechanical reasoning', kind: 'mc', n: 20, secs: 480, sub: ['เฟือง สายพาน คาน รอก และไฮดรอลิก', 'Gears, belts, levers, pulleys and hydraulics'],
      rules: [['ไม่คิดแรงเสียดทานและน้ำหนักของกลไก', 'Ignore friction and the weight of the parts']] },
    fold: { th: 'ภาพกระจกและพับกระดาษ', en: 'Mirror and paper folding', kind: 'mc', n: 16, secs: 360, sub: ['หาภาพสะท้อน และภาพหลังพับกระดาษใส', 'Find the reflection, and the picture after folding'],
      rules: [['กระจกอยู่ด้านขวาของภาพเสมอ', 'The mirror is always on the right'], ['กระดาษใส จุดสองฝั่งซ้อนกันได้', 'The paper is clear, so dots from both halves show']] },
    cube: { th: 'กล่อง ลูกเต๋า ลูกบาศก์', en: 'Boxes, dice and blocks', kind: 'mc', n: 16, secs: 480, sub: ['พับกล่อง กลิ้งลูกเต๋า นับลูกบาศก์ และมุมมอง', 'Fold a box, roll a die, count blocks, side view'],
      rules: [['สี่แบบสลับกันไป อ่านคำถามก่อนดูภาพ', 'Four kinds take turns. Read the question first']] },
    hidden: { th: 'รูปที่ซ่อนอยู่', en: 'Hidden figures', kind: 'mc', n: 12, secs: 360, sub: ['หารูปที่ซ่อนในเส้นจำนวนมาก', 'Find the figure hidden among many lines'],
      rules: [['รูปที่ซ่อนมีขนาดและทิศเท่าเดิม ไม่หมุนและไม่กลับด้าน', 'The hidden figure keeps its size and direction'], ['สลับสองแบบ: ให้รูปมาหาภาพ และให้ภาพมาหารูป อ่านคำถามก่อน', 'Two kinds take turns: find the picture for a figure, and the figure for a picture. Read the question first']] },
    nav: { th: 'เข็มวิทยุหาตำแหน่ง', en: 'Radio compass', kind: 'mc', n: 12, secs: 360, sub: ['รวมทิศหัวเครื่องกับเข็ม RBI เพื่อหาสถานี', 'Add heading and RBI needle to find the station'],
      rules: [['ทิศไปหาสถานี = Heading + มุมเข็ม ถ้าเกิน 360 ให้ลบ 360', 'Bearing to the station = heading + needle. Over 360, take away 360'], ['เลข 0 บนหน้าปัดคือหัวเครื่อง ไม่ใช่ทิศเหนือ', '0 on the dial is the nose, not north']] },
    grid: { th: 'จำตารางคำ 5 × 5', en: 'Word table memory', kind: 'mc', n: 21, secs: 480, sub: ['จำ 2 นาที มีงานคั่น แล้วตอบทีละช่อง', 'Two minutes to learn, a break task, then recall'],
      rules: [['มี 20 คำใน 25 ช่อง ดูได้ 2 นาทีครั้งเดียว', '20 words in 25 boxes, shown once for 2 minutes'], ['ข้อแรกเป็นงานคั่นความจำ จากนั้นถามทีละช่องไม่เรียงลำดับ', 'The first question is a break task. Then the boxes come in mixed order'], ['ห้ามจดลงกระดาษ', 'Do not write anything down']] }
  });
  const CATS = [['ตรรกะ', 'Logical', 'series figure gates'], ['คำนวณและความเร็ว', 'Numbers and speed', 'math scan mech'], ['มิติสัมพันธ์', 'Spatial', 'rotation jigsaw fold cube hidden attitude nav'], ['ความจำ', 'Memory', 'memory grid stm'], ['มือกับตาและหลายงาน', 'Control and multitasking', 'joystick multitask']].map((c) => [c[0], c[1], c[2].split(' ')]);
  CATS.forEach((c) => c[2].forEach((id) => { TESTS[id].cat = [c[0], c[1]]; }));

  const FIGD = {};                               // shapes used in the lesson exercises, kept for checking
  /* Lesson pictures, drawn by the same code as the tests ('fig: apt-x-…' in data/aptitude/lessons.js) */
  (function () {
    const F = ['1,0,1,1', '1,1,1,2', '1,0,2,0', '1,1,2,1', '0,2,1,2'].sort(), s = (w, h, a) => '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + a[0] + '">' + a.slice(1).join('') + '</svg>';
    const put = (g, x, y, w, h) => { const m = /^<svg class="([^"]*)" viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>(.*)<\/svg>$/.exec(g), k = Math.min(w / m[2], h / m[3]); return '<g class="' + m[1] + '" transform="translate(' + (x + (w - m[2] * k) / 2) + ' ' + (y + (h - m[3] * k) / 2) + ') scale(' + k + ')">' + m[4] + '</g>'; }, tx = (x, y, t) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="sm">' + t + '</text>';
    Object.assign(window.MS_FIGS || {}, {
      'apt-x-mirror': s(400, 130, ['ภาพสะท้อนและพับกระดาษ', put(glyph(F), 5, 10, 80, 80), '<path d="M95 10V90" stroke="currentColor" stroke-width="4"/>', put(glyph(segFlip(F, 2)), 105, 10, 80, 80), tx(95, 115, 'กระจก: ซ้ายสลับขวา'), put(sheet([[0, 0], [2, 1], [1, 3], [3, 2]], 4, true), 220, 6, 88, 88), put(sheet([[0, 0], [1, 0], [2, 1], [3, 1]], 2), 335, 6, 48, 88), tx(305, 115, 'พับขวาทับซ้าย')]),
      'apt-x-cube': s(420, 170, ['กล่องคลี่ ลูกเต๋า และกองลูกบาศก์', put(netSvg(NETS[0], ['A', 'B', 'C', 'D', 'E', 'F']), 0, 20, 140, 106), tx(70, 155, 'B ตรงข้าม D'), put(dieSvg(1, 2, 3), 165, 14, 105, 110), tx(217, 155, 'หน้าตรงข้ามรวม 7'), put(towers([[3, 2, 1], [2, 1, 1], [1, 1, 1]]), 280, 8, 140, 120), tx(350, 155, 'รวม 13 ลูก')]),
      'apt-x-gate': s(300, 150, ['ลอจิกเกตสามตัวต่อกัน', put(gateSvg(['AND', 'OR', 'XOR']), 0, 0, 300, 150)]),
      'apt-x-mech': s(300, 134, ['เฟืองสองตัวขบกัน', '<g class="apt-mc" transform="translate(74 0)">' + gear(40, 25, 20) + spin(40, 60, 32) + gear(98, 36, 40) + '</g>', tx(150, 126, 'ฟันมากกว่า 2 เท่า: ช้าลงครึ่งหนึ่ง หมุนสวนทาง')]),
      'apt-x-rbi': s(330, 175, ['หน้าปัด RBI เข็มชี้ 060', put(rbiSvg(60), 10, 5, 150, 150), '<text x="180" y="50">Heading 090°</text><text x="180" y="78">+ เข็ม 060°</text><path d="M180 88H300" stroke="currentColor"/><text x="180" y="110">= 150° ไปหาสถานี</text>', tx(85, 172, '0 คือหัวเครื่อง')]),
      'apt-x-hidden': s(400, 125, ['รูปต้นแบบและรูปที่ซ่อนอยู่', '<g transform="translate(75 0)">', put(glyph(F), 5, 5, 90, 90), put(svg(80, 80, 'apt-gl', '<path class="af-thin" d="' + segPath(ALLSEG.filter((x, i) => i % 3 !== 1 || shift(F, 1, 0).includes(x)).concat(shift(F, 1, 0)), 22, 7) + '"/><path class="af-hi" d="' + segPath(shift(F, 1, 0), 22, 7) + '"/>'), 140, 5, 90, 90), tx(50, 115, 'รูปที่หา'), tx(185, 115, 'ซ่อนอยู่ตรงเส้นหนา'), '</g>']),
      ...exercises()
    });
    function exercises() {
      const T = ['ก', 'ข', 'ค', 'ง', 'จ'], lb = (x, y, t) => '<text class="jg-t" x="' + x + '" y="' + y + '">' + t + '</text>', o = {};
      const mid = (p) => [0, 1].map((k) => (Math.min(...p.map((q) => q[k])) + Math.max(...p.map((q) => q[k]))) / 2);
      const pg = (p, x, y, r, c, k) => { const m = mid(p); return '<path class="' + (c || 'af-face') + '" transform="translate(' + x + ' ' + y + ') rotate(' + (r || 0) + ') scale(' + (k || 1) + ') translate(' + -m[0] + ' ' + -m[1] + ')" d="M' + p.map((q) => q.join(' ')).join('L') + 'Z"/>'; };
      const raw = (p, x, y, c) => '<path class="' + (c || 'af-face') + '" transform="translate(' + x + ' ' + y + ')" d="M' + p.map((q) => q.join(' ')).join('L') + 'Z"/>';
      // hidden figures: always the same pictures (seeded), so the answers written in the lesson stay right
      const H = FIGD.hid = {
        shp: { kite: [[0, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 1], [0, 2, 1, 1]], stair: [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 2, 1], [2, 1, 2, 2]], house: [[0, 1, 1, 0], [1, 0, 2, 1], [0, 1, 0, 2], [2, 1, 2, 2], [0, 2, 1, 2], [1, 2, 2, 2]], arrow: [[0, 1, 1, 1], [1, 1, 2, 1], [1, 0, 2, 1], [1, 2, 2, 1]], zed: [[0, 0, 1, 0], [1, 0, 2, 0], [2, 0, 1, 1], [1, 1, 0, 2], [0, 2, 1, 2], [1, 2, 2, 2]], cup: [[0, 0, 0, 1], [0, 1, 1, 2], [1, 2, 2, 1], [2, 0, 2, 1]] }, hides, ex: [] };
      Object.keys(H.shp).forEach((k) => { H.shp[k] = mapSeg(H.shp[k].map((q) => q.join(',')), (x, y) => [x, y]); });
      const rng = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; }, mixd = (l, r) => l.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
      const turns = (l) => [l, 1, 2, 3].reduce((p, x) => { p.push(p.length ? mapSeg(p[p.length - 1], (a, b) => [2 - b, a]) : x); return p; }, []);
      const cover = (base, drop, n, r) => { const z = new Set(base); mixd(ALLSEG, r).forEach((x) => { if (z.size < n && x !== drop) z.add(x); }); return [...z]; };
      const seek = (seed, make) => { const r = rng(seed); for (let k = 0; k < 4000; k++) { const v = make(r); if (v) return v; } return null; };
      const pickPic = (l, a, seed, turn) => seek(seed, (r) => { const all = turn ? turns(l) : [l], v = [0, 1, 2, 3].map((k) => { const at = shift(turn ? all[1] : l, Math.floor(r() * 2), Math.floor(r() * 2)); if (k === a) return cover(at, '', 16, r); const d = at[Math.floor(r() * at.length)]; return cover(at.filter((x) => x !== d), d, 16, r); }); return v.every((b, k) => all.some((q) => hides(b, q)) === (k === a)) ? v : null; });
      const onePic = (l, a, seed) => seek(seed, (r) => { const b = cover(shift(l[a], Math.floor(r() * 2), Math.floor(r() * 2)), '', 15, r); return l.every((q, k) => hides(b, q) === (k === a)) ? b : null; });
      const hrow = (first, l) => first + '<path d="M106 10V88" stroke="currentColor" stroke-dasharray="2 5"/>' + l.map((g, i) => put(g, 116 + i * 82, 6, 76, 76) + lb(154 + i * 82, 104, T[i])).join(''), S6 = H.shp;
      [[S6.arrow, 2, 11], [S6.kite, 0, 23], [S6.house, 3, 37]].forEach((q, i) => { const v = pickPic(q[0], q[1], q[2]); H.ex.push({ l: q[0], a: q[1], big: v[q[1]], v }); o['apt-h' + (i + 1)] = s(446, 112, ['โจทย์รูปซ่อน หาภาพ', hrow(put(glyph(q[0]), 6, 6, 90, 90), v.map((b) => hidPic(b)))]); });
      [[['stair', 'kite', 'cup', 'arrow'], 1, 41], [['zed', 'arrow', 'house', 'cup'], 3, 59]].forEach((q, i) => { const l = q[0].map((k) => S6[k]), b = onePic(l, q[1], q[2]); H.ex.push({ l: l[q[1]], a: q[1], big: b, set: l }); o['apt-h' + (i + 4)] = s(446, 112, ['โจทย์รูปซ่อน หารูป', hrow(put(hidPic(b), 6, 4, 92, 92), l.map((g) => glyph(g)))]); });
      { const v = pickPic(S6.stair, 1, 71, true); H.ex.push({ l: turns(S6.stair).find((q) => hides(v[1], q)), a: 1, big: v[1], v, turn: turns(S6.stair) }); o['apt-h6'] = s(446, 112, ['โจทย์รูปซ่อน หมุนได้', hrow(put(glyph(S6.stair), 6, 6, 90, 90), v.map((b) => hidPic(b)))]); }
      o['apt-hans'] = s(446, 220, ['เฉลยรูปซ่อน', ...H.ex.map((e, i) => { const x = 20 + (i % 3) * 145, y = i > 2 ? 112 : 2; return put(hidPic(e.big, where(e.big, e.l)), x, y, 90, 90) + lb(x + 45, y + 104, 'ข้อ ' + (i + 1) + ' ตอบ ' + T[e.a]); })]);
      { /* the method, step by step, on one picture */
        const l = S6.arrow, b = H.ex[0].big, w = where(b, l), cn = (q) => { const c = {}; q.forEach((x) => { const v = x.split(','); [[v[0], v[1]], [v[2], v[3]]].forEach((p) => { c[p] = (c[p] || 0) + 1; }); }); return Object.keys(c).sort((m, n) => c[n] - c[m])[0].split(',').map(Number); }, dot = (p, k, z, c) => '<circle cx="' + (p[0] * k + z) + '" cy="' + (p[1] * k + z) + '" r="9" fill="none" stroke="' + (c || '#E0457B') + '" stroke-width="3"/>', add = (g, t) => g.replace('</svg>', t + '</svg>');
        const p0 = cn(l), p1 = cn(w), near = w.filter((x) => { const v = x.split(',').map(Number); return (v[0] === p1[0] && v[1] === p1[1]) || (v[2] === p1[0] && v[3] === p1[1]); }), st = [[add(glyph(l), dot(p0, 22, 18)), '1 เลือกจุดเด่น', 'มุมที่เส้นมาชนกันมากสุด'], [add(hidPic(b), dot(p1, 22, 7)), '2 หาจุดนั้นในภาพ', 'ดูทีละจุด ไม่มองทั้งรูป'], [add(hidPic(b, near), dot(p1, 22, 7)), '3 ลากเส้นรอบจุด', 'ครบทุกเส้นไหม'], [hidPic(b, w), '4 ต่อจนครบรูป', 'ครบ = ใช่ ขาดเส้นเดียว = ไม่ใช่']];
        o['apt-hstep'] = s(420, 300, ['วิธีหารูปซ่อนทีละขั้น', ...st.map((q, i) => { const x = i % 2 * 210, y = i > 1 ? 152 : 0; return put(q[0], x + 55, y, 100, 100) + '<text x="' + (x + 105) + '" y="' + (y + 118) + '" text-anchor="middle" style="font-size:15px;font-weight:700">' + q[1] + '</text>' + tx(x + 105, y + 137, q[2]); })]);
        const mir = segFlip(S6.stair, 2), S0 = S6.stair, few = ALLSEG.filter((x, i) => i % 4 === 0), cv = (q, no) => [...new Set(q.concat(few.filter((x) => no.indexOf(x) < 0)))], bad = S0.slice(0, 3);
        o['apt-htrap'] = s(440, 132, ['กับดักของรูปซ่อน', put(glyph(S0), 4, 4, 92, 92), ...[[cv(S0, []), S0, 'ใช่: ครบทุกเส้น'], [cv(bad, [S0[3]]), bad, 'ไม่ใช่: ขาด 1 เส้น'], [cv(mir, S0.filter((x) => mir.indexOf(x) < 0)), mir, 'ไม่ใช่: กลับด้าน']].map((q, i) => put(hidPic(q[0], q[1]), 118 + i * 110, 4, 92, 92) + tx(164 + i * 110, 122, q[2])), tx(50, 122, 'รูปที่หา')]);
        H.trap = [S0, bad, mir];
      }
      // word table
      const GW = FIGD.words = ['FIRE HEAD RING NOON ROPE', 'BOAT LAKE - FISH MILK', 'KING - GOLD DOOR LAMP', 'TREE BIRD SNOW - HILL', 'CAKE BOOK - DESK -'].map((r) => r.split(' '));
      const gt = (f, W, Hh) => { let g = ''; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const q = f(r, c), x = 44 + c * 70, y = 26 + r * 38; g += '<rect x="' + x + '" y="' + y + '" width="66" height="34" rx="6" fill="' + (q[1] || 'none') + '" stroke="currentColor" stroke-opacity=".45" stroke-width="1.4"/>' + (q[0] ? '<text x="' + (x + 33) + '" y="' + (y + 23) + '" text-anchor="middle" style="font-size:16px;font-weight:700' + (q[1] ? ';fill:#17181C' : '') + '">' + q[0] + '</text>' : ''); } for (let k = 0; k < 5; k++) g += tx(77 + k * 70, 18, 'ช่อง ' + (k + 1)) + '<text x="0" y="' + (49 + k * 38) + '" class="sm">แถว ' + (k + 1) + '</text>'; return g; }, wd5 = (r, c) => (GW[r][c] === '-' ? '' : GW[r][c]);
      o['apt-g1'] = s(400, 220, ['ตาราง 5 × 5 ที่ต้องจำ', gt((r, c) => [wd5(r, c)])]);
      o['apt-g2'] = s(400, 280, ['ตารางตอนตอบ', gt((r, c) => (r === 1 && c === 3 ? ['?', '#FFD21F'] : [''])), ...['MILK', 'FISH', 'LAKE', 'DOOR'].map((w, i) => '<rect x="' + (44 + i * 88) + '" y="232" width="80" height="36" rx="8" fill="' + (i === 1 ? '#BFE8CF' : 'none') + '" stroke="currentColor" stroke-width="1.4"/><text x="' + (84 + i * 88) + '" y="256" text-anchor="middle" style="font-size:15px;font-weight:700' + (i === 1 ? ';fill:#17181C' : '') + '">' + w + '</text>')]);
      o['apt-g3'] = s(400, 220, ['คำแรกของทุกแถว', gt((r, c) => [wd5(r, c), c === 0 ? '#FFE08A' : ''])]);
      const ln = 'stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"', ic = [
        '<path d="M0 26C-20 24 -22 4 -10 -8C-9 0 -4 0 -4 -6C-6 -16 0 -24 6 -28C4 -16 22 -8 18 10C16 22 8 26 0 26Z" fill="#F08A24" ' + ln + '/><path d="M0 26C-9 25 -9 14 0 6C9 14 9 25 0 26Z" fill="#FFD21F"/>',
        '<path d="M-14 26V14C-24 4 -20 -24 2 -24C20 -24 22 -8 20 -2L26 8L19 10C19 18 16 20 8 19V26Z" fill="#F2C9A1" ' + ln + '/><circle cx="10" cy="-4" r="2.6" fill="#17181C"/>',
        '<circle cx="0" cy="8" r="17" fill="none" stroke="#17181C" stroke-width="9"/><circle cx="0" cy="8" r="17" fill="none" stroke="#E8B923" stroke-width="5.5"/><path d="M-9 -20H9L13 -14L0 -3L-13 -14Z" fill="#8FD3F2" ' + ln + '/>',
        '<circle cx="0" cy="0" r="13" fill="#FFD21F" ' + ln + '/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => '<path d="M0 -18V-26" transform="rotate(' + a + ')" ' + ln + '/>').join(''),
        '<g fill="none"><path d="M-20 16C-20 4 20 4 20 16C20 26 -20 26 -20 16M-20 6C-20 -6 20 -6 20 6M-20 -4C-20 -16 20 -16 20 -4C20 0 24 -8 18 -24" stroke="#17181C" stroke-width="8"/><path d="M-20 16C-20 4 20 4 20 16C20 26 -20 26 -20 16M-20 6C-20 -6 20 -6 20 6M-20 -4C-20 -16 20 -16 20 -4C20 0 24 -8 18 -24" stroke="#C99A5B" stroke-width="5"/></g>'];
      o['apt-g4'] = s(430, 112, ['แต่งเรื่องจากแถวที่ 1', ...ic.map((g, i) => '<g transform="translate(' + (42 + i * 86) + ' 36)">' + g + '</g><text x="' + (42 + i * 86) + '" y="86" text-anchor="middle" style="font-size:15px;font-weight:700">' + GW[0][i] + '</text>' + tx(42 + i * 86, 105, ['ไฟ', 'หัว', 'แหวน', 'เที่ยงวัน', 'เชือก'][i]) + (i < 4 ? '<path d="M' + (76 + i * 86) + ' 36H' + (92 + i * 86) + 'M' + (87 + i * 86) + ' 31L' + (92 + i * 86) + ' 36L' + (87 + i * 86) + ' 41" fill="none" ' + ln + '/>' : ''))]);
      o['apt-g5'] = s(420, 132, ['นับสี่เหลี่ยมในตาราง 3 × 3', ...[1, 2, 3].map((n, i) => { let g = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g += '<rect x="' + (28 + i * 140 + c * 28) + '" y="' + (6 + r * 28) + '" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"/>'; return g + '<rect x="' + (28 + i * 140) + '" y="6" width="' + 28 * n + '" height="' + 28 * n + '" fill="#FFD21F" fill-opacity=".55" stroke="#C77B00" stroke-width="3"/>' + '<text x="' + (70 + i * 140) + '" y="110" text-anchor="middle" style="font-size:14px;font-weight:700">' + n + ' × ' + n + '</text>' + tx(70 + i * 140, 128, 'มี ' + (4 - n) * (4 - n) + ' รูป'); })]);
      // jigsaw
      const J = FIGD.jig = { t1: [[30, 0], [60, 20], [60, 60], [0, 60], [0, 20]], o1: [[[0, 0], [30, 0], [0, 50]], [[30, 0], [0, 20], [0, 60], [20, 60]], [[30, 0], [60, 20], [60, 50], [20, 50]], [[30, 0], [60, 20], [60, 60], [20, 60]], [[0, 0], [25, 0], [25, 40], [0, 40]]],
        t2: [[60, 10], [60, 60], [20, 60], [35, 30]], s2: [[0, 0], [60, 0], [60, 10], [35, 30], [20, 60], [0, 60]], o2: [[[60, 60], [20, 60], [35, 30]], [[0, 0], [40, 0], [0, 20]], [[60, 10], [60, 60], [35, 30]], [[10, 0], [35, 0], [25, 20], [0, 20]]] };
      o['apt-j1'] = s(420, 110, ['โจทย์เลือกสองชิ้น', pg(J.t1, 40, 45), '<path d="M84 10V80" stroke="currentColor"/>'].concat(J.o1.map((p, i) => pg(p, 122 + i * 64, 45, [20, 90, 200, -100, 35][i]) + lb(122 + i * 64, 102, T[i]))));
      o['apt-j2'] = s(400, 110, ['โจทย์เติมให้เต็มสี่เหลี่ยม', raw(J.s2, 10, 15, 'af-full'), raw([[0, 0], [60, 0], [60, 60], [0, 60]], 10, 15, 'jg-hole'), '<path d="M90 10V80" stroke="currentColor"/>'].concat(J.o2.map((p, i) => pg(p, 135 + i * 70, 45, [150, 20, -70, 0][i], 'af-full') + lb(135 + i * 70, 102, T[i]))));
      const sq = [[20, 20], [60, 20], [60, 60], [20, 60]], tl = [[20, 20], [20, 60], [0, 60]], tr = [[60, 20], [60, 60], [80, 60]], many = (l, x, y) => l.map((p) => raw(p, x, y)).join('');
      o['apt-j3'] = s(440, 116, ['โจทย์รวมชิ้น', pg([[0, 0], [40, 0], [40, 40], [0, 40]], 28, 30), pg([[0, 0], [40, 0], [40, 20], [0, 20]], 80, 24), pg(tl, 24, 78, 90), pg(tl, 76, 74, 180), '<path d="M118 10V94" stroke="currentColor"/>',
        many([[[20, 20], [60, 20], [60, 40], [20, 40]], [[20, 40], [60, 40], [60, 60], [20, 60]], tl, tr], 130, 20), many([sq, [[20, 0], [60, 0], [60, 20], [20, 20]], tl, tr], 236, 20), many([sq, [[20, 20], [40, 0], [60, 20]], tl, tr], 342, 20), lb(170, 104, 'ก'), lb(276, 104, 'ข'), lb(382, 104, 'ค')]);
      const rt = [[0, 0], [20, 0], [40, 60], [0, 60]];
      o['apt-j4'] = s(440, 110, ['โจทย์รูปพื้นฐาน', pg(rt, 28, 45), pg(rt, 80, 45, 90), '<path d="M122 10V80" stroke="currentColor"/>', pg([[12, 0], [52, 0], [64, 45], [0, 45]], 168, 45), pg([[0, 0], [60, 0], [60, 60], [0, 60]], 246, 45), pg([[18, 0], [66, 0], [48, 45], [0, 45]], 324, 45), pg([[30, 0], [60, 60], [0, 60]], 402, 45)].concat([0, 1, 2, 3].map((i) => lb(168 + i * 78, 102, T[i]))));
      const W = [10, 8, 12, 8, 10, 12], K = J.K = [[20, 38, 12, 30, 8, 24], [20, 38, 12, 22, 8, 24], [20, 38, 12, 30, 8, 24], [24, 8, 30, 12, 38, 20]], prof = (h, w) => { const p = []; let x = 0; h.forEach((v, i) => { p.push([x, 14 + v], [x + w[i], 14 + v]); x += w[i]; }); return p; };
      const lock = (h) => [[0, 0]].concat(prof(h, W), [[60, 0]]), key = (h, w) => prof(h, w || W).concat([[60, 66], [0, 66]]);
      o['apt-j5'] = s(420, 110, ['โจทย์แม่กุญแจกับลูกกุญแจ', raw(lock(K[0]), 14, 14), '<path d="M94 10V84" stroke="currentColor"/>', raw(key(K[1]), 124, 14), raw(key(K[2]), 224, 14), raw(key(K[3], W.slice().reverse()), 324, 14), lb(154, 102, 'ก'), lb(254, 102, 'ข'), lb(354, 102, 'ค')]);
      o['apt-jans'] = s(440, 110, ['เฉลยภาพต่อ', raw(J.o1[1], 14, 15), raw(J.o1[3], 14, 15, 'af-face s3'), raw(J.s2, 124, 15, 'af-full'), raw(J.o2[0], 124, 15), raw(J.o2[2], 124, 15, 'af-face s3'), raw(rt, 234, 15), raw([[20, 0], [60, 0], [60, 60], [40, 60]], 234, 15, 'af-face s3'), raw(lock(K[0]), 350, 12), raw(key(K[0]), 350, 12, 'af-face s3'), lb(44, 102, 'ข้อ 1'), lb(154, 102, 'ข้อ 2'), lb(264, 102, 'ข้อ 4'), lb(380, 102, 'ข้อ 5')]);
      // mirror and folding
      const G = ['0,0,0,1', '0,1,0,2', '0,0,1,0', '0,1,1,1', '1,1,2,2'].sort(), fv = (l) => mapSeg(l, (x, y) => [x, 2 - y]), row = (first, bar, l) => first + bar + '<path d="M112 14V84" stroke="currentColor" stroke-dasharray="2 5"/>' + l.map((x, i) => put(x, 122 + i * 78, 10, 72, 72) + lb(158 + i * 78, 102, T[i])).join('');
      const side = '<path d="M92 12V84" stroke="currentColor" stroke-width="5"/>', under = '<path d="M8 90H84" stroke="currentColor" stroke-width="5"/>';
      o['apt-m1'] = s(440, 110, ['โจทย์กระจกด้านข้าง', row(put(glyph(G), 8, 10, 76, 76), side, [G, fv(G), segFlip(G, 2), segFlip(fv(G), 2)].map((l) => glyph(l)))]);
      o['apt-m2'] = s(440, 110, ['โจทย์กระจกด้านล่าง', row(put(glyph(F), 8, 6, 76, 76), under, [segFlip(F, 2), segFlip(fv(F), 2), F, fv(F)].map((l) => glyph(l)))]);
      const wd = (t, sx, sy, x) => '<text transform="translate(' + x + ' 45) scale(' + sx + ' ' + sy + ')" y="9" text-anchor="middle" style="font-size:26px;font-weight:700">' + t + '</text>';
      o['apt-m3'] = s(440, 110, ['โจทย์กระจกกับตัวหนังสือ', wd('P7L', 1, 1, 44), side, '<path d="M112 14V84" stroke="currentColor" stroke-dasharray="2 5"/>', wd('L7P', 1, 1, 158), wd('P7L', 1, -1, 236), wd('P7L', -1, 1, 314), wd('P7L', -1, -1, 392)].concat([0, 1, 2, 3].map((i) => lb(158 + i * 78, 102, T[i]))));
      const hand = (a, l, w) => '<path d="M0 0V' + -l + '" transform="rotate(' + a + ')" stroke="currentColor" stroke-linecap="round" stroke-width="' + w + '"/>', clock = (h, m, x, t) => '<g transform="translate(' + x + ' 52)"><circle class="af-paper" r="44"/>' + [...Array(12)].map((_, i) => '<path d="M0 -42V-36" transform="rotate(' + i * 30 + ')" stroke="currentColor" stroke-width="2"/>').join('') + hand((h % 12) * 30 + m / 2, 22, 5) + hand(m * 6, 34, 3) + '</g>' + lb(x, 114, t);
      o['apt-m4'] = s(300, 122, ['นาฬิกาที่เห็นในกระจก', clock(8, 20, 150, 'ที่เห็นในกระจก')]);
      const FL2 = [[0, 0], [2, 1], [3, 0]], FR = [[1, 3], [2, 2]], flip = FR.map((c) => [c[0], 3 - c[1]]), sh = (l, w, x, f) => put(sheet(l, w, f), x, 8, w * 20 + 8, 88);
      FIGD.fold = [FL2, FR];
      o['apt-m5'] = s(420, 122, ['โจทย์พับกระดาษใส', sh(FL2.concat(FR), 4, 6, true), '<path d="M112 14V90" stroke="currentColor" stroke-dasharray="2 5"/>', sh(FL2.concat(FR.map((c) => [c[0], c[1] - 2])), 2, 134), sh(FL2.concat(flip), 2, 210), sh(FL2, 2, 286), sh(FL2.map((c) => [c[0], 1 - c[1]]).concat(flip), 2, 362)].concat([0, 1, 2, 3].map((i) => lb(158 + i * 76, 114, T[i]))));
      const pap = (x, w, h, dots, crease) => '<rect class="af-box" x="' + x + '" y="12" width="72" height="72" stroke-dasharray="3 4"/><rect class="af-paper" x="' + x + '" y="12" width="' + 72 * w + '" height="' + 72 * h + '"/>' + (crease || '') + dots.map((d) => '<circle class="af-dot" cx="' + (x + 72 * d[0]) + '" cy="' + (12 + 72 * d[1]) + '" r="5"/>').join('');
      o['apt-m6'] = s(330, 110, ['พับสองครั้งแล้วเจาะ', pap(6, 1, 1, [], '<path class="af-fold" d="M42 12V84"/>'), pap(120, 0.5, 1, [], '<path class="af-fold" d="M120 48H156"/>'), pap(234, 0.5, 0.5, [[0.13, 0.36]]), lb(42, 104, '1 พับขวาทับซ้าย'), lb(156, 104, '2 พับล่างขึ้นบน'), lb(270, 104, '3 เจาะ')]);
      o['apt-m7'] = s(330, 110, ['ตัวเลือกหลังคลี่', pap(6, 1, 1, [[0.13, 0.36], [0.87, 0.36]]), pap(120, 1, 1, [[0.36, 0.13], [0.64, 0.13], [0.36, 0.87], [0.64, 0.87]]), pap(234, 1, 1, [[0.13, 0.36], [0.87, 0.36], [0.13, 0.64], [0.87, 0.64]]), lb(42, 104, 'ก'), lb(156, 104, 'ข'), lb(270, 104, 'ค')]);
      // boxes
      const AF = ['A', 'B', 'C', 'D', 'E', 'F'], one = (g, w, h) => s(400, h, ['โจทย์กล่อง', put(g, 200 - w / 2, 4, w, h - 8)]);
      o['apt-c1'] = one(netSvg(NETS[1], AF), 220, 150); o['apt-c2'] = one(netSvg(NETS[0], AF), 220, 150); o['apt-c3'] = one(netSvg(NETS[5], AF), 220, 150);
      o['apt-c5'] = s(300, 140, ['ลูกเต๋าสองมุม', put(dieSvg(1, 2, 3), 10, 4, 120, 116), put(dieSvg(1, 3, 5), 170, 4, 120, 116), lb(70, 136, 'ภาพที่ 1'), lb(230, 136, 'ภาพที่ 2')]);
      o['apt-c7'] = one(towers([[3, 2, 2], [2, 2, 1], [1, 1, 1]]), 240, 190);
      return o;
    }
  })();

  const GEN = { series: genSeries, math: genMath, rotation: genRotation, jigsaw: genJigsaw, attitude: genAttitude, memory: genMemory, scan: genScan, figure: genFigure, fold: genFold, cube: genCube, hidden: genHidden, gates: genGates, mech: genMech, nav: genNav };
  const BATCH = { grid: batchGrid, stm: batchStm };              // tests whose questions share one memory table

  /* ---------- Runner ---------- */
  let cur = null, raf = 0, ticker = 0, keyHandler = null;
  function stop() {
    cancelAnimationFrame(raf); clearInterval(ticker); raf = 0; ticker = 0;
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); document.removeEventListener('keyup', keyHandler); }
    keyHandler = null; cur = null;
  }
  const keys = (fn) => { keyHandler = fn; document.addEventListener('keydown', fn); document.addEventListener('keyup', fn); };
  const popup = () => { const m = document.getElementById('modal'); return m && !m.classList.contains('hidden'); };
  const typing = (e) => popup() || (e.target.closest && e.target.closest('input, select, textarea, [contenteditable]'));
  window.addEventListener('hashchange', () => { if (cur && location.hash.indexOf('#subject/aptitude/test/') !== 0) stop(); });
  const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const name = (id) => L(TESTS[id].th, TESTS[id].en);
  const num = (th, en, a) => '<div><b>' + a + '</b><span>' + L(th, en) + '</span></div>';
  function frame(inner, o) {
    view.innerHTML = '<div class="qz-top"><a class="st-x" href="' + host.back + '" id="apt-x" aria-label="' + L('ออก', 'Exit') + '">' + X + '</a><div class="qz-prog"><b id="apt-prog" style="width:' + (o.prog || 0) + '%"></b></div>' +
      (o.count ? '<span class="qz-n">' + o.count + '</span>' : '') + (o.timer != null ? '<span class="qz-time" id="apt-time">' + fmt(o.timer) + '</span>' : '') + '</div>' + inner;
    $('#apt-x').onclick = (e) => {
      if (cur && cur.running && !window.confirm(L('ออกจากแบบทดสอบ? คะแนนรอบนี้จะไม่ถูกบันทึก', 'Leave the test? This attempt will not be saved'))) { e.preventDefault(); return; }
      stop();
    };
  }
  const setTime = (left, low) => { const t = $('#apt-time'); if (t) { t.textContent = fmt(left); t.classList.toggle('low', left <= low); } };

  function intro(id) {
    stop();
    const t = TESTS[id], best = host.best(id), mc = t.kind === 'mc', rules = t.rules.map((r) => L(r[0], r[1]));
    if (mc) rules.push(L('ข้อสอบสุ่มใหม่ทุกครั้ง กดปุ่ม 1–4 แทนการคลิกได้', 'New questions every time. Keys 1–4 also work'));
    view.innerHTML = '<a class="st-back" href="' + host.back + '"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg><span>' + L('แบบทดสอบทั้งหมด', 'All tests') + '</span></a>' +
      '<section class="card apt-intro"><small class="st-kick">' + L('ความถนัด', 'Aptitude') + ' · ' + L(t.cat[0], t.cat[1]) + '</small><h2>' + name(id) + '</h2><p class="c-sub">' + L(t.sub[0], t.sub[1]) + '</p>' +
      '<div class="apt-stats">' + (mc ? num('ข้อ', 'questions', t.n) + num('นาที', 'minutes', t.secs / 60) : num('วินาที', 'seconds', t.secs)) + num('ดีที่สุด', 'best', best != null ? best + '%' : '–') + '</div>' +
      '<ul class="apt-rules">' + rules.map((r) => '<li>' + r + '</li>').join('') + '</ul>' +
      '<div class="apt-act"><button class="btn-p" id="apt-start">' + (mc ? L('เริ่มสอบจับเวลา', 'Start timed test') : L('เริ่มทดสอบ', 'Start')) + '</button>' +
      (mc ? '<button class="btn-g" id="apt-prac">' + L('ฝึกแบบเฉลยทันที', 'Practise with answers') + '</button>' : t.kind === 'joy' ? '<button class="btn-g" id="apt-free">' + L('ฝึกไม่จับเวลา', 'Practise, no time limit') + '</button><button class="btn-g" id="apt-inv"></button>' : '') +
      '<a class="btn-g" href="' + host.lesson(id) + '">' + L('อ่านเทคนิคก่อน', 'Read the tips first') + '</a></div></section>';
    if (t.kind === 'joy') {
      const v = $('#apt-inv'), lb = () => { v.textContent = window.MSJoy.invGet() ? L('ทิศคัน: ดึง = จุดขึ้น', 'Stick: pull = dot up') : L('ทิศคัน: ดึง = จุดลง', 'Stick: pull = dot down'); };
      lb(); v.onclick = () => { window.MSJoy.invSet(!window.MSJoy.invGet()); lb(); };
      $('#apt-free').onclick = () => { view.querySelectorAll('.apt-joy').forEach((n) => n.remove()); view.insertAdjacentHTML('beforeend', '<section class="card apt-joy"><div></div></section>'); const c = view.querySelector('.apt-joy'); window.MSJoy.build(c.firstChild, L, 'track'); c.scrollIntoView({ block: 'start' }); };
    }
    $('#apt-start').onclick = () => mc ? runMC(id, false) : t.kind === 'joy' ? runJoy(id) : runMulti(id);
    if (mc) $('#apt-prac').onclick = () => runMC(id, true);
  }

  /* ---------- Multiple-choice tests; prac = no clock, the answer is shown after each question ---------- */
  function runMC(id, prac) {
    stop();
    const t = TESTS[id], qs = BATCH[id] ? BATCH[id]() : Array.from({ length: t.n }, (_, i) => GEN[id](i)), start = Date.now(), end = start + t.secs * 1000;
    let i = 0, picked, memoEnd = 0, locked = false;
    const ans = [];
    const left = () => (end - Date.now()) / 1000;
    const show = () => {
      const q = qs[i], o = { prog: i / qs.length * 100, count: (i + 1) + '/' + qs.length, timer: prac ? null : left() };
      if (q.memo && !q.seen) {
        if (!memoEnd) memoEnd = Date.now() + q.memoSecs * 1000;
        frame('<section class="card qz apt-q"><small class="st-kick">' + L('จำข้อมูลนี้', 'Remember this') + '</small>' + q.memo() + '<div class="qz-prog apt-mb"><b id="apt-memo"></b></div>' + (q.memoSecs > 20 ? '<button class="btn-g apt-skip" id="apt-ready">' + L('จำได้แล้ว ทำต่อ', 'I am ready') + '</button>' : '') + '</section>', o);
        if ($('#apt-ready')) $('#apt-ready').onclick = () => { q.seen = true; show(); };
        return;
      }
      const done = picked !== undefined, opts = q.opts();
      frame('<section class="card qz apt-q"><small class="st-kick">' + name(id) + (prac ? ' · ' + L('ฝึก', 'Practice') : '') + '</small>' + q.q() +
        '<div class="qz-opts' + (q.grid ? ' apt-grid' : '') + '">' + opts.map((v, k) => '<button class="qz-opt' + (done ? (k === q.a ? ' good' : k === picked ? ' bad' : ' dim') : '') + '" data-k="' + k + '"' + (done ? ' disabled' : '') + (q.grid ? ' aria-label="' + L('ตัวเลือก ', 'Option ') + (k + 1) + '"' : '') + '><i>' + (k + 1) + '</i><span>' + v + '</span></button>').join('') + '</div>' +
        (done ? '<div class="qz-fb ' + (picked === q.a ? 'ok' : 'no') + '"><b>' + (picked === q.a ? L('ถูกต้อง', 'Correct') : L('ยังไม่ถูก', 'Not quite')) + '</b><p>' + q.ex() + '</p><button class="btn-p" id="apt-next">' + (i + 1 < qs.length ? L('ข้อต่อไป', 'Next') : L('ดูผล', 'See results')) + ' <kbd class="qz-key">Space</kbd></button></div>'
          : prac ? '' : '<button class="btn-g apt-skip" id="apt-skip">' + L('ข้ามข้อนี้', 'Skip') + '</button>') + '</section>', o);
      view.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => answer(+b.dataset.k, b); });
      if ($('#apt-skip')) $('#apt-skip').onclick = () => answer(null);
      if ($('#apt-next')) $('#apt-next').onclick = next;
    };
    const next = () => { picked = undefined; memoEnd = 0; locked = false; i++; if (i >= qs.length) finish(); else show(); };
    const answer = (k, btn) => {
      if (locked || !cur) return;
      locked = true; ans[i] = k;
      if (prac) { picked = k; show(); return; }
      if (btn) btn.classList.add('on');
      const run = cur; setTimeout(() => { if (cur === run) next(); }, btn ? 160 : 0);
    };
    const finish = () => {
      const ok = qs.filter((q, k) => ans[k] === q.a).length, sec = Math.round((Date.now() - start) / 1000), n = qs.length;
      stop();
      result(id, Math.round(ok / n * 100), { q: n, ok, sec }, num('ตอบถูก', 'correct', ok + '/' + n) + num('เวลา', 'time', fmt(sec)) + num('ต่อข้อ', 'per question', (sec / n).toFixed(1) + L(' วิ', ' s')), qs.map((q, k) => ({ q, mine: ans[k] })), prac);
    };
    cur = { id, running: true, redraw: show };
    keys((e) => {
      if (e.type !== 'keydown' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
      const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);        // e.code: also works with a Thai keyboard
      if (m) { const b = view.querySelector('[data-k="' + (m[1] - 1) + '"]:not(:disabled)'); if (b) answer(m[1] - 1, b); }
      else if (e.code === 'Space' && $('#apt-next')) { e.preventDefault(); next(); }
    });
    show();
    ticker = setInterval(() => {
      if (!cur) return;
      if (!view.isConnected) { stop(); return; }
      const q = qs[i];
      if (memoEnd && !q.seen) { const m = memoEnd - Date.now(), b = $('#apt-memo'); if (m <= 0) { q.seen = true; show(); } else if (b) b.style.width = m / q.memoSecs / 10 + '%'; }
      if (!prac) { setTime(left(), 30); if (left() <= 0) finish(); }
    }, 100);
  }

  /* ---------- Result ---------- */
  function result(id, pct, more, stats, review, prac) {
    const was = host.best(id); host.finish(id, pct, more, prac);
    const wrong = (review || []).filter((r) => r.mine !== r.q.a);
    const txt = (q, k) => k == null ? L('ข้าม', 'skipped') : q.grid ? '<span class="apt-mini">' + q.opts()[k] + '</span>' : q.opts()[k];
    const draw = () => {
      view.innerHTML = '<a class="st-back" href="' + host.back + '"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg><span>' + L('แบบทดสอบทั้งหมด', 'All tests') + '</span></a>' +
        '<section class="card qz-res"><small class="st-kick">' + name(id) + (prac ? ' · ' + L('ฝึก', 'Practice') : '') + '</small><div class="qz-big">' + pct + '%</div>' +
        '<p class="qz-pass ' + (pct >= 60 ? 'ok' : 'no') + '">' + (pct >= 60 ? L('ผ่านเกณฑ์ 60%', 'Passed the 60% mark') : L('ยังไม่ถึงเกณฑ์ 60% ลองอีกครั้ง', 'Below the 60% mark. Try again')) + (!prac && (was == null || pct > was) ? ' · ' + L('สถิติใหม่!', 'New best!') : '') + '</p>' +
        '<div class="apt-stats">' + (typeof stats === 'function' ? stats() : stats) + '</div><p class="c-sub">' + L('บันทึกลง "บันทึกการอ่าน" แล้ว', 'Saved to your study log') + '</p>' +
        '<div class="m-act"><a class="btn-g" href="' + host.lesson(id) + '">' + L('อ่านเทคนิค', 'Read the tips') + '</a><button class="btn-p" id="apt-again">' + L('ทำอีกครั้ง', 'Try again') + '</button></div></section>' +
        (wrong.length ? '<section class="card"><h3 class="st-h3">' + L('ทบทวนข้อที่ผิด (' + wrong.length + ')', 'Review your mistakes (' + wrong.length + ')') + '</h3><div class="apt-rev">' + wrong.map((r) => '<div>' + r.q.q() +
          '<p class="apt-yours"><span class="no">' + L('คุณตอบ', 'You') + ' ' + txt(r.q, r.mine) + '</span><span class="ok">' + L('ที่ถูก', 'Answer') + ' ' + txt(r.q, r.q.a) + '</span></p><p class="st-ex">' + r.q.ex() + '</p></div>').join('') + '</div></section>' : '');
      $('#apt-again').onclick = () => intro(id);
    };
    cur = { id, running: false, redraw: draw };
    draw(); window.scrollTo(0, 0);
  }

  /* ---------- 7. Joystick tracking ---------- */
  function runJoy(id) {
    stop();
    const T = TESTS[id].secs, inv = window.MSJoy.invGet();
    frame('<section class="card apt-game"><canvas id="jc" class="apt-canvas"></canvas><p class="apt-hud">' + L('อยู่ในวง', 'In the ring') + ' <b id="j-in">0%</b></p><div id="j-pad"></div></section>', { timer: T });
    const cv = $('#jc'), ctx = cv.getContext('2d');
    const st = window.MSJoy.stick($('#j-pad'), L);
    keys((e) => {
      if (typing(e) || e.ctrlKey || e.metaKey) return; if (st.key(e)) e.preventDefault();
    });
    const ph = [0, 1, 2, 3].map(() => Math.random() * 6.28), p = { x: 0.5, y: 0.5, vx: 0, vy: 0 };
    let inside = 0, last = 0, el = 0;
    cur = { id, running: true, redraw() {} };
    const loop = (now) => {
      if (!cur) return;
      if (!cv.isConnected) { stop(); return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; el += dt;
      const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight, cs = getComputedStyle(cv);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tx = 0.5 + 0.30 * Math.sin(el * 0.53 + ph[0]) + 0.10 * Math.sin(el * 1.37 + ph[1]), ty = 0.5 + 0.26 * Math.sin(el * 0.41 + ph[2]) + 0.10 * Math.sin(el * 1.13 + ph[3]);
      const c = st.read(dt), ax = c.x + 0.25 * Math.sin(el * 0.37 + ph[1]), ay = (inv ? -c.y : c.y) + 0.25 * Math.cos(el * 0.29 + ph[2]);
      p.vx = (p.vx + ax * 1.5 * dt) * Math.exp(-1.6 * dt); p.vy = (p.vy + ay * 1.5 * dt) * Math.exp(-1.6 * dt);
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 0.02 || p.x > 0.98) { p.x = Math.min(0.98, Math.max(0.02, p.x)); p.vx *= -0.4; }
      if (p.y < 0.03 || p.y > 0.97) { p.y = Math.min(0.97, Math.max(0.03, p.y)); p.vy *= -0.4; }
      const R = Math.max(30, Math.min(W, H) * 0.11), hit = Math.hypot((p.x - tx) * W, (p.y - ty) * H) < R;
      if (hit) inside += dt;
      const c5 = cs.getPropertyValue('--c5').trim(), c4 = cs.getPropertyValue('--c4').trim();
      ctx.clearRect(0, 0, W, H); ctx.strokeStyle = cs.getPropertyValue('--line').trim(); ctx.lineWidth = 1; ctx.beginPath();
      for (let g = 32; g < W; g += 32) { ctx.moveTo(g, 0); ctx.lineTo(g, H); }
      for (let g = 32; g < H; g += 32) { ctx.moveTo(0, g); ctx.lineTo(W, g); }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(tx * W, ty * H, R, 0, 6.283); ctx.globalAlpha = 0.18; ctx.fillStyle = hit ? c5 : c4; ctx.fill(); ctx.globalAlpha = 1;
      ctx.lineWidth = hit ? 4 : 2.5; ctx.strokeStyle = hit ? c5 : c4; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x * W, p.y * H, 8, 0, 6.283); ctx.fillStyle = cs.getPropertyValue('--ink').trim(); ctx.fill();
      setTime(T - el, 10); $('#j-in').textContent = Math.round(inside / Math.max(el, 0.001) * 100) + '%'; $('#apt-prog').style.width = Math.min(100, el / T * 100) + '%';
      if (el >= T) { stop(); return result(id, Math.round(inside / T * 100), { sec: T }, () => num('วินาทีในวง', 'seconds in the ring', inside.toFixed(1)) + num('วินาทีทั้งหมด', 'seconds in all', T)); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  /* ---------- 8. Multitasking ---------- */
  function runMulti(id) {
    stop();
    const T = TESTS[id].secs;
    frame('<div class="apt-multi"><section class="card"><h3>' + L('เลขคณิต', 'Sums') + '</h3><div class="am-eq" id="am-eq"></div><div class="qz-prog"><b id="am-t"></b></div><div class="am-row"><button class="btn-g" id="am-yes">' + L('ถูก', 'Right') + ' <kbd class="qz-key">F</kbd></button><button class="btn-g" id="am-no">' + L('ผิด', 'Wrong') + ' <kbd class="qz-key">J</kbd></button></div></section>' +
      '<section class="card"><h3>' + L('ไฟเตือน', 'Warning lights') + '</h3><div class="am-lights">' + [1, 2, 3, 4].map((n) => '<button data-l="' + (n - 1) + '" aria-label="' + L('ไฟ ', 'Light ') + n + '"><span></span><small>' + n + '</small></button>').join('') + '</div></section>' +
      '<section class="card"><h3>' + L('มาตรวัด', 'Gauge') + '</h3><div class="am-gauge"><i id="am-n"></i></div><button class="btn-g" id="am-fix">' + L('ปรับ', 'Reset') + ' <kbd class="qz-key">Space</kbd></button></section></div>', { timer: T });
    const s = { ok: 0, bad: 0, to: 0, hit: 0, miss: 0, fal: 0, green: 0, gf: 0 };
    let el = 0, last = 0, eq = null, lit = -1, until = 0, nextL = 2, g = 50, gv = 0;
    const flash = (n, good) => { n = typeof n === 'string' ? $(n) : n; n.classList.remove('fl-ok', 'fl-bad'); void n.offsetWidth; n.classList.add(good ? 'fl-ok' : 'fl-bad'); };
    const newEq = () => {
      const plus = Math.random() < 0.6, a = plus ? rnd(11, 59) : rnd(30, 79), b = rnd(6, 29), real = plus ? a + b : a - b, right = Math.random() < 0.5;
      eq = { right, until: el + 6 }; $('#am-eq').textContent = a + (plus ? ' + ' : ' − ') + b + ' = ' + (right ? real : real + pick([-10, -2, -1, 1, 2, 10].filter((d) => real + d >= 0)));
    };
    const ansEq = (y) => { if (y === eq.right) s.ok++; else s.bad++; flash('#am-eq', y === eq.right); newEq(); };
    const lights = Array.from(view.querySelectorAll('[data-l]'));
    const off = () => { lights[lit].classList.remove('on'); lit = -1; nextL = el + 1 + Math.random() * 2.5; };
    const press = (n) => { if (n === lit) { s.hit++; off(); } else { s.fal++; flash(lights[n], false); } };
    const fix = () => { if (g < 20 || g > 80) { g = 50; gv = 0; flash('.am-gauge', true); } else { s.gf++; flash('#am-fix', false); } };
    $('#am-yes').onclick = () => ansEq(true); $('#am-no').onclick = () => ansEq(false); $('#am-fix').onclick = fix;
    lights.forEach((b) => { b.onclick = () => press(+b.dataset.l); });
    view.querySelectorAll('.apt-multi button').forEach((b) => b.addEventListener('click', () => b.blur()));   // so Space never presses the last button again
    keys((e) => {
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space') e.preventDefault();
      if (e.type !== 'keydown' || e.repeat) return;
      const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
      if (e.code === 'KeyF') ansEq(true); else if (e.code === 'KeyJ') ansEq(false); else if (e.code === 'Space') fix(); else if (m) press(m[1] - 1);
    });
    cur = { id, running: true, redraw() {} };
    newEq();
    const nd = $('#am-n'), bar = $('#am-t');
    const loop = (now) => {
      if (!cur) return;
      if (!nd.isConnected) { stop(); return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; el += dt;
      if (el > eq.until) { s.to++; flash('#am-eq', false); newEq(); }
      bar.style.width = Math.max(0, (eq.until - el) / 6 * 100) + '%';
      if (lit < 0 && el >= nextL) { lit = rnd(0, 3); until = el + 2.5; lights[lit].classList.add('on'); }
      if (lit >= 0 && el > until) { s.miss++; flash(lights[lit], false); off(); }
      gv += (Math.random() - 0.5) * 60 * dt + (g < 50 ? -4 : 4) * dt; gv = Math.max(-22, Math.min(22, gv)); g = Math.max(0, Math.min(100, g + gv * dt));
      if (g >= 20 && g <= 80) s.green += dt;
      nd.style.left = g + '%'; nd.classList.toggle('red', g < 20 || g > 80);
      setTime(T - el, 10); $('#apt-prog').style.width = Math.min(100, el / T * 100) + '%';
      if (el >= T) {
        const mA = s.ok / Math.max(1, s.ok + s.bad + s.to), lA = s.hit / Math.max(1, s.hit + s.miss + s.fal), gA = Math.max(0, s.green / T - s.gf * 0.05), P = (x) => Math.round(x * 100) + '%';
        stop();
        return result(id, Math.round((mA + lA + gA) / 3 * 100), { sec: T }, () => num('เลขคณิต', 'sums', P(mA)) + num('ไฟเตือน', 'lights', P(lA)) + num('มาตรวัด', 'gauge', P(gA)));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  window.APT = { FIGD,
    TESTS, CATS, stop, gen: (id, i) => GEN[id](i || 0), batch: (id) => BATCH[id](), figs: { planeSvg, adiSvg, rearSvg },
    open(el, id, h) {
      host = h; lang = h.lang; view = el;
      if (cur && cur.id === id && (cur.running || el.querySelector('#apt-again'))) { cur.redraw(); return; }
      intro(id);
    }
  };
})();
