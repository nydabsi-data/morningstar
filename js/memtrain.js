/* MORNING STAR - short-term memory: one-day training plan with 9 stations (lesson 'stm:') + table helpers for the timed test in js/aptitude.js.
   API: window.MSMem.mount(root, L) · MSMem.table(n, cells) -> {cell -> item} · MSMem.html(item) · MSMem.nm(item, L)
   Progress stays on this device: localStorage 'ohh_stm1'. */
(function () {
  'use strict';
  const KEY = 'ohh_stm1', rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* ---------- symbols: drawn here so they look the same on every device ---------- */
  const SY = {
    '@ball': ['บอล', 'ball', '<circle cx="16" cy="16" r="11"/>'], '@hill': ['ภูเขา', 'hill', '<path d="M16 5L29 27H3Z"/>'], '@box': ['กล่อง', 'box', '<path d="M6 6H26V26H6Z"/>'],
    '@star': ['ดาว', 'star', '<path d="M16 3L20 12L30 13L22.500 19.500L25 29L16 24L7 29L9.500 19.500L2 13L12 12Z"/>'], '@heart': ['หัวใจ', 'heart', '<path d="M16 28C4 19 3 13 4 9C6 4 13 4 16 10C19 4 26 4 28 9C29 13 28 19 16 28Z"/>'],
    '@plus': ['กากบาท', 'cross', '<path d="M12 4H20V12H28V20H20V28H12V20H4V12H12Z"/>'], '@moon': ['พระจันทร์', 'moon', '<path d="M21 4A13 13 0 1 0 28 21A11 11 0 0 1 21 4Z"/>'], '@bolt': ['สายฟ้า', 'bolt', '<path d="M19 2L6 18H14L11 30L26 13H17Z"/>'],
    '@plane': ['เครื่องบิน', 'plane', '<path d="M16 2C18 2 18.500 6 18.500 10L30 18V21L18.500 17.500V24L22 27V29L16 27.500L10 29V27L13.500 24V17.500L2 21V18L13.500 10C13.500 6 14 2 16 2Z"/>'], '@rain': ['ร่ม', 'umbrella', '<path d="M16 4A13 13 0 0 1 29 17H3A13 13 0 0 1 16 4Z"/><path d="M16 17V26A3 3 0 0 1 10 26" fill="none" stroke="currentColor" stroke-width="3"/>'],
    '@note': ['โน้ตเพลง', 'note', '<path d="M12 4L27 2V22A4.500 4 0 1 1 23 18V8L16 9V25A4.500 4 0 1 1 12 21Z"/>'], '@home': ['บ้าน', 'house', '<path d="M16 3L30 16H26V28H19V20H13V28H6V16H2Z"/>'] };
  const SYM = Object.keys(SY), DIG = '0123456789'.split(''), LET = 'BCDFHKLMPRTX'.split('');
  const html = (x) => SY[x] ? '<svg class="mm-sy" viewBox="0 0 32 32" role="img" aria-label="' + SY[x][0] + '">' + SY[x][2] + '</svg>' : x;
  const nm = (x, L) => SY[x] ? L(SY[x][0], SY[x][1]) : x;
  const mixed = (n) => { const a = [shuffle(DIG.slice()), shuffle(LET.slice()), shuffle(SYM.slice())], o = []; for (let i = 0; i < n; i++) o.push(a[i % 3].pop()); return shuffle(o); };
  const table = (n, cells) => { const at = shuffle(Array.from({ length: cells }, (_, k) => k)).slice(0, n), it = mixed(n), t = {}; at.forEach((k, i) => { t[k] = it[i]; }); return t; };
  const sum = () => { const a = rnd(6, 29), b = rnd(4, 19), c = rnd(2, 9), m = Math.random() < 0.5, r = m ? a + b - c : a - 5 + b + c, o = [r]; while (o.length < 4) { const w = r + [-10, -3, -2, -1, 1, 2, 3, 10][rnd(0, 7)]; if (w >= 0 && !o.includes(w)) o.push(w); } return { t: m ? a + ' + ' + b + ' − ' + c : (a - 5) + ' + ' + b + ' + ' + c, r, o: shuffle(o) }; };

  /* ---------- pictures for the lesson ---------- */
  const F = window.MS_FIGS = window.MS_FIGS || {}, sv = (w, h, t, g) => '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + t + '">' + g + '</svg>', B = 'style="font-weight:700"';
  const cel = (x, y, s, v, fill) => '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="6" fill="' + (fill || 'none') + '" stroke="currentColor" stroke-opacity=".5" stroke-width="1.5"/>' + (SY[v] ? '<g transform="translate(' + (x + s * 0.22) + ' ' + (y + s * 0.22) + ') scale(' + s * 0.56 / 32 + ')" fill="currentColor">' + SY[v][2] + '</g>' : v ? '<text x="' + (x + s / 2) + '" y="' + (y + s / 2 + 7) + '" text-anchor="middle" style="font-weight:700;font-size:19px' + (fill ? ';fill:#17181C' : '') + '">' + v + '</text>' : ''), tt = (x, y, t, c) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="' + (c || 'sm') + '">' + t + '</text>', arrow = (x, y) => '<path d="M' + x + ' ' + y + 'h22m-7 -6l7 6l-7 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
  const G4 = ['7', '@star', 'K', '@home', 'M', '3', '@plane', '9', '@moon', 'R', '5', '@bolt', '2', '@heart', 'T', '@rain'];
  F['stm-flow'] = sv(430, 178, 'ลำดับของข้อสอบ', G4.map((v, i) => cel(6 + i % 4 * 29, 10 + (i >> 2) * 29, 27, v).replace('font-size:19px', 'font-size:15px').replace(/y="(\d+(\.\d+)?)" text-anchor/, (m, y) => 'y="' + (y - 1.5) + '" text-anchor')).join('') + arrow(129, 68) + '<rect x="160" y="34" width="106" height="68" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>' + tt(213, 75, '17 + 8 − 4 = ?').replace('class="sm"', B) + arrow(273, 68) + G4.map((v, i) => cel(306 + i % 4 * 29, 10 + (i >> 2) * 29, 27, i === 6 ? '?' : '', i === 6 ? '#FFD21F' : '')).join('') + tt(63, 148, '1 ดูและจำ') + tt(213, 148, '2 คำถามกวน') + tt(363, 148, '3 ช่องนี้คืออะไร') + tt(63, 168, 'แล้วตารางหายไป') + tt(213, 168, 'ห้ามลืมตาราง') + tt(363, 168, 'ตอบ: เครื่องบิน'));
  F['stm-chunk'] = sv(420, 150, 'จัดกลุ่มตัวเลข', '583917246'.split('').map((d, i) => cel(33 + i * 40, 4, 34, d)).join('') + tt(210, 58, '9 ชิ้น: เกินที่จำได้') + '<path d="M210 64v14m-6 -7l6 7l6 -7" fill="none" stroke="currentColor" stroke-width="2.500"/>' + ['583', '917', '246'].map((d, i) => '<rect x="' + (45 + i * 115) + '" y="84" width="100" height="40" rx="8" fill="' + ['#FFE08A', '#BFE8CF', '#BFD9F7'][i] + '" stroke="currentColor" stroke-width="1.5"/><text x="' + (95 + i * 115) + '" y="112" text-anchor="middle" style="font-size:23px;font-weight:700;fill:#17181C">' + d + '</text>').join('') + tt(210, 145, '3 กลุ่ม: จำได้สบาย'));
  F['stm-name'] = sv(430, 184, 'ชื่อของสัญลักษณ์', SYM.map((k, i) => cel(16 + i % 6 * 69, 6 + (i > 5 ? 92 : 0), 48, k) + tt(40 + i % 6 * 69, 74 + (i > 5 ? 92 : 0), SY[k][0])).join(''));
  F['stm-row'] = sv(430, 212, 'จำทีละแถว', G4.map((v, i) => cel(10 + i % 4 * 48, 8 + (i >> 2) * 50, 44, v, '')).join('') + [0, 1, 2, 3].map((r) => '<g transform="translate(206 ' + (30 + r * 50) + ')">' + arrow(0, 0) + '</g><text x="238" y="' + (36 + r * 50) + '" style="font-size:16px;font-weight:600">' + ['7 ดาว · K บ้าน', 'M 3 · เครื่องบิน 9', 'พระจันทร์ R · 5 สายฟ้า', '2 หัวใจ · T ร่ม'][r] + '</text>').join(''));

  /* ---------- stations ---------- */
  const seq = (o) => Object.assign({ kind: 'seq' }, o), tab = (o) => Object.assign({ kind: 'tab' }, o);
  const ST = [
    tab({ t: ['วัดก่อนฝึก', 'Before training'], d: ['ตาราง 4 × 4 เต็ม ดู 90 วินาที ทำรอบเดียว ไม่ต้องกังวลคะแนน ไว้เทียบตอนเย็น', 'A full 4 × 4 table for 90 seconds, once. Only to compare with tonight.'], how: ['ยังไม่ต้องใช้เทคนิคใด จำแบบที่เคยจำ', 'No technique yet. Do it your usual way.'], lv: [[4, 16, 90, 2]], goal: 0, need: 1, base: 1 }),
    seq({ t: ['ตัวเลขตามลำดับ', 'Digits forward'], d: ['ตัวเลขขึ้นทีละตัว แล้วกดตามลำดับเดิม', 'Digits appear one by one. Enter them in the same order.'], how: ['พูดในใจเป็นกลุ่มละ 3: "ห้าแปดสาม · เก้าหนึ่งเจ็ด" เว้นจังหวะระหว่างกลุ่ม', 'Say them in groups of three with a short pause between groups.'], set: DIG, from: 4, goal: 7 }),
    seq({ t: ['ตัวเลขย้อนกลับ', 'Digits backward'], d: ['ตัวเลขขึ้นทีละตัว แล้วกดจากตัวท้ายมาตัวแรก', 'Enter the digits from last to first.'], how: ['นึกภาพตัวเลขเขียนเรียงบนกระดาน แล้วอ่านจากขวามาซ้ายทีละกลุ่ม', 'Picture the digits on a board and read them right to left, group by group.'], set: DIG, from: 3, goal: 5, back: 1 }),
    seq({ t: ['ตัวอักษรปนตัวเลข', 'Letters and digits'], d: ['เหมือนด่าน 1 แต่มีตัวอักษรปน', 'As station 1, with letters mixed in.'], how: ['จับคู่ละ 2: K7 · M2 · P9 เหมือนอ่านป้ายทะเบียน', 'Pair them up like a number plate: K7 · M2 · P9.'], set: LET.concat(DIG), from: 4, goal: 6 }),
    seq({ t: ['สัญลักษณ์', 'Symbols'], d: ['รูปขึ้นทีละรูป แล้วแตะตามลำดับเดิม', 'Symbols appear one by one. Tap them in the same order.'], how: ['เรียกชื่อทันทีที่เห็น แล้วต่อเป็นเรื่อง: "เครื่องบินชนดาว ตกใส่บ้าน"', 'Name each one at once and link them into a story.'], set: SYM, from: 3, goal: 5 }),
    { kind: 'pos', t: ['ตำแหน่ง', 'Positions'], d: ['ช่องสว่างพร้อมกัน แล้วแตะช่องเดิมให้ครบ', 'Some boxes light up together. Tap the same ones.'], how: ['มองเป็นรูปเดียว เช่น ตัว L หรือบันได ไม่จำทีละช่อง', 'See one shape, such as an L or a stair, not separate boxes.'], from: 4, goal: 7 },
    tab({ t: ['ตาราง 3 × 3', '3 × 3 table'], d: ['เลข ตัวอักษร และรูปปนกันในตาราง แล้วตอบทีละช่องแบบไม่เรียงลำดับ', 'Digits, letters and symbols in a table. Boxes are asked in mixed order.'], how: ['จำทีละแถวเป็นประโยคเดียว จบแถวแล้วทวน 1 รอบก่อนไปแถวต่อไป', 'One sentence per row. Repeat it once before the next row.'], lv: [[3, 5, 20, 0], [3, 7, 25, 0], [3, 9, 30, 0]], goal: 2 }),
    tab({ t: ['ตาราง 4 × 4 + คำถามกวน', '4 × 4 table + distraction'], d: ['จำตารางที่เติมบางช่อง ทำเลขคั่น แล้วจึงตอบ', 'A partly filled table, then sums, then recall.'], how: ['ก่อนตารางหาย ทวนตัวแรกของทั้ง 4 แถว ทำเลขเสร็จแล้วเรียก 4 ตัวนั้นกลับมาก่อน', 'Before it disappears, repeat the first item of all four rows. After the sums, recall those four first.'], lv: [[4, 6, 30, 1], [4, 8, 40, 2], [4, 10, 50, 2]], goal: 2 }),
    tab({ t: ['จำลองสอบ 4 × 4 เต็ม', 'Full 4 × 4 mock'], d: ['ครบ 16 ช่อง มีคำถามกวน 3 ข้อ', 'All 16 boxes with three distraction questions.'], how: ['แบ่งเวลา: แถวละ 15 วินาที เหลือ 30 วินาทีไว้ทวนทั้งตาราง 2 รอบ', '15 seconds per row, then 30 seconds to go through the whole table twice.'], lv: [[4, 12, 75, 3], [4, 16, 90, 3], [4, 16, 60, 3]], goal: 1 })
  ];
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.s && d.s.length === ST.length) return d; } catch (e) { /* none */ } return { s: ST.map(() => ({})) }; };

  function build(el, L) {
    const T = (a) => L(a[0], a[1]);
    let D = load(), k = 0, R = null, timers = [], live = false;
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* private */ } };
    k = Math.max(0, D.s.findIndex((s) => !s.ok)); if (D.s.every((s) => s.ok)) k = ST.length - 1;
    el.classList.add('mm');
    el.innerHTML = '<div class="mm-list" role="group" aria-label="' + L('ด่าน', 'Stations') + '"></div><section class="mm-box"><div class="mm-h"></div><div class="mm-stage"></div><div class="mm-foot"></div></section>';
    const $ = (s) => el.querySelector(s), stage = $('.mm-stage'), foot = $('.mm-foot');
    const clear = () => { timers.forEach(clearTimeout); timers = []; }, later = (f, ms) => { const r = R; timers.push(setTimeout(() => { if (!el.isConnected) { off(); return; } if (R === r) f(); }, ms)); };
    const lvl = () => { const s = D.s[k], q = ST[k]; return s.lv != null ? s.lv : q.kind === 'tab' ? 0 : q.from; };
    const top = (q) => (q.kind === 'tab' ? q.lv.length - 1 : q.kind === 'pos' ? 12 : 12);
    const lname = (q, v) => (q.kind === 'tab' ? L('ระดับ ', 'Level ') + (v + 1) + '/' + q.lv.length + ' · ' + q.lv[v][1] + L(' ช่อง ', ' items, ') + q.lv[v][2] + L(' วินาที', ' s') : v + (q.kind === 'pos' ? L(' ช่อง', ' boxes') : L(' ตัว', ' items')));
    function list() {
      $('.mm-list').innerHTML = ST.map((q, i) => '<button type="button" data-k="' + i + '" class="' + (i === k ? 'on ' : '') + (D.s[i].ok ? 'ok' : '') + '" aria-pressed="' + (i === k) + '"><i>' + (D.s[i].ok ? '✓' : i || '•') + '</i><span>' + T(q.t) + '</span></button>').join('');
      const q = ST[k], s = D.s[k], b0 = D.s[0].best, b8 = D.s[8].full;
      $('.mm-h').innerHTML = '<h4>' + (k ? L('ด่าน ', 'Station ') + k + ' · ' : '') + T(q.t) + '</h4><p>' + T(q.d) + '</p><p class="mm-how"><b>' + L('วิธีจำ', 'How') + '</b> ' + T(q.how) + '</p><div class="mm-n"><span>' + L('ตอนนี้', 'Now') + ' <b>' + lname(q, lvl()) + '</b></span>' + (q.base ? '' : '<span>' + L('ผ่านเมื่อ', 'Pass at') + ' <b>' + lname(q, q.goal) + '</b> ' + (q.kind === 'tab' ? L('ถูก 80% ขึ้นไป 2 รอบ', '80% right, twice') : L('ถูก 2 รอบ', 'right twice')) + '</span>') + (s.ok && !q.base ? '<span class="mm-ok">✓ ' + L('ผ่านแล้ว', 'Passed') + '</span>' : '') +
        (k === 8 && b0 != null ? '<span>' + L('ก่อนฝึก', 'Before') + ' <b>' + b0 + '/16</b>' + (b8 != null ? ' → ' + L('ดีสุดตอนนี้', 'best now') + ' <b>' + b8 + '/16</b>' : '') + '</span>' : '') + (q.base && s.best != null ? '<span>' + L('ได้', 'Score') + ' <b>' + s.best + '/16</b></span>' : '') + '</div>';
    }
    const btn = (a, t, p) => '<button type="button" class="' + (p ? 'btn-p' : 'btn-g') + '" data-a="' + a + '">' + t + '</button>';
    function idle() { clear(); off(); R = null; list(); stage.innerHTML = '<p class="mm-rest">' + L('พร้อมแล้วกดเริ่ม มองที่กลางช่องนี้', 'Press start when ready and look here') + '</p>'; foot.innerHTML = btn('go', L('เริ่ม', 'Start'), 1) + (D.s.some((s) => s.n) ? btn('wipe', L('เริ่มวันใหม่ (ล้างผล)', 'New day (clear results)')) : ''); }
    /* ---- a round ---- */
    const grid = (n, f, tag) => '<div class="mm-g n' + n + '">' + Array.from({ length: n * n }, (_, i) => { const c = f(i) || {}; return '<' + (tag || 'div') + (tag ? ' type="button"' : '') + ' class="mm-c ' + (c.c || '') + '" data-c="' + i + '"' + (tag ? ' aria-label="' + L('แถว ', 'Row ') + (Math.floor(i / n) + 1) + L(' ช่อง ', ' box ') + (i % n + 1) + '"' : '') + '>' + (c.h || '') + '</' + (tag || 'div') + '>'; }).join('') + '</div>';
    const bar = (sec) => '<div class="mm-bar"><i style="animation-duration:' + sec + 's"></i></div>';
    function go() {
      clear(); on(); const q = ST[k], v = lvl(); R = { q, v, k };
      foot.innerHTML = btn('quit', L('หยุดรอบนี้', 'Stop this round')); stage.innerHTML = '<p class="mm-big">3</p>';
      let c = 3; const tick = () => { c--; if (c) { stage.querySelector('.mm-big').textContent = c; later(tick, 600); } else show(); }; later(tick, 600);
      if (q.kind === 'seq') { R.it = []; while (R.it.length < v) { const x = q.set[rnd(0, q.set.length - 1)]; if (R.it.slice(q.set.length > v ? -Math.min(v, q.set.length - 2) : -1).includes(x)) continue; R.it.push(x); } }
      else if (q.kind === 'pos') R.at = shuffle(Array.from({ length: 16 }, (_, i) => i)).slice(0, v);
      else { const [n, m] = q.lv[v]; R.n = n; R.tb = table(m, n * n); }
    }
    function show() {
      const q = R.q;
      if (q.kind === 'seq') { let i = 0; const nx = () => { if (i >= R.it.length) { stage.innerHTML = '<p class="mm-big">·</p>'; later(ask, 500); return; } stage.innerHTML = '<p class="mm-big">' + html(R.it[i]) + '</p><p class="mm-cnt">' + (i + 1) + '/' + R.it.length + '</p>'; i++; const g = q.set === DIG ? 3 : 2; later(() => { stage.innerHTML = '<p class="mm-big"></p>'; later(nx, i % g ? 180 : 520); }, q.set === SYM ? 1100 : 800); }; nx(); }
      else if (q.kind === 'pos') { const s = Math.max(1.5, R.v * 0.45); stage.innerHTML = grid(4, (i) => ({ c: R.at.includes(i) ? 'lit' : '' })) + bar(s); later(ask, s * 1000); }
      else { const s = q.lv[R.v][2]; stage.innerHTML = grid(R.n, (i) => ({ h: R.tb[i] ? html(R.tb[i]) : '', c: R.tb[i] ? '' : 'off' })) + bar(s); foot.innerHTML = btn('ready', L('จำได้แล้ว', 'I have it'), 1) + btn('quit', L('หยุดรอบนี้', 'Stop this round')); later(break_, s * 1000); }
    }
    function break_() { clear(); R.br = R.br == null ? R.q.lv[R.v][3] : R.br; foot.innerHTML = btn('quit', L('หยุดรอบนี้', 'Stop this round')); if (!R.br) { ask(); return; } R.br--; R.sm = sum(); stage.innerHTML = '<p class="mm-cap">' + L('คำถามกวน: ตอบให้เร็ว แต่อย่าทิ้งตารางในหัว', 'Distraction: be quick, but keep the table in mind') + '</p><p class="mm-eq">' + R.sm.t + ' = ?</p><div class="mm-pad p4">' + R.sm.o.map((x) => '<button type="button" data-s="' + x + '">' + x + '</button>').join('') + '</div>'; }
    function ask() {
      const q = R.q; clear(); R.in = R.in || [];
      if (q.kind === 'seq') { R.ph = 'seq'; stage.innerHTML = '<p class="mm-cap">' + (q.back ? L('กดจากตัวท้ายมาตัวแรก', 'From last to first') : L('กดตามลำดับ', 'In the same order')) + '</p><div class="mm-in"></div><div class="mm-pad ' + (q.set.length > 12 ? 'p11' : q.set === SYM ? 'p6' : 'p5') + '">' + q.set.map((x) => '<button type="button" data-v="' + x + '"' + (SY[x] ? ' aria-label="' + nm(x, L) + '"' : '') + '>' + html(x) + '</button>').join('') + '</div>'; foot.innerHTML = btn('del', L('ลบตัวล่าสุด', 'Delete')) + btn('quit', L('หยุดรอบนี้', 'Stop this round')); inp(); }
      else if (q.kind === 'pos') { R.ph = 'pos'; stage.innerHTML = '<p class="mm-cap">' + L('แตะช่องที่สว่างให้ครบ ', 'Tap the boxes that were lit: ') + '<b>0/' + R.at.length + '</b></p>' + grid(4, () => ({}), 'button'); }
      else { R.ph = 'tab'; if (!R.od) { R.od = shuffle(Object.keys(R.tb).map(Number)); const have = Object.values(R.tb), more = shuffle(DIG.concat(LET, SYM).filter((x) => !have.includes(x))).slice(0, R.n === 3 ? 3 : 5), all = have.concat(more), at = (x) => (SY[x] ? 2 : /\d/.test(x) ? 0 : 1); R.pl = all.sort((a, b) => at(a) - at(b) || (a < b ? -1 : 1)); R.my = {}; }
        const c = R.od.find((x) => R.my[x] === undefined); R.c = c;
        stage.innerHTML = '<p class="mm-cap">' + L('ช่องสีเหลืองคืออะไร ', 'What was in the yellow box? ') + '<b>' + (Object.keys(R.my).length + 1) + '/' + R.od.length + '</b></p><div class="mm-tab">' + grid(R.n, (i) => ({ c: i === c ? 'ask' : R.my[i] !== undefined ? 'done' : R.tb[i] ? '' : 'off', h: i === c ? '?' : '' })) + '<div class="mm-pad p6">' + R.pl.map((x) => '<button type="button" data-v="' + x + '"' + (SY[x] ? ' aria-label="' + nm(x, L) + '"' : '') + '>' + html(x) + '</button>').join('') + '</div></div>'; foot.innerHTML = btn('skip', L('จำไม่ได้ ข้ามช่องนี้', 'Skip this box')) + btn('quit', L('หยุดรอบนี้', 'Stop this round')); }
    }
    const inp = () => { $('.mm-in').innerHTML = R.it.map((_, i) => '<span>' + (R.in[i] ? html(R.in[i]) : '') + '</span>').join(''); };
    function give(x) {
      if (!R) return;
      if (R.ph === 'seq') { if (R.in.length >= R.it.length) return; R.in.push(x); inp(); if (R.in.length === R.it.length) later(done, 250); }
      else if (R.ph === 'tab') { if (R.c == null) return; R.my[R.c] = x; R.c = null; if (Object.keys(R.my).length === R.od.length) done(); else ask(); }
    }
    /* ---- marking, level change and one piece of advice ---- */
    function done() {
      const q = R.q, s = D.s[R.k]; let ok, pts, max, view, tip; R.ph = 'end';
      if (q.kind === 'seq') {
        const want = q.back ? R.it.slice().reverse() : R.it, bad = want.map((x, i) => x !== R.in[i]); max = want.length; pts = bad.filter((b) => !b).length; ok = pts === max;
        const g = q.set === DIG ? 3 : 2, grp = []; for (let i = 0; i < R.it.length; i += g) grp.push(R.it.slice(i, i + g).map(html).join('')); const f = bad.indexOf(true), same = want.slice().sort().join() === R.in.slice().sort().join();
        view = '<div class="mm-in res">' + want.map((x, i) => '<span class="' + (bad[i] ? 'no' : 'ok') + '">' + html(R.in[i]) + (bad[i] ? '<small>' + html(x) + '</small>' : '') + '</span>').join('') + '</div><p class="mm-grp">' + L('จัดกลุ่มแบบนี้: ', 'Group it like this: ') + grp.map((x) => '<b>' + x + '</b>').join(' ') + '</p>';
        tip = ok ? L('ถูกครบ', 'All right') : same ? L('จำได้ครบทุกตัว แต่สลับที่: ทวนทั้งกลุ่มพร้อมกัน ไม่ทวนทีละตัว', 'Right items, wrong order: repeat whole groups, not single items.') : f > 0 && f < max - 1 ? L('พลาดกลางชุด: เว้นจังหวะให้ชัดระหว่างกลุ่ม', 'You slipped in the middle: make the pause between groups clearer.') : f === 0 ? L('พลาดตั้งแต่ตัวแรก: ทวนกลุ่มแรกซ้ำหนึ่งครั้งก่อนกลุ่มที่สองมา', 'You lost the start: repeat the first group once before the second.') : L('พลาดตัวท้าย: ตัวสุดท้ายไม่ต้องทวน กดได้เลยทันที', 'You lost the last one: do not rehearse it, enter it at once.');
      } else if (q.kind === 'pos') {
        const hit = R.in.filter((x) => R.at.includes(x)); max = R.at.length; pts = hit.length; ok = pts === max;
        view = grid(4, (i) => ({ c: R.at.includes(i) ? (R.in.includes(i) ? 'good' : 'miss') : R.in.includes(i) ? 'bad' : '' })); tip = ok ? L('ถูกครบ', 'All right') : L('กรอบเหลืองคือช่องที่ลืม: ลองมองช่องที่ติดกันเป็นรูปเดียวก่อน แล้วจำช่องที่แยกออกมาทีหลัง', 'Yellow frames were missed: take the touching boxes as one shape first, then the single ones.');
      } else {
        const c = R.od; max = c.length; const w = c.filter((x) => R.my[x] !== R.tb[x]); pts = max - w.length; ok = pts / max >= 0.8; const row = {}; w.forEach((x) => { const r = Math.floor(x / R.n) + 1; row[r] = (row[r] || 0) + 1; }); const wr = Object.keys(row).sort((a, b) => row[b] - row[a])[0], sw = w.filter((x) => R.my[x] && Object.values(R.tb).includes(R.my[x])).length;
        view = grid(R.n, (i) => (R.tb[i] ? { c: w.includes(i) ? 'bad' : 'good', h: html(R.tb[i]) + (w.includes(i) ? '<small>' + (R.my[i] ? html(R.my[i]) : '–') + '</small>' : '') } : { c: 'off' })) + '<ol class="mm-say">' + Array.from({ length: R.n }, (_, r) => '<li>' + (Array.from({ length: R.n }, (_, j) => R.tb[r * R.n + j]).map((x) => (x ? nm(x, L) : L('ว่าง', 'blank'))).join(' ')) + '</li>').join('') + '</ol>';
        tip = !w.length ? L('ถูกครบทุกช่อง', 'Every box right') : sw > w.length / 2 && w.length > 1 ? L('ส่วนใหญ่จำของได้แต่ผิดช่อง: นับช่อง 1 2 3 4 ไปพร้อมชื่อ และพูดคำว่า "ว่าง" เมื่อเจอช่องว่าง', 'Mostly right items in the wrong boxes: count the boxes as you name them and say "blank" for empty ones.') : L('แถว ' + wr + ' พลาดมากที่สุด: รอบหน้าทวนแถวนี้เป็นแถวสุดท้ายก่อนตารางหาย', 'Row ' + wr + ' was weakest: next time rehearse it last.');
      }
      s.n = (s.n || 0) + 1; const v = R.v; let up = 0;
      if (q.base) { s.best = s.best == null ? pts : Math.max(s.best, pts); s.ok = 1; }
      else {
        if (R.k === 8 && max === 16) s.full = Math.max(s.full || 0, pts); s.lv = v;
        if (ok) { s.bad = 0; s.run = (s.run || 0) + 1; if (s.run >= 2) { if (v >= q.goal && !s.ok) { s.ok = 1; up = 2; } if (v < top(q)) { s.lv = v + 1; if (!up) up = 1; } s.run = 0; } } else { s.run = 0; s.bad = (s.bad || 0) + 1; if (s.bad >= 2) { s.bad = 0; const lo = q.kind === 'tab' ? 0 : 2; if (v > lo) { s.lv = v - 1; up = -1; } } }
      }
      save(); R.end = 1; list();
      stage.innerHTML = '<p class="mm-res ' + (ok ? 'ok' : 'no') + '">' + (q.base ? L('จดไว้แล้ว: ', 'Saved: ') : ok ? L('ผ่านรอบนี้ ', 'Good round ') : L('ยังไม่ผ่านรอบนี้ ', 'Not this time ')) + '<b>' + pts + '/' + max + '</b></p>' + view + '<p class="mm-tip">' + tip + (up === 2 ? '<br><b>' + L('ผ่านด่านนี้แล้ว', 'Station passed') + '</b>' : up === 1 ? '<br>' + L('รอบหน้าเพิ่มระดับ', 'One level up next') : up === -1 ? '<br>' + L('รอบหน้าลดลงหนึ่งระดับ แล้วไต่กลับขึ้นมา', 'One level down next, then climb back') : '') + '</p>';
      const nxt = (q.base || up === 2) && R.k < ST.length - 1; R.nx = nxt;
      foot.innerHTML = nxt ? btn('next', L('ไปด่านต่อไป', 'Next station') + ' <kbd class="qz-key">Space</kbd>', 1) + (q.base ? '' : btn('go', L('ทำด่านนี้อีก', 'Again'))) : btn('go', L('รอบต่อไป', 'Next round') + ' <kbd class="qz-key">Space</kbd>', 1) + btn('quit', L('พัก', 'Rest'));
    }
    /* Space / digits / letters belong to the trainer while a round is open */
    const keyh = (e) => {
      if (!el.isConnected) { off(); return; } const m = document.getElementById('modal'); if ((m && !m.classList.contains('hidden')) || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, select, textarea, [contenteditable]'))) return;
      const h = () => { e.preventDefault(); e.stopPropagation(); };
      if (R && R.end) { const r = foot.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight + 200) return; }
      if (e.code === 'Space') { h(); if (!e.repeat && R && R.end) act(R.nx ? 'next' : 'go'); return; } if (e.repeat || !R || !R.ph || R.end) return;
      if (e.code === 'Backspace') { h(); act('del'); return; } const c = /^(?:Digit|Numpad)(\d)$/.exec(e.code), l = /^Key([A-Z])$/.exec(e.code), x = (c || l || [])[1]; if (!x) return; const ok = R.ph === 'seq' ? R.q.set.includes(x) : R.ph === 'tab' && R.pl.includes(x); if (ok) { h(); give(x); }
    };
    const on = () => { if (!live) { live = true; window.addEventListener('keydown', keyh, true); } }, off = () => { live = false; window.removeEventListener('keydown', keyh, true); };
    function act(a) {
      if (a === 'go') go(); else if (a === 'quit') idle(); else if (a === 'ready') break_(); else if (a === 'next') { k = Math.min(ST.length - 1, k + 1); idle(); } else if (a === 'skip') give('');
      else if (a === 'del') { if (R && R.ph === 'seq' && R.in.length && R.in.length < R.it.length) { R.in.pop(); inp(); } }
      else if (a === 'wipe') { if (window.confirm(L('ล้างผลทุกด่านแล้วเริ่มใหม่?', 'Clear all station results and start again?'))) { D = { s: ST.map(() => ({})) }; save(); k = 0; idle(); } }
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; if (document.activeElement === b) b.blur();
      if (b.dataset.k) { k = +b.dataset.k; idle(); } else if (b.dataset.a) act(b.dataset.a); else if (b.dataset.s && R) { b.classList.add(+b.dataset.s === R.sm.r ? 'good' : 'bad'); el.querySelectorAll('[data-s]').forEach((x) => { x.disabled = true; }); later(break_, 350); } else if (b.dataset.v) give(b.dataset.v);
      else if (b.dataset.c && R && R.ph === 'pos' && R.in.length < R.at.length) { const c = +b.dataset.c, i = R.in.indexOf(c); if (i < 0) R.in.push(c); else R.in.splice(i, 1); b.classList.toggle('lit', i < 0); $('.mm-cap b').textContent = R.in.length + '/' + R.at.length; if (R.in.length === R.at.length) later(done, 300); }
    });
    idle(); el.mm = { round: () => R, data: () => D, go, pick: (i) => { k = i; idle(); } };
  }
  window.MSMem = { mount: (root, L) => root.querySelectorAll('.nt-stm').forEach((el) => { if (!el.dataset.on) { el.dataset.on = '1'; build(el, L); } }), table, html, nm, sum, SYM, DIG, LET };
})();
