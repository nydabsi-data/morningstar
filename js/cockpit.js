/* MORNING STAR - glass cockpit trainer (line 'cockpit: a320' in a lesson body).
   An original, simplified flight deck in the style of a single-aisle fly-by-wire airliner, built here from rounded extruded shapes and
   canvas textures (three.js 0.160 from a CDN, no add-ons): clickable overhead / pedestal / FCU controls, six live
   display units, a step-by-step flow from cold & dark to take-off and a numbered "read the ND" explainer.
   Teaching model only: times are shortened (IR align, APU, engine start, take-off roll) and every number is rounded.
   Waypoint names and frequencies are made up. */
(function () {
  'use strict';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  let threeP = null;
  const loadThree = () => threeP || (threeP = import(THREE_URL).catch((e) => { threeP = null; throw e; }));
  const D2R = Math.PI / 180;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = { w: '#F2F5F8', g: '#3BE37F', b: '#3FC1FF', a: '#FFB21F', r: '#FF4A3D', y: '#FFE14A', d: '#5D6774', o: '#FF9B2F' };
  const ALIGN_T = 12, VR = 145;

  /* ---------- controls: p = panel, k = kind (pb push button · tg toggle · kn rotary · lv lever · fk FCU knob),
     x, y = place on the panel (m), pos = position names, v = start value, leg = push-button legend style ---------- */
  const CTL = [
    { id: 'ir1', p: 'ovh', k: 'kn', x: -0.44, y: 0.24, n: 'ADIRS IR 1', pos: ['OFF', 'NAV'], ang: [0.7, 0] },
    { id: 'ir2', p: 'ovh', k: 'kn', x: -0.36, y: 0.24, n: 'ADIRS IR 2', pos: ['OFF', 'NAV'], ang: [0.7, 0] },
    { id: 'ir3', p: 'ovh', k: 'kn', x: -0.28, y: 0.24, n: 'ADIRS IR 3', pos: ['OFF', 'NAV'], ang: [0.7, 0] },
    { id: 'pack1', p: 'ovh', k: 'pb', x: -0.09, y: 0.24, n: 'PACK 1', pos: ['OFF', 'ON'], v: 1, leg: 'off' },
    { id: 'apuB', p: 'ovh', k: 'pb', x: 0, y: 0.24, n: 'APU BLEED', pos: ['OFF', 'ON'], leg: 'on' },
    { id: 'pack2', p: 'ovh', k: 'pb', x: 0.09, y: 0.24, n: 'PACK 2', pos: ['OFF', 'ON'], v: 1, leg: 'off' },
    { id: 'apuM', p: 'ovh', k: 'pb', x: 0.3, y: 0.24, n: 'APU MASTER SW', pos: ['OFF', 'ON'], leg: 'on' },
    { id: 'apuS', p: 'ovh', k: 'pb', x: 0.42, y: 0.24, n: 'APU START', pos: ['–', 'ON'], leg: 'start' },
    { id: 'bat1', p: 'ovh', k: 'pb', x: -0.45, y: 0.0, n: 'BAT 1', pos: ['OFF', 'ON'], leg: 'off' },
    { id: 'bat2', p: 'ovh', k: 'pb', x: -0.37, y: 0.0, n: 'BAT 2', pos: ['OFF', 'ON'], leg: 'off' },
    { id: 'apuG', p: 'ovh', k: 'pb', x: -0.27, y: 0.0, n: 'APU GEN', pos: ['OFF', 'ON'], v: 1, leg: 'off' },
    { id: 'pL1', p: 'ovh', k: 'pb', x: -0.125, y: 0.0, n: 'L TK PUMP 1', lab: '1', pos: ['OFF', 'ON'], leg: 'off' },
    { id: 'pL2', p: 'ovh', k: 'pb', x: -0.075, y: 0.0, n: 'L TK PUMP 2', lab: '2', pos: ['OFF', 'ON'], leg: 'off' },
    { id: 'pC1', p: 'ovh', k: 'pb', x: -0.025, y: 0.0, n: 'CTR TK PUMP 1', lab: '1', pos: ['OFF', 'ON'], v: 1, leg: 'off' },
    { id: 'pC2', p: 'ovh', k: 'pb', x: 0.025, y: 0.0, n: 'CTR TK PUMP 2', lab: '2', pos: ['OFF', 'ON'], v: 1, leg: 'off' },
    { id: 'pR1', p: 'ovh', k: 'pb', x: 0.075, y: 0.0, n: 'R TK PUMP 1', lab: '1', pos: ['OFF', 'ON'], leg: 'off' },
    { id: 'pR2', p: 'ovh', k: 'pb', x: 0.125, y: 0.0, n: 'R TK PUMP 2', lab: '2', pos: ['OFF', 'ON'], leg: 'off' },
    { id: 'seat', p: 'ovh', k: 'tg', x: 0.3, y: 0.0, n: 'SEAT BELTS', pos: ['OFF', 'ON'] },
    { id: 'nosm', p: 'ovh', k: 'tg', x: 0.42, y: 0.0, n: 'NO SMOKING', pos: ['OFF', 'ON'] },
    { id: 'strobe', p: 'ovh', k: 'tg', x: -0.44, y: -0.27, n: 'STROBE', pos: ['OFF', 'AUTO', 'ON'] },
    { id: 'beacon', p: 'ovh', k: 'tg', x: -0.29, y: -0.27, n: 'BEACON', pos: ['OFF', 'ON'] },
    { id: 'nav', p: 'ovh', k: 'tg', x: -0.14, y: -0.27, n: 'NAV & LOGO', pos: ['OFF', 'ON'] },
    { id: 'land', p: 'ovh', k: 'tg', x: 0.03, y: -0.27, n: 'LAND', pos: ['OFF', 'ON'] },
    { id: 'nose', p: 'ovh', k: 'tg', x: 0.19, y: -0.27, n: 'NOSE', pos: ['OFF', 'TAXI', 'T.O'] },
    { id: 'rwy', p: 'ovh', k: 'tg', x: 0.35, y: -0.27, n: 'RWY TURN OFF', pos: ['OFF', 'ON'] },
    { id: 'spd', p: 'fcu', k: 'fk', x: -0.33, y: -0.028, n: 'FCU SPD', pos: ['managed', 'selected'] },
    { id: 'hdg', p: 'fcu', k: 'fk', x: -0.12, y: -0.028, n: 'FCU HDG', pos: ['managed', 'selected'] },
    { id: 'alt', p: 'fcu', k: 'fk', x: 0.12, y: -0.028, n: 'FCU ALT', pos: ['100', '5000', '10000', '15000'] },
    { id: 'vs', p: 'fcu', k: 'fk', x: 0.32, y: -0.028, n: 'FCU V/S', pos: ['managed', 'selected'] },
    { id: 'thr', p: 'ped', k: 'lv', x: 0, y: 0, n: 'THRUST LEVERS', pos: ['IDLE', 'CL', 'FLX/MCT', 'TOGA'], ys: [0.07, 0.19, 0.26, 0.33] },
    { id: 'flap', p: 'ped', k: 'lv', x: 0.165, y: 0, n: 'FLAPS', pos: ['0', '1', '2', '3', 'FULL'], ys: [0.33, 0.28, 0.23, 0.18, 0.13] },
    { id: 'splr', p: 'ped', k: 'lv', x: -0.165, y: 0.27, n: 'SPEED BRAKE', pos: ['RET', 'ARM'] },
    { id: 'm1', p: 'ped', k: 'tg', x: -0.11, y: -0.1, n: 'ENG MASTER 1', lab: 'MASTER 1', pos: ['OFF', 'ON'], big: 1 },
    { id: 'm2', p: 'ped', k: 'tg', x: -0.03, y: -0.1, n: 'ENG MASTER 2', lab: 'MASTER 2', pos: ['OFF', 'ON'], big: 1 },
    { id: 'mode', p: 'ped', k: 'kn', x: 0.1, y: -0.1, n: 'ENG MODE', pos: ['CRANK', 'NORM', 'IGN/START'], v: 1, ang: [0.75, 0, -0.75] },
    { id: 'park', p: 'ped', k: 'kn', x: 0.1, y: -0.33, n: 'PARKING BRAKE', pos: ['OFF', 'ON'], v: 1, ang: [0.8, -0.8] },
    { id: 'gear', p: 'mip', k: 'lv', x: 0.29, y: -0.1, n: 'LANDING GEAR', pos: ['DOWN', 'UP'], ys: [-0.125, -0.065] }
  ];
  const CTL_BY = {}; CTL.forEach((d) => { CTL_BY[d.id] = d; });
  /* section boxes painted on the panels: panel, x0, y0, x1, y1, title */
  const SECT = [
    ['ovh', -0.52, 0.15, -0.2, 0.36, 'ADIRS'], ['ovh', -0.15, 0.15, 0.15, 0.36, 'AIR COND'], ['ovh', 0.2, 0.15, 0.52, 0.36, 'APU'],
    ['ovh', -0.52, -0.08, -0.2, 0.11, 'ELEC'], ['ovh', -0.16, -0.08, 0.16, 0.11, 'FUEL'], ['ovh', 0.2, -0.08, 0.52, 0.11, 'SIGNS'],
    ['ovh', -0.52, -0.37, 0.52, -0.15, 'EXT LT'],
    ['ped', -0.2, -0.2, 0.2, -0.01, 'ENG'], ['ped', -0.2, -0.43, 0.2, -0.24, '']
  ];

  /* ---------- the flow: need = [control, value] pairs, wait = extra condition (systems spooling) ---------- */
  const STEPS = [
    { t: 'Cold & Dark', d: 'เครื่องจอดอยู่โดยไม่มีไฟฟ้าเลย จอทุกจอดับ ห้องนักบินแบบนี้เรียกว่า cold & dark เราจะเตรียมเครื่องตามลำดับ (flow) จนถึงวิ่งขึ้น กด “ถัดไป” เพื่อเริ่ม', need: [], cam: 'home' },
    { t: 'BAT 1 + BAT 2 → ON', d: 'แผง ELEC บนเพดาน (overhead) กดปุ่ม BAT 1 และ BAT 2 ให้ไฟ OFF ดับ แบตเตอรี่จ่ายไฟ DC ได้ แต่จะติดแค่จอ E/WD ตรงกลาง จออื่นต้องรอไฟ AC', need: [['bat1', 1], ['bat2', 1]] },
    { t: 'APU MASTER SW → START', d: 'แผง APU กด MASTER SW (ไฟ ON สีฟ้า) แล้วกด START รอรอบ APU ขึ้นถึง ~95% จนขึ้น AVAIL สีเขียว เครื่องปั่นไฟของ APU จ่ายไฟ AC จอทั้ง 6 จอจะบูต (SELF TEST)', need: [['apuM', 1], ['apuS', 1]], wait: (S) => S.apuAv, w: 'รอ APU AVAIL…' },
    { t: 'ADIRS 1 · 2 · 3 → NAV', d: 'บิดสวิตช์ IR ทั้งสามไปที่ NAV ระบบนำร่องเฉื่อยต้องอยู่นิ่งเพื่อจัดแนว (align) ของจริงใช้ราว 7–10 นาที ที่นี่ย่อเหลือ 12 วินาที ดูการนับถอยหลังบนจอ ND', need: [['ir1', 1], ['ir2', 1], ['ir3', 1]] },
    { t: 'SIGNS · NAV & LOGO', d: 'เปิดป้าย SEAT BELTS และ NO SMOKING ให้ห้องโดยสาร และเปิดไฟ NAV & LOGO (ไฟเดินอากาศ) ที่แผง EXT LT', need: [['seat', 1], ['nosm', 1], ['nav', 1]] },
    { t: 'FUEL PUMPS → ON', d: 'แผง FUEL กดปั๊มถังปีกซ้าย (L TK 1, 2) และปีกขวา (R TK 1, 2) ให้ไฟ OFF ดับ ปั๊มส่งเชื้อเพลิงไปเครื่องยนต์ (ปั๊มถังกลางเปิดอยู่แล้ว)', need: [['pL1', 1], ['pL2', 1], ['pR1', 1], ['pR2', 1]] },
    { t: 'FCU: ALT 5000', d: 'แผง FCU ใต้กระจกหน้า กดปุ่มหมุน ALT ให้ช่องตัวเลขเป็น 5000 คือความสูงแรกที่หอบังคับการบินอนุญาตให้ไต่ (ตัวเลขจะขึ้นสีฟ้าบนจอ PFD)', need: [['alt', 1]] },
    { t: 'APU BLEED + BEACON → ON', d: 'APU BLEED ส่งลมอัดจาก APU ไปหมุน starter ของเครื่องยนต์ · ไฟ BEACON สีแดงกะพริบบอกคนข้างนอกว่ากำลังจะติดเครื่อง', need: [['apuB', 1], ['beacon', 1]] },
    { t: 'ENG MODE → IGN/START', d: 'ที่คันเร่งตรงกลาง (pedestal) บิด ENG MODE ไป IGN/START เตรียมหัวเทียนและวาล์ว starter จอล่าง (SD) จะเปลี่ยนเป็นหน้า ENGINE', need: [['mode', 2]] },
    { t: 'ENG MASTER 2 → ON', d: 'ติดเครื่องยนต์ 2 (ขวา) ก่อน ดูจอ E/WD: N2 ค่อย ๆ ขึ้น → ราว 16% ฉีดเชื้อเพลิงและจุดระเบิด EGT ขึ้นเร็ว → N2 นิ่งที่ ~58% N1 ~19% = IDLE', need: [['m2', 1]], wait: (S) => S.eng[1].phase === 'run', w: 'รอเครื่อง 2 ติดจนนิ่งที่ IDLE…' },
    { t: 'ENG MASTER 1 → ON', d: 'ติดเครื่องยนต์ 1 (ซ้าย) แบบเดียวกัน พอเครื่องยนต์ติด เครื่องปั่นไฟของเครื่องยนต์ (GEN) รับจ่ายไฟแทน APU ได้', need: [['m1', 1]], wait: (S) => S.eng[0].phase === 'run', w: 'รอเครื่อง 1 ติดจนนิ่งที่ IDLE…' },
    { t: 'After start', d: 'บิด ENG MODE กลับ NORM และปิด APU BLEED (ไม่ต้องใช้ลมจาก APU แล้ว เครื่องยนต์จ่ายลมให้แอร์เอง)', need: [['mode', 1], ['apuB', 0]] },
    { t: 'FLAPS 1 · GND SPLRS ARM', d: 'ตั้งแฟลป 1 (CONF 1+F) สำหรับวิ่งขึ้น และดึงคัน SPEED BRAKE ขึ้นเป็น ARM ให้สปอยเลอร์กางเองถ้าต้องยกเลิกวิ่งขึ้น (reject)', need: [['flap', 1], ['splr', 1]] },
    { t: 'T.O LIGHTS', d: 'ก่อนเข้ารันเวย์: STROBE → ON, LAND → ON, NOSE → T.O (กดซ้ำจนถึงตำแหน่ง) ให้เครื่องบินลำอื่นมองเห็นชัด', need: [['strobe', 2], ['land', 1], ['nose', 2]] },
    { t: 'PARKING BRAKE → OFF', d: 'ได้รับอนุญาตให้วิ่งขึ้นแล้ว (cleared for take-off) บิดเบรกจอดไป OFF', need: [['park', 0]] },
    { t: 'TOGA → Take-off', d: 'ดันคันเร่งไป TOGA ดูจอ PFD: ความเร็วขึ้นบน speed tape · 100 kt · ที่ ~145 kt (VR) ดึง sidestick เงยหัว ~15° (ที่นี่ทำให้อัตโนมัติ) · รอจนเครื่องลอยพ้นพื้นและความสูงเพิ่มขึ้นจริง', need: [['thr', 3]], wait: (S) => S.posClimb, w: 'กำลังวิ่งขึ้น…' },
    { t: 'Positive climb → GEAR UP', d: 'ความสูงเพิ่มขึ้นจริงแล้ว (positive climb) นักบินอีกคนสั่ง “Gear up” ยกคันเกียร์ (LANDING GEAR) ที่แผงกลางขึ้น ไฟ 3 ดวงเปลี่ยนจากเขียวเป็นแดงระหว่างล้อกำลังเก็บ แล้วดับเมื่อล้อเข้าที่', need: [['gear', 1]], wait: (S) => S.gearUp, w: 'ล้อกำลังเก็บ…' }
  ];
  const VIEWS = {
    home: { a: [-0.28, 1.06, -1.6], z: 1, n: 'มองหน้า' },
    mip: { a: [-0.15, 0.8, -0.88], z: 1.45, n: 'จอแสดงผล (Displays)' },
    ovh: { a: [0, 1.74, -0.16], z: 1.15, n: 'แผงเพดาน (Overhead)' },
    fcu: { a: [0, 1.065, -0.8], z: 2.5, n: 'FCU (Glareshield)' },
    ped: { a: [0, 0.5, -0.34], z: 1.55, n: 'คันเร่ง (Pedestal)' },
    out: { a: [-0.5, 1.18, -20], z: 0.95, n: 'นอกกระจก' }
  };
  const PZ = { ovh: 1.75, ped: 1.8, fcu: 2.6, mip: 1.4 };

  /* ---------- "read the ND": numbered parts (box + marker point in the 512 px ND picture) ---------- */
  const ND_PARTS = [
    { k: 1, t: 'GS · TAS · ลม', d: 'GS = ความเร็วเทียบพื้น TAS = ความเร็วจริงเทียบอากาศ (knot) · ใต้ลงมาคือลม “ทิศที่ลมมา/ความเร็ว” ลูกศรชี้ทางที่ลมพัดเทียบหัวเครื่อง', box: [6, 6, 178, 104], at: [196, 24] },
    { k: 2, t: 'จุดถัดไป (TO waypoint)', d: 'ชื่อ waypoint ที่กำลังบินไป ทิศไปหาจุดนั้น (°) ระยะ (NM) และเวลาถึงโดยประมาณ (UTC) ใช้เช็กว่าบินตามแผน', box: [330, 6, 506, 104], at: [322, 64] },
    { k: 3, t: 'วงเข็มทิศ · สัญลักษณ์เครื่อง', d: 'ขีดเหลืองบนสุด = หัวเครื่องชี้ไปทางไหน (heading) · เครื่องบินเหลือง = ตำแหน่งเรา · เพชรเขียว = ทิศที่เครื่องเคลื่อนไปจริง (track) · สามเหลี่ยมฟ้า = heading ที่ตั้งเองบน FCU', box: [8, 64, 504, 470], at: [84, 178] },
    { k: 4, t: 'วงระยะ (range)', d: 'เส้นประคือครึ่งระยะของจอ ตัวเลขสีฟ้าบอกระยะเป็น NM ปรับช่วงได้ด้วยปุ่ม RANGE บนแผง EFIS', box: [100, 240, 412, 330], at: [344, 270] },
    { k: 5, t: 'เส้นทางบิน (flight plan)', d: 'เส้นเขียว = เส้นทางจาก FMS · ดาวขาว = waypoint ชื่อสีเขียว (จุดที่กำลังไปชื่อสีขาว) · สี่เหลี่ยมขาว = รันเวย์ที่ออกเดินทาง', box: [236, 110, 486, 440], at: [228, 170] },
    { k: 6, t: 'ข้อความด้านล่าง', d: 'ซ้าย/ขวา = สถานีวิทยุ VOR / ADF ที่เลือกไว้ · กลาง = ข้อความระบบ เช่น GPS PRIMARY (ใช้ GPS เป็นหลักแล้ว)', box: [6, 462, 506, 508], at: [256, 470] },
    { k: 7, t: 'รหัสสี', d: 'เขียว = ค่าที่วัดได้และเส้นทาง · ฟ้า = ค่าที่เลือกหรือตั้งได้ · ขาว = ป้ายและจุดที่กำลังไป · เหลือง = สัญลักษณ์เครื่องเรา · อำพัน = เตือน', box: [2, 2, 510, 510], at: [492, 360] }
  ];

  /* ---------- systems model ---------- */
  const IDLE_N1 = 19.5, IDLE_N2 = 58.5, DETN1 = [IDLE_N1, 85, 93, 98];
  const newEng = () => ({ phase: 'off', lit: false, n1: 0, n2: 0, egt: 15, ff: 0, av: 0 });
  function freshState() {
    const c = {}; CTL.forEach((d) => { c[d.id] = d.v || 0; });
    return { c, apuN: 0, apuEgt: 15, apuFlap: 0, apuAv: false, align: [0, 0, 0], alT: [-99, -99, -99], eng: [newEng(), newEng()], v: 0, dist: 0, pitch: 0, alt: 0, vs: 0, air: false, rot: false, posClimb: false, gearT: 0, gearUp: false, t: 0, cfgWarn: false, du: [0, 0, 0, 0, 0, 0], duOn: [0, 0, 0, 0, 0, 0],
      sel: { spd: 160, hdg: 90, vs: 1200 }, prev: { spd: 0, hdg: 0, vs: 0 } };
  }
  const acOn = (S) => !!((S.apuAv && S.c.apuG) || S.eng[0].phase === 'run' || S.eng[1].phase === 'run');
  const dcOn = (S) => !!(S.c.bat1 || S.c.bat2 || acOn(S));
  const irOk = (S, i) => S.c['ir' + (i + 1)] === 1 && S.align[i] >= ALIGN_T;
  const adrOk = (S, i) => S.c['ir' + (i + 1)] === 1 && dcOn(S);
  const bleed = (S) => S.c.apuB === 1 && S.apuAv;
  const ktOf = (S) => S.v * 1.944;
  function stepEng(E, dt, master, canStart, lever) {
    const k = (tau) => 1 - Math.exp(-dt / tau);
    if (!master) { if (E.phase !== 'off') { E.phase = 'stop'; E.lit = false; } }
    else if ((E.phase === 'off' || E.phase === 'stop') && canStart) { E.phase = 'start'; E.lit = false; }
    if (E.av > 0) E.av -= dt;
    if (E.phase === 'run') {
      const tgt = DETN1[lever], d = tgt - E.n1, rate = d > 0 ? 0.12 + 1.2 * Math.pow(E.n1 / 100, 2) : 0.5;
      E.n1 += clamp(d * rate * dt, -12 * dt, 16 * dt);
      const f = clamp((E.n1 - IDLE_N1) / (98 - IDLE_N1), 0, 1.05);
      E.n2 += (IDLE_N2 + (E.n1 - IDLE_N1) * (99 - IDLE_N2) / (98 - IDLE_N1) - E.n2) * k(0.35);
      E.egt += (430 + 470 * Math.pow(f, 1.25) + Math.max(0, d) * 1.3 - E.egt) * k(1.6);
      E.ff += (300 + 3700 * Math.pow(f, 1.6) - E.ff) * k(0.4);
    } else if (E.phase === 'start') {
      if (!E.lit) {
        if (!canStart) { E.phase = 'stop'; return; }   // start air lost before light-off: the start stops
        E.n2 += (25 - E.n2) * k(4.5);
        E.egt += (15 + E.n2 * 0.6 - E.egt) * k(3);
        if (E.n2 >= 16) E.lit = true;
      } else {
        E.n2 += clamp((IDLE_N2 + 0.6 - E.n2) * 0.22, 1.1, 5) * dt;
        E.ff += ((E.n2 < 50 ? 260 : 300) - E.ff) * k(0.6);
        E.egt += ((E.n2 < 48 ? 640 : 430) - E.egt) * k(2.2);
      }
      const n1t = E.n2 < 20 ? E.n2 * 0.12 : 2.4 + (E.n2 - 20) / (IDLE_N2 - 20) * (IDLE_N1 - 2.4);
      E.n1 += (n1t - E.n1) * k(1.5);
      if (E.lit && E.n2 >= IDLE_N2 - 0.3) { E.phase = 'run'; E.av = 10; }
    } else {
      E.n1 += -E.n1 * k(4); E.n2 += -E.n2 * k(5); E.egt += (15 - E.egt) * k(9); E.ff = 0;
      if (E.phase === 'stop' && E.n2 < 0.4) E.phase = 'off';
    }
  }
  function sim(S, dt) {
    const c = S.c, dc = dcOn(S);
    S.t += dt;
    /* APU: master opens the air-intake flap, START spins it up; AVAIL at 95 % */
    if (c.apuM && dc) S.apuFlap = Math.min(2, S.apuFlap + dt); else { S.apuFlap = Math.max(0, S.apuFlap - dt); c.apuS = 0; }
    if (c.apuM && c.apuS && S.apuFlap >= 1.5) S.apuN = Math.min(100, S.apuN + dt * (S.apuN < 90 ? 7.5 : 2.5));
    else if (!c.apuM) S.apuN = Math.max(0, S.apuN - dt * 9);
    S.apuAv = S.apuN >= 95 && !!c.apuM;
    if (S.apuAv) c.apuS = 1;
    S.apuEgt += ((S.apuN > 5 ? (S.apuN < 60 ? 300 + S.apuN * 9 : 420 + (100 - S.apuN) * 3) : 15) - S.apuEgt) * (1 - Math.exp(-dt / 1.5));
    for (let i = 0; i < 3; i++) {
      const was = S.align[i];
      S.align[i] = c['ir' + (i + 1)] && dc ? Math.min(ALIGN_T, S.align[i] + dt) : 0;
      if (was < ALIGN_T && S.align[i] >= ALIGN_T) S.alT[i] = S.t;
    }
    const can = c.mode === 2 && bleed(S) && dc;
    stepEng(S.eng[0], dt, c.m1 === 1 && dc, can, c.thr);
    stepEng(S.eng[1], dt, c.m2 === 1 && dc, can, c.thr);
    /* display units: E/WD runs on DC (battery), the others need AC; each boots with a short self test */
    const ac = acOn(S);
    for (let i = 0; i < 6; i++) {
      const on = i === 2 ? dc : ac;
      if (on && !S.duOn[i]) S.du[i] = 2.2;
      S.duOn[i] = on ? 1 : 0;
      if (S.du[i] > 0) S.du[i] -= dt;
    }
    /* take-off roll: thrust from N1 of running engines, rotate at VR, climb to the FCU altitude */
    let f = 0;
    S.eng.forEach((E) => { if (E.phase === 'run') f += clamp((E.n1 - IDLE_N1) / (98 - IDLE_N1), 0, 1) / 2; });
    const kt = ktOf(S);
    S.cfgWarn = !S.air && c.thr >= 2 && (c.flap === 0 || c.park === 1) && (S.eng[0].phase === 'run' || S.eng[1].phase === 'run');
    if (!S.air) {
      if (c.park) S.v = 0;
      else S.v = Math.max(0, S.v + (3.0 * f - (f < 0.06 ? 0.35 : 0.02)) * dt);
      S.dist += S.v * dt;
      if (kt >= VR) S.rot = true;
      if (S.rot) S.pitch = Math.min(15, S.pitch + 2.8 * dt);
      if (S.pitch >= 9 && kt >= VR + 4) S.air = true;
    } else {
      S.v = Math.min(88, S.v + (1.3 * f - 0.25) * dt);
      const tgtFt = Number(CTL_BY.alt.pos[c.alt]) || 5000, ft = S.alt * 3.281, lvl = ft >= tgtFt - 60;
      S.pitch += ((lvl ? 2.5 : 15) - S.pitch) * (1 - Math.exp(-dt / 2));
      const vs = lvl ? (tgtFt / 3.281 - S.alt) * 0.5 : S.v * Math.sin((S.pitch - 3) * D2R);
      S.alt = Math.max(0, S.alt + vs * dt); S.vs = vs;
      S.dist += S.v * dt;
      if (S.alt > 9) S.posClimb = true;
    }
    /* gear: lever up in the air -> 3 s in transit (red UNLK lights) -> up and locked */
    if (c.gear && S.air) { S.gearT += dt; if (S.gearT >= 3) S.gearUp = true; } else { S.gearT = 0; S.gearUp = false; }
    for (const k in S.prev) if (S.prev[k] > 0) S.prev[k] -= dt;
  }

  /* ---------- 2D helpers for the canvas displays ---------- */
  function T2(g, s, x, y, size, col, al) { g.font = '700 ' + size + 'px "Arial Narrow", Arial, sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function L2(g, x0, y0, x1, y1, col, w) { g.strokeStyle = col; g.lineWidth = w || 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  const pad = (n, k) => String(Math.round(n)).padStart(k, '0');
  function selfTest(g, t, W) {
    const s = W / 256;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, W);
    T2(g, 'SELF TEST', 128 * s, 112 * s, 15 * s, COL.w);
    g.strokeStyle = COL.d; g.lineWidth = s; g.strokeRect(68 * s, 132 * s, 120 * s, 8 * s);
    g.fillStyle = COL.g; g.fillRect(70 * s, 134 * s, 116 * s * clamp(1 - t / 2.2, 0, 1), 4 * s);
  }

  function drawPFD(g, S, side) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    const ir = irOk(S, side), adr = adrOk(S, side), kt = ktOf(S), ft = S.alt * 3.281, c = S.c;
    [64, 128, 192].forEach((x) => L2(g, x, 3, x, 27, '#4B525C', 1));
    const running = S.eng[0].phase === 'run' || S.eng[1].phase === 'run';
    if (running && c.thr === 3) { T2(g, 'MAN', 32, 9, 10, COL.w); T2(g, 'TOGA', 32, 21, 10, COL.w); g.strokeStyle = COL.w; g.lineWidth = 1; g.strokeRect(14, 3, 36, 24); }
    else if (running && c.thr === 2) { T2(g, 'MAN', 32, 9, 10, COL.w); T2(g, 'FLX', 32, 21, 10, COL.w); }
    if (running && c.flap > 0) { T2(g, 'SRS', 96, 10, 12, COL.g); T2(g, S.air ? (c.hdg === 1 ? 'HDG' : 'RWY TRK') : 'RWY', 160, 10, 12, COL.g); T2(g, '1 FD 2', 224, 10, 11, COL.w); }
    g.save(); g.beginPath(); g.rect(54, 34, 148, 176); g.clip();
    if (ir) {
      const cy = 122 + S.pitch * 3.2;
      g.fillStyle = '#2E8BD6'; g.fillRect(54, 0, 148, cy);
      g.fillStyle = '#8A5A2B'; g.fillRect(54, cy, 148, 256);
      L2(g, 54, cy, 202, cy, COL.w, 1.6);
      for (let p = -20; p <= 30; p += 2.5) {
        if (!p) continue;
        const y = cy - p * 3.2, big = p % 10 === 0, mid = p % 5 === 0, w = big ? 28 : mid ? 14 : 6;
        L2(g, 128 - w, y, 128 + w, y, COL.w, 1.2);
        if (big) { T2(g, String(Math.abs(p)), 128 - w - 10, y, 10, COL.w); T2(g, String(Math.abs(p)), 128 + w + 10, y, 10, COL.w); }
      }
    } else T2(g, 'ATT', 128, 120, 18, COL.r);
    g.restore();
    if (ir) {
      g.fillStyle = '#000'; g.strokeStyle = COL.y; g.lineWidth = 3;
      [[80, 36], [140, 36]].forEach(([x, w]) => { g.fillRect(x, 118, w, 5); g.strokeRect(x, 118, w, 5); });
      g.fillRect(124, 118, 8, 8); g.strokeRect(124, 118, 8, 8);
    }
    g.fillStyle = '#3A4049'; g.fillRect(8, 34, 40, 176);
    if (adr) {
      const sv = Math.max(30, kt), PX = 2.4;
      g.save(); g.beginPath(); g.rect(8, 34, 40, 176); g.clip();
      for (let s = Math.floor((sv - 40) / 10) * 10; s <= sv + 40; s += 10) {
        if (s < 30) continue;
        const y = 122 - (s - sv) * PX;
        L2(g, 40, y, 48, y, COL.w, 1.4);
        if (s % 20 === 0) T2(g, pad(s, 3), 26, y, 11, COL.w);
      }
      if (c.flap > 0) T2(g, '1', 44, 122 - (VR - 5 - sv) * PX, 11, COL.b);
      if (c.spd === 1) { const y = clamp(122 - (S.sel.spd - sv) * PX, 38, 206); g.fillStyle = COL.b; g.beginPath(); g.moveTo(42, y); g.lineTo(50, y - 6); g.lineTo(50, y + 6); g.closePath(); g.fill(); }
      g.restore();
      L2(g, 2, 122, 54, 122, COL.y, 2.5);
    } else T2(g, 'SPD', 28, 122, 13, COL.r);
    g.fillStyle = '#3A4049'; g.fillRect(208, 34, 42, 176);
    if (adr) {
      const PX = 0.22;
      g.save(); g.beginPath(); g.rect(208, 34, 42, 176); g.clip();
      for (let a = Math.floor((ft - 450) / 100) * 100; a <= ft + 450; a += 100) {
        const y = 122 - (a - ft) * PX;
        L2(g, 208, y, 214, y, COL.w, 1.2);
        if (a % 500 === 0) T2(g, String(a), 232, y, 10, COL.w);
      }
      g.restore();
      g.fillStyle = '#000'; g.fillRect(210, 112, 40, 20); g.strokeStyle = COL.y; g.lineWidth = 2; g.strokeRect(210, 112, 40, 20);
      T2(g, String(Math.round(ft / 10) * 10), 230, 122, 12, COL.g);
      T2(g, CTL_BY.alt.pos[c.alt], 229, 26, 11, COL.b);
    } else T2(g, 'ALT', 229, 122, 13, COL.r);
    g.fillStyle = '#3A4049'; g.fillRect(54, 222, 148, 28);
    if (ir) {
      const H = 90;
      g.save(); g.beginPath(); g.rect(54, 222, 148, 28); g.clip();
      for (let h = H - 20; h <= H + 20; h += 5) {
        const x = 128 + (h - H) * 3.6;
        L2(g, x, 222, x, h % 10 ? 227 : 230, COL.w, 1.2);
        if (h % 10 === 0) T2(g, String(((h + 360) % 360) / 10), x, 240, 11, COL.w);
      }
      g.restore();
      L2(g, 128, 216, 128, 232, COL.y, 2.5);
      if (c.hdg === 1) {   /* selected heading: cyan triangle on the tape (or its value at the edge when off scale) */
        const d = ((S.sel.hdg - H + 540) % 360) - 180, x = 128 + d * 3.6;
        if (Math.abs(d) <= 20) { g.fillStyle = COL.b; g.beginPath(); g.moveTo(x, 230); g.lineTo(x - 6, 220); g.lineTo(x + 6, 220); g.closePath(); g.fill(); }
        else T2(g, pad(S.sel.hdg, 3), d < 0 ? 72 : 184, 214, 11, COL.b);
      }
    } else T2(g, 'HDG', 128, 236, 13, COL.r);
  }

  /* ---------- ND (512 px): ARC mode, 10 NM, a made-up departure RW09 → KAPOK → LOTUS → MANGO ---------- */
  const NDC = { g: '#00E040', c: '#33CCFF', w: '#FFFFFF', y: '#FFFF00', a: '#FFB000', m: '#FF55FF' };
  const NDF = 'Consolas, "Lucida Console", "DejaVu Sans Mono", "Courier New", monospace';
  const PLAN = [['RW09', 0, 0], ['KAPOK', 7, 0], ['LOTUS', 12, 4], ['MANGO', 16, 10]];   // NM east, NM north of the runway threshold
  function TN(g, s, x, y, size, col, al) { g.font = '700 ' + size + 'px ' + NDF; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function star(g, x, y, r, col) {
    g.strokeStyle = col; g.lineWidth = 2.6; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r; const px = x + Math.sin(a) * rr, py = y - Math.cos(a) * rr; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); g.stroke();
  }
  function drawND(g, S, side, hi) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    const ir = irOk(S, side), adr = adrOk(S, side), kt = ktOf(S), H = 90;
    const box = () => { if (!hi) return; const b = ND_PARTS[hi - 1].box; g.setLineDash([10, 7]); g.strokeStyle = NDC.y; g.lineWidth = 3; g.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); g.setLineDash([]); };
    /* 1 · ground speed, true air speed, wind */
    TN(g, 'GS', 12, 24, 20, NDC.w, 'left'); TN(g, ir ? String(Math.round(kt)) : '', 46, 24, 24, NDC.g, 'left');
    TN(g, 'TAS', 96, 24, 20, NDC.w, 'left'); TN(g, adr && kt > 60 ? String(Math.round(kt)) : '---', 138, 24, 24, NDC.g, 'left');
    if (!ir) {
      if (adr) { TN(g, 'MAP NOT AVAIL', 256, 236, 28, NDC.a); TN(g, 'ALIGN ' + Math.ceil(ALIGN_T - S.align[side]) + ' s', 256, 276, 24, NDC.a); }
      else TN(g, 'HDG', 256, 250, 30, NDC.a);
      box(); return;
    }
    TN(g, '250/8', 12, 54, 22, NDC.g, 'left');
    { const a = (250 + 180 - H) * D2R, x = 30, y = 86; g.save(); g.translate(x, y); g.rotate(a); L2(g, 0, 13, 0, -13, NDC.g, 3); g.beginPath(); g.moveTo(0, -16); g.lineTo(-6, -6); g.lineTo(6, -6); g.closePath(); g.fillStyle = NDC.g; g.fill(); g.restore(); }
    /* 2 · TO waypoint: ident, bearing, distance, ETA */
    const ax = S.dist / 1852, nx = PLAN.find((p) => p[1] > ax + 0.2) || PLAN[PLAN.length - 1];
    const dx = nx[1] - ax, dy = nx[2], dNM = Math.hypot(dx, dy), brg = (90 - Math.atan2(dy, dx) / D2R + 360) % 360;
    const gs = Math.max(kt, 160), eta = 10 * 60 + 42 + dNM / gs * 60;
    TN(g, nx[0], 352, 24, 24, NDC.w, 'left'); TN(g, pad(brg, 3) + '°', 500, 24, 24, NDC.g, 'right');
    TN(g, dNM.toFixed(1), 452, 54, 24, NDC.g, 'right'); TN(g, 'NM', 500, 54, 18, NDC.c, 'right');
    TN(g, pad(Math.floor(eta / 60) % 24, 2) + ':' + pad(Math.floor(eta % 60), 2), 500, 84, 24, NDC.g, 'right');
    /* 3 · compass arc: ticks every 5°, numbers every 30°, lubber line, track diamond */
    const cx = 256, cy = 412, R = 318, A = 52;
    g.strokeStyle = NDC.w; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2 - A * D2R, -Math.PI / 2 + A * D2R); g.stroke();
    for (let d = -50; d <= 50; d += 5) {
      const h = (H + d + 360) % 360, a = d * D2R, s = Math.sin(a), co = Math.cos(a), l = h % 10 ? 10 : 20;
      L2(g, cx + R * s, cy - R * co, cx + (R + l) * s, cy - (R + l) * co, NDC.w, 2.2);
      if (h % 30 === 0) { g.save(); g.translate(cx + (R + 36) * s, cy - (R + 36) * co); g.rotate(a); TN(g, String(h / 10), 0, 0, 26, NDC.w); g.restore(); }
    }
    L2(g, cx, cy - R - 26, cx, cy - R + 18, NDC.y, 5);
    if (S.c.hdg === 1) {   /* selected heading (HDG knob pulled): cyan triangle outside the arc, or the value at the edge */
      const d = ((S.sel.hdg - H + 540) % 360) - 180;
      if (Math.abs(d) <= A) { g.save(); g.translate(cx, cy); g.rotate(d * D2R); g.fillStyle = NDC.c; g.beginPath(); g.moveTo(0, -R - 2); g.lineTo(-10, -R - 22); g.lineTo(10, -R - 22); g.closePath(); g.fill(); g.restore(); }
      else TN(g, pad(S.sel.hdg, 3), d < 0 ? 40 : 472, 150, 22, NDC.c);
    }
    { const tr = (S.air ? 1.5 : 0) * D2R, x = cx + (R - 12) * Math.sin(tr), y = cy - (R - 12) * Math.cos(tr); g.strokeStyle = NDC.g; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 9); g.lineTo(x - 6, y); g.closePath(); g.stroke(); }
    /* 4 · range ring (half range) */
    g.setLineDash([9, 9]); g.strokeStyle = NDC.w; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R / 2, -Math.PI / 2 - A * D2R, -Math.PI / 2 + A * D2R); g.stroke(); g.setLineDash([]);
    TN(g, '5', cx - (R / 2) * Math.sin(A * D2R) - 16, cy - (R / 2) * Math.cos(A * D2R), 22, NDC.c);
    TN(g, '10', cx - R * Math.sin(A * D2R) + 4, cy - R * Math.cos(A * D2R) + 30, 22, NDC.c);
    /* 5 · flight plan: runway box, green legs, star waypoints */
    const sc = R / 10, P = (e, n) => [cx + (-n) * sc, cy - (e - ax) * sc];
    g.save(); g.beginPath(); g.arc(cx, cy, R - 2, 0, Math.PI * 2); g.rect(0, cy, 512, 512 - cy); g.clip();
    { const a = P(0, 0.12), b = P(1.3, -0.12); g.strokeStyle = NDC.w; g.lineWidth = 2.4; g.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); TN(g, 'RW09', a[0] + 14, (a[1] + b[1]) / 2, 20, NDC.w, 'left'); }
    g.strokeStyle = NDC.g; g.lineWidth = 3; g.beginPath();
    PLAN.forEach((p, i) => { const q = P(p[1], p[2]); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke();
    PLAN.slice(1).forEach((p) => { const q = P(p[1], p[2]); star(g, q[0], q[1], 12, NDC.w); TN(g, p[0], q[0] + 18, q[1] - 2, 22, p === nx ? NDC.w : NDC.g, 'left'); });
    g.restore();
    /* aircraft symbol (fixed, bottom centre in ARC mode) */
    g.strokeStyle = NDC.y; g.lineWidth = 5; g.lineCap = 'round';
    L2(g, cx, cy - 26, cx, cy + 22, NDC.y, 5); L2(g, cx - 26, cy - 8, cx + 26, cy - 8, NDC.y, 5); L2(g, cx - 10, cy + 18, cx + 10, cy + 18, NDC.y, 5);
    g.lineCap = 'butt';
    /* 6 · bottom: VOR / ADF and system messages */
    TN(g, 'VOR1', 12, 474, 20, NDC.w, 'left'); TN(g, '---', 12, 498, 20, NDC.g, 'left');
    TN(g, 'ADF2', 500, 474, 20, NDC.w, 'right'); TN(g, '---', 500, 498, 20, NDC.g, 'right');
    if (S.t - S.alT[side] < 10) TN(g, 'GPS PRIMARY', 256, 494, 22, NDC.w);
    box();
  }

  function dial(g, x, y, r, f, red, val, lab, off) {
    const a0 = 0.8 * Math.PI, sp = 1.2 * Math.PI;
    g.lineWidth = 2.2; g.strokeStyle = off ? COL.d : COL.w; g.beginPath(); g.arc(x, y, r, a0, a0 + sp * red); g.stroke();
    g.strokeStyle = COL.r; g.beginPath(); g.arc(x, y, r, a0 + sp * red, a0 + sp); g.stroke();
    if (off) { T2(g, 'XX', x + 8, y + 12, 13, COL.a); return; }
    const a = a0 + sp * clamp(f, 0, 1);
    L2(g, x, y, x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3), COL.g, 2.4);
    g.fillStyle = '#000'; g.fillRect(x - 4, y + 4, 40, 16); g.strokeStyle = COL.d; g.lineWidth = 1; g.strokeRect(x - 4, y + 4, 40, 16);
    T2(g, val, x + 32, y + 12, 13, COL.g, 'right');
    if (lab) T2(g, lab, x, y - r - 9, 10, COL.g);
  }
  function drawEWD(g, S) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    const c = S.c;
    S.eng.forEach((E, i) => {
      const x = i ? 190 : 62;
      dial(g, x, 54, 34, E.n1 / 110, 100 / 110, E.n1.toFixed(1), E.av > 0 ? 'AVAIL' : '', false);
      dial(g, x, 116, 21, E.egt / 1100, 1060 / 1100, String(Math.round(E.egt)), '', false);
      T2(g, E.n2.toFixed(1), x + 24, 154, 15, COL.g, 'right');
      T2(g, String(Math.round(E.ff / 10) * 10), x + 24, 174, 13, COL.g, 'right');
      if (E.phase === 'start') T2(g, E.lit ? 'IGN' : 'START', x - 26, 164, 9, COL.g, 'left');
    });
    T2(g, 'N1', 128, 48, 11, COL.w); T2(g, '%', 128, 60, 10, COL.b);
    T2(g, 'EGT', 128, 112, 11, COL.w); T2(g, '°C', 128, 124, 10, COL.b);
    T2(g, 'N2', 128, 150, 11, COL.w); T2(g, '%', 128, 161, 10, COL.b);
    T2(g, 'FF', 128, 174, 11, COL.w); T2(g, 'KG/H', 128, 185, 9, COL.b);
    L2(g, 6, 194, 250, 194, COL.w, 1.2); L2(g, 168, 194, 168, 252, COL.w, 1.2);
    const memo = [];
    if (S.cfgWarn) { memo.push(['CONFIG', COL.r]); memo.push([c.park ? 'PARK BRK ON' : 'FLAPS NOT IN T.O', COL.r]); }
    else {
      if (S.posClimb) memo.push(['POSITIVE CLIMB', COL.g]);
      if (S.apuAv) memo.push(['APU AVAIL', COL.g]);
      if (S.apuAv && c.apuB) memo.push(['APU BLEED', COL.g]);
      if (c.mode === 2) memo.push(['IGNITION', COL.g]);
      if (c.seat) memo.push(['SEAT BELTS', COL.g]);
      if (c.nosm) memo.push(['NO SMOKING', COL.g]);
      if (c.splr) memo.push(['GND SPLRS ARMED', COL.g]);
      if (c.park && (S.eng[0].phase === 'run' || S.eng[1].phase === 'run')) memo.push(['PARK BRK', COL.g]);
    }
    memo.slice(0, 5).forEach((m, i) => T2(g, m[0], 10, 204 + i * 11, 10, m[1], 'left'));
    T2(g, 'FOB', 174, 206, 10, COL.w, 'left'); T2(g, '6400', 240, 206, 11, COL.g, 'right'); T2(g, 'KG', 246, 217, 8, COL.b, 'right');
    T2(g, 'FLAP', 210, 232, 9, COL.w);
    T2(g, ['0', '1+F', '2', '3', 'FULL'][c.flap], 210, 244, 11, COL.g);
  }

  function drawSD(g, S) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    const c = S.c, start = S.eng.some((E) => E.phase === 'start') || c.mode === 2;
    const both = S.eng[0].phase === 'run' && S.eng[1].phase === 'run';
    const page = start ? 'ENGINE' : c.apuM && !both ? 'APU' : 'STATUS';
    T2(g, page, 128, 16, 14, COL.w); L2(g, 128 - page.length * 5, 25, 128 + page.length * 5, 25, COL.w, 1.2);
    if (page === 'APU') {
      g.strokeStyle = COL.w; g.lineWidth = 1.2; g.strokeRect(14, 40, 88, 60);
      T2(g, 'APU GEN', 58, 50, 10, COL.w);
      [['LOAD', S.apuAv ? '12' : 'XX'], ['V', S.apuAv ? '115' : 'XX'], ['HZ', S.apuAv ? '400' : 'XX']].forEach((r, i) => { T2(g, r[1], 66, 66 + i * 12, 11, S.apuAv ? COL.g : COL.a, 'right'); T2(g, r[0], 72, 66 + i * 12, 9, COL.b, 'left'); });
      T2(g, 'BLEED', 196, 50, 10, COL.w); T2(g, c.apuB && S.apuAv ? '35' : 'XX', 190, 66, 12, c.apuB && S.apuAv ? COL.g : COL.a, 'right'); T2(g, 'PSI', 196, 66, 9, COL.b, 'left');
      if (S.apuFlap >= 1.5) T2(g, 'FLAP OPEN', 128, 118, 11, COL.g);
      dial(g, 66, 172, 26, S.apuN / 110, 107 / 110, String(Math.round(S.apuN)), '', false); T2(g, 'N %', 66, 140, 10, COL.w);
      dial(g, 178, 172, 26, S.apuEgt / 1100, 1000 / 1100, String(Math.round(S.apuEgt)), '', false); T2(g, 'EGT °C', 178, 140, 10, COL.w);
    } else if (page === 'ENGINE') {
      S.eng.forEach((E, i) => {
        const x = i ? 190 : 66, sv = E.phase === 'start' && E.n2 < 50;
        T2(g, 'ENG ' + (i + 1), x, 44, 12, COL.w);
        T2(g, 'START VALVE', x, 66, 9, COL.w); T2(g, sv ? 'OPEN' : 'SHUT', x, 78, 11, COL.g);
        T2(g, 'N2', x - 16, 100, 10, COL.w); T2(g, E.n2.toFixed(1), x + 26, 100, 12, COL.g, 'right');
        T2(g, 'IGN', x - 16, 120, 10, COL.w); T2(g, E.phase === 'start' && E.n2 > 12 && E.n2 < 50 ? 'A' : '', x + 26, 120, 12, COL.g, 'right');
        T2(g, 'OIL PSI', x - 8, 140, 9, COL.w); T2(g, String(Math.round(E.n2 * 0.38)), x + 26, 152, 12, COL.g, 'right');
        T2(g, 'BLEED', x - 12, 172, 9, COL.w); T2(g, bleed(S) ? '35' : 'XX', x + 26, 172, 12, bleed(S) ? COL.g : COL.a, 'right');
      });
    } else {
      T2(g, 'NORMAL', 128, 70, 13, COL.g);
      T2(g, 'GW', 70, 120, 10, COL.b); T2(g, '64200 KG', 150, 120, 12, COL.g, 'right');
      T2(g, 'CG', 70, 140, 10, COL.b); T2(g, '28.5 %', 150, 140, 12, COL.g, 'right');
    }
    L2(g, 6, 226, 250, 226, COL.w, 1);
    T2(g, 'TAT', 10, 238, 9, COL.w, 'left'); T2(g, '+15', 50, 238, 10, COL.g, 'right'); T2(g, '°C', 54, 238, 8, COL.b, 'left');
    T2(g, 'SAT', 10, 250, 9, COL.w, 'left'); T2(g, '+15', 50, 250, 10, COL.g, 'right'); T2(g, '°C', 54, 250, 8, COL.b, 'left');
    T2(g, 'UTC', 110, 244, 9, COL.w); T2(g, '10 42', 140, 244, 11, COL.g);
    T2(g, 'GW', 186, 244, 9, COL.b); T2(g, '64200', 246, 244, 10, COL.g, 'right');
  }

  /* ---------- sound (Web Audio, created on the first press of the sound button) ---------- */
  function makeSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC(), sr = ctx.sampleRate, out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    const nb = ctx.createBuffer(1, sr * 2, sr), w = nb.getChannelData(0);
    for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
    const flt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
    const gain = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };
    const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.start();
    const apuO = osc('sine', 400), apuG = gain(); apuO.connect(apuG); apuG.connect(out);
    const apuNF = flt('bandpass', 900, 0.8), apuNG = gain(); noise.connect(apuNF); apuNF.connect(apuNG); apuNG.connect(out);
    const engF = flt('lowpass', 300, 0.6), engG = gain(); noise.connect(engF); engF.connect(engG); engG.connect(out);
    const fanO = osc('triangle', 200), fanF = flt('lowpass', 2400, 0.7), fanG = gain(); fanO.connect(fanF); fanF.connect(fanG); fanG.connect(out);
    const rollF = flt('lowpass', 160, 0.8), rollG = gain(); noise.connect(rollF); rollF.connect(rollG); rollG.connect(out);
    const S2 = { ctx, on: false };
    S2.update = (S) => {
      const t = ctx.currentTime, T = (p, v) => p.setTargetAtTime(v, t, 0.12);
      T(out.gain, S2.on ? 0.5 : 0);
      const a = S.apuN / 100; T(apuO.frequency, 300 + 1900 * a); T(apuG.gain, 0.012 * a); T(apuNG.gain, 0.05 * a);
      let n1 = 0, n2 = 0; S.eng.forEach((E) => { n1 += E.n1 / 200; n2 += E.n2 / 200; });
      T(engF.frequency, 150 + 2200 * n1); T(engG.gain, 0.04 * n2 + 0.5 * n1 * n1);
      T(fanO.frequency, 40 + 1400 * n1); T(fanG.gain, 0.05 * Math.min(1, n2 * 2));
      T(rollG.gain, S.air ? 0 : Math.min(0.5, S.v / 60) * 0.6);
    };
    S2.click = () => {
      const s = ctx.createBufferSource(); s.buffer = nb; const f = flt('bandpass', 2600, 1.4), g = ctx.createGain(), t = ctx.currentTime;
      s.connect(f); f.connect(g); g.connect(out);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      s.start(t, Math.random()); s.stop(t + 0.08);
    };
    return S2;
  }

  /* ---------- widget ---------- */
  function mount(host) {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    host.innerHTML =
      '<div class="ck-top">' +
        '<label class="ck-view"><span>มุมมอง</span><select aria-label="เลือกมุมมองในห้องนักบิน">' +
          Object.keys(VIEWS).map((k) => '<option value="' + k + '">' + esc(VIEWS[k].n) + '</option>').join('') + '</select></label>' +
        '<button type="button" class="gb-b" data-a="nd" aria-pressed="false">อ่านจอ ND</button>' +
        '<div class="ck-seg" role="group" aria-label="โหมด"><button type="button" class="on" data-m="learn">สอนทีละขั้น</button><button type="button" data-m="free">เล่นอิสระ</button></div>' +
        '<button type="button" class="gb-b" data-a="snd" aria-pressed="false">เสียง: ปิด</button>' +
        '<button type="button" class="gb-b" data-a="reset">เริ่มใหม่</button>' +
      '</div>' +
      '<div class="ck-stage"><div class="ck-3d"></div><div class="ck-load">กำลังโหลดห้องนักบิน 3D…</div><div class="ck-tip" hidden></div>' +
        '<div class="ck-ndm" hidden>' + ND_PARTS.map((p) => '<button type="button" data-k="' + p.k + '" aria-label="' + esc(p.t) + '">' + p.k + '</button>').join('') + '</div>' +
        '<div class="ck-thr" role="group" aria-label="คันเร่ง"><span>THR</span>' + CTL_BY.thr.pos.map((p, i) => '<button type="button" data-t="' + i + '">' + (i === 2 ? 'FLX' : p) + '</button>').join('') + '</div>' +
        '<div class="ck-done" hidden></div></div>' +
      '<div class="ck-ndl" hidden><p class="ck-ndh">อ่านจอ ND (Navigation Display) · แตะหมายเลขเพื่อดูส่วนนั้นบนจอ<span class="ck-ndw" hidden> · ต้องเปิดไฟและ align ADIRS ก่อน (ขั้น 1–3) จอ ND จึงแสดงครบ</span></p><ol>' +
        ND_PARTS.map((p) => '<li><button type="button" data-k="' + p.k + '"><i>' + p.k + '</i><b>' + esc(p.t) + '</b><span>' + esc(p.d) + '</span></button></li>').join('') + '</ol></div>' +
      '<div class="ck-guide">' +
        '<div class="ck-gh"><b class="ck-n"></b><i class="ck-bar"><i></i></i></div>' +
        '<h4 class="ck-t"></h4><p class="ck-d"></p><p class="ck-st" aria-live="polite"></p>' +
        '<div class="ck-nav"><button type="button" class="gb-b" data-g="prev">◀ ย้อน</button><button type="button" class="gb-b" data-g="show">ทำให้ดู</button><button type="button" class="gb-b on" data-g="next">ถัดไป ▶</button></div>' +
      '</div>' +
      '<p class="ck-free" hidden>โหมดเล่นอิสระ: คลิกสวิตช์ไหนก็ได้ ระบบจะทำงานตามลำดับจริง (ต้องมีไฟก่อน ไฟบนปุ่มถึงจะติด) · ชี้ที่ปุ่มเพื่อดูชื่อ</p>' +
      '<small class="ck-src">ห้องนักบินจำลองแบบเครื่องบินลำตัวแคบ fly-by-wire ออกแบบเองเพื่อการเรียนรู้ ไม่ได้มีครบทุกปุ่มเหมือนของจริง · ลากเพื่อหันมอง ใช้ลูกกลิ้งหรือถ่างนิ้วเพื่อซูม · คลิกสวิตช์ที่มีกรอบเหลืองกะพริบ · เวลา align / สตาร์ต / วิ่งขึ้น ย่อให้สั้นกว่าจริง · ชื่อ waypoint สมมติ</small>';
    const box = host.querySelector('.ck-3d'), load = host.querySelector('.ck-load');
    if (!window.WebGLRenderingContext) { load.textContent = 'อุปกรณ์นี้ไม่รองรับภาพ 3D (WebGL)'; return; }
    loadThree().then((T) => build(T, host, box, load)).catch(() => { load.textContent = 'โหลดภาพ 3D ไม่ได้ ลองต่ออินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่'; });
  }

  function build(T, host, box, load) {
    let S = freshState();
    let rd;
    try { rd = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
    catch (e) { load.textContent = 'อุปกรณ์นี้ไม่รองรับภาพ 3D (WebGL)'; return; }
    const small = Math.min(window.innerWidth || 1024, (window.screen && window.screen.width) || 1024) < 760;
    rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    rd.outputColorSpace = T.SRGBColorSpace;
    rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.08;
    rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false; rd.shadowMap.needsUpdate = true;
    const AN = Math.min(8, rd.capabilities.getMaxAnisotropy());
    const cv = rd.domElement; cv.className = 'ck-cv'; box.appendChild(cv);
    const sc = new T.Scene();
    const HAZE = 0xD5E1EC;
    sc.fog = new T.Fog(HAZE, 250, 6500);
    const cam = new T.PerspectiveCamera(66, 1.6, 0.03, 9000);
    const keep = [];
    const K = (x) => { keep.push(x); return x; };
    const canvasTex = (w, h, data) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = K(new T.CanvasTexture(c)); t.colorSpace = data ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = AN; return { c, g: c.getContext('2d'), t }; };

    /* ---------- shape helpers: rounded boxes (extruded rounded rectangles with a bevel), profiles, rounded tube frames ---------- */
    function rrShape(w, h, r) {
      const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.max(0.0004, Math.min(r, w / 2 - 0.0002, h / 2 - 0.0002));
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    const geoCache = {};
    function rbox(w, h, d, r, bev) {
      const key = [w, h, d, r, bev].join('|'); if (geoCache[key]) return geoCache[key];
      bev = Math.max(0, Math.min(bev == null ? 0.006 : bev, d / 2 - 0.0005, w / 2 - 0.001, h / 2 - 0.001));
      const g = new T.ExtrudeGeometry(rrShape(w - 2 * bev, h - 2 * bev, (r || 0.004) - bev), { depth: Math.max(0.0004, d - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 5 });
      g.translate(0, 0, -(d - 2 * bev) / 2);
      return (geoCache[key] = K(g));
    }
    /* (a, b) profile, extruded c along x: a = forward (-z), b = up (y) */
    const PROF = new T.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1);
    /* (a, b) profile, extruded c along x: a = local y, b = local z (levers standing on a panel) */
    const LEVR = new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
    function extrudeX(shape, len, m, bev) {
      const g = new T.ExtrudeGeometry(shape, { depth: len - 2 * (bev || 0), bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: 2, curveSegments: 10 });
      g.translate(0, 0, -(len - 2 * (bev || 0)) / 2); g.applyMatrix4(m); g.computeVertexNormals(); return K(g);
    }
    /* closed loop of corners -> rounded-corner tube (window frames) */
    function frameLoop(pts, rc, rad, mat, par) {
      const V = pts.map((p) => new T.Vector3(p[0], p[1], p[2])), path = new T.CurvePath(), n = V.length;
      const cut = (a, b) => a.clone().add(b.clone().sub(a).setLength(Math.min(rc, a.distanceTo(b) / 2.2)));
      for (let i = 0; i < n; i++) {
        const p0 = V[(i + n - 1) % n], p1 = V[i], p2 = V[(i + 1) % n], p3 = V[(i + 2) % n];
        const a = cut(p1, p0), b = cut(p1, p2), c2 = cut(p2, p1), d2 = cut(p2, p3);
        path.add(new T.QuadraticBezierCurve3(a, p1, b)); path.add(new T.LineCurve3(b, c2));
        if (i === n - 1) path.add(new T.QuadraticBezierCurve3(c2, p2, d2));
      }
      const m = new T.Mesh(K(new T.TubeGeometry(path, 96, rad, 10, true)), mat); par.add(m); return m;
    }
    /* knurled knob: alternating ridges round a cylinder */
    function knurl(r0, r1, h, n) {
      const g = new T.CylinderGeometry(r0, r1, h, n * 2, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-6) continue; const f = 1 + 0.07 * Math.sign(Math.cos(Math.atan2(z, x) * n) || 1); p.setX(i, x * f); p.setZ(i, z * f); }
      g.computeVertexNormals(); g.rotateX(Math.PI / 2); return K(g);
    }

    /* ---------- surfaces: procedural roughness grain, carpet ---------- */
    const grain = canvasTex(256, 256, true);
    { const g = grain.g, im = g.createImageData(256, 256), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = 168 + Math.random() * 46 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(im, 0, 0); }
    grain.t.wrapS = grain.t.wrapT = T.RepeatWrapping; grain.t.repeat.set(4, 4);
    const carpet = canvasTex(128, 128);
    { const g = carpet.g; g.fillStyle = '#2B3038'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2400; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(18,20,24,.5)' : 'rgba(70,76,86,.35)'; g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); } }
    carpet.t.wrapS = carpet.t.wrapT = T.RepeatWrapping; carpet.t.repeat.set(6, 6);
    const std = (col, r, m, extra) => K(new T.MeshStandardMaterial(Object.assign({ color: col, roughness: r == null ? 0.8 : r, metalness: m || 0.05, roughnessMap: grain.t }, extra || {})));
    const M = {
      dark: std(0x2C3036, 0.75), shell: std(0xA3AAB2, 0.85), post: std(0x9EA6AF, 0.7, 0.05), liner: std(0xB4BBC4, 0.9), floor: std(0xFFFFFF, 1, 0, { map: carpet.t }),
      knob: std(0x1B1E23, 0.55, 0.15), metal: std(0xB4BCC6, 0.32, 0.75), seat: std(0x3A4049, 0.95), leather: std(0x3A3F48, 0.6),
      bez: std(0x15181C, 0.45, 0.2), panel: std(0x6A747F, 0.8), frame: std(0x8E98A4, 0.6, 0.1), white: std(0xE6EAEE, 0.5), red: std(0x9E2A2A, 0.5)
    };
    const hit = K(new T.MeshBasicMaterial({ visible: false }));
    const glassM = K(new T.MeshPhysicalMaterial({ color: 0xBFD6EA, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.08, depthWrite: false }));
    const boxM = (w, h, d, mat, x, y, z, par) => { const m = new T.Mesh(K(new T.BoxGeometry(w, h, d)), mat); m.position.set(x || 0, y || 0, z || 0); (par || sc).add(m); return m; };
    const rboxM = (w, h, d, r, mat, x, y, z, par, bev) => { const m = new T.Mesh(rbox(w, h, d, r, bev), mat); m.position.set(x || 0, y || 0, z || 0); (par || sc).add(m); return m; };

    /* ---------- outside: gradient sky, hazy hills, grass, textured runway with markings, taxiway, a few hangars ---------- */
    const world = new T.Group(); sc.add(world);
    const GY = -2.6;
    const sky = canvasTex(8, 512);
    { const gr = sky.g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2E66B8'); gr.addColorStop(0.3, '#5B93D6'); gr.addColorStop(0.46, '#A9CAEA'); gr.addColorStop(0.5, '#DCE7F0'); gr.addColorStop(0.515, '#C9D3CF'); gr.addColorStop(0.6, '#8D9C83'); gr.addColorStop(1, '#5E6D52'); sky.g.fillStyle = gr; sky.g.fillRect(0, 0, 8, 512); }
    const dome = new T.Mesh(K(new T.SphereGeometry(7000, 32, 16)), K(new T.MeshBasicMaterial({ map: sky.t, side: T.BackSide, fog: false, depthWrite: false })));
    dome.renderOrder = -1; sc.add(dome);
    const hills = canvasTex(1024, 128);
    { const g = hills.g;
      [['#A3B4C4', 70, 0.8], ['#8E9F9C', 92, 1.6]].forEach(([col, base, f]) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(0, 128);
        for (let x = 0; x <= 1024; x += 8) g.lineTo(x, base - 26 * Math.sin(x / 1024 * Math.PI * 2 * f * 3 + base) * Math.sin(x / 1024 * Math.PI * 2 * 5 * f) - 10 * Math.sin(x / 37));
        g.lineTo(1024, 128); g.closePath(); g.fill();
      }); }
    hills.t.wrapS = T.RepeatWrapping; hills.t.repeat.set(3, 1);
    const ring = new T.Mesh(K(new T.CylinderGeometry(4600, 4600, 300, 64, 1, true)), K(new T.MeshBasicMaterial({ map: hills.t, transparent: true, side: T.BackSide, depthWrite: false })));
    ring.position.y = GY + 120; world.add(ring);
    const grassT = canvasTex(256, 256);
    { const g = grassT.g; g.fillStyle = '#6E8A4C'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 60; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 10 + Math.random() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); const c = Math.random() < 0.5 ? '96,122,64' : '132,150,88'; gr.addColorStop(0, 'rgba(' + c + ',.55)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 2200; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(80,104,54,.5)' : 'rgba(150,166,100,.35)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1); } }
    grassT.t.wrapS = grassT.t.wrapT = T.RepeatWrapping; grassT.t.repeat.set(240, 240);
    const grass = new T.Mesh(K(new T.PlaneGeometry(12000, 12000)), K(new T.MeshStandardMaterial({ map: grassT.t, roughness: 1 })));
    grass.rotation.x = -Math.PI / 2; grass.position.y = GY; world.add(grass);
    const rwy = new T.Group(); world.add(rwy);
    const RL = 4200, TH = 95;   // runway length, threshold 95 m behind the eye (z grows towards the tail)
    const mown = new T.Mesh(K(new T.PlaneGeometry(150, RL + 300)), K(new T.MeshStandardMaterial({ color: 0x8FA866, roughness: 1, transparent: true, opacity: 0.35, depthWrite: false })));
    mown.rotation.x = -Math.PI / 2; mown.position.set(0, GY + 0.01, TH - RL / 2); rwy.add(mown);
    /* base asphalt: edge lines + dashed centre line, repeats every 50 m */
    const rwyT = canvasTex(256, 512);
    { const g = rwyT.g; g.fillStyle = '#4A4E54'; g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 5000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? 'rgba(28,30,34,' + (0.2 + v * 0.4).toFixed(2) + ')' : 'rgba(120,124,130,' + ((v - 0.5) * 0.35).toFixed(2) + ')'; g.fillRect(Math.random() * 256, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      g.fillStyle = 'rgba(30,32,36,.25)'; g.fillRect(96, 0, 64, 512);
      g.fillStyle = '#ECEEF0'; g.fillRect(5, 0, 5, 512); g.fillRect(246, 0, 5, 512); g.fillRect(125, 0, 6, 307); }
    rwyT.t.wrapT = T.RepeatWrapping; rwyT.t.repeat.set(1, RL / 50);
    const strip = new T.Mesh(K(new T.PlaneGeometry(45, RL)), K(new T.MeshStandardMaterial({ map: rwyT.t, roughness: 0.92 })));
    strip.rotation.x = -Math.PI / 2; strip.position.set(0, GY + 0.03, TH - RL / 2); rwy.add(strip);
    /* markings for the first 1000 m: threshold bars, designator, touchdown zone, aiming point, rubber marks */
    const mk = canvasTex(256, 2048);
    { const g = mk.g, X = (m) => 128 + m * 256 / 45, Y = (d) => 2048 * (1 - d / 1000), sy = 2.048;
      g.clearRect(0, 0, 256, 2048);
      g.fillStyle = 'rgba(22,22,24,.35)'; [[-3.5, 1.6], [2.2, 1.6]].forEach(([x, w]) => g.fillRect(X(x), Y(950), w * 256 / 45, 700 * sy));
      g.fillStyle = '#EEF0F2';
      for (let i = 0; i < 8; i++) [-1, 1].forEach((s) => { const x = s * (3 + i * 2.35); g.fillRect(X(x) - 5, Y(36), 9, 30 * sy); });
      g.save(); g.translate(X(0), Y(70)); g.scale(1, 2.6); g.font = '700 54px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('09', 0, 0); g.restore();
      [[150, 3], [450, 2], [600, 2], [750, 1], [900, 1]].forEach(([d, n]) => [-1, 1].forEach((s) => { for (let k = 0; k < n; k++) g.fillRect(X(s * (6 + k * 2.6)) - 5, Y(d + 22), 10, 22 * sy); }));
      [-1, 1].forEach((s) => g.fillRect(X(s * 8.5) - 14, Y(345), 28, 45 * sy)); }
    const marks = new T.Mesh(K(new T.PlaneGeometry(45, 1000)), K(new T.MeshStandardMaterial({ map: mk.t, transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
    marks.rotation.x = -Math.PI / 2; marks.position.set(0, GY + 0.04, TH - 500); rwy.add(marks);
    /* parallel taxiway with links, yellow centre line */
    const twT = canvasTex(64, 256);
    { const g = twT.g; g.fillStyle = '#55595F'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(30,32,36,.3)'; g.fillRect(Math.random() * 64, Math.random() * 256, 1.5, 1.5); } g.fillStyle = '#E2B53A'; g.fillRect(31, 0, 2, 256); }
    twT.t.wrapT = T.RepeatWrapping; twT.t.repeat.set(1, RL / 40);
    const twM = K(new T.MeshStandardMaterial({ map: twT.t, roughness: 0.95 }));
    const tw = new T.Mesh(K(new T.PlaneGeometry(23, RL)), twM); tw.rotation.x = -Math.PI / 2; tw.position.set(150, GY + 0.02, TH - RL / 2); rwy.add(tw);
    [60, -1400, -2900].forEach((z) => { const l = new T.Mesh(K(new T.PlaneGeometry(130, 23)), K(new T.MeshStandardMaterial({ color: 0x55595F, roughness: 0.95 }))); l.rotation.x = -Math.PI / 2; l.position.set(85, GY + 0.025, z); rwy.add(l); });
    const lights = new T.InstancedMesh(K(new T.SphereGeometry(0.28, 6, 4)), K(new T.MeshBasicMaterial({ color: 0xFFF3C4, fog: false })), 140), mtx = new T.Matrix4();
    for (let i = 0; i < 70; i++) [-23.5, 23.5].forEach((x, j) => { mtx.makeTranslation(x, GY + 0.3, TH + 5 - i * 60); lights.setMatrixAt(i * 2 + j, mtx); });
    rwy.add(lights);
    const blue = new T.InstancedMesh(K(new T.SphereGeometry(0.22, 6, 4)), K(new T.MeshBasicMaterial({ color: 0x4F7BFF, fog: false })), 140);
    for (let i = 0; i < 70; i++) [138, 162].forEach((x, j) => { mtx.makeTranslation(x, GY + 0.25, TH - i * 60); blue.setMatrixAt(i * 2 + j, mtx); });
    rwy.add(blue);
    { const hM = std(0xC9CED4, 0.8), rM = std(0x8D96A0, 0.7);
      [[420, -600, 90, 22, 60], [540, -760, 70, 18, 50], [380, -980, 140, 16, 40], [-520, -1800, 120, 24, 70]].forEach(([x, z, w, h, d]) => {
        rboxM(w, h, d, 2, hM, x, GY + h / 2, z, world, 0); const roof = rboxM(w + 2, 2, d + 2, 1, rM, x, GY + h + 1, z, world, 0); roof.castShadow = false; }); }

    /* ---------- light: sky + sun environment (PMREM), warm sun through the windscreen with soft shadows, cool fill, flood ---------- */
    { const envSc = new T.Scene();
      envSc.add(new T.Mesh(K(new T.SphereGeometry(50, 32, 16)), K(new T.MeshBasicMaterial({ map: sky.t, side: T.BackSide, color: 0x968F86 }))));
      const disc = new T.Mesh(K(new T.SphereGeometry(3.2, 16, 8)), K(new T.MeshBasicMaterial({ color: new T.Color(9, 8.2, 7) }))); disc.position.set(-14, 26, -36); envSc.add(disc);
      const pm = new T.PMREMGenerator(rd), rt = pm.fromScene(envSc, 0.035); pm.dispose(); K(rt); sc.environment = rt.texture; }
    sc.add(new T.HemisphereLight(0xEDEFF2, 0x55585C, 0.6));
    const sun = new T.DirectionalLight(0xFFEBD2, 2.6); sun.position.set(-1.8, 5.2, -5.2); sun.target.position.set(0, 0.9, -0.4); sc.add(sun); sc.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 2, far: 12 }); sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.012; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
    const fillL = new T.DirectionalLight(0xBFD2EA, 0.35); fillL.position.set(1, 1.2, 2.5); sc.add(fillL);
    const flood = new T.DirectionalLight(0xFFF0DC, 1.05); flood.position.set(-0.3, -1, 0.8); sc.add(flood);   // flood light under the glareshield / overhead

    /* ---------- cockpit shell ---------- */
    const pit = new T.Group(); sc.add(pit);
    { const fl = rboxM(2.6, 0.03, 2.4, 0.02, M.floor, 0, -0.005, -0.2, pit, 0.005); fl.userData.floor = 1; }
    /* glareshield: one curved profile across the deck, a soft rounded lip over the FCU */
    { const s = new T.Shape(); s.moveTo(0.8, 0.985); s.lineTo(0.8, 1.112); s.quadraticCurveTo(0.8, 1.146, 0.834, 1.148); s.lineTo(0.98, 1.143);
      s.quadraticCurveTo(1.1, 1.14, 1.135, 1.118); s.lineTo(1.15, 1.09); s.lineTo(1.15, 0.985); s.lineTo(0.8, 0.985);
      pit.add(new T.Mesh(extrudeX(s, 2.26, PROF, 0.012), M.dark)); }
    rboxM(2.1, 0.46, 0.06, 0.03, M.dark, 0, 0.28, -0.86, pit);                     // knee panel
    /* pedestal body with rounded edges, side consoles, walls */
    rboxM(0.46, 0.46, 0.95, 0.04, M.dark, 0, 0.23, -0.32, pit, 0.012);
    /* windscreen + side windows: rounded tube frames (they form the posts) and faint glass */
    const WS = { yb: 1.13, yt: 1.635, zbC: -1.17, zbS: -1.07, ztC: -0.9, ztS: -0.84 };
    [-1, 1].forEach((s) => {
      const L = [[s * 0.03, WS.yb, WS.zbC], [s * 1.065, WS.yb, WS.zbS], [s * 1.0, WS.yt, WS.ztS], [s * 0.03, WS.yt, WS.ztC]];
      frameLoop(L, 0.06, 0.04, M.post, pit);
      const gl = new T.Mesh(K(new T.BufferGeometry().setFromPoints([L[0], L[1], L[2], L[0], L[2], L[3]].map((p) => new T.Vector3(p[0], p[1], p[2])))), glassM); gl.geometry.computeVertexNormals(); gl.userData.noSh = 1; pit.add(gl);
      /* side windows: front (sliding) and rear pane on the side wall */
      [[-0.96, -0.36], [-0.3, 0.34]].forEach(([z0, z1]) => frameLoop([[s * 1.16, 1.07, z0], [s * 1.16, 1.07, z1], [s * 1.15, 1.58, z1 - 0.02], [s * 1.15, 1.58, z0 + 0.06]], 0.06, 0.034, M.post, pit));
      rboxM(0.1, 1.07, 1.95, 0.04, M.shell, s * 1.21, 0.535, -0.05, pit);          // wall under the side windows
      rboxM(0.1, 0.4, 1.95, 0.04, M.liner, s * 1.2, 1.78, -0.05, pit);             // wall above
      rboxM(0.12, 0.08, 1.9, 0.03, M.frame, s * 1.18, 1.03, -0.05, pit);           // sill
      rboxM(0.3, 0.1, 0.9, 0.035, M.panel, s * 1.0, 0.66, -0.2, pit, 0.01);        // side console
      rboxM(0.26, 0.012, 0.36, 0.01, M.leather, s * 1.0, 0.716, 0.06, pit, 0.004); // arm-rest pad
      /* sidestick: bellows boot, shaft, shaped grip leaning back, thumb button */
      const stick = new T.Group(); stick.position.set(s * 1.0, 0.711, -0.02); pit.add(stick);
      const boot = []; for (let i = 0; i <= 8; i++) boot.push(new T.Vector2(0.024 - i * 0.0012 + (i % 2 ? 0.003 : 0), i * 0.0035));
      stick.add(new T.Mesh(K(new T.LatheGeometry(boot, 20)), M.knob));
      const sh = new T.Mesh(K(new T.CylinderGeometry(0.007, 0.009, 0.05, 12)), M.metal); sh.position.y = 0.05; stick.add(sh);
      const gp = [[0, 0], [0.017, 0.004], [0.019, 0.03], [0.022, 0.065], [0.021, 0.095], [0.016, 0.115], [0.008, 0.124], [0, 0.126]].map((p) => new T.Vector2(p[0], p[1]));
      const grip = new T.Mesh(K(new T.LatheGeometry(gp, 24)), M.leather); grip.position.y = 0.07; grip.rotation.x = 0.22; grip.rotation.z = -s * 0.08; grip.scale.set(1, 1, 1.18); stick.add(grip);
      const btn = new T.Mesh(K(new T.CylinderGeometry(0.006, 0.006, 0.006, 12)), M.red); btn.position.set(0, 0.125, 0.03); btn.rotation.x = 0.6; grip.add(btn);
      /* seats: cushion, curved back, headrest, arm rests */
      const seat = new T.Group(); seat.position.set(s * 0.55, 0, 0.5); pit.add(seat);
      rboxM(0.5, 0.11, 0.5, 0.05, M.seat, 0, 0.47, 0, seat, 0.03);
      const bk = rboxM(0.52, 0.66, 0.13, 0.08, M.seat, 0, 0.86, 0.25, seat, 0.04); bk.rotation.x = -0.14;
      const hr = rboxM(0.32, 0.17, 0.11, 0.06, M.seat, 0, 1.3, 0.31, seat, 0.03); hr.rotation.x = -0.14;
      [-1, 1].forEach((k) => rboxM(0.06, 0.05, 0.36, 0.02, M.leather, k * 0.29, 0.69, 0.02, seat, 0.01));
      rboxM(0.12, 0.42, 0.12, 0.03, M.dark, 0, 0.21, 0.02, seat, 0.01);
      /* window-side posts behind the rear side window */
      const sp = rboxM(0.07, 0.75, 0.09, 0.03, M.frame, s * 1.16, 1.35, 0.42, pit); sp.rotation.x = -0.25;
    });
    /* brow above the windscreen up to the roof, the roof liner, overhead housing */
    { const b = rboxM(2.36, 0.4, 0.04, 0.02, M.liner, 0, 1.79, -0.73, pit); b.rotation.x = 0.66; }
    rboxM(2.5, 0.04, 1.62, 0.02, M.liner, 0, 1.97, 0.12, pit);
    rboxM(2.32, 0.07, 0.1, 0.03, M.frame, 0, 1.645, -0.865, pit);                   // windscreen top rail

    /* ---------- panels: a canvas face with painted labels; controls sit on the local xy plane, +z out.
       Each face has a second, half-size canvas with only the lettering: it is the emissive map, so the legends
       glow like real integral panel lighting once there is electrical power. ---------- */
    const P = {}, litMats = [];
    function panel(key, w, h, pos, rx, ppm, depth, col) {
      const g = new T.Group(); g.position.set(pos[0], pos[1], pos[2]); g.rotation.x = rx; pit.add(g);
      const ct = canvasTex(Math.round(w * ppm), Math.round(h * ppm)), lt = canvasTex(Math.round(w * ppm / 2), Math.round(h * ppm / 2));
      lt.g.setTransform(0.5, 0, 0, 0.5, 0, 0);
      const mat = K(new T.MeshStandardMaterial({ map: ct.t, roughness: 1, roughnessMap: grain.t, metalness: 0.04, emissive: 0xFFF2DE, emissiveMap: lt.t, emissiveIntensity: 0 }));
      litMats.push(mat);
      const face = new T.Mesh(K(new T.PlaneGeometry(w, h)), mat); face.position.z = 0.0006; g.add(face);
      const back = new T.Mesh(rbox(w + 0.016, h + 0.016, depth, 0.012, 0.006), M.dark); back.position.z = -depth / 2; g.add(back);
      P[key] = { key, g, w, h, ppm, ct, lt, col: col || '#6C7884', X: (x) => (x + w / 2) * ppm, Y: (y) => (h / 2 - y) * ppm, S: (m) => m * ppm };
      return P[key];
    }
    const dirty = (p) => { p.ct.t.needsUpdate = true; p.lt.t.needsUpdate = true; };
    panel('ovh', 1.1, 0.8, [0, 1.76, -0.2], 1.25, 1800, 0.08);
    rboxM(1.24, 0.92, 0.1, 0.04, M.liner, 0, 0, -0.07, P.ovh.g, 0.02);            // overhead housing in the roof
    panel('ped', 0.44, 0.9, [0, 0.5, -0.34], -1.32, 1500, 0.3);
    panel('mip', 2.1, 0.48, [0, 0.77, -0.87], -0.12, 800, 0.05);
    panel('fcu', 0.9, 0.11, [0, 1.06, -0.786], 0, 1700, 0.02, '#3A424C');
    panel('efl', 0.26, 0.11, [-0.72, 1.06, -0.786], 0, 1200, 0.02, '#3A424C');
    panel('efr', 0.26, 0.11, [0.72, 1.06, -0.786], 0, 1200, 0.02, '#3A424C');
    /* text on a panel; white / lit colours also go on the glow layer (grey = unlit legend) */
    const PT = (p, s, x, y, size, col, al) => {
      col = col || '#F2F5F8';
      [p.ct.g].concat(col === '#5D6774' ? [] : [p.lt.g]).forEach((g) => { g.font = '700 ' + Math.round(p.S(size)) + 'px Arial, sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, p.X(x), p.Y(y)); });
    };
    const shade = (hex, d) => { const n = parseInt(hex.slice(1), 16), f = (v) => clamp(v + d, 0, 255); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; };
    function paintBase(p) {
      const g = p.ct.g, W = p.ct.c.width, H = p.ct.c.height;
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, shade(p.col, 6)); gr.addColorStop(1, shade(p.col, -12)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      /* soft darkening at the edges and, on the main panel, under the glareshield overhang (cheap ambient occlusion) */
      const e = Math.min(W, H) * 0.06;
      [[0, 0, e, 0, 0, 0, e, H], [W, 0, W - e, 0, W - e, 0, e, H], [0, 0, 0, e, 0, 0, W, e], [0, H, 0, H - e, 0, H - e, W, e]].forEach(([x0, y0, x1, y1, rx, ry, rw, rh]) => {
        const lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, 'rgba(10,14,20,.32)'); lg.addColorStop(1, 'rgba(10,14,20,0)'); g.fillStyle = lg; g.fillRect(rx, ry, rw, rh);
      });
      if (p.key === 'mip') { const lg = g.createLinearGradient(0, 0, 0, H * 0.3); lg.addColorStop(0, 'rgba(6,8,12,.5)'); lg.addColorStop(1, 'rgba(6,8,12,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H * 0.3); }
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
      const sr = Math.max(4, Math.round(p.S(0.0045)));
      for (let i = 0; i < 4; i++) { const x = i % 2 ? W - sr * 3 : sr * 3, y = i < 2 ? sr * 3 : H - sr * 3; g.fillStyle = '#9AA4B0'; g.beginPath(); g.arc(x, y, sr, 0, 7); g.fill(); L2(g, x - sr * 0.6, y - sr * 0.6, x + sr * 0.6, y + sr * 0.6, '#4A535E', Math.max(1.5, sr * 0.3)); }
      const lg = p.lt.g; lg.fillStyle = '#000'; lg.fillRect(0, 0, W, H);
    }
    function paintSections(p) {
      const g = p.ct.g;
      SECT.filter((s) => s[0] === p.key).forEach((s) => {
        g.strokeStyle = 'rgba(242,245,248,.85)'; g.lineWidth = p.S(0.0018);
        const x0 = p.X(s[1]), x1 = p.X(s[3]), y0 = p.Y(s[4]), y1 = p.Y(s[2]);
        g.strokeRect(x0, y0, x1 - x0, y1 - y0);
        if (s[5]) { g.font = '700 ' + Math.round(p.S(0.017)) + 'px Arial, sans-serif'; const w2 = g.measureText(s[5]).width + p.S(0.014); g.fillStyle = p.col; g.fillRect((x0 + x1) / 2 - w2 / 2, y0 - p.S(0.012), w2, p.S(0.024)); PT(p, s[5], (s[1] + s[3]) / 2, s[4], 0.017); }
      });
    }

    /* ---------- controls ---------- */
    const CT = {}, clickables = [];
    const ringT = canvasTex(128, 128);
    { const g = ringT.g; g.shadowColor = '#FFD54A'; g.shadowBlur = 14; g.strokeStyle = '#FFE27A'; g.lineWidth = 9; g.beginPath(); if (g.roundRect) g.roundRect(16, 16, 96, 96, 18); else g.rect(16, 16, 96, 96); g.stroke(); }
    const ringM = K(new T.MeshBasicMaterial({ map: ringT.t, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    const ringG = K(new T.PlaneGeometry(1, 1));
    const slotM = std(0x0A0C0F, 1);
    const knurlS = knurl(0.0135, 0.0165, 0.016, 18), knurlF = knurl(0.0135, 0.0145, 0.018, 22), knurlE = knurl(0.011, 0.012, 0.014, 16);
    /* lever profiles: an arm that rises from the slot and curves back towards the pilot */
    const armShape = (() => { const s = new T.Shape(); s.moveTo(-0.0065, 0); s.lineTo(0.0065, 0); s.quadraticCurveTo(0.008, 0.045, -0.006, 0.072); s.lineTo(-0.018, 0.072); s.quadraticCurveTo(-0.005, 0.045, -0.0065, 0); return s; })();
    const armG = extrudeX(armShape, 0.012, LEVR, 0.0015);
    function pbFace(o) {
      const g = o.face.g, d = o.d, v = S.c[d.id], pw = dcOn(S);
      g.fillStyle = '#121519'; g.fillRect(0, 0, 128, 128);
      const sh = g.createLinearGradient(0, 0, 0, 128); sh.addColorStop(0, 'rgba(255,255,255,.07)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = '#262A31'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 64); g.lineTo(118, 64); g.stroke();
      let U = { t: 'FAULT', c: COL.a, on: false }, Lw = null;
      if (d.leg === 'off') Lw = { t: 'OFF', c: COL.w, on: v === 0 };
      else if (d.leg === 'on') Lw = { t: 'ON', c: COL.b, on: v === 1 };
      else if (d.leg === 'start') { U = { t: 'AVAIL', c: COL.g, on: S.apuAv }; Lw = { t: 'ON', c: COL.b, on: v === 1 && !S.apuAv }; }
      [[U, 36], [Lw, 94]].forEach(([q, y]) => {
        if (!q) return;
        g.font = '700 32px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const lit = q.on && pw;
        if (lit) { g.shadowColor = q.c; g.shadowBlur = 18; g.fillStyle = q.c; } else { g.shadowBlur = 0; g.fillStyle = '#30353D'; }
        g.fillText(q.t, 64, y, 108);
        if (lit && q.t === 'OFF') { g.strokeStyle = q.c; g.lineWidth = 3; g.strokeRect(24, y - 19, 80, 38); }
        g.shadowBlur = 0;
      });
      o.face.t.needsUpdate = true;
    }
    function addCtl(d) {
      const p = P[d.p], root = new T.Group(); root.position.set(d.x, d.y, 0); p.g.add(root);
      const o = { d, root, fp: [0.05, 0.05], top: 0.03 };
      const mark = (m) => { m.userData.id = d.id; clickables.push(m); return m; };
      if (d.k === 'pb') {
        o.face = canvasTex(128, 128);
        const faceM = K(new T.MeshStandardMaterial({ map: o.face.t, emissive: 0xFFFFFF, emissiveMap: o.face.t, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0 }));
        rboxM(0.048, 0.048, 0.006, 0.006, M.bez, 0, 0, 0.003, root, 0.002);              // bezel ring on the panel
        const b = new T.Group(); b.position.z = 0.008; root.add(b);
        b.add(mark(new T.Mesh(rbox(0.04, 0.04, 0.014, 0.005, 0.002), M.bez)));
        const f = new T.Mesh(K(new T.PlaneGeometry(0.035, 0.035)), faceM); f.position.z = 0.0072; b.add(mark(f));
        o.btn = b; o.fp = [0.05, 0.05]; o.top = 0.018;
        PT(p, d.lab || d.n, d.x, d.y + 0.038, d.lab ? 0.013 : 0.0122);
      } else if (d.k === 'tg') {
        const big = d.big ? 1.5 : 1;
        const base = new T.Mesh(K(new T.CylinderGeometry(0.009 * big, 0.0105 * big, 0.006, 20)), M.metal); base.rotation.x = Math.PI / 2; base.position.z = 0.003; root.add(base);
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const lev = new T.Mesh(K(new T.CylinderGeometry(0.0026 * big, 0.0036 * big, 0.03 * big, 12)), d.big ? M.knob : M.metal); lev.rotation.x = Math.PI / 2; lev.position.z = 0.016 * big; piv.add(lev);
        const tip = d.big ? new T.Mesh(rbox(0.024, 0.014, 0.02, 0.005, 0.003), M.knob) : new T.Mesh(K(new T.SphereGeometry(0.0058, 14, 10)), M.metal); tip.position.z = 0.032 * big; piv.add(tip);
        if (d.big) [-1, 1].forEach((k) => rboxM(0.004, 0.05, 0.03, 0.002, M.dark, k * 0.022, 0, 0.015, root, 0.001));   // guard ribs either side
        const hb = new T.Mesh(K(new T.BoxGeometry(0.045, 0.06, 0.05)), hit); hb.position.z = 0.02; root.add(mark(hb));
        o.fp = [0.05, 0.065]; o.top = 0.03 * big;
        PT(p, d.lab || d.n, d.x, d.y + 0.047, d.big ? 0.0135 : 0.0122);
        const n = d.pos.length; d.pos.forEach((s, i) => PT(p, s, d.x + 0.015 * big, d.y + (i - (n - 1) / 2) * 0.021, 0.0105, '#F2F5F8', 'left'));
      } else if (d.k === 'kn') {
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const kb = new T.Mesh(knurlS, M.knob); kb.position.z = 0.008; piv.add(mark(kb));
        const bar = new T.Mesh(rbox(0.008, 0.032, 0.01, 0.003, 0.002), M.knob); bar.position.z = 0.019; piv.add(mark(bar));
        const ln = new T.Mesh(K(new T.PlaneGeometry(0.0018, 0.013)), K(new T.MeshBasicMaterial({ color: 0xF2F5F8 }))); ln.position.set(0, 0.0085, 0.0242); piv.add(ln);
        o.fp = [0.05, 0.05]; o.top = 0.025;
        PT(p, d.n, d.x, d.y + 0.047, 0.0122);
        d.pos.forEach((s, i) => { const a = d.ang[i]; PT(p, s, d.x - Math.sin(a) * 0.032, d.y + Math.cos(a) * 0.032, 0.0098); });
      } else if (d.k === 'fk') {
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const kb = new T.Mesh(knurlF, M.knob); kb.position.z = 0.009; piv.add(mark(kb));
        const cap = new T.Mesh(K(new T.CylinderGeometry(0.0095, 0.011, 0.004, 24)), M.metal); cap.rotation.x = Math.PI / 2; cap.position.z = 0.0195; piv.add(mark(cap));
        const dot = new T.Mesh(K(new T.PlaneGeometry(0.0016, 0.006)), K(new T.MeshBasicMaterial({ color: 0xF2F5F8 }))); dot.position.set(0, 0.0115, 0.0182); piv.add(dot);
        o.fp = [0.04, 0.04]; o.top = 0.02; o.ang = 0;
      } else if (d.id === 'thr') {
        [-0.05, 0.05].forEach((x) => { const slot = new T.Mesh(rbox(0.013, 0.32, 0.004, 0.006, 0.001), slotM); slot.position.set(x, 0.2, 0.001); p.g.add(slot); });
        o.mov = root; root.position.y = d.ys[0];
        [-0.05, 0.05].forEach((x, j) => {
          const arm = new T.Mesh(armG, M.metal); arm.position.x = x; root.add(mark(arm));
          const grip = new T.Mesh(rbox(0.05, 0.03, 0.03, 0.011, 0.006), M.knob); grip.position.set(x, -0.012, 0.082); root.add(mark(grip));
          const pad2 = new T.Mesh(rbox(0.036, 0.016, 0.004, 0.006, 0.0015), M.metal); pad2.position.set(x, -0.012, 0.0985); root.add(pad2);
          const ath = new T.Mesh(K(new T.CylinderGeometry(0.0045, 0.0045, 0.005, 14)), M.red); ath.rotation.z = Math.PI / 2; ath.position.set(x + (j ? -0.027 : 0.027), -0.012, 0.084); root.add(ath);
        });
        o.fp = [0.16, 0.05]; o.top = 0.1;
        d.pos.forEach((s, i) => { PT(p, s, -0.093, d.ys[i], 0.0115, '#F2F5F8', 'right'); L2(p.ct.g, p.X(-0.088), p.Y(d.ys[i]), p.X(-0.064), p.Y(d.ys[i]), '#F2F5F8', 2.5); });
        PT(p, 'THR', 0, 0.395, 0.015); PT(p, '1', -0.05, 0.03, 0.014); PT(p, '2', 0.05, 0.03, 0.014);
      } else if (d.id === 'flap') {
        const slot = new T.Mesh(rbox(0.011, 0.24, 0.004, 0.005, 0.001), slotM); slot.position.set(d.x, 0.23, 0.001); p.g.add(slot);
        o.mov = root; root.position.y = d.ys[0];
        const stem = new T.Mesh(K(new T.CylinderGeometry(0.0045, 0.0055, 0.05, 12)), M.metal); stem.rotation.x = Math.PI / 2; stem.position.z = 0.025; root.add(mark(stem));
        /* flap handle: a small wing-section block, light grey */
        const af = new T.Shape(); af.moveTo(-0.012, 0); af.quadraticCurveTo(-0.012, 0.012, 0, 0.011); af.quadraticCurveTo(0.014, 0.008, 0.016, 0); af.quadraticCurveTo(0.012, -0.006, 0, -0.007); af.quadraticCurveTo(-0.012, -0.007, -0.012, 0);
        const grip = new T.Mesh(extrudeX(af, 0.058, LEVR, 0.002), M.white); grip.position.z = 0.056; root.add(mark(grip));
        o.fp = [0.07, 0.04]; o.top = 0.07;
        d.pos.forEach((s, i) => PT(p, s, d.x + 0.037, d.ys[i], 0.0115, '#F2F5F8', 'left'));
        PT(p, 'FLAPS', d.x, 0.375, 0.014);
      } else if (d.id === 'splr') {
        const slot = new T.Mesh(rbox(0.011, 0.17, 0.004, 0.005, 0.001), slotM); slot.position.set(d.x, 0.24, 0.001); p.g.add(slot);
        o.mov = root;
        const stem = new T.Mesh(K(new T.CylinderGeometry(0.004, 0.005, 0.04, 10)), M.metal); stem.rotation.x = Math.PI / 2; stem.position.z = 0.02; root.add(mark(stem));
        const grip = new T.Mesh(rbox(0.04, 0.016, 0.018, 0.006, 0.003), M.knob); grip.position.z = 0.045; root.add(mark(grip));
        o.lift = grip; o.fp = [0.05, 0.04]; o.top = 0.06;
        PT(p, 'SPEED BRAKE', d.x, 0.375, 0.0115); PT(p, 'RET', d.x - 0.03, 0.3, 0.0105, '#F2F5F8', 'right'); PT(p, 'ARM', d.x - 0.03, 0.27, 0.0105, '#F2F5F8', 'right');
      } else if (d.id === 'gear') {
        const slot = new T.Mesh(rbox(0.012, 0.09, 0.004, 0.005, 0.001), slotM); slot.position.set(d.x, -0.095, 0.001); p.g.add(slot);
        o.mov = root; root.position.y = d.ys[0];
        const stem = new T.Mesh(K(new T.CylinderGeometry(0.005, 0.006, 0.06, 12)), M.metal); stem.rotation.x = Math.PI / 2; stem.position.z = 0.03; root.add(mark(stem));
        const wh = new T.Mesh(K(new T.CylinderGeometry(0.019, 0.019, 0.014, 24)), M.white); wh.rotation.z = Math.PI / 2; wh.position.z = 0.064; root.add(mark(wh));
        const tyre = new T.Mesh(K(new T.TorusGeometry(0.0185, 0.003, 8, 24)), M.knob); tyre.rotation.y = Math.PI / 2; tyre.position.z = 0.064; root.add(tyre);
        o.fp = [0.06, 0.06]; o.top = 0.08;
        PT(p, 'UP', d.x + 0.03, d.ys[1], 0.012, '#F2F5F8', 'left'); PT(p, 'DOWN', d.x + 0.03, d.ys[0], 0.012, '#F2F5F8', 'left');
      }
      const ring = new T.Mesh(ringG, ringM); ring.scale.set(o.fp[0] * 1.5, o.fp[1] * 1.5, 1); ring.position.z = o.top + 0.004; ring.renderOrder = 10; ring.visible = false; ring.userData.noSh = 1;
      (o.mov || root).add(ring); o.ring = ring;
      CT[d.id] = o;
    }
    ['ovh', 'ped', 'fcu', 'mip', 'efl', 'efr'].forEach((k) => paintBase(P[k]));
    CTL.forEach(addCtl);
    ['ovh', 'ped'].forEach((k) => paintSections(P[k]));
    [['L TK', -0.1], ['CTR TK', 0], ['R TK', 0.1]].forEach(([s, x]) => PT(P.ovh, s, x, 0.074, 0.0125));
    const PP = P.ped;
    PT(PP, 'PARK BRK', 0.1, -0.29, 0.0125);
    [[-0.1, -0.3, '121.800'], [-0.1, -0.37, '118.100']].forEach(([x, y, f]) => { const g = PP.ct.g; g.fillStyle = '#0C0F12'; g.fillRect(PP.X(x - 0.07), PP.Y(y + 0.016), PP.S(0.14), PP.S(0.032)); PT(PP, f, x, y, 0.016, '#2ED16B'); });
    PT(PP, 'RADIO', -0.1, -0.263, 0.011);
    /* display units on the main panel: PFD 1 · ND 1 · E/WD · SD · ND 2 · PFD 2 (ND at 512 px so its text stays sharp).
       Each sits in a deep rounded bezel behind a glass face: the picture is the emissive map, a clear coat adds a faint reflection. */
    const MP = P.mip, du = [], DU_AT = [[-0.82, 0.01], [-0.57, 0.01], [0, 0.115], [0, -0.115], [0.57, 0.01], [0.82, 0.01]];
    const scrM = (t) => K(new T.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xFFFFFF, emissiveMap: t, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, toneMapped: false }));
    DU_AT.forEach(([x, y], i) => {
      rboxM(0.236, 0.236, 0.03, 0.014, M.bez, x, y, 0.012, MP.g, 0.004);
      const ct = canvasTex(i === 1 || i === 4 ? 512 : 256, i === 1 || i === 4 ? 512 : 256);
      const scr = new T.Mesh(K(new T.PlaneGeometry(0.2, 0.2)), scrM(ct.t)); scr.position.set(x, y, 0.0275); scr.userData.noSh = 1; MP.g.add(scr);
      du.push(ct);
    });
    const isis = canvasTex(128, 128);
    { rboxM(0.11, 0.11, 0.024, 0.01, M.bez, -0.29, 0.1, 0.01, MP.g, 0.003); const sc2 = new T.Mesh(K(new T.PlaneGeometry(0.09, 0.09)), scrM(isis.t)); sc2.position.set(-0.29, 0.1, 0.0225); sc2.userData.noSh = 1; MP.g.add(sc2); }
    { const g = MP.ct.g;
      PT(MP, 'LDG GEAR', 0.29, 0.03, 0.015); [-0.03, 0, 0.03].forEach((dx) => { g.fillStyle = '#0C0F12'; g.fillRect(MP.X(0.29 + dx - 0.013), MP.Y(-0.004), MP.S(0.026), MP.S(0.022)); });
      PT(MP, 'AUTO BRK', 0.29, 0.19, 0.014); ['LO', 'MED', 'MAX'].forEach((s, i) => { g.fillStyle = '#121519'; g.fillRect(MP.X(0.245 + i * 0.045 - 0.018), MP.Y(0.17), MP.S(0.036), MP.S(0.03)); PT(MP, s, 0.245 + i * 0.045, 0.155, 0.011, '#5D6774'); });
      PT(MP, 'CLOCK', -0.29, -0.055, 0.013); g.fillStyle = '#0C0F12'; g.beginPath(); g.arc(MP.X(-0.29), MP.Y(-0.12), MP.S(0.04), 0, 7); g.fill(); }
    rboxM(0.09, 0.09, 0.012, 0.04, M.bez, -0.29, -0.12, 0.006, MP.g, 0.003);
    const gearLights = [-0.03, 0, 0.03].map((dx) => { const m = new T.Mesh(K(new T.PlaneGeometry(0.022, 0.018)), K(new T.MeshBasicMaterial({ color: 0x14171C, toneMapped: false }))); m.position.set(0.29 + dx, 0.007, 0.0015); m.userData.noSh = 1; MP.g.add(m); return m; });
    [P.efl, P.efr].forEach((p) => { [-0.07, 0, 0.07].forEach((x) => { const kb = new T.Mesh(knurlE, M.knob); kb.position.set(x, -0.02, 0.007); p.g.add(kb); }); PT(p, 'EFIS', 0, 0.036, 0.016); PT(p, 'BARO', -0.07, 0.008, 0.0105); PT(p, 'ND MODE', 0, 0.008, 0.0105); PT(p, 'RANGE', 0.07, 0.008, 0.0105); dirty(p); });
    /* FCU windows: managed = dashes + dot, selected (knob pulled) or just turned = the value */
    function paintFCU() {
      const p = P.fcu, g = p.ct.g, pw = dcOn(S), c = S.c;
      paintBase(p);
      const show = (k) => c[k] === 1 || S.prev[k] > 0;
      const vsTxt = (v) => (v >= 0 ? '+' : '-') + pad(Math.abs(v) / 100, 2) + 'oo';
      [['SPD', -0.33, 'spd', show('spd') ? pad(S.sel.spd, 3) : '---'], ['HDG', -0.12, 'hdg', show('hdg') ? pad(S.sel.hdg, 3) : '---'], ['ALT', 0.12, 'alt', CTL_BY.alt.pos[c.alt]], ['V/S', 0.32, 'vs', show('vs') ? vsTxt(S.sel.vs) : '-----']].forEach(([n, x, k, v]) => {
        PT(p, n, x - 0.045, 0.043, 0.012, '#F2F5F8', 'left');
        g.fillStyle = '#090B0E'; g.fillRect(p.X(x - 0.05), p.Y(0.032), p.S(0.1), p.S(0.026));
        if (pw) { g.shadowColor = COL.o; g.shadowBlur = 8; PT(p, v, x, 0.019, 0.017, COL.o); g.shadowBlur = 0; }
        if (pw && k !== 'alt' && c[k] !== 1) { g.fillStyle = COL.o; g.beginPath(); g.arc(p.X(x + 0.042), p.Y(0.019), 4, 0, 7); g.fill(); }
      });
      [['AP1', -0.02], ['AP2', 0.02], ['A/THR', 0.22]].forEach(([n, x]) => { g.fillStyle = '#121519'; g.fillRect(p.X(x - 0.016), p.Y(-0.012), p.S(0.032), p.S(0.026)); PT(p, n, x, -0.04, 0.0095); });
      dirty(p);
    }
    paintFCU();
    ['ovh', 'ped', 'mip'].forEach((k) => dirty(P[k]));
    /* everything in the deck casts and receives the sun's shadow (rings, screens and glass excluded) */
    pit.traverse((o) => { if (o.isMesh && !o.userData.noSh) { o.castShadow = !o.userData.floor; o.receiveShadow = true; } });

    function updCtl(o, snap) {
      const d = o.d, v = S.c[d.id];
      if (d.k === 'pb') { pbFace(o); o.btn.position.z = v ? 0.006 : 0.008; }
      else if (d.k === 'tg') { const n = d.pos.length; o.goalR = -(v - (n - 1) / 2) * 0.55; }
      else if (d.k === 'kn') o.goalR = d.ang[v];
      else if (d.k === 'fk') o.goalR = -o.ang;
      else if (d.k === 'lv') { if (d.ys) o.goalY = d.ys[v]; if (o.lift) o.goalY = d.y + (v ? -0.03 : 0); }
      if (snap) {
        if (o.piv && o.goalR != null) { if (d.k === 'tg') o.piv.rotation.x = o.goalR; else o.piv.rotation.z = o.goalR; }
        if (o.mov && o.goalY != null) o.mov.position.y = o.goalY;
      }
    }
    function updAll(snap) { Object.values(CT).forEach((o) => updCtl(o, snap)); paintFCU(); lampKey = ''; }
    let lampKey = '';
    updAll(true);

    /* ---------- camera: eye at the captain's seat, look around + zoom (FOV) ---------- */
    const EYE = new T.Vector3(-0.5, 1.3, 0.32);
    const aimAt = (p) => { const v = new T.Vector3(p[0], p[1], p[2]).sub(EYE); return { yaw: Math.atan2(v.x, -v.z), pitch: Math.atan2(v.y, Math.hypot(v.x, v.z)) }; };
    const st = { yaw: 0, pitch: 0, zoom: 1, goal: null, w: 0, h: 0, mode: 'learn', si: 0, seenDone: false, adv: 0, show: null, showT: 0, raf: 0, last: 0, seen: false, force: false, drawT: 0, statT: 0, dead: false, nd: false, ndHi: 0 };
    function view(k) { const V = VIEWS[k] || VIEWS.home, a = aimAt(V.a); st.goal = { yaw: a.yaw, pitch: a.pitch, zoom: V.z }; }
    { const a = aimAt(VIEWS.home.a); st.yaw = a.yaw; st.pitch = a.pitch; }
    const dir = new T.Vector3();
    function applyCam(dt) {
      if (st.goal) {
        const k = 1 - Math.exp(-dt * 4);
        st.yaw += (st.goal.yaw - st.yaw) * k; st.pitch += (st.goal.pitch - st.pitch) * k; st.zoom += (st.goal.zoom - st.zoom) * k;
        if (Math.abs(st.goal.yaw - st.yaw) + Math.abs(st.goal.pitch - st.pitch) + Math.abs(st.goal.zoom - st.zoom) < 0.002) st.goal = null;
      }
      cam.fov = 66 / st.zoom; cam.updateProjectionMatrix();
      const shake = !S.air && S.v > 1 ? Math.min(1, S.v / 50) : 0;
      cam.position.copy(EYE); cam.position.y += shake * (0.0016 * Math.sin(S.t * 41) + 0.001 * Math.sin(S.t * 23));
      dir.set(Math.sin(st.yaw) * Math.cos(st.pitch), Math.sin(st.pitch), -Math.cos(st.yaw) * Math.cos(st.pitch));
      cam.lookAt(cam.position.x + dir.x, cam.position.y + dir.y, cam.position.z + dir.z);
    }
    /* ND 1 picture point (512 px) -> world, for the numbered markers */
    const ndW = new T.Vector3();
    function ndPoint(u, v) { ndW.set(DU_AT[1][0] - 0.1 + u / 512 * 0.2, DU_AT[1][1] + 0.1 - v / 512 * 0.2, 0.028); return MP.g.localToWorld(ndW); }
    function aimND() { MP.g.updateMatrixWorld(true); const w = ndPoint(256, 270); const a = aimAt([w.x, w.y, w.z]); st.goal = { yaw: a.yaw, pitch: a.pitch, zoom: st.w && st.w < 560 ? 4.6 : 5.2 }; }

    /* ---------- tutorial ---------- */
    const G = { n: host.querySelector('.ck-n'), bar: host.querySelector('.ck-bar i'), t: host.querySelector('.ck-t'), d: host.querySelector('.ck-d'), st: host.querySelector('.ck-st'), done: host.querySelector('.ck-done') };
    const needOk = (nd) => S.c[nd[0]] === nd[1];
    const stepDone = (i) => { const s = STEPS[i]; return s.need.every(needOk) && (!s.wait || s.wait(S)); };
    function aimStep(i) {
      const s = STEPS[i];
      if (!s.need.length || s.need[0][0] === 'thr') { view(s.cam || 'home'); return; }
      const c = new T.Vector3(), w = new T.Vector3(); let pz = 1;
      pit.updateMatrixWorld(true);
      s.need.forEach((nd) => { const o = CT[nd[0]]; (o.mov || o.root).getWorldPosition(w); c.add(w); pz = Math.max(pz, PZ[o.d.p] || 1.5); });
      c.divideScalar(s.need.length);
      const a = aimAt([c.x, c.y, c.z]);
      st.goal = { yaw: a.yaw, pitch: a.pitch, zoom: s.need.length > 2 ? pz * 0.85 : pz };
    }
    function showStep() {
      const i = st.si, s = STEPS[i], N = STEPS.length - 1;
      G.n.textContent = i ? 'ขั้น ' + i + ' / ' + N : 'เริ่มต้น';
      G.bar.style.width = (i / N * 100) + '%';
      G.t.textContent = s.t; G.d.textContent = s.d;
      host.querySelector('[data-g="prev"]').disabled = i === 0;
      host.querySelector('[data-g="next"]').disabled = i === N;
      host.querySelector('[data-g="show"]').disabled = i === 0;
      st.seenDone = i > 0 && stepDone(i);
      status();
    }
    function status() {
      const i = st.si, s = STEPS[i];
      G.st.classList.remove('ok');
      if (!i) { G.st.textContent = ''; return; }
      const left = s.need.filter((nd) => !needOk(nd)).map((nd) => CTL_BY[nd[0]].n + ' → ' + CTL_BY[nd[0]].pos[nd[1]]);
      let txt;
      if (left.length) txt = 'ยังเหลือ: ' + left.join(' · ');
      else if (s.wait && !s.wait(S)) txt = s.w || 'รอสักครู่…';
      else { txt = '✓ เรียบร้อย'; G.st.classList.add('ok'); }
      if (s.need[0] && s.need[0][0] === 'apuM' && S.c.apuM && !S.c.apuS && !S.apuAv) txt = 'ยังเหลือ: APU START → ON (กดหลัง MASTER SW)';
      if ((s.need[0][0] === 'm2' || s.need[0][0] === 'm1') && !(S.c.mode === 2 && bleed(S))) txt += ' · ต้องมี APU BLEED ON และ ENG MODE IGN/START';
      if (s.need[0] && s.need[0][0] === 'thr' && S.c.park) txt = 'ยังดึงเบรกจอดอยู่ — บิด PARKING BRAKE เป็น OFF';
      G.st.textContent = txt;
    }
    function highlight() {
      Object.values(CT).forEach((o) => { o.ring.visible = false; });
      if (st.mode !== 'learn' || st.nd) return;
      STEPS[st.si].need.forEach((nd) => { if (!needOk(nd)) CT[nd[0]].ring.visible = true; });
    }
    function goStep(n, instant) {
      n = clamp(n, 0, STEPS.length - 1);
      if (instant) for (let i = 1; i < n; i++) complete(i);
      st.si = n; st.show = null; st.adv = 0; G.done.hidden = true;
      showStep(); if (!st.nd) aimStep(n);
    }
    function complete(i) {
      const s = STEPS[i];
      s.need.forEach((nd) => { for (let k = 0; k < 8 && !needOk(nd); k++) act(nd[0], nd[1], true); });
      if (s.wait && i < STEPS.length - 1) for (let t = 0; t < 240 && !s.wait(S); t += 0.05) sim(S, 0.05);
      updAll(true);
    }
    function showMe() { st.show = STEPS[st.si].need.filter((nd) => !needOk(nd)).map((nd) => nd.slice()); st.showT = 0.35; }

    /* ---------- actions ---------- */
    function act(id, v, quiet) {
      const o = CT[id]; if (!o) return false;
      const d = o.d, c = S.c;
      let nv = v != null ? v : (c[id] + 1) % d.pos.length;
      if (id === 'apuS') { if (!c.apuM || !dcOn(S)) nv = 0; else if (c.apuS) nv = 1; }
      if (id === 'gear' && nv && !S.air) nv = 0;                   // squat switch: the gear stays down on the ground
      if (d.k === 'fk' && id !== 'alt' && v == null && nv) S.prev[id] = 0;
      c[id] = nv;
      if (id === 'apuM' && !nv) c.apuS = 0;
      if (!quiet && st.snd && st.snd.on) st.snd.click();
      if (d.k === 'fk') { o.push = 0.15; paintFCU(); }
      updCtl(o);
      kick();
      return true;
    }

    /* ---------- input: drag to look, wheel / pinch to zoom, tap a control ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const stage = host.querySelector('.ck-stage'), tip = host.querySelector('.ck-tip');
    function pick(e) {
      const r = cv.getBoundingClientRect();
      ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      const h = ray.intersectObjects(clickables, false)[0];
      return h ? h.object.userData.id : null;
    }
    const tipAt = (id, e) => { const d = CTL_BY[id], r = stage.getBoundingClientRect(); tip.textContent = d.n + ' · ' + d.pos[S.c[id]]; tip.hidden = false; tip.style.left = Math.min(e.clientX - r.left + 14, r.width - 170) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; };
    const pts = new Map(); let drag = null, pinch = null, hoverT = 0;
    const gap = () => { const v = [...pts.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
    cv.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId);
      if (pts.size === 2) { drag = null; pinch = { d: gap(), z: st.zoom }; } else drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, moved: 0, t: performance.now() };
    });
    cv.addEventListener('pointermove', (e) => {
      if (pts.has(e.pointerId)) {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && pts.size === 2) { st.goal = null; st.zoom = clamp(pinch.z * gap() / (pinch.d || 1), 0.8, 6); kick(); return; }
        if (drag) {
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
          if (drag.moved > 5) { st.goal = null; st.yaw = clamp(drag.yaw - dx * 0.0045 / st.zoom, -1.6, 1.9); st.pitch = clamp(drag.pitch + dy * 0.0045 / st.zoom, -1.1, 1.35); tip.hidden = true; kick(); }
        }
        return;
      }
      if (e.pointerType !== 'mouse' || performance.now() - hoverT < 50) return;
      hoverT = performance.now();
      const id = pick(e);
      cv.style.cursor = id ? 'pointer' : 'grab';
      if (id) tipAt(id, e); else tip.hidden = true;
    });
    const up = (e) => {
      const tap = e.type === 'pointerup' && pts.has(e.pointerId) && pts.size === 1 && drag && drag.moved <= 5 && performance.now() - drag.t < 700;
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null;
      if (tap) { const id = pick(e); if (id) { act(id); if (e.pointerType === 'mouse') tipAt(id, e); } }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { tip.hidden = true; });
    /* wheel over an FCU knob turns it (SPD 1 kt · HDG 1° · V/S 100 ft/min · ALT one preset); elsewhere it zooms */
    function turn(id, dir) {
      const o = CT[id];
      if (id === 'alt') { S.c.alt = clamp(S.c.alt + dir, 0, CTL_BY.alt.pos.length - 1); }
      else if (id === 'spd') S.sel.spd = clamp(S.sel.spd + dir, 100, 350);
      else if (id === 'hdg') S.sel.hdg = (S.sel.hdg + dir + 359) % 360 + 1;
      else if (id === 'vs') S.sel.vs = clamp(S.sel.vs + dir * 100, -6000, 6000);
      if (id !== 'alt') S.prev[id] = 4;
      o.ang += dir * 0.18; updCtl(o); paintFCU(); st.drawT = 1; kick();
    }
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const id = pick(e);
      if (id && CTL_BY[id].k === 'fk') { turn(id, e.deltaY < 0 ? 1 : -1); tipAt(id, e); return; }
      st.goal = null; st.zoom = clamp(st.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.8, 6); kick();
    }, { passive: false });
    const sel = host.querySelector('.ck-view select');
    sel.addEventListener('change', () => { if (st.nd) setND(false); view(sel.value); kick(); });
    host.querySelector('.ck-thr').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) act('thr', +b.dataset.t); });
    host.querySelector('.ck-seg').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      st.mode = b.dataset.m; host.querySelectorAll('.ck-seg button').forEach((x) => x.classList.toggle('on', x === b));
      host.querySelector('.ck-guide').hidden = st.mode !== 'learn'; host.querySelector('.ck-free').hidden = st.mode === 'learn';
      if (st.mode === 'learn' && !st.nd) aimStep(st.si);
      kick();
    });
    /* "read the ND": camera flies to ND 1, numbered markers over its parts, legend below; a number outlines its part */
    const ndm = host.querySelector('.ck-ndm'), ndl = host.querySelector('.ck-ndl'), ndBtn = host.querySelector('[data-a="nd"]');
    function setND(on) {
      st.nd = on; ndm.hidden = !on; ndl.hidden = !on; ndBtn.classList.toggle('on', on); ndBtn.setAttribute('aria-pressed', String(on));
      if (!on) { st.ndHi = 0; hiND(); }
      if (on) aimND(); else if (st.mode === 'learn') aimStep(st.si);
      st.drawT = 1; kick();
    }
    function hiND(k) {
      st.ndHi = k && k !== st.ndHi ? k : 0;
      host.querySelectorAll('.ck-ndm button, .ck-ndl button').forEach((b) => b.classList.toggle('on', +b.dataset.k === st.ndHi));
      st.drawT = 1; kick();
    }
    ndm.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) hiND(+b.dataset.k); });
    ndl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) hiND(+b.dataset.k); });
    function placeMarks() {
      if (!st.nd) return;
      host.querySelector('.ck-ndw').hidden = irOk(S, 0);
      MP.g.updateMatrixWorld(true);
      [...ndm.children].forEach((b, i) => {
        const p = ND_PARTS[i].at, w = ndPoint(p[0], p[1]).project(cam);
        const x = (w.x + 1) / 2 * st.w, y = (1 - w.y) / 2 * st.h, out = w.z > 1 || x < 0 || y < 0 || x > st.w || y > st.h;
        b.style.display = out ? 'none' : ''; b.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      });
    }
    host.querySelector('.ck-top').addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'nd') setND(!st.nd);
      if (b.dataset.a === 'snd') {
        if (!st.snd) st.snd = makeSound();
        if (!st.snd) { b.textContent = 'ไม่มีเสียง'; return; }
        st.snd.on = !st.snd.on; b.textContent = 'เสียง: ' + (st.snd.on ? 'เปิด' : 'ปิด'); b.classList.toggle('on', st.snd.on); b.setAttribute('aria-pressed', String(st.snd.on));
        audioState();
      }
      if (b.dataset.a === 'reset') { S = freshState(); hook.state = S; updAll(true); goStep(0); }
    });
    host.querySelector('.ck-nav').addEventListener('click', (e) => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      if (st.nd) setND(false);
      if (b.dataset.g === 'prev') goStep(st.si - 1);
      if (b.dataset.g === 'next') { if (st.si > 0 && !stepDone(st.si)) complete(st.si); goStep(st.si + 1); }
      if (b.dataset.g === 'show') showMe();
      kick();
    });

    /* ---------- loop ---------- */
    function size() {
      const w = Math.max(260, Math.floor(box.clientWidth)), h = Math.round(w * (w < 560 ? 0.95 : 0.6));
      if (w === st.w && h === st.h) return;
      st.w = w; st.h = h; rd.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    function screens() {
      const draws = [(g) => drawPFD(g, S, 0), (g) => drawND(g, S, 0, st.nd ? st.ndHi : 0), (g) => drawEWD(g, S), (g) => drawSD(g, S), (g) => drawND(g, S, 1, 0), (g) => drawPFD(g, S, 1)];
      du.forEach((ct, i) => {
        const g = ct.g, W = ct.c.width;
        if (!S.duOn[i]) { g.fillStyle = '#050607'; g.fillRect(0, 0, W, W); g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, 0, W, W * 0.23); }
        else if (S.du[i] > 0) selfTest(g, S.du[i], W);
        else draws[i](g);
        ct.t.needsUpdate = true;
      });
      const g = isis.g; g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
      if (dcOn(S)) { const cy = 64 + S.pitch * 2; g.fillStyle = '#2E8BD6'; g.fillRect(0, 0, 128, cy); g.fillStyle = '#8A5A2B'; g.fillRect(0, cy, 128, 128); L2(g, 0, cy, 128, cy, COL.w, 1.2); L2(g, 44, 64, 84, 64, COL.y, 3); T2(g, String(Math.round(ktOf(S))), 16, 64, 13, COL.w); T2(g, String(Math.round(S.alt * 3.281 / 10) * 10), 110, 64, 12, COL.w); }
      isis.t.needsUpdate = true;
    }
    function lamps() {
      const dc = dcOn(S), key = dc + '|' + S.apuAv + '|' + S.c.apuS;
      if (key !== lampKey) { lampKey = key; Object.values(CT).forEach((o) => { if (o.d.k === 'pb') pbFace(o); }); paintFCU(); }
      const gl = !dc || S.gearUp ? 0x14171C : S.c.gear ? 0xE0362E : 0x2ED16B;
      gearLights.forEach((m) => m.material.color.setHex(gl));
      const li = dc ? 0.75 : 0; if (litMats[0].emissiveIntensity !== li) litMats.forEach((m) => { m.emissiveIntensity = li; });
    }
    function frame(dt) {
      sim(S, dt);
      if (st.show && st.show.length) { st.showT -= dt; if (st.showT <= 0) { const nd = st.show[0]; act(nd[0]); if (needOk(nd)) st.show.shift(); st.showT = 0.55; } }
      if (st.mode === 'learn' && st.si > 0) {
        const ok = stepDone(st.si);
        if (ok && !st.seenDone) {
          st.seenDone = true;
          if (st.si < STEPS.length - 1) st.adv = 1.3;
          else { G.done.hidden = false; G.done.innerHTML = '<b>Positive climb · Gear up</b><span>วิ่งขึ้นสำเร็จ! เครื่องกำลังไต่ไป ' + esc(CTL_BY.alt.pos[S.c.alt]) + ' ft · กด “เริ่มใหม่” เพื่อลองอีกครั้ง หรือ “เล่นอิสระ”</span>'; }
        }
        if (st.adv > 0) { st.adv -= dt; if (st.adv <= 0) goStep(st.si + 1); }
      }
      if ((st.statT += dt) > 0.25) { st.statT = 0; if (st.mode === 'learn') status(); }
      lamps();
      let moving = false;
      Object.values(CT).forEach((o) => {
        const k = 1 - Math.exp(-dt * 14);
        if (o.piv && o.goalR != null) { const r = o.d.k === 'tg' ? o.piv.rotation.x : o.piv.rotation.z, dr = o.goalR - r; if (Math.abs(dr) > 1e-3) moving = true; if (o.d.k === 'tg') o.piv.rotation.x += dr * k; else o.piv.rotation.z += dr * k; }
        if (o.mov && o.goalY != null) { const dy = o.goalY - o.mov.position.y; if (Math.abs(dy) > 1e-4) moving = true; o.mov.position.y += dy * (1 - Math.exp(-dt * 8)); }
        if (o.lift) o.lift.position.z = 0.045 + (S.c.splr ? 0.02 : 0);
        if (o.push != null) { o.push -= dt; o.piv.position.z = o.push > 0 ? -0.004 : 0; if (o.push <= 0) o.push = null; }
      });
      if (moving || st.shT > 0) rd.shadowMap.needsUpdate = true;   // the deck is static: redraw the sun's shadow only while a lever or switch moves
      st.shT = moving ? 0.2 : (st.shT || 0) - dt;
      highlight(); ringM.opacity = 0.55 + 0.45 * Math.sin(S.t * 5.5);
      rwy.position.z = S.dist;
      grassT.t.offset.y = (S.dist / 40) % 1;
      world.position.y = -S.alt; world.rotation.x = -S.pitch * D2R; dome.rotation.x = world.rotation.x;
      if ((st.drawT += dt) > 0.1) { st.drawT = 0; screens(); }
      if (st.snd) st.snd.update(S);
      size(); applyCam(dt); rd.render(sc, cam); placeMarks();
    }
    function tick(now) {
      st.raf = 0;
      if (!host.isConnected) { dispose(); return; }
      const dt = Math.min(0.1, st.last ? (now - st.last) / 1000 : 1 / 60); st.last = now;
      frame(dt);
      kick();
    }
    function kick() { if (!st.raf && !st.dead && (st.seen || st.force) && !document.hidden) st.raf = requestAnimationFrame(tick); }
    function audioState() { if (!st.snd) return; const want = st.snd.on && st.seen && !document.hidden; if (want) st.snd.ctx.resume(); else if (st.snd.ctx.state === 'running') st.snd.ctx.suspend(); }
    function dispose() {
      st.dead = true;
      if (st.snd) { try { st.snd.ctx.close(); } catch (e) { /* closed */ } }
      sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      keep.forEach((x) => { try { x.dispose(); } catch (e) { /* gone */ } });
      rd.dispose();
    }
    if (window.IntersectionObserver) new IntersectionObserver((es) => { st.seen = es[0].isIntersecting; if (!st.seen) st.last = 0; audioState(); kick(); }).observe(host);
    else st.seen = true;
    document.addEventListener('visibilitychange', () => { st.last = 0; audioState(); kick(); });
    load.hidden = true;
    size(); screens(); goStep(0); applyCam(0); rd.render(sc, cam);
    /* hooks for tests / other scripts */
    const hook = {
      state: S, act: (id, v) => act(id, v), step: (n) => goStep(n, true), view: (k) => view(k), nd: (on, k) => { setND(on); if (k) hiND(k); },
      snapCam: () => { if (st.goal) { st.yaw = st.goal.yaw; st.pitch = st.goal.pitch; st.zoom = st.goal.zoom; st.goal = null; } },
      run: (sec) => { for (let t = 0; t < sec; t += 0.05) sim(S, 0.05); updAll(true); },
      force: (on) => { st.force = on; kick(); }, frame: (dt) => frame(dt || 1 / 60), st
    };
    host._ck = hook;
    kick();
  }

  window.MSCockpit = { mount: (root) => (root || document).querySelectorAll('.nt-cockpit').forEach(mount) };
})();
