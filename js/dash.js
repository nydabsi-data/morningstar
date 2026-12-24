/* Morning Star dashboard: study log + schedule, stored on this device. TH / EN. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (d) => '<svg viewBox="0 0 24 24">' + d + '</svg>';

  /* ---------- Language (shared with the login page: ohh_lang) ---------- */
  let lang = 'th';
  try { lang = localStorage.getItem('ohh_lang') === 'en' ? 'en' : 'th'; } catch (e) { /* ignore */ }
  const L = (th, en) => lang === 'en' ? en : th;
  const nm = (o) => lang === 'en' ? o.en : o.th;

  /* ---------- Reference lists ---------- */
  const SUBJ = [
    { id: 'physics', th: 'ฟิสิกส์', en: 'Physics', c: 'var(--c1)' },
    { id: 'math', th: 'คณิตศาสตร์', en: 'Mathematics', c: 'var(--c2)' },
    { id: 'english', th: 'ภาษาอังกฤษ', en: 'English', c: 'var(--c3)' },
    { id: 'aviation', th: 'ความรู้การบิน', en: 'Aviation knowledge', c: 'var(--c4)' },
    { id: 'aptitude', th: 'ความถนัด (Aptitude)', en: 'Aptitude', c: 'var(--c5)' }
  ];
  const KIND = [
    { id: 'read', th: 'อ่านเนื้อหา', en: 'Reading', cls: 's1', c: 'var(--c1)' },
    { id: 'practice', th: 'ทำโจทย์', en: 'Practice', cls: 's2', c: 'var(--c3)' },
    { id: 'mock', th: 'สอบจำลอง', en: 'Mock exam', cls: 's3', c: 'var(--pri-l)' }
  ];
  const subj = (id) => SUBJ.find((s) => s.id === id) || { th: id, en: id, c: 'var(--muted)' };
  const kind = (id) => KIND.find((k) => k.id === id) || KIND[0];
  const MON = { th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  const MONF = { th: ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  const WD = { th: ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
  const mon = (i) => MON[lang][i], monf = (i) => MONF[lang][i];
  const yr = (y) => lang === 'en' ? y : y + 543;
  const PASS = 60;

  /* ---------- State ---------- */
  const KEY = 'ohh_dash_v1';
  let S = { logs: [], events: [] };
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const ui = { calY: 0, calM: 0, pick: '', calTab: 'exam', catRange: 'month', barMetric: 'score', areaDays: 30 };

  const dkey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dkey(new Date());
  const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dkey(d); };
  const fDate = (k) => { const [y, m, d] = k.split('-').map(Number); return d + ' ' + mon(m - 1) + ' ' + yr(y); };
  const hrs = (min) => Math.round(min / 6) / 10;
  const avg = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const scored = (logs) => logs.filter((l) => l.score !== '' && l.score != null && !isNaN(l.score));
  { const n = new Date(); ui.calY = n.getFullYear(); ui.calM = n.getMonth(); ui.pick = today(); }

  /* ---------- Navigation ---------- */
  const NAV = [
    { th: 'เมนู', en: 'Menu', items: [
      { id: 'overview', th: 'ภาพรวม', en: 'Overview', i: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>' },
      { id: 'log', th: 'บันทึกการอ่าน', en: 'Study log', i: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M8 7h7M8 11h5"/>' },
      { id: 'schedule', th: 'ตารางสอบ', en: 'Schedule', i: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>' }
    ] },
    { th: 'การเรียน', en: 'Learning', items: [
      { id: 'subjects', th: 'วิชาเรียน', en: 'Subjects', i: '<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c3 2 9 2 12 0V9"/>' },
      { id: 'aptitude', href: 'subject/aptitude', th: 'แบบทดสอบความถนัด', en: 'Aptitude tests', i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { id: 'flash', th: 'Flash Card', en: 'Flash Cards', i: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>' },
      { id: 'bank', th: 'คลังข้อสอบ', en: 'Question bank', i: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>' }
    ] },
    { th: 'ทั่วไป', en: 'General', items: [
      { id: 'settings', th: 'ตั้งค่า', en: 'Settings', i: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>' },
      { id: 'help', th: 'ช่วยเหลือ', en: 'Help', i: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>' }
    ] }
  ];
  const closedSecs = {};
  function renderNav() {
    let cur = (location.hash || '#overview').slice(1);
    if (cur.indexOf('subject/') === 0) cur = cur.indexOf('subject/aptitude') === 0 ? 'aptitude' : 'subjects';
    const q = ($('#q').value || '').trim().toLowerCase();
    $('#nav').innerHTML = NAV.map((g, gi) => {
      const items = g.items.filter((it) => !q || (it.th + ' ' + it.en).toLowerCase().includes(q));
      if (!items.length) return '';
      return '<button class="nav-sec' + (closedSecs[gi] && !q ? ' closed' : '') + '" data-sec="' + gi + '">' + nm(g) + ic('<path d="m6 9 6 6 6-6"/>') + '</button><div class="nav-grp">' +
        items.map((it) => {
          const b = it.badge ? it.badge() : 0;
          return '<a class="nav-a' + (it.id === cur ? ' on' : '') + (it.out ? ' out' : '') + '" href="#' + (it.href || it.id) + '" title="' + nm(it) + '">' + ic(it.i) + '<span>' + nm(it) + '</span>' +
            (b ? '<span class="badge">' + (b > 9 ? '9+' : b) + '</span>' : '') + '</a>';
        }).join('') + '</div>';
    }).join('');
  }
  $('#nav').addEventListener('click', (e) => {
    const s = e.target.closest('[data-sec]');
    if (s) { closedSecs[s.dataset.sec] = !closedSecs[s.dataset.sec]; renderNav(); return; }
    if (e.target.closest('a')) $('#side').classList.remove('open');
  });
  $('#q').addEventListener('input', renderNav);
  $('#menu-btn').addEventListener('click', () => $('#side').classList.add('open'));
  $('#side-tog').addEventListener('click', () => {   // desktop: shrink the sidebar to an icon rail for full-width study
    const on = document.documentElement.classList.toggle('side-mini');
    try { localStorage.setItem('ms_side_mini', on ? '1' : '0'); } catch (e) { /* ignore */ }
  });
  $('#scrim').addEventListener('click', () => $('#side').classList.remove('open'));

  /* ---------- Derived data ---------- */
  const upcoming = (n) => { const a = today(), b = daysAgo(-n); return S.events.filter((e) => e.date >= a && e.date <= b).sort((x, y) => x.date.localeCompare(y.date)); };
  const inRange = (from, to) => S.logs.filter((l) => l.date >= from && l.date <= (to || '9999'));
  const evType = (t) => t === 'exam' ? L('สอบ', 'Exam') : L('งาน', 'Task');

  /* ---------- Cards ---------- */
  function cardReadiness() {
    const cur = avg(scored(inRange(daysAgo(29))).map((l) => +l.score));
    const prev = avg(scored(inRange(daysAgo(59), daysAgo(30))).map((l) => +l.score));
    const pct = cur == null ? 0 : Math.round(cur);
    const n = 48, on = Math.round(pct / 100 * n);
    const tag = cur == null ? [L('ยังไม่มีคะแนน', 'No scores yet'), 'soft'] : pct >= 80 ? [L('ยอดเยี่ยม', 'Excellent'), ''] : pct >= PASS ? [L('ดี', 'Good'), ''] : [L('ต้องฝึกเพิ่ม', 'Needs practice'), 'soft'];
    const diff = cur != null && prev != null ? Math.round(cur - prev) : null;
    return '<section class="card eq"><div class="c-head"><h2>' + L('ความพร้อมโดยรวม', 'Overall readiness') + '</h2><a class="kebab" href="#log" aria-label="' + L('ดูบันทึก', 'View log') + '">' + ic('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>') + '</a></div>' +
      '<p class="c-sub">' + L('คะแนนเฉลี่ยจากการทำโจทย์และสอบจำลองใน 30 วันล่าสุด', 'Average score from practice and mock exams in the last 30 days') + '</p>' +
      '<div class="ticks">' + Array.from({ length: n }, (_, i) => '<i' + (i < on ? ' class="on"' : '') + '></i>').join('') +
      (cur != null ? '<span class="pin" style="left:' + pct + '%"></span>' : '') + '</div>' +
      '<div class="tick-scale"><span>0%</span><span>100%</span></div>' +
      '<div class="row-end"><div><div class="big">' + pct + '%' + (diff != null ? '<span class="' + (diff >= 0 ? 'up' : 'down') + '">' + (diff >= 0 ? '↑ ' : '↓ ') + Math.abs(diff) + '%</span>' : '') + '</div><div class="lbl">' + L('ความพร้อมสอบ', 'Exam readiness') + '</div></div>' +
      '<span class="pill ' + tag[1] + '">' + tag[0] + '</span></div></section>';
  }

  function cardStatus() {
    const n = new Date(), from = dkey(new Date(n.getFullYear(), n.getMonth(), 1));
    const logs = inRange(from);
    const mins = logs.reduce((s, l) => s + (+l.minutes || 0), 0);
    const by = KIND.map((k) => ({ k, n: logs.filter((l) => l.kind === k.id).length }));
    const tot = logs.length;
    const bar = tot ? by.filter((x) => x.n).map((x) => '<span class="' + x.k.cls + '" style="flex:' + x.n + '" title="' + nm(x.k) + ' ' + x.n + '"></span>').join('') : '<span class="s0"></span>';
    return '<section class="card eq"><div class="c-head"><h2>' + L('สถานะการเรียนเดือนนี้', 'Study status this month') + '</h2><button class="kebab" data-act="add-log" aria-label="' + L('เพิ่มบันทึก', 'Add entry') + '">' + ic('<path d="M12 5v14M5 12h14"/>') + '</button></div>' +
      '<div class="big">' + tot + '<small>' + L('ครั้ง', tot === 1 ? 'session' : 'sessions') + ' · ' + hrs(mins) + ' ' + L('ชม.', 'h') + '</small></div>' +
      '<div class="stack">' + bar + '</div>' +
      '<div class="legend">' + by.map((x) => '<div><i class="sw" style="background:' + x.k.c + '"></i>' + nm(x.k) + '<small>' + (tot ? Math.round(x.n / tot * 100) : 0) + '%</small></div>').join('') + '</div></section>';
  }

  function cardBars() {
    const n = new Date(), months = [];
    for (let i = 7; i >= 0; i--) { const d = new Date(n.getFullYear(), n.getMonth() - i, 1); months.push({ y: d.getFullYear(), m: d.getMonth() }); }
    const isScore = ui.barMetric === 'score';
    const vals = months.map((mo) => {
      const pre = mo.y + '-' + String(mo.m + 1).padStart(2, '0');
      const logs = S.logs.filter((l) => l.date.startsWith(pre));
      return isScore ? avg(scored(logs).map((l) => +l.score)) : logs.reduce((s, l) => s + (+l.minutes || 0), 0) / 60;
    });
    const max = isScore ? 100 : Math.max(1, ...vals.map((v) => v || 0));
    const fmt = (v) => v == null ? '' : isScore ? Math.round(v) + '%' : (Math.round(v * 10) / 10) + ' ' + L('ชม.', 'h');
    const last = vals[7], prev = vals[6];
    const all = isScore ? avg(scored(S.logs).map((l) => +l.score)) : S.logs.reduce((s, l) => s + (+l.minutes || 0), 0) / 60;
    const head = isScore
      ? '<div class="big">' + (all == null ? '–' : (Math.round(all) / 20).toFixed(2)) + '<small>/5</small>' + (last != null && prev != null ? '<span class="' + (last >= prev ? 'up' : 'down') + '">' + (last >= prev ? '↑ ' : '↓ ') + Math.abs(Math.round(last - prev)) + '%</span>' : '') + '</div>'
      : '<div class="big">' + (Math.round(all * 10) / 10) + '<small>' + L('ชม. ทั้งหมด', 'h in total') + '</small></div>';
    const weak = SUBJ.filter((s) => { const a = avg(scored(S.logs.filter((l) => l.subject === s.id)).map((l) => +l.score)); return a != null && a < PASS; });
    return '<section class="card span2"><div class="c-head"><h2>' + (isScore ? L('คะแนนเฉลี่ยรายเดือน', 'Average score by month') : L('ชั่วโมงอ่านรายเดือน', 'Study hours by month')) + '</h2>' +
      '<select class="sel" data-ui="barMetric"><option value="score"' + (isScore ? ' selected' : '') + '>' + L('คะแนนเฉลี่ย', 'Average score') + '</option><option value="hours"' + (!isScore ? ' selected' : '') + '>' + L('ชั่วโมงอ่าน', 'Study hours') + '</option></select></div>' +
      head +
      '<div class="bars">' + vals.map((v, i) => '<div class="bar' + (i === 7 ? ' cur' : '') + '" data-tip="' + monf(months[i].m) + ' ' + yr(months[i].y) + '|' + (v == null ? L('ไม่มีข้อมูล', 'No data') : fmt(v)) + '">' +
        (v ? '<b style="height:' + Math.max(8, v / max * 100) + '%"><em>' + fmt(v) + '</em></b>' : '') + '</div>').join('') + '</div>' +
      '<div class="bar-x">' + months.map((mo, i) => '<span' + (i === 7 ? ' class="cur"' : '') + '>' + mon(mo.m) + '</span>').join('') + '</div>' +
      '<a class="under" href="#subjects" style="text-decoration:none;color:inherit"><div><b>' + L('วิชาที่ต่ำกว่าเกณฑ์', 'Subjects below the pass mark') + ' (' + PASS + '%)</b><small>' + (weak.length ? weak.map(nm).join(', ') : L('ยังไม่มี', 'None yet')) + '</small></div>' +
      '<span class="ic-btn" style="width:36px;height:36px">' + ic('<path d="m9 6 6 6-6 6"/>') + '</span></a></section>';
  }

  function cardArea() {
    const N = ui.areaDays, pts = [];
    for (let i = N - 1; i >= 0; i--) { const k = daysAgo(i); pts.push({ k, v: S.logs.filter((l) => l.date === k).reduce((s, l) => s + (+l.minutes || 0), 0) }); }
    const W = 640, H = 200, Lx = 40, B = 22, T = 10;
    const max = Math.max(60, ...pts.map((p) => p.v));
    const step = Math.ceil(max / 4 / 30) * 30, top = step * 4;
    const x = (i) => Lx + i * (W - Lx) / (N - 1), y = (v) => T + (H - T - B) * (1 - v / top);
    const P = pts.map((p, i) => [x(i), y(p.v)]);
    let d = 'M' + P[0][0] + ',' + P[0][1];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, Math.min(y(0), p1[1] + (p2[1] - p0[1]) / 6)];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, Math.min(y(0), p2[1] - (p3[1] - p1[1]) / 6)];
      d += ' C' + c1.join(',') + ' ' + c2.join(',') + ' ' + p2.join(',');
    }
    const unit = L('น.', 'm');
    const grid = [0, 1, 2, 3, 4].map((g) => '<line class="gl" x1="' + Lx + '" x2="' + W + '" y1="' + y(g * step) + '" y2="' + y(g * step) + '"/><text class="yl" x="0" y="' + (y(g * step) + 4) + '">' + (g * step) + unit + '</text>').join('');
    const xl = [0, Math.floor((N - 1) / 2), N - 1].map((i) => { const [, m, dd] = pts[i].k.split('-').map(Number); return '<text class="yl" x="' + x(i) + '" y="' + (H + 2) + '" text-anchor="' + (i === 0 ? 'start' : i === N - 1 ? 'end' : 'middle') + '">' + dd + ' ' + mon(m - 1) + '</text>'; }).join('');
    const tot = pts.reduce((s, p) => s + p.v, 0);
    return '<section class="card span2"><div class="c-head"><h2>' + L('เวลาอ่านหนังสือรายวัน', 'Daily study time') + '</h2>' +
      '<select class="sel" data-ui="areaDays">' + [7, 30, 90].map((v) => '<option value="' + v + '"' + (ui.areaDays === v ? ' selected' : '') + '>' + L(v + ' วันล่าสุด', 'Last ' + v + ' days') + '</option>').join('') + '</select></div>' +
      '<div class="legend" style="grid-template-columns:auto auto 1fr;gap:16px"><div><i class="sw" style="background:var(--pri)"></i>' + L('นาทีที่อ่าน', 'Minutes studied') + '</div><div class="lbl">' + L('รวม ', 'Total ') + hrs(tot) + ' ' + L('ชม.', 'h') + '</div><div class="lbl">' + L('เฉลี่ย ' + Math.round(tot / N) + ' นาที/วัน', 'Avg ' + Math.round(tot / N) + ' min/day') + '</div></div>' +
      '<div class="chart" id="area" data-n="' + N + '"><svg viewBox="0 0 ' + W + ' ' + (H + 6) + '">' +
      '<defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--pri)" stop-opacity=".28"/><stop offset="1" stop-color="var(--pri)" stop-opacity="0"/></linearGradient></defs>' +
      grid + xl + '<path class="ar" d="' + d + ' L' + x(N - 1) + ',' + y(0) + ' L' + Lx + ',' + y(0) + 'Z"/><path class="ln" d="' + d + '" vector-effect="non-scaling-stroke"/>' +
      '<line class="cross hidden" id="cross" y1="' + T + '" y2="' + y(0) + '" vector-effect="non-scaling-stroke"/></svg></div></section>';
  }

  function cardCats() {
    const from = ui.catRange === 'week' ? daysAgo(6) : ui.catRange === 'month' ? daysAgo(29) : '0000';
    const logs = scored(inRange(from));
    return '<section class="card"><div class="c-head"><h2>' + L('ผลตามวิชา', 'Results by subject') + '</h2><select class="sel" data-ui="catRange">' +
      [['week', L('สัปดาห์นี้', 'This week')], ['month', L('30 วัน', '30 days')], ['all', L('ทั้งหมด', 'All time')]].map((o) => '<option value="' + o[0] + '"' + (ui.catRange === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
      SUBJ.map((s) => {
        const a = avg(logs.filter((l) => l.subject === s.id).map((l) => +l.score));
        const v = a == null ? 0 : Math.round(a);
        return '<div class="cat" data-tip="' + nm(s) + '|' + (a == null ? L('ยังไม่มีคะแนน', 'No scores yet') : v + '/100') + '"><div class="cat-t"><span>' + nm(s) + '</span><span>' + (a == null ? '–' : v) + '/100</span></div><div class="hbar"><b style="width:' + v + '%;--cc:' + s.c + '"></b></div></div>';
      }).join('') + (logs.length ? '' : '<p class="empty-note">' + L('ใส่คะแนนตอนบันทึก "ทำโจทย์" หรือ "สอบจำลอง" เพื่อดูผลแต่ละวิชา', 'Add a score when you log "Practice" or "Mock exam" to see results per subject') + '</p>') + '</section>';
  }

  function cardCal(full) {
    const y = ui.calY, m = ui.calM, first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
    const has = {};
    S.events.filter((e) => e.type === ui.calTab).forEach((e) => { has[e.date] = 1; });
    const cnt = (t) => S.events.filter((e) => e.type === t && e.date >= today()).length;
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i); const k = dkey(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const cls = ['d', d.getMonth() !== m ? 'other' : '', (d.getDay() === 0 || d.getDay() === 6) ? 'we' : '', has[k] ? 'ev' : '', k === today() ? 'today' : '', k === ui.pick ? 'pick' : ''].filter(Boolean).join(' ');
      cells.push('<button class="' + cls + '" data-day="' + k + '">' + String(d.getDate()).padStart(2, '0') + '</button>');
    }
    const list = S.events.filter((e) => e.date === ui.pick).sort((a, b) => a.type.localeCompare(b.type));
    const nb = (t) => { const c = cnt(t); return c ? '<span class="badge">' + (c > 9 ? '9+' : c) + '</span>' : ''; };
    return '<section class="card"' + (full ? ' style="max-width:560px"' : '') + '><div class="c-head"><h2>' + L('ตารางของคุณ', 'Your schedule') + '</h2><button class="btn-g" data-act="add-ev" style="padding:6px 12px">+ ' + L('เพิ่ม', 'Add') + '</button></div>' +
      '<div class="tabs"><button data-caltab="exam"' + (ui.calTab === 'exam' ? ' class="on"' : '') + '>' + L('วันสอบ', 'Exams') + nb('exam') + '</button><button data-caltab="task"' + (ui.calTab === 'task' ? ' class="on"' : '') + '>' + L('งาน/นัดอ่าน', 'Tasks') + nb('task') + '</button></div>' +
      '<div class="month-nav"><button data-cal="-1" aria-label="' + L('เดือนก่อน', 'Previous month') + '">' + ic('<path d="m15 6-6 6 6 6"/>') + '</button><span>' + monf(m) + ' ' + yr(y) + '</span><button data-cal="1" aria-label="' + L('เดือนถัดไป', 'Next month') + '">' + ic('<path d="m9 6 6 6-6 6"/>') + '</button></div>' +
      '<div class="cal">' + WD[lang].map((w) => '<div class="wd">' + w + '</div>').join('') + cells.join('') + '</div>' +
      '<div class="day-list"><h3>' + fDate(ui.pick) + '<button class="link-btn" data-act="add-ev">+ ' + L('เพิ่มในวันนี้', 'Add to this day') + '</button></h3>' +
      (list.length ? list.map((e) => '<div class="ev-row ' + e.type + '"><i></i><span>' + esc(e.title) + '</span><small class="lbl">' + evType(e.type) + '</small><button data-del-ev="' + e.id + '" aria-label="' + L('ลบ', 'Delete') + '">✕</button></div>').join('')
        : '<p class="empty-note" style="margin:0">' + L('ไม่มีรายการ', 'Nothing planned') + '</p>') + '</div></section>';
  }

  /* ---------- Pages ---------- */
  function pageOverview() {
    return '<div class="grid">' + cardReadiness() + cardStatus() +
      '<div class="col-r">' + cardCats() + cardCal() + '</div>' +
      cardBars() + cardArea() + '</div>';
  }

  function pageLog() {
    const rows = S.logs.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    return '<section class="card"><div class="c-head"><h2>' + L('บันทึกการอ่าน', 'Study log') + '</h2><button class="btn-p" data-act="add-log">+ ' + L('เพิ่มบันทึก', 'Add entry') + '</button></div>' +
      (rows.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>' + L('วันที่', 'Date') + '</th><th>' + L('วิชา', 'Subject') + '</th><th>' + L('ประเภท', 'Type') + '</th><th>' + L('เวลา', 'Time') + '</th><th>' + L('คะแนน', 'Score') + '</th><th></th></tr></thead><tbody>' +
        rows.map((l) => '<tr><td>' + fDate(l.date) + '</td><td><i class="sw" style="background:' + subj(l.subject).c + '"></i>' + nm(subj(l.subject)) + '</td><td>' + nm(kind(l.kind)) + '</td><td>' + (+l.minutes || 0) + ' ' + L('นาที', 'min') + '</td><td>' + (l.score === '' || l.score == null ? '–' : l.score + '%') + '</td>' +
          '<td><button class="link-btn" data-del-log="' + l.id + '">' + L('ลบ', 'Delete') + '</button></td></tr>').join('') + '</tbody></table></div>'
        : empty(L('ยังไม่มีบันทึก', 'No entries yet'), L('บันทึกทุกครั้งที่อ่านหนังสือหรือทำโจทย์ แดชบอร์ดจะคำนวณความพร้อมให้', 'Log every study or practice session and the dashboard works out your readiness'), 'add-log', L('เพิ่มบันทึกแรก', 'Add your first entry'))) + '</section>';
  }


  const empty = (h, p, act, btn) => '<div class="empty">' + ic('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M8 15h4"/>') + '<h3>' + h + '</h3><p>' + p + '</p>' + (act ? '<button class="btn-p" data-act="' + act + '">' + btn + '</button>' : '') + '</div>';
  const pageSoon = (title) => '<section class="card">' + empty(title, L('ส่วนนี้ว่างอยู่ พร้อมให้เพิ่มเนื้อหาใหม่', 'This section is empty and ready for new content')) + '</section>';

  function pageSubjects() {
    return '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">' + SUBJ.map((s) => {
      const logs = S.logs.filter((l) => l.subject === s.id), a = avg(scored(logs).map((l) => +l.score));
      const mins = logs.reduce((t, l) => t + (+l.minutes || 0), 0);
      // The whole card opens the subject (learn tab); the two buttons go straight to Learn / Take an exam
      return '<section class="card subj-card"><div class="c-head"><h2><a class="subj-link" href="#subject/' + s.id + '"><i class="sw" style="background:' + s.c + '"></i>' + nm(s) + '</a></h2>' + ic('<path d="m9 6 6 6-6 6"/>') + '</div>' +
        '<div class="big">' + (a == null ? '–' : Math.round(a) + '%') + '<small>' + L('คะแนนเฉลี่ย', 'average') + '</small></div>' +
        '<div class="hbar" style="margin:10px 0"><b style="width:' + (a || 0) + '%;--cc:' + s.c + '"></b></div>' +
        '<div class="lbl">' + logs.length + ' ' + L('ครั้ง', 'sessions') + ' · ' + hrs(mins) + ' ' + L('ชม.', 'h') + '</div>' +
        '<div class="subj-act"><a class="btn-g" href="#subject/' + s.id + '">' + L('เรียนรู้', 'Learn') + '</a><a class="btn-p" href="#subject/' + s.id + '/exam">' + L('ทำข้อสอบ', 'Take an exam') + '</a></div></section>';
    }).join('') + '</div>';
  }

  function pageSettings() {
    const row = (b, s, ctl) => '<div class="under"><div><b>' + b + '</b><small>' + s + '</small></div>' + ctl + '</div>';
    return '<section class="card" style="max-width:560px"><div class="c-head"><h2>' + L('ตั้งค่า', 'Settings') + '</h2></div>' +
      row(L('ภาษา', 'Language'), L('ไทย / English', 'Thai / English'), '<div class="seg" role="group"><button data-lang="th">TH</button><button data-lang="en">EN</button></div>').replace('class="under"', 'class="under" style="margin-top:0;border-top:0"') +
      row(L('โหมดมืด', 'Dark mode'), L('สลับธีมสว่าง / มืด', 'Switch between light and dark'), '<button class="btn-g" data-act="theme">' + L('สลับ', 'Switch') + '</button>') +
      row(L('ส่งออกข้อมูล', 'Export data'), L('ดาวน์โหลดบันทึกและตารางเป็นไฟล์ JSON', 'Download your log and schedule as a JSON file'), '<button class="btn-g" data-act="export">' + L('ดาวน์โหลด', 'Download') + '</button>') +
      row(L('ล้างข้อมูลทั้งหมด', 'Clear all data'), L('ลบบันทึกและตารางในเครื่องนี้', 'Delete the log and schedule on this device'), '<button class="btn-g" data-act="wipe" style="color:var(--c4)">' + L('ล้าง', 'Clear') + '</button>') + '</section>';
  }

  function pageHelp() {
    return '<section class="card" style="max-width:640px"><div class="c-head"><h2>' + L('ช่วยเหลือ', 'Help') + '</h2></div><div class="c-sub" style="line-height:1.8">' + L(
      '<b>บันทึกการอ่าน</b> — กด "เพิ่มบันทึกการอ่าน" ใส่วิชา ประเภท เวลา และคะแนน (ถ้ามี)<br><b>ความพร้อมโดยรวม</b> — คะแนนเฉลี่ยของบันทึกที่มีคะแนนใน 30 วันล่าสุด<br><b>ตารางของคุณ</b> — กดวันที่ในปฏิทิน แล้วเพิ่มวันสอบหรือนัดอ่าน รายการถัดไปจะขึ้นที่การ์ด "ประกาศวันนี้"<br>ข้อมูลทั้งหมดเก็บไว้ในเครื่องนี้ (localStorage)',
      '<b>Study log</b> — press "Add study entry" and fill in the subject, type, time and score (optional)<br><b>Overall readiness</b> — the average of scored entries in the last 30 days<br><b>Your schedule</b> — pick a day in the calendar and add an exam or study task; the next one shows on the "Today" card<br>All data is stored on this device (localStorage)') + '</div></section>';
  }

  const PAGES = { overview: pageOverview, log: pageLog, schedule: () => cardCal(true), subjects: pageSubjects,
    flash: () => pageSoon('Flash Cards'), bank: () => pageSoon(L('คลังข้อสอบ', 'Question bank')),
    settings: pageSettings, help: pageHelp };

  /* Static text in index.html: data-i="ไทย|English", data-ip = placeholder, data-ia = aria-label */
  function applyStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i]').forEach((el) => { el.textContent = el.dataset.i.split('|')[lang === 'en' ? 1 : 0]; });
    document.querySelectorAll('[data-ip]').forEach((el) => { el.placeholder = el.dataset.ip.split('|')[lang === 'en' ? 1 : 0]; });
    document.querySelectorAll('[data-ia]').forEach((el) => { el.setAttribute('aria-label', el.dataset.ia.split('|')[lang === 'en' ? 1 : 0]); });
    document.querySelectorAll('[data-it]').forEach((el) => { el.title = el.dataset.it.split('|')[lang === 'en' ? 1 : 0]; });
    document.querySelectorAll('[data-lang]').forEach((b) => { b.classList.toggle('on', b.dataset.lang === lang); b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    showUser(curUser);
  }

  function render() {
    let id = (location.hash || '#overview').slice(1);
    if (id === 'logout') { signOut(); return; }
    if (id === 'aptitude') { location.replace('#subject/aptitude'); return; }
    // Subject pages (learn / exam) live in js/study.js
    if (id.indexOf('subject/') === 0 && window.STUDY) window.STUDY.render($('#view'), id, STUDY_HOST());
    else {
      if (!PAGES[id]) id = 'overview';
      $('#view').innerHTML = PAGES[id]();
    }
    renderNav();
    applyStatic();
    const nx = upcoming(60)[0];
    $('#an-text').textContent = nx ? evType(nx.type) + ': ' + nx.title + ' — ' + fDate(nx.date) : L('เริ่มบันทึกการอ่านหนังสือ แล้วแดชบอร์ดจะสรุปความพร้อมให้เอง', 'Start logging your study sessions and the dashboard will sum up your readiness');
    $('#an-sub').textContent = nx ? L('รายการถัดไป', 'Next up') : L('อัปเดตล่าสุด', 'Latest update');
  }
  // What js/study.js needs from the dashboard: language, subject list, and a way to add a finished quiz to the study log
  const STUDY_HOST = () => ({
    lang, nm,
    subj: (id) => SUBJ.find((s) => s.id === id),
    addLog: (subject, kind, minutes, score) => { S.logs.push({ id: uid(), date: today(), subject, kind, minutes, score }); save(); }
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

  function setLang(l) {
    lang = l === 'en' ? 'en' : 'th';
    try { localStorage.setItem('ohh_lang', lang); } catch (e) { /* ignore */ }
    render();
  }

  /* ---------- Interactions ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const lg = t.closest('[data-lang]'); if (lg) return setLang(lg.dataset.lang);
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'add-log') return logForm();
      if (a === 'add-ev') return evForm();
      if (a === 'profile') return nameForm();
      if (a === 'theme') return setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
      if (a === 'export') return exportData();
      if (a === 'wipe') return confirmBox(L('ล้างข้อมูลทั้งหมด?', 'Clear all data?'), L('บันทึกและตารางในเครื่องนี้จะถูกลบ และกู้คืนไม่ได้', 'The log and schedule on this device will be deleted and cannot be recovered'), L('ล้างข้อมูล', 'Clear data'), () => { S = { logs: [], events: [] }; save(); render(); toast(L('ล้างข้อมูลแล้ว', 'Data cleared')); });
    }
    const th = t.closest('[data-theme]'); if (th) return setTheme(th.dataset.theme);
    const day = t.closest('[data-day]'); if (day) { ui.pick = day.dataset.day; const [y, m] = ui.pick.split('-').map(Number); ui.calY = y; ui.calM = m - 1; return render(); }
    const cal = t.closest('[data-cal]'); if (cal) { const d = new Date(ui.calY, ui.calM + +cal.dataset.cal, 1); ui.calY = d.getFullYear(); ui.calM = d.getMonth(); return render(); }
    const tab = t.closest('[data-caltab]'); if (tab) { ui.calTab = tab.dataset.caltab; return render(); }
    const de = t.closest('[data-del-ev]'); if (de) { S.events = S.events.filter((x) => x.id !== de.dataset.delEv); save(); render(); return toast(L('ลบแล้ว', 'Deleted')); }
    const dl = t.closest('[data-del-log]'); if (dl) { const id = dl.dataset.delLog; return confirmBox(L('ลบบันทึกนี้?', 'Delete this entry?'), '', L('ลบ', 'Delete'), () => { S.logs = S.logs.filter((x) => x.id !== id); save(); render(); }); }
  });
  document.addEventListener('change', (e) => {
    const k = e.target.dataset && e.target.dataset.ui;
    if (k) { ui[k] = k === 'areaDays' ? +e.target.value : e.target.value; render(); }
  });

  /* Tooltips: bars / category rows (data-tip) and the area chart crosshair */
  const tip = $('#tip');
  const showTip = (x, y, html) => { tip.innerHTML = html; tip.classList.remove('hidden'); const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, x + 14) + 'px'; tip.style.top = (y - tip.offsetHeight - 12 < 0 ? y + 16 : y - tip.offsetHeight - 12) + 'px'; };
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    const area = e.target.closest && e.target.closest('#area');
    if (area) {
      const svg = area.querySelector('svg'), r = svg.getBoundingClientRect(), N = +area.dataset.n;
      const vx = (e.clientX - r.left) / r.width * 640, i = Math.max(0, Math.min(N - 1, Math.round((vx - 40) / (600 / (N - 1)))));
      const k = daysAgo(N - 1 - i), v = S.logs.filter((l) => l.date === k).reduce((s, l) => s + (+l.minutes || 0), 0);
      const cx = 40 + i * 600 / (N - 1), cr = $('#cross'); cr.setAttribute('x1', cx); cr.setAttribute('x2', cx); cr.classList.remove('hidden');
      return showTip(e.clientX, e.clientY, '<b>' + fDate(k) + '</b><div><span><i class="sw" style="background:var(--pri)"></i>' + L('อ่าน', 'Studied') + '</span><strong>' + v + ' ' + L('นาที', 'min') + '</strong></div>');
    }
    const cr = $('#cross'); if (cr) cr.classList.add('hidden');
    if (el) { const [a, b] = el.dataset.tip.split('|'); return showTip(e.clientX, e.clientY, '<b>' + esc(a) + '</b><div><strong>' + esc(b) + '</strong></div>'); }
    tip.classList.add('hidden');
  });

  /* ---------- Modal ---------- */
  const modal = $('#modal'), box = $('#modal-box');
  const closeModal = () => modal.classList.add('hidden');
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); $('#side').classList.remove('open'); } });
  function openModal(html, onSubmit) {
    box.innerHTML = '<form>' + html + '</form>';
    modal.classList.remove('hidden');
    const f = box.querySelector('form');
    f.addEventListener('submit', (e) => { e.preventDefault(); if (onSubmit(new FormData(f)) !== false) closeModal(); });
    box.querySelector('[data-x]').addEventListener('click', closeModal);
    const first = f.querySelector('input,select'); if (first) first.focus();
  }
  const opts = (list, sel) => list.map((o) => '<option value="' + o.id + '"' + (o.id === sel ? ' selected' : '') + '>' + nm(o) + '</option>').join('');
  const acts = (ok) => '<div class="m-act"><button type="button" class="btn-g" data-x>' + L('ยกเลิก', 'Cancel') + '</button><button class="btn-p">' + ok + '</button></div>';

  function logForm() {
    openModal('<h3>' + L('เพิ่มบันทึกการอ่าน', 'Add study entry') + '</h3>' +
      '<label class="fld"><span>' + L('วันที่', 'Date') + '</span><input type="date" name="date" value="' + today() + '" required></label>' +
      '<div class="two"><label class="fld"><span>' + L('วิชา', 'Subject') + '</span><select name="subject">' + opts(SUBJ) + '</select></label>' +
      '<label class="fld"><span>' + L('ประเภท', 'Type') + '</span><select name="kind">' + opts(KIND) + '</select></label></div>' +
      '<div class="two"><label class="fld"><span>' + L('เวลา (นาที)', 'Time (minutes)') + '</span><input type="number" name="minutes" min="1" max="1440" value="30" required></label>' +
      '<label class="fld"><span>' + L('คะแนน % (ถ้ามี)', 'Score % (optional)') + '</span><input type="number" name="score" min="0" max="100" placeholder="' + L('เช่น 75', 'e.g. 75') + '"></label></div>' + acts(L('บันทึก', 'Save')),
    (fd) => {
      const sc = fd.get('score');
      S.logs.push({ id: uid(), date: fd.get('date'), subject: fd.get('subject'), kind: fd.get('kind'), minutes: +fd.get('minutes'), score: sc === '' ? '' : Math.max(0, Math.min(100, +sc)) });
      save(); render(); toast(L('บันทึกแล้ว', 'Saved'));
    });
  }

  function evForm() {
    openModal('<h3>' + L('เพิ่มในตาราง', 'Add to schedule') + '</h3>' +
      '<label class="fld"><span>' + L('ชื่อรายการ', 'Title') + '</span><input name="title" maxlength="80" placeholder="' + L('เช่น สอบ Pilot Aptitude รอบ 1', 'e.g. Pilot aptitude test, round 1') + '" required></label>' +
      '<div class="two"><label class="fld"><span>' + L('วันที่', 'Date') + '</span><input type="date" name="date" value="' + ui.pick + '" required></label>' +
      '<label class="fld"><span>' + L('ประเภท', 'Type') + '</span><select name="type">' + opts([{ id: 'exam', th: 'วันสอบ', en: 'Exam' }, { id: 'task', th: 'งาน / นัดอ่าน', en: 'Task / study session' }], ui.calTab) + '</select></label></div>' + acts(L('เพิ่ม', 'Add')),
    (fd) => {
      const title = String(fd.get('title')).trim(); if (!title) return false;
      S.events.push({ id: uid(), title, date: fd.get('date'), type: fd.get('type') });
      ui.pick = fd.get('date'); ui.calTab = fd.get('type'); const [y, m] = ui.pick.split('-').map(Number); ui.calY = y; ui.calM = m - 1;
      save(); render(); toast(L('เพิ่มแล้ว', 'Added'));
    });
  }

  /* Display name: the person can change it from the profile button at the top.
     Signed in -> saved to Supabase user_metadata.full_name (follows the account to every device);
     guest -> this device only (localStorage ms_display_name). A signed-in account never reads that key. */
  const NAME_KEY = 'ms_display_name';
  function nameForm() {
    const cur = $('#me-name').textContent;
    openModal('<h3>' + L('แก้ไขชื่อ', 'Edit name') + '</h3>' +
      '<label class="fld"><span>' + L('ชื่อที่แสดง', 'Display name') + '</span><input name="name" maxlength="40" value="' + esc(cur) + '" required></label>' +
      '<p class="c-sub" style="margin:0 0 6px">' + (curUser ? L('ชื่อนี้จะแสดงทุกเครื่องที่คุณเข้าสู่ระบบ', 'Shown on every device you sign in on') : L('ผู้เยี่ยมชม: ชื่อนี้เก็บไว้ในเครื่องนี้เท่านั้น', 'Guest: this name is kept on this device only')) + '</p>' + acts(L('บันทึก', 'Save')),
    (fd) => {
      const name = String(fd.get('name')).replace(/\s+/g, ' ').trim().slice(0, 40); if (!name) return false;
      const prev = curUser && curUser.user_metadata;
      if (curUser) curUser.user_metadata = Object.assign({}, curUser.user_metadata, { full_name: name });
      else { try { localStorage.setItem(NAME_KEY, name); } catch (e) { /* ignore */ } }
      showUser(curUser);
      if (curUser && sb) {
        sb.auth.updateUser({ data: { full_name: name } })
          .then(({ data, error }) => { if (error) throw error; if (data && data.user) curUser = data.user; toast(L('บันทึกชื่อแล้ว', 'Name saved')); })
          .catch(() => { curUser.user_metadata = prev; showUser(curUser); toast(L('บันทึกชื่อในบัญชีไม่สำเร็จ ลองอีกครั้ง', 'Could not save the name to your account - try again')); });
      } else toast(L('บันทึกชื่อแล้ว', 'Name saved'));
    });
  }

  function confirmBox(title, body, ok, fn) {
    openModal('<h3>' + title + '</h3>' + (body ? '<p class="c-sub">' + body + '</p>' : '') + acts(ok), () => { fn(); });
  }

  function exportData() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
    a.download = 'morning-star-' + today() + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }

  function setTheme(m) {
    document.documentElement.classList.toggle('dark', m === 'dark');
    try { localStorage.setItem('ohh_dash_theme', m); } catch (e) { /* ignore */ }
  }

  /* ---------- Account (Supabase sign-in) ---------- */
  const CFG = window.PE_SUPABASE || {};
  let sb = null, curUser = null;
  function showUser(user) {
    const handle = user ? ((user.user_metadata && user.user_metadata.username) || (user.email || '').split('@')[0]) : '';
    let saved = ''; try { saved = localStorage.getItem(NAME_KEY) || ''; } catch (e) { /* ignore */ }
    const meta = (user && user.user_metadata && user.user_metadata.full_name) || '';
    const name = user ? (meta || handle) : (saved || L('ผู้เยี่ยมชม', 'Guest'));
    $('#me-name').textContent = name;
    $('#me-handle').textContent = '@' + (handle || 'guest');
    $('#avatar').textContent = (name || '?').trim().charAt(0).toUpperCase();
    $('#hello').textContent = L('สวัสดี ' + name + ' ยินดีต้อนรับกลับ!', 'Hello, ' + name + '. Welcome back!');
  }
  function connect() {
    if (!window.supabase || !CFG.url) return;
    sb = window.supabase.createClient(CFG.url, CFG.key);
    sb.auth.onAuthStateChange((ev, session) => {
      curUser = (session && session.user) || null;
      showUser(curUser);
      if (!curUser && ev === 'INITIAL_SESSION') {
        let guest = false; try { guest = !!localStorage.getItem('ohh_guest'); } catch (e) { /* ignore */ }
        if (!guest) location.replace('login.html');
      }
    });
  }
  async function signOut() {
    try { if (sb) await sb.auth.signOut(); } catch (e) { /* offline */ }
    try { localStorage.removeItem('ohh_guest'); } catch (e) { /* ignore */ }
    location.replace('login.html');
  }

  render();
  if (window.supabase) connect();
  else { const s = document.getElementById('supabase-sdk'); if (s) s.addEventListener('load', connect, { once: true }); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
