/* MORNING STAR - pilot multitasking from easy to hard (lesson 'mtask:'): fly, monitor, radio, fuel, then an engine fire.
   API: window.MSMulti.mount(root, L). Uses MSJoy.stick (js/joytrain.js). Progress stays on this device: localStorage 'ohh_mt1'. */
(function () {
  'use strict';
  const KEY = 'ohh_mt1', rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[rnd(0, a.length - 1)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), p3 = (n) => String(n).padStart(3, '0');
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* f fly · g gauges · r radio · u fuel · x engine fire; sp = speed of events */
  const LV = [
    { t: ['บินอย่างเดียว', 'Fly only'], on: 'f', s: 45, sp: 0.8, w: ['งานเดียวก่อน ให้มือจำจังหวะ จะได้เหลือสมองไว้ทำงานอื่น', 'One task first, so your hand learns the rhythm and your head stays free.'] },
    { t: ['บิน + เฝ้าเครื่องวัด', 'Fly + monitor'], on: 'fg', s: 60, sp: 0.8, w: ['เริ่มสลับสายตา: ท่าบิน → เครื่องวัด → กลับมาท่าบิน', 'Start scanning: attitude → gauges → back to attitude.'] },
    { t: ['เฝ้าเครื่องวัด + วิทยุ', 'Monitor + radio'], on: 'gr', s: 60, sp: 0.8, w: ['Autopilot บินให้ ฝึกฟังพร้อมเฝ้าหน้าจอ และแยกว่าเรียกเราหรือเรียกลำอื่น', 'The autopilot flies. Listen while you watch, and tell your callsign from others.'] },
    { t: ['บิน + วิทยุ', 'Fly + radio'], on: 'fr', s: 60, sp: 0.9, w: ['คุมท่าบินให้นิ่งก่อน แล้วจึงอ่านและตอบ (Aviate ก่อน Communicate)', 'Settle the attitude first, then read and answer.'] },
    { t: ['บิน + เครื่องวัด + วิทยุ', 'Fly + monitor + radio'], on: 'fgr', s: 75, sp: 1, w: ['สามงานพร้อมกัน เหมือนช่วงไต่ระดับหลังขึ้นบิน', 'Three at once, like the climb after take-off.'] },
    { t: ['เพิ่มสมดุลเชื้อเพลิง', 'Add fuel balance'], on: 'fgru', s: 75, sp: 1, w: ['เปิด CROSSFEED แล้วต้องจำกลับมาปิด: งานที่นักบินลืมบ่อยที่สุดคืองานที่ทำค้างไว้', 'Open the crossfeed, then remember to close it: tasks left half-done are the easiest to forget.'] },
    { t: ['4 งาน งานถี่', 'Four tasks, busy'], on: 'fgru', s: 90, sp: 1.45, w: ['เหตุเข้ามาถี่ขึ้นและเรียกลำอื่นบ่อยขึ้น เหมือนช่วงเข้าใกล้สนามบิน', 'Events come faster and more calls are for others, like an approach.'] },
    { t: ['4 งาน + ไฟไหม้เครื่องยนต์', 'Four tasks + engine fire'], on: 'fgrux', s: 90, sp: 1.2, w: ['ไฟเตือนมาเมื่อไรไม่บอก กดตามลำดับ: THRUST LEVER IDLE → ENG MASTER OFF → FIRE P/B PUSH แต่ห้ามเลิกบิน', 'The fire comes without notice. In order: THRUST LEVER IDLE → ENG MASTER OFF → FIRE P/B PUSH. Never stop flying.'] }
  ];
  const TN = { f: ['ท่าบิน', 'Flying'], g: ['เครื่องวัด', 'Gauges'], r: ['วิทยุ', 'Radio'], u: ['เชื้อเพลิง', 'Fuel'], x: ['ไฟไหม้', 'Fire'] };
  const GN = ['N1', 'EGT', 'OIL', 'VIB'], ME = 'STAR 214', OTH = ['STAR 241', 'STAR 412', 'SKY 214', 'STAR 224'], FIRE = ['THRUST LEVER IDLE', 'ENG MASTER OFF', 'FIRE P/B PUSH'];
  const say = (t) => t.replace(/\d/g, (d) => ' ' + ['zero', 'one', 'two', 'tree', 'four', 'fife', 'six', 'seven', 'eight', 'niner'][d]);
  function call() {
    const k = rnd(0, 3), h = rnd(1, 36) * 10, a = rnd(3, 11) * 1000, s = rnd(16, 28) * 10, f = '1' + rnd(18, 35) + '.' + pick(['1', '3', '5', '7', '9']), q = [1, 2, 3, 4].map(() => rnd(0, 7)).join(''), tw = (x) => { const c = String(x).split(''), i = rnd(0, c.length - 2); [c[i], c[i + 1]] = [c[i + 1], c[i]]; return c.join(''); };
    const M = [[(H, A) => 'turn heading ' + p3(H) + ', climb ' + A + ' ft', [h, a], [[(h + 170) % 360 + 10, a], [h, a + 1000], [h % 360 + 10, a - 1000 || 2000]]], [(S, A) => 'speed ' + S + ' knots, descend ' + A + ' ft', [s, a], [[s + 20, a], [s, a + 1000], [s - 10, a - 1000 || 2000]]], [(F) => 'contact approach ' + F, [f], [[tw(f.slice(0, 3)) + f.slice(3)], ['1' + rnd(18, 35) + f.slice(3)], [f.slice(0, -1) + (f.slice(-1) === '9' ? '1' : +f.slice(-1) + 2)]]], [(Q) => 'squawk ' + Q, [q], [[tw(q)], [q.slice(0, 3) + (+q[3] + 1) % 8], [(+q[0] + 1) % 8 + q.slice(1)]]]][k];
    const ok = M[0](...M[1]), bad = [...new Set(shuffle(M[2]).map((v) => M[0](...v)))].filter((x) => x !== ok).slice(0, 2); if (bad.length < 2) return call(); return { ok, o: shuffle([ok].concat(bad)) };
  }

  function build(el, L) {
    const T = (a) => L(a[0], a[1]); let D, k, S = null, raf = 0, last = 0, voice = false;
    try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* none */ } if (!D || !D.s || D.s.length !== LV.length) D = { s: LV.map(() => ({})) };
    k = D.s.findIndex((s) => !s.ok); if (k < 0) k = LV.length - 1;
    el.classList.add('mt');
    el.innerHTML = '<div class="mm-list mt-list" role="group" aria-label="' + L('ระดับ', 'Levels') + '"></div><div class="mt-h"></div><div class="mt-deck"><div class="mt-3d" hidden><div class="mt-drag"></div><p class="mt-lab"></p></div><section class="mt-p mt-fly" data-t="f"><h5>1 ' + L('ท่าบิน', 'Attitude') + ' <kbd>← ↑ ↓ →</kbd></h5><svg class="mt-adi" viewBox="-100 -75 200 150" role="img" aria-label="' + L('เส้นขอบฟ้า', 'Artificial horizon') + '"><g class="hz"><rect x="-300" y="-400" width="600" height="400" fill="#2F8FD6"/><rect x="-300" y="0" width="600" height="400" fill="#7A4B25"/><path d="M-300 0H300" stroke="#fff" stroke-width="2"/><path d="M-22 -30H22M-12 -15H12M-12 15H12M-22 30H22" stroke="#fff" stroke-width="1.5"/></g><path d="M-62 0H-26V9M62 0H26V9" fill="none" stroke="#FFD21F" stroke-width="5"/><rect x="-3.500" y="-3.500" width="7" height="7" fill="#FFD21F"/><path d="M-9 -70H9L0 -58Z" fill="#FFD21F"/></svg><p class="mt-ap">AUTOPILOT ON</p></section>' +
      '<section class="mt-p mt-st" data-t="f"><div></div></section>' +
      '<section class="mt-p" data-t="g"><h5>2 ' + L('เครื่องวัด: เข้าเขตแดงให้กดเลขนั้น', 'Gauges: press the one in the red') + '</h5><div class="mt-gs">' + GN.map((n, i) => '<button type="button" data-g="' + i + '"><span class="mt-g"><i></i></span><small>' + n + '</small><kbd>' + (i + 1) + '</kbd></button>').join('') + '</div></section>' +
      '<section class="mt-p mt-r" data-t="r"><h5>3 ' + L('วิทยุ: เราคือ', 'Radio: you are') + ' ' + ME + '</h5><p class="mt-msg"></p><div class="mt-ro"></div></section>' +
      '<section class="mt-p" data-t="u"><h5>4 ' + L('เชื้อเพลิงซ้าย–ขวา: อย่าให้ต่างเกิน 400 kg', 'Fuel left–right: keep within 400 kg') + '</h5><div class="mt-u"><span>L</span><div class="mt-ub"><i></i></div><span>R</span></div><div class="mt-uf"><b></b><button type="button" class="mt-x" data-a="x">CROSSFEED <em></em> <kbd>Space</kbd></button></div></section>' +
      '<section class="mt-p mt-f" data-t="x" hidden><h5>ENG 1 FIRE</h5><div class="mt-fo"></div></section><div class="mt-over"></div></div><div class="mt-bar"><i></i></div><div class="mm-foot"></div>';
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], over = $('.mt-over'), foot = $('.mm-foot'), hz = $('.hz'), flat = window.MSJoy.stick($('.mt-st > div'), L); let st = flat, deck = null, dk = 0;
    const gs = $$('[data-g]'), nd = $$('.mt-g i'), msg = $('.mt-msg'), ro = $('.mt-ro'), fx = $('.mt-f'), ub = $('.mt-ub i'), un = $('.mt-uf b'), xb = $('.mt-x'), bar = $('.mt-bar i');
    const btn = (a, t, p) => '<button type="button" class="' + (p ? 'btn-p' : 'btn-g') + '" data-a="' + a + '">' + t + '</button>', has = (c) => LV[k].on.includes(c);
    const flash = (n, ok) => { n.classList.remove('fl-ok', 'fl-bad'); void n.offsetWidth; n.classList.add(ok ? 'fl-ok' : 'fl-bad'); };
    function list() {
      $('.mt-list').innerHTML = LV.map((q, i) => '<button type="button" data-k="' + i + '" class="' + (i === k ? 'on ' : '') + (D.s[i].ok ? 'ok' : '') + '" aria-pressed="' + (i === k) + '"><i>' + (D.s[i].ok ? '✓' : i + 1) + '</i><span>' + T(q.t) + '</span></button>').join('');
      $('.mt-h').innerHTML = '<h4>' + L('ระดับ ', 'Level ') + (k + 1) + ' · ' + T(LV[k].t) + '</h4><p>' + T(LV[k].w) + '</p>';
      $$('.mt-deck [data-t]').forEach((p) => { p.classList.toggle('away', !has(p.dataset.t)); }); fx.hidden = true; el.classList.toggle('ap', !has('f'));
    }
    function idle() { stop(); S = null; list(); paint(); msg.textContent = L('รอเรียก', 'Stand by'); ro.innerHTML = ''; over.hidden = false; const s = D.s[k];
      over.innerHTML = '<div><b>' + LV[k].on.length + ' ' + L('งาน · ', 'tasks · ') + LV[k].s + L(' วินาที', ' seconds') + '</b><span>' + LV[k].on.split('').map((c) => T(TN[c])).join(' + ') + '</span>' + (s.best != null ? '<small>' + L('ดีที่สุด ', 'Best ') + s.best + '%</small>' : '') + btn('go', L('เริ่ม', 'Start'), 1) + '</div>';
      foot.innerHTML = btn('voice', L('เสียงวิทยุ: ', 'Radio voice: ') + (voice ? L('เปิด', 'on') : L('ปิด', 'off'))); }
    function go() {
      stop(); list(); const q = LV[k]; over.hidden = true; over.innerHTML = ''; ro.innerHTML = ''; msg.textContent = L('รอเรียก', 'Stand by');
      S = { el: 0, q, sp: q.sp, bank: 0, pit: 0, ph: [0, 1, 2, 3].map(() => Math.random() * 6.28), fin: 0, g: [50, 50, 50, 50].map((v) => ({ v: v + rnd(-6, 6), ph: Math.random() * 6 })), gb: -1, gn: 4, gh: 0, gm: 0, gf: 0, gt: [], gr: [], rn: q.on.includes('r') ? 3 : 1e9, r: null, rk: 0, rt: 0, d: 0, dir: pick([-1, 1]), x: false, uin: 0, xt: q.on.includes('x') ? rnd(28, 45) : 1e9, x0: null, xs: 0, xb: 0, away: 0, mx: 0 };
      foot.innerHTML = btn('quit', L('หยุด', 'Stop') + ' <kbd class="qz-key">Esc</kbd>'); window.addEventListener('keydown', keyh, true); window.addEventListener('keyup', keyh, true); document.addEventListener('visibilitychange', hid); window.addEventListener('blur', drop); last = 0; S.live = true; raf = requestAnimationFrame(loop);
    }
    const drop = () => st.drop(), hid = () => { if (document.hidden && S && S.live) idle(); };
    function stop() { cancelAnimationFrame(raf); if (S) S.live = false; st.drop(); window.removeEventListener('keydown', keyh, true); window.removeEventListener('keyup', keyh, true); document.removeEventListener('visibilitychange', hid); window.removeEventListener('blur', drop); try { if (voice) window.speechSynthesis.cancel(); } catch (e) { /* none */ } }
    const loop = (now) => { if (!S || !S.live) return; if (!el.isConnected) { stop(); return; } const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; step(dt); if (S && S.live) raf = requestAnimationFrame(loop); };
    function step(dt) {
      const s = S, c = st.read(dt); cx = c; dk = dt; s.el += dt;
      if (has('f')) {
        const w = 9 + 5 * s.sp; s.bank = clamp(s.bank + (c.x * 42 + w * (Math.sin(s.el * 0.63 + s.ph[0]) + 0.7 * Math.sin(s.el * 1.7 + s.ph[1]))) * dt, -60, 60); s.pit = clamp(s.pit + (c.y * 16 + w * 0.35 * (Math.sin(s.el * 0.5 + s.ph[2]) + 0.7 * Math.sin(s.el * 1.4 + s.ph[3]))) * dt, -25, 25);
        s.hit = Math.abs(s.bank) < 8 && Math.abs(s.pit) < 4; if (s.hit) { s.fin += dt; s.away = 0; } else { s.away += dt; s.mx = Math.max(s.mx, s.away); }
      }
      if (has('g')) {
        if (s.gb < 0 && s.el > s.gn) { s.gb = rnd(0, 3); s.gs = s.el; s.gd = pick([-1, 1]); s.gw = !!s.r; }
        s.g.forEach((g, i) => { const to = i === s.gb ? 50 + s.gd * 44 : 50 + 9 * Math.sin(s.el * 0.7 + g.ph); g.v += (to - g.v) * Math.min(1, dt * (i === s.gb ? 2.4 : 3)); });
        if (s.gb >= 0 && s.el - s.gs > 6.5) { s.gm++; flash(gs[s.gb], false); fixG(); }
      }
      if (has('r')) {
        if (!s.r && s.el > s.rn && s.el < s.q.s - 7) { const m = call(), us = Math.random() > (s.sp > 1.3 ? 0.42 : 0.28), cs = us ? ME : pick(OTH); s.r = { m, us, at: s.el, cs }; s.rt++; msg.innerHTML = '<b>' + cs + '</b>, ' + m.ok; msg.className = 'mt-msg new'; ro.innerHTML = m.o.map((x, i) => '<button type="button" data-r="' + i + '"><kbd>' + 'QWE'[i] + '</kbd> ' + x + '</button>').join('') + '<button type="button" data-r="3"><kbd>R</kbd> ' + L('ไม่ใช่เรา', 'Not for us') + '</button>'; ro.classList.add('wait');
          if (voice) try { const u = new SpeechSynthesisUtterance(say(cs + ', ' + m.ok.replace(' ft', ' feet'))); u.lang = 'en-US'; u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) { /* none */ } }
        if (s.r) { const a = s.el - s.r.at; if (a > 4.5 && ro.classList.contains('wait')) { ro.classList.remove('wait'); msg.className = 'mt-msg'; msg.textContent = L('ตอบทวนคำสั่งที่ได้ยิน', 'Read back what you were told'); } if (a > 13) ansR(-1); }
      }
      if (has('u')) { s.d = clamp(s.d + (s.x ? -s.dir * 62 : s.dir * 26) * s.sp * dt, -1000, 1000); if (Math.abs(s.d) < 400) s.uin += dt; if (!s.x && Math.abs(s.d) < 30 && Math.random() < dt * 0.2) s.dir = -s.dir; }
      if (s.el > s.xt && !s.x0) { s.x0 = s.el; fx.hidden = false; fx.classList.remove('away'); $('.mt-fo').innerHTML = shuffle(FIRE.slice()).map((x, i) => '<button type="button" data-f="' + FIRE.indexOf(x) + '"><kbd>' + 'ZXC'[i] + '</kbd> ' + x + '</button>').join(''); }
      paint(); if (s.el >= s.q.s) finish();
    }
    const fixG = () => { S.gb = -1; S.gn = S.el + (2.5 + Math.random() * 5) / S.sp; };
    function hitG(i) { if (!S || !S.live || !has('g')) return; if (i === S.gb && Math.abs(S.g[i].v - 50) > 26) { S.gh++; (S.gw ? S.gr : S.gt).push(S.el - S.gs); flash(gs[i], true); fixG(); } else { S.gf++; flash(gs[i], false); } }
    function ansR(i) { if (!S || !S.r || (i >= 0 && ro.classList.contains('wait'))) return; const r = S.r, ok = r.us ? r.m.o[i] === r.m.ok : i === 3; if (ok) S.rk++; flash($('.mt-r'), ok); msg.className = 'mt-msg'; msg.textContent = ok ? L('ถูกต้อง', 'Correct') : r.us ? L('ที่ถูก: ', 'It was: ') + r.m.ok : L('นั่นเรียก ', 'That was for ') + r.cs; ro.innerHTML = ''; S.r = null; S.rn = S.el + (4 + Math.random() * 5) / S.sp; }
    const cross = () => { if (S && S.live && has('u')) S.x = !S.x; };
    function fireP(i) { if (!S || !S.x0 || S.xs > 2) return; const b = $('[data-f="' + i + '"]'); if (i === S.xs) { S.xs++; b.disabled = true; b.classList.add('done'); if (S.xs === 3) { S.xe = S.el; fx.classList.add('fin'); } } else { S.xb++; flash(b, false); } }
    function paint() {
      const s = S || { bank: 0, pit: 0, g: [50, 50, 50, 50].map((v) => ({ v })), d: 0, el: 0, hit: true };
      hz.setAttribute('transform', 'rotate(' + (-s.bank).toFixed(1) + ') translate(0 ' + (s.pit * 3).toFixed(1) + ')'); $('.mt-fly').classList.toggle('warn', !!S && has('f') && !s.hit);
      nd.forEach((n, i) => { n.style.transform = 'rotate(' + ((clamp(s.g[i].v, 0, 100) - 50) * 2.5).toFixed(1) + 'deg)'; gs[i].classList.toggle('red', Math.abs(s.g[i].v - 50) > 30); });
      ub.style.left = clamp(50 + s.d / 20, 2, 98) + '%'; un.textContent = Math.abs(Math.round(s.d / 10) * 10) + ' kg'; un.parentNode.parentNode.classList.toggle('warn', Math.abs(s.d) >= 400); xb.classList.toggle('on', !!s.x); xb.querySelector('em').textContent = s.x ? 'OPEN' : 'CLOSED'; bar.style.width = (S ? s.el / LV[k].s * 100 : 0) + '%'; if (S && s.x0 && s.xs === 3 && s.el - s.xe > 1.5) fx.hidden = true; if (typeof show3 === 'function') show3(dk); dk = 0;
    }
    /* 3D flight deck (js/flydeck.js) in place of the flat picture; without WebGL or network the flat one stays */
    const show3 = (dt) => { if (!deck) return; const s = S && !S.end ? S : { bank: 0, pit: 0, el: 0 }; deck.draw({ bank: s.bank, pit: s.pit, x: cx.x, y: cx.y, dt: dt || 0, ok: !has('f') || s.hit !== false, ap: !has('f'), caut: S && S.live && (S.gb >= 0 || Math.abs(S.d) >= 400), warn: S && S.live && S.x0 && S.xs < 3, t: s.el }); };
    let cx = { x: 0, y: 0 };
    if (window.MSDeck) { const host = $('.mt-3d'); host.hidden = false; el.classList.add('d3'); $('.mt-lab').textContent = L('กำลังโหลดภาพ 3D…', 'Loading 3D…');
      window.MSDeck.make(host).then((d) => { if (!el.isConnected) { d.free(); return; } deck = d; const gone = setInterval(() => { if (el.isConnected) return; clearInterval(gone); stop(); deck = null; d.free(); }, 1500);   /* leaving the lesson gives the graphics memory back */
        $('.mt-lab').textContent = L('ลากบนภาพเพื่อบังคับ หรือปุ่มลูกศร', 'Drag on the picture, or use the arrow keys'); st = window.MSJoy.stick($('.mt-drag'), L); el.deck = d; show3(0); if (window.ResizeObserver) new ResizeObserver(() => { if (!S || !S.live) show3(0); }).observe(host); d.el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flatten(); }); }).catch(() => flatten()); }
    function flatten() { deck = null; st = flat; el.classList.remove('d3'); $('.mt-3d').hidden = true; }
    function finish() {
      const s = S, q = s.q, R = {}, avg = (a) => a.reduce((x, y) => x + y, 0) / a.length; stop();
      if (q.on.includes('f')) R.f = s.fin / q.s; if (q.on.includes('g')) R.g = s.gh / Math.max(1, s.gh + s.gm + s.gf); if (q.on.includes('r')) R.r = s.rk / Math.max(1, s.rt); if (q.on.includes('u')) R.u = s.uin / q.s;
      if (q.on.includes('x')) R.x = s.xs === 3 ? clamp(1.25 - (s.xe - s.x0) / 32 - s.xb * 0.25, 0, 1) : s.xs * 0.2;
      Object.keys(R).forEach((c) => { R[c] = Math.round(R[c] * 100); }); const v = Object.values(R), all = Math.round(avg(v)), low = Object.keys(R).sort((a, b) => R[a] - R[b])[0], ok = all >= 70 && R[low] >= 55, d = D.s[k];
      d.best = Math.max(d.best || 0, all); if (ok) d.ok = 1; if (R.f != null) { if (k === 0) D.f1 = Math.max(D.f1 || 0, R.f); } try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* private */ }
      const tip = { f: L('ทิ้งท่าบินนานสุด ' + s.mx.toFixed(0) + ' วินาที: ทำงานอื่นได้ครั้งละไม่เกิน 2 วินาที แล้วกลับมาที่เส้นขอบฟ้า', 'You left the attitude for up to ' + s.mx.toFixed(0) + ' s: spend at most 2 seconds elsewhere, then return to the horizon.'), g: L('พลาดเครื่องวัด ' + s.gm + ' ครั้ง กดเกิน ' + s.gf + ' ครั้ง: กวาดตาผ่านทั้ง 4 ตัวเป็นรอบ ไม่รอให้เห็นเอง', 'Missed ' + s.gm + ', false ' + s.gf + ': sweep all four in a loop instead of waiting to notice.'), r: L('วิทยุตกหล่น: ฟังนามเรียกขานก่อน ถ้าใช่เรา จำเฉพาะตัวเลข', 'Radio: catch the callsign first. If it is you, keep only the numbers.'), u: L('เชื้อเพลิงเอียง: เปิด CROSSFEED แล้วพูดว่า "เปิดอยู่" ทุกรอบสายตาจนกว่าจะปิด', 'Fuel: after opening the crossfeed say "open" on every scan until you close it.'), x: L('ไฟไหม้: ท่องลำดับให้ขึ้นใจก่อนเริ่ม IDLE → MASTER → FIRE แล้วค่อยกดทีละปุ่ม', 'Fire: learn the order by heart first, IDLE → MASTER → FIRE, then press one at a time.') }[low];
      const cost = k > 0 && R.f != null && D.f1 ? '<p>' + L('บินอย่างเดียวได้ ', 'Flying alone ') + '<b>' + D.f1 + '%</b> → ' + L('ทำหลายงานได้ ', 'with other tasks ') + '<b>' + R.f + '%</b></p>' : '', slow = s.gt.length && s.gr.length ? '<p>' + L('ตอบเครื่องวัดตอนปกติ ', 'Gauge reaction ') + '<b>' + avg(s.gt).toFixed(1) + '</b>' + L(' วินาที · ตอนมีวิทยุ ', ' s · during a radio call ') + '<b>' + avg(s.gr).toFixed(1) + '</b>' + L(' วินาที', ' s') + '</p>' : '';
      over.hidden = false; const nx = ok && k < LV.length - 1; over.innerHTML = '<div class="mt-res"><b class="' + (ok ? 'ok' : 'no') + '">' + (ok ? L('ผ่าน ', 'Passed ') : L('ยังไม่ผ่าน ', 'Not yet ')) + all + '%</b><dl>' + Object.keys(R).map((c) => '<dt>' + T(TN[c]) + '</dt><dd><i style="width:' + R[c] + '%" class="' + (R[c] >= 55 ? '' : 'lo') + '"></i></dd><dd>' + R[c] + '%</dd>').join('') + '</dl>' + cost + slow + '<p>' + (all >= 95 ? L('ดีมาก ทุกงานนิ่ง', 'Excellent, every task was steady.') : tip) + '</p><span class="mt-a">' + (nx ? btn('next', L('ระดับต่อไป', 'Next level') + ' <kbd class="qz-key">Space</kbd>', 1) + btn('go', L('ทำอีกครั้ง', 'Again')) : btn('go', L('ทำอีกครั้ง', 'Again') + ' <kbd class="qz-key">Space</kbd>', 1)) + '</span></div>';
      foot.innerHTML = ''; const kk = k, h = $('.mt-h').innerHTML; list(); k = kk; $('.mt-h').innerHTML = h; S.end = nx ? 'next' : 'go'; S.res = R; window.addEventListener('keydown', keyh, true);
    }
    const act = (a) => { if (a === 'go') go(); else if (a === 'next') { k++; idle(); } else if (a === 'quit') idle(); else if (a === 'x') cross(); else if (a === 'voice') { voice = !voice; idle(); } };
    const keyh = (e) => {
      if (!el.isConnected) { stop(); return; } const m = document.getElementById('modal'); if ((m && !m.classList.contains('hidden')) || e.ctrlKey || e.metaKey || e.altKey) return; const down = e.type === 'keydown', eat = () => { e.preventDefault(); e.stopPropagation(); };
      if (S && S.end) { if (e.code === 'Space') { const r = over.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return; eat(); if (down && !e.repeat) act(S.end); } return; } if (!S || !S.live) return;
      if (/^Arrow/.test(e.code)) { eat(); st.key(e); return; } if (e.code === 'Space') { eat(); if (down && !e.repeat) cross(); return; } if (e.code === 'Escape') { eat(); if (down) idle(); return; }
      const g = /^(?:Digit|Numpad)([1-4])$/.exec(e.code), r = { KeyQ: 0, KeyW: 1, KeyE: 2, KeyR: 3 }[e.code], z = { KeyZ: 0, KeyX: 1, KeyC: 2 }[e.code]; if (!g && r == null && z == null) return; eat(); if (!down || e.repeat) return; if (g) hitG(g[1] - 1); else if (r != null) ansR(r); else { const b = $$('[data-f]')[z]; if (b) fireP(+b.dataset.f); }
    };
    el.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (!b || !S || !S.live) return; if (b.dataset.g) hitG(+b.dataset.g); else if (b.dataset.r) ansR(+b.dataset.r); else if (b.dataset.f) fireP(+b.dataset.f); else if (b.dataset.a === 'x') cross(); else return; e.preventDefault(); });
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (document.activeElement === b) b.blur(); if (b.dataset.k) { k = +b.dataset.k; idle(); } else if (b.dataset.a && b.dataset.a !== 'x') act(b.dataset.a); });
    idle(); el.mt = { S: () => S, step, go, pick: (i) => { k = i; idle(); }, data: () => D, hitG, ansR, fireP, cross };
  }
  window.MSMulti = { mount: (root, L) => root.querySelectorAll('.nt-mtask').forEach((el) => { if (!el.dataset.on) { el.dataset.on = '1'; build(el, L); } }), LV, call };
})();
