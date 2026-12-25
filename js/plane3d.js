/* MORNING STAR - simple 3D aircraft viewer (line 'plane3d: airbus' in a lesson body).
   Shapes are built from a few numbers per model (length, span, fuselage width, engines, wingtip),
   drawn on a canvas with flat shading. Not exact models: proportions only, all at the same scale. */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* L length, b span, d fuselage width, h height factor (A380 = 2 decks), e engines, ed engine fan, tip, fin height (x d), tail colour */
  const SETS = {
    airbus: [
      { id: 'a220', n: 'A220-300', ph: 'File:Airbus A220-300.jpg', liv: 'house', L: 38.7, b: 35.1, d: 3.7, e: 2, ed: 2.0, tip: 'none', fin: 1.6, sw: 24, spec: 'บินครั้งแรก 2015 · ~3,400 nm · สูงสุด 160 คน',
        t: ['เลข 2 น้อยสุด = ลำเล็กสุดของ Airbus · เดิมคือ Bombardier CS300 จากแคนาดา', 'เครื่องยนต์ดูใหญ่มากเมื่อเทียบกับลำตัว · ปลายปีกเรียบ ไม่มี sharklet', 'แถวที่นั่ง 2-3 · หน้าต่างผู้โดยสารบานใหญ่'] },
      { id: 'a320', n: 'A320neo', ph: 'File:IndiGo Airbus A320neo F-WWDG (to VT-ITI) (28915135713).jpg', liv: 'house', L: 37.6, b: 35.8, d: 3.95, e: 2, ed: 2.2, tip: 'sharklet', fin: 1.55, sw: 25, spec: 'บินครั้งแรก 2014 · 3,400 nm · สูงสุด 180 คน',
        t: ['ตระกูล A320: A318 < A319 < A320 < A321 เลขท้ายยิ่งมาก ลำยิ่งยาว', 'neo = New Engine Option · เครื่องยนต์ใหญ่ขึ้น + sharklet ปลายปีกตั้งขึ้น', 'ดูจากหาง: ปลายหาง Airbus เป็นกรวยกลม ส่วน 737 ปลายหางแบนเหมือนใบมีด'] },
      { id: 'a321', n: 'A321neo', ph: 'File:HS-TOJ (6 Oct 2026).jpg', liv: 'thai', L: 44.5, b: 35.8, d: 3.95, e: 2, ed: 2.2, tip: 'sharklet', fin: 1.55, sw: 25, spec: 'บินครั้งแรก 2016 · 4,000 nm · สูงสุด 220 คน',
        t: ['ปีกเท่า A320 แต่ลำตัวยาวกว่าเกือบ 7 m จึงดู “ผอมยาว”', 'มีประตูฉุกเฉินเหนือปีกและประตูเพิ่ม · การบินไทยใช้ A321neo บินในประเทศและภูมิภาค', 'รุ่น LR / XLR บินไกลจนข้ามทวีปได้ด้วยเครื่องลำตัวแคบ'] },
      { id: 'a330', n: 'A330-900neo', ph: 'File:Airbus A330neo F-WTTN 37.jpg', liv: 'house', L: 63.7, b: 64, d: 5.64, e: 2, ed: 2.8, tip: 'sharklet', fin: 1.45, sw: 30, spec: 'บินครั้งแรก 2017 · 7,200 nm · สูงสุด 335 คน',
        t: ['A330 = ลำตัวกว้าง 2 เครื่องยนต์ · พี่น้อง A340 มี 4 เครื่องยนต์ · จำว่า “A340 มีเลข 4 = 4 เครื่อง”', 'ลำตัวกว้างเท่ากับ A300 / A310 รุ่นพี่', 'neo มีปีกยาวขึ้นและ sharklet โค้ง'] },
      { id: 'a350', n: 'A350-900', ph: 'File:EGLF - Airbus A350-941 - F-WZNW.jpg', liv: 'thai', L: 66.8, b: 64.75, d: 5.96, e: 2, ed: 3.0, tip: 'curve', fin: 1.5, sw: 31, mask: 1, spec: 'บินครั้งแรก 2013 · 8,000 nm · สูงสุด 325 คน',
        t: ['“หน้ากากแรคคูน”: กรอบสีดำรอบหน้าต่างห้องนักบิน', 'ปลายปีกโค้งงอขึ้นเหมือนปีกนก · ลำตัวคาร์บอนคอมโพสิต · XWB = eXtra Wide Body', 'ฝูงบินหลักของการบินไทย'] },
      { id: 'a35k', n: 'A350-1000', ph: 'File:Qatar Airways Airbus A350-1000 (A7-ANA).jpg', liv: 'house', L: 73.8, b: 64.75, d: 5.96, e: 2, ed: 3.0, tip: 'curve', fin: 1.5, sw: 31, mask: 1, spec: 'บินครั้งแรก 2016 · 8,700 nm · สูงสุด 410 คน',
        t: ['A350 ยืดยาวขึ้น 7 m · บินไกลที่สุดในตระกูล Airbus ที่ผลิตอยู่', 'ล้อหลักข้างละ 6 ล้อ (A350-900 ข้างละ 4) ใช้แยก 2 รุ่น', 'รุ่น ULR / Project Sunrise ของ Qantas บินซิดนีย์–ลอนดอนตรง'] },
      { id: 'a380', n: 'A380-800', ph: 'File:A6-EDY A380 Emirates 31 jan 2013 jfk (8442269364) (cropped).jpg', liv: 'house', L: 72.7, b: 79.75, d: 7.14, h: 1.18, e: 4, ed: 3.0, tip: 'fence', fin: 1.3, sw: 33, deck: 1, spec: 'บินครั้งแรก 2005 · 8,000 nm · สูงสุด 853 คน',
        t: ['2 ชั้นเต็มลำ + 4 เครื่องยนต์ = A380 แน่นอน (747 มี “หนอก” 2 ชั้นแค่ช่วงหน้า)', 'ปีกกว้างเกือบ 80 m ใหญ่จนสนามบินต้องปรับทางขับและงวง 2 ชั้น', 'ผู้ใช้มากที่สุด Emirates · เลิกผลิตปี 2021'] }
    ],
    /* Boeing: every variant in the lesson tables; a family shares its cross-section, engines and wingtip */
    boeing: (() => {
      const fam = {
        '737c': { d: 3.76, e: 2, ed: 1.75, tip: 'none', fin: 1.65, sw: 25, b: 28.9 },
        '737n': { d: 3.76, e: 2, ed: 1.8, tip: 'sharklet', fin: 1.75, sw: 25, b: 35.8 },
        '737m': { d: 3.76, e: 2, ed: 2.05, tip: 'split', fin: 1.75, sw: 25, b: 35.9 },
        '757': { d: 3.76, e: 2, ed: 2.15, tip: 'none', fin: 1.8, sw: 25, b: 38.1 },
        '767': { d: 5.03, e: 2, ed: 2.55, tip: 'none', fin: 1.55, sw: 31.5, b: 47.6 },
        '747': { d: 6.5, e: 4, ed: 2.7, tip: 'sharklet', fin: 1.55, sw: 37.5, b: 64.4, hump: 0.36, gear4: 1 },
        '777': { d: 6.2, e: 2, ed: 3.45, tip: 'none', fin: 1.45, sw: 31.6, b: 60.9, six: 1 },
        '787': { d: 5.77, e: 2, ed: 3.0, tip: 'rake', fin: 1.45, sw: 32, b: 60.1 }
      };
      const T7 = ['จมูกแหลมกว่า Airbus · ปลายหางแบนเหมือนใบมีด', '737 = ลำตัวแคบ ขาล้อสั้น ท้องเครื่องยนต์ดูแบนด้านล่าง'];
      const T75 = ['ลำตัวแคบแต่ยาวและขาสูง จนได้ฉายา “ดินสอ”', 'ห้องนักบินใช้ type rating ร่วมกับ 767'];
      const T76 = ['ลำตัวกว้างขนาดกลาง 2 ทางเดิน · ที่นั่ง 2-3-2', 'รุ่นพี่ที่ 787 เข้ามาแทน'];
      const T74 = ['“หนอก” ชั้นสองด้านหน้า + 4 เครื่องยนต์ = 747', 'ฉายา Queen of the Skies'];
      const T77 = ['เครื่องยนต์ใหญ่มาก · ล้อหลักข้างละ 6 ล้อ', 'ลำตัวหน้าตัดกลมเกือบสมบูรณ์'];
      const T78 = ['ปลายปีกเรียวลู่ไปด้านหลัง (raked wingtip) ปีกโค้งงอมาก', 'ลำตัวคอมโพสิต · หน้าต่างบานใหญ่'];
      const PH = {   // real photos on Wikimedia Commons
        b734: 'Boeing 737-400 Centralwings.JPG',
        b735: 'Boeing 737-500 of Belavia.jpg',
        b738: 'Delta Boeing 737-800 N371DA departing Boston June 2025.jpg',
        b739: 'Alaska Boeing 737-900 Airwim-2.jpg',
        max8: 'Southwest Boeing 737-8 MAX N8748Q BWI MD2.jpg',
        max9: 'Alaska Boeing 737-9 MAX departing Boston June 2025.jpg',
        max10: 'N27751 B737 MAX 10, Boeing Field 09-15-26.jpg',
        b752: 'Delta Boeing 757-200 N543US BWI MD1.jpg',
        b753: 'United Boeing 757-300 N77867 on final approach to Boston Feb 2022.jpg',
        b762: 'TWA Boeing 767-200 N610TW Proctor.jpg',
        b763: 'WestJet Boeing 767-300ER C-FOGT.jpg',
        b764: 'Boeing 767-424-ER, United Airlines (Continental Airlines) AN1913767.jpg',
        b744: 'Frankfurt Airport Lufthansa Boeing 747-430 D-ABVY (DSC09727).jpg',
        b748: 'Lufthansa Boeing 747-8 (16278601112).jpg',
        b772: 'United Airlines - N772UA - Boeing 777-200 - San Francisco International Airport-0406.jpg',
        b773: 'Boeing 777-367, Cathay Pacific Airways JP6823635.jpg',
        b77l: 'Air India 777-200LR VT-ALD.jpg',
        b77w: 'Thai Airways, Boeing 777-300ER, HS-TKQ - NRT.jpg',
        b788: 'Thai Airways, Boeing 787-8 HS-TQA NRT (17632666452).jpg',
        b789: 'Air New Zealand Boeing 787-9 Dreamliner landing at Perth Airport.jpg',
        b78x: 'EVA Air Boeing 787-10 B-17811 taxiing at Taoyuan February 2026.jpg'
      };
      /* id, name, family, length m, spec, variant note, overrides */
      return [
        ['b734', '737-400', '737c', 36.4, 'บินครั้งแรก 1988 · 2,600 nm · สูงสุด 188 คน', 'รุ่น Classic · ไม่มี winglet จากโรงงาน', {}, T7],
        ['b735', '737-500', '737c', 31.0, 'บินครั้งแรก 1989 · 2,375 nm · สูงสุด 132 คน', 'Classic ลำสั้นสุด', {}, T7],
        ['b738', '737-800', '737n', 39.5, 'บินครั้งแรก 1997 · 3,115 nm · สูงสุด 189 คน', 'รุ่น NG ยอดนิยม · winglet ตั้งขึ้นแผ่นเดียว', {}, T7],
        ['b739', '737-900', '737n', 42.1, 'บินครั้งแรก 2000 · 2,950 nm · สูงสุด 193 คน', 'NG ลำยาว', {}, T7],
        ['max8', '737 MAX 8', '737m', 39.5, 'บินครั้งแรก 2016 · 3,550 nm · สูงสุด 178 คน', 'MAX: winglet แยกขึ้น-ลง · เครื่องยนต์ LEAP-1B', {}, T7],
        ['max9', '737 MAX 9', '737m', 42.2, 'บินครั้งแรก 2017 · 3,550 nm · สูงสุด 193 คน', 'MAX 8 ยืดลำตัว', {}, T7],
        ['max10', '737 MAX 10', '737m', 43.8, 'บินครั้งแรก 2021 · 3,300 nm · สูงสุด 204 คน', 'MAX ลำยาวสุด', {}, T7],
        ['b752', '757-200', '757', 47.3, 'บินครั้งแรก 1982 · 3,900 nm · สูงสุด 239 คน', 'รุ่นมาตรฐาน', {}, T75],
        ['b753', '757-300', '757', 54.4, 'บินครั้งแรก 1998 · 3,395 nm · สูงสุด 280 คน', 'ลำตัวแคบที่ยาวมาก', {}, T75],
        ['b762', '767-200', '767', 48.5, 'บินครั้งแรก 1981 · 6,590 nm · สูงสุด 255 คน', 'รุ่นแรกของตระกูล', {}, T76],
        ['b763', '767-300', '767', 54.9, 'บินครั้งแรก 1986 · 5,990 nm · สูงสุด 290 คน', 'ใช้ทำเครื่องขนส่งสินค้ามาก', {}, T76],
        ['b764', '767-400', '767', 61.4, 'บินครั้งแรก 1999 · 5,625 nm · สูงสุด 304 คน', 'ปลายปีกลู่หลัง (raked)', { b: 51.9, tip: 'rake' }, T76],
        ['b744', '747-400', '747', 70.7, 'บินครั้งแรก 1988 · 7,260 nm · สูงสุด 416 คน', 'มี winglet ปลายปีก', { tip: 'canted' }, T74],
        ['b748', '747-8', '747', 76.3, 'บินครั้งแรก 2010 · 8,000 nm · สูงสุด 467 คน', 'รุ่นสุดท้าย · ปลายปีกลู่หลัง · เลิกผลิต 2023', { b: 68.4, tip: 'rake', ed: 2.9 }, T74],
        ['b772', '777-200', '777', 63.7, 'บินครั้งแรก 1994 · 5,240 nm · สูงสุด 301 คน', 'รุ่นแรกของตระกูล', {}, T77],
        ['b773', '777-300', '777', 73.9, 'บินครั้งแรก 1997 · 6,005 nm · สูงสุด 365 คน', '777-200 ยืดลำตัว', {}, T77],
        ['b77l', '777-200LR', '777', 63.7, 'บินครั้งแรก 2005 · 9,420 nm · สูงสุด 301 คน', 'บินไกลมาก · ปลายปีกลู่หลัง', { b: 64.8, tip: 'rake' }, T77],
        ['b77w', '777-300ER', '777', 73.9, 'บินครั้งแรก 2003 · 7,370 nm · สูงสุด 396 คน', 'การบินไทยใช้ · ปลายปีกลู่หลัง', { b: 64.8, tip: 'rake', liv: 'thai' }, T77],
        ['b788', '787-8', '787', 56.7, 'บินครั้งแรก 2009 · 7,355 nm · สูงสุด 242 คน', 'รุ่นแรก · การบินไทยใช้', { liv: 'thai' }, T78],
        ['b789', '787-9', '787', 62.8, 'บินครั้งแรก 2013 · 7,635 nm · สูงสุด 296 คน', 'รุ่นขายดีสุดของ 787 · การบินไทยใช้', { liv: 'thai' }, T78],
        ['b78x', '787-10', '787', 68.3, 'บินครั้งแรก 2017 · 6,430 nm · สูงสุด 330 คน', 'ลำยาวสุด บินใกล้กว่า 787-9', {}, T78]
      ].map(([id, n, f, L, spec, note, over, tips]) => Object.assign({ id, n, L, spec, liv: 'boeing', bo: f, ph: 'File:' + PH[id], t: [note].concat(tips) }, fam[f], over));
    })()
  };

  /* ---------- mesh ---------- */
  function build(m) {
    const F = [], R = m.d / 2, H = R * (m.h || 1), L = m.L, NS = 24;
    const prof = (t) => {
      if (t < 0.14) { const u = t / 0.14; return [Math.sqrt(1 - (1 - u) * (1 - u)) * 0.98 + 0.02, -0.12 * (1 - u)]; }
      if (t > 0.72) { const u = (t - 0.72) / 0.28; return [1 - 0.86 * u, 0.55 * u]; }
      return [1, 0];
    };
    const ts = [0, 0.01, 0.025, 0.05, 0.08, 0.11, 0.14, 0.3, 0.5, 0.72, 0.8, 0.88, 0.95, 1];
    const rings = ts.map((t) => { const p = prof(t), x = L / 2 - t * L, out = [];
      for (let k = 0; k < NS; k++) { const a = k / NS * 2 * Math.PI; out.push([x, p[1] * H + Math.cos(a) * H * p[0], Math.sin(a) * R * p[0]]); }
      return out; });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < NS; k++) {
      const k2 = (k + 1) % NS, ang = (k + 0.5) / NS * 2 * Math.PI, t = (ts[i] + ts[i + 1]) / 2;
      const top = Math.cos(ang) > 0.15, side = Math.abs(Math.sin(ang)) > 0.35;
      let col = Math.cos(ang) < -0.35 ? 'belly' : 'body';
      if (t > 0.03 && t < 0.075 && top && Math.cos(ang) < 0.85) col = 'glass';
      if (m.mask && t > 0.025 && t < 0.09 && top && Math.cos(ang) < 0.9) col = 'glass';
      if (m.deck && t > 0.16 && t < 0.7 && side && Math.cos(ang) > 0.5 && Math.cos(ang) < 0.66) col = 'win';
      if (t > 0.16 && t < 0.7 && side && Math.cos(ang) > 0 && Math.cos(ang) < 0.2) col = 'win';
      F.push({ p: [rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]], c: col });
    }
    /* wings */
    const half = m.b / 2, rc = L * 0.2, tc = rc * 0.27, sw = Math.tan(m.sw * Math.PI / 180), dih = Math.tan(5.5 * Math.PI / 180);
    const xr = L / 2 - L * 0.36, yr = -H * 0.45;
    const wing = (s) => {
      const z0 = R * 0.6 * s, z1 = half * s, len = half - R * 0.6;
      const A = [xr, yr, z0], B = [xr - rc, yr, z0], Ct = [xr - len * sw - tc, yr + len * dih, z1], D = [xr - len * sw, yr + len * dih, z1];
      const th = 0.12 * m.d / 4;
      const up = (q, d) => [q[0], q[1] + d, q[2]];
      F.push({ p: [A, B, Ct, D].map((q) => up(q, th)), c: 'wing' }, { p: [A, B, Ct, D].map((q) => up(q, -th)), c: 'wingb' });
      F.push({ p: [up(A, th), up(D, th), up(D, -th), up(A, -th)], c: 'wing' });
      /* wingtip */
      const h = half * 0.09;
      if (m.tip === 'sharklet') F.push({ p: [D, Ct, [Ct[0] - tc * 0.3, Ct[1] + h, z1 + 0.25 * s], [D[0] - tc * 0.75, D[1] + h, z1 + 0.25 * s]], c: 'tail' });
      if (m.tip === 'curve') { const M1 = [D[0] - tc * 0.2, D[1] + h * 0.45, z1 + 1.2 * s], M2 = [Ct[0] - tc * 0.1, Ct[1] + h * 0.35, z1 + 1.2 * s];
        F.push({ p: [D, Ct, M2, M1], c: 'wing' }, { p: [M1, M2, [Ct[0] - tc * 0.25, Ct[1] + h * 1.1, z1 + 1.5 * s], [D[0] - tc * 0.9, D[1] + h * 1.1, z1 + 1.5 * s]], c: 'tail' }); }
      if (m.tip === 'fence') F.push({ p: [[D[0] + 0.6, D[1] - h * 0.4, z1], [D[0] - tc * 0.6, D[1] + h * 0.6, z1], [Ct[0], Ct[1] + h * 0.6, z1], [Ct[0] + 0.3, Ct[1] - h * 0.4, z1]], c: 'tail' });
      /* engines */
      const at = m.e === 4 ? [0.36, 0.64] : [0.36];
      at.forEach((f) => {
        const z = (R * 0.6 + len * f) * s, xl = xr - len * f * sw, yw = yr + len * f * dih, r = m.ed / 2, el = m.ed * 2.1;
        const cx0 = xl + el * 0.55, cy = yw - r * 1.15, n = 10;
        const ring = (x, rr) => Array.from({ length: n }, (_, k) => { const a = k / n * 2 * Math.PI; return [x, cy + Math.cos(a) * rr, z + Math.sin(a) * rr]; });
        const r0 = ring(cx0, r * 1.02), r1 = ring(cx0 - el * 0.55, r * 1.05), r2 = ring(cx0 - el, r * 0.62);
        for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; F.push({ p: [r0[k], r0[k2], r1[k2], r1[k]], c: 'eng' }, { p: [r1[k], r1[k2], r2[k2], r2[k]], c: 'eng2' }); }
        F.push({ p: r0, c: 'fan' });
        F.push({ p: [[xl - 0.5, yw, z], [xl - el * 0.7, yw, z], [cx0 - el * 0.8, cy + r * 0.6, z], [cx0 - el * 0.2, cy + r * 0.6, z]], c: 'eng' });
      });
    };
    wing(1); wing(-1);
    /* tailplane + fin */
    const hs = m.b * 0.19, hc = L * 0.085, xh = -L / 2 + L * 0.13, yh = H * 0.35, hsw = Math.tan(33 * Math.PI / 180);
    [1, -1].forEach((s) => F.push({ p: [[xh, yh, R * 0.3 * s], [xh - hc, yh, R * 0.3 * s], [xh - hs * hsw - hc * 0.4, yh + hs * 0.08, hs * s], [xh - hs * hsw, yh + hs * 0.08, hs * s]], c: 'wing' }));
    const fh = m.d * m.fin, fx = -L / 2 + L * 0.19, fc = L * 0.15;
    F.push({ p: [[fx, H * 0.75, 0], [fx - fc, H * 0.95, 0], [fx - fc - fh * 0.35, H + fh, 0], [fx - fh * 0.9, H + fh, 0]], c: 'tail' });
    return F;
  }

  const PAL = {
    light: { body: [246, 248, 251], belly: [205, 212, 222], glass: [32, 40, 58], win: [70, 92, 130], wing: [214, 220, 228], wingb: [170, 178, 190], eng: [190, 198, 210], eng2: [150, 158, 172], fan: [52, 58, 72], tail: [44, 92, 168], shadow: 'rgba(30,40,60,.13)' },
    dark: { body: [226, 230, 238], belly: [168, 176, 190], glass: [20, 26, 40], win: [60, 80, 118], wing: [190, 198, 210], wingb: [140, 148, 162], eng: [170, 178, 192], eng2: [128, 136, 150], fan: [36, 40, 52], tail: [92, 146, 230], shadow: 'rgba(0,0,0,.35)' }
  };

  function mountLite(host) {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    const list = SETS[(host.dataset.set || 'airbus').trim()] || SETS.airbus;
    host.innerHTML = '<div class="p3-chips">' + list.map((m, i) => '<button type="button" class="gb-chip' + (i ? '' : ' on') + '" data-i="' + i + '">' + esc(m.n) + '</button>').join('') + '</div>' +
      '<div class="p3-stage"><canvas class="p3-cv" aria-label="โมเดล 3 มิติ ลากเพื่อหมุน"></canvas>' +
      '<div class="p3-tools"><button type="button" class="gb-b on" data-act="real">ขนาดเทียบกันจริง</button><button type="button" class="gb-b" data-act="spin">หมุนเอง</button></div></div>' +
      '<div class="p3-info" aria-live="polite"></div>' +
      '<small class="p3-src">ลากเพื่อหมุน · โมเดลจำลองสัดส่วนคร่าวๆ ไม่ใช่แบบจริง · ทุกรุ่นใช้มาตราส่วนเดียวกัน</small>';
    const cv = host.querySelector('.p3-cv'), ctx = cv.getContext('2d'), info = host.querySelector('.p3-info'), stage = host.querySelector('.p3-stage');
    const maxSpan = Math.max.apply(null, list.map((m) => Math.max(m.b, m.L)));
    const st = { i: 0, yaw: -2.3, pitch: 0.42, spin: true, real: true, w: 0, h: 0, mesh: build(list[0]), dirty: true };
    function size() {
      const w = Math.min(stage.clientWidth || 360, 760), h = Math.round(w * 0.62), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); st.w = w; st.h = h; st.dirty = true;
    }
    function show() {
      const m = list[st.i];
      info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(m.n) + '</b><small>ยาว ' + m.L + ' m · ปีกกว้าง ' + m.b + ' m · ' + (m.e === 4 ? '4' : '2') + ' เครื่องยนต์</small></div><p>' + esc(m.spec) + '</p>' +
        '<p class="p3-trick"><b>ทริคจำ</b></p><ul>' + m.t.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
    }
    function draw() {
      const m = list[st.i], P = document.documentElement.classList.contains('dark') ? PAL.dark : PAL.light;
      const w = st.w, h = st.h; ctx.clearRect(0, 0, w, h);
      const scale = (w * 0.86) / (st.real ? maxSpan : Math.max(m.b, m.L)) * 0.74;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const tr = (q) => { const x1 = q[0] * cy + q[2] * sy, z1 = -q[0] * sy + q[2] * cy; const y2 = q[1] * cp - z1 * sp, z2 = q[1] * sp + z1 * cp; return [x1, y2, z2]; };
      const fov = 420, pr = (v) => { const k = fov / (fov + v[2]); return [w / 2 + v[0] * scale * k, h * 0.54 - v[1] * scale * k]; };
      /* ground shadow */
      const gy = -m.d * 1.7;
      ctx.fillStyle = P.shadow; ctx.beginPath();
      st.mesh.forEach((f) => { if (f.c === 'fan') return; f.p.forEach((q, i) => { const p = pr(tr([q[0], gy, q[2]])); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); });
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fill('nonzero'); ctx.restore();
      const Lt = [0.35, 0.8, 0.45], Ln = Math.hypot(Lt[0], Lt[1], Lt[2]);
      const faces = st.mesh.map((f) => {
        const v = f.p.map(tr), a = v[0], b = v[1], c = v[2];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1;
        const lam = Math.abs((nx * Lt[0] + ny * Lt[1] + nz * Lt[2]) / nl / Ln);
        return { v, z: v.reduce((s, q) => s + q[2], 0) / v.length, k: 0.45 + 0.55 * lam, c: f.c };
      }).sort((p, q) => q.z - p.z);
      faces.forEach((f) => {
        const col = P[f.c] || P.body, k = f.k;
        ctx.fillStyle = 'rgb(' + Math.round(col[0] * k) + ',' + Math.round(col[1] * k) + ',' + Math.round(col[2] * k) + ')';
        ctx.beginPath(); f.v.forEach((q, i) => { const p = pr(q); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
      });
      /* 10 m ruler */
      const px10 = 10 * scale; ctx.strokeStyle = ctx.fillStyle = getComputedStyle(host).getPropertyValue('--pen').trim() || '#2B2D42';
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(14, h - 14); ctx.lineTo(14 + px10, h - 14); ctx.moveTo(14, h - 19); ctx.lineTo(14, h - 9); ctx.moveTo(14 + px10, h - 19); ctx.lineTo(14 + px10, h - 9); ctx.stroke();
      ctx.font = '12px "IBM Plex Sans Thai", sans-serif'; ctx.textBaseline = 'bottom'; ctx.fillText('10 m', 18 + px10, h - 8);
    }
    let raf = 0, last = 0, drag = null;
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (!host.isConnected) { cancelAnimationFrame(raf); return; }
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (st.spin && !drag) { st.yaw += dt * 0.0005; st.dirty = true; }
      if (st.dirty && st.w) { st.dirty = false; draw(); }
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i != null) { st.i = +b.dataset.i; st.mesh = build(list[st.i]); host.querySelectorAll('.p3-chips .gb-chip').forEach((x) => x.classList.toggle('on', x === b)); show(); st.dirty = true; }
      if (b.dataset.act === 'real') { st.real = !st.real; b.classList.toggle('on', st.real); st.dirty = true; }
      if (b.dataset.act === 'spin') { st.spin = !st.spin; b.classList.toggle('on', st.spin); }
    });
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; st.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; st.pitch = Math.max(-1.2, Math.min(1.3, drag.pitch + (e.clientY - drag.y) * 0.01)); st.dirty = true; });
    const up = () => { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    host.querySelector('[data-act="spin"]').classList.add('on');
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    new MutationObserver(() => { st.dirty = true; }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    size(); show(); raf = requestAnimationFrame(tick);
  }
  /* ---------- realistic viewer: three.js from a CDN on first use (offline / no WebGL -> mountLite above) ----------
     The shapes are built from real dimensions: lofted airfoil wings with sweep, dihedral and trailing-edge kink,
     winglets per type, nacelles, gear, tailplane and fin; a painted texture gives windows, doors, cockpit and livery. */
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  let threeP = null;
  const loadThree = () => threeP || (threeP = import(THREE_URL).catch((e) => { threeP = null; throw e; }));
  const LIV = {
    house: { tail: ['#0A2A6B', '#2A6FCC'], band: '#FFFFFF', s1: '#14408F', s2: '#6FA8E8', word: 'AIRBUS', wc: '#0A2A6B' },
    thai: { tail: ['#3E1764', '#7B3FA8'], band: '#C9A227', s1: '#5B2A86', s2: '#C9A227', word: '', wc: '#5B2A86' },
    boeing: { tail: ['#0B3A6E', '#1F6FB5'], band: '#FFFFFF', s1: '#0B3A6E', s2: '#5B9BD5', word: 'BOEING', wc: '#0B3A6E' }
  };
  /* NACA-style airfoil ring: TE upper -> LE -> TE lower; [x along chord, camber, half thickness sign] */
  const AF = (() => {
    const M = 14, up = [], lo = [];
    for (let j = 0; j <= M; j++) {
      const x = (1 - Math.cos(Math.PI * j / M)) / 2;
      const yt = 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
      const yc = 0.08 * x * (1 - x);
      up.push([x, yc, yt]); lo.push([x, yc, -yt]);
    }
    return up.reverse().concat(lo.slice(1));
  })();
  /* one airfoil section: leading edge x, chord, thickness ratio, centre (y, z), roll th (0 = flat wing, PI/2 = fin) */
  const sect = (xLE, c, t, cy, cz, th, cam) => AF.map((p) => {
    const off = ((cam ? p[1] : 0) + p[2] * t) * c;
    return [xLE - p[0] * c, cy + off * Math.cos(th), cz - off * Math.sin(th)];
  });

  /* nose shapes, read off side-view and top-view drawings of the real aircraft.
     x = distance from the nose tip in fuselage widths; t / b = crown and keel height as a fraction of the half height;
     w = half width as a fraction of the radius. The tip sits low, the keel curves up in a short chin,
     the crown climbs slowly over the radome and windscreen; seen from above the nose is a rounded ogive. */
  const NOSE = {
    /* Boeing noses, measured on side-view photos (q = blunt tip: the curves run on sqrt(x), so the radome ends in a round cap, not a spike).
       737: shallow radome line, clear break at the foot of a ~43 deg windscreen; 757 the same cab on a drooped nose; 767 / 777 rounder; 787 one smooth curve */
    b737: { len: 2, q: 1,
      t: [[0, -0.29], [0.02, -0.2], [0.05, -0.135], [0.1, -0.065], [0.2, 0.035], [0.3, 0.125], [0.37, 0.185], [0.475, 0.37], [0.64, 0.57], [0.755, 0.675], [0.86, 0.74], [1.06, 0.83], [1.35, 0.92], [1.7, 0.98], [2, 1]],
      b: [[0, -0.29], [0.02, -0.38], [0.05, -0.45], [0.14, -0.59], [0.33, -0.77], [0.64, -0.93], [1, -0.985], [2, -1]],
      w: [[0, 0], [0.02, 0.135], [0.05, 0.22], [0.15, 0.4], [0.3, 0.57], [0.5, 0.74], [0.8, 0.89], [1.15, 0.965], [1.55, 0.995], [2, 1]] },
    b757: { len: 2, q: 1,
      t: [[0, -0.44], [0.02, -0.34], [0.07, -0.24], [0.17, -0.11], [0.28, -0.01], [0.36, 0.05], [0.48, 0.31], [0.61, 0.5], [0.77, 0.67], [0.93, 0.79], [1.1, 0.88], [1.43, 0.965], [2, 1]],
      b: [[0, -0.44], [0.02, -0.54], [0.05, -0.62], [0.15, -0.75], [0.3, -0.86], [0.55, -0.945], [0.9, -0.985], [2, -1]],
      w: [[0, 0], [0.02, 0.15], [0.05, 0.25], [0.15, 0.44], [0.3, 0.62], [0.5, 0.78], [0.8, 0.91], [1.15, 0.975], [1.55, 0.998], [2, 1]] },
    /* the 747 flight deck sits up on the hump: these crown heights plus hump() give the real side line */
    b747: { len: 1.9, q: 1,
      t: [[0, 0], [0.02, 0.13], [0.06, 0.25], [0.15, 0.42], [0.24, 0.555], [0.425, 0.765], [0.61, 0.862], [0.755, 0.885], [0.89, 0.965], [0.975, 0.993], [1.12, 1], [1.9, 1]],
      b: [[0, 0], [0.02, -0.13], [0.06, -0.24], [0.15, -0.38], [0.25, -0.49], [0.49, -0.7], [0.93, -0.92], [1.3, -0.985], [1.9, -1]],
      w: [[0, 0], [0.02, 0.13], [0.05, 0.21], [0.15, 0.39], [0.3, 0.57], [0.5, 0.75], [0.75, 0.89], [1.05, 0.97], [1.4, 1], [1.9, 1]] },
    b767: { len: 1.9, q: 1,
      t: [[0, -0.18], [0.02, -0.07], [0.05, 0], [0.12, 0.1], [0.22, 0.19], [0.35, 0.275], [0.47, 0.49], [0.6, 0.64], [0.75, 0.76], [0.95, 0.87], [1.25, 0.96], [1.6, 0.995], [1.9, 1]],
      b: [[0, -0.18], [0.02, -0.31], [0.05, -0.41], [0.15, -0.6], [0.3, -0.77], [0.55, -0.91], [0.85, -0.975], [1.2, -0.997], [1.9, -1]],
      w: [[0, 0], [0.02, 0.16], [0.05, 0.26], [0.15, 0.46], [0.3, 0.65], [0.5, 0.8], [0.75, 0.91], [1.05, 0.975], [1.4, 1], [1.9, 1]] },
    b777: { len: 1.9, q: 1,
      t: [[0, -0.22], [0.02, -0.11], [0.05, -0.04], [0.12, 0.055], [0.22, 0.145], [0.33, 0.225], [0.45, 0.43], [0.6, 0.6], [0.78, 0.74], [1, 0.855], [1.3, 0.945], [1.6, 0.985], [1.9, 1]],
      b: [[0, -0.22], [0.02, -0.35], [0.05, -0.45], [0.15, -0.63], [0.3, -0.79], [0.55, -0.92], [0.85, -0.98], [1.2, -0.998], [1.9, -1]],
      w: [[0, 0], [0.02, 0.16], [0.05, 0.26], [0.15, 0.46], [0.3, 0.65], [0.5, 0.8], [0.75, 0.91], [1.05, 0.975], [1.4, 1], [1.9, 1]] },
    b787: { len: 2.15, q: 1,
      t: [[0, -0.36], [0.02, -0.27], [0.05, -0.2], [0.15, -0.06], [0.28, 0.08], [0.4, 0.21], [0.5, 0.33], [0.62, 0.465], [0.8, 0.64], [1, 0.78], [1.3, 0.905], [1.7, 0.98], [2.15, 1]],
      b: [[0, -0.36], [0.02, -0.46], [0.05, -0.53], [0.15, -0.67], [0.35, -0.82], [0.65, -0.93], [1, -0.98], [1.4, -1], [2.15, -1]],
      w: [[0, 0], [0.02, 0.14], [0.05, 0.23], [0.15, 0.41], [0.35, 0.63], [0.65, 0.83], [1, 0.945], [1.4, 0.995], [2.15, 1]] },
    /* Airbus: A320 and A330 share one cab (three windows a side); A350 and A220 have a single smooth nose curve; the A380 is blunt with the cab low, between the decks */
    narrow: { len: 1.9, q: 1,
      t: [[0, -0.28], [0.02, -0.17], [0.05, -0.09], [0.1, 0], [0.18, 0.11], [0.28, 0.22], [0.38, 0.325], [0.48, 0.5], [0.57, 0.615], [0.7, 0.73], [0.85, 0.82], [1.05, 0.9], [1.35, 0.965], [1.7, 0.995], [1.9, 1]],
      b: [[0, -0.28], [0.02, -0.39], [0.05, -0.47], [0.12, -0.58], [0.22, -0.69], [0.42, -0.83], [0.7, -0.94], [1.05, -0.985], [1.9, -1]],
      w: [[0, 0], [0.02, 0.15], [0.05, 0.24], [0.12, 0.39], [0.25, 0.57], [0.45, 0.75], [0.7, 0.88], [1, 0.96], [1.35, 0.995], [1.9, 1]] },
    a330: { len: 1.9, q: 1,
      t: [[0, -0.22], [0.02, -0.1], [0.05, -0.03], [0.085, 0.03], [0.14, 0.12], [0.2, 0.185], [0.26, 0.24], [0.35, 0.42], [0.424, 0.545], [0.537, 0.665], [0.65, 0.75], [0.877, 0.867], [1.1, 0.925], [1.5, 0.985], [1.9, 1]],
      b: [[0, -0.22], [0.02, -0.34], [0.05, -0.42], [0.12, -0.53], [0.22, -0.64], [0.42, -0.79], [0.76, -0.93], [1.24, -0.99], [1.9, -1]],
      w: [[0, 0], [0.02, 0.16], [0.05, 0.26], [0.12, 0.42], [0.25, 0.6], [0.45, 0.78], [0.7, 0.9], [1, 0.97], [1.35, 0.998], [1.9, 1]] },
    a350: { len: 1.9, q: 1,
      t: [[0, -0.34], [0.02, -0.22], [0.05, -0.14], [0.12, -0.015], [0.22, 0.12], [0.34, 0.26], [0.45, 0.395], [0.57, 0.53], [0.72, 0.67], [0.9, 0.79], [1.15, 0.895], [1.5, 0.975], [1.9, 1]],
      b: [[0, -0.34], [0.02, -0.46], [0.05, -0.54], [0.12, -0.65], [0.25, -0.78], [0.45, -0.89], [0.75, -0.965], [1.1, -0.995], [1.9, -1]],
      w: [[0, 0], [0.02, 0.16], [0.05, 0.26], [0.12, 0.42], [0.25, 0.6], [0.45, 0.78], [0.7, 0.9], [1, 0.97], [1.35, 0.998], [1.9, 1]] },
    a220: { len: 2.1, q: 1,
      t: [[0, -0.42], [0.02, -0.32], [0.05, -0.25], [0.12, -0.13], [0.22, 0], [0.32, 0.12], [0.42, 0.235], [0.52, 0.38], [0.64, 0.53], [0.8, 0.68], [1, 0.805], [1.3, 0.92], [1.7, 0.985], [2.1, 1]],
      b: [[0, -0.42], [0.02, -0.52], [0.05, -0.59], [0.15, -0.72], [0.35, -0.86], [0.65, -0.955], [1, -0.99], [2.1, -1]],
      w: [[0, 0], [0.02, 0.14], [0.05, 0.23], [0.15, 0.41], [0.35, 0.63], [0.65, 0.83], [1, 0.945], [1.4, 0.995], [2.1, 1]] },
    deck: { len: 1.9, q: 1,
      t: [[0, -0.36], [0.02, -0.2], [0.05, -0.11], [0.1, -0.01], [0.16, 0.075], [0.22, 0.15], [0.315, 0.34], [0.475, 0.6], [0.635, 0.77], [0.79, 0.87], [1.05, 0.95], [1.4, 0.99], [1.9, 1]],
      b: [[0, -0.36], [0.02, -0.52], [0.05, -0.62], [0.1, -0.73], [0.2, -0.85], [0.35, -0.935], [0.6, -0.985], [0.9, -1], [1.9, -1]],
      w: [[0, 0], [0.02, 0.22], [0.05, 0.35], [0.1, 0.49], [0.2, 0.67], [0.35, 0.82], [0.55, 0.93], [0.8, 0.98], [1.1, 1], [1.9, 1]] }
  };
  /* smooth curve through points that never overshoots (monotone cubic, Fritsch-Carlson) */
  function spline(P) {
    const n = P.length, dx = [], m = [], s = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; s[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / s[i - 1] + (dx[i] + 2 * dx[i - 1]) / s[i]);
    return (x) => {
      if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
      let i = 0; while (x > P[i + 1][0]) i++;
      const h = dx[i], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
    };
  }

  /* parts of the aircraft shown by the "ส่วนประกอบ" button: colour, English name, Thai name, what it does */
  const PART = {
    slat: { c: '#7DB3FF', en: 'Slats', th: 'แสลต', s: 'ขอบหน้าปีก · เพิ่มแรงยกตอนบินช้า', d: 'แผ่นขอบหน้าปีก เลื่อนยื่นออกตอนขึ้นและลง ให้อากาศไหลเกาะปีกได้แม้มุมปะทะสูง จึงบินช้าได้โดยไม่ stall' },
    flap: { c: '#5FD6A8', en: 'Flaps', th: 'แฟลป', s: 'ยื่นออกตอนขึ้น-ลง · แรงยกมากขึ้น', d: 'ขอบหลังปีกช่วงใน เลื่อนออกและกดลง เพิ่มพื้นที่และความโค้งของปีก แรงยกมากขึ้นที่ความเร็วต่ำ (แรงต้านก็เพิ่ม) ใช้ตอนขึ้นและลงจอด' },
    ail: { c: '#FFA970', en: 'Ailerons', th: 'เอเลอรอน', s: 'ปลายปีก · เอียงซ้าย-ขวา (Roll)', d: 'ขอบหลังช่วงปลายปีก ขยับสวนกัน ข้างหนึ่งขึ้น อีกข้างลง ทำให้เครื่องเอียง (Roll) รอบแกนตามยาว' },
    spoil: { c: '#B79DFF', en: 'Spoilers', th: 'สปอยเลอร์', s: 'ยกขึ้น · ลดแรงยก เบรกอากาศ', d: 'แผ่นบนปีกที่ยกตั้งขึ้น ลดแรงยกและเพิ่มแรงต้าน ใช้เป็น speed brake ช่วยเอเลอรอนเอียงเครื่อง และกดล้อติดพื้นหลังแตะ (ground spoiler)' },
    vstab: { c: '#5ED0D8', en: 'Vertical stabilizer', th: 'แพนหางดิ่ง', s: 'ตายตัว · กันหัวส่าย', d: 'ส่วนตายตัวของหางตั้ง ทำให้หัวเครื่องไม่ส่ายซ้ายขวาเอง (เสถียรภาพทางทิศ)' },
    rud: { c: '#FFD45E', en: 'Rudder', th: 'หางเสือ', s: 'pedal · หันหัว (Yaw)', d: 'ส่วนที่ขยับได้ท้ายแพนหางดิ่ง เหยียบ pedal เพื่อหันหัวซ้ายขวา (Yaw) รอบแกนตั้ง ใช้มากตอนลมขวางและตอนเครื่องยนต์ดับข้างเดียว' },
    hstab: { c: '#A3B5E0', en: 'Horizontal stabilizer · Trim', th: 'แพนหางระดับ (THS)', s: 'กันหัวกระดก · ปรับมุมทั้งแผ่น = Trim', d: 'ทำให้หัวไม่กระดกขึ้นลงเอง Airbus ปรับมุมได้ทั้งแผ่น เรียกว่า THS ใช้ทำ Pitch Trim คือตั้งให้เครื่องบินนิ่งเองโดยไม่ต้องดันหรือดึง sidestick ค้างไว้' },
    elev: { c: '#FF8FBA', en: 'Elevator', th: 'แพนลิฟต์', s: 'sidestick · เงย-ก้ม (Pitch)', d: 'ขอบหลังแพนหางระดับ ดึง sidestick แพนยกขึ้น หัวเงย ดันแพนลง หัวก้ม (Pitch) รอบแกนขวาง' }
  };
  const grad = (c) => 'background:linear-gradient(135deg,color-mix(in srgb,' + c + ' 55%,#fff),' + c + ')';   // pastel dot with a soft sheen
  const PART_TIP = 'ทริคจำ: Aileron = Roll · Elevator = Pitch · Rudder = Yaw ส่วน Trim คือการตั้งให้เครื่องทรงตัวเองโดยไม่ต้องออกแรงค้าง Airbus ไม่มี trim tab แต่ใช้ THS ทั้งแผ่นสำหรับ Pitch trim และมี Rudder trim สำหรับ Yaw';

  function buildGL(T, m, lv) {
    const L = m.L, R = m.d / 2, H = R * (m.h || 1);
    const NK = m.bo ? (m.bo === '787' ? 'b787' : ['747', '757', '767', '777'].includes(m.bo) ? 'b' + m.bo : 'b737') : m.deck ? 'deck' : m.mask ? 'a350' : NOSE[m.id] ? m.id : 'narrow';
    const nose = m.d * NOSE[NK].len, tail = m.d * (m.deck ? 2.6 : 3.05);
    const G = new T.Group(), keep = [];
    const geo = (pos, uv, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    /* surface through rings (same point count); flip = mirrored side so normals still point out */
    const loft = (secs, flip) => {
      const n = secs[0].length, pos = [], uv = [], idx = [];
      secs.forEach((s, i) => s.forEach((p, k) => { pos.push(p[0], p[1], p[2]); uv.push(k / (n - 1), i / (secs.length - 1)); }));
      for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < n - 1; k++) {
        const a = i * n + k, b = a + 1, c = a + n, d = c + 1;
        if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
      }
      return geo(pos, uv, idx);
    };
    const shrink = (sec, k) => { const c3 = [0, 1, 2].map((q) => sec.reduce((s, p) => s + p[q], 0) / sec.length); return sec.map((p) => p.map((v, q) => c3[q] + (v - c3[q]) * k)); };
    const mirror = (secs) => secs.map((s) => s.map((p) => [p[0], p[1], -p[2]]));
    const mat = (o) => { const x = new T.MeshStandardMaterial(o); keep.push(x); return x; };
    const add = (g, mt, cast) => { const me = new T.Mesh(g, mt); me.castShadow = cast !== false; me.receiveShadow = true; G.add(me); return me; };

    /* ---- fuselage ---- */
    /* cross-section at distance s from the nose: [centre y, half height, half width].
       Nose like a real Airbus: the tip sits low, the chin rounds off quickly and the crown rises slowly
       over the radome and the sloping windscreen, so the top line and bottom line differ. */
    const NP = NOSE[NK];
    const curve = (P) => { if (!NP.q) return spline(P); const f = spline(P.map((p) => [Math.sqrt(p[0]), p[1]])); return (x) => f(Math.sqrt(x)); };
    const nTop = curve(NP.t), nBot = curve(NP.b), nWid = curve(NP.w);
    /* 747: the upper deck raises the crown from the windscreen back to about 40 % of the length */
    const sm = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
    const hump = (s) => (m.hump || 0) * sm(nose * 0.08, nose * 0.7, s) * (1 - sm(L * 0.3, L * 0.48, s));
    const prof = (s) => {
      if (s <= 0) return [NP.t[0][1] * H, 0, 0];
      if (s < nose) {
        const x = s / m.d, top = (nTop(x) + hump(s)) * H, bot = nBot(x) * H;
        return [(top + bot) / 2, (top - bot) / 2, R * nWid(x)];
      }
      if (s >= L) return [H * 0.84, 0, 0];
      if (s > L - tail) { const u = (s - (L - tail)) / tail, k = 1 - 0.9 * Math.pow(u, 1.25);
        if (!m.bo) return [H * (1 - k) * 0.84, H * k, R * k];
        /* Boeing tail cones: the 777 ends in a flat vertical blade, the others in a fine point */
        const blade = m.bo === '777', kh = blade ? 1 - 0.8 * Math.pow(u, 1.4) : 1 - 0.93 * Math.pow(u, 1.3), kw = blade ? 1 - 0.975 * Math.pow(u, 1.05) : kh;
        return [H * (1 - kh) * 0.84, H * kh, R * kw]; }
      return [H * hump(s) / 2, H * (1 + hump(s) / 2), R];
    };
    const ss = [];
    for (let i = 0; i <= 90; i++) ss.push(nose * (1 - Math.cos(i / 90 * Math.PI / 2)));
    for (let i = 1; i < 12; i++) ss.push(nose + (L - tail - nose) * i / 12);
    for (let i = 0; i <= 24; i++) ss.push(L - tail + tail * Math.pow(i / 24, 0.9));
    const NA = 144, fp = [], fu = [], fi = [];
    ss.forEach((s) => { const p = prof(s);
      for (let j = 0; j <= NA; j++) { const a = j / NA * 2 * Math.PI; fp.push(L / 2 - s, p[0] + Math.cos(a) * p[1], Math.sin(a) * p[2]); fu.push(s / L, 1 - j / NA); } });
    for (let i = 0; i < ss.length - 1; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; fi.push(a, c, b, b, c, d); }
    const tex = livery(T, m, lv, L, R, H, nose, tail, prof); keep.push(tex);
    const body = geo(fp, fu, fi), bodyM = mat({ map: tex, roughness: 0.3, metalness: 0.06 });
    /* the seam along the crown and the tip each meet themselves: share their normals so no line or star shows */
    const N = body.attributes.normal;
    ss.forEach((_, i) => { const a = i * (NA + 1), b = a + NA; if (!i) { for (let j = a; j <= b; j++) N.setXYZ(j, 1, 0, 0); return; }
      const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), l = Math.hypot(x, y) || 1; N.setXYZ(a, x / l, y / l, 0); N.setXYZ(b, x / l, y / l, 0); });
    /* the nose has its own sharp texture (same uv, stretched to end on ring i1), so the cockpit windows keep crisp edges on a 74 m body */
    const i1 = ss.findIndex((s) => s >= m.d * (m.hump ? 1.22 : 1.1)), nt = noseTex(T, m, NK, tex.image, L, H, prof, ss[i1]); keep.push(nt.map, nt.rough);
    body.clearGroups(); body.addGroup(0, i1 * NA * 6, 1); body.addGroup(i1 * NA * 6, Infinity, 0);
    add(body, [bodyM, mat({ map: nt.map, roughnessMap: nt.rough, roughness: 1, metalness: 0.06 })]);
    const cyAt = (s) => prof(s)[0], kAt = (s) => prof(s)[1] / H;

    /* ---- wings ---- */
    const half = m.b / 2, z0 = R * 0.55, rc = m.b * 0.17, tc = rc * 0.25;
    const sw = Math.tan(m.sw * Math.PI / 180), dih = Math.tan(5.5 * Math.PI / 180);
    const xr = L / 2 - L * 0.37, yr = -H * 0.42;
    const rake = m.tip === 'rake' ? 3.6 * m.b / 62 : 0;
    const z1 = half - (rake || (m.tip === 'curve' ? 1.9 : m.tip === 'sharklet' || m.tip === 'split' ? 0.45 : m.tip === 'none' ? 0.9 : m.tip === 'canted' ? 0.85 : 0));
    const zk = z0 + (z1 - z0) * 0.32;
    const flex = { '787': 2, '747': 0.9, '777': 0.7 }[m.bo] || 0;   // Boeing wings bend up in flight, the 787 most of all
    const le = (z) => xr - (z - z0) * sw, yw = (z) => yr + (z - z0) * dih + flex * Math.pow(Math.max(0, z - z0) / (z1 - z0), 2.2);
    const teIn = (z) => xr - rc - (z - z0) * 0.07, ck = le(zk) - teIn(zk);
    const chord = (z) => z <= zk ? le(z) - teIn(z) : ck + (tc - ck) * (z - zk) / (z1 - zk);
    const thk = (z) => 0.15 - 0.05 * (z - z0) / (z1 - z0);
    const ws = [];
    for (let k = 0; k <= 16; k++) { const z = z0 + (z1 - z0) * k / 16; ws.push(sect(le(z), chord(z), thk(z), yw(z), z, 0, 1)); }
    const xt = le(z1), yt = yw(z1);
    if (rake) {
      [0.4, 0.75, 1].forEach((q) => ws.push(sect(xt - rake * 1.25 * Math.pow(q, 1.3), tc * (1 - 0.72 * q), 0.09, yt + rake * 0.1 * q, z1 + rake * q, 0, 0)));
    } else if (m.tip === 'sharklet' || m.tip === 'split') {
      const rr = 0.55 * m.b / 36, hg = 2.4 * m.b / 36;
      [20, 40, 60, 75].forEach((d) => { const th = d * Math.PI / 180, p = d / 90; ws.push(sect(xt - tc * 0.45 * p, tc * (1 - 0.3 * p), 0.1, yt + rr * (1 - Math.cos(th)), z1 + rr * Math.sin(th), th, 0)); });
      [0.45, 1].forEach((h) => ws.push(sect(xt - tc * (0.35 + 0.75 * h), tc * (0.7 - 0.35 * h), 0.09, yt + rr + (hg - rr) * h, z1 + rr + 0.12 * h, 86 * Math.PI / 180, 0)));
    } else if (m.tip === 'canted') {   // 747-400: a flat plate set at a sharp angle, not a smooth blend
      ws.push(sect(xt - tc * 0.15, tc * 0.9, 0.1, yt + 0.12, z1 + 0.18, 0.6, 0));
      ws.push(sect(xt - tc * 1.0, tc * 0.38, 0.09, yt + 1.95, z1 + 0.85, 1.15, 0));
    } else if (m.tip === 'curve') {
      const rr = 3.4;
      [10, 20, 32, 44, 56].forEach((d) => { const th = d * Math.PI / 180, p = d / 56; ws.push(sect(xt - tc * 1.1 * p, tc * (1 - 0.55 * p), 0.1, yt + rr * (1 - Math.cos(th)), z1 + rr * Math.sin(th) * 0.62, th, 0)); });
    } else if (m.tip === 'none') {
      ws.push(sect(xt - tc * 0.55, tc * 0.55, 0.1, yt + 0.06, z1 + 0.9, 0, 0));
    }
    const lst = ws[ws.length - 1], cx = lst.reduce((s, p) => s + p[0], 0) / lst.length, cy0 = lst.reduce((s, p) => s + p[1], 0) / lst.length, cz0 = lst.reduce((s, p) => s + p[2], 0) / lst.length;
    ws.push(lst.map((p) => [cx + (p[0] - cx) * 0.05, cy0 + (p[1] - cy0) * 0.05, cz0 + (p[2] - cz0) * 0.05]));
    const wingM = mat({ color: 0xCDD3DB, roughness: 0.42, metalness: 0.32 });
    add(loft(ws), wingM); add(loft(mirror(ws), true), wingM);
    if (m.tip === 'split') [1, -1].forEach((s) => {   // the 737 MAX lower blade under the upturned winglet
      const dn = [0, 0.5, 1].map((q) => sect(xt - tc * (0.15 + 0.85 * q), tc * (0.8 - 0.55 * q), 0.09, yt - 1.15 * q, s * (z1 + 0.55 * q), 1.15 * s, 0));
      dn.push(shrink(dn[dn.length - 1], 0.05)); add(loft(dn, s < 0), wingM); add(loft(dn, s > 0), wingM);
    });
    if (m.tip === 'fence') [1, -1].forEach((s) => {
      const fs = [-0.75, -0.2, 0.4, 1.05].map((y) => sect(xt + 0.3, tc * 0.85, 0.08, yt + y, s * (z1 + 0.05), Math.PI / 2, 0));
      fs.unshift(shrink(fs[0], 0.05)); fs.push(shrink(fs[fs.length - 1], 0.05)); add(loft(fs, s < 0), mat({ color: 0xE8ECF1, roughness: 0.35 }));
    });
    /* belly fairing */
    const fair = new T.Mesh(new T.SphereGeometry(1, 32, 16), mat({ color: 0xD6DADF, roughness: 0.35, metalness: 0.05 }));
    fair.scale.set(rc * 0.78, H * 0.38, R * 0.86); fair.position.set(xr - rc * 0.42, -H * 0.66, 0); fair.castShadow = true; G.add(fair);

    /* ---- tailplane + fin ---- */
    const xT = -L / 2, hc = L * 0.09, hs = m.b * 0.18, hsw = Math.tan(32 * Math.PI / 180), hd = Math.tan(6 * Math.PI / 180);
    const xh = xT + L * 0.18, sh = L / 2 - xh + hc * 0.4, yh = cyAt(sh) + H * kAt(sh) * 0.05;
    const hsS = [];
    for (let k = 0; k <= 8; k++) { const f = k / 8, z = 0.1 + (hs - 0.1) * f; hsS.push(sect(xh - (z - 0.1) * hsw, hc * (1 - 0.65 * f), 0.11 - 0.02 * f, yh + (z - 0.1) * hd, z, 0, 0)); }
    hsS.push(shrink(hsS[hsS.length - 1], 0.05));
    const hM = mat({ color: 0xD8DDE3, roughness: 0.4, metalness: 0.25 });
    add(loft(hsS), hM); add(loft(mirror(hsS), true), hM);
    const fc = L * 0.16, fh = m.d * m.fin, fsw = Math.tan(37 * Math.PI / 180), xf = xT + L * 0.235, yf0 = H * 0.55;
    const finS = [];
    for (let k = 0; k <= 10; k++) { const f = k / 10, y = yf0 + (H + fh - yf0) * f; finS.push(sect(xf - (y - yf0) * fsw, fc * (1 - 0.62 * f), 0.11 - 0.02 * f, y, 0, Math.PI / 2, 0)); }
    finS.push(shrink(finS[finS.length - 1], 0.05));
    if (m.bo) {   // Boeing dorsal fin: the strake running forward from the fin root (long on the 737)
      const dl = m.d * (NK === 'b737' ? 1.25 : 0.55), dh = fh * 0.14, lex = (y) => xf - (y - yf0) * fsw;
      const dS = [[H * 0.8, lex(H * 0.8) + dl], [H * 0.95, lex(H * 0.95) + dl * 0.62], [H + dh, lex(H + dh) + 0.05]].map((q) => sect(q[1], q[1] - lex(q[0]) + fc * 0.15, 0.025, q[0], 0, Math.PI / 2, 0));
      dS.push(shrink(dS[dS.length - 1], 0.05)); add(loft(dS), hM);
    }
    const ttex = tailTex(T, lv); keep.push(ttex);
    add(loft(finS), mat({ map: ttex, roughness: 0.3, metalness: 0.05 }));

    /* ---- control surfaces: hinge / panel lines always; coloured fills + labels in "parts" mode.
       A point on the skin = (span fraction f, chord fraction p) of the wing, tailplane or fin, same maths as sect(). */
    const yt5 = (x) => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
    const wingP = (f, p, s) => { const z = z0 + (z1 - z0) * f, c = chord(z); return [le(z) - p * c, yw(z) + (0.08 * p * (1 - p) + yt5(p) * thk(z)) * c + 0.03, s * z]; };
    const hsP = (f, p, s) => { const z = 0.1 + (hs - 0.1) * f, c = hc * (1 - 0.65 * f); return [xh - (z - 0.1) * hsw - p * c, yh + (z - 0.1) * hd + yt5(p) * (0.11 - 0.02 * f) * c + 0.025, s * z]; };
    const finP = (f, p, s) => { const y = yf0 + (H + fh - yf0) * f, c = fc * (1 - 0.62 * f); return [xf - (y - yf0) * fsw - p * c, y, s * (yt5(p) * (0.11 - 0.02 * f) * c + 0.025)]; };
    const ovl = new T.Group(); ovl.visible = false; G.add(ovl);
    /* like the real thing: each moving panel is a slightly different grey with a thin dark gap round it
       (a ribbon on the skin, so it stays smooth at any zoom, unlike 1-pixel GL lines) */
    const ovM = (o) => { const x = new T.MeshBasicMaterial(Object.assign({ transparent: true, toneMapped: false, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, o)); keep.push(x); return x; };
    const seamM = ovM({ color: 0x59626F, opacity: 0.75, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), tintM = ovM({ color: 0x8A95A3, opacity: 0.16 });
    const fillM = {}, sw2 = Math.max(0.035, m.d * 0.011);
    const ribbon = (ring, nrm) => {   // closed strip of width sw2 along a ring of points lying on a surface with normal nrm
      const n = ring.length, pos = [], idx = [];
      ring.forEach((q, i) => {
        const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        let sx = t[1] * nrm[2] - t[2] * nrm[1], sy = t[2] * nrm[0] - t[0] * nrm[2], sz = t[0] * nrm[1] - t[1] * nrm[0]; const l = Math.hypot(sx, sy, sz) || 1;
        sx *= sw2 / 2 / l; sy *= sw2 / 2 / l; sz *= sw2 / 2 / l;
        pos.push(q[0] - sx, q[1] - sy, q[2] - sz, q[0] + sx, q[1] + sy, q[2] + sz);
      });
      for (let i = 0; i < n; i++) { const a = i * 2, c = ((i + 1) % n) * 2; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
    };
    const patch = (P, f0, f1, p0, p1, k, nrm, area) => {   // area = fixed surface: soft fill in parts mode only, no seam
      const fm = fillM[k] || (fillM[k] = ovM({ vertexColors: true, opacity: area ? 0.34 : 0.9 }));
      const cD = new T.Color(PART[k].c), cL = cD.clone().lerp(new T.Color(0xFFFFFF), 0.35), cE = cD.clone().multiplyScalar(0.9);   // lively pastel: soft light-to-colour gradient across the panel
      [1, -1].forEach((s) => {
        const NF = 12, NQ = 4, pos = [], idx = [], ring = [];
        const at = (i, j) => P(f0 + (f1 - f0) * i / NF, p0 + (p1 - p0) * j / NQ, s);
        for (let i = 0; i <= NF; i++) for (let j = 0; j <= NQ; j++) pos.push.apply(pos, at(i, j));
        for (let i = 0; i < NF; i++) for (let j = 0; j < NQ; j++) { const a = i * (NQ + 1) + j; idx.push(a, a + 1, a + NQ + 1, a + 1, a + NQ + 2, a + NQ + 1); }
        const col = [], cc = new T.Color();
        for (let i = 0; i <= NF; i++) for (let j = 0; j <= NQ; j++) { const t = j / NQ; cc.copy(t < 0.5 ? cL : cD).lerp(t < 0.5 ? cD : cE, t < 0.5 ? t * 2 : t * 2 - 1); col.push(cc.r, cc.g, cc.b); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
        ovl.add(new T.Mesh(g, fm)); if (area) return; G.add(new T.Mesh(g, tintM));
        for (let i = 0; i <= NF; i++) ring.push(at(i, 0));
        for (let j = 1; j <= NQ; j++) ring.push(at(NF, j));
        for (let i = NF - 1; i >= 0; i--) ring.push(at(i, NQ));
        for (let j = NQ - 1; j >= 1; j--) ring.push(at(0, j));
        G.add(new T.Mesh(ribbon(ring, nrm ? [nrm[0], nrm[1], nrm[2] * s] : [0, 1, 0]), seamM));
      });
    };
    const parts = [], part = (k, P, f, p) => parts.push({ k, a: P(f, p, 1), b: P(f, p, -1) });
    const fk = (zk - z0) / (z1 - z0);
    [[0.1, 0.27], [0.28, 0.45], [0.46, 0.63], [0.64, 0.8], [0.81, 0.97]].forEach((q) => patch(wingP, q[0], q[1], 0.005, 0.1, 'slat')); part('slat', wingP, 0.62, 0.04);   // slats come in sections, like the real wing
    patch(wingP, 0.02, fk, 0.74, 1, 'flap'); patch(wingP, fk + 0.01, 0.7, 0.74, 1, 'flap'); part('flap', wingP, 0.42, 0.88);
    patch(wingP, 0.72, 0.95, 0.76, 1, 'ail'); part('ail', wingP, 0.84, 0.9);
    [[0.08, 0.2], [0.21, 0.31], [0.34, 0.45], [0.46, 0.57], [0.58, 0.69]].forEach((q) => patch(wingP, q[0], q[1], 0.6, 0.73, 'spoil')); part('spoil', wingP, 0.52, 0.66);
    patch(hsP, 0.04, 0.95, 0.02, 0.67, 'hstab', null, 1); patch(finP, 0.04, 0.93, 0.02, 0.65, 'vstab', [0, 0, 1], 1);
    patch(hsP, 0.04, 0.95, 0.68, 1, 'elev'); part('elev', hsP, 0.55, 0.85); part('hstab', hsP, 0.42, 0.3);
    patch(finP, 0.04, 0.93, 0.66, 1, 'rud', [0, 0, 1]); part('rud', finP, 0.5, 0.84); part('vstab', finP, 0.6, 0.3);
    G.userData.parts = parts; G.userData.ovl = ovl;
    /* flap track fairings: the canoe-shaped pods under the trailing edge that hold the flap rails (an easy Airbus spotting feature) */
    const ftfG = new T.SphereGeometry(1, 20, 12); keep.push(ftfG);
    (m.d > 5 ? [0.13, 0.28, 0.44, 0.6] : [0.16, 0.36, 0.55]).forEach((f) => [1, -1].forEach((s) => {
      const z = z0 + (z1 - z0) * f, c = chord(z), ft = new T.Mesh(ftfG, wingM);
      ft.scale.set(c * 0.24, c * 0.032, c * 0.026); ft.position.set(le(z) - c * 0.97, yw(z) - c * 0.03, s * z); ft.castShadow = true; G.add(ft);
    }));

    /* ---- engines ---- */
    const r = m.ed / 2 * 1.06, el = m.ed * 2.25;
    let low = -H;
    const engM = mat({ color: 0xF2F4F7, roughness: 0.28, metalness: 0.12 }), fanM = mat({ color: 0x2B2F36, roughness: 0.35, metalness: 0.8 }),
      spM = mat({ color: 0xC9CED6, roughness: 0.22, metalness: 0.9 }), coreM = mat({ color: 0x5C6472, roughness: 0.5, metalness: 0.6 }), pyM = mat({ color: 0xDCE0E6, roughness: 0.4, metalness: 0.2 });
    const fans = []; G.userData.fans = fans;
    const bladeM = mat({ color: 0x9AA1AC, roughness: 0.28, metalness: 0.85, side: T.DoubleSide });
    /* one blade: a thin plate from hub to tip, wider at the tip, twisted and swept back */
    const bladeG = (() => {
      const NS = 6, pos = [], idx = [];
      for (let i = 0; i <= NS; i++) {
        const u = i / NS, rr = r * (0.22 + 0.62 * u), c = r * (0.22 + 0.14 * u), tw = (58 - 38 * u) * Math.PI / 180, sw = u * u * r * 0.1;
        [-0.5, 0.5].forEach((e) => pos.push(-sw - e * c * Math.sin(tw), rr, e * c * Math.cos(tw)));
      }
      for (let i = 0; i < NS; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); keep.push(g); return g;
    })();
    const nacG = new T.LatheGeometry([[0.84, el - 0.22], [0.9, el - 0.04], [0.97, el], [1.02, el - 0.3], [1.04, el * 0.62], [0.98, el * 0.32], [0.84, el * 0.1], [0.74, 0]].map((p) => new T.Vector2(p[0] * r, p[1])), 40);
    nacG.rotateZ(-Math.PI / 2);
    /* the 737 sits too low for a round nacelle: its cowl is a shape of its own - domed on top, full cheeks, broad nearly flat
       underside with soft corners. Lofted from such sections; it only turns round inside at the fan and at the rear nozzle. */
    const EG = { '737c': { w: 1.1, b: 0.84, n: 2.65 }, '737n': { w: 1.06, b: 0.87, n: 2.6 }, '737m': { w: 1.03, b: 0.92, n: 2.35 } }[m.bo];
    if (EG) {
      const pr = [[0.85, el - 0.42, 0], [0.85, el - 0.32, 0.12], [0.86, el - 0.2, 0.5], [0.88, el - 0.09, 0.85], [0.91, el - 0.025, 1], [0.945, el, 1], [0.98, el - 0.03, 1], [1.01, el - 0.12, 1], [1.03, el - 0.32, 1], [1.045, el * 0.72, 1], [1.045, el * 0.56, 0.95], [1.02, el * 0.4, 0.8], [0.96, el * 0.26, 0.52], [0.87, el * 0.12, 0.2], [0.74, 0, 0]];
      const NS = 96, ring = pr.map(([q, x, k]) => { const o = []; for (let i = 0; i <= NS; i++) {
        const a = i / NS * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), e = c < 0 ? 2 / EG.n : 1;
        const y = c < 0 ? -EG.b * Math.pow(-c, e) : c, z = EG.w * Math.sign(sn) * Math.pow(Math.abs(sn), e);
        o.push([x, q * r * (c + (y - c) * k), q * r * (sn + (z - sn) * k)]); } return o; });
      nacG.copy(loft(ring, true)); const N = nacG.attributes.normal;
      ring.forEach((_, i) => { const a = i * (NS + 1), b = a + NS, v = [N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)], l = Math.hypot(...v) || 1; N.setXYZ(a, v[0] / l, v[1] / l, v[2] / l); N.setXYZ(b, v[0] / l, v[1] / l, v[2] / l); });
    }
    /* the back of the engine is not one sharp cone: behind the fan nozzle the core cowl narrows, ends at the
       core nozzle lip, and the exhaust plug sticks out of it. GTF / LEAP (A220, A320neo, A321neo): long tapered plug;
       Rolls-Royce Trent (A330neo, A350, A380): longer core cowl, short blunt plug. Profiles as (radius / r, x / el) backwards from the nacelle exit. */
    const trent = m.ed > 2.5;
    const AFT = trent ? { cc: 0.3, c1: 0.4, p0: 0.31, pl: 0.15, tip: 0.13 } : { cc: 0.22, c1: 0.42, p0: 0.33, pl: 0.27, tip: 0.06 };
    const lathe = (P) => { const g = new T.LatheGeometry(P.map((p) => new T.Vector2(p[0] * r, -p[1] * el)), 32); g.rotateZ(-Math.PI / 2); return g; };
    const cowlG = lathe([[0.001, -0.06], [0.6, -0.06], [0.6, 0], [0.56, AFT.cc * 0.35], [AFT.c1 + 0.02, AFT.cc * 0.85], [AFT.c1, AFT.cc], [AFT.p0 + 0.02, AFT.cc], [AFT.p0 + 0.02, AFT.cc - 0.03]]);
    const plugG = lathe([[AFT.p0, AFT.cc - 0.04], [AFT.p0, AFT.cc], [AFT.p0 * 0.82, AFT.cc + AFT.pl * 0.35], [AFT.tip + 0.04, AFT.cc + AFT.pl * 0.92], [AFT.tip, AFT.cc + AFT.pl], [0.001, AFT.cc + AFT.pl + 0.012]]);
    const cowlM = mat({ color: 0xB4BAC3, roughness: 0.32, metalness: 0.55, side: T.DoubleSide });
    (m.e === 4 ? [0.3, 0.62] : [0.33]).forEach((f) => [1, -1].forEach((s) => {
      const z = (z0 + (z1 - z0) * f) * s, za = Math.abs(z), front = le(za) + el * 0.5, cy = yw(za) - r * 1.08 - chord(za) * 0.05;
      const n = new T.Mesh(nacG, engM); n.material.side = T.DoubleSide; n.position.set(front - el, cy, z); n.castShadow = true; G.add(n);
      if (m.bo && (m.bo === '737m' || m.bo === '787' || m.id === 'b748')) {   // LEAP-1B / GEnx: saw-tooth chevrons round the back of the fan cowl
        const cp = [], NT = 18, rc0 = r * 0.745;
        for (let k = 0; k < NT; k++) [[k, 0, 1], [k + 1, 0, 1], [k + 0.5, -0.11 * el, 0.93]].forEach((q) => { const a = q[0] / NT * Math.PI * 2; cp.push(q[1] + 0.02, Math.cos(a) * rc0 * q[2], Math.sin(a) * rc0 * q[2]); });
        const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); cg.computeVertexNormals(); keep.push(cg);
        const ch = new T.Mesh(cg, mat({ color: 0xE4E8EE, roughness: 0.3, metalness: 0.3, side: T.DoubleSide })); ch.position.set(front - el, cy, z); G.add(ch);
      }
      /* fan: dark disc behind, then wide twisted titanium blades round the hub (22 on narrow bodies, 18 on big fans) */
      const fan = new T.Group(); fan.position.set(front - 0.34, cy, z); G.add(fan); fans.push(fan);
      const back = new T.Mesh(new T.CircleGeometry(r * 0.86, 36), fanM); back.rotation.y = Math.PI / 2; back.position.x = -0.16; fan.add(back);
      const nb = m.ed > 2.5 ? 18 : 22;
      for (let k = 0; k < nb; k++) { const bl = new T.Mesh(bladeG, bladeM); bl.rotation.x = k / nb * Math.PI * 2; fan.add(bl); }
      const spn = new T.Mesh(new T.ConeGeometry(r * 0.24, r * 0.55, 24), spM); spn.rotation.z = -Math.PI / 2; spn.position.set(front - 0.32 + r * 0.27, cy, z); G.add(spn);
      const aft = [new T.Mesh(cowlG, cowlM), new T.Mesh(plugG, coreM)];
      aft.forEach((a) => { a.position.set(front - el, cy, z); a.castShadow = true; G.add(a); });
      /* pylon: starts low on the cowl, climbs to the wing's leading edge and stays inside the wing behind it */
      const y0 = cy + r * 0.8, pg = new T.BoxGeometry(el * 0.8, 1, r * 0.24, 2, 1, 1), pp = pg.attributes.position; keep.push(pg);
      for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), up = pp.getY(i) > 0; pp.setY(i, !up ? y0 : x > 0.1 * el ? cy + r * 1.03 : yw(za) + (x < -0.1 * el ? 0 : 0.02)); if (x > 0.1 * el) pp.setZ(i, pp.getZ(i) * 0.45); }
      pg.computeVertexNormals(); const py = new T.Mesh(pg, pyM); py.position.set(front - el * 0.6, 0, z); py.castShadow = true; G.add(py);
      low = Math.min(low, cy - r * 1.045 * (EG ? EG.b : 1));
    }));

    /* ---- landing gear + a 1.75 m person for scale ---- */
    const g0 = Math.min(-H - (m.bo === '757' ? 2.05 : m.bo && m.d < 5 ? 1.05 : m.d > 5 ? 1.95 : 1.3), low - (m.bo && m.d < 5 ? 0.42 : 0.55)), rw = m.d > 5 ? 0.66 : 0.57;
    const tireM = mat({ color: 0x2A2C31, roughness: 0.88 }), legM = mat({ color: 0xAEB4BE, roughness: 0.3, metalness: 0.7 });
    /* wheel = lathe profiles turned round the axle: a tire with rounded shoulders and 4 circumferential tread grooves
       (the straight ribs real airliner tires have), plus a stepped metal hub (rim lip, recessed face, centre cap) */
    const TW = 0.42, hw = TW / 2, gv = [-0.13, -0.045, 0.045, 0.13], gd = rw * 0.07, gwid = 0.02;
    const tP = [[rw * 0.62, -hw], [rw * 0.8, -hw - 0.005], [rw * 0.93, -hw + 0.02], [rw * 0.985, -hw + 0.06]];
    gv.forEach((y) => { tP.push([rw, y - gwid * 1.6], [rw - gd, y - gwid], [rw - gd, y + gwid], [rw, y + gwid * 1.6]); });
    tP.push([rw * 0.985, hw - 0.06], [rw * 0.93, hw - 0.02], [rw * 0.8, hw + 0.005], [rw * 0.62, hw]);
    const tireG = new T.LatheGeometry(tP.map((p) => new T.Vector2(p[0], p[1])), 40); tireG.rotateX(Math.PI / 2); keep.push(tireG);
    const hP = [[0.001, hw - 0.02], [rw * 0.16, hw - 0.02], [rw * 0.2, hw - 0.05], [rw * 0.42, hw - 0.06], [rw * 0.47, hw - 0.03], [rw * 0.6, hw - 0.025], [rw * 0.63, hw]];
    const hubG = new T.LatheGeometry(hP.map((p) => new T.Vector2(p[0], p[1])), 32); hubG.rotateX(Math.PI / 2); keep.push(hubG);
    const hubM = mat({ color: 0xB9BFC8, roughness: 0.3, metalness: 0.75, side: T.DoubleSide });
    const wheel = (x, z) => {
      const y = g0 + rw, t = new T.Mesh(tireG, tireM); t.position.set(x, y, z); t.castShadow = true; G.add(t);
      [1, -1].forEach((s) => { const h = new T.Mesh(hubG, hubM); h.position.set(x, y, z); if (s < 0) h.rotation.y = Math.PI; G.add(h); });
    };
    const leg = (x, z, top) => { const l = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, top - (g0 + rw), 12), legM); l.position.set(x, (top + g0 + rw) / 2, z); l.castShadow = true; G.add(l); };
    const xn = L / 2 - m.d * 1.25; leg(xn, 0, -H * kAt(m.d * 1.25) * 0.8); wheel(xn, 0.32); wheel(xn, -0.32);
    const zm = R + 0.39 * m.d, xm = le(zm) - chord(zm) * 0.62, six = m.id === 'a35k' || m.six;
    [1, -1].forEach((s) => {
      leg(xm, s * zm, yw(zm));
      if (m.d > 5) (six ? [-1.45, 0, 1.45] : [-0.75, 0.75]).forEach((dx) => { wheel(xm + dx, s * (zm + 0.55)); wheel(xm + dx, s * (zm - 0.55)); });
      else { wheel(xm, s * (zm + 0.45)); wheel(xm, s * (zm - 0.45)); }
      if (m.deck) { const zb = R * 0.5, xb = xm - 2.2; leg(xb, s * zb, -H * 0.8); [-1.45, 0, 1.45].forEach((dx) => { wheel(xb + dx, s * (zb + 0.5)); wheel(xb + dx, s * (zb - 0.5)); }); }
    });
    /* the pilot: a flat illustration on a sprite that always faces the camera, 1.82 m tall incl. cap */
    const px = L / 2 - nose * 0.2, pz = R + 3, ph = 1.82;
    const ptex = new T.TextureLoader().load('img/pilot-figure.svg'); ptex.colorSpace = T.SRGBColorSpace; keep.push(ptex);
    const pmat = new T.SpriteMaterial({ map: ptex, transparent: true, alphaTest: 0.05 }); keep.push(pmat);
    const pilot = new T.Sprite(pmat); pilot.center.set(0.5, 0); pilot.scale.set(ph * 363 / 1046, ph, 1); pilot.position.set(px, g0, pz); G.add(pilot);
    const pshM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }); keep.push(pshM);
    const psh = new T.Mesh(new T.CircleGeometry(0.34, 24), pshM); psh.rotation.x = -Math.PI / 2; psh.scale.set(1, 0.55, 1); psh.position.set(px, g0 + 0.01, pz); G.add(psh);
    return { G, keep, ground: g0, top: H + fh, size: Math.max(m.b, m.L) };
  }

  /* fuselage paint: u = along the body (nose at 0), v = around (top at 0, right side 1/4, belly 1/2, left 3/4) */
  function livery(T, m, lv, L, R, H, nose, tail, prof) {
    const W = 4096, HH = 1024, c = document.createElement('canvas'); c.width = W; c.height = HH;
    const g = c.getContext('2d'), U = (s) => s / L * W, V = (a) => a / (2 * Math.PI) * HH, dA = (mm) => mm / H;
    g.fillStyle = '#F7F8FA'; g.fillRect(0, 0, W, HH);
    const b0 = V(1.85), b1 = V(2 * Math.PI - 1.85), bg = g.createLinearGradient(0, b0, 0, b1);
    bg.addColorStop(0, '#F7F8FA'); bg.addColorStop(0.12, '#D3D8DF'); bg.addColorStop(0.88, '#D3D8DF'); bg.addColorStop(1, '#F7F8FA');
    g.fillStyle = bg; g.fillRect(0, b0, W, b1 - b0);
    const nf = g.createLinearGradient(0, 0, U(nose * 0.95), 0); nf.addColorStop(0, '#F7F8FA'); nf.addColorStop(0.55, '#F7F8FA'); nf.addColorStop(1, 'rgba(247,248,250,0)');
    g.fillStyle = nf; g.fillRect(0, b0, U(nose * 0.95), b1 - b0);   // belly grey fades out before the radome (no dark point under the nose)
    const aw = Math.acos(0.2);
    /* angle that keeps the cabin line level where the body tapers or the 747 crown rises */
    const lev = (s, y) => { const p = prof(s); return Math.acos(Math.max(-1, Math.min(1, ((y || 0.2) * H - p[0]) / p[1]))); };
    const sides = [(a) => a, (a) => 2 * Math.PI - a];
    const box = (s0, s1, a0, a1, side) => { const y0 = V(side(a0)), y1 = V(side(a1)); return [U(s0), Math.min(y0, y1), U(s1) - U(s0), Math.abs(y1 - y0)]; };
    const rr = (x, y, w, h, r0) => { g.beginPath(); g.moveTo(x + r0, y); g.arcTo(x + w, y, x + w, y + h, r0); g.arcTo(x + w, y + h, x, y + h, r0); g.arcTo(x, y + h, x, y, r0); g.arcTo(x, y, x + w, y, r0); g.closePath(); };
    /* cheat lines */
    sides.forEach((sd) => {
      g.fillStyle = lv.s1; let b = box(nose * 0.9, L - tail * 0.35, aw + dA(0.42), aw + dA(0.56), sd); g.fillRect(b[0], b[1], b[2], b[3]);
      g.fillStyle = lv.s2; b = box(nose * 1.1, L - tail * 0.45, aw + dA(0.6), aw + dA(0.66), sd); g.fillRect(b[0], b[1], b[2], b[3]);
    });
    /* doors */
    const door1 = m.d * (m.hump ? 1.6 : m.id === 'a220' ? 1.45 : m.bo || m.d < 5 ? 1.23 : 1.12);
    const wide = m.d > 5, doors = wide ? [door1, L * 0.36, L * 0.6, L - tail - 0.2] : [door1, L - tail - 0.2];
    const exits = wide ? [] : (m.L > 42 ? [L * 0.31, L * 0.44, L * 0.47, L * 0.66] : [L * 0.45, L * 0.48]);
    g.strokeStyle = '#98A1AE'; g.lineWidth = 4;
    sides.forEach((sd) => {
      doors.forEach((s) => { const b = box(s, s + 1.0, lev(s) - dA(0.45), lev(s) + dA(1.45), sd); rr(b[0], b[1], b[2], b[3], 4); g.stroke(); });
      exits.forEach((s) => { const b = box(s, s + 0.55, aw - dA(0.3), aw + dA(0.75), sd); rr(b[0], b[1], b[2], b[3], 3); g.stroke(); });
      if (m.deck) [nose + 1.6, L * 0.5, L - tail - 1.2].forEach((s) => { const b = box(s, s + 1.0, 0.62 - dA(0.4), 0.62 + dA(1.2), sd); rr(b[0], b[1], b[2], b[3], 4); g.stroke(); });
    });
    /* cabin windows (skip where a door is) */
    const busy = doors.concat(exits).map((s) => [s - 0.35, s + 1.15]);
    /* real window size and pitch per type (m): the A220 and A350 have notably big windows, the A350 also a wider pitch.
       Each window = light grey rubber seal, then glass that reflects the sky (lighter at the top, dark lower down) and a soft highlight. */
    const WIN = { a220: [0.27, 0.4, 0.56], a350: [0.28, 0.44, 0.64], a35k: [0.28, 0.44, 0.64], a380: [0.25, 0.37, 0.53], a330: [0.24, 0.35, 0.53], b788: [0.27, 0.46, 0.6], b789: [0.27, 0.46, 0.6], b78x: [0.27, 0.46, 0.6], b772: [0.25, 0.38, 0.53], b773: [0.25, 0.38, 0.53], b77l: [0.25, 0.38, 0.53], b77w: [0.25, 0.38, 0.53] }[m.id] || [0.23, 0.33, 0.53];
    const row = (y, from, to) => sides.forEach((sd) => {
      const ww = WIN[0], wh = WIN[1];
      for (let s = from; s < to; s += WIN[2]) {
        if (busy.some((q) => s > q[0] && s < q[1])) continue;
        const a = lev(s, y);
        let b = box(s - 0.035, s + ww + 0.035, a - dA(wh / 2 + 0.035), a + dA(wh / 2 + 0.035), sd);
        g.fillStyle = '#C3C9D1'; rr(b[0], b[1], b[2], b[3], Math.min(b[2], b[3]) * 0.42); g.fill();
        b = box(s, s + ww, a - dA(wh / 2), a + dA(wh / 2), sd);
        const yT = V(sd(a - dA(wh / 2))), yB = V(sd(a + dA(wh / 2))), gl = g.createLinearGradient(0, yT, 0, yB);
        gl.addColorStop(0, '#6F8299'); gl.addColorStop(0.35, '#2C3A4D'); gl.addColorStop(1, '#141B25');
        g.fillStyle = gl; rr(b[0], b[1], b[2], b[3], Math.min(b[2], b[3]) * 0.42); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.22)'; const hb = box(s + ww * 0.18, s + ww * 0.42, a - dA(wh * 0.36), a - dA(wh * 0.12), sd); rr(hb[0], hb[1], hb[2], hb[3], Math.min(hb[2], hb[3]) * 0.5); g.fill();
      }
    });
    row(0.2, m.hump ? m.d * 0.3 : door1 + 1.7, L - tail * 0.55);
    if (m.deck) row(0.81, nose + 2.4, L - tail * 0.75);
    if (m.hump) row(1.03, nose * 0.8, L * 0.34);   // upper-deck windows
    /* name on the body: drawn in metres, flipped so it reads correctly on both sides */
    if (lv.word) sides.forEach((sd, i) => {
      g.save(); const s = L * 0.36, a = aw - dA(0.95);
      g.translate(U(s), V(sd(a))); g.scale((W / L) * (i ? 1 : -1) / 100, (HH / (2 * Math.PI * H)) * (i ? -1 : 1) / 100);
      g.font = '700 110px "Plus Jakarta Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = lv.wc;
      g.fillText(lv.word, 0, 0); g.restore();
    });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  /* Flight-deck windows. Side panes are polygons in side view (x = distance from the nose, y = height; both as in NOSE);
     the windscreen is a polygon seen from the front: z = [half width at the sill in metres, top width as a share of it].
     A 0 in window 2 = its front edge, which follows the windscreen edge so the post between them has one width.
     Both halves come from the same points, mirrored, so left and right are identical. Shapes traced from photos of the real aircraft:
     737 / 757 / 767 / 777: level roof line, sill dips to the post between windows 2 and 3; 787: one big side pane with a pointed aft edge. */
  const CAB = {
    b737: { y: [0.19, 0.36], z: [1.1, 0.84], seam: 0.32, p: [[0, [0.652, 0.138], [0.693, 0.362], 0], [[0.679, 0.138], [0.832, 0.222], [0.838, 0.315], [0.822, 0.362], [0.72, 0.362]]] },
    b757: { y: [0.05, 0.31], z: [1.3, 0.77], seam: 0.26, p: [[0, [0.728, -0.01], [0.722, 0.315], 0], [[0.755, -0.01], [0.905, 0.045], [0.872, 0.285], [0.749, 0.315]]] },
    b767: { y: [0.275, 0.485], z: [1.35, 0.67], seam: 0.26, p: [[0, [0.606, 0.215], [0.6, 0.488], 0], [[0.627, 0.215], [0.752, 0.27], [0.724, 0.462], [0.621, 0.488]]] },
    b777: { y: [0.228, 0.425], z: [1.4, 0.69], seam: 0.26, p: [[0, [0.541, 0.178], [0.536, 0.43], 0], [[0.559, 0.178], [0.672, 0.225], [0.65, 0.405], [0.554, 0.43]]] },
    b747: { y: [1.075, 1.215], z: [1.4, 0.68], seam: 0.24, p: [[0, [1.02, 1.058], [1.03, 1.222], 0], [[1.036, 1.058], [1.122, 1.07], [1.1, 1.212], [1.046, 1.222]]] },
    b787: { y: [0.21, 0.455], z: [1.5, 0.82], seam: 0.3, light: 1, up: 1, gap: 0.2, p: [[0, [0.77, 0.185], [0.865, 0.275], [0.815, 0.44], 0]] },
    /* Airbus: the rear window has its upper aft corner cut off; A350: black mask, rounded rear window; A380: side windows lean back */
    narrow: { y: [0.335, 0.578], z: [1.2, 0.65], seam: 0.27, light: 1, p: [[0, [0.61, 0.317], [0.703, 0.31], [0.716, 0.585], 0], [[0.736, 0.31], [0.885, 0.305], [0.888, 0.48], [0.845, 0.585], [0.746, 0.585]]] },
    a330: { y: [0.235, 0.405], z: [1.3, 0.82], seam: 0.2, light: 1, p: [[0, [0.42, 0.218], [0.489, 0.212], [0.498, 0.411], 0], [[0.512, 0.212], [0.62, 0.208], [0.622, 0.335], [0.592, 0.411], [0.521, 0.411]]] },
    a350: { y: [0.285, 0.49], z: [1.4, 0.68], seam: 0.3, gap: 0.13, p: [[0, [0.602, 0.255], [0.625, 0.503], 0], [[0.622, 0.252], [0.72, 0.255], [0.79, 0.33], [0.778, 0.415], [0.718, 0.482], [0.645, 0.503]]],
      mask: { y: [0.222, 0.553], p: [[0.42, 0.222], [0.66, 0.222], [0.74, 0.224], [0.8, 0.238], [0.858, 0.32], [0.842, 0.43], [0.775, 0.522], [0.7, 0.553], [0.595, 0.553]] } },
    a220: { y: [0.245, 0.51], z: [1.15, 0.8], seam: 0.3, light: 1, gap: 0.15, p: [[0, [0.83, 0.225], [0.94, 0.33], [0.9, 0.47], 0]] },
    deck: { y: [0.17, 0.3], z: [1.45, 0.93], seam: 0.22, light: 1, p: [[[0.395, 0.125], [0.45, 0.105], [0.42, 0.285], [0.374, 0.296]], [[0.485, 0.1], [0.55, 0.092], [0.512, 0.262], [0.452, 0.28]]] }
  };
  const EYEBROW = [[[0.59, 0.437], [0.627, 0.437], [0.655, 0.49], [0.622, 0.49]], [[0.653, 0.437], [0.718, 0.437], [0.73, 0.49], [0.688, 0.49]]];   // 737 Classic
  function noseTex(T, m, NK, base, L, H, prof, s1) {
    const S = 2048, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'), d = m.d, C = CAB[NK];
    const c2 = document.createElement('canvas'); c2.width = c2.height = S / 2; const g2 = c2.getContext('2d'); g2.fillStyle = 'rgb(77,77,77)'; g2.fillRect(0, 0, S, S); g2.scale(0.5, 0.5);   // roughness: satin paint, polished glass
    g.imageSmoothingQuality = 'high'; g.drawImage(base, 0, 0, base.width * s1 / L, base.height, 0, 0, S, S);
    const cl = (v) => Math.max(-1, Math.min(1, v));
    /* plane point -> [distance from the nose, angle from the top]; y in fuselage widths */
    const side = (q) => { const p = prof(q[0] * d); return [q[0] * d, Math.acos(cl((q[1] * d - p[0]) / p[1]))]; };
    const front = (q) => {
      const y = q[1] * d, z = q[0] * d; let lo = 0.01, hi = s1;
      for (let i = 0; i < 26; i++) { const x = (lo + hi) / 2, p = prof(x); if (y > p[0] + p[1] || Math.pow((y - p[0]) / p[1], 2) + Math.pow(z / p[2], 2) > 1) lo = x; else hi = x; }
      const p = prof(hi); return [hi, Math.atan2(z / p[2], (y - p[0]) / p[1])];
    };
    /* grow a convex polygon by o and round its corners with radius r; ky = how much the plane squeezes heights */
    const shape = (P0, o, r, ky) => {
      let P = P0.map((q) => [q[0], q[1] * ky]); const n = P.length;
      const ar = P.reduce((a, q, i) => { const w = P[(i + 1) % n]; return a + q[0] * w[1] - w[0] * q[1]; }, 0); if (ar < 0) P.reverse();
      const ln = P.map((q, i) => { const w = P[(i + 1) % n], ex = w[0] - q[0], ey = w[1] - q[1], l = Math.hypot(ex, ey), nx = ey / l, ny = -ex / l; return [nx, ny, nx * q[0] + ny * q[1] + o]; });
      P = ln.map((b, i) => { const a = ln[(i + n - 1) % n], D = a[0] * b[1] - a[1] * b[0]; return [(a[2] * b[1] - a[1] * b[2]) / D, (a[0] * b[2] - a[2] * b[0]) / D]; });
      const out = [], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const cut = P.map((q, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], la = len(a, q), lb = len(b, q), t = Math.min(r, la * 0.42, lb * 0.42); return [mix(q, a, t / la), q, mix(q, b, t / lb)]; });
      cut.forEach((k, i) => {
        for (let j = 0; j <= 8; j++) { const t = j / 8; out.push(mix(mix(k[0], k[1], t), mix(k[1], k[2], t), t)); }
        const e = cut[(i + 1) % n][0]; for (let j = 1; j < 40; j++) out.push(mix(k[2], e, j / 40));
      });
      return out.map((q) => [q[0], q[1] / ky]);
    };
    /* part of a convex polygon above height y; the cut edge gets as many points as the others (a straight line is curved on the paint) */
    const above = (P0, y) => {
      const k = P0.reduce((m, q, i) => (q[1] > P0[m][1] ? i : m), 0), P = P0.slice(k).concat(P0.slice(0, k)), o = []; let x0 = 0;   // start at the top, so the walk leaves first, then comes back
      P.forEach((a, i) => { const b = P[(i + 1) % P.length], ia = a[1] >= y, ib = b[1] >= y; if (ia) o.push(a); if (ia === ib) return;
        const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (ia) x0 = x; else for (let j = 1; j < 40; j++) o.push([x0 + (x - x0) * j / 40, y]);
        o.push([x, y]); });
      return o;
    };
    const path = (P, map, sgn, g) => { g.beginPath(); P.forEach((q, i) => { const r = map(q), x = r[0] / s1 * S, a = r[1] / (2 * Math.PI) * S, y = sgn > 0 ? a : S - a; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    const both = (P, map, col, cx) => { const G = cx || g; G.fillStyle = col; [1, -1].forEach((k) => { path(P, map, k, G); G.fill(); }); };
    const hf = (q) => [q[0], q[1] * H / d];   // heights: fraction of the half height -> fuselage widths
    const zl = (yn) => C.z[0] / d * (1 - (1 - C.z[1]) * (yn - C.y[0]) / (C.y[1] - C.y[0]));   // outer edge of the windscreen, seen from the front
    const gp = (C.gap || 0.075) / d, xl = (yn) => front([zl(yn), yn * H / d])[0] / d + gp;          // the same edge seen from the side, plus the post
    const side2 = (P) => {   // window 2 as a polygon with a straight front edge; the map bends that edge onto xl()
      const n = P.length, a = P[1], b = P[n - 2], y0 = Math.max(C.y[0], a[1]) + (n > 4 && !C.gap ? 0.008 : 0), y1 = b[1], x0 = xl(y0), x1 = xl(y1);
      return { P: [[x0, y0]].concat(P.slice(1, n - 1), [[x1, y1]]).map(hf), ky: 1, map: (q) => {
        const yn = q[1] * d / H, st = x0 + (x1 - x0) * (yn - y0) / (y1 - y0), f = Math.max(0, 1 - Math.max(0, q[0] - st) / 0.14);
        return side([q[0] + (xl(Math.max(y0, Math.min(y1, yn))) - st) * f * f, q[1]]);
      } };
    };
    const wsc = (y, in0, out) => ({ P: [[in0, y[0]], [zl(y[0]) + out, y[0]], [zl(y[1]) + out, y[1]], [in0, y[1]]].map(hf), map: front, ky: 1.4 });
    const panes = [wsc(C.y, 0.036 / d, 0)].concat(C.p.concat(m.bo === '737c' ? EYEBROW : []).map((P) => (P[0] ? { P: P.map(hf), map: side, ky: 1 } : side2(P))));
    g.strokeStyle = '#D0D5DC'; g.lineWidth = 0.014 * S / s1; g.beginPath(); g.moveTo(C.seam * d / s1 * S, 0); g.lineTo(C.seam * d / s1 * S, S); g.stroke();   // radome seam
    const u = 1 / d, layer = (o, r, col) => panes.forEach((q) => both(shape(q.P, o * u, (r + o) * u, q.ky), q.map, col));   // o, r in metres
    if (C.mask) {
      const k = wsc(C.mask.y, 0, 0.3 / d); both(shape(k.P, 0, 0.001, 1), k.map, '#15171C'); both(shape(C.mask.p.map(hf), 0, 0.25 * u, 1), side, '#15171C');
      layer(0.02, 0.012, '#8E959E'); layer(0.012, 0.012, '#15171C'); }   // A350: one black mask, a fine metal line round each pane
    else {
      layer(0.036, 0.012, C.light ? '#B4BBC4' : '#858C96');   // edge of the metal surround
      layer(0.029, 0.012, C.light ? '#E9ECEF' : '#B4BAC2');   // surround
      layer(0.011, 0.012, '#15181D');                         // black seal: thin, sharp corners
    }
    panes.forEach((q) => {   // glass: dark cabin low down, sky reflected towards the top
      const P = shape(q.P, 0, 0.02 * u, q.ky), ys = P.map((v) => v[1]), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), N = 40;
      both(P, q.map, 'rgb(20,20,20)', g2);
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), k = t * t * (3 - 2 * t), Q = i ? above(P, y0 + (y1 - y0) * i / N) : P;
        if (Q.length > 2) both(Q, q.map, 'rgb(' + [34 + 62 * k, 44 + 72 * k, 55 + 82 * k].map(Math.round).join(',') + ')');
      }
    });
    /* parked wipers: along the sill, on the 787 upright beside the centre post */
    const W0 = panes[0].P, sill = W0[0][1], wz = W0[1][0], wh = W0[2][1] - sill;
    g.strokeStyle = '#0D0F12'; g.lineWidth = 0.022 * S / s1; g.lineCap = 'round';
    [1, -1].forEach((k) => { g.beginPath(); for (let i = 0; i <= 16; i++) { const t = i / 16, r = front(C.up ? [0.026, sill + wh * (0.02 + 0.8 * t)] : [0.03 + (wz * 0.72 - 0.03) * t, sill + wh * 0.05]), x = r[0] / s1 * S, a = r[1] / (2 * Math.PI) * S; if (i) g.lineTo(x, k > 0 ? a : S - a); else g.moveTo(x, k > 0 ? a : S - a); } g.stroke(); });
    /* left side = exact mirror image of the right side */
    [[g, c, S], [g2, c2, S / 2]].forEach(([x, k, n]) => { x.setTransform(1, 0, 0, -1, 0, n); x.drawImage(k, 0, 0, n, n / 2, 0, 0, n, n / 2); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(L / s1, 1);
    const r = new T.CanvasTexture(c2); r.anisotropy = 8; r.repeat.set(L / s1, 1); return { map: t, rough: r };
  }
  function tailTex(T, lv) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, lv.tail[1]); gr.addColorStop(1, lv.tail[0]);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = lv.band; g.lineWidth = 14; g.globalAlpha = 0.85;
    [0.25, 0.75].forEach((u) => { g.beginPath(); g.moveTo(u * 256 - 60, 256); g.quadraticCurveTo(u * 256, 150, u * 256 + 40, 0); g.stroke(); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  function mountGL(host, T) {
    const list = SETS[(host.dataset.set || 'airbus').trim()] || SETS.airbus;
    host.innerHTML = '<div class="p3-chips">' + list.map((m, i) => '<button type="button" class="gb-chip' + (i ? '' : ' on') + '" data-i="' + i + '">' + esc(m.n) + '</button>').join('') + '</div>' +
      '<div class="p3-stage"><div class="p3-gl"></div>' +
      '<div class="p3-lab" hidden><svg></svg></div><div class="p3-tools"><button type="button" class="gb-b" data-act="parts">ส่วนประกอบ</button><button type="button" class="gb-b on" data-act="real">ขนาดเทียบกันจริง</button><button type="button" class="gb-b on" data-act="spin">หมุนเอง</button><button type="button" class="gb-b" data-act="in" aria-label="ซูมเข้า">+</button><button type="button" class="gb-b" data-act="out" aria-label="ซูมออก">−</button></div></div>' +
      '<div class="p3-info" aria-live="polite"></div>' +
      '<small class="p3-src">ลากเพื่อหมุน · ลูกกลิ้งเมาส์ / ถ่างนิ้ว / ปุ่ม + − เพื่อซูม · สร้างจากขนาดจริงของแต่ละรุ่น (ความยาว ปีก ลำตัว เครื่องยนต์) ลายสีเป็นแบบจำลอง · กด “ส่วนประกอบ” ดูชื่อพื้นผิวควบคุม · นักบินสูงราว 1.8 m ไว้เทียบขนาด</small>';
    const box = host.querySelector('.p3-gl'), info = host.querySelector('.p3-info'), stage = host.querySelector('.p3-stage');
    const rd = new T.WebGLRenderer({ antialias: true, alpha: true });
    rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); rd.outputColorSpace = T.SRGBColorSpace;
    rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05; rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
    box.appendChild(rd.domElement); rd.domElement.className = 'p3-cv'; rd.domElement.setAttribute('aria-label', 'โมเดล 3 มิติ ลากเพื่อหมุน');
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1.6, 0.5, 2000);
    /* soft sky-to-ground environment for reflections */
    const env = new T.Scene(), sg = new T.SphereGeometry(50, 32, 16), col = [], cA = new T.Color('#9EC4EC'), cH = new T.Color('#F2F5F9'), cG = new T.Color('#5F6670');
    for (let i = 0; i < sg.attributes.position.count; i++) { const y = sg.attributes.position.getY(i) / 50, cc = y > 0 ? cH.clone().lerp(cA, y) : cH.clone().lerp(cG, Math.min(1, -y * 2)); col.push(cc.r, cc.g, cc.b); }
    sg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    env.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const pm = new T.PMREMGenerator(rd); sc.environment = pm.fromScene(env, 0.03).texture; pm.dispose();
    sc.add(new T.HemisphereLight(0xEAF2FF, 0x59606B, 0.7));
    const sun = new T.DirectionalLight(0xFFFFFF, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sc.add(sun); sc.add(sun.target);
    const fill = new T.DirectionalLight(0xBFD6FF, 0.5); fill.position.set(-40, 20, -50); sc.add(fill);
    const gnd = new T.Mesh(new T.PlaneGeometry(600, 600), new T.ShadowMaterial({ opacity: 0.22 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; sc.add(gnd);
    const maxSize = Math.max.apply(null, list.map((m) => Math.max(m.b, m.L)));
    const st = { i: 0, yaw: 0.75, pitch: 0.3, zoom: 1, spin: true, real: true, parts: false, cur: null, dirty: true, seen: true, w: 0, h: 0 };
    function load(i) {
      if (st.cur) { sc.remove(st.cur.G); st.cur.G.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); st.cur.keep.forEach((x) => x.dispose()); }
      const m = list[i]; st.cur = buildGL(T, m, LIV[m.liv] || LIV.house); sc.add(st.cur.G); st.cur.G.userData.ovl.visible = st.parts;
      gnd.position.y = st.cur.ground;
      const s = st.cur.size * 0.75; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 400 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
      sun.position.set(40, 90, 30); sun.target.position.set(0, st.cur.ground, 0);
      show(); st.dirty = true;
    }
    function show() {
      const m = list[st.i];
      info.innerHTML = '<div class="gb-card"><div class="gb-head"><b>' + esc(m.n) + '</b><small>ยาว ' + m.L + ' m · ปีกกว้าง ' + m.b + ' m · ' + (m.e === 4 ? '4' : '2') + ' เครื่องยนต์</small></div><p>' + esc(m.spec) + '</p>' +
        '<p class="p3-trick"><b>ทริคจำ</b></p><ul>' + m.t.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
        (m.ph ? '<figure class="nt-photo p3-photo" data-file="' + esc(m.ph) + '"><div class="pimg"></div><figcaption>ภาพเครื่องจริง: ' + esc(m.n) + (/HS-T|^File:Thai/.test(m.ph) ? ' ของการบินไทย' : '') + '</figcaption></figure>' : '') + '</div>';
      if (st.parts) info.insertAdjacentHTML('afterbegin', '<div class="gb-card p3-parts"><div class="gb-head"><b>ส่วนประกอบและพื้นผิวควบคุม</b><small>สีบนโมเดลตรงกับสีในรายการ</small></div><ul>' +
        Object.keys(PART).map((k) => '<li><i style="' + grad(PART[k].c) + '"></i><b>' + esc(PART[k].en) + '</b> <span>' + esc(PART[k].th) + '</span> · ' + esc(PART[k].d) + '</li>').join('') +
        '</ul><p class="p3-trick">' + esc(PART_TIP) + '</p></div>');
      const f = info.querySelector('.p3-photo'); if (f && window.MSCommons) window.MSCommons.fill(f);
    }
    /* part labels: an HTML tag per part, pushed outward from the model centre, with a leader line to the part on the near side */
    const lab = host.querySelector('.p3-lab'), svg = lab.querySelector('svg'), v3 = new T.Vector3();
    const tags = Object.keys(PART).map((k) => {
      const el = document.createElement('div'); el.className = 'p3-tag';
      el.innerHTML = '<i style="' + grad(PART[k].c) + '"></i><span><b>' + esc(PART[k].en) + '</b> <small>' + esc(PART[k].th) + '</small><em>' + esc(PART[k].s) + '</em></span>';
      lab.appendChild(el); return { k, el };
    });
    const scr = (p) => { v3.set(p[0], p[1], p[2]).project(cam); return [(v3.x + 1) / 2 * st.w, (1 - v3.y) / 2 * st.h]; };
    function labels() {
      lab.hidden = !st.parts; if (!st.parts || !st.cur) return;
      const cv0 = rd.domElement; lab.style.left = cv0.offsetLeft + 'px'; lab.style.top = cv0.offsetTop + 'px'; lab.style.width = st.w + 'px'; lab.style.height = st.h + 'px';
      const near = cam.position.z >= 0, c0 = scr([0, st.cur.ground * 0.2, 0]), P = st.cur.G.userData.parts;
      const L2 = tags.map((t) => {
        const q = P.find((x) => x.k === t.k), a = scr(near ? q.a : q.b);
        let dx = a[0] - c0[0], dy = a[1] - c0[1]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
        const w = t.el.offsetWidth, h = t.el.offsetHeight, gx = a[0] + dx * 84, gy = a[1] + dy * 60;
        return { t, a, w, h, x: dx >= 0 ? gx : gx - w, y: gy - h / 2 };
      });
      for (let it = 0; it < 40; it++) {   // push overlapping tags apart vertically, keep them inside the view
        let moved = false;
        for (let i = 0; i < L2.length; i++) for (let j = i + 1; j < L2.length; j++) {
          const A = L2[i], B = L2[j], ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
          if (ox > -4 && oy > -3) { const s = (oy + 4) / 2, up = A.y + A.h / 2 <= B.y + B.h / 2; A.y += up ? -s : s; B.y += up ? s : -s; moved = true; }
        }
        L2.forEach((o) => { o.x = Math.max(4, Math.min(st.w - o.w - 4, o.x)); o.y = Math.max(4, Math.min(st.h - o.h - 4, o.y)); });
        if (!moved) break;
      }
      svg.innerHTML = L2.map((o) => {
        const ex = Math.max(o.x, Math.min(o.x + o.w, o.a[0])), ey = Math.max(o.y, Math.min(o.y + o.h, o.a[1])), c = PART[o.t.k].c;
        o.t.el.style.left = o.x + 'px'; o.t.el.style.top = o.y + 'px';
        return '<line x1="' + o.a[0].toFixed(1) + '" y1="' + o.a[1].toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="' + c + '" stroke-width="1.6"/>' +
          '<circle cx="' + o.a[0].toFixed(1) + '" cy="' + o.a[1].toFixed(1) + '" r="3.6" fill="' + c + '" stroke="#fff" stroke-width="1.5"/>';
      }).join('');
    }
    function size() {
      const w = Math.min(stage.clientWidth || 360, 900), h = Math.round(w * 0.6);
      const cz = rd.domElement.clientWidth ? rd.domElement.getBoundingClientRect().width / rd.domElement.clientWidth : 1;   // the lesson's own zoom
      const pr = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * (cz || 1) * 1.25));   // supersampled a little so edges and lettering stay crisp
      rd.setPixelRatio(pr); rd.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); st.w = w; st.h = h; st.dirty = true;
    }
    function draw() {
      const fit = (st.real && !st.parts ? maxSize : st.cur.size) * (st.parts ? 1.42 : 1.36), a = Math.min(cam.aspect, 1.7);   // parts mode: fill the frame so the labels have room
      const d = fit / (2 * Math.tan(cam.fov * Math.PI / 360) * a) / st.zoom, ty = st.cur.ground * 0.35;
      const o = st.look || [0, ty, 0];   // st.look = point to orbit (tests: nose close-up)
      cam.position.set(o[0] + d * Math.cos(st.pitch) * Math.cos(st.yaw), o[1] + d * Math.sin(st.pitch), o[2] + d * Math.cos(st.pitch) * Math.sin(st.yaw));
      cam.lookAt(o[0], o[1], o[2]); rd.render(sc, cam); labels();
    }
    let last = 0, drag = null, raf = 0;
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (!host.isConnected) { cancelAnimationFrame(raf); rd.dispose(); return; }
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (st.spin && !drag && st.seen) { st.yaw += dt * 0.00022; st.dirty = true; if (st.cur) st.cur.G.userData.fans.forEach((f) => { f.rotation.x += dt * 0.004; }); }
      if (st.dirty && st.seen && st.w) { st.dirty = false; draw(); }
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i != null) { st.i = +b.dataset.i; host.querySelectorAll('.p3-chips .gb-chip').forEach((x) => x.classList.toggle('on', x === b)); load(st.i); }
      const act = b.dataset.act;
      if (act === 'real') { st.real = !st.real; b.classList.toggle('on', st.real); st.dirty = true; }
      if (act === 'spin') { st.spin = !st.spin; b.classList.toggle('on', st.spin); }
      if (act === 'parts') {
        st.parts = !st.parts; b.classList.toggle('on', st.parts); if (st.cur) st.cur.G.userData.ovl.visible = st.parts;
        if (st.parts) st.pitch = Math.max(st.pitch, 0.5);
        if (st.parts && st.spin) { st.spin = false; const sb = host.querySelector('[data-act="spin"]'); if (sb) sb.classList.remove('on'); }   // hold still so the labels can be read
        show(); st.dirty = true;
      }
      if (act === 'in' || act === 'out') { st.zoom = Math.max(0.6, Math.min(5, st.zoom * (act === 'in' ? 1.25 : 0.8))); st.dirty = true; }
    });
    const cv = rd.domElement;
    /* drag = rotate · two fingers = pinch zoom */
    const pts = new Map(); let pinch = null;
    const gap = () => { const v = [...pts.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
    cv.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId);
      if (pts.size === 2) { drag = null; pinch = { d: gap(), z: st.zoom }; } else drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch };
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { st.zoom = Math.max(0.6, Math.min(5, pinch.z * gap() / (pinch.d || 1))); st.dirty = true; return; }
      if (!drag) return; st.yaw = drag.yaw + (e.clientX - drag.x) * 0.008; st.pitch = Math.max(-0.05, Math.min(1.35, drag.pitch + (e.clientY - drag.y) * 0.008)); st.dirty = true;
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); st.zoom = Math.max(0.6, Math.min(5, st.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); st.dirty = true; }, { passive: false });   // mouse wheel = zoom, like the globe
    if (window.IntersectionObserver) new IntersectionObserver((es) => { st.seen = es[0].isIntersecting; if (st.seen) st.dirty = true; }).observe(stage);
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    host._p3 = st;   // camera state (handy for tests)
    size(); load(0); raf = requestAnimationFrame(tick);
  }

  function mount(host) {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    host.innerHTML = '<div class="p3-load">กำลังโหลดโมเดล 3 มิติ…</div>';
    const lite = () => { host.innerHTML = ''; delete host.dataset.ready; mountLite(host); };
    loadThree().then((T) => { try { host.innerHTML = ''; mountGL(host, T); } catch (e) { lite(); } }).catch(lite);
  }
  window.MSPlane3D = { mount: (root) => (root || document).querySelectorAll('.nt-plane3d').forEach(mount) };
})();
