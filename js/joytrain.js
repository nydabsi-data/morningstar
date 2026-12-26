/* MORNING STAR - joystick practice (no time limit) + the on-screen sidestick, used by the lesson 'joy:' and by the timed test in js/aptitude.js.
   API: window.MSJoy.mount(root, L) fills every .nt-joy · MSJoy.build(el, L, mode) · MSJoy.stick(el, L) -> { read(), inv(), free() }
   Input: drag the stick (mouse / finger), arrow keys or W A S D, or a real USB joystick (Gamepad API). */
(function () {
  'use strict';
  const INV = 'ohh_joy_inv', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const invGet = () => { try { return localStorage.getItem(INV) === '1'; } catch (e) { return false; } };
  const invSet = (v) => { try { localStorage.setItem(INV, v ? '1' : '0'); } catch (e) { /* private */ } };
  const KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const busy = (e) => { const m = document.getElementById('modal'); return (m && !m.classList.contains('hidden')) || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, select, textarea, [contenteditable]')); };

  /* real joystick: the connected device that is pushed furthest */
  function padRead() {
    let best = null, l = [];
    try { l = Array.from((navigator.getGamepads && navigator.getGamepads()) || []); } catch (e) { /* blocked */ }
    l.forEach((g) => { if (!g || !g.connected || g.axes.length < 2) return; const x = g.axes[0] || 0, y = g.axes[1] || 0, m = Math.hypot(x, y); if (!best || m > best.m) best = { x, y, m, id: g.id }; });
    if (best) { const d = 0.06, f = (v) => Math.abs(v) < d ? 0 : clamp((v - Math.sign(v) * d) / (1 - d), -1, 1); best.x = f(best.x); best.y = f(best.y); }
    return best;
  }

  /* ---------- sidestick drawn from the pilot's seat ---------- */
  const screw = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#8C939D"/><path d="M' + (x - 3) + ' ' + (y - 2) + 'L' + (x + 3) + ' ' + (y + 2) + '" stroke="#3B4048" stroke-width="1.4"/>';
  const RINGS = [[62, 40, '#1B1E23'], [54, 34, '#2A2E35'], [46, 28, '#1B1E23'], [38, 22, '#2A2E35'], [30, 16, '#1B1E23'], [22, 11, '#2A2E35']];
  const STICK = '<svg viewBox="0 0 220 250" aria-hidden="true"><rect x="8" y="92" width="204" height="150" rx="14" fill="#5B6B7E"/><rect x="8" y="232" width="204" height="10" rx="5" fill="#46535F"/><rect x="24" y="108" width="172" height="112" rx="10" fill="#4C5A6A" stroke="#394551" stroke-width="2"/>' +
    screw(36, 120) + screw(184, 120) + screw(36, 208) + screw(184, 208) + '<g fill="#C9D3DE" font-size="9" font-weight="700" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif"><text x="52" y="105">NOSE DN</text><text x="52" y="230">NOSE UP</text></g>' +
    '<g class="jy-b">' + RINGS.map((r) => '<ellipse cx="110" cy="166" rx="' + r[0] + '" ry="' + r[1] + '" fill="' + r[2] + '" stroke="#0F1114" stroke-width="1"/>').join('') + '</g>' +
    '<g class="jy-g"><path d="M100 164L101 122H121L121 164Z" fill="#15171B"/>' +
    '<path d="M92 134C86 118 85 96 88 76C89 58 95 44 108 40C124 36 138 44 139 60C140 74 134 82 132 94C130 108 133 122 129 134C124 142 98 142 92 134Z" fill="#23262C" stroke="#0E1013" stroke-width="2"/>' +
    '<path d="M95 128C91 112 91 92 94 76C95 66 98 58 102 54C99 74 99 104 104 132Z" fill="#3A3F48"/><path d="M106 98H128M105 107H127M106 116H127M107 125H127" stroke="#121418" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M132 70C141 70 144 77 142 86C140 92 135 92 132 90Z" fill="#30353D" stroke="#0E1013" stroke-width="1.5"/>' +
    '<circle cx="113" cy="58" r="10.5" fill="#101215"/><circle cx="113" cy="57" r="8.5" fill="#D3202A"/><path d="M107 54A7 7 0 0 1 116 51" stroke="#F58A8F" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>';
  function stick(el, L) {
    el.classList.add('jy-stick'); el.innerHTML = STICK;
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', L('คันบังคับ ลากได้ทุกทิศ หรือใช้ปุ่มลูกศร', 'Sidestick: drag it any way, or use the arrow keys'));
    const g = el.querySelector('.jy-g'), rings = [...el.querySelectorAll('.jy-b ellipse')], v = { x: 0, y: 0 }, down = {}, s = { x: 0, y: 0 };
    let from = null;
    const mv = (e) => { const R = Math.min(80, el.clientWidth * 0.3); let x = (e.clientX - from[0]) / R, y = (e.clientY - from[1]) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } v.x = x; v.y = y; };
    const up = () => { from = null; v.x = v.y = 0; el.classList.remove('hold'); };
    el.addEventListener('pointerdown', (e) => { if (from) return; from = [e.clientX, e.clientY, e.pointerId]; el.classList.add('hold'); try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
    el.addEventListener('pointermove', (e) => { if (from && e.pointerId === from[2]) mv(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, (e) => { if (from && e.pointerId === from[2]) up(); }));
    return {
      key(e) { const k = KEY[e.code]; if (!k) return false; down[k] = e.type === 'keydown'; return true; },
      drop() { ['u', 'd', 'l', 'r'].forEach((k) => { down[k] = false; }); },
      /* x right +, y towards the pilot + (always the raw hand movement) */
      read(dt) {
        const p = padRead(), kx = (down.r ? 1 : 0) - (down.l ? 1 : 0), ky = (down.d ? 1 : 0) - (down.u ? 1 : 0);
        const x = clamp(v.x + kx + (p ? p.x : 0), -1, 1), y = clamp(v.y + ky + (p ? p.y : 0), -1, 1), q = Math.min(1, (dt || 0.016) * 18);
        s.x += (x - s.x) * q; s.y += (y - s.y) * q;
        g.setAttribute('transform', 'translate(' + (s.x * 20).toFixed(1) + ' ' + (s.y * 14).toFixed(1) + ') rotate(' + (s.x * 17).toFixed(1) + ' 110 166) translate(110 166) scale(1 ' + (1 + s.y * 0.1).toFixed(3) + ') translate(-110 -166)');
        rings.forEach((r, i) => r.setAttribute('transform', 'translate(' + (s.x * 3.6 * i).toFixed(1) + ' ' + (s.y * 2.4 * i).toFixed(1) + ')'));
        return { x, y, pad: p ? p.id : '' };
      }
    };
  }

  /* ---------- practice ---------- */
  function build(el, L, mode0) {
    const MODES = [
      ['hold', L('จับนิ่งที่เป้า', 'Hold still'), L('พาจุดเข้าวงแล้วค้างไว้ 2 วินาที วงจะย้ายที่ ฝึกจังหวะ "ปล่อยก่อนถึง"', 'Bring the dot into the ring and keep it there for 2 seconds. The ring then moves.')],
      ['track', L('ตามเป้า', 'Follow'), L('วงเคลื่อนตลอด ประคองจุดให้อยู่ในวง แบบเดียวกับแบบทดสอบจับเวลา', 'The ring keeps moving. Keep the dot inside, as in the timed test.')],
      ['fly', L('ประคองท่าบิน', 'Fly the attitude'), L('บังคับตามเส้นสีเขียว (Flight Director): เส้นตั้งอยู่ขวา ให้เอียงขวา · เส้นนอนอยู่บน ให้ดึงคันเข้าหาตัว จนกากบาทอยู่กลางจุดเหลือง', 'Follow the green flight director bars: bar right = roll right, bar high = pull. Centre the cross on the yellow square.')],
      ['multi', L('ตามเป้า + ตอบเลข', 'Follow + sums'), L('ประคองจุดในวง และตอบเลขที่เด้งขึ้นภายใน 10 วินาที (ปุ่ม 1–3 หรือแตะ)', 'Keep the dot in the ring and answer each sum within 10 seconds (keys 1–3 or tap).')]
    ];
    const LV = [[L('ช้า', 'Slow'), 0.55, 0.1], [L('กลาง', 'Medium'), 1, 0.25], [L('เร็ว', 'Fast'), 1.5, 0.4]];
    let mode = mode0 || 'hold', lv = 0, on = false, raf = 0, last = 0, S = null, inv = invGet();
    el.classList.add('jy');
    el.innerHTML = '<div class="jy-top"><div class="ck-seg jy-m" role="group" aria-label="' + L('แบบฝึก', 'Exercise') + '">' + MODES.map((m) => '<button type="button" data-m="' + m[0] + '">' + m[1] + '</button>').join('') + '</div>' +
      '<div class="ck-seg" role="group" aria-label="' + L('ความเร็ว', 'Speed') + '">' + LV.map((l, i) => '<button type="button" data-l="' + i + '">' + l[0] + '</button>').join('') + '</div>' +
      '<button type="button" class="gb-b jy-inv" data-a="inv">' + L('ดึงคัน = จุดขึ้น', 'Pull = dot up') + '</button></div>' +
      '<p class="jy-d"></p><div class="jy-row"><div class="jy-scr"><canvas></canvas><div class="jy-q" hidden></div><button type="button" class="btn-p jy-go">' + L('เริ่มฝึก', 'Start') + '</button></div><div class="jy-side"><div class="jy-st"></div>' +
      '<p class="jy-dev"></p></div></div><div class="jy-ft"><div class="jy-n"></div><button type="button" class="btn-g" data-a="stop" hidden>' + L('หยุดฝึก', 'Stop') + '</button></div><p class="jy-tip" aria-live="polite"></p>';
    const $ = (s) => el.querySelector(s), cv = $('canvas'), ctx = cv.getContext('2d'), st = stick($('.jy-st'), L), qb = $('.jy-q'), tip = $('.jy-tip'), nums = $('.jy-n'), dev = $('.jy-dev');
    const fresh = () => ({ el: 0, inn: 0, x: 0.5, y: 0.5, vx: 0, vy: 0, tx: 0.5, ty: 0.32, keep: 0, got: 0, ph: [0, 1, 2, 3].map(() => Math.random() * 6.28), bank: 0, pit: 0, tb: 0, tp: 0, nt: 4, tail: [], q: null, nq: 2.5, ok: 0, all: 0, ct: 0, cx: 0, cs: 0, ci: 0, sg: [0, 0], dt: 0 });
    const labels = () => {
      el.querySelectorAll('[data-m]').forEach((b) => { const y = b.dataset.m === mode; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
      el.querySelectorAll('[data-l]').forEach((b) => { const y = +b.dataset.l === lv; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
      const i = $('.jy-inv'); i.classList.toggle('on', inv); i.setAttribute('aria-pressed', inv); i.hidden = mode === 'fly';
      $('.jy-d').textContent = MODES.find((m) => m[0] === mode)[2];
    };
    const device = (id) => { const t = id ? L('ต่อจอยจริงแล้ว: ', 'Joystick connected: ') + id.replace(/\s*\(.*$/, '').slice(0, 40) : L('ลากคันบังคับ · ปุ่มลูกศรหรือ W A S D · ถ้ามีจอย USB ให้เสียบแล้วกดปุ่มบนจอยหนึ่งครั้ง', 'Drag the stick · arrows or W A S D · USB joystick: plug it in and press a button on it'); if (dev.textContent !== t) dev.textContent = t; };
    const newQ = () => { const plus = Math.random() < 0.6, a = plus ? rnd(12, 58) : rnd(35, 90), b = rnd(6, 29), r = plus ? a + b : a - b, o = [r]; while (o.length < 3) { const w = r + [-10, -2, -1, 1, 2, 10][rnd(0, 5)]; if (o.indexOf(w) < 0) o.push(w); } o.sort((p, q) => p - q);
      S.q = { r, o, till: S.el + 10 }; qb.innerHTML = '<b>' + a + (plus ? ' + ' : ' − ') + b + ' = ?</b><span>' + o.map((v, i) => '<button type="button" data-q="' + i + '">' + v + ' <kbd class="qz-key">' + (i + 1) + '</kbd></button>').join('') + '</span><i></i>'; qb.className = 'jy-q'; qb.hidden = false; };
    const ans = (i) => { if (!S || !S.q || S.q.done) return; const ok = i >= 0 && S.q.o[i] === S.q.r; S.all++; if (ok) S.ok++; S.q.done = 1; qb.classList.add(ok ? 'ok' : 'no'); if (!ok) qb.querySelector('b').textContent = qb.querySelector('b').textContent.replace('?', S.q.r); S.nq = S.el + (ok ? 1.2 : 2.5) + Math.random() * 2; S.qh = S.el + (ok ? 0.6 : 1.8); };
    const num = (t, v) => '<span>' + t + ' <b>' + v + '</b></span>';
    function show() {
      const p = S && S.el > 0.2 ? Math.round(S.inn / S.el * 100) : 0, t = S ? Math.floor(S.el) : 0;
      nums.innerHTML = num(mode === 'fly' ? L('ตรงเป้า', 'On target') : L('อยู่ในวง', 'In the ring'), p + '%') + (mode === 'hold' ? num(L('เก็บเป้าได้', 'Rings held'), S ? S.got : 0) : '') + (mode === 'multi' ? num(L('เลขถูก', 'Sums right'), S ? S.ok + '/' + S.all : '0/0') : '') + num(L('ฝึกไป', 'Practised'), Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'));
    }
    /* what to do better, from the last 4 seconds */
    function coach() {
      const f = S.ci / 4, push = S.cs / 4; let t;
      if (f > 0.8) t = lv < 2 ? L('นิ่งดีมาก ถ้าทำได้ต่อเนื่อง ลองเพิ่มความเร็ว', 'Very steady. If you can keep it, go one speed up.') : L('นิ่งดีมากที่ความเร็วสูงสุด', 'Very steady at top speed.');
      else if (S.cx >= 3 && push > 0.35) t = L('แก้แรงไป เลยเป้าไปมา: ดันแค่ครึ่งคัน แล้วปล่อยก่อนถึง', 'Over-correcting: use half the travel and let go before you arrive.');
      else if (push < 0.12) t = mode === 'fly' ? L('ยังไม่ได้แก้: ขยับคันไปหาเส้นสีเขียวเบา ๆ', 'Move the stick gently towards the green bars.') : L('จุดห่างเป้าแล้วยังไม่ได้แก้: แตะคันไปทางเป้าเบา ๆ', 'The dot is drifting: nudge the stick towards the ring.');
      else t = mode === 'fly' ? L('ใกล้ถึงแล้วค่อย ๆ ปล่อยคันกลับกลาง ท่าบินจะค้างไว้ให้', 'Ease the stick back to centre as the bars meet. The attitude stays.') : L('ปล่อยคันก่อนถึงเป้า ให้แรงเฉื่อยพาเข้าไป', 'Let go before the ring and let the dot glide in.');
      tip.textContent = t; S.ct = S.cx = S.cs = S.ci = 0;
    }
    function sim(dt) {
      const c = st.read(dt), sp = LV[lv][1], wind = LV[lv][2]; device(c.pad); S.el += dt; let hit, ex, ey;
      if (mode === 'fly') {
        if (S.el > S.nt) { S.nt = S.el + 11 / sp; S.tb = [-25, -15, 0, 15, 25][rnd(0, 4)]; S.tp = [-4, 0, 3, 6, 10][rnd(0, 4)]; }
        S.dt += dt; const w = wind * 14;
        S.bank = clamp(S.bank + (c.x * 34 + w * (Math.sin(S.el * 0.9 + S.ph[0]) + 0.6 * Math.sin(S.el * 2.1 + S.ph[1]))) * dt, -60, 60);
        S.pit = clamp(S.pit + (c.y * 9 + w * 0.3 * (Math.sin(S.el * 0.7 + S.ph[2]) + 0.6 * Math.sin(S.el * 1.7 + S.ph[3]))) * dt, -20, 25);
        const k = Math.min(1, dt * 1.6 * sp); S.fb = (S.fb || 0) + (S.tb - (S.fb || 0)) * k; S.fp = (S.fp || 0) + (S.tp - (S.fp || 0)) * k;
        ex = S.bank - S.fb; ey = S.pit - S.fp; hit = Math.abs(ex) < 4 && Math.abs(ey) < 1.8;
      } else {
        const W = cv.clientWidth, H = cv.clientHeight, e = S.el * sp, p = S.ph, y = inv ? -c.y : c.y;
        if (mode !== 'hold') { S.tx = 0.5 + 0.30 * Math.sin(e * 0.53 + p[0]) + 0.10 * Math.sin(e * 1.37 + p[1]); S.ty = 0.5 + 0.26 * Math.sin(e * 0.41 + p[2]) + 0.10 * Math.sin(e * 1.13 + p[3]); }
        S.vx = (S.vx + (c.x + wind * Math.sin(S.el * 0.37 + p[1])) * 1.5 * dt) * Math.exp(-1.6 * dt); S.vy = (S.vy + (y + wind * Math.cos(S.el * 0.29 + p[2])) * 1.5 * dt) * Math.exp(-1.6 * dt);
        S.x += S.vx * dt; S.y += S.vy * dt;
        if (S.x < 0.02 || S.x > 0.98) { S.x = clamp(S.x, 0.02, 0.98); S.vx *= -0.4; } if (S.y < 0.03 || S.y > 0.97) { S.y = clamp(S.y, 0.03, 0.97); S.vy *= -0.4; }
        ex = S.x - S.tx; ey = S.y - S.ty; hit = Math.hypot(ex * W, ey * H) < ring(W, H);
        S.tail.push([S.x, S.y, S.el]); while (S.tail.length && S.el - S.tail[0][2] > 1.4) S.tail.shift();
        if (mode === 'hold') { S.keep = hit ? S.keep + dt : Math.max(0, S.keep - dt * 2); if (S.keep >= 2) { S.got++; S.keep = 0; const ox = S.tx, oy = S.ty; do { S.tx = 0.12 + Math.random() * 0.76; S.ty = 0.16 + Math.random() * 0.68; } while (Math.hypot(S.tx - ox, S.ty - oy) < 0.3); } }
      }
      if (hit) { S.inn += dt; S.ci += dt; }
      [ex, ey].forEach((v, i) => { const g = Math.sign(v); if (g && S.sg[i] && g !== S.sg[i] && !hit) S.cx++; if (g) S.sg[i] = g; });
      S.cs += Math.max(Math.abs(c.x), Math.abs(c.y)) * dt; S.ct += dt; if (S.ct >= 4) coach();
      if (mode === 'multi') { if (S.q && !S.q.done) { qb.querySelector('i').style.width = Math.max(0, (S.q.till - S.el) * 10) + '%'; if (S.el > S.q.till) ans(-1); } if (S.q && S.q.done && S.el > S.qh) { S.q = null; qb.hidden = true; } if (!S.q && S.el > S.nq) newQ(); }
      S.hit = hit;
    }
    const ring = (W, H) => Math.max(28, Math.min(W, H) * (mode === 'hold' ? 0.1 : 0.12));
    function draw() {
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const s = S || fresh(); if (mode === 'fly') return adi(W, H, s);
      ctx.fillStyle = '#10161D'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#22303C'; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = W / 2 % 36; x < W; x += 36) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } for (let y = H / 2 % 36; y < H; y += 36) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
      const R = ring(W, H), col = s.hit ? '#3DDC84' : '#FF9F2E', X = s.tx * W, Y = s.ty * H;
      ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); ctx.globalAlpha = 0.16; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X - 6, Y); ctx.lineTo(X + 6, Y); ctx.moveTo(X, Y - 6); ctx.lineTo(X, Y + 6); ctx.lineWidth = 1.5; ctx.stroke();
      if (mode === 'hold' && s.keep > 0) { ctx.beginPath(); ctx.arc(X, Y, R + 7, -1.571, -1.571 + 6.283 * s.keep / 2); ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); }
      if (s.tail.length > 1) { ctx.lineWidth = 2; ctx.strokeStyle = '#7FB4DA'; ctx.globalAlpha = 0.55; ctx.beginPath(); s.tail.forEach((p, i) => (i ? ctx.lineTo(p[0] * W, p[1] * H) : ctx.moveTo(p[0] * W, p[1] * H))); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, 8, 0, 6.283); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    }
    function adi(W, H, s) {
      const cx = W / 2, cy = H / 2, k = H / 44, D = Math.PI / 180, B = W + H;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-s.bank * D); ctx.translate(0, s.pit * k);
      ctx.fillStyle = '#2F8FD6'; ctx.fillRect(-B, -B * 2, B * 2, B * 2); ctx.fillStyle = '#7A4B25'; ctx.fillRect(-B, 0, B * 2, B * 2); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-B, -1.25, B * 2, 2.5);
      ctx.font = '600 12px Helvetica Neue, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
      for (let a = -20; a <= 30; a += 2.5) { if (!a) continue; const w = a % 10 === 0 ? 44 : a % 5 === 0 ? 24 : 12, y = -a * k; if (Math.abs(y - s.pit * -k) > H * 0.34) continue; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.stroke(); if (a % 10 === 0) { ctx.fillText(Math.abs(a), -w - 14, y); ctx.fillText(Math.abs(a), w + 14, y); } }
      ctx.restore();
      const R = H * 0.43; ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
      [-45, -30, -20, -10, 10, 20, 30, 45].forEach((a) => { const l = Math.abs(a) >= 30 ? 14 : 8; ctx.save(); ctx.rotate(a * D); ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(0, -R - l); ctx.stroke(); ctx.restore(); });
      ctx.fillStyle = '#FFD21F'; ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(-8, -R - 13); ctx.lineTo(8, -R - 13); ctx.fill();
      ctx.rotate(-s.bank * D); ctx.strokeStyle = '#FFD21F'; ctx.beginPath(); ctx.moveTo(0, -R + 2); ctx.lineTo(-8, -R + 15); ctx.lineTo(8, -R + 15); ctx.closePath(); ctx.stroke(); ctx.restore();
      /* fixed aircraft symbol */
      ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#000000'; ctx.strokeStyle = '#FFD21F'; ctx.lineWidth = 2.5;
      [-1, 1].forEach((m) => { ctx.beginPath(); ctx.moveTo(m * 112, -4); ctx.lineTo(m * 58, -4); ctx.lineTo(m * 58, 18); ctx.lineTo(m * 66, 18); ctx.lineTo(m * 66, 4); ctx.lineTo(m * 112, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
      /* flight director */
      const fx = clamp(((s.fb || 0) - s.bank) * 3.2, -96, 96), fy = clamp((s.pit - (s.fp || 0)) * k * 1.4, -H * 0.3, H * 0.3);
      ctx.strokeStyle = s.hit ? '#5CFF9A' : '#22D35E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, -62); ctx.lineTo(fx, 62); ctx.moveTo(-62, fy); ctx.lineTo(62, fy); ctx.stroke(); ctx.restore();
      const n = (v, a, b, z) => Math.round(Math.abs(v)) ? (v > 0 ? a : b) + ' ' + Math.round(Math.abs(v)) + '°' : z, tx = L('เป้า: ', 'Target: ') + n(s.tb, L('เอียงขวา', 'right'), L('เอียงซ้าย', 'left'), L('ปีกระดับ', 'wings level')) + ' · ' + n(s.tp, L('เชิดหัว', 'nose up'), L('กดหัว', 'nose down'), L('หัวระดับ', 'pitch 0'));
      ctx.font = '600 13px Noto Sans Thai, Helvetica Neue, Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const w = ctx.measureText(tx).width; ctx.fillStyle = '#10161D'; ctx.fillRect(8, H - 34, w + 20, 26); ctx.fillStyle = '#FFFFFF'; ctx.fillText(tx, 18, H - 20);
    }
    let sh = 0;
    const loop = (now) => {
      if (!on) return; if (!el.isConnected) { stop(); return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; if (dt) sim(dt); draw(); if (now - sh > 200) { sh = now; show(); }
      raf = requestAnimationFrame(loop);
    };
    /* while practising, the arrows belong to the stick (not to the page) and Space does not open the next lesson */
    const keys = (e) => {
      if (!on || !el.isConnected) { if (!el.isConnected) stop(); return; } if (busy(e)) return;
      const q = /^(?:Digit|Numpad)([1-3])$/.exec(e.code);
      if (st.key(e) || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); } else if (e.type === 'keydown' && e.code === 'Escape') { e.stopPropagation(); stop(); } else if (e.type === 'keydown' && q && mode === 'multi') { e.preventDefault(); e.stopPropagation(); ans(q[1] - 1); }
    };
    const away = () => { if (document.hidden || !document.hasFocus()) stop(true); };
    const io = window.IntersectionObserver ? new IntersectionObserver((l) => { if (on && !l[l.length - 1].isIntersecting) stop(); }) : null;
    function start() {
      if (on) return; if (!S || S.mode !== mode) S = fresh(); S.mode = mode; on = true; last = 0; tip.textContent = ''; $('.jy-go').hidden = true; $('[data-a="stop"]').hidden = false;
      if (document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
      window.addEventListener('keydown', keys, true); window.addEventListener('keyup', keys, true); document.addEventListener('visibilitychange', away); window.addEventListener('blur', drop); if (io) io.observe($('.jy-scr')); raf = requestAnimationFrame(loop);
    }
    const drop = () => st.drop();
    function stop() {
      if (!on) return; on = false; cancelAnimationFrame(raf); st.drop(); window.removeEventListener('keydown', keys, true); window.removeEventListener('keyup', keys, true); document.removeEventListener('visibilitychange', away); window.removeEventListener('blur', drop); if (io) io.disconnect();
      const g = $('.jy-go'); g.hidden = false; g.textContent = L('ฝึกต่อ', 'Continue'); $('[data-a="stop"]').hidden = true; show();
    }
    const reset = () => { stop(); S = null; qb.hidden = true; tip.textContent = ''; $('.jy-go').textContent = L('เริ่มฝึก', 'Start'); labels(); show(); draw(); };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('jy-go')) start(); else if (b.dataset.m) { mode = b.dataset.m; reset(); } else if (b.dataset.l) { lv = +b.dataset.l; reset(); } else if (b.dataset.q) { ans(+b.dataset.q); b.blur(); } else if (b.dataset.a === 'stop') stop(); else if (b.dataset.a === 'inv') { inv = !inv; invSet(inv); labels(); b.blur(); }
    });
    if (window.ResizeObserver) new ResizeObserver(() => { if (!on) draw(); }).observe(cv);
    window.addEventListener('gamepadconnected', () => { if (el.isConnected && !on) { const p = padRead(); device(p ? p.id : ''); } });
    device(''); labels(); show(); draw();
    el.jy = { start, stop, step: (dt) => { sim(dt); draw(); show(); }, state: () => S, on: () => on, set: (o) => Object.assign(S, o) };
  }
  window.MSJoy = { mount: (root, L) => root.querySelectorAll('.nt-joy').forEach((el) => { if (!el.dataset.on) { el.dataset.on = '1'; build(el, L); } }), build, stick, invGet, invSet };
})();
