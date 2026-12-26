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
      rules: [['คอมพิวเตอร์: ปุ่มลูกศรหรือ W A S D · มือถือ: ลากจอยด้านล่าง', 'Computer: arrow keys or W A S D · Phone: drag the stick'], ['จุดมีแรงเฉื่อยและมีลมพัด คะแนนคือเวลาที่อยู่ในวง', 'The dot has inertia and there is wind. Your score is the time spent in the ring']] },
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

  const GEN = { series: genSeries, math: genMath, rotation: genRotation, jigsaw: genJigsaw, attitude: genAttitude, memory: genMemory };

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
      (mc ? '<button class="btn-g" id="apt-prac">' + L('ฝึกแบบเฉลยทันที', 'Practise with answers') + '</button>' : '') +
      '<a class="btn-g" href="' + host.lesson(id) + '">' + L('อ่านเทคนิคก่อน', 'Read the tips first') + '</a></div></section>';
    $('#apt-start').onclick = () => mc ? runMC(id, false) : t.kind === 'joy' ? runJoy(id) : runMulti(id);
    if (mc) $('#apt-prac').onclick = () => runMC(id, true);
  }

  /* ---------- Multiple-choice tests; prac = no clock, the answer is shown after each question ---------- */
  function runMC(id, prac) {
    stop();
    const t = TESTS[id], qs = Array.from({ length: t.n }, (_, i) => GEN[id](i)), start = Date.now(), end = start + t.secs * 1000;
    let i = 0, picked, memoEnd = 0, locked = false;
    const ans = [];
    const left = () => (end - Date.now()) / 1000;
    const show = () => {
      const q = qs[i], o = { prog: i / qs.length * 100, count: (i + 1) + '/' + qs.length, timer: prac ? null : left() };
      if (q.memo && !q.seen) {
        if (!memoEnd) memoEnd = Date.now() + q.memoSecs * 1000;
        frame('<section class="card qz apt-q"><small class="st-kick">' + L('จำคำสั่งนี้', 'Remember this message') + '</small>' + q.memo() + '<div class="qz-prog apt-mb"><b id="apt-memo"></b></div></section>', o);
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
        (wrong.length ? '<section class="card"><h3 class="st-h3">' + L('ทบทวนข้อที่ผิด (' + wrong.length + ')', 'Review your mistakes (' + wrong.length + ')') + '</h3><div class="apt-rev">' + wrong.map((r) => '<div>' + (r.q.memo ? '' : '') + r.q.q() +
          '<p class="apt-yours"><span class="no">' + L('คุณตอบ', 'You') + ' ' + txt(r.q, r.mine) + '</span><span class="ok">' + L('ที่ถูก', 'Answer') + ' ' + txt(r.q, r.q.a) + '</span></p><p class="st-ex">' + r.q.ex() + '</p></div>').join('') + '</div></section>' : '');
      $('#apt-again').onclick = () => intro(id);
    };
    cur = { id, running: false, redraw: draw };
    draw(); window.scrollTo(0, 0);
  }

  /* ---------- 7. Joystick tracking ---------- */
  function padControl(pad, knob, vec) {
    let on = false;
    const set = (e) => {
      const r = pad.getBoundingClientRect(), R = r.width / 2;
      let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      vec.x = dx / R; vec.y = dy / R; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    };
    const up = () => { on = false; vec.x = vec.y = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerdown', (e) => { on = true; try { pad.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } set(e); });
    pad.addEventListener('pointermove', (e) => { if (on) set(e); });
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  }
  function runJoy(id) {
    stop();
    const T = TESTS[id].secs, down = {}, pad = { x: 0, y: 0 };
    frame('<section class="card apt-game"><canvas id="jc" class="apt-canvas"></canvas><p class="apt-hud">' + L('อยู่ในวง', 'In the ring') + ' <b id="j-in">0%</b></p><div class="apt-pad" id="j-pad"><div class="apt-knob" id="j-knob"></div></div></section>', { timer: T });
    const cv = $('#jc'), ctx = cv.getContext('2d');
    padControl($('#j-pad'), $('#j-knob'), pad);
    keys((e) => {
      const k = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }[e.code];
      if (!k || typing(e) || e.ctrlKey || e.metaKey) return; e.preventDefault(); down[k] = e.type === 'keydown';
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
      const ax = (down.r ? 1 : 0) - (down.l ? 1 : 0) + pad.x + 0.25 * Math.sin(el * 0.37 + ph[1]), ay = (down.d ? 1 : 0) - (down.u ? 1 : 0) + pad.y + 0.25 * Math.cos(el * 0.29 + ph[2]);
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

  window.APT = {
    TESTS, stop, gen: (id, i) => GEN[id](i || 0), figs: { planeSvg, adiSvg, rearSvg },
    open(el, id, h) {
      host = h; lang = h.lang; view = el;
      if (cur && cur.id === id && (cur.running || el.querySelector('#apt-again'))) { cur.redraw(); return; }
      intro(id);
    }
  };
})();
