/* MORNING STAR - 3D globe for lessons (line 'globe: <preset>' in a lesson body).
   Plain canvas, orthographic projection, no libraries. Map: data/world.js (Natural Earth, public domain).
   Drag = rotate · wheel / pinch / buttons = zoom · click a country or a marker = info card.
   Layers: continents, ASEAN, OPEC, NATO, conflicts, landmarks, 2026 news; plus a "guess the country" game. */
(function () {
  'use strict';
  const RAD = Math.PI / 180;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let thNames = null;
  try { thNames = new Intl.DisplayNames(['th'], { type: 'region' }); } catch (e) { /* old browser: English only */ }
  const thName = (iso, en) => { if (thNames && /^[A-Z]{2}$/.test(iso)) { try { const n = thNames.of(iso); if (n && n !== iso) return n; } catch (e) { /* ignore */ } } return en; };

  const CONT = { 'Asia': 'เอเชีย', 'Africa': 'แอฟริกา', 'Europe': 'ยุโรป', 'North America': 'อเมริกาเหนือ', 'South America': 'อเมริกาใต้', 'Oceania': 'โอเชียเนีย', 'Antarctica': 'แอนตาร์กติกา', 'Seven seas (open ocean)': 'เกาะกลางมหาสมุทร' };
  /* one clear colour per continent (light / dark theme) */
  const CONT_FILL = { 'Asia': '#F7CE5B', 'Africa': '#F4A259', 'Europe': '#B79CEB', 'North America': '#7FCB8F', 'South America': '#F28C9A', 'Oceania': '#62C9C3', 'Antarctica': '#F5F7FA', 'Seven seas (open ocean)': '#DDE3EA' };
  const CONT_DARK = { 'Asia': '#B8932E', 'Africa': '#B87132', 'Europe': '#7E66B8', 'North America': '#4E9460', 'South America': '#B65A68', 'Oceania': '#3A938E', 'Antarctica': '#AEB6C2', 'Seven seas (open ocean)': '#6B7385' };
  /* where to write the continent names */
  const CONT_LBL = [['เอเชีย', 95, 47], ['แอฟริกา', 20, 6], ['ยุโรป', 18, 53], ['อเมริกาเหนือ', -102, 46], ['อเมริกาใต้', -60, -14], ['โอเชียเนีย', 134, -25], ['แอนตาร์กติกา', 20, -78]];
  const SETS = {
    asean: { name: 'อาเซียน (11)', c: ['TH', 'MM', 'LA', 'KH', 'VN', 'MY', 'SG', 'BN', 'ID', 'PH', 'TL'], note: 'ติมอร์-เลสเตเป็นสมาชิกที่ 11 (ต.ค. 2025) · ประธาน 2026 ฟิลิปปินส์' },
    opec: { name: 'OPEC (11)', c: ['DZ', 'CG', 'GQ', 'GA', 'IR', 'IQ', 'KW', 'LY', 'NG', 'SA', 'VE'], note: 'UAE ออกจาก OPEC 1 พ.ค. 2026 · ผู้ก่อตั้ง 5: ซาอุฯ อิรัก อิหร่าน คูเวต เวเนซุเอลา' },
    nato: { name: 'NATO (32)', c: ['US', 'CA', 'GB', 'FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'LU', 'DK', 'NO', 'IS', 'TR', 'GR', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'SI', 'HR', 'AL', 'ME', 'MK', 'EE', 'LV', 'LT', 'FI', 'SE'], note: 'สมาชิกล่าสุด สวีเดน (มี.ค. 2024) ก่อนหน้านั้น ฟินแลนด์ (2023)' }
  };
  /* conflicts: side A / side B countries + a marker */
  const WARS = [
    { id: 'ru-ua', t: 'รัสเซีย vs ยูเครน', why: 'NATO ขยายตะวันออก · ไครเมีย / ดอนบาส · ยูเครนหันหาตะวันตก', a: ['RU'], b: ['UA'], at: [36, 48.5], s: 'เริ่ม 24 ก.พ. 2022 · เข้าปีที่ 5 · ธ.ค. 2026 มีหยุดยิงช่วงเทศกาลและแลกเชลย 3,404 คน ยังไม่มีข้อตกลงสันติภาพ', p: [['Vladimir_Putin', 'Putin'], ['Volodymyr_Zelenskyy', 'Zelenskyy']] },
    { id: 'il-gz', t: 'อิสราเอล vs ฮามาส (กาซา)', why: 'ดินแดนปาเลสไตน์ · ฮามาสบุก 7 ต.ค. · ตัวประกัน', a: ['IL'], b: ['PS'], at: [34.4, 31.4], s: 'เริ่ม 7 ต.ค. 2023 · หยุดยิง ต.ค. 2025 ตามแผน 20 ข้อของ Trump · Board of Peace ดูแลกาซา · ฮามาสได้ผู้นำใหม่ Khalil al-Hayya (ก.ค. 2026)', p: [['Gadi_Eisenkot', 'Eisenkot'], ['Khalil_al-Hayya', 'al-Hayya']] },
    { id: 'ir', t: 'สหรัฐฯ + อิสราเอล vs อิหร่าน', why: 'โครงการนิวเคลียร์ · ขีปนาวุธ · หนุนกลุ่มติดอาวุธ', a: ['US', 'IL'], b: ['IR'], at: [53, 32.5], s: 'สงคราม 12 วัน มิ.ย. 2025 · สงครามใหญ่เริ่ม 28 ก.พ. 2026 Ali Khamenei เสียชีวิต · ช่องแคบฮอร์มุซถูกปิด · หยุดยิง เม.ย. 2026 และ MOU 17 มิ.ย. 2026 แต่ยังตึงเครียด', p: [['Donald_Trump', 'Trump'], ['Mojtaba_Khamenei', 'Mojtaba Khamenei']] },
    { id: 'th-kh', t: 'ไทย vs กัมพูชา (ชายแดน)', why: 'เส้นเขตแดน · ปราสาทตาเมือนธม / พระวิหาร · ทุ่นระเบิด', a: ['TH'], b: ['KH'], at: [104, 14.4], s: 'ปะทะ พ.ค. และ 24 ก.ค. 2025 · หยุดยิง (มาเลเซียไกล่เกลี่ย) · ปะทะอีกครั้ง ธ.ค. 2025 หยุดยิง 27 ธ.ค. · พ.ค. 2026 ไทยยกเลิก MOU 2544 กัมพูชาใช้กระบวนการ UNCLOS', p: [['Anutin_Charnvirakul', 'อนุทิน'], ['Hun_Manet', 'Hun Manet']] },
    { id: 'mm', t: 'สงครามกลางเมืองเมียนมา', why: 'รัฐประหาร 2021 · ต้านเผด็จการทหาร · ชนกลุ่มน้อย', a: ['MM'], b: [], at: [96, 21], s: 'กองทัพ vs NUG / PDF และกองกำลังชาติพันธุ์ ตั้งแต่รัฐประหาร ก.พ. 2021 · เสียชีวิตเกิน 100,000 คน · Min Aung Hlaing เป็นประธานาธิบดี เม.ย. 2026', p: [['Min_Aung_Hlaing', 'Min Aung Hlaing']] },
    { id: 'sd', t: 'สงครามกลางเมืองซูดาน', why: 'แย่งอำนาจ 2 นายพล · ควบรวม RSF เข้ากองทัพ · ทองคำ', a: ['SD'], b: [], at: [30, 15], s: 'กองทัพ (SAF, al-Burhan) vs กองกำลัง RSF (Hemedti) ตั้งแต่ เม.ย. 2023 · กองทัพยึดคาร์ทูมคืน RSF คุมดาร์ฟูร์ · ผู้พลัดถิ่นเกือบ 12 ล้านคน', p: [['Abdel_Fattah_al-Burhan', 'al-Burhan'], ['Hemedti', 'Hemedti']] },
    { id: 'in-pk', t: 'อินเดีย vs ปากีสถาน', why: 'แคชเมียร์ · ก่อการร้าย Pahalgam', a: ['IN'], b: ['PK'], at: [75, 34], s: 'ปะทะ 4 วัน พ.ค. 2025 (ปฏิบัติการ Sindoor หลังเหตุโจมตีที่ Pahalgam แคชเมียร์) หยุดยิง 10 พ.ค. 2025 · ยังตึงเครียด', p: [['Narendra_Modi', 'Modi']] },
    { id: 've', t: 'สหรัฐฯ vs เวเนซุเอลา', why: 'ยาเสพติด · น้ำมัน · ระบอบ Maduro', a: ['US'], b: ['VE'], at: [-66.9, 10.5], s: '3 ม.ค. 2026 สหรัฐฯ โจมตีการากัสและจับตัว Nicolás Maduro ไปขึ้นศาลนิวยอร์ก · Delcy Rodríguez เป็นรักษาการประธานาธิบดี', p: [['Delcy_Rodríguez', 'Delcy Rodríguez']] }
  ];
  const MARKS = {
    land: [
      ['Challenger Deep', 'จุดลึกที่สุดในโลก (ร่องลึกมาเรียนา) ~10,900 m', 142.2, 11.35],
      ['Everest', 'ยอดเขาสูงที่สุดในโลก 8,849 m (เนปาล–จีน)', 86.93, 27.99],
      ['คลองสุเอซ', 'เชื่อมทะเลเมดิเตอร์เรเนียน–ทะเลแดง (อียิปต์)', 32.35, 30.6],
      ['Oymyakon', 'เมืองหนาวที่สุดที่มีคนอยู่ (รัสเซีย)', 142.79, 63.46],
      ['Angel Falls', 'น้ำตกสูงที่สุดในโลก (เวเนซุเอลา)', -62.54, 5.97],
      ['Victoria Falls', 'น้ำตกม่านน้ำใหญ่ที่สุด (แซมเบีย–ซิมบับเว)', 25.86, -17.92],
      ['ทะเลสาบสุพีเรีย', 'ทะเลสาบน้ำจืดใหญ่ที่สุด (สหรัฐฯ–แคนาดา)', -87.5, 47.7],
      ['ทะเลแคสเปียน', 'ทะเลสาบใหญ่ที่สุดในโลก (น้ำเค็ม)', 50.7, 41.7],
      ['แม่น้ำไนล์', 'แม่น้ำยาวที่สุดในโลก ~6,650 km', 31.2, 24.5],
      ['แอมะซอน', 'แม่น้ำปริมาณน้ำมากที่สุด', -60, -3],
      ['แอนดีส', 'เทือกเขายาวที่สุดในโลก', -69, -17],
      ['ซาฮารา', 'ทะเลทรายร้อนใหญ่ที่สุด (ใหญ่สุดคือแอนตาร์กติกา)', 13, 23],
      ['ยิบรอลตาร์', 'ดินแดนของอังกฤษ ปากทางทะเลเมดิเตอร์เรเนียน', -5.35, 36.14],
      ['ฉงชิ่ง', 'นครที่มีพื้นที่ปกครองใหญ่ที่สุด (จีน)', 106.55, 29.56],
      ['ช่องแคบฮอร์มุซ', 'เส้นทางน้ำมันโลก ถูกปิดช่วงสงครามอิหร่าน 2026', 56.3, 26.6]
    ],
    news: [
      ['MetLife Stadium', 'นัดชิงฟุตบอลโลก 2026: สเปน 1–0 อาร์เจนตินา (19 ก.ค.)', -74.07, 40.81],
      ['ไอจิ–นาโงยะ', 'เอเชียนเกมส์ 2026 ไทยอันดับ 7 (18 ทอง)', 136.9, 35.18],
      ['มิลาน–กอร์ตีนา', 'โอลิมปิกฤดูหนาว ก.พ. 2026', 9.19, 45.46],
      ['เซินเจิ้น', 'APEC 2026 (18–19 พ.ย.)', 114.06, 22.54],
      ['อันตัลยา', 'COP31 ประชุมโลกร้อน (9–20 พ.ย. 2026)', 30.71, 36.9],
      ['สิงคโปร์ Changi', 'สนามบินดีที่สุดในโลก Skytrax 2026 (ครั้งที่ 14)', 103.99, 1.36],
      ['Atlanta (ATL)', 'สนามบินผู้โดยสารมากที่สุดในโลก', -84.43, 33.64],
      ['กรุงเทพฯ', 'ประชุม IMF–ธนาคารโลก ต.ค. 2026 · น้ำท่วม ก.ย. 2026', 100.5, 13.75],
      ['คย็องจู', 'APEC 2025 (เกาหลีใต้)', 129.22, 35.86],
      ['เบเลง', 'COP30 (บราซิล 2025)', -48.5, -1.45]
    ]
  };
  /* country → current leader (title on Wikipedia for the photo) */
  const LEAD = {
    TH: ['Anutin_Charnvirakul', 'อนุทิน ชาญวีรกูล', 'นายกรัฐมนตรีคนที่ 32'], US: ['Donald_Trump', 'Donald Trump', 'ประธานาธิบดีคนที่ 47'],
    GB: ['Andy_Burnham', 'Andy Burnham', 'นายกรัฐมนตรี (ก.ค. 2026)'], JP: ['Sanae_Takaichi', 'Sanae Takaichi', 'นายกรัฐมนตรีหญิงคนแรก'],
    KR: ['Lee_Jae-myung', 'Lee Jae-myung', 'ประธานาธิบดี'], CN: ['Xi_Jinping', 'Xi Jinping', 'ประธานาธิบดี'], RU: ['Vladimir_Putin', 'Vladimir Putin', 'ประธานาธิบดี'],
    UA: ['Volodymyr_Zelenskyy', 'Volodymyr Zelenskyy', 'ประธานาธิบดี'], MM: ['Min_Aung_Hlaing', 'Min Aung Hlaing', 'ประธานาธิบดี (เม.ย. 2026)'],
    SG: ['Lawrence_Wong', 'Lawrence Wong', 'นายกรัฐมนตรี'], IL: ['Gadi_Eisenkot', 'Gadi Eisenkot', 'นายกรัฐมนตรี (ธ.ค. 2026)'],
    IR: ['Mojtaba_Khamenei', 'Mojtaba Khamenei', 'ผู้นำสูงสุด (มี.ค. 2026)'], CH: ['Guy_Parmelin', 'Guy Parmelin', 'ประธานาธิบดี ปี 2026'],
    VA: ['Pope_Leo_XIV', 'Leo XIV', 'สมเด็จพระสันตะปาปาองค์ที่ 267'], DE: ['Friedrich_Merz', 'Friedrich Merz', 'นายกรัฐมนตรี'],
    FR: ['Emmanuel_Macron', 'Emmanuel Macron', 'ประธานาธิบดี'], CA: ['Mark_Carney', 'Mark Carney', 'นายกรัฐมนตรี'], IN: ['Narendra_Modi', 'Narendra Modi', 'นายกรัฐมนตรี'],
    MY: ['Anwar_Ibrahim', 'Anwar Ibrahim', 'นายกรัฐมนตรี'], ID: ['Prabowo_Subianto', 'Prabowo Subianto', 'ประธานาธิบดี'], PH: ['Bongbong_Marcos', 'Ferdinand Marcos Jr.', 'ประธานาธิบดี · ประธานอาเซียน 2026'],
    KH: ['Hun_Manet', 'Hun Manet', 'นายกรัฐมนตรี'], VE: ['Delcy_Rodríguez', 'Delcy Rodríguez', 'รักษาการประธานาธิบดี (2026)']
  };

  let world = null, loading = null, byPop = [];
  function loadWorld() {
    if (world) return Promise.resolve(world);
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'data/world.js?v=1';
      s.onload = () => { world = prep(window.MS_WORLD || []); byPop = world.filter((c) => c.iso !== 'TH').sort((a, b) => b.pop - a.pop); res(world); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return loading;
  }
  function prep(rows) {
    return rows.map((r) => {
      const rings = r[8].filter((a) => a.length >= 8).map((a) => { const n = a.length / 2, lon = new Float32Array(n), lat = new Float32Array(n); for (let i = 0; i < n; i++) { lon[i] = a[2 * i] / 10; lat[i] = a[2 * i + 1] / 10; } return { lon, lat }; });
      let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
      rings.forEach((g) => { for (let i = 0; i < g.lon.length; i++) { x0 = Math.min(x0, g.lon[i]); x1 = Math.max(x1, g.lon[i]); y0 = Math.min(y0, g.lat[i]); y1 = Math.max(y1, g.lat[i]); } });
      return { iso: r[0], en: r[1], th: thName(r[0], r[1]), cont: r[2], sub: r[3], pop: r[4], cap: r[5], lx: r[6], ly: r[7], rings, box: [x0, x1, y0, y1] };
    });
  }
  function inRing(g, x, y) {
    let c = false;
    for (let i = 0, j = g.lon.length - 1; i < g.lon.length; j = i++) {
      const xi = g.lon[i], yi = g.lat[i], xj = g.lon[j], yj = g.lat[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  const findAt = (lon, lat) => world.find((c) => lon >= c.box[0] && lon <= c.box[1] && lat >= c.box[2] && lat <= c.box[3] && c.rings.some((g) => inRing(g, lon, lat)));
  const popTxt = (p) => p >= 1e6 ? (p / 1e6).toLocaleString('th-TH', { maximumFractionDigits: 1 }) + ' ล้านคน' : p.toLocaleString('th-TH') + ' คน';

  function mount(host) {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    const preset = (host.dataset.set || 'geo').trim();
    host.innerHTML =
      '<div class="gb-bar"><input class="gb-q" type="search" list="gb-list" placeholder="ค้นหาประเทศ เช่น ญี่ปุ่น, Brazil" aria-label="ค้นหาประเทศ"><datalist id="gb-list"></datalist>' +
      '<button type="button" class="gb-b" data-act="th">ไทย</button><button type="button" class="gb-b" data-act="spin">หมุนเอง</button>' +
      '<button type="button" class="gb-b" data-act="in" aria-label="ซูมเข้า">+</button><button type="button" class="gb-b" data-act="out" aria-label="ซูมออก">−</button></div>' +
      '<div class="gb-chips">' + [['cont', 'ทวีป'], ['asean', 'อาเซียน'], ['opec', 'OPEC'], ['nato', 'NATO'], ['war', 'สงคราม / ความขัดแย้ง'], ['land', 'ที่สุดของโลก'], ['news', 'ข่าว 2025–26']]
        .map((x) => '<button type="button" class="gb-chip" data-layer="' + x[0] + '">' + x[1] + '</button>').join('') +
      '<button type="button" class="gb-chip gb-game" data-act="game">ทายชื่อประเทศ</button></div>' +
      '<div class="gb-stage"><canvas class="gb-cv" aria-label="ลูกโลก 3 มิติ ลากเพื่อหมุน"></canvas><div class="gb-load">กำลังโหลดแผนที่…</div></div>' +
      '<div class="gb-info" aria-live="polite"><p class="gb-hint">ลากเพื่อหมุน · เลื่อนลูกกลิ้ง / ถ่างนิ้วเพื่อซูม · แตะประเทศหรือจุดเพื่อดูข้อมูล</p></div>' +
      '<small class="gb-src">แผนที่: Natural Earth · ชื่อประเทศภาษาไทยจากเบราว์เซอร์ · รูปผู้นำ: Wikipedia</small>';
    const cv = host.querySelector('.gb-cv'), ctx = cv.getContext('2d'), info = host.querySelector('.gb-info'), stage = host.querySelector('.gb-stage');
    const st = { lon0: 100, lat0: 15, zoom: 1, layer: preset === 'war' ? 'war' : 'cont', sel: null, spin: preset !== 'war', game: null, dirty: true, w: 0, R: 0, marks: [] };
    host.querySelector('[data-layer="' + st.layer + '"]').classList.add('on');
    if (st.spin) host.querySelector('[data-act="spin"]').classList.add('on');

    const colors = () => {
      const cs = getComputedStyle(host), v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
      return { pen: v('--pen', '#2B2D42'), paper: v('--paper', '#FFFDF7'), a: [0, 1, 2, 3, 4].map((i) => v('--a' + i, '#888')), h: [0, 1, 2, 3, 4].map((i) => v('--h' + i, 'rgba(0,0,0,.1)')),
        dark: document.documentElement.classList.contains('dark'),
        cf: document.documentElement.classList.contains('dark') ? CONT_DARK : CONT_FILL,
        ocean: v('--gb-ocean', '#cfe3f6'), ocean2: v('--gb-ocean2', '#8fb6de'), land: v('--gb-land', '#f3eedf'), line: v('--gb-line', 'rgba(43,45,66,.35)'), grat: v('--gb-grat', 'rgba(43,45,66,.12)'), war: v('--gb-war', '#C0392B'), warb: v('--gb-warb', '#2E6FB5') };
    };
    let C = null;
    function size() {
      const w = Math.min(stage.clientWidth || 360, 620), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = w * dpr; cv.style.width = w + 'px'; cv.style.height = w + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); st.w = w; st.dirty = true;
    }
    function proj(lon, lat, out) {
      const R = st.R, l = (lon - st.lon0) * RAD, p = lat * RAD, p0 = st.lat0 * RAD;
      const cp = Math.cos(p), cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(l);
      let x = R * cp * Math.sin(l), y = R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(l));
      out.v = cosc >= 0;
      if (!out.v) { const d = Math.hypot(x, y) || 1; x = x / d * R; y = y / d * R; }
      out.x = st.w / 2 + x; out.y = st.w / 2 - y;
      return out;
    }
    function unproj(px, py) {
      const R = st.R, x = px - st.w / 2, y = st.w / 2 - py, rho = Math.hypot(x, y);
      if (rho > R) return null;
      if (rho < 1e-6) return [st.lon0, st.lat0];
      const c = Math.asin(Math.min(1, rho / R)), p0 = st.lat0 * RAD;
      const lat = Math.asin(Math.cos(c) * Math.sin(p0) + y * Math.sin(c) * Math.cos(p0) / rho);
      const lon = st.lon0 * RAD + Math.atan2(x * Math.sin(c), rho * Math.cos(c) * Math.cos(p0) - y * Math.sin(c) * Math.sin(p0));
      let L = lon / RAD; L = ((L + 540) % 360) - 180;
      return [L, lat / RAD];
    }
    const tmp = { x: 0, y: 0, v: false };
    function fillOf(c) {
      if (st.game) return st.game.c === c ? '#FFD23F' : C.land;
      if (st.sel === c) return C.dark ? '#FF8A5B' : '#F26B3A';
      const L = st.layer;
      if (L === 'cont') return C.cf[c.cont] || C.land;
      if (SETS[L]) return SETS[L].c.includes(c.iso) ? C.a[L === 'asean' ? 3 : L === 'opec' ? 0 : 4] : C.land;
      if (L === 'war') { if (WARS.some((w) => w.a.includes(c.iso))) return C.war; if (WARS.some((w) => w.b.includes(c.iso))) return C.warb; }
      return C.land;
    }
    function draw() {
      C = colors();
      const w = st.w, R = st.R = w / 2 * 0.92 * st.zoom;
      ctx.clearRect(0, 0, w, w);
      ctx.save();
      /* glow + ocean */
      const cx = w / 2, cy = w / 2;
      const glow = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.08);
      glow.addColorStop(0, C.ocean2); glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.35; ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
      const sea = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R);
      sea.addColorStop(0, C.ocean); sea.addColorStop(1, C.ocean2);
      ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.clip();
      /* graticule */
      ctx.strokeStyle = C.grat; ctx.lineWidth = 1;
      const line = (pts) => { let on = false; ctx.beginPath(); pts.forEach((q) => { proj(q[0], q[1], tmp); if (tmp.v) { on ? ctx.lineTo(tmp.x, tmp.y) : ctx.moveTo(tmp.x, tmp.y); on = true; } else on = false; }); ctx.stroke(); };
      for (let lo = -180; lo < 180; lo += 30) { const a = []; for (let la = -90; la <= 90; la += 3) a.push([lo, la]); line(a); }
      for (let la = -60; la <= 60; la += 30) { const a = []; for (let lo = -180; lo <= 180; lo += 3) a.push([lo, la]); line(a); }
      /* equator + tropics hint */
      ctx.strokeStyle = C.line; ctx.setLineDash([4, 4]); { const a = []; for (let lo = -180; lo <= 180; lo += 3) a.push([lo, 0]); line(a); } ctx.setLineDash([]);
      /* countries */
      ctx.lineJoin = 'round';
      world.forEach((c) => {
        const f = fillOf(c);
        c.rings.forEach((g) => {
          const n = g.lon.length; let any = false;
          ctx.beginPath();
          for (let i = 0; i < n; i++) { proj(g.lon[i], g.lat[i], tmp); if (tmp.v) any = true; i ? ctx.lineTo(tmp.x, tmp.y) : ctx.moveTo(tmp.x, tmp.y); }
          if (!any) return;
          ctx.closePath(); ctx.fillStyle = f; ctx.fill();
          ctx.strokeStyle = C.line; ctx.lineWidth = (st.sel === c || (st.game && st.game.c === c)) ? 1.6 : 0.6;
          ctx.beginPath(); let prev = false;
          for (let i = 0; i <= n; i++) { proj(g.lon[i % n], g.lat[i % n], tmp); if (tmp.v && prev) ctx.lineTo(tmp.x, tmp.y); else ctx.moveTo(tmp.x, tmp.y); prev = tmp.v; }
          ctx.stroke();
        });
      });
      /* names on the map: continents when zoomed out, more countries as you zoom in (not while guessing) */
      const boxes = [];
      const put = (t, lon, lat, font, fill, edge) => {
        proj(lon, lat, tmp); if (!tmp.v) return;
        if (Math.hypot(tmp.x - cx, tmp.y - cy) > R * 0.9) return;
        ctx.font = font; const tw = ctx.measureText(t).width, th = parseFloat((font.match(/([\d.]+)px/) || [0, 12])[1]) + 4;
        const lim = R * (edge || 0.93); if (Math.hypot(tmp.x - tw / 2 - cx, tmp.y - cy) > lim || Math.hypot(tmp.x + tw / 2 - cx, tmp.y - cy) > lim) return;
        const bx = tmp.x - tw / 2 - 2, by = tmp.y - th / 2;
        if (boxes.some((b) => bx < b[0] + b[2] && bx + tw + 4 > b[0] && by < b[1] + b[3] && by + th > b[1])) return;
        boxes.push([bx, by, tw + 4, th]);
        ctx.lineWidth = 3.5; ctx.strokeStyle = C.dark ? 'rgba(10,14,30,.85)' : 'rgba(255,255,255,.92)'; ctx.strokeText(t, tmp.x, tmp.y);
        ctx.fillStyle = fill; ctx.fillText(t, tmp.x, tmp.y);
      };
      if (!st.game) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const ink = C.dark ? '#F1F2F6' : '#1F2433';
        const th = world.find((c) => c.iso === 'TH');
        if (th) put('ไทย', th.lx, th.ly, '600 13px "IBM Plex Sans Thai", sans-serif', C.dark ? '#FFB38A' : '#C2410C', 0.95);
        if (st.layer === 'cont' && st.zoom < 2.2) CONT_LBL.forEach((k) => put(k[0], k[1], k[2], '700 15px "IBM Plex Sans Thai", sans-serif', ink));
        const min = st.zoom < 1.3 ? 60e6 : st.zoom < 2 ? 20e6 : st.zoom < 3 ? 5e6 : st.zoom < 5 ? 1e6 : 0;
        byPop.filter((c) => c.pop >= min).slice(0, 90)
          .forEach((c) => put(c.th, c.lx, c.ly, '500 11.5px "IBM Plex Sans Thai", sans-serif', ink));
        ctx.textAlign = 'left';
      }
      /* markers */
      st.marks = [];
      const pts = st.layer === 'war' ? WARS.map((x) => [x.t, x.s, x.at[0], x.at[1], x]) : (MARKS[st.layer] || []);
      if (st.game) { /* no labels while guessing */ } else {
        ctx.font = '12px "IBM Plex Sans Thai", sans-serif'; ctx.textBaseline = 'middle';
        pts.forEach((m) => {
          proj(m[2], m[3], tmp); if (!tmp.v) return;
          const isWar = st.layer === 'war';
          ctx.fillStyle = isWar ? C.war : C.a[2]; ctx.strokeStyle = C.paper; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(tmp.x, tmp.y, isWar ? 6 : 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
          const label = isWar ? m[0].replace(/ \(.*\)/, '') : m[0];
          ctx.lineWidth = 3; ctx.strokeStyle = C.paper; ctx.strokeText(label, tmp.x + 9, tmp.y); ctx.fillStyle = C.pen; ctx.fillText(label, tmp.x + 9, tmp.y);
          st.marks.push({ x: tmp.x, y: tmp.y, m });
        });
        /* capital of the selected country */
        if (st.sel && st.sel.cap) { proj(st.sel.cap[1], st.sel.cap[2], tmp); if (tmp.v) { ctx.fillStyle = C.pen; ctx.beginPath(); ctx.arc(tmp.x, tmp.y, 3.5, 0, 2 * Math.PI); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.paper; ctx.strokeText('★ ' + st.sel.cap[0], tmp.x + 7, tmp.y); ctx.fillStyle = C.pen; ctx.fillText('★ ' + st.sel.cap[0], tmp.x + 7, tmp.y); } }
      }
      ctx.restore();
      /* shading for the 3D look */
      const sh = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R);
      sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.22)');
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
    }
    let raf = 0, last = 0, fly = null;
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (!host.isConnected) { cancelAnimationFrame(raf); return; }
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (fly) {
        const k = Math.min(1, (t - fly.t0) / fly.d), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        st.lon0 = fly.a[0] + fly.dl * e; st.lat0 = fly.a[1] + (fly.b[1] - fly.a[1]) * e; st.zoom = fly.a[2] + (fly.b[2] - fly.a[2]) * e;
        st.dirty = true; if (k >= 1) fly = null;
      } else if (st.spin && !drag) { st.lon0 += dt * 0.006; st.dirty = true; }
      if (st.dirty && st.seen && world && st.w) { st.dirty = false; draw(); }
    }
    function flyTo(lon, lat, zoom) {
      let dl = ((lon - st.lon0 + 540) % 360) - 180;
      fly = { t0: performance.now(), d: 900, a: [st.lon0, st.lat0, st.zoom], b: [lon, Math.max(-60, Math.min(70, lat)), zoom || st.zoom], dl };
      setSpin(false);
    }
    function setSpin(on) { st.spin = on; host.querySelector('[data-act="spin"]').classList.toggle('on', on); }
    const zoomFor = (c) => { const span = Math.max(c.box[1] - c.box[0], (c.box[3] - c.box[2]) * 1.3); return span > 60 ? 1 : span > 25 ? 1.6 : span > 8 ? 2.6 : span > 3 ? 4 : 5.5; };

    function photo(title, name, role, note) {
      return '<figure class="nt-person gb-person" data-wiki="' + esc(title) + '"><div class="ph"><span>' + esc(name.replace(/[^A-Za-zก-๙ ]/g, '').split(' ').map((x) => x[0] || '').join('').slice(0, 2)) + '</span></div><figcaption><b>' + esc(name) + '</b><small>' + esc(role) + '</small>' + (note ? '<span>' + esc(note) + '</span>' : '') + '</figcaption></figure>';
    }
    const hydrate = () => { if (window.MSWiki) window.MSWiki.photos(info); };
    function showCountry(c) {
      st.sel = c; st.dirty = true;
      const tags = Object.keys(SETS).filter((k) => SETS[k].c.includes(c.iso)).map((k) => '<span>' + SETS[k].name.replace(/ \(\d+\)/, '') + '</span>');
      const wars = WARS.filter((w) => w.a.includes(c.iso) || w.b.includes(c.iso));
      const L = LEAD[c.iso];
      info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(c.th) + '</b>' + (c.th !== c.en ? '<small>' + esc(c.en) + '</small>' : '') + '</div>' +
        '<dl><dt>เมืองหลวง</dt><dd>' + esc(c.cap ? c.cap[0] : '—') + '</dd><dt>ทวีป</dt><dd>' + esc(CONT[c.cont] || c.cont) + ' · ' + esc(c.sub) + '</dd><dt>ประชากร</dt><dd>' + popTxt(c.pop) + ' (ประมาณ)</dd></dl>' +
        (tags.length ? '<div class="nt-keys">' + tags.join('') + '</div>' : '') +
        (L ? '<div class="nt-ppl">' + photo(L[0], L[1], L[2]) + '</div>' : '') +
        wars.map((w) => '<p class="gb-war"><b>' + esc(w.t) + '</b> <span class="gb-why"><b>เพราะ:</b> ' + esc(w.why) + '</span><br>' + esc(w.s) + '</p>').join('') + '</div>';
      hydrate();
    }
    function showWar(w) {
      st.sel = null; st.dirty = true;
      info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(w.t) + '</b></div><p class="gb-why"><b>รบกันเพราะ:</b> ' + esc(w.why) + '</p><p>' + esc(w.s) + '</p>' +
        '<div class="gb-sides"><span class="a">ฝ่าย A: ' + esc(w.a.map((i) => (world.find((c) => c.iso === i) || {}).th || i).join(', ')) + '</span>' + (w.b.length ? '<span class="b">ฝ่าย B: ' + esc(w.b.map((i) => (world.find((c) => c.iso === i) || {}).th || i).join(', ')) + '</span>' : '<span class="b">สงครามภายในประเทศ</span>') + '</div>' +
        (w.p ? '<div class="nt-ppl">' + w.p.map((p) => photo(p[0], p[1], 'ผู้นำที่เกี่ยวข้อง')).join('') + '</div>' : '') + '</div>';
      hydrate();
    }
    function showMark(m) { info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(m[0]) + '</b></div><p>' + esc(m[1]) + '</p></div>'; }
    function showLayerNote() {
      const S = SETS[st.layer];
      if (S) info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(S.name) + '</b></div><p>' + esc(S.note) + '</p><div class="nt-keys">' + S.c.map((i) => '<span>' + esc((world.find((c) => c.iso === i) || {}).th || i) + '</span>').join('') + '</div></div>';
      else if (st.layer === 'war') info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>สงครามและความขัดแย้ง</b></div><p>สีเข้ม = ฝ่าย A · สีน้ำเงิน = ฝ่าย B · แตะจุดบนลูกโลกเพื่อดูว่าใครรบกับใคร</p><div class="gb-warlist">' + WARS.map((w) => '<button type="button" class="gb-chip" data-war="' + w.id + '">' + esc(w.t) + '</button>').join('') + '</div></div>';
      else if (st.layer === 'cont') info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>7 ทวีป</b></div><p>ใหญ่ → เล็ก: เอเชีย > แอฟริกา > อเมริกาเหนือ > อเมริกาใต้ > แอนตาร์กติกา > ยุโรป > ออสเตรเลีย · แตะประเทศเพื่อดูเมืองหลวง ประชากร และผู้นำ</p><div class="gb-legend">' + [['Asia', 'เอเชีย'], ['Africa', 'แอฟริกา'], ['Europe', 'ยุโรป'], ['North America', 'อเมริกาเหนือ'], ['South America', 'อเมริกาใต้'], ['Oceania', 'โอเชียเนีย'], ['Antarctica', 'แอนตาร์กติกา']].map((k) => '<span><i style="background:' + ((C && C.cf) || CONT_FILL)[k[0]] + '"></i>' + k[1] + '</span>').join('') + '</div></div>';
      else info.innerHTML = '<p class="gb-hint">แตะจุดบนลูกโลกเพื่ออ่านรายละเอียด</p>';
    }
    /* guess game */
    function newGame() {
      const pool = world.filter((c) => c.pop > 4e6 && /^[A-Z]{2}$/.test(c.iso));
      const c = pool[Math.floor(Math.random() * pool.length)], opts = [c];
      while (opts.length < 4) { const x = pool[Math.floor(Math.random() * pool.length)]; if (!opts.includes(x)) opts.push(x); }
      opts.sort(() => Math.random() - 0.5);
      st.game = Object.assign(st.game || { n: 0, ok: 0 }, { c, opts, done: false }); st.sel = null;
      flyTo(c.lx, c.ly, Math.min(zoomFor(c), 2.6));
      info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>ประเทศสีเหลืองคือประเทศอะไร</b><small>ได้ ' + st.game.ok + ' / ' + st.game.n + '</small></div><div class="gb-opts">' +
        opts.map((o, i) => '<button type="button" class="gb-opt" data-g="' + i + '">' + esc(o.th) + '</button>').join('') + '</div><button type="button" class="gb-b" data-act="quit">เลิกเล่น</button></div>';
    }
    function answer(i) {
      const g = st.game; if (!g || g.done) return;
      g.done = true; g.n++; const ok = g.opts[i] === g.c; if (ok) g.ok++;
      info.querySelectorAll('.gb-opt').forEach((b, k) => { b.disabled = true; if (g.opts[k] === g.c) b.classList.add('ok'); else if (k === i) b.classList.add('no'); });
      info.querySelector('.gb-head small').textContent = 'ได้ ' + g.ok + ' / ' + g.n;
      info.querySelector('.gb-card').insertAdjacentHTML('beforeend', '<p class="gb-res ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'ถูกต้อง' : 'ยังไม่ถูก') + ' — ' + esc(g.c.th) + ' เมืองหลวง ' + esc(g.c.cap ? g.c.cap[0] : '—') + '</p><button type="button" class="gb-b gb-next" data-act="next">ข้อต่อไป →</button>');
    }
    function quitGame() { st.game = null; st.dirty = true; host.querySelector('[data-act="game"]').classList.remove('on'); showLayerNote(); }

    /* pointer: drag rotate, pinch zoom, tap select */
    let drag = null; const ptrs = new Map();
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY, moved: 0, pinch: ptrs.size === 2 ? null : undefined }; setSpin(false); fly = null; });
    cv.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId) || !drag) return;
      const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (drag.pinch) st.zoom = Math.max(0.8, Math.min(8, st.zoom * d / drag.pinch));
        drag.pinch = d; drag.moved = 99; st.dirty = true; return;
      }
      const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; drag.moved += Math.abs(dx) + Math.abs(dy);
      const k = 90 / (st.R || 200);
      st.lon0 -= dx * k; st.lat0 = Math.max(-85, Math.min(85, st.lat0 + dy * k)); st.dirty = true;
    });
    const up = (e) => {
      ptrs.delete(e.pointerId);
      if (!drag || ptrs.size) return;
      if (drag.moved < 6 && world) {
        const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const hit = st.marks.find((m) => Math.hypot(m.x - x, m.y - y) < 12);
        if (hit && !st.game) { hit.m[4] ? showWar(hit.m[4]) : showMark(hit.m); }
        else if (!st.game) { const ll = unproj(x, y), c = ll && findAt(ll[0], ll[1]); if (c) showCountry(c); }
      }
      drag = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); st.zoom = Math.max(0.8, Math.min(8, st.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); st.dirty = true; }, { passive: false });
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !world) return;
      if (b.dataset.layer) {
        st.layer = b.dataset.layer; st.sel = null; st.dirty = true;
        host.querySelectorAll('[data-layer]').forEach((x) => x.classList.toggle('on', x === b));
        if (st.game) quitGame(); else showLayerNote();
        if (st.layer === 'war') flyTo(45, 30, 1.1); else if (st.layer === 'asean') flyTo(110, 8, 2.2); else if (st.layer === 'nato') flyTo(-20, 50, 1.1); else if (st.layer === 'opec') flyTo(20, 20, 1);
        return;
      }
      if (b.dataset.war) { const w = WARS.find((x) => x.id === b.dataset.war); flyTo(w.at[0], w.at[1], 2.2); showWar(w); return; }
      if (b.dataset.g != null) { answer(+b.dataset.g); return; }
      const a = b.dataset.act;
      if (a === 'th') { const c = world.find((x) => x.iso === 'TH'); flyTo(101, 13, 3); showCountry(c); }
      else if (a === 'spin') setSpin(!st.spin);
      else if (a === 'in') { st.zoom = Math.min(8, st.zoom * 1.4); st.dirty = true; }
      else if (a === 'out') { st.zoom = Math.max(0.8, st.zoom / 1.4); st.dirty = true; }
      else if (a === 'game') { b.classList.add('on'); newGame(); }
      else if (a === 'next') newGame();
      else if (a === 'quit') quitGame();
    });
    const q = host.querySelector('.gb-q');
    q.addEventListener('change', () => {
      const v = q.value.trim().toLowerCase(); if (!v || !world) return;
      const c = world.find((x) => x.th.toLowerCase() === v || x.en.toLowerCase() === v) || world.find((x) => x.th.toLowerCase().includes(v) || x.en.toLowerCase().includes(v));
      if (c) { if (st.game) quitGame(); flyTo(c.lx, c.ly, zoomFor(c)); showCountry(c); q.blur(); }
    });

    size();
    st.seen = true; if (window.IntersectionObserver) new IntersectionObserver((es) => { st.seen = es[0].isIntersecting; if (st.seen) st.dirty = true; }).observe(stage);
    if (window.ResizeObserver) new ResizeObserver(() => size()).observe(stage); else window.addEventListener('resize', size);
    if (window.MutationObserver) new MutationObserver(() => { st.dirty = true; }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    raf = requestAnimationFrame(tick);
    loadWorld().then(() => {
      host.querySelector('.gb-load').remove();
      const dl = host.querySelector('#gb-list');
      if (dl && !dl.children.length) dl.innerHTML = world.filter((c) => /^[A-Z]{2}$/.test(c.iso)).map((c) => '<option value="' + esc(c.th) + '">' + esc(c.en) + '</option>').join('');
      if (preset === 'war') flyTo(45, 30, 1.1);
      showLayerNote(); st.dirty = true;
    }).catch(() => { host.querySelector('.gb-load').textContent = 'โหลดแผนที่ไม่สำเร็จ ลองรีเฟรชหน้า'; });
  }
  window.MSGlobe = { mount: (root) => (root || document).querySelectorAll('.nt-globe').forEach(mount) };
})();
