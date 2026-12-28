/* MORNING STAR - subject pages: "เรียนรู้" (learn) + "ทำข้อสอบ" (exam) for each subject.
   Content comes from data/core.js + data/<subject>/*.js (window.MS_CONTENT, split by subject; format is described in data/README.md).
   Routes (all under #subject/<id>):
     #subject/<s>            -> learn tab          #subject/<s>/exam       -> exam tab
     #subject/<s>/read/<id>  -> one learn lesson   #subject/<s>/quiz/<id>  -> one exam set
     #subject/<s>/mock       -> mock exam: 20 random questions from every exam set of the subject
   A finished exam is added to the study log through host.addLog, so the dashboard charts follow.
     #subject/aptitude/test/<id> -> aptitude test with random questions (js/aptitude.js); best score key 'apt-<id>'
     #weakness               -> "Shape my weakness": every question answered wrong, all subjects
     #weakness/<s | all>     -> practice round made of those questions (20 at most)
   Progress: localStorage ms_study_v1 = { best: { <exam set id | 'mock-<s>'>: pct },
     wrong: { '<s>|<question>': { s, n: times wrong, ok: right answers in a row, t: last wrong (ms) } } }.
   A question leaves the wrong list after CLEAR right answers in a row. */
(function () {
  'use strict';

  /* ---------- Content (loaded once, the first time a subject is opened) ---------- */
  const CONTENT_V='57';                       // bump after every edit of a file in data/
  const DATA_SUBJECTS = ['physics', 'math', 'aviation', 'aptitude'];   // subjects with a data/<id>/ folder
  let content = null;
  const loaded = {}, loading = {};
  function loadScript(src) {
    if (!loading[src]) loading[src] = new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = src + '?v=' + CONTENT_V;
      s.onload = () => ok();
      s.onerror = () => { delete loading[src]; s.remove(); bad(new Error('content')); };
      document.head.appendChild(s);
    });
    return loading[src];
  }
  // core.js first, then only the files of the opened subject
  function loadContent(sid) {
    return loadScript('data/core.js').then(() => Promise.all((DATA_SUBJECTS.includes(sid) ? ['lessons', 'figures', 'quiz'] : [])
      .map((f) => loadScript('data/' + sid + '/' + f + '.js')).concat(sid === 'aptitude' ? ['joytrain', 'memtrain', 'flydeck', 'multitrain', 'aptplay', 'dotwalk', 'aptitude'].map((f) => loadScript('js/' + f + '.js')) : [])))
      .then(() => { content = window.MS_CONTENT; loaded[sid] = true; });
  }
  // exam sets of a subject; a subject without its own sets gets one set per chapter quiz
  const C = (sid) => {
    const c = (content && content[sid]) || {};
    const learn = Array.isArray(c.learn) ? c.learn : [];
    let exam = (Array.isArray(c.exam) ? c.exam : []).filter((x) => x && Array.isArray(x.questions));
    if (!exam.length) exam = learn.map((l) => ({ id: 'lq-' + l.id, title: l.title, en: l.en, questions: lessonQs(l) })).filter((x) => x.questions.length);
    return { learn, exam };
  };

  /* ---------- Progress ---------- */
  const PKEY = 'ms_study_v1';
  let P = { best: {}, wrong: {} };
  try { const r = localStorage.getItem(PKEY); if (r) P = Object.assign(P, JSON.parse(r)); } catch (e) { /* ignore */ }
  window.addEventListener('storage', (e) => { if (e.key === PKEY && e.newValue) { try { P = Object.assign({ best: {}, wrong: {} }, JSON.parse(e.newValue)); } catch (x) { /* ignore */ } } });   // another tab saved
  const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { /* ignore */ } };
  const setBest = (k, pct) => { const was = P.best[k]; if (was == null || pct > was) { P.best[k] = pct; saveP(); return true; } return false; };

  /* ---------- Wrong answers (Shape my weakness) ---------- */
  const CLEAR = 2, WEAK_MAX = 20;
  const wKey = (sid, q) => sid + '|' + q.q + (q.type === 'match' ? '|' + q.pairs[0][0] : '');   // some matching questions share one title
  function noteAnswer(sid, q, right) {           // -> true when this answer clears the question from the list
    const k = wKey(sid, q), w = P.wrong[k];
    if (right && !w) return false;
    if (!right) P.wrong[k] = { s: sid, n: (w ? w.n : 0) + 1, ok: 0, t: Date.now() };
    else if (w.ok + 1 >= CLEAR) delete P.wrong[k];
    else w.ok++;
    saveP();
    return right && !P.wrong[k];
  }
  const weakCount = () => Object.keys(P.wrong).length;
  // wrong questions of the loaded subjects, hardest first; an entry whose question was edited or removed is dropped
  function weakItems(only) {
    const out = [], live = {};
    DATA_SUBJECTS.filter((sid) => loaded[sid]).forEach((sid) => {
      const c = C(sid), seen = {};
      const add = (q, l, lid) => { const k = wKey(sid, q); if (seen[k]) return; seen[k] = live[k] = 1; const w = P.wrong[k]; if (w && (!only || only === sid)) out.push({ k, q, w, sid, l, lid }); };
      c.learn.forEach((l) => [l].concat(l.cards || []).forEach((x) => lessonQs(x).forEach((q) => add(q, x, x.id))));
      c.exam.forEach((x) => x.questions.filter(okQ).forEach((q) => add(q, x, '')));
    });
    const gone = Object.keys(P.wrong).filter((k) => loaded[P.wrong[k].s] && !live[k]);
    if (gone.length) { gone.forEach((k) => delete P.wrong[k]); saveP(); }
    return out.sort((a, b) => b.w.n - a.w.n || a.w.ok - b.w.ok || b.w.t - a.w.t);
  }

  /* ---------- Helpers ---------- */
  let H = null, lang = 'th';
  const L = (th, en) => lang === 'en' ? en : th;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (d) => '<svg viewBox="0 0 24 24">' + d + '</svg>';
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tName = (x) => lang === 'en' ? (x.en || x.title || '') : (x.title || x.en || '');
  const DIFF = { 1: ['ง่าย', 'Easy'], 2: ['ปานกลาง', 'Medium'], 3: ['ยาก', 'Hard'] };
  const answerText = (q) => q.type === 'tf' ? (q.a ? L('ถูก', 'True') : L('ผิด', 'False')) : q.type === 'mc' ? (q.o || [])[q.a] : '';
  const fmtT = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const back = (href, label) => '<a class="st-back" href="' + href + '">' + ic('<path d="m15 6-6 6 6 6"/>') + '<span>' + esc(label) + '</span></a>';
  const okQ = (q) => q && q.q != null && ((q.type === 'mc' && Array.isArray(q.o) && q.o[q.a] != null) || q.type === 'tf' || (q.type === 'match' && Array.isArray(q.pairs) && q.pairs.length > 1));

  /* ---------- Entry: render(el, path, host) ---------- */
  let Q = null, timer = 0;                      // running exam
  function render(el, path, host) {
    H = host; lang = host.lang;
    if (path.split('/')[0] === 'weakness') return renderWeak(el, path, host);
    const parts = path.split('/').slice(1);    // ['physics', 'quiz', 'phy-e1']
    const sid = parts[0], view = parts[1] || 'learn', arg = decodeURIComponent(parts.slice(2).join('/'));
    const s = H.subj(sid);
    if (!s) { el.innerHTML = '<section class="card"><p>' + L('ไม่พบวิชานี้', 'Subject not found') + '</p></section>'; return; }
    // An exam keeps going while its route is shown (a language switch redraws it); leaving the route drops it
    if (Q && Q.path !== path) { Q = null; clearInterval(timer); }
    if (!loaded[sid]) {
      el.innerHTML = '<section class="card st-load"><span class="spin"></span>' + L('กำลังโหลดเนื้อหา…', 'Loading content…') + '</section>';
      loadContent(sid).then(() => { if ('#' + path === location.hash) render(el, path, host); })
        .catch(() => { el.innerHTML = '<section class="card"><p>' + L('โหลดเนื้อหาไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่', 'Could not load the content. Check your connection and try again.') + '</p></section>'; });
      return;
    }
    el.onclick = null;
    if (view === 'test' && sid === 'aptitude') return renderApt(el, arg);
    if (view === 'read') return renderRead(el, s, arg);
    if (view === 'lquiz') return renderLessonQuiz(el, s, path, arg);
    if (view === 'quiz' || view === 'mock') return renderQuiz(el, s, path, view === 'mock' ? null : arg);
    return renderHome(el, s, view === 'exam' ? 'exam' : 'learn');
  }

  /* ---------- Subject home: tabs Learn / Exam ---------- */
  function head(s, tab) {
    const base = '#subject/' + s.id;
    return back('#subjects', L('วิชาทั้งหมด', 'All subjects')) +
      '<div class="st-head"><h2><i class="sw" style="background:' + s.c + '"></i>' + esc(H.nm(s)) + '</h2>' +
      '<div class="tabs st-tabs"><a href="' + base + '"' + (tab === 'learn' ? ' class="on"' : '') + '>' + ic('<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M8 7h7M8 11h5"/>') + L('เรียนรู้', 'Learn') + '</a>' +
      '<a href="' + base + '/exam"' + (tab === 'exam' ? ' class="on"' : '') + '>' + ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>') + L('ทำข้อสอบ', 'Take an exam') + '</a></div></div>';
  }
  const emptyBox = (t, sub) => '<section class="card st-empty">' + ic('<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M12 7v6M9 10h6"/>') + '<b>' + esc(t) + '</b><p>' + esc(sub) + '</p></section>';
  /* Aptitude: the exam tab lists the tests of js/aptitude.js; a test page is drawn by window.APT */
  const aptLesson = (id) => { const l = C('aptitude').learn.find((x) => x.test === id); return '#subject/aptitude' + (l ? '/read/' + l.id : ''); };
  function renderApt(el, id) {
    if (!window.APT.TESTS[id]) { location.replace('#subject/aptitude/exam'); return; }
    dropFab();
    window.APT.open(el, id, { lang, back: '#subject/aptitude/exam', lesson: aptLesson, best: (t) => P.best['apt-' + t],
      finish: (t, pct, more, prac) => { if (!prac) setBest('apt-' + t, pct); H.addLog('aptitude', 'practice', Math.max(1, Math.round(more.sec / 60)), pct, more); } });
  }
  function aptTiles() {
    const T = window.APT.TESTS; let i = -1;
    return window.APT.CATS.map((c) => '<h3 class="apt-cat">' + L(c[0], c[1]) + ' <small>' + c[2].length + L(' ชุด', c[2].length === 1 ? ' test' : ' tests') + '</small></h3><div class="st-units">' + c[2].map((id) => { i++; const t = T[id], b = P.best['apt-' + id];
      return '<a class="card st-tile' + (b != null ? (b >= 60 ? ' pass' : ' low') : '') + '" href="#subject/aptitude/test/' + id + '"><i class="st-num">' + (i + 1) + '</i><span><b>' + L(t.th, t.en) + '</b><small>' + L(t.sub[0], t.sub[1]) + '<br>' +
        (t.n ? L(t.n + ' ข้อ · ' + t.secs / 60 + ' นาที', t.n + ' questions · ' + t.secs / 60 + ' min') : t.secs + L(' วินาที', ' seconds')) + '</small></span>' + (b != null ? '<i class="st-score">' + b + '%</i>' : '<i class="st-go">' + L('เริ่ม', 'Start') + '</i>') + '</a>'; }).join('') + '</div>').join('');
  }
  function renderHome(el, s, tab) {
    const c = C(s.id);
    if (s.id === 'aptitude' && tab === 'exam') { el.innerHTML = head(s, tab) + aptTiles(); return; }
    let html = head(s, tab);
    if (tab === 'learn') {
      html += c.learn.length
        ? '<div class="st-units">' + c.learn.map((l, i) => '<a class="card st-tile" href="#subject/' + s.id + '/read/' + encodeURIComponent(l.id || i) + '"><i class="st-num">' + (i + 1) + '</i><span><b>' + esc(tName(l)) + '</b><small>' +
            (l.sub ? esc(l.sub) : l.cards ? esc(l.cards.map(tName).join(' · ')) : L('อ่านบทเรียน', 'Read the lesson')) + '</small></span>' + ic('<path d="m9 6 6 6-6 6"/>') + '</a>').join('') + '</div>'
        : emptyBox(L('ยังไม่มีบทเรียน', 'No lessons yet'), L('บทเรียนของวิชานี้จะแสดงที่นี่เมื่อเพิ่มเนื้อหาแล้ว', 'Lessons for this subject will show here once they are added'));
    } else {
      const nQ = c.exam.reduce((t, x) => t + x.questions.filter(okQ).length, 0), mb = P.best['mock-' + s.id];
      if (nQ) html += '<section class="card st-mock"><div><h3>' + L('สอบจำลอง', 'Mock exam') + '</h3><p>' + L('สุ่ม ' + Math.min(20, nQ) + ' ข้อจากข้อสอบทุกชุด (' + nQ + ' ข้อ)', Math.min(20, nQ) + ' random questions from every set (' + nQ + ' questions)') +
        (mb != null ? ' · ' + L('ดีที่สุด', 'Best') + ' <b>' + mb + '%</b>' : '') + '</p></div><a class="btn-p" href="#subject/' + s.id + '/mock">' + L('เริ่มสอบ', 'Start') + '</a></section>';
      html += c.exam.length
        ? '<div class="st-units">' + c.exam.map((x, i) => { const b = P.best[x.id || String(i)], n = x.questions.filter(okQ).length;
            return '<a class="card st-tile' + (b != null ? (b >= 60 ? ' pass' : ' low') : '') + '" href="#subject/' + s.id + '/quiz/' + encodeURIComponent(x.id || i) + '"><i class="st-num">' + (i + 1) + '</i><span><b>' + esc(tName(x)) + '</b><small>' + n + ' ' + L('ข้อ', 'questions') +
              (b != null ? ' · ' + L('ดีที่สุด', 'best') + ' ' + b + '%' : '') + '</small></span>' + (b != null ? '<i class="st-score">' + b + '%</i>' : '<i class="st-go">' + L('เริ่ม', 'Start') + '</i>') + '</a>'; }).join('') + '</div>'
        : emptyBox(L('ยังไม่มีข้อสอบ', 'No exams yet'), L('ชุดข้อสอบของวิชานี้จะแสดงที่นี่เมื่อเพิ่มแล้ว คะแนนจะถูกบันทึกลง "บันทึกการอ่าน" ให้อัตโนมัติ', 'Exam sets for this subject will show here once they are added. Scores go to your study log automatically'));
    }
    el.innerHTML = html;
  }

  /* ---------- Learn: one lesson (notebook style) ----------
     each "## " heading opens a note block with its own highlighter colour;
     "> label: text" = formula box with a small tag; "- term: text" = highlighted term;
     a paragraph starting with "ตัวอย่าง" = example box; sections about mistakes / memory tips = Quick notes box */
  const QUICK_RE = /ข้อผิดพลาด|ช่วยจำ|ข้อควรรู้|mistake|remember/i;
  function lead(t, max) {            // split "label: rest" when the label is short and is not part of a formula
    const k = t.indexOf(': ');
    if (k < 1 || k > max) return null;
    const a = t.slice(0, k);
    return /[=<>]/.test(a) ? null : [a, t.slice(k + 2)];
  }
  /* extra note formats (consecutive lines of the same kind join into one block):
     'tbl: head | head | head' then 'tbl: cell | cell | cell'  = table (first row = header)
     'step: text'          = numbered step flow          'card: label | formula | note' = formula card grid
     'vs: A: text | B: text' = side-by-side comparison    'qa: question | answer'         = Q & A card
     'tip: text'           = sticky note                  'key: word · word · word'       = keyword chips */
  const cells = (s, tag) => s.split('|').map((x) => '<' + tag + '>' + esc(x.trim()) + '</' + tag + '>').join('');
  const termHtml = (s, max) => { const p = lead(s, max); return p ? '<b class="nt-term">' + esc(p[0]) + '</b> ' + esc(p[1]) : esc(s); };
  const GROUPS = {
    tbl: (r) => '<div class="nt-tblw"><table class="nt-tbl"><thead><tr>' + cells(r[0], 'th') + '</tr></thead><tbody>' + r.slice(1).map((x) => '<tr>' + cells(x, 'td') + '</tr>').join('') + '</tbody></table></div>',
    step: (r) => '<ol class="nt-steps">' + r.map((x) => '<li>' + termHtml(x, 40) + '</li>').join('') + '</ol>',
    card: (r) => '<div class="nt-cards">' + r.map((x) => { const p = x.split('|').map((y) => y.trim()); return '<div class="nt-card' + ((p[1] || '').length > 16 ? ' long' : '') + '"><small>' + esc(p[0]) + '</small><b>' + esc(p[1] || '') + '</b>' + (p[2] ? '<span>' + esc(p.slice(2).join(' | ')) + '</span>' : '') + '</div>'; }).join('') + '</div>',
    /* 'ppl: Wikipedia_Title | name | role | note' = person card; the photo comes from Wikipedia when the page opens */
    ppl: (r) => '<div class="nt-ppl' + (r.length === 1 ? ' one' : '') + '">' + r.map((x) => { const p = x.split('|').map((y) => y.trim());
      return '<figure class="nt-person"' + (p[0] ? ' data-wiki="' + esc(p[0]) + '"' : '') + '><div class="ph"><span>' + esc((p[1] || '').replace(/[^A-Za-zก-๙ ]/g, '').split(' ').map((w) => w[0] || '').join('').slice(0, 2)) + '</span></div><figcaption><b>' + esc(p[1] || '') + '</b>' + (p[2] ? '<small>' + esc(p[2]) + '</small>' : '') + (p[3] ? '<span>' + esc(p.slice(3).join(' | ')) + '</span>' : '') + '</figcaption></figure>'; }).join('') + '</div>',
    /* 'photo: File:Name.jpg | caption' = real photo from Wikimedia Commons (free licence), loaded with its credit when the page opens */
    photo: (r) => '<div class="nt-photos' + (r.length === 1 ? ' one' : '') + '">' + r.map((x) => { const p = x.split('|').map((y) => y.trim());
      return '<figure class="nt-photo" data-file="' + esc(p[0]) + '"><div class="pimg"></div>' + (p[1] ? '<figcaption>' + esc(p.slice(1).join(' | ')) + '</figcaption>' : '<figcaption></figcaption>') + '</figure>'; }).join('') + '</div>',
  };
  const SINGLE = {
    vs: (s) => '<div class="nt-vs">' + s.split('|').slice(0, 2).map((x) => { const p = lead(x.trim(), 50); return '<div><b>' + esc(p ? p[0] : '') + '</b><p>' + esc(p ? p[1] : x.trim()) + '</p></div>'; }).join('<i>VS</i>') + '</div>',
    qa: (s) => { const k = s.indexOf('|'); return '<div class="nt-qa"><p><i>Q</i>' + esc(k < 0 ? s : s.slice(0, k).trim()) + '</p>' + (k < 0 ? '' : '<p><i>A</i>' + esc(s.slice(k + 1).trim()) + '</p>') + '</div>'; },
    tip: (s) => '<div class="nt-tip">' + termHtml(s, 30) + '</div>',
    key: (s) => '<div class="nt-keys">' + s.split(/\s*[·|]\s*/).filter(Boolean).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div>',
    globe: (s) => '<div class="nt-globe" data-set="' + esc(s.trim() || 'geo') + '"></div>',     // 'globe: geo' / 'globe: war' = 3D globe (js/globe.js)
    plane3d: (s) => '<div class="nt-plane3d" data-set="' + esc(s.trim() || 'airbus') + '"></div>',   // 'plane3d: airbus' = 3D aircraft viewer (js/plane3d.js)
    cube3d: (s) => '<div class="nt-cube3d" data-set="' + esc(s.trim() || 'fold') + '"></div>',   // 'cube3d: fold' / 'cube3d: fold 0' = step-by-step 3D player, all examples / only one (js/cube3d.js)
    joy: () => '<div class="nt-joy"></div>',   // 'joy:' = on-screen sidestick with untimed practice (js/joytrain.js)
    dots: () => '<div class="nt-dots"></div>',   // 'dots:' = dot walking with two hands (js/dotwalk.js)
    play: (s) => '<div class="nt-play" data-p="' + esc(s.trim()) + '"></div>',   // 'play: gate' / 'play: compass' / 'play: words' / 'play: read' / 'play: scan' / 'play: pic' / 'play: jig' (js/aptplay.js)
    stm: () => '<div class="nt-stm"></div>',   // 'stm:' = one-day short-term memory plan (js/memtrain.js)
    mtask: () => '<div class="nt-mtask"></div>',   // 'mtask:' = pilot multitasking from easy to hard (js/multitrain.js)
    /* 'ex: question | step | step | answer' = exercise; the worked answer opens on a tap */
    ex: (s) => { const p = s.split('|').map((x) => esc(x.trim())), a = p.length > 1 ? p.pop() : ''; return '<div class="nt-xq"><p><i>Q</i><span>' + p[0] + '</span></p>' + (a ? '<details><summary>' + L('เฉลย', 'Answer') + '</summary>' + (p.length > 1 ? '<ol>' + p.slice(1).map((x) => '<li>' + x + '</li>').join('') + '</ol>' : '') + '<b>' + L('ตอบ ', 'Answer: ') + a + '</b></details>' : '') + '</div>'; },
    turbofan: () => '<div class="nt-turbofan"></div>',     // 'turbofan: leap' = running turbofan with thrust lever + sound (js/turbofan.js)
    formquiz: () => '<button type="button" class="btn-p fq-open" data-formquiz>' + L('ควิซ: รูปไหนใช้สูตรไหน', 'Quiz: which formula fits the shape') + '</button>',   // 'formquiz: geo' = pop-up quiz (js/formquiz.js)
    /* 'cockpit: a320' = 3D glass cockpit trainer (js/cockpit.js), with a switch to the Boeing 737-800 front panels (js/cockpit737.js) */
    cockpit: () => '<div class="ck-pair"><div class="ck-fleet" role="group" aria-label="' + L('เลือกเครื่องบิน', 'Choose the aircraft') + '"><button type="button" class="on" data-fl="a" aria-pressed="true">Airbus A320</button><button type="button" data-fl="b" aria-pressed="false">Boeing 737-800</button></div>' +
      '<div class="nt-cockpit"></div><div class="nt-ck737" hidden></div></div>',
  };
  const KIND_RE = /^(tbl|step|card|vs|qa|tip|key|ppl|photo|globe|plane3d|turbofan|cockpit|cube3d|formquiz|joy|stm|mtask|dots|play|ex):\s*/i;
  function bodyHtml(lines) {
    let html = '', list = false, open = false, n = 0, grp = null, rows = [];
    const flush = () => { if (grp) { html += GROUPS[grp](rows); grp = null; rows = []; } };
    const endList = () => { if (list) { html += '</ul>'; list = false; } flush(); };
    const sec = (cls) => { endList(); if (open) html += '</div>'; html += '<div class="nt-sec hl' + (n++ % 5) + (cls ? ' ' + cls : '') + '">'; open = true; };
    const wide = () => { const k = html.lastIndexOf('<div class="nt-sec'); if (k >= 0 && !html.slice(k, k + 80).includes('nt-wide')) html = html.slice(0, k) + html.slice(k).replace('class="nt-sec', 'class="nt-sec nt-wide'); };   // full-width section (globe, 3D, photos, wide figures)
    (Array.isArray(lines) ? lines : [lines]).forEach((raw) => {
      const t = String(raw == null ? '' : raw);
      const isLi = /^\s*-\s+/.test(t), km = t.match(KIND_RE), kind = km ? km[1].toLowerCase() : null;
      if (!isLi) { if (list) { html += '</ul>'; list = false; } }
      if (grp && kind !== grp) flush();
      if (/^##\s*/.test(t)) {
        /* '## title {purple}' = colour the whole section (e.g. Thai Airways purple) */
        const cm = t.match(/\s*\{(purple|wide|two|fold)\}\s*$/), h = t.replace(/^##\s*/, '').replace(/\s*\{(purple|wide|two|fold)\}\s*$/, '');
        sec((QUICK_RE.test(h) ? 'nt-quick' + (/ข้อผิดพลาด|mistake/i.test(h) ? ' nt-warn' : '') : '') + (cm ? (cm[1] === 'wide' ? ' nt-wide' : cm[1] === 'fold' ? ' nt-fold' : cm[1] === 'two' ? ' nt-wide nt-two' : ' nt-c-' + cm[1]) : ''));   // {wide} = full-width section · {two} = full width, cards in 2 columns
        const title = '<span>' + esc(h) + '</span>';
        html += '<h3 data-n="' + n + '">' + (cm && cm[1] === 'fold' ? '<button type="button" class="nt-fb" aria-expanded="false">' + title + '</button>' : title) + '</h3>';   // {fold} = closed until the title is tapped
        return;
      }
      if (!open && t.trim()) sec('');
      if (kind) {
        const s = t.replace(KIND_RE, '');
        if (kind === 'globe' || kind === 'plane3d' || kind === 'turbofan' || kind === 'cockpit' || kind === 'photo' || kind === 'cube3d' || kind === 'joy' || kind === 'stm' || kind === 'mtask' || kind === 'dots' || kind === 'play') wide();
        if (GROUPS[kind]) { grp = kind; rows.push(s); return; }
        html += SINGLE[kind](s);
        return;
      }
      if (isLi) {
        if (!list) { html += '<ul>'; list = true; }
        const s = t.replace(/^\s*-\s+/, ''), p = lead(s, 40);
        html += '<li>' + (p ? '<b class="nt-term">' + esc(p[0]) + '</b> ' + esc(p[1]) : esc(s)) + '</li>';
      } else if (/^>\s*/.test(t)) {
        const s = t.replace(/^>\s*/, ''), p = lead(s, 34);
        html += '<div class="st-note nt-box">' + (p ? '<small class="nt-tag">' + esc(p[0]) + '</small>' + esc(p[1]) : esc(s)) + '</div>';
      } else if (/^fig:\s*/i.test(t)) {
        const fp = t.replace(/^fig:\s*/i, '').split('|'), svg = (window.MS_FIGS || {})[fp[0].trim()];
        if (svg && svg.includes('fig-wide')) wide();
        if (svg) html += '<figure class="nt-fig">' + svg + (fp[1] ? '<figcaption>' + esc(fp.slice(1).join('|').trim()) + '</figcaption>' : '') + '</figure>';
      } else if (/^img:\s*/i.test(t)) html += '<figure class="st-img"><img src="' + esc(t.replace(/^img:\s*/i, '').trim()) + '" alt="" loading="lazy"></figure>';
      else if (/^(ตัวอย่าง|Example)/i.test(t)) {
        const p = lead(t, 60);
        html += '<div class="nt-ex"><small class="nt-tag">' + esc(p ? p[0] : L('ตัวอย่าง', 'Example')) + '</small>' + esc(p ? p[1] : t) + '</div>';
      } else if (t.trim()) html += '<p>' + esc(t) + '</p>';
    });
    endList();
    html = html.replace(/\s*⟦([^⟧]*)⟧/g, '<span class="nt-en" lang="en">$1</span>');   // 'Thai text ⟦English text⟧' = the same line in English underneath
    return html + (open ? '</div>' : '');
  }
  /* A lesson can be a topic with cards: { id, title, cards: [ { id, title, en, note, body: [...] }, ... ] }
     → its page shows one big card per item; each card opens like a normal lesson. */
  function findLesson(c, id) {
    const i = c.learn.findIndex((l, k) => String(l.id || k) === id);
    if (i >= 0) return { l: c.learn[i], list: c.learn, i, parent: null };
    for (const p of c.learn) {
      const j = (p.cards || []).findIndex((x) => String(x.id) === id);
      if (j >= 0) return { l: p.cards[j], list: p.cards, i: j, parent: p };
    }
    return null;
  }
  function renderTopic(el, s, l, i, c) {
    const href = (x) => '#subject/' + s.id + '/read/' + encodeURIComponent(x.id);
    el.innerHTML = back('#subject/' + s.id, H.nm(s)) +
      '<section class="card st-topic"><small class="st-kick">' + esc(H.nm(s)) + ' · ' + L('บทเรียน ', 'Lesson ') + (i + 1) + ' / ' + c.learn.length + '</small><h2>' + esc(tName(l)) + '</h2>' +
      (l.note ? '<p class="st-topic-note">' + esc(l.note) + '</p>' : '') +
      '<div class="st-topic-cards">' + l.cards.map((x) => '<a class="card st-tcard" data-id="' + esc(x.id || '') + '" href="' + href(x) + '"><b>' + esc(tName(x)) + '</b><small>' + esc(x.note || '') + '</small>' +
        '<i>' + ((x.body || []).length ? L('อ่านบทเรียน', 'Read') : L('ยังไม่มีเนื้อหา', 'Coming soon')) + ' →</i></a>').join('') + '</div></section>';
    dropFab();
  }
  function renderRead(el, s, id) {
    const c = C(s.id), f = findLesson(c, id);
    if (!f) { location.replace('#subject/' + s.id); return; }
    const { l, list, i, parent } = f;
    if (!parent && Array.isArray(l.cards)) return renderTopic(el, s, l, i, c);
    const prev = list[i - 1], next = list[i + 1], href = (x, k) => '#subject/' + s.id + '/read/' + encodeURIComponent(x.id || k);
    const up = parent ? href(parent, 0) : '#subject/' + s.id, upName = parent ? tName(parent) : H.nm(s);
    const body = Array.isArray(l.body) && l.body.length ? l.body : ['tip: ' + L('ยังไม่มีเนื้อหาในหัวข้อนี้ — เพิ่มได้ใน data/<วิชา>/lessons.js', 'Nothing here yet.')];
    el.innerHTML = back(up, upName) +
      '<section class="card st-read nt-paper' + (l.look ? ' nt-look-' + esc(l.look) : '') + '">' + zoomBar() + '<div class="nt-zoom"><small class="st-kick">' + esc(H.nm(s)) + ' · ' + (parent ? esc(tName(parent)) + ' · ' + (i + 1) + ' / ' + list.length : L('บทเรียน ', 'Lesson ') + (i + 1) + ' / ' + list.length) + '</small><h2><span>' + esc(tName(l)) + '</span></h2><div class="nt-cols">' + bodyHtml(body) + '</div></div></section>' +
      (l.test ? '<section class="card apt-go"><div><b>' + L('ลองทำแบบทดสอบ', 'Try the test') + '</b><p>' + L('มีโหมดฝึกแบบเฉลยทันที และโหมดสอบจับเวลา', 'Practise with answers, or take it against the clock') + '</p></div><a class="btn-p" href="#subject/' + s.id + '/test/' + l.test + '">' + L('ไปทำแบบทดสอบ', 'Open the test') + '</a></section>' : '') +
      '<div class="st-pn">' + (prev ? '<a class="btn-g" href="' + href(prev, i - 1) + '"><span class="arw back" aria-hidden="true"></span> ' + esc(tName(prev)) + '</a>' : '<span></span>') +
      (next ? '<a class="btn-p" href="' + href(next, i + 1) + '">' + esc(tName(next)) + ' → <kbd class="qz-key">Space</kbd></a>' : parent ? '<a class="btn-p" href="' + up + '">' + esc(upName) + ' →</a>' : '<a class="btn-p" href="#subject/' + s.id + '/exam">' + L('ไปทำข้อสอบ', 'Go to exams') + ' →</a>') + '</div>';
    dropFab(); document.body.insertAdjacentHTML('beforeend', quizFab(s, l, i));   // on body: .main has backdrop-filter, which would trap position:fixed
    bindZoom(el.querySelector('.nt-paper'));
    hydrate(el);
  }

  /* Space = next lesson, Shift+Space = previous (in a topic: open its first card) */
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^#subject\/[^/]+\/read\//.test(location.hash)) return;
    const m = document.getElementById('modal');
    if ((m && !m.classList.contains('hidden')) || (e.target.closest && e.target.closest('input, select, textarea, button, summary, [contenteditable], [role=button], [role=slider]'))) return;
    const a = document.querySelector(e.shiftKey ? '.st-pn > a.btn-g' : '.st-pn > a.btn-p, .st-topic-cards > a');
    if (!a) return;
    e.preventDefault(); location.hash = a.getAttribute('href'); window.scrollTo(0, 0);
  });

  /* ---------- Photos from Wikipedia (person cards) + 3D globe, filled in after a lesson renders ---------- */
  const WKEY = 'ms_wiki_v1';
  let WIKI = {};
  try { WIKI = JSON.parse(localStorage.getItem(WKEY) || '{}'); } catch (e) { /* ignore */ }
  function wikiPhoto(title) {
    const hit = WIKI[title];
    if (hit && Date.now() - hit.t < 7 * 864e5) return Promise.resolve(hit);
    return fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        const v = { src: j && j.thumbnail ? j.thumbnail.source : '', url: j && j.content_urls ? j.content_urls.desktop.page : 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title), t: Date.now() };
        WIKI[title] = v; try { localStorage.setItem(WKEY, JSON.stringify(WIKI)); } catch (e) { /* ignore */ }
        return v;
      }).catch(() => null);
  }
  function photos(root) {
    root.querySelectorAll('.nt-person[data-wiki]:not([data-done])').forEach((f) => {
      f.dataset.done = '1';
      /* local photo: 'img/ppl/x.jpg ~ credit' instead of a Wikipedia title */
      const loc = f.dataset.wiki.match(/^(img\/[\w\/.-]+)\s*~\s*(.+)$/);
      (loc ? Promise.resolve({ src: loc[1], credit: loc[2] }) : wikiPhoto(f.dataset.wiki)).then((v) => {
        if (!v || !v.src) return;
        const ph = f.querySelector('.ph');
        ph.innerHTML = '<img src="' + esc(v.src) + '" alt="' + esc(f.querySelector('b').textContent) + '" loading="lazy" referrerpolicy="no-referrer">';
        f.querySelector('figcaption').insertAdjacentHTML('beforeend', v.credit ? '<span class="nt-credit">' + L('ภาพ: ', 'Photo: ') + esc(v.credit) + '</span>' : '<a class="nt-credit" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + L('ภาพ: Wikipedia', 'Photo: Wikipedia') + '</a>');
      });
    });
  }
  window.MSWiki = { photos };
  let globeP = null, planeP = null, cubeP = null, fanP = null, ckP = null, ck7P = null;
  const lazy = (src, done) => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { done(); bad(); }; document.head.appendChild(s); });
  /* Wikimedia Commons photo + credit (artist · licence), cached a week */
  const CKEY = 'ms_cm_v2';
  let CM = {};
  try { CM = JSON.parse(localStorage.getItem(CKEY) || '{}'); } catch (e) { /* ignore */ }
  function commons(file) {
    const hit = CM[file];
    if (hit && Date.now() - hit.t < 7 * 864e5) return Promise.resolve(hit);
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&iiurlwidth=960&titles=' + encodeURIComponent(file);
    return fetch(u).then((r) => r.ok ? r.json() : null).then((j) => {
      const pg = j && j.query && j.query.pages ? Object.values(j.query.pages)[0] : null, ii = pg && pg.imageinfo ? pg.imageinfo[0] : null;
      if (!ii) return null;
      const md = ii.extmetadata || {}, strip = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      const v = { src: ii.thumburl || ii.url, orig: ii.url, url: ii.descriptionurl, by: strip(md.Artist && md.Artist.value).replace(/\(?https?:\/\/\S+\)?/g, '').trim().slice(0, 60), lic: strip(md.LicenseShortName && md.LicenseShortName.value), t: Date.now() };
      CM[file] = v; try { localStorage.setItem(CKEY, JSON.stringify(CM)); } catch (e) { /* ignore */ }
      return v;
    }).catch(() => null);
  }
  function commonsFill(f) {
    if (f.dataset.done) return; f.dataset.done = '1';
    commons(f.dataset.file).then((v) => {
      if (!v || !v.src) { f.classList.add('nt-photo-off'); return; }
      f.querySelector('.pimg').innerHTML = '<a href="' + esc(v.url) + '" target="_blank" rel="noopener"><img src="' + esc(v.src) + '" alt="' + esc(f.querySelector('figcaption').textContent) + '" loading="lazy" referrerpolicy="no-referrer"></a>';
      const img = f.querySelector('.pimg img');   // thumbnail failed (busy server) → try the original file once, then hide
      img.addEventListener('error', () => { if (v.orig && img.src !== v.orig && !img.dataset.retry) { img.dataset.retry = '1'; img.src = v.orig; } else f.classList.add('nt-photo-off'); });
      f.querySelector('figcaption').insertAdjacentHTML('beforeend', '<small class="nt-credit">' + L('ภาพ: ', 'Photo: ') + esc(v.by || 'Wikimedia Commons') + (v.lic ? ' · ' + esc(v.lic) : '') + ' · Wikimedia Commons</small>');
    });
  }
  window.MSCommons = { fill: commonsFill };
  function hydrate(root) {
    photos(root);
    root.querySelectorAll(".nt-photo[data-file]").forEach(commonsFill);
    if (root.querySelector('.nt-plane3d')) {
      if (!planeP) planeP = lazy('js/plane3d.js?v=17', () => { planeP = null; });
      planeP.then(() => window.MSPlane3D && window.MSPlane3D.mount(root)).catch(() => { /* offline */ });
    }
    if (root.querySelector('.nt-cube3d')) {
      if (!cubeP) cubeP = lazy('js/cube3d.js?v=1', () => { cubeP = null; });
      cubeP.then(() => window.MSCube3D && window.MSCube3D.mount(root)).catch(() => { /* offline */ });
    }
    if (window.MSJoy && root.querySelector('.nt-joy')) window.MSJoy.mount(root, L);
    if (window.MSDots && root.querySelector('.nt-dots')) window.MSDots.mount(root, L);
    if (window.MSPlay && root.querySelector('.nt-play')) window.MSPlay.mount(root, L);
    if (window.MSMem && root.querySelector('.nt-stm')) window.MSMem.mount(root, L);
    if (window.MSMulti && root.querySelector('.nt-mtask')) window.MSMulti.mount(root, L);
    if (root.querySelector('.nt-turbofan')) {
      if (!fanP) fanP = lazy('js/turbofan.js?v=5', () => { fanP = null; });
      fanP.then(() => window.MSTurbofan && window.MSTurbofan.mount(root)).catch(() => { /* offline */ });
    }
    if (root.querySelector('.nt-cockpit')) {
      if (!ckP) ckP = lazy('js/ckpanels.js?v=1', () => { ckP = null; }).then(() => lazy('js/cockpit.js?v=24', () => { ckP = null; }));
      ckP.then(() => window.MSCockpit && window.MSCockpit.mount(root)).catch(() => { /* offline */ });
      root.querySelectorAll('.ck-pair').forEach((w) => w.querySelector('.ck-fleet').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const bo = b.dataset.fl === 'b', h7 = w.querySelector('.nt-ck737');
        w.querySelectorAll('.ck-fleet button').forEach((q) => { q.classList.toggle('on', q === b); q.setAttribute('aria-pressed', q === b); });
        w.querySelector('.nt-cockpit').hidden = bo; h7.hidden = !bo;
        if (!bo) return;
        if (!ck7P) ck7P = lazy('js/cockpit737ov.js?v=1', () => { ck7P = null; }).then(() => lazy('js/cockpit737.js?v=4', () => { ck7P = null; }));
        ck7P.then(() => window.MSCockpit737 && window.MSCockpit737.mount(w)).catch(() => { h7.textContent = L('โหลดไม่ได้ ลองต่ออินเทอร์เน็ตแล้วกดใหม่', 'Could not load. Check the connection and try again'); });
      }));
    }
    if (!root.querySelector('.nt-globe')) return;
    if (!globeP) globeP = lazy('js/globe.js?v=4', () => { globeP = null; });
    globeP.then(() => window.MSGlobe && window.MSGlobe.mount(root)).catch(() => { /* offline */ });
  }


  /* ---------- Lesson zoom: tool on → left click = zoom in, right click (or Shift+click) = zoom out, at the clicked spot.
     The page reflows (CSS zoom), so nothing runs off the side. Level + tool state kept in localStorage. ---------- */
  const ZOOMS = [0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5];
  const ZKEY = 'ms_zoom_v2';
  let Z = { i: 4, on: null };
  try { Z = Object.assign(Z, JSON.parse(localStorage.getItem(ZKEY) || '{}')); } catch (e) { /* ignore */ }
  if (Z.on == null) Z.on = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);   // off by default on touch screens
  const saveZ = () => { try { localStorage.setItem(ZKEY, JSON.stringify(Z)); } catch (e) { /* ignore */ } };
  function zoomBar() {
    return '<div class="nt-zbar" role="toolbar" aria-label="' + L('ซูม', 'Zoom') + '">' +
      '<button type="button" class="nt-zt' + (Z.on ? ' on' : '') + '" data-z="tool" aria-pressed="' + Z.on + '" title="' + L('เครื่องมือซูม: คลิกซ้าย = ขยาย · คลิกขวา = ย่อ', 'Zoom tool: left click = in · right click = out') + '">' +
        ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>') + '<span>' + L('ซูม', 'Zoom') + '</span></button>' +
      '<button type="button" data-z="-" aria-label="' + L('ย่อ', 'Zoom out') + '" title="' + L('ย่อ', 'Zoom out') + '">' + ic('<path d="M6 12h12"/>') + '</button>' +
      '<button type="button" class="nt-zp" data-z="0" title="' + L('กลับเป็น 100%', 'Reset to 100%') + '">' + Math.round(ZOOMS[Z.i] * 100) + '%</button>' +
      '<button type="button" data-z="+" aria-label="' + L('ขยาย', 'Zoom in') + '" title="' + L('ขยาย', 'Zoom in') + '">' + ic('<path d="M12 6v12M6 12h12"/>') + '</button></div>';
  }
  function applyZoom(paper) {
    const z = ZOOMS[Z.i], box = paper.querySelector('.nt-zoom');
    box.style.zoom = z === 1 ? '' : String(z);
    paper.classList.toggle('nt-big', z >= 1.3);        // big text → one column so lines stay readable
    paper.classList.toggle('nt-tool', Z.on);
    const p = paper.querySelector('.nt-zp'); if (p) p.textContent = Math.round(z * 100) + '%';
    const t = paper.querySelector('.nt-zt'); if (t) { t.classList.toggle('on', Z.on); t.setAttribute('aria-pressed', String(Z.on)); }
  }
  function stepZoom(paper, d, x, y) {
    const ni = Math.max(0, Math.min(ZOOMS.length - 1, Z.i + d));
    if (ni === Z.i) return;
    let anchor = null, top0 = 0;                        // keep the clicked line under the pointer
    if (x != null) { anchor = document.elementFromPoint(x, y); if (anchor && paper.contains(anchor)) top0 = anchor.getBoundingClientRect().top; else anchor = null; }
    Z.i = ni; saveZ(); applyZoom(paper);
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - top0);
  }
  function bindZoom(paper) {
    applyZoom(paper);
    let down = null;
    paper.addEventListener('mousedown', (e) => { down = [e.clientX, e.clientY]; });
    paper.addEventListener('click', (e) => {
      const fold = e.target.closest('.nt-fb');
      if (fold) { fold.setAttribute('aria-expanded', String(fold.closest('.nt-sec').classList.toggle('open'))); return; }
      const b = e.target.closest('[data-z]');
      if (b) { const k = b.dataset.z; if (k === 'tool') { Z.on = !Z.on; saveZ(); applyZoom(paper); } else if (k === '0') { Z.i = 4; saveZ(); applyZoom(paper); } else stepZoom(paper, k === '+' ? 1 : -1); return; }
      if (!Z.on || e.target.closest('a, button, input, summary, .nt-zbar')) return;
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;   // a drag (selecting text) is not a zoom click
      const sel = window.getSelection && String(window.getSelection()); if (sel) return;
      stepZoom(paper, e.shiftKey || e.altKey ? -1 : 1, e.clientX, e.clientY);
    });
    paper.addEventListener('contextmenu', (e) => {
      const mouse = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;   // a mouse zooms out even with the tool off; a long press on touch screens does not
      if ((!Z.on && !mouse) || e.target.closest('a, input, textarea, .nt-zbar') || String(window.getSelection())) return;   // selected text keeps the Copy menu
      e.preventDefault(); stepZoom(paper, -1, e.clientX, e.clientY);
    });
  }
  document.addEventListener('keydown', (e) => {
    const paper = document.querySelector('.nt-paper'); if (!paper || e.target.closest('input, textarea, select')) return;
    if (e.key === 'Escape' && Z.on) { Z.on = false; saveZ(); applyZoom(paper); }
    else if ((e.key === '+' || e.key === '=') && !e.ctrlKey && !e.metaKey) stepZoom(paper, 1);
    else if (e.key === '-' && !e.ctrlKey && !e.metaKey) stepZoom(paper, -1);
    else if (e.key === '0' && !e.ctrlKey && !e.metaKey) { Z.i = 4; saveZ(); applyZoom(paper); }
  });
  /* ---------- Quick quiz of one lesson (floating button on the lesson page) ----------
     questions: window.MS_QUIZ['<lesson id>'] (data/<subject>/quiz.js) or lesson.quiz; best score key 'lq-<lesson id>' */
  const lessonQs = (l) => ((window.MS_QUIZ || {})[l.id] || l.quiz || []).filter(okQ);
  function renderLessonQuiz(el, s, path, id) {
    const c = C(s.id), f = findLesson(c, id), l = f && f.l, k = f ? f.i : -1, qs = l ? lessonQs(l) : [];
    const read = '#subject/' + s.id + '/read/' + encodeURIComponent(id);
    if (!qs.length) { location.replace(l ? read : '#subject/' + s.id); return; }
    renderQuiz(el, s, path, null, { id: 'lq-' + (l.id || k), title: L('ควิซ', 'Quiz') + ' · ' + (l.title || ''), en: 'Quiz · ' + (l.en || l.title || ''), questions: qs.length > 10 ? qs.slice().sort(() => Math.random() - 0.5).slice(0, 10) : qs, back: read });
  }
  const dropFab = () => document.querySelectorAll('body > .nt-qfab').forEach((x) => x.remove());
  window.addEventListener('hashchange', () => { if (!/^#subject\/[^/]+\/read\//.test(location.hash)) dropFab(); });
  function quizFab(s, l, k) {
    const tot = lessonQs(l).length, n = Math.min(10, tot);
    if (!n) return '';
    const b = P.best['lq-' + (l.id || k)];
    return '<a class="nt-qfab" href="#subject/' + s.id + '/lquiz/' + encodeURIComponent(l.id || k) + '" title="' + L('ควิซท้ายบท ' + n + ' ข้อ', 'Chapter quiz, ' + n + ' questions') + '">' +
      ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>') +
      '<span><b>' + L('ควิซบทนี้', 'Chapter quiz') + '</b><small>' + (b != null ? L('ดีที่สุด ', 'best ') + b + '% · ' : '') + (tot > n ? L('สุ่ม ' + n + ' จาก ' + tot + ' ข้อ', n + ' of ' + tot + ' questions') : n + ' ' + L('ข้อ · ง่าย', 'questions · easy')) + '</small></span></a>';
  }

  /* ---------- Shape my weakness ---------- */
  function renderWeak(el, path, host) {
    if (Q && Q.path !== path) { Q = null; clearInterval(timer); }
    el.onclick = null; dropFab();
    const need = DATA_SUBJECTS.filter((sid) => !loaded[sid] && Object.keys(P.wrong).some((k) => P.wrong[k].s === sid));
    if (need.length) {
      el.innerHTML = '<section class="card st-load"><span class="spin"></span>' + L('กำลังโหลดเนื้อหา…', 'Loading content…') + '</section>';
      Promise.all(need.map(loadContent)).then(() => { if ('#' + path === location.hash) render(el, path, host); })
        .catch(() => { el.innerHTML = '<section class="card"><p>' + L('โหลดเนื้อหาไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่', 'Could not load the content. Check your connection and try again.') + '</p></section>'; });
      return;
    }
    const sid = path.split('/')[1];
    if (sid) {                                   // practice round
      const only = sid === 'all' ? '' : sid, s = only ? H.subj(only) : { id: 'weakness', th: 'ทุกวิชา', en: 'All subjects', c: 'var(--c4)' };
      const items = s ? weakItems(only).slice(0, WEAK_MAX) : [];
      if (!s || (!items.length && !(Q && Q.path === path))) { location.replace('#weakness'); return; }
      const fresh = !Q;
      renderQuiz(el, s, path, null, { id: 'weak', title: 'Shape my weakness', en: 'Shape my weakness', questions: items.map((x) => x.q), back: '#weakness' });
      if (fresh && Q) { Q.weak = true; Q.from = new Map(items.map((x) => [x.q, x.sid])); }
      return;
    }
    const all = weakItems(''), n = all.length;
    let html = '<div class="st-head"><div><h2>Shape my weakness</h2><p class="wk-sub">' + L('ข้อที่ตอบผิดจากควิซและข้อสอบทุกวิชาจะมารวมที่นี่ ตอบถูก ' + CLEAR + ' ครั้งติดกัน ข้อนั้นจะออกจากรายการเอง', 'Every question you get wrong, from all quizzes and exams. Answer it right ' + CLEAR + ' times in a row and it leaves the list') + '</p></div></div>';
    if (!n) html += '<section class="card st-empty">' + ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>') + '<b>' + L('ยังไม่มีข้อที่ต้องแก้', 'Nothing to fix yet') + '</b><p>' + L('ทำควิซหรือข้อสอบ แล้วข้อที่ตอบผิดจะมาอยู่ที่นี่ให้ฝึกซ้ำ', 'Take a quiz or an exam and the questions you miss will wait here') + '</p><a class="btn-p" href="#subjects">' + L('ไปเลือกวิชา', 'Choose a subject') + '</a></section>';
    else {
      const m = Math.min(WEAK_MAX, n);
      html += '<section class="card st-mock"><div><h3>' + L('ต้องฝึกอีก ' + n + ' ข้อ', n + (n === 1 ? ' question' : ' questions') + ' to practise') + '</h3><p>' + (n > m ? L('รอบละ ' + m + ' ข้อ เริ่มจากข้อที่ผิดบ่อยที่สุด', m + ' per round, most-missed first') : L('รวมทุกวิชา สลับข้อและตัวเลือกให้ทุกครั้ง', 'All subjects, shuffled every time')) + '</p></div><a class="btn-p" href="#weakness/all">' + L('เริ่มฝึก', 'Start') + '</a></section>';
      const row = (x) => '<details class="wk-q"><summary><i class="st-num">×' + x.w.n + '</i><span>' + esc(x.q.q) + '<small>' + esc(tName(x.l)) + ' · ' + L('ผิด ' + x.w.n + ' ครั้ง', 'missed ' + x.w.n + '×') + (x.w.ok ? ' · ' + L('ถูกแล้ว ' + x.w.ok + '/' + CLEAR, 'right ' + x.w.ok + '/' + CLEAR) : '') + '</small></span>' + ic('<path d="m6 9 6 6 6-6"/>') + '</summary><div class="wk-a">' +
        (x.q.type === 'match' ? '<table class="st-pairs">' + x.q.pairs.map((p) => '<tr><td>' + esc(p[0]) + '</td><td>' + esc(p[1]) + '</td></tr>').join('') + '</table>' : '<p class="st-a">' + ic('<path d="m5 12 5 5 9-10"/>') + '<b>' + esc(answerText(x.q)) + '</b></p>') +
        (x.q.ex ? '<p class="st-ex">' + esc(x.q.ex) + '</p>' : '') +
        '<div class="wk-act">' + (x.lid ? '<a class="btn-g" href="#subject/' + x.sid + '/read/' + encodeURIComponent(x.lid) + '">' + L('อ่านบทนี้', 'Read the lesson') + '</a>' : '') + '<button class="btn-g" data-wk="' + esc(x.k) + '">' + L('จำได้แล้ว เอาออก', 'Got it, remove') + '</button></div></div></details>';
      html += '<div class="wk-list">' + DATA_SUBJECTS.map((id) => {
        const it = all.filter((x) => x.sid === id), s = H.subj(id); if (!it.length) return '';
        return '<section class="card"><div class="c-head"><h2><i class="sw" style="background:' + s.c + '"></i>' + esc(H.nm(s)) + ' <small class="lbl">' + it.length + ' ' + L('ข้อ', it.length === 1 ? 'question' : 'questions') + '</small></h2><a class="btn-g" href="#weakness/' + id + '">' + L('ฝึกวิชานี้', 'Practise') + '</a></div>' +
          it.slice(0, 10).map(row).join('') + (it.length > 10 ? '<details class="wk-more"><summary>' + L('แสดงอีก ' + (it.length - 10) + ' ข้อ', 'Show ' + (it.length - 10) + ' more') + '</summary>' + it.slice(10).map(row).join('') + '</details>' : '') + '</section>';
      }).join('') + '</div>';
    }
    el.innerHTML = html;
    el.onclick = (e) => { const b = e.target.closest('[data-wk]'); if (!b) return; delete P.wrong[b.dataset.wk]; saveP(); renderWeak(el, path, host); if (H.nav) H.nav(); };
    if (H.nav) H.nav();
  }

  /* ---------- Exam runner ---------- */
  function startQuiz(s, path, set) {
    const qs = set ? shuffle(set.questions.filter(okQ)) : shuffle([].concat(...C(s.id).exam.map((x) => x.questions.filter(okQ)))).slice(0, 20);
    Q = { path, sid: s.id, set, items: qs.map((q) => ({ q, opts: q.type === 'mc' ? shuffle(q.o.map((t, j) => ({ t, c: j === q.a }))) : null })),
      i: 0, ok: 0, fixed: 0, done: false, picked: null, start: Date.now(), wrong: [], match: null };
    clearInterval(timer);
    timer = setInterval(() => { const t = document.getElementById('st-time'); if (!t || !Q || Q.done) return clearInterval(timer); t.textContent = fmtT(Math.floor((Date.now() - Q.start) / 1000)); }, 1000);
  }
  function renderQuiz(el, s, path, id, given) {
    const c = C(s.id), set = given || (id != null ? c.exam.find((x, k) => String(x.id || k) === id) : null);
    if ((id != null && !set) || (!Q || Q.path !== path) && !(set ? set.questions.filter(okQ).length : c.exam.some((x) => x.questions.some(okQ)))) { location.replace('#subject/' + s.id + '/exam'); return; }
    if (!Q || Q.path !== path) { startQuiz(s, path, set); Q.lesson = !!given; Q.back = given ? given.back : '#subject/' + s.id + '/exam'; }
    const draw = () => { el.innerHTML = Q.done ? resultHtml(s) : questionHtml(s); };
    draw();
    el.onclick = (e) => {
      const t = e.target;
      if (t.closest('[data-quit]') && !Q.done && (Q.i > 0 || Q.picked != null) && !window.confirm(L('ออกจากการสอบ? คะแนนรอบนี้จะไม่ถูกบันทึก', 'Leave the exam? This attempt will not be saved'))) { e.preventDefault(); return; }
      if (Q.done) { if (t.closest('[data-again]')) { e.preventDefault(); Q = null; render(el, path, H); } return; }
      const it = Q.items[Q.i], q = it.q;
      const o = t.closest('[data-opt]');
      if (o && Q.picked == null) {
        const j = +o.dataset.opt; Q.picked = j;
        grade(q.type === 'mc' ? it.opts[j].c : ([true, false][j] === q.a));
        return draw();
      }
      const m = t.closest('[data-side]');
      if (m && Q.picked == null) {
        const M = Q.match, side = m.dataset.side, j = +m.dataset.j; M.bad = null;
        if (!M.sel || M.sel.side === side) { M.sel = { side, j }; return draw(); }
        const a = side === 'l' ? M.left[j] : M.left[M.sel.j], b = side === 'r' ? M.right[j] : M.right[M.sel.j];
        if (a.k === b.k) M.done[a.k] = true; else { M.miss++; M.bad = { side, j }; }
        M.sel = null;
        if (Object.keys(M.done).length === q.pairs.length) { Q.picked = 0; grade(M.miss === 0); }
        return draw();
      }
      if (t.closest('[data-next]')) { Q.picked = null; Q.i++; if (Q.i >= Q.items.length) finish(s); return draw(); }
    };
  }
  // Space = the "next" button, once the question is answered (before that it does nothing, so no question is skipped by accident)
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey || !Q || Q.done || Q.picked == null) return;
    if (e.target.closest && e.target.closest('input, select, textarea, a, [contenteditable]')) return;
    const m = document.getElementById('modal'), b = document.querySelector('#view [data-next]');
    if (!b || (m && !m.classList.contains('hidden'))) return;
    e.preventDefault();
    if (!e.repeat) b.click();                    // holding the key moves one question only
  });
  const mark = (ok) => '<span class="qz-mk ' + (ok ? 'ok' : 'no') + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + (ok ? 'M6 12.5l4 4 8-9' : 'M7.5 7.5l9 9M16.5 7.5l-9 9') + '"/></svg></span>';
  function grade(right) { const it = Q.items[Q.i]; it.right = right; if (right) Q.ok++; else Q.wrong.push(it.q); if (noteAnswer(itemSid(it), it.q, right)) Q.fixed++; if (H.nav) H.nav(); }
  const itemSid = (it) => (Q.from && Q.from.get(it.q)) || Q.sid;
  function questionHtml(s) {
    const it = Q.items[Q.i], q = it.q, n = Q.items.length, answered = Q.picked != null;
    let body = '';
    if (q.type === 'mc' || q.type === 'tf') {
      const opts = q.type === 'mc' ? it.opts.map((o) => ({ t: o.t, c: o.c })) : [{ t: L('ถูก', 'True'), c: q.a === true }, { t: L('ผิด', 'False'), c: q.a !== true }];
      body = '<div class="qz-opts' + (q.type === 'tf' ? ' tf' : '') + '">' + opts.map((o, j) => {
        const cls = answered ? (o.c ? ' good' : (j === Q.picked ? ' bad' : ' dim')) : '';
        return '<button class="qz-opt' + cls + '" data-opt="' + j + '"' + (answered ? ' disabled' : '') + '>' + (cls === ' good' || cls === ' bad' ? mark(cls === ' good') : q.type === 'mc' ? '<i>' + 'ABCDEFGH'[j] + '</i>' : '') + '<span>' + esc(o.t) + '</span></button>';
      }).join('') + '</div>';
    } else {
      if (!Q.match || Q.match.i !== Q.i) Q.match = { i: Q.i, left: shuffle(q.pairs.map((p, k) => ({ t: p[0], k }))), right: shuffle(q.pairs.map((p, k) => ({ t: p[1], k }))), sel: null, done: {}, miss: 0, bad: null };
      const M = Q.match;
      const col = (side, arr) => '<div class="mt-col">' + arr.map((x, j) => {
        const st = M.done[x.k] ? ' good' : (M.sel && M.sel.side === side && M.sel.j === j ? ' on' : '') + (M.bad && M.bad.side === side && M.bad.j === j ? ' bad' : '');
        return '<button class="qz-opt mt' + st + '" data-side="' + side + '" data-j="' + j + '"' + (M.done[x.k] || answered ? ' disabled' : '') + '><span>' + esc(x.t) + '</span></button>';
      }).join('') + '</div>';
      body = '<p class="c-sub">' + L('กดซ้าย 1 ช่อง แล้วกดขวาที่เป็นคู่กัน', 'Tap one on the left, then its pair on the right') + '</p><div class="mt-grid">' + col('l', M.left) + col('r', M.right) + '</div>';
    }
    const good = answered && it.right;
    const fb = answered ? '<div class="qz-fb ' + (good ? 'ok' : 'no') + '"><b>' + mark(good) + (good ? L('ถูกต้อง', 'Correct') : q.type === 'match' ? L('จับคู่ครบแล้ว แต่มีครั้งที่จับผิด', 'All matched, with some wrong tries') : L('ยังไม่ถูก', 'Not quite')) + '</b>' +
      (!good && q.type !== 'match' ? '<p>' + L('คำตอบ', 'Answer') + ': <strong>' + esc(answerText(q)) + '</strong></p>' : '') + (q.ex ? '<p>' + esc(q.ex) + '</p>' : '') +
      '<button class="btn-p" data-next>' + (Q.i + 1 < n ? L('ข้อต่อไป', 'Next') : L('ดูผลสอบ', 'See results')) + ' <kbd class="qz-key">Space</kbd></button></div>' : '';
    const d = DIFF[q.d];
    return '<div class="qz-top"><a class="st-x" href="' + Q.back + '" data-quit aria-label="' + L('ออก', 'Exit') + '">' + ic('<path d="M6 6l12 12M18 6 6 18"/>') + '</a>' +
      '<div class="qz-prog"><b style="width:' + Math.round(Q.i / n * 100) + '%"></b></div><span class="qz-n">' + (Q.i + 1) + '/' + n + '</span>' +
      '<span class="qz-time" id="st-time">' + fmtT(Math.floor((Date.now() - Q.start) / 1000)) + '</span></div>' +
      '<section class="card qz"><small class="st-kick">' + esc(H.nm(Q.weak ? H.subj(itemSid(it)) : s)) + ' · ' + esc(Q.set ? tName(Q.set) : L('สอบจำลอง', 'Mock exam')) + (d ? ' · ' + L(d[0], d[1]) : '') + '</small>' +
      '<p class="qz-q">' + esc(q.q) + '</p>' + body + fb + '</section>';
  }
  function finish(s) {
    Q.done = true; clearInterval(timer);
    const n = Q.items.length; Q.pct = Math.round(Q.ok / n * 100); Q.secs = Math.round((Date.now() - Q.start) / 1000);
    if (Q.weak) {                                // one log entry per subject in the round
      const by = {}; Q.items.forEach((it) => { const b = by[itemSid(it)] = by[itemSid(it)] || { n: 0, ok: 0 }; b.n++; if (it.right) b.ok++; });
      Object.keys(by).forEach((k) => H.addLog(k, 'practice', Math.max(1, Math.round(Q.secs / 60 * by[k].n / n)), Math.round(by[k].ok / by[k].n * 100), { q: by[k].n, ok: by[k].ok, sec: Math.round(Q.secs * by[k].n / n) }));
      return;
    }
    Q.record = setBest(Q.set ? (Q.set.id || String(C(s.id).exam.indexOf(Q.set))) : 'mock-' + s.id, Q.pct);
    H.addLog(s.id, Q.set ? 'practice' : 'mock', Math.max(1, Math.round(Q.secs / 60)), Q.pct, { q: n, ok: Q.ok, sec: Q.secs });
  }
  function resultHtml(s) {
    const n = Q.items.length;
    return back(Q.back, Q.weak ? 'Shape my weakness' : Q.lesson ? L('กลับไปบทเรียน', 'Back to the lesson') : L('กลับไปหน้าข้อสอบ', 'Back to exams')) +
      '<section class="card qz-res"><small class="st-kick">' + esc(H.nm(s)) + ' · ' + esc(Q.set ? tName(Q.set) : L('สอบจำลอง', 'Mock exam')) + '</small>' +
      '<div class="qz-big">' + Q.pct + '%</div><p>' + L('ถูก ' + Q.ok + ' จาก ' + n + ' ข้อ · ใช้เวลา ' + fmtT(Q.secs) + ' · เฉลี่ยข้อละ ' + H.perQ(Q.secs / n), Q.ok + ' of ' + n + ' correct · time ' + fmtT(Q.secs) + ' · ' + H.perQ(Q.secs / n) + ' per question') + '</p>' +
      '<p class="qz-pass ' + (Q.pct >= 60 ? 'ok' : 'no') + '">' + (Q.pct >= 60 ? L('ผ่านเกณฑ์ 60%', 'Passed the 60% mark') : L('ยังไม่ถึงเกณฑ์ 60% ทบทวนแล้วลองใหม่', 'Below the 60% mark. Review and try again')) + (Q.record ? ' · ' + L('สถิติใหม่!', 'New best!') : '') + '</p>' +
      '<p class="c-sub">' + L('บันทึกลง "บันทึกการอ่าน" แล้ว', 'Saved to your study log') + '</p>' +
      (Q.fixed ? '<p class="qz-pass ok">' + L('แก้จุดอ่อนได้แล้ว ' + Q.fixed + ' ข้อ', Q.fixed + ' fixed and off the list') + '</p>' : '') +
      (Q.wrong.length && !Q.weak ? '<p class="c-sub">' + L('ข้อที่ผิดถูกเก็บไว้ใน ', 'Missed questions are saved in ') + '<a class="wk-link" href="#weakness">Shape my weakness</a></p>' : '') +
      '<div class="m-act"><a class="btn-g" href="' + Q.back + '">' + L('กลับ', 'Back') + '</a><a class="btn-p" href="#' + Q.path + '" data-again>' + L('ทำอีกครั้ง', 'Try again') + '</a></div></section>' +
      (Q.wrong.length ? '<section class="card"><h3 class="st-h3">' + L('ทบทวนข้อที่ผิด (' + Q.wrong.length + ')', 'Review your mistakes (' + Q.wrong.length + ')') + '</h3><ol class="st-sum">' +
        Q.wrong.map((q) => '<li><p class="st-q">' + esc(q.q) + '</p>' + (q.type === 'match'
          ? '<table class="st-pairs">' + q.pairs.map((p) => '<tr><td>' + esc(p[0]) + '</td><td>' + esc(p[1]) + '</td></tr>').join('') + '</table>'
          : '<p class="st-a">' + ic('<path d="m5 12 5 5 9-10"/>') + '<b>' + esc(answerText(q)) + '</b></p>') + (q.ex ? '<p class="st-ex">' + esc(q.ex) + '</p>' : '') + '</li>').join('') + '</ol></section>' : '');
  }

  // lesson title for the reading timer in dash.js; null until the subject is loaded
  const lessonName = (sid, id) => { const f = loaded[sid] && findLesson(C(sid), id); return f ? { th: f.l.title || f.l.en, en: f.l.en || f.l.title } : null; };
  window.STUDY = { render, weakCount, lessonName };

  /* Every "→" on the site is shown as a rounded chevron icon (user request 2026-12-24).
     HTML text: <span class="arw">; inside SVG figures (no HTML allowed): a "›" tspan. */
  const ARW_SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|title)$/;
  function arrows(root) {
    if (!root) return;
    if (root.nodeType === 3) root = root.parentNode;
    if (!root || root.nodeType !== 1 || !root.textContent.includes('→')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) if (w.currentNode.nodeValue.includes('→')) list.push(w.currentNode);
    list.forEach((n) => {
      const p = n.parentNode;
      if (!p || ARW_SKIP.test(p.nodeName) || (p.closest && p.closest('[contenteditable]'))) return;
      const svg = p.closest && p.closest('svg'), frag = document.createDocumentFragment();
      n.nodeValue.split('→').forEach((s, i) => {
        if (i) {
          let ic;
          if (svg) { ic = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); ic.setAttribute('class', 'arw-t'); ic.textContent = '›'; }
          else { ic = document.createElement('span'); ic.className = 'arw'; ic.setAttribute('aria-hidden', 'true'); }
          frag.appendChild(ic);
        }
        if (s) frag.appendChild(document.createTextNode(s));
      });
      p.replaceChild(frag, n);
    });
  }
  function arrowsOn() {
    arrows(document.body);
    new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === 'characterData') arrows(m.target);
      else m.addedNodes.forEach(arrows);
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) arrowsOn(); else document.addEventListener('DOMContentLoaded', arrowsOn);
})();
