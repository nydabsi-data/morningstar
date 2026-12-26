/* "ข้อสอบจริงจาก PDF ของคุณ" ('mypdf:' ใน data/aptitude/lessons.js)
   ผู้เรียนเลือก PDF จากเครื่อง → เปิดโจทย์ข้างวิธีคิด (data/aptitude/pdfquiz.js)
   ไฟล์ไม่ถูกส่งออกจากเครื่อง: อ่านในเบราว์เซอร์ และเก็บใน IndexedDB ของเบราว์เซอร์นี้เท่านั้น ; แสดงหน้าด้วย pdf.js (js/pdfjs, Apache-2.0) */
(function () {
  const EN = () => document.documentElement.lang === 'en', L = (t, e) => EN() ? e : t;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BOOK = { 9: { n: 60, t: 'Unit 9 2D Puzzle combination' }, 12: { n: 40, t: 'Unit 12 Puzzle and Key Fitting' } };
  const here = document.currentScript.src, PKEY = 'ms_mypdf_v1';

  /* ---------- storage (this browser only) ---------- */
  const db = () => new Promise((ok, bad) => { const r = indexedDB.open('ms_mypdf', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); });
  const tx = (mode, fn) => db().then((d) => new Promise((ok, bad) => { const t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => { d.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { d.close(); bad(t.error); }; }));
  const put = (k, v) => tx('readwrite', (s) => s.put(v, k)), get = (k) => tx('readonly', (s) => s.get(k)), wipe = () => tx('readwrite', (s) => s.clear());

  let libP = null;
  const lib = () => libP || (libP = import(new URL('pdfjs/pdf.min.mjs', here).href).then((m) => { m.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.mjs', here).href; return m; }).catch((e) => { libP = null; throw e; }));
  const parse = (buf) => lib().then((m) => m.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise);

  function mount(root) { root.querySelectorAll('.nt-mypdf').forEach((h) => { if (!h.dataset.on) { h.dataset.on = '1'; start(h); } }); }
  function start(h) {
    const SETS = window.APT_PDF || [], docs = {};
    let si = 0, pg = 0, zoom = 1, job = 0, task = null;
    try { const s = JSON.parse(localStorage.getItem(PKEY) || '{}'); if (SETS[s.si]) { si = s.si; pg = s.pg || 0; } } catch (e) { /* ignore */ }
    h.innerHTML = '<p class="pq-lead">' + L('เลือกไฟล์ PDF จากเครื่องของคุณ แล้วทำโจทย์จริงข้างวิธีคิดได้เลย ไฟล์เปิดในเบราว์เซอร์นี้เท่านั้น ไม่ถูกส่งขึ้นเว็บ', 'Choose the PDF from your device to work through its questions next to the method. The file stays in this browser and is never uploaded.') + '</p>' +
      '<div class="pq-top"><button type="button" class="btn-p" data-k="pick">' + L('เลือกไฟล์ PDF', 'Choose PDF files') + '</button><button type="button" class="btn-g" data-k="wipe" hidden>' + L('ลบไฟล์ออกจากเบราว์เซอร์', 'Remove the files') + '</button><input type="file" accept="application/pdf,.pdf" multiple hidden></div>' +
      '<p class="pq-msg" role="status"></p><div class="pq-main" hidden><div class="pq-bar"><select aria-label="' + L('เลือกชุดข้อสอบ', 'Choose a set') + '"></select></div>' +
      '<div class="pq-two"><div class="pq-l"><div class="pq-nav"><button type="button" data-k="prev" aria-label="' + L('หน้าก่อน', 'Previous page') + '">‹</button><span class="pq-n"></span><button type="button" data-k="next" aria-label="' + L('หน้าถัดไป', 'Next page') + '">›</button><i></i><button type="button" data-k="out" aria-label="' + L('ย่อหน้ากระดาษ', 'Zoom out') + '">−</button><button type="button" data-k="in" aria-label="' + L('ขยายหน้ากระดาษ', 'Zoom in') + '">+</button></div><div class="pq-page" tabindex="0"><canvas></canvas></div></div><div class="pq-r"></div></div></div>';
    const $ = (s) => h.querySelector(s), inp = $('input'), sel = $('select'), msg = (t) => { $('.pq-msg').textContent = t || ''; };
    const set = () => SETS[si], inSet = () => set().key >= set().p[0] && set().key <= set().p[1], save = () => { try { localStorage.setItem(PKEY, JSON.stringify({ si, pg })); } catch (e) { /* ignore */ } };

    function note(x) {
      const p = x.split('|').map((y) => y.trim()), st = p.slice(2).filter(Boolean);
      return '<div class="nt-xq"><p><i>' + esc(p[0]) + '</i><span>' + L('ข้อ ', 'Question ') + esc(p[0]) + '</span></p><details><summary>' + L('ดูวิธีคิด', 'Show the method') + '</summary>' + (st.length ? '<ol>' + st.map((y) => '<li>' + esc(y) + '</li>').join('') + '</ol>' : '') +
        (p[1] ? '<b>' + L('ตอบ ', 'Answer: ') + esc(p[1]) + '</b>' : '') + '</details></div>';
    }
    function side() {
      const s = set(), q = s.q && s.q[pg], a = s.a && s.a[pg], n = s.n && s.n[pg];
      $('.pq-r').innerHTML = '<div class="pq-how"><b>' + L('วิธีคิดของชุดนี้', 'Method for this set') + '</b><ol>' + s.how.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol></div>' +
        (q ? q.map(note).join('') : '') +
        (a ? '<details class="pq-key"><summary>' + L('ดูคำตอบของหน้านี้', 'Answers on this page') + '</summary><p>' + a.split(' ').map((x) => '<span><small>' + parseInt(x, 10) + '</small>' + esc(x.replace(/^\d+/, '').replace(/\+/g, ' + ')) + '</span>').join('') + '</p></details>' : '') +
        (n ? '<p class="pq-note">' + esc(n) + '</p>' : '') +
        (s.key && !(pg === s.key && inSet()) ? '<button type="button" class="btn-g pq-tokey" data-k="' + (pg === s.key ? 'back' : 'key') + '">' + (pg === s.key ? L('กลับไปหน้าโจทย์', 'Back to the questions') : L('เปิดหน้าเฉลยในเล่ม (หน้า ', 'Open the answer page (page ') + s.key + ')') + '</button>' : '');
    }
    function show() {
      const s = set(), d = docs[s.f];
      if (pg !== s.key && (pg < s.p[0] || pg > s.p[1])) pg = s.p[0];
      sel.value = si; save(); side();
      $('.pq-n').textContent = L('หน้า ', 'Page ') + pg + ' (' + s.p[0] + '–' + s.p[1] + ')';
      $('[data-k=prev]').disabled = pg <= s.p[0]; $('[data-k=next]').disabled = pg >= s.p[1];
      const box = $('.pq-page'), my = ++job;
      box.classList.toggle('none', !d); box.querySelector('.pq-need') && box.querySelector('.pq-need').remove();
      if (!d) { box.insertAdjacentHTML('beforeend', '<div class="pq-need"><p>' + L('ชุดนี้อยู่ในไฟล์ ', 'This set is in ') + esc(BOOK[s.f].t) + '</p><button type="button" class="btn-p" data-k="pick">' + L('เลือกไฟล์นี้', 'Choose this file') + '</button></div>'); return; }
      d.getPage(pg).then((p) => {
        if (my !== job) return;
        if (task) task.cancel();
        const w = Math.max(260, box.clientWidth - 2) * zoom, r = Math.min(window.devicePixelRatio || 1, 2), v0 = p.getViewport({ scale: 1 });
        const px = Math.min(w * r, 3200), v = p.getViewport({ scale: px / v0.width }), c = document.createElement('canvas');   // draw off screen, then swap: no blank flash
        c.width = Math.round(v.width); c.height = Math.round(v.height); c.style.width = w + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', L('หน้า ', 'Page ') + pg);
        task = p.render({ canvasContext: c.getContext('2d'), viewport: v });
        return task.promise.then(() => { if (my === job) { box.querySelector('canvas').replaceWith(c); h.dataset.shown = pg; } });
      }).catch((e) => { if (e && e.name !== 'RenderingCancelledException') msg(L('เปิดหน้านี้ไม่ได้ ลองเลือกไฟล์ใหม่', 'Could not draw this page. Choose the file again.')); });
    }
    function ready() {
      const any = Object.keys(docs).length > 0;
      $('.pq-main').hidden = !any; $('[data-k=wipe]').hidden = !any;
      $('.pq-top [data-k=pick]').textContent = any ? L('เพิ่มหรือเปลี่ยนไฟล์', 'Add or change files') : L('เลือกไฟล์ PDF', 'Choose PDF files');
      if (any) { if (!docs[set().f]) { const k = SETS.findIndex((x) => docs[x.f]); if (k >= 0) { si = k; pg = 0; } } show(); }
    }
    function open(files) {
      msg(L('กำลังเปิดไฟล์…', 'Opening…'));
      const bad = [];
      return [...files].reduce((p, f) => p.then(async () => {
        try {
          const buf = await f.arrayBuffer(), d = await parse(buf.slice(0)), k = Object.keys(BOOK).find((b) => BOOK[b].n === d.numPages && new RegExp('unit\\s*' + b + '\\b', 'i').test(f.name)) || Object.keys(BOOK).find((b) => BOOK[b].n === d.numPages);
          if (!k) { bad.push(f.name); d.destroy(); return; }
          if (docs[k]) docs[k].destroy();
          docs[k] = d; si = SETS.findIndex((x) => x.f === +k); pg = 0;
          await put(k, new Blob([buf], { type: 'application/pdf' })).catch(() => { /* private window or storage full: still works until the page closes */ });
        } catch (e) { bad.push(f.name); }
      }), Promise.resolve()).then(() => { msg(bad.length ? L('ใช้ไม่ได้: ', 'Not usable: ') + bad.join(', ') + L(' — วิธีคิดเขียนไว้สำหรับ Unit 9 (60 หน้า) และ Unit 12 (40 หน้า)', ' — the notes cover Unit 9 (60 pages) and Unit 12 (40 pages)') : ''); ready(); });
    }
    h.msOpen = open;   // used by tests
    SETS.forEach((s, i) => { const o = document.createElement('option'); o.value = i; o.textContent = s.t; sel.append(o); });
    inp.addEventListener('change', () => { if (inp.files.length) open(inp.files); inp.value = ''; });
    sel.addEventListener('change', () => { si = +sel.value; pg = 0; show(); });
    h.addEventListener('contextmenu', (e) => e.stopPropagation());
    h.addEventListener('click', (e) => {
      e.stopPropagation();   // the lesson zoom tool must not react here
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, s = set();
      if (k === 'pick') inp.click();
      else if (k === 'prev' && pg > s.p[0]) { pg = Math.min(pg - 1, s.p[1]); show(); }
      else if (k === 'next' && pg < s.p[1]) { pg = Math.max(pg + 1, s.p[0]); show(); }
      else if (k === 'key') { h.dataset.from = pg; pg = s.key; show(); }
      else if (k === 'back') { pg = +h.dataset.from || s.p[0]; show(); }
      else if (k === 'in' || k === 'out') { zoom = Math.min(3, Math.max(1, zoom + (k === 'in' ? .5 : -.5))); show(); }
      else if (k === 'wipe' && confirm(L('ลบไฟล์ PDF ออกจากเบราว์เซอร์นี้? ไฟล์ต้นฉบับในเครื่องยังอยู่', 'Remove the PDFs from this browser? The originals on your device stay.'))) { Object.keys(docs).forEach((x) => { docs[x].destroy(); delete docs[x]; }); wipe().catch(() => {}); ready(); }
    });
    let tm = 0, lw = 0;
    if (window.ResizeObserver) new ResizeObserver(() => { const w = $('.pq-page').clientWidth; if (!w || Math.abs(w - lw) < 8) return; const first = !lw; lw = w; if (first) return; clearTimeout(tm); tm = setTimeout(() => { if (h.isConnected && docs[set().f]) show(); }, 250); }).observe($('.pq-page'));
    // files chosen on an earlier visit
    Promise.all(Object.keys(BOOK).map((k) => get(k).then((b) => b && b.arrayBuffer().then(parse).then((d) => { docs[k] = d; })).catch(() => {}))).then(() => { if (Object.keys(docs).length) ready(); });
  }
  window.MSMyPDF = { mount };
})();
