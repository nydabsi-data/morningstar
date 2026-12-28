/* MORNING STAR - pop-up quiz "which formula belongs to this shape?"
   Opened by the button that a lesson line 'formquiz: geo' draws (js/study.js). Outside click / Esc asks first; × closes. */
(function () {
  'use strict';
  const svg = (body) => '<svg viewBox="0 0 160 110" aria-hidden="true">' + body + '</svg>';
  const line = (d, dash) => '<path d="' + d + '"' + (dash ? ' class="d"' : '') + '/>';
  const fill = (d) => '<path class="f" d="' + d + '"/>';
  const text = (x, y, t) => '<text x="' + x + '" y="' + y + '">' + t + '</text>';
  const ball = '<circle class="f" cx="80" cy="55" r="45"/>';

  /* [question, correct formula, picture, memory hint] */
  const GEO = [
    ['วงกลม: หาพื้นที่', 'πr²', svg(ball + line('M80 55H125') + text(98, 50, 'r')), 'พื้นที่เป็นหน่วยกำลังสอง จึงมี r²'],
    ['วงกลม: หาเส้นรอบวง', '2πr', svg('<circle cx="80" cy="55" r="45"/>' + line('M80 55H125') + text(98, 50, 'r')), 'เส้นรอบวงเป็นความยาว จึงมี r ตัวเดียว'],
    ['สี่เหลี่ยมผืนผ้า: หาพื้นที่', 'กว้าง × ยาว', svg(fill('M30 25H130V85H30Z') + text(70, 103, 'ยาว') + text(2, 58, 'กว้าง')), 'นับช่องตาราง: แถวละกี่ช่อง มีกี่แถว'],
    ['สามเหลี่ยม: หาพื้นที่', '½ × ฐาน × สูง', svg(fill('M20 90H140L60 15Z') + line('M60 15V90', true) + text(66, 58, 'สูง') + text(80, 105, 'ฐาน')), 'เป็นครึ่งหนึ่งของสี่เหลี่ยมที่ฐานและสูงเท่ากัน'],
    ['คางหมู: หาพื้นที่', '½ × (a + b) × h', svg(fill('M20 90H140L110 25H50Z') + line('M50 25V90', true) + text(78, 18, 'a') + text(78, 105, 'b') + text(56, 62, 'h')), 'ด้านคู่ขนานบวกกัน หารสอง แล้วคูณสูง'],
    ['ทรงกลม: หาปริมาตร', '(4/3)πr³', svg(ball + '<ellipse class="d" cx="80" cy="55" rx="45" ry="14"/>' + line('M80 55H125') + text(98, 50, 'r')), 'ปริมาตรเป็นหน่วยกำลังสาม จึงมี r³'],
    ['ปริซึม / ทรงกระบอก: หาปริมาตร', 'พื้นที่ฐาน × สูง', svg(fill('M45 25V85A35 12 0 0 0 115 85V25Z') + '<ellipse class="f" cx="80" cy="25" rx="35" ry="12"/>' + text(122, 60, 'h')), 'ฐานซ้อนกันขึ้นไปเท่าความสูง'],
    ['พีระมิด / กรวย: หาปริมาตร', '⅓ × พื้นที่ฐาน × สูง', svg(fill('M80 10L45 88A35 12 0 0 0 115 88Z') + line('M80 10V88', true) + text(85, 62, 'h')), 'ปลายแหลม เหลือ 1 ใน 3 ของทรงกระบอก'],
    ['สามเหลี่ยมมุมฉาก: หาด้านตรงข้ามมุมฉาก c', 'c² = a² + b²', svg(fill('M35 20V90H135Z') + line('M35 78H47V90') + text(20, 60, 'a') + text(80, 105, 'b') + text(90, 50, 'c')), 'ปีทาโกรัส: ชุดที่เจอบ่อย 3, 4, 5'],
  ];

  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let box = null, Q = null, back = null;

  function close() {
    if (!box) return;
    box.remove(); box = null;
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('hashchange', close);
    if (back && back.isConnected) back.focus();
  }
  const ask = () => { if (Q.done || window.confirm('ออกจากควิซ?')) close(); };
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ask(); }
  }
  function start() {
    Q = { list: mix(GEO.slice()), i: 0, ok: 0, picked: null, done: false };
    draw();
  }
  function draw() {
    const body = box.querySelector('.fq-body');
    if (Q.done) {
      body.innerHTML = '<p class="fq-score">' + Q.ok + ' / ' + Q.list.length + '</p><p class="fq-q">' + (Q.ok === Q.list.length ? 'จำได้ครบทุกสูตร' : 'ลองอีกรอบ จะจำได้แม่นขึ้น') + '</p><button type="button" class="btn-p" data-fq="again">ทำอีกรอบ</button>';
      body.querySelector('button').focus();
      return;
    }
    const q = Q.list[Q.i];
    if (!q.opts) q.opts = mix([q[1]].concat(mix(GEO.map((x) => x[1]).filter((x) => x !== q[1])).slice(0, 3)));
    const done = Q.picked != null;
    body.innerHTML = '<small class="fq-n">ข้อ ' + (Q.i + 1) + ' / ' + Q.list.length + ' · ถูก ' + Q.ok + '</small>' + q[2] + '<p class="fq-q">' + q[0] + '</p><div class="fq-opts">' +
      q.opts.map((o, i) => '<button type="button" data-fq="' + i + '"' + (done ? ' disabled' + (o === q[1] ? ' class="ok"' : i === Q.picked ? ' class="no"' : '') : '') + '>' + o + '</button>').join('') + '</div>' +
      (done ? '<p class="fq-hint" role="status">' + (q.opts[Q.picked] === q[1] ? 'ถูกต้อง · ' : 'คำตอบคือ ' + q[1] + ' · ') + q[3] + '</p><button type="button" class="btn-p" data-fq="next">' + (Q.i + 1 < Q.list.length ? 'ข้อต่อไป' : 'ดูคะแนน') + '</button>' : '');
    (body.querySelector('[data-fq="next"]') || body.querySelector('button')).focus({ preventScroll: true });
  }
  function open(from) {
    close();
    back = from;
    box = document.createElement('div');
    box.className = 'fq-back';
    box.innerHTML = '<div class="fq-box" role="dialog" aria-modal="true" aria-label="ควิซสูตรรูปทรง"><button type="button" class="fq-x" data-fq="close" aria-label="ปิด">×</button><div class="fq-body"></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', (e) => {
      if (e.target === box) return ask();
      const b = e.target.closest('[data-fq]'); if (!b) return;
      const a = b.dataset.fq;
      if (a === 'close') return close();
      if (a === 'again') { GEO.forEach((x) => { delete x.opts; }); return start(); }
      if (a === 'next') { Q.i++; Q.picked = null; Q.done = Q.i >= Q.list.length; return draw(); }
      Q.picked = +a; const q = Q.list[Q.i]; if (q.opts[Q.picked] === q[1]) Q.ok++;
      draw();
    });
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('hashchange', close);
    start();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-formquiz]'); if (b) open(b); });
})();
