/* Ohh-Exam dashboard: study log + schedule, stored on this device. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (d) => '<svg viewBox="0 0 24 24">' + d + '</svg>';

  /* ---------- Reference lists ---------- */
  const SUBJ = [
    { id: 'physics', th: 'ฟิสิกส์', c: 'var(--c1)' },
    { id: 'math', th: 'คณิตศาสตร์', c: 'var(--c2)' },
    { id: 'english', th: 'ภาษาอังกฤษ', c: 'var(--c3)' },
    { id: 'aviation', th: 'ความรู้การบิน', c: 'var(--c4)' },
    { id: 'aptitude', th: 'ความถนัด (Aptitude)', c: 'var(--c5)' }
  ];
  const KIND = [
    { id: 'read', th: 'อ่านเนื้อหา', cls: 's1', c: 'var(--c1)' },
    { id: 'practice', th: 'ทำโจทย์', cls: 's2', c: 'var(--c3)' },
    { id: 'mock', th: 'สอบจำลอง', cls: 's3', c: 'var(--pri-l)' }
  ];
  const subj = (id) => SUBJ.find((s) => s.id === id) || { th: id, c: 'var(--muted)' };
  const kind = (id) => KIND.find((k) => k.id === id) || KIND[0];
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const MONF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const WD = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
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
  const thDate = (k) => { const [y, m, d] = k.split('-').map(Number); return d + ' ' + MON[m - 1] + ' ' + (y + 543); };
  const avg = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const scored = (logs) => logs.filter((l) => l.score !== '' && l.score != null && !isNaN(l.score));
  { const n = new Date(); ui.calY = n.getFullYear(); ui.calM = n.getMonth(); ui.pick = today(); }

  /* ---------- Navigation ---------- */
  const NAV = [
    { sec: 'เมนู', items: [
      { id: 'overview', th: 'ภาพรวม', i: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>' },
      { id: 'alerts', th: 'แจ้งเตือน', i: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', badge: () => upcoming(7).length },
      { id: 'log', th: 'บันทึกการอ่าน', i: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M8 7h7M8 11h5"/>' },
      { id: 'schedule', th: 'ตารางสอบ', i: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>' }
    ] },
    { sec: 'การเรียน', items: [
      { id: 'subjects', th: 'วิชาเรียน', i: '<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c3 2 9 2 12 0V9"/>' },
      { id: 'aptitude', th: 'แบบทดสอบความถนัด', i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { id: 'flash', th: 'Flash Card', i: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>' },
      { id: 'bank', th: 'คลังข้อสอบ', i: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>' }
    ] },
    { sec: 'ทั่วไป', items: [
      { id: 'settings', th: 'ตั้งค่า', i: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>' },
      { id: 'help', th: 'ช่วยเหลือ', i: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>' },
      { id: 'logout', th: 'ออกจากระบบ', out: true, i: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>' }
    ] }
  ];
  const closedSecs = {};
  function renderNav() {
    const cur = (location.hash || '#overview').slice(1);
    const q = ($('#q').value || '').trim().toLowerCase();
    $('#nav').innerHTML = NAV.map((g, gi) => {
      const items = g.items.filter((it) => !q || it.th.toLowerCase().includes(q));
      if (!items.length) return '';
      return '<button class="nav-sec' + (closedSecs[gi] && !q ? ' closed' : '') + '" data-sec="' + gi + '">' + g.sec + ic('<path d="m6 9 6 6 6-6"/>') + '</button><div class="nav-grp">' +
        items.map((it) => {
          const b = it.badge ? it.badge() : 0;
          return '<a class="nav-a' + (it.id === cur ? ' on' : '') + (it.out ? ' out' : '') + '" href="#' + it.id + '">' + ic(it.i) + '<span>' + it.th + '</span>' +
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
  $('#scrim').addEventListener('click', () => $('#side').classList.remove('open'));

  /* ---------- Derived data ---------- */
  const upcoming = (n) => { const a = today(), b = daysAgo(-n); return S.events.filter((e) => e.date >= a && e.date <= b).sort((x, y) => x.date.localeCompare(y.date)); };
  const inRange = (from, to) => S.logs.filter((l) => l.date >= from && l.date <= (to || '9999'));

  /* ---------- Cards ---------- */
  function cardReadiness() {
    const cur = avg(scored(inRange(daysAgo(29))).map((l) => +l.score));
    const prev = avg(scored(inRange(daysAgo(59), daysAgo(30))).map((l) => +l.score));
    const pct = cur == null ? 0 : Math.round(cur);
    const n = 48, on = Math.round(pct / 100 * n);
    const tag = cur == null ? ['ยังไม่มีคะแนน', 'soft'] : pct >= 80 ? ['ยอดเยี่ยม', ''] : pct >= PASS ? ['ดี', ''] : ['ต้องฝึกเพิ่ม', 'soft'];
    const diff = cur != null && prev != null ? Math.round(cur - prev) : null;
    return '<section class="card"><div class="c-head"><h2>ความพร้อมโดยรวม</h2><a class="kebab" href="#log" aria-label="ดูบันทึก">' + ic('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>') + '</a></div>' +
      '<p class="c-sub">คะแนนเฉลี่ยจากการทำโจทย์และสอบจำลองใน 30 วันล่าสุด</p>' +
      '<div class="ticks">' + Array.from({ length: n }, (_, i) => '<i' + (i < on ? ' class="on"' : '') + '></i>').join('') +
      (cur != null ? '<span class="pin" style="left:' + pct + '%"></span>' : '') + '</div>' +
      '<div class="tick-scale"><span>0%</span><span>100%</span></div>' +
      '<div class="row-end"><div><div class="big">' + pct + '%' + (diff != null ? '<span class="' + (diff >= 0 ? 'up' : 'down') + '">' + (diff >= 0 ? '↑ ' : '↓ ') + Math.abs(diff) + '%</span>' : '') + '</div><div class="lbl">ความพร้อมสอบ</div></div>' +
      '<span class="pill ' + tag[1] + '">' + tag[0] + '</span></div></section>';
  }

  function cardStatus() {
    const n = new Date(), from = dkey(new Date(n.getFullYear(), n.getMonth(), 1));
    const logs = inRange(from);
    const mins = logs.reduce((s, l) => s + (+l.minutes || 0), 0);
    const by = KIND.map((k) => ({ k, n: logs.filter((l) => l.kind === k.id).length }));
    const tot = logs.length;
    const bar = tot ? by.filter((x) => x.n).map((x) => '<span class="' + x.k.cls + '" style="flex:' + x.n + '" title="' + x.k.th + ' ' + x.n + ' ครั้ง"></span>').join('') : '<span class="s0"></span>';
    return '<section class="card"><div class="c-head"><h2>สถานะการเรียนเดือนนี้</h2><button class="kebab" data-act="add-log" aria-label="เพิ่มบันทึก">' + ic('<path d="M12 5v14M5 12h14"/>') + '</button></div>' +
      '<div class="big">' + tot + '<small>ครั้ง · ' + (Math.round(mins / 6) / 10) + ' ชม.</small></div>' +
      '<div class="stack">' + bar + '</div>' +
      '<div class="legend">' + by.map((x) => '<div><i class="sw" style="background:' + x.k.c + '"></i>' + x.k.th + '<small>' + (tot ? Math.round(x.n / tot * 100) : 0) + '%</small></div>').join('') + '</div></section>';
  }

  function cardBars() {
    const n = new Date(), months = [];
    for (let i = 7; i >= 0; i--) { const d = new Date(n.getFullYear(), n.getMonth() - i, 1); months.push({ y: d.getFullYear(), m: d.getMonth() }); }
    const vals = months.map((mo) => {
      const pre = mo.y + '-' + String(mo.m + 1).padStart(2, '0');
      const logs = S.logs.filter((l) => l.date.startsWith(pre));
      return ui.barMetric === 'score' ? avg(scored(logs).map((l) => +l.score)) : logs.reduce((s, l) => s + (+l.minutes || 0), 0) / 60;
    });
    const max = ui.barMetric === 'score' ? 100 : Math.max(1, ...vals.map((v) => v || 0));
    const fmt = (v) => v == null ? '' : ui.barMetric === 'score' ? Math.round(v) + '%' : (Math.round(v * 10) / 10) + ' ชม.';
    const last = vals[7], prev = vals[6];
    const all = ui.barMetric === 'score' ? avg(scored(S.logs).map((l) => +l.score)) : S.logs.reduce((s, l) => s + (+l.minutes || 0), 0) / 60;
    const head = ui.barMetric === 'score'
      ? '<div class="big">' + (all == null ? '–' : (Math.round(all) / 20).toFixed(2)) + '<small>/5</small>' + (last != null && prev != null ? '<span class="' + (last >= prev ? 'up' : 'down') + '">' + (last >= prev ? '↑ ' : '↓ ') + Math.abs(Math.round(last - prev)) + '%</span>' : '') + '</div>'
      : '<div class="big">' + (Math.round(all * 10) / 10) + '<small>ชม. ทั้งหมด</small></div>';
    const weak = SUBJ.filter((s) => { const a = avg(scored(S.logs.filter((l) => l.subject === s.id)).map((l) => +l.score)); return a != null && a < PASS; });
    return '<section class="card span2"><div class="c-head"><h2>' + (ui.barMetric === 'score' ? 'คะแนนเฉลี่ยรายเดือน' : 'ชั่วโมงอ่านรายเดือน') + '</h2>' +
      '<select class="sel" data-ui="barMetric"><option value="score"' + (ui.barMetric === 'score' ? ' selected' : '') + '>คะแนนเฉลี่ย</option><option value="hours"' + (ui.barMetric === 'hours' ? ' selected' : '') + '>ชั่วโมงอ่าน</option></select></div>' +
      head +
      '<div class="bars">' + vals.map((v, i) => '<div class="bar' + (i === 7 ? ' cur' : '') + '" data-tip="' + MONF[months[i].m] + ' ' + (months[i].y + 543) + '|' + (v == null ? 'ไม่มีข้อมูล' : fmt(v)) + '">' +
        (v ? '<b style="height:' + Math.max(8, v / max * 100) + '%"><em>' + fmt(v) + '</em></b>' : '') + '</div>').join('') + '</div>' +
      '<div class="bar-x">' + months.map((mo, i) => '<span' + (i === 7 ? ' class="cur"' : '') + '>' + MON[mo.m] + '</span>').join('') + '</div>' +
      '<a class="under" href="#subjects" style="text-decoration:none;color:inherit"><div><b>วิชาที่ต่ำกว่าเกณฑ์ (' + PASS + '%)</b><small>' + (weak.length ? weak.map((s) => s.th).join(', ') : 'ยังไม่มี') + '</small></div>' +
      '<span class="ic-btn" style="width:36px;height:36px">' + ic('<path d="m9 6 6 6-6 6"/>') + '</span></a></section>';
  }

  function cardArea() {
    const N = ui.areaDays, pts = [];
    for (let i = N - 1; i >= 0; i--) { const k = daysAgo(i); pts.push({ k, v: S.logs.filter((l) => l.date === k).reduce((s, l) => s + (+l.minutes || 0), 0) }); }
    const W = 640, H = 200, L = 40, B = 22, T = 10;
    const max = Math.max(60, ...pts.map((p) => p.v));
    const step = Math.ceil(max / 4 / 30) * 30, top = step * 4;
    const x = (i) => L + i * (W - L) / (N - 1), y = (v) => T + (H - T - B) * (1 - v / top);
    const P = pts.map((p, i) => [x(i), y(p.v)]);
    let d = 'M' + P[0][0] + ',' + P[0][1];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, Math.min(y(0), p1[1] + (p2[1] - p0[1]) / 6)];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, Math.min(y(0), p2[1] - (p3[1] - p1[1]) / 6)];
      d += ' C' + c1.join(',') + ' ' + c2.join(',') + ' ' + p2.join(',');
    }
    const grid = [0, 1, 2, 3, 4].map((g) => '<line class="gl" x1="' + L + '" x2="' + W + '" y1="' + y(g * step) + '" y2="' + y(g * step) + '"/><text class="yl" x="0" y="' + (y(g * step) + 4) + '">' + (g * step) + 'น.</text>').join('');
    const xl = [0, Math.floor((N - 1) / 2), N - 1].map((i) => { const [, m, dd] = pts[i].k.split('-').map(Number); return '<text class="yl" x="' + x(i) + '" y="' + (H + 2) + '" text-anchor="' + (i === 0 ? 'start' : i === N - 1 ? 'end' : 'middle') + '">' + dd + ' ' + MON[m - 1] + '</text>'; }).join('');
    const tot = pts.reduce((s, p) => s + p.v, 0);
    return '<section class="card span2"><div class="c-head"><h2>เวลาอ่านหนังสือรายวัน</h2>' +
      '<select class="sel" data-ui="areaDays">' + [7, 30, 90].map((v) => '<option value="' + v + '"' + (ui.areaDays === v ? ' selected' : '') + '>' + v + ' วันล่าสุด</option>').join('') + '</select></div>' +
      '<div class="legend" style="grid-template-columns:auto auto 1fr;gap:16px"><div><i class="sw" style="background:var(--pri)"></i>นาทีที่อ่าน</div><div class="lbl">รวม ' + (Math.round(tot / 6) / 10) + ' ชม.</div><div class="lbl">เฉลี่ย ' + Math.round(tot / N) + ' นาที/วัน</div></div>' +
      '<div class="chart" id="area" data-n="' + N + '"><svg viewBox="0 0 ' + W + ' ' + (H + 6) + '">' +
      '<defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--pri)" stop-opacity=".28"/><stop offset="1" stop-color="var(--pri)" stop-opacity="0"/></linearGradient></defs>' +
      grid + xl + '<path class="ar" d="' + d + ' L' + x(N - 1) + ',' + y(0) + ' L' + L + ',' + y(0) + 'Z"/><path class="ln" d="' + d + '" vector-effect="non-scaling-stroke"/>' +
      '<line class="cross hidden" id="cross" y1="' + T + '" y2="' + y(0) + '" vector-effect="non-scaling-stroke"/></svg></div></section>';
  }

  function cardCats() {
    const from = ui.catRange === 'week' ? daysAgo(6) : ui.catRange === 'month' ? daysAgo(29) : '0000';
    const logs = scored(inRange(from));
    return '<section class="card"><div class="c-head"><h2>ผลตามวิชา</h2><select class="sel" data-ui="catRange">' +
      [['week', 'สัปดาห์นี้'], ['month', '30 วัน'], ['all', 'ทั้งหมด']].map((o) => '<option value="' + o[0] + '"' + (ui.catRange === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
      SUBJ.map((s) => {
        const a = avg(logs.filter((l) => l.subject === s.id).map((l) => +l.score));
        const v = a == null ? 0 : Math.round(a);
        return '<div class="cat" data-tip="' + s.th + '|' + (a == null ? 'ยังไม่มีคะแนน' : v + '/100') + '"><div class="cat-t"><span>' + s.th + '</span><span>' + (a == null ? '–' : v) + '/100</span></div><div class="hbar"><b style="width:' + v + '%;--cc:' + s.c + '"></b></div></div>';
      }).join('') + (logs.length ? '' : '<p class="empty-note">ใส่คะแนนตอนบันทึก "ทำโจทย์" หรือ "สอบจำลอง" เพื่อดูผลแต่ละวิชา</p>') + '</section>';
  }

  function cardCal(full) {
    const y = ui.calY, m = ui.calM, first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
    const evs = S.events.filter((e) => e.type === ui.calTab), has = {};
    evs.forEach((e) => { has[e.date] = 1; });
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
    return '<section class="card"' + (full ? ' style="max-width:560px"' : '') + '><div class="c-head"><h2>ตารางของคุณ</h2><button class="btn-g" data-act="add-ev" style="padding:6px 12px">+ เพิ่ม</button></div>' +
      '<div class="tabs"><button data-caltab="exam"' + (ui.calTab === 'exam' ? ' class="on"' : '') + '>วันสอบ' + nb('exam') + '</button><button data-caltab="task"' + (ui.calTab === 'task' ? ' class="on"' : '') + '>งาน/นัดอ่าน' + nb('task') + '</button></div>' +
      '<div class="month-nav"><button data-cal="-1" aria-label="เดือนก่อน">' + ic('<path d="m15 6-6 6 6 6"/>') + '</button><span>' + MONF[m] + ' ' + (y + 543) + '</span><button data-cal="1" aria-label="เดือนถัดไป">' + ic('<path d="m9 6 6 6-6 6"/>') + '</button></div>' +
      '<div class="cal">' + WD.map((w) => '<div class="wd">' + w + '</div>').join('') + cells.join('') + '</div>' +
      '<div class="day-list"><h3>' + thDate(ui.pick) + '<button class="link-btn" data-act="add-ev">+ เพิ่มในวันนี้</button></h3>' +
      (list.length ? list.map((e) => '<div class="ev-row ' + e.type + '"><i></i><span>' + esc(e.title) + '</span><small class="lbl">' + (e.type === 'exam' ? 'สอบ' : 'งาน') + '</small><button data-del-ev="' + e.id + '" aria-label="ลบ">✕</button></div>').join('')
        : '<p class="empty-note" style="margin:0">ไม่มีรายการ</p>') + '</div></section>';
  }

  /* ---------- Pages ---------- */
  function pageOverview() {
    return '<div class="grid">' + cardReadiness() + cardStatus() +
      '<div class="col-r">' + cardCats() + cardCal() + '</div>' +
      cardBars() + cardArea() + '</div>';
  }

  function pageLog() {
    const rows = S.logs.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    return '<section class="card"><div class="c-head"><h2>บันทึกการอ่าน</h2><button class="btn-p" data-act="add-log">+ เพิ่มบันทึก</button></div>' +
      (rows.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>วันที่</th><th>วิชา</th><th>ประเภท</th><th>เวลา</th><th>คะแนน</th><th></th></tr></thead><tbody>' +
        rows.map((l) => '<tr><td>' + thDate(l.date) + '</td><td><i class="sw" style="background:' + subj(l.subject).c + '"></i>' + subj(l.subject).th + '</td><td>' + kind(l.kind).th + '</td><td>' + (+l.minutes || 0) + ' นาที</td><td>' + (l.score === '' || l.score == null ? '–' : l.score + '%') + '</td>' +
          '<td><button class="link-btn" data-del-log="' + l.id + '">ลบ</button></td></tr>').join('') + '</tbody></table></div>'
        : empty('ยังไม่มีบันทึก', 'บันทึกทุกครั้งที่อ่านหนังสือหรือทำโจทย์ แดชบอร์ดจะคำนวณความพร้อมให้', 'add-log', 'เพิ่มบันทึกแรก')) + '</section>';
  }

  function pageAlerts() {
    const up = upcoming(30);
    return '<section class="card"><div class="c-head"><h2>แจ้งเตือน · 30 วันข้างหน้า</h2></div>' +
      (up.length ? up.map((e) => { const dd = Math.round((new Date(e.date) - new Date(today())) / 864e5); return '<div class="ev-row ' + e.type + '"><i></i><span>' + esc(e.title) + '</span><small class="lbl">' + thDate(e.date) + ' · ' + (dd === 0 ? 'วันนี้' : 'อีก ' + dd + ' วัน') + '</small></div>'; }).join('')
        : empty('ไม่มีรายการที่ใกล้ถึง', 'เพิ่มวันสอบหรือนัดอ่านในตาราง แล้วจะแจ้งเตือนที่นี่', 'add-ev', 'เพิ่มในตาราง')) + '</section>';
  }

  const empty = (h, p, act, btn) => '<div class="empty">' + ic('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M8 15h4"/>') + '<h3>' + h + '</h3><p>' + p + '</p>' + (act ? '<button class="btn-p" data-act="' + act + '">' + btn + '</button>' : '') + '</div>';

  function pageSoon(title) {
    return '<section class="card">' + empty(title, 'ส่วนนี้ว่างอยู่ พร้อมให้เพิ่มเนื้อหาใหม่') + '</section>';
  }

  function pageSubjects() {
    return '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">' + SUBJ.map((s) => {
      const logs = S.logs.filter((l) => l.subject === s.id), a = avg(scored(logs).map((l) => +l.score));
      const mins = logs.reduce((t, l) => t + (+l.minutes || 0), 0);
      return '<section class="card"><div class="c-head"><h2><i class="sw" style="background:' + s.c + '"></i>' + s.th + '</h2></div>' +
        '<div class="big">' + (a == null ? '–' : Math.round(a) + '%') + '<small>คะแนนเฉลี่ย</small></div>' +
        '<div class="hbar" style="margin:10px 0"><b style="width:' + (a || 0) + '%;--cc:' + s.c + '"></b></div>' +
        '<div class="lbl">' + logs.length + ' ครั้ง · ' + (Math.round(mins / 6) / 10) + ' ชม.</div></section>';
    }).join('') + '</div>';
  }

  function pageSettings() {
    return '<section class="card" style="max-width:560px"><div class="c-head"><h2>ตั้งค่า</h2></div>' +
      '<div class="under" style="margin-top:0;border-top:0"><div><b>โหมดมืด</b><small>สลับธีมสว่าง / มืด</small></div><button class="btn-g" data-act="theme">สลับ</button></div>' +
      '<div class="under"><div><b>ส่งออกข้อมูล</b><small>ดาวน์โหลดบันทึกและตารางเป็นไฟล์ JSON</small></div><button class="btn-g" data-act="export">ดาวน์โหลด</button></div>' +
      '<div class="under"><div><b>ล้างข้อมูลทั้งหมด</b><small>ลบบันทึกและตารางในเครื่องนี้</small></div><button class="btn-g" data-act="wipe" style="color:var(--c4)">ล้าง</button></div></section>';
  }

  function pageHelp() {
    return '<section class="card" style="max-width:640px"><div class="c-head"><h2>ช่วยเหลือ</h2></div><div class="c-sub" style="line-height:1.8">' +
      '<b>บันทึกการอ่าน</b> — กด "เพิ่มบันทึกการอ่าน" ใส่วิชา ประเภท เวลา และคะแนน (ถ้ามี)<br>' +
      '<b>ความพร้อมโดยรวม</b> — คะแนนเฉลี่ยของบันทึกที่มีคะแนนใน 30 วันล่าสุด<br>' +
      '<b>ตารางของคุณ</b> — กดวันที่ในปฏิทิน แล้วเพิ่มวันสอบหรือนัดอ่าน รายการใน 7 วันข้างหน้าจะขึ้นที่แจ้งเตือน<br>' +
      'ข้อมูลทั้งหมดเก็บไว้ในเครื่องนี้ (localStorage)</div></section>';
  }

  const PAGES = { overview: pageOverview, log: pageLog, alerts: pageAlerts, schedule: () => cardCal(true), subjects: pageSubjects,
    aptitude: () => pageSoon('แบบทดสอบความถนัด'), flash: () => pageSoon('Flash Card'), bank: () => pageSoon('คลังข้อสอบ'),
    settings: pageSettings, help: pageHelp };

  function render() {
    let id = (location.hash || '#overview').slice(1);
    if (id === 'logout') { signOut(); return; }
    if (!PAGES[id]) id = 'overview';
    $('#view').innerHTML = PAGES[id]();
    renderNav();
    const n = upcoming(7).length;
    $('#bell-dot').classList.toggle('hidden', !n);
    const nx = upcoming(60)[0];
    $('#an-text').textContent = nx ? (nx.type === 'exam' ? 'สอบ' : 'นัด') + ': ' + nx.title + ' — ' + thDate(nx.date) : 'เริ่มบันทึกการอ่านหนังสือ แล้วแดชบอร์ดจะสรุปความพร้อมให้เอง';
    $('#an-sub').textContent = nx ? 'รายการถัดไป' : 'อัปเดตล่าสุด';
  }
  window.addEventListener('hashchange', render);

  /* ---------- Interactions ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const act = t.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'add-log') return logForm();
      if (a === 'add-ev') return evForm();
      if (a === 'theme') return setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
      if (a === 'export') return exportData();
      if (a === 'wipe') return confirmBox('ล้างข้อมูลทั้งหมด?', 'บันทึกและตารางในเครื่องนี้จะถูกลบ และกู้คืนไม่ได้', 'ล้างข้อมูล', () => { S = { logs: [], events: [] }; save(); render(); toast('ล้างข้อมูลแล้ว'); });
    }
    const th = t.closest('[data-theme]'); if (th) return setTheme(th.dataset.theme);
    const day = t.closest('[data-day]'); if (day) { ui.pick = day.dataset.day; const [y, m] = ui.pick.split('-').map(Number); ui.calY = y; ui.calM = m - 1; return render(); }
    const cal = t.closest('[data-cal]'); if (cal) { const d = new Date(ui.calY, ui.calM + +cal.dataset.cal, 1); ui.calY = d.getFullYear(); ui.calM = d.getMonth(); return render(); }
    const tab = t.closest('[data-caltab]'); if (tab) { ui.calTab = tab.dataset.caltab; return render(); }
    const de = t.closest('[data-del-ev]'); if (de) { S.events = S.events.filter((x) => x.id !== de.dataset.delEv); save(); render(); return toast('ลบแล้ว'); }
    const dl = t.closest('[data-del-log]'); if (dl) { const id = dl.dataset.delLog; return confirmBox('ลบบันทึกนี้?', '', 'ลบ', () => { S.logs = S.logs.filter((x) => x.id !== id); save(); render(); }); }
    if (t.closest('#bell')) location.hash = '#alerts';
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
      return showTip(e.clientX, e.clientY, '<b>' + thDate(k) + '</b><div><span><i class="sw" style="background:var(--pri)"></i>อ่าน</span><strong>' + v + ' นาที</strong></div>');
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
  const opts = (list, sel) => list.map((o) => '<option value="' + o.id + '"' + (o.id === sel ? ' selected' : '') + '>' + o.th + '</option>').join('');
  const acts = (ok) => '<div class="m-act"><button type="button" class="btn-g" data-x>ยกเลิก</button><button class="btn-p">' + ok + '</button></div>';

  function logForm() {
    openModal('<h3>เพิ่มบันทึกการอ่าน</h3>' +
      '<label class="fld"><span>วันที่</span><input type="date" name="date" value="' + today() + '" required></label>' +
      '<div class="two"><label class="fld"><span>วิชา</span><select name="subject">' + opts(SUBJ) + '</select></label>' +
      '<label class="fld"><span>ประเภท</span><select name="kind">' + opts(KIND) + '</select></label></div>' +
      '<div class="two"><label class="fld"><span>เวลา (นาที)</span><input type="number" name="minutes" min="1" max="1440" value="30" required></label>' +
      '<label class="fld"><span>คะแนน % (ถ้ามี)</span><input type="number" name="score" min="0" max="100" placeholder="เช่น 75"></label></div>' + acts('บันทึก'),
    (fd) => {
      const sc = fd.get('score');
      S.logs.push({ id: uid(), date: fd.get('date'), subject: fd.get('subject'), kind: fd.get('kind'), minutes: +fd.get('minutes'), score: sc === '' ? '' : Math.max(0, Math.min(100, +sc)) });
      save(); render(); toast('บันทึกแล้ว');
    });
  }

  function evForm() {
    openModal('<h3>เพิ่มในตาราง</h3>' +
      '<label class="fld"><span>ชื่อรายการ</span><input name="title" maxlength="80" placeholder="เช่น สอบ Pilot Aptitude รอบ 1" required></label>' +
      '<div class="two"><label class="fld"><span>วันที่</span><input type="date" name="date" value="' + ui.pick + '" required></label>' +
      '<label class="fld"><span>ประเภท</span><select name="type">' + opts([{ id: 'exam', th: 'วันสอบ' }, { id: 'task', th: 'งาน / นัดอ่าน' }], ui.calTab) + '</select></label></div>' + acts('เพิ่ม'),
    (fd) => {
      const title = String(fd.get('title')).trim(); if (!title) return false;
      S.events.push({ id: uid(), title, date: fd.get('date'), type: fd.get('type') });
      ui.pick = fd.get('date'); ui.calTab = fd.get('type'); const [y, m] = ui.pick.split('-').map(Number); ui.calY = y; ui.calM = m - 1;
      save(); render(); toast('เพิ่มแล้ว');
    });
  }

  function confirmBox(title, body, ok, fn) {
    openModal('<h3>' + title + '</h3>' + (body ? '<p class="c-sub">' + body + '</p>' : '') + acts(ok), () => { fn(); });
  }

  function exportData() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
    a.download = 'ohh-exam-' + today() + '.json'; a.click();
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
  let sb = null;
  function showUser(user) {
    const name = user ? ((user.user_metadata && (user.user_metadata.full_name || user.user_metadata.username)) || (user.email || '').split('@')[0]) : 'ผู้เยี่ยมชม';
    const handle = user ? '@' + ((user.user_metadata && user.user_metadata.username) || (user.email || '').split('@')[0]) : '@guest';
    $('#me-name').textContent = name;
    $('#me-handle').textContent = handle;
    $('#avatar').textContent = (name || '?').trim().charAt(0).toUpperCase();
    $('#hello').textContent = 'สวัสดี ' + name + ' ยินดีต้อนรับกลับ!';
  }
  function connect() {
    if (!window.supabase || !CFG.url) return;
    sb = window.supabase.createClient(CFG.url, CFG.key);
    sb.auth.onAuthStateChange((ev, session) => {
      const user = session && session.user;
      showUser(user);
      if (!user && ev === 'INITIAL_SESSION') {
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

  showUser(null);
  render();
  if (window.supabase) connect();
  else { const s = document.getElementById('supabase-sdk'); if (s) s.addEventListener('load', connect, { once: true }); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
