/* MORNING STAR - Boeing 737-800 (NG) flight deck, the Boeing half of the line 'cockpit: a320' in a lesson body.
   Original, simplified model built from rounded shapes and canvas textures (three.js 0.160 from a CDN). It covers everything in front of
   the pilots: glareshield (MCP, EFIS, warning lights), captain / centre / first officer panels, lower panels, CDUs, yokes, tiller, and the
   pedestal (throttle quadrant, fire panel, radios and trim). The overhead panels and the rest of the room are in js/cockpit737ov.js (loaded first). The aircraft is "flying" so every control has something to act on.
   Teaching model only: layout checked against photographs, numbers rounded, waypoint names made up. */
(function () {
  'use strict';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  let threeP = null;
  const loadThree = () => threeP || (threeP = import(THREE_URL).catch((e) => { threeP = null; throw e; }));
  const D2R = Math.PI / 180, OV = window.MSCk737OV;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n, k) => String(Math.round(n)).padStart(k, '0');
  const nrm = (h) => ((Math.round(h) % 360) + 360) % 360 || 360;
  const C = { w: '#F2F5F8', g: '#35E04A', m: '#FF5CF4', c: '#3FD0FF', a: '#FFB000', r: '#FF3B30', d: '#6C7682', k: '#000' };

  /* ---------- every control, light and display. z = zone, p = parent panel, k = kind, x / y in metres on that panel.
     k: pb push button · an annunciator light · win number window · kn rotary with positions · en endless knob · tg toggle · du display · gauge / lever / free = built by hand.
     n = name on the panel, en / th = what it does, ab = the Airbus A320 counterpart ---------- */
  const ZONES = [
    ['mcp', 'MCP', 'แผงออโต้ไพลอตใต้กระจกหน้า'], ['efis', 'EFIS', 'แผงปรับจอ PFD / ND'], ['warn', 'ไฟเตือน', 'FIRE WARN · MASTER CAUTION · six pack'],
    ['side', 'หน้านักบิน', 'จอและปุ่มหน้านักบินแต่ละฝั่ง'], ['ctr', 'แผงกลาง', 'เครื่องยนต์ · AUTOBRAKE · แฟลป · จอสำรอง'], ['gear', 'ฐานล้อ', 'คันล้อ ไฟล้อ แรงดันเบรก'],
    ['low', 'แผงล่าง', 'CDU · จอล่าง · ไฟแผง · GPWS'], ['thr', 'คันเร่ง', 'คันเร่ง · speed brake · แฟลป · trim · เบรกจอด · สตาร์ตเครื่อง'], ['fir', 'ดับเพลิง', 'แผงไฟไหม้เครื่องยนต์ APU และห้องสินค้า'], ['rad', 'วิทยุ + trim', 'VHF · NAV · ACP · transponder · เรดาร์ · rudder trim'], ['ctl', 'คันบังคับ', 'yoke · tiller · แป้นเหยียบ']
  ].concat(OV.ZONES);
  const IT = [];
  const it = (z, p, k, id, x, y, n, en, th, ab, e) => { IT.push(Object.assign({ z, p, k, id, x, y, n, en, th, ab }, e || {})); };
  const both = (f) => ['L', 'R'].forEach((s, i) => f(s, i ? 1 : -1, i ? ' (F/O)' : ' (CAPT)'));

  /* ----- MCP ----- */
  both((s, d, t) => {
    it('mcp', 'mcp', 'win', 'wCrs' + s, d * 0.236, 0.025, 'COURSE window' + t, 'Selected VOR / ILS course.', 'เลขเส้นทาง (course) ของ VOR หรือ ILS ที่ตั้งไว้ฝั่งนี้', 'ตั้งในหน้า RAD NAV ของ MCDU ไม่มีช่องบน FCU', { w: 0.034, dig: 3 });
    it('mcp', 'mcp', 'en', 'crs' + s, d * 0.24, -0.003, 'COURSE' + t, 'Sets the VOR / ILS course for this side.', 'หมุนตั้ง course ของฝั่งนี้ ก่อนลงแบบ ILS ต้องตั้งให้ตรงกับหัวรันเวย์ทั้งสองฝั่ง', 'MCDU หน้า RAD NAV (ปกติ FMS ตั้งให้เอง)', { r: 0.0105 });
    it('mcp', 'mcp', 'tg', 'fd' + s, d * 0.215, -0.034, 'F/D' + t, 'Flight director bars on / off for this side.', 'เปิดเส้นนำบิน (flight director) สีม่วงบนจอ PFD ฝั่งนี้', 'ปุ่ม FD บนแผง EFIS', { pos: ['OFF', 'ON'], v: 1 });
    it('mcp', 'mcp', 'lamp', 'ma' + s, d * 0.215, -0.006, 'MA (Master)' + t, 'Shows which flight control computer is the master.', 'ไฟ MA บอกว่าคอมพิวเตอร์ออโต้ไพลอต (FCC) ฝั่งไหนเป็นตัวหลัก', 'ไม่มีไฟแยก ดูจาก 1FD2 / AP1 บน FMA');
  });
  it('mcp', 'mcp', 'tg', 'at', -0.187, 0.008, 'A/T ARM', 'Arms the autothrottle.', 'เปิดคันเร่งอัตโนมัติให้พร้อมทำงาน คันเร่ง Boeing ขยับตามจริงเมื่อระบบปรับแรงขับ', 'ปุ่ม A/THR บน FCU (คันเร่ง Airbus ไม่ขยับ)', { pos: ['OFF', 'ARM'], v: 1 });
  const mb = (id, x, y, n, en, th, ab) => it('mcp', 'mcp', 'pb', id, x, y, n, en, th, ab, { bar: 1 });
  mb('n1', -0.197, -0.035, 'N1', 'Autothrottle holds the N1 limit.', 'ให้คันเร่งอัตโนมัติคุมรอบ N1 ที่ค่าจำกัด เช่น ตอนไต่', 'THR CLB (คันเร่งอยู่ช่อง CL)');
  mb('speed', -0.167, -0.035, 'SPEED', 'Autothrottle holds the speed in the IAS window.', 'ให้คันเร่งอัตโนมัติรักษาความเร็วตามช่อง IAS/MACH', 'โหมด SPEED ของ A/THR');
  it('mcp', 'mcp', 'win', 'wSpd', -0.136, 0.025, 'IAS/MACH window', 'Selected speed. Blank when VNAV controls speed.', 'ความเร็วที่ตั้งไว้ ช่องจะว่างเมื่อ VNAV คุมความเร็วเอง', 'ช่อง SPD/MACH ถ้าระบบคุมเองจะแสดง --- กับจุดขาว', { w: 0.042, dig: 3 });
  it('mcp', 'mcp', 'pb', 'co', -0.159, 0.002, 'C/O', 'Changes over between IAS and Mach.', 'สลับช่องความเร็วระหว่าง IAS (นอต) กับ Mach', 'ปุ่ม SPD/MACH', { rnd: 1 });
  it('mcp', 'mcp', 'en', 'spd', -0.134, -0.008, 'IAS/MACH selector', 'Sets the target speed.', 'หมุนตั้งความเร็วเป้าหมาย', 'ปุ่มหมุน SPD', { r: 0.0105 });
  mb('spdInt', -0.108, -0.006, 'SPD INTV', 'Speed intervention: opens the speed window during VNAV.', 'ขอตั้งความเร็วเองชั่วคราวระหว่างใช้ VNAV โดยไม่ต้องออกจาก VNAV', 'ดึงปุ่มหมุน SPD');
  mb('vnav', -0.097, 0.021, 'V NAV', 'Vertical path and speed from the FMC.', 'ให้ FMC คุมแนวขึ้นลงและความเร็วตามแผนบิน', 'กดปุ่มหมุน ALT = managed CLB / DES');
  mb('lvl', -0.097, -0.035, 'LVL CHG', 'Climbs or descends to the MCP altitude at the selected speed.', 'ไต่หรือลดไปความสูงที่ตั้งไว้ โดยรักษาความเร็วด้วยการเงยหรือก้ม', 'ดึงปุ่มหมุน ALT = OP CLB / OP DES');
  it('mcp', 'mcp', 'win', 'wHdg', -0.055, 0.025, 'HEADING window', 'Selected heading.', 'ทิศหัวเครื่องที่ตั้งไว้', 'ช่อง HDG/TRK', { w: 0.034, dig: 3 });
  it('mcp', 'mcp', 'en', 'hdg', -0.055, -0.004, 'HEADING selector', 'Sets the heading bug on both NDs.', 'หมุนตั้งทิศ ขีดสีม่วงบนจอ ND จะเลื่อนตาม', 'ปุ่มหมุน HDG', { r: 0.0095 });
  it('mcp', 'mcp', 'kn', 'bank', -0.055, -0.004, 'Bank angle limit', 'Outer ring: maximum bank in HDG SEL (10 to 30 degrees).', 'วงแหวนนอกของปุ่ม HEADING จำกัดมุมเอียงตอนเลี้ยวด้วย HDG SEL', 'ไม่มี ระบบจำกัดมุมเอียงให้เอง', { pos: ['10', '15', '20', '25', '30'], v: 3, a0: 60, a1: -60, ring: 0.0135 });
  mb('hdgSel', -0.055, -0.035, 'HDG SEL', 'Turns to and holds the selected heading.', 'ให้เครื่องเลี้ยวไปตามทิศในช่อง HEADING', 'ดึงปุ่มหมุน HDG');
  mb('lnav', -0.018, 0.021, 'L NAV', 'Follows the FMC route.', 'ให้เครื่องบินตามเส้นทางสีม่วงใน FMC', 'กดปุ่มหมุน HDG = NAV');
  mb('vorloc', -0.018, -0.006, 'VOR LOC', 'Captures a VOR course or the localizer only.', 'จับแนว VOR หรือแนวกลางรันเวย์ (localizer) อย่างเดียว', 'ปุ่ม LOC');
  mb('app', -0.018, -0.035, 'APP', 'Arms localizer and glide slope for an ILS approach.', 'เตรียมจับทั้ง localizer และ glide slope เพื่อลงแบบ ILS เป็นโหมดที่เปิดออโต้ไพลอตสองตัวได้', 'ปุ่ม APPR');
  it('mcp', 'mcp', 'win', 'wAlt', 0.024, 0.025, 'ALTITUDE window', 'Selected altitude: the aircraft levels off here.', 'ความสูงที่ตั้งไว้ เครื่องจะหยุดไต่หรือลดที่ค่านี้', 'ช่อง ALT', { w: 0.05, dig: 5 });
  it('mcp', 'mcp', 'en', 'alt', 0.024, -0.004, 'ALTITUDE selector', 'Sets altitude in 100 ft steps.', 'หมุนตั้งความสูงทีละ 100 ฟุต', 'ปุ่มหมุน ALT (เลือกทีละ 100 หรือ 1000)', { r: 0.0105 });
  mb('altInt', 0.053, -0.006, 'ALT INTV', 'Altitude intervention: deletes the next FMC altitude limit.', 'ข้ามข้อจำกัดความสูงถัดไปใน FMC ระหว่างใช้ VNAV', 'กดปุ่มหมุน ALT');
  mb('altHld', 0.024, -0.035, 'ALT HLD', 'Holds the present altitude.', 'รักษาความสูงปัจจุบันทันที', 'กดปุ่มหมุน V/S = level off');
  mb('vs', 0.053, -0.035, 'V/S', 'Vertical speed mode; set the rate with the wheel.', 'คุมอัตราขึ้นลงตามล้อหมุนด้านขวา', 'ดึงปุ่มหมุน V/S');
  it('mcp', 'mcp', 'win', 'wVs', 0.084, 0.025, 'VERT SPEED window', 'Selected vertical speed. Blank unless V/S is in use.', 'อัตราขึ้นลง (ฟุตต่อนาที) ช่องว่างถ้าไม่ได้ใช้ V/S', 'ช่อง V/S-FPA', { w: 0.046, dig: 5 });
  it('mcp', 'mcp', 'free', 'vsW', 0.092, -0.014, 'V/S thumbwheel', 'Roll towards UP or DN to set the rate.', 'ล้อหมุนตั้งอัตราขึ้นลง: หมุนลงหา UP = ไต่ · หมุนขึ้นหา DN = ลด', 'ปุ่มหมุน V/S', { w: 0.012, h: 0.044, step: 1 });
  [['cmdA', 'CMD A', 0.132, 0.021], ['cmdB', 'CMD B', 0.181, 0.021], ['cwsA', 'CWS A', 0.132, -0.005], ['cwsB', 'CWS B', 0.181, -0.005]].forEach(([id, n, x, y]) => /^cmd/.test(id)
    ? mb(id, x, y, n, 'Engages autopilot ' + n[4] + ' in full command.', 'เปิดออโต้ไพลอต ' + n[4] + ' ให้บินตามโหมดที่เลือก', n[4] === 'A' ? 'ปุ่ม AP1' : 'ปุ่ม AP2')
    : mb(id, x, y, n, 'Control wheel steering: hold the attitude set with the yoke.', 'นักบินขยับคันบังคับตั้งท่า ปล่อยมือแล้วออโต้ไพลอตรักษาท่านั้นไว้', 'ไม่มีปุ่ม เพราะ fly-by-wire รักษาท่าให้อยู่แล้ว'));
  it('mcp', 'mcp', 'free', 'dis', 0.157, -0.036, 'DISENGAGE bar', 'Pull down: disconnects both autopilots and blocks engagement.', 'ดึงลงเพื่อตัดออโต้ไพลอตทั้งสองตัว และกันไม่ให้เปิดใหม่จนกว่าจะยกขึ้น', 'ไม่มีคานนี้ ใช้ปุ่มแดงบน sidestick', { w: 0.034, h: 0.018, step: 1 });

  /* ----- EFIS ----- */
  both((s, d, t) => {
    const P = 'ef' + s, e = (k, id, x, y, n, en, th, ab, o) => it('efis', P, k, id + s, x, y, n + t, en, th, ab, o);
    e('kn', 'minR', -0.043, 0.024, 'MINS RADIO / BARO', 'Outer: minimums from radio altitude or barometric altitude.', 'วงนอก: เลือกว่าความสูงต่ำสุด (minimums) อ้างอิงจาก radio altimeter หรือ baro', 'ใส่ค่าใน MCDU หน้า PERF APPR', { pos: ['RADIO', 'BARO'], v: 0, a0: 40, a1: -40, ring: 0.0115 });
    e('en', 'min', -0.043, 0.024, 'MINS', 'Inner: sets the minimums; push to reset.', 'ปุ่มใน: ตั้งความสูงตัดสินใจลงจอด ค่าสีเขียวบน PFD', 'MCDU หน้า PERF APPR', { r: 0.0072, blk: 1 });
    e('pb', 'fpv', -0.013, 0.027, 'FPV', 'Flight path vector on the PFD.', 'แสดงสัญลักษณ์ทิศที่เครื่องเคลื่อนไปจริงบน PFD', 'ปุ่ม HDG-V/S / TRK-FPA บน FCU (นกเขียว)', { rnd: 1 });
    e('pb', 'mtrs', 0.013, 0.027, 'MTRS', 'Shows altitude in metres too.', 'แสดงความสูงเป็นเมตรเพิ่ม ใช้ตอนบินเข้าจีนหรือมองโกเลีย', 'ปุ่ม METRIC ALT บน FCU', { rnd: 1 });
    e('kn', 'baU', 0.041, 0.024, 'BARO IN / HPA', 'Outer: pressure unit.', 'วงนอก: เลือกหน่วยความกดอากาศ นิ้วปรอท (IN) หรือ hPa', 'วงแหวน inHg / hPa', { pos: ['IN', 'HPA'], v: 1, a0: 40, a1: -40, ring: 0.0115 });
    e('en', 'baro', 0.041, 0.024, 'BARO', 'Inner: turn to set pressure, push for STD.', 'ปุ่มใน: หมุนตั้งความกดอากาศ กดเพื่อใช้ STD (1013) เมื่อผ่าน transition altitude', 'ปุ่มหมุน BARO: ดึง = STD', { r: 0.0072, blk: 1, push: 'STD' });
    e('tg', 'v1', -0.064, -0.008, 'VOR 1 / ADF 1', 'Bearing pointer 1 on the ND.', 'เลือกเข็มชี้สถานี VOR 1 หรือ ADF 1 บนจอ ND', 'สวิตช์ ADF/VOR 1', { pos: ['ADF', 'OFF', 'VOR'], v: 1 });
    e('kn', 'mode', -0.024, -0.008, 'ND mode', 'APP · VOR · MAP · PLN.', 'เลือกแบบจอ ND: APP = ILS · VOR · MAP = แผนที่ (ใช้ปกติ) · PLN = ดูแผนบิน หันเหนือขึ้น', 'ปุ่มหมุนเลือกโหมด ND (LS · VOR · NAV · ARC · PLAN)', { pos: ['APP', 'VOR', 'MAP', 'PLN'], v: 2, a0: 55, a1: -55, ring: 0.0125 });
    e('pb', 'ctr', -0.024, -0.008, 'CTR', 'Centre button: shows the full compass rose.', 'กดกลางปุ่ม: สลับจอ ND เป็นวงเข็มทิศเต็มวง', 'โหมด ROSE NAV', { rnd: 1, cap: 0.0072, dz: 0.012 });
    e('kn', 'rng', 0.018, -0.008, 'ND range', 'Map range 5 to 640 NM.', 'เลือกระยะแผนที่ 5 ถึง 640 ไมล์ทะเล', 'ปุ่มหมุนระยะ 10 ถึง 320 NM', { pos: ['5', '10', '20', '40', '80', '160', '320', '640'], v: 2, a0: 110, a1: -110, ring: 0.0125 });
    e('pb', 'tfc', 0.018, -0.008, 'TFC', 'Centre button: TCAS traffic on the ND.', 'กดกลางปุ่ม: แสดงเครื่องบินลำอื่น (TCAS) บนจอ ND', 'แสดงให้เอง คุมจากแผง TCAS ที่แท่นกลาง', { rnd: 1, cap: 0.0072, dz: 0.012 });
    e('tg', 'v2', 0.064, -0.008, 'VOR 2 / ADF 2', 'Bearing pointer 2 on the ND.', 'เลือกเข็มชี้สถานี VOR 2 หรือ ADF 2 บนจอ ND', 'สวิตช์ ADF/VOR 2', { pos: ['ADF', 'OFF', 'VOR'], v: 1 });
    [['wxr', 'WXR', 'Weather radar on the ND.', 'แสดงภาพเรดาร์ตรวจอากาศ', 'สวิตช์ WX บนแผงเรดาร์ที่แท่นกลาง'], ['sta', 'STA', 'Navigation stations.', 'แสดงสถานี VOR / DME ใกล้เคียง', 'ปุ่ม VOR.D'], ['wpt', 'WPT', 'Other waypoints.', 'แสดงจุด waypoint อื่นที่ไม่อยู่ในแผน', 'ปุ่ม WPT'], ['arpt', 'ARPT', 'Airports.', 'แสดงสนามบินใกล้เคียง', 'ปุ่ม ARPT'], ['data', 'DATA', 'Altitude and time at route waypoints.', 'แสดงความสูงและเวลาที่คาดของแต่ละจุดในแผน', 'ปุ่ม CSTR (แสดงเฉพาะข้อจำกัด)'], ['pos', 'POS', 'Raw position from GPS, IRS and radio.', 'แสดงตำแหน่งจาก GPS / IRS เพื่อเทียบกัน', 'หน้า POSITION MONITOR ใน MCDU'], ['terr', 'TERR', 'Terrain display.', 'แสดงภูมิประเทศสูงจากระบบ EGPWS', 'ปุ่ม TERR ON ND']]
      .forEach(([id, n, en, th, ab], i) => e('pb', id, -0.0621 + i * 0.0207, -0.036, n, en, th, ab, { bar: 1, w: 0.0165 }));
  });

  /* ----- glareshield warning lights ----- */
  both((s, d, t) => {
    it('warn', 'gl', 'an', 'fire' + s, d * 0.572, 0, 'FIRE WARN' + t, 'Red: fire detected. Push to silence the bell.', 'ไฟแดง: ตรวจพบไฟไหม้เครื่องยนต์ APU หรือช่องล้อ · กดเพื่อหยุดเสียงกริ่งและพร้อมรับเตือนใหม่', 'ปุ่ม MASTER WARN (แดง)', { w: 0.03, h: 0.03, col: 'r', tx: ['FIRE', 'WARN'], sub: 'BELL CUTOUT', push: 1 });
    it('warn', 'gl', 'an', 'mc' + s, d * 0.54, 0, 'MASTER CAUTION' + t, 'Amber: a system annunciator is on. Push to reset.', 'ไฟเหลือง: มีระบบผิดปกติ ให้ดูที่ six pack ข้าง ๆ ว่าระบบไหน แล้วกดเพื่อดับไฟ', 'ปุ่ม MASTER CAUT (เหลือง)', { w: 0.03, h: 0.03, col: 'a', tx: ['MASTER', 'CAUTION'], sub: 'PUSH TO RESET', push: 1 });
    it('warn', 'gl', 'six', 'six' + s, d * 0.485, 0, 'System annunciator · six pack' + t, 'Tells which system has the fault. Push for recall.', (d < 0 ? 'ฝั่งกัปตัน: FLT CONT · IRS · FUEL · ELEC · APU · OVHT/DET' : 'ฝั่ง F/O: ANTI-ICE · HYD · DOORS · ENG · OVERHEAD · AIR COND') + ' · บอกว่าระบบไหนผิดปกติ กดแล้วปล่อย = เรียกดูไฟที่ยังค้าง (recall)', 'ข้อความบนจอ E/WD ของ ECAM', { w: 0.066, h: 0.032, tx: d < 0 ? ['FLT CONT', 'IRS', 'FUEL', 'ELEC', 'APU', 'OVHT/DET'] : ['ANTI-ICE', 'HYD', 'DOORS', 'ENG', 'OVERHEAD', 'AIR COND'] });
  });

  /* ----- captain / first officer panels ----- */
  both((s, d, t) => {
    const e = (k, id, x, y, n, en, th, ab, o) => it('side', 'mp', k, id + s, d * x, y, n + t, en, th, ab, o);
    e('du', 'pfd', 0.615, 0, 'PFD · Outboard DU', 'Primary flight display: attitude, speed, altitude, modes.', 'จอหลักนอกสุด: ท่าทาง ความเร็ว (ซ้าย) ความสูง (ขวา) ทิศ และโหมดออโต้ไพลอตด้านบน', 'PFD (ตำแหน่งเดียวกัน)', { src: 0 });
    e('du', 'nd', 0.385, 0, 'ND · Inboard DU', 'Navigation display: map, route, weather, traffic.', 'จอนำร่องด้านใน: แผนที่ เส้นทางสีม่วง ทิศ ระยะ สภาพอากาศ', 'ND (เส้นทางของ Airbus เป็นสีเขียว)', { src: 1 });
    e('gauge', 'clk', 0.79, 0.035, 'CLOCK', 'UTC, chronograph and elapsed time. Tap for the chronograph.', 'นาฬิกา: เวลา UTC และจับเวลา แตะเพื่อเริ่ม หยุด หรือล้างเข็มจับเวลา', 'นาฬิกาอยู่แผงกลางเรือนเดียว ส่วนจับเวลาแสดงบน ND', { w: 0.082, h: 0.082 });
    e('kn', 'mdu', 0.549, 0.157, 'MAIN PANEL DUs', 'Moves pictures between displays if one fails.', 'ย้ายภาพระหว่างจอเมื่อจอเสีย: NORM = ปกติ · OUTBD PFD · INBD ENG PRI / PFD / MFD', 'ปุ่ม PFD/ND XFR และการสลับอัตโนมัติ', { pos: ['OUTBD PFD', 'NORM', 'INBD ENG PRI', 'INBD PFD', 'INBD MFD'], v: 1, a0: 50, a1: -130, ptr: 0.0145 });
    e('kn', 'ldu', 0.474, 0.157, 'LOWER DU', 'What this pilot puts on the lower display.', 'เลือกภาพบนจอล่าง: ENG PRI · NORM · ND', 'สวิตช์ ECAM/ND XFR', { pos: ['ENG PRI', 'NORM', 'ND'], v: 1, a0: 50, a1: -50, ptr: 0.0145 });
    [['A/P', 'ap', 'Autopilot disconnected (red flash). Push to reset.', 'ไฟแดงกะพริบ: ออโต้ไพลอตหลุด · กดเพื่อดับไฟและเสียง'], ['A/T', 'at', 'Autothrottle disconnected (red flash) or off speed (amber).', 'ไฟแดงกะพริบ: คันเร่งอัตโนมัติหลุด · เหลือง: ความเร็วไม่ตรงเป้า · กดเพื่อดับ'], ['FMC', 'fmc', 'FMC message waiting on the CDU (amber).', 'ไฟเหลือง: FMC มีข้อความรออยู่บน CDU · กดเพื่อดับ']].forEach(([n, id, en, th], i) => {
      e('an', id + 'W', (d < 0 ? [0.405, 0.377, 0.349] : [0.382, 0.354, 0.326])[i], 0.196, n + ' P/RST', en, th, ['AP OFF บน ECAM + เสียง cavalry charge', 'A/THR OFF บน ECAM', 'ข้อความสีขาว/เหลืองบน MCDU'][i], { w: 0.025, h: 0.025, col: 'x', tx: [n, 'P/RST'], push: 1 });
    });
    e('tg', 'wt', d < 0 ? 0.325 : 0.408, 0.196, 'Disengage light TEST', 'Tests the A/P, A/T and FMC lights: 1 amber, 2 red.', 'ทดสอบไฟสามดวงนี้: 1 = เหลือง · 2 = แดง', 'รวมอยู่ในสวิตช์ ANN LT TEST บนเพดาน', { pos: ['2 RED', 'OFF', '1 AMBER'], v: 1 });
    e('an', 'gs', d < 0 ? 0.7 : 0.388, 0.127, 'BELOW G/S P-INHIBIT', 'Below the glide slope. Push to inhibit.', 'ไฟเหลือง: บินต่ำกว่าแนวร่อน ILS · กดเพื่อปิดเสียงเตือน (ใช้ได้ต่ำกว่า 1,000 ฟุต)', 'ปุ่ม GPWS G/S ข้างหน้านักบิน', { w: 0.036, h: 0.016, col: 'a', tx: ['BELOW G/S', 'P-INHIBIT'], push: 1 });
  });
  it('side', 'mp', 'tg', 'lights', -0.281, 0.19, 'LIGHTS', 'TEST lights every annunciator; BRT / DIM sets brightness.', 'TEST = ไฟเตือนทุกดวงติดพร้อมกันเพื่อเช็กหลอด · BRT / DIM = สว่าง / หรี่', 'สวิตช์ ANN LT (TEST · BRT · DIM) บนเพดาน', { pos: ['DIM', 'BRT', 'TEST'], v: 1 });
  const sa = (id, x, y, a, b, col, en, th, ab, z) => it(z || 'side', 'mp', 'an', id, x, y, a + ' ' + b, en, th, ab, { w: 0.034, h: 0.0145, col, tx: [a, b] });
  sa('sbArm', -0.35, 0.153, 'SPEED BRAKE', 'ARMED', 'g', 'Speedbrake lever is armed for landing.', 'ไฟเขียว: เบรกอากาศพร้อมกางเองเมื่อล้อแตะพื้น', 'ข้อความ GND SPLRS ARMED บนจอ ECAM');
  sa('sbNo', -0.35, 0.136, 'SPEED BRAKE', 'DO NOT ARM', 'a', 'Automatic speedbrake fault: do not arm.', 'ไฟเหลือง: ระบบกางอัตโนมัติเสีย ห้าม ARM', 'ข้อความ ECAM F/CTL');
  sa('stab', -0.308, 0.1445, 'STAB', 'OUT OF TRIM', 'a', 'Autopilot is not trimming the stabilizer properly.', 'ไฟเหลือง: แพนหางระดับ (stabilizer) ไม่ตรงกับที่ออโต้ไพลอตต้องการ', 'ไม่มีไฟแยก เพราะ autotrim ตลอดเวลา');
  sa('sbExt', 0.335, 0.127, 'SPEEDBRAKES', 'EXTENDED', 'a', 'Speedbrakes are out when they should not be.', 'ไฟเหลือง: เบรกอากาศกางอยู่ในช่วงที่ไม่ควรกาง', 'SPD BRK บนจอ E/WD');
  it('side', 'mp', 'tg', 'nws', -0.79, -0.055, 'NOSE WHEEL STEERING', 'NORM uses hydraulic A; ALT uses hydraulic B.', 'เลือกแรงดันน้ำมันที่ใช้เลี้ยวล้อหน้า: NORM = ระบบ A · ALT = ระบบ B', 'สวิตช์ A/SKID & N/W STRG', { pos: ['ALT', 'NORM'], v: 1 });

  /* ----- centre panel ----- */
  const c = (k, id, x, y, n, en, th, ab, o) => it('ctr', 'mp', k, id, x, y, n, en, th, ab, o);
  c('gauge', 'yaw', -0.172, 0.2, 'YAW DAMPER indicator', 'Shows yaw damper movement of the rudder.', 'เข็มบอกว่า yaw damper กำลังขยับหางเสือช่วยลดอาการส่าย', 'ไม่มีหน้าปัดแยก ดูที่หน้า F/CTL', { w: 0.048, h: 0.048 });
  c('gauge', 'isfd', -0.172, 0.055, 'ISFD', 'Integrated standby flight display, own battery.', 'จอสำรอง: ท่าทาง ความเร็ว ความสูง ใช้เมื่อจอหลักดับ มีแบตเตอรี่ของตัวเอง', 'จอ ISIS', { w: 0.092, h: 0.092 });
  c('gauge', 'rmi', -0.172, -0.055, 'RMI', 'Standby compass card with VOR / ADF pointers. Tap to swap.', 'เข็มทิศสำรองพร้อมเข็มชี้สถานี VOR / ADF แตะเพื่อสลับ', 'DDRMI (A320 รุ่นเก่า)', { w: 0.092, h: 0.092 });
  c('kn', 'n1set', -0.072, 0.19, 'N1 SET', 'Who sets the N1 reference bugs: AUTO = FMC.', 'ใครตั้งขีดอ้างอิง N1: AUTO = FMC · 1 / 2 / BOTH = ตั้งเอง', 'FADEC ตั้งให้เอง', { pos: ['2', '1', 'AUTO', 'BOTH'], v: 2, a0: 90, a1: -45, ring: 0.0095, solo: 1 });
  c('kn', 'spdref', -0.012, 0.19, 'SPD REF', 'Which reference speed is set by hand: AUTO = FMC.', 'ใครตั้งขีดความเร็วอ้างอิงบน PFD: AUTO = FMC · V1 VR WT VREF SET = ตั้งเอง', 'หน้า PERF ใน MCDU', { pos: ['SET', 'AUTO', 'V1', 'VR', 'WT', 'VREF'], v: 1, a0: 90, a1: -180, ring: 0.0095, solo: 1 });
  c('tg', 'ff', -0.072, 0.143, 'FUEL FLOW', 'RATE; hold RESET or USED to see fuel burned.', 'RATE = อัตราใช้เชื้อเพลิง · USED = ใช้ไปแล้วเท่าไร · RESET = ล้างค่า', 'F.USED บนหน้า ENGINE / FUEL', { pos: ['USED', 'RATE', 'RESET'], v: 1 });
  c('pb', 'mfdE', -0.021, 0.139, 'MFD ENG', 'Secondary engine data on the lower display. Push again to blank.', 'แสดงข้อมูลเครื่องยนต์ชุดรอง (N2 น้ำมัน แรงสั่น) บนจอล่าง กดอีกครั้งเพื่อปิด', 'ปุ่ม ENG บนแผง ECAM', { txt: 'ENG', w: 0.0165, h: 0.0135 });
  c('pb', 'mfdS', -0.001, 0.139, 'MFD SYS', 'Hydraulics and brake temperature on the lower display.', 'แสดงระบบไฮดรอลิกและบังคับการบินบนจอล่าง', 'ปุ่ม HYD / F/CTL บนแผง ECAM', { txt: 'SYS', w: 0.0165, h: 0.0135 });
  c('kn', 'ab', 0.054, 0.168, 'AUTO BRAKE', 'RTO for take-off; 1, 2, 3 or MAX for landing.', 'เบรกอัตโนมัติ: RTO = ตอนวิ่งขึ้น ถ้ายกเลิกเกิน 90 kt จะเบรกเต็มที่ · 1 2 3 MAX = ตอนลง ยิ่งมากยิ่งหยุดเร็ว', 'ปุ่ม AUTO BRK LO · MED · MAX', { pos: ['RTO', 'OFF', '1', '2', '3', 'MAX'], v: 3, a0: 128, a1: -85, ptr: 0.0165 });
  const ca = (id, x, y, a, b, col, en, th, ab) => sa(id, x, y, a, b, col, en, th, ab, 'ctr');
  ca('abDis', 0.052, 0.211, 'AUTO BRAKE', 'DISARM', 'a', 'Autobrake dropped out.', 'ไฟเหลือง: เบรกอัตโนมัติหลุด ต้องเหยียบเบรกเอง', 'ไฟ DECEL / ข้อความ AUTO BRK');
  ca('skid', 0.05, 0.1165, 'ANTISKID', 'INOP', 'a', 'Antiskid fault.', 'ไฟเหลือง: ระบบกันล้อล็อกเสีย เบรกต้องเบามือ', 'ข้อความ ECAM BRAKES');
  ca('leT', 0.108, 0.1165, 'LE FLAPS', 'TRANSIT', 'a', 'Leading edge devices are moving.', 'ไฟเหลือง: แฟลปและสแลตหน้าปีกกำลังเคลื่อนที่', 'สัญลักษณ์ S/F บนจอ E/WD');
  ca('leE', 0.146, 0.1165, 'LE FLAPS', 'EXT', 'g', 'Leading edge devices are extended.', 'ไฟเขียว: แฟลปและสแลตหน้าปีกกางเข้าที่แล้ว', 'สัญลักษณ์ S/F บนจอ E/WD');
  c('gauge', 'flapG', 0.135, 0.178, 'FLAP position', 'Left and right trailing edge flap position. Tap to move the flaps.', 'เข็มบอกมุมแฟลป UP 1 2 5 10 15 25 30 40 · แตะเพื่อเลื่อนแฟลปทีละขั้น หรือใช้คันแฟลปที่แท่นกลางเหมือนของจริง', 'ตัวเลขแฟลปบนจอ E/WD (0 · 1 · 2 · 3 · FULL)', { w: 0.056, h: 0.056, step: 1 });
  c('du', 'eng', 0.005, 0, 'Upper DU · Engine display', 'N1, EGT, fuel flow and fuel quantity.', 'จอเครื่องยนต์หลัก: N1 · EGT · เชื้อเพลิง · 737 ไม่มีข้อความเตือนแบบ EICAS ต้องดูไฟเตือนแทน', 'จอ E/WD ของ ECAM', { src: 2 });

  /* ----- gear ----- */
  const g = (k, id, x, y, n, en, th, ab, o) => it('gear', 'mp', k, id, x, y, n, en, th, ab, o);
  [['N', 'NOSE', 0], ['L', 'LEFT', -0.017], ['R', 'RIGHT', 0.017]].forEach(([s, n, dx]) => {
    const y = s === 'N' ? 0.229 : 0.197;
    g('an', 'gr' + s, 0.21 + dx, y, n + ' GEAR (red)', 'Red: gear not matching the lever, or moving.', 'ไฟแดง: ล้อกำลังเคลื่อนที่ หรือไม่ตรงกับคันล้อ', 'ไฟ UNLK สีแดง', { w: 0.031, h: 0.0145, col: 'r', tx: [n, 'GEAR'] });
    g('an', 'gg' + s, 0.21 + dx, y - 0.016, n + ' GEAR (green)', 'Green: down and locked.', 'ไฟเขียว: ล้อกางและล็อกแล้ว ต้องเขียวครบสามดวงก่อนลงจอด', 'สามเหลี่ยมสีเขียว', { w: 0.031, h: 0.0145, col: 'g', tx: [n, 'GEAR'] });
  });
  g('lever', 'gear', 0.21, 0.06, 'LANDING GEAR lever', 'UP, OFF (hydraulic pressure removed) and DN.', 'คันล้อ: UP = เก็บล้อ · OFF = ตัดแรงดันหลังเก็บแล้ว (ใช้ตอนบินไกล) · DN = กางล้อ', 'คันล้อ UP / DOWN ไม่มีตำแหน่ง OFF', { w: 0.034, h: 0.15, pos: ['UP', 'OFF', 'DN'], v: 2 });
  g('gauge', 'brkP', 0.274, 0.198, 'HYD BRAKE PRESS', 'Brake accumulator pressure, normally 3000 psi.', 'แรงดันสะสมของเบรก ปกติราว 3,000 psi · ถ้าเหลือ 1,000 คือไม่มีแรงเบรกสำรอง', 'เกจสามเข็ม ACCU PRESS / BRAKES', { w: 0.042, h: 0.042 });
  g('free', 'plac', 0.21, -0.07, 'Gear / flap limit placard', 'Maximum speeds for gear and flaps.', 'ป้ายความเร็วสูงสุดของล้อและแฟลปแต่ละขั้น (kt)', 'ป้ายเดียวกันอยู่ใต้คันล้อ', { w: 0.056, h: 0.056 });

  /* ----- lower panels ----- */
  const lo = (p, k, id, x, y, n, en, th, ab, o) => it('low', p, k, id, x, y, n, en, th, ab, o);
  [['outD', 'OUTBD DU', 0.63], ['inD', 'INBD DU', 0.575]].forEach(([id, n, x]) => both((s, d, t) => lo('lp', 'kn', id + s, d * x, 0.0, n + ' brightness' + t, 'Brightness of this display.', 'ปรับความสว่างจอ' + (id === 'outD' ? 'นอก (PFD)' : 'ใน (ND)') + 'ฝั่งนี้', 'ปุ่มหมุน PFD / ND BRT ข้างหน้านักบิน', { pos: ['DIM', 'MID', 'BRT'], v: 2, a0: 70, a1: -70, ptr: 0.0115 })));
  lo('lp', 'kn', 'upD', 0.52, 0, 'UPPER DU brightness', 'Brightness of the engine display.', 'ปรับความสว่างจอเครื่องยนต์', 'ปุ่มหมุน UPPER DISPLAY บนแผง ECAM', { pos: ['DIM', 'MID', 'BRT'], v: 2, a0: 70, a1: -70, ptr: 0.0115 });
  lo('lp', 'kn', 'loD', -0.52, 0, 'LOWER DU brightness', 'Brightness of the lower display.', 'ปรับความสว่างจอล่าง', 'ปุ่มหมุน LOWER DISPLAY บนแผง ECAM', { pos: ['DIM', 'MID', 'BRT'], v: 2, a0: 70, a1: -70, ptr: 0.0115 });
  lo('lp', 'kn', 'panL', -0.685, 0, 'MAIN PANEL lights', 'Panel lettering lights.', 'ปรับไฟส่องตัวหนังสือบนแผงหน้าปัด', 'ปุ่ม INTEG LT MAIN PNL & PED', { pos: ['OFF', 'MID', 'BRT'], v: 1, a0: 70, a1: -70, ptr: 0.0115 });
  lo('lp', 'kn', 'bgL', -0.44, 0, 'BACKGROUND lights', 'Flood light on the main panel.', 'ไฟส่องพื้นแผงหน้าปัด', 'ปุ่ม FLOOD LT MAIN PNL', { pos: ['OFF', 'MID', 'BRT'], v: 1, a0: 70, a1: -70, ptr: 0.0115 });
  lo('lp', 'kn', 'afds', -0.375, 0, 'AFDS FLOOD', 'Flood light on the MCP.', 'ไฟส่องแผง MCP', 'ปุ่ม FCU INTEG LT', { pos: ['OFF', 'MID', 'BRT'], v: 1, a0: 70, a1: -70, ptr: 0.0115 });
  lo('lp', 'an', 'gpI', 0.317, 0.018, 'GND PROX INOP', 'Ground proximity system fault.', 'ไฟเหลือง: ระบบเตือนใกล้พื้น (GPWS) เสีย', 'ไฟ FAULT บนปุ่ม GPWS SYS', { w: 0.026, h: 0.0145, col: 'a', tx: ['INOP', ''] });
  lo('lp', 'pb', 'gpT', 0.317, -0.012, 'GPWS SYS TEST', 'Tests the ground proximity system.', 'ทดสอบระบบเตือนใกล้พื้น กดแล้วไฟ BELOW G/S และ INOP จะติด', 'ปุ่ม GPWS ทดสอบตอนเตรียมเครื่อง', { rnd: 1 });
  [['gpF', 'FLAP INHIBIT', 'แฟลปไม่ตรงกับการลงจอด', 'ปุ่ม GPWS FLAP MODE', 0.358], ['gpG', 'GEAR INHIBIT', 'ล้อไม่กาง', 'GPWS SYS'], ['gpR', 'TERR INHIBIT', 'ภูมิประเทศข้างหน้า', 'ปุ่ม GPWS TERR']].forEach(([id, n, th, ab], i) => lo('lp', 'tg', id, 0.36 + i * 0.034, 0, 'GPWS ' + n, 'Silences this ground proximity warning.', 'ปิดเสียงเตือนเรื่อง' + th + ' ใช้เมื่อ checklist สั่ง', ab, { pos: ['NORM', 'INHIBIT'], v: 0, guard: 1 }));
  lo('as', 'du', 'low', 0, 0.004, 'Lower DU', 'Secondary engine, system or ND picture.', 'จอล่าง: ข้อมูลเครื่องยนต์ชุดรอง หรือระบบ เลือกจากปุ่ม MFD ENG / SYS', 'จอ SD ของ ECAM', { src: 3 });
  both((s, d, t) => lo('as', 'cdu', 'cdu' + s, d * 0.187, 0, 'CDU' + t, 'Keyboard and screen of the FMC. Tap a function key to change page.', 'จอและแป้นพิมพ์ของ FMC ใช้ใส่แผนบิน น้ำหนัก และความเร็ว แตะปุ่มหัวข้อเพื่อเปลี่ยนหน้า', 'MCDU', { w: 0.146, h: 0.232 }));

  /* ----- flying controls ----- */
  both((s, d, t) => {
    it('ctl', 'pit', 'yoke', 'yoke' + s, d * 0.53, 0.77, 'Control wheel · yoke' + t, 'Drag: turn = roll, push / pull = pitch. Both yokes move together.', 'คันบังคับ: ลากซ้ายขวา = เอียง ลากขึ้นลง = เงยก้ม · สองฝั่งเชื่อมกัน ขยับพร้อมกันเสมอ และขยับตามเมื่อออโต้ไพลอตบิน', 'sidestick ข้างตัว สองฝั่งไม่ขยับตามกัน', { w: 0.4, h: 0.24 });
    it('ctl', 'pit', 'free', 'apd' + s, 0, 0, 'A/P disengage switch' + t, 'Red button on the outboard horn: disconnects the autopilot.', 'ปุ่มแดงบนเขาด้านนอกของคันบังคับ: ตัดออโต้ไพลอต กดซ้ำเพื่อดับเสียงเตือน', 'ปุ่มแดงบน sidestick', { w: 0.03, h: 0.03 });
    it('ctl', 'pit', 'free', 'trim' + s, 0, 0, 'STAB TRIM switches' + t, 'Electric stabilizer trim. The trim wheels on the pedestal turn with it.', 'สวิตช์คู่ปรับแพนหางระดับ (trim) ด้วยไฟฟ้า ต้องขยับทั้งสองอันพร้อมกัน · นักบิน 737 ต้อง trim เองเมื่อบินมือ', 'ไม่ต้อง trim เอง เพราะ autotrim', { w: 0.03, h: 0.03 });
    it('ctl', 'pit', 'free', 'ptt' + s, 0, 0, 'MIC switch' + t, 'Push to talk.', 'สวิตช์กดพูดวิทยุหรือ intercom ด้านหลังเขาคันบังคับ', 'ปุ่ม PTT บน sidestick', { w: 0.03, h: 0.03 });
    it('ctl', 'pit', 'free', 'pedl' + s, d * 0.53, 0.2, 'Rudder pedals' + t, 'Rudder; press the top for wheel brakes.', 'แป้นเหยียบ: คุมหางเสือ กดปลายเท้าบนแป้น = เบรกล้อ', 'เหมือนกัน', { w: 0.4, h: 0.2 });
  });
  it('ctl', 'pit', 'free', 'til', -0.93, 0.76, 'NOSE WHEEL STEERING wheel (tiller)', 'Steers the nose wheel while taxiing. Captain side.', 'พวงมาลัยเลี้ยวล้อหน้าตอนแท็กซี่ อยู่ฝั่งกัปตัน (บางสายการบินมีฝั่ง F/O ด้วย)', 'tiller มีทั้งสองฝั่ง', { w: 0.16, h: 0.16 });

  /* ----- pedestal: throttle quadrant (k 'lev' = lever built by hand; u = drag pixels per step) ----- */
  const th = (k, id, n, en, t, ab, o) => it('thr', 'pit', k, id, 0, 0, n, en, t, ab, o);
  [1, 2].forEach((i) => {
    th('lev', 'tl' + i, 'Thrust lever ' + i, 'Forward thrust. Moves by itself when the autothrottle works. Drag moves both; Shift + drag moves one.', 'คันเร่งเครื่องยนต์ ' + i + ': ดันไปหน้า = แรงขับเพิ่ม · เมื่อ A/T ทำงาน คันเร่งจะขยับเองให้เห็น · ลาก = ขยับสองคันพร้อมกัน กด Shift ค้าง = คันเดียว', 'คันเร่งมีล็อก IDLE · CL · FLX/MCT · TOGA และไม่ขยับเอง', { w: 0.07, h: 0.04, step: 1, u: 5 });
    th('lev', 'rv' + i, 'Reverse thrust lever ' + i, 'Lift after landing with the thrust levers at idle.', 'คันถอยแรงขับ (reverse) เครื่อง ' + i + ': ยกขึ้นหลังล้อแตะพื้น เพื่อช่วยเบรก ยกได้เมื่อคันเร่งอยู่ IDLE เท่านั้น', 'ยกสลักแล้วดึงคันเร่งลงช่อง REV', { w: 0.03, h: 0.03 });
    th('lev', 'ga' + i, 'TO/GA switch ' + i, 'Take-off or go-around thrust and guidance.', 'ปุ่ม TO/GA: กดตอนวิ่งขึ้น หรือเมื่อยกเลิกการลงจอด (go-around) เครื่องเร่งและเส้น F/D ชี้ให้ไต่', 'ดันคันเร่งไปสุดที่ TOGA', { w: 0.016, h: 0.016 });
    th('lev', 'ad' + i, 'A/T disengage switch ' + i, 'Disconnects the autothrottle; push again to cancel the warning.', 'ปุ่มปลายคันเร่ง: ตัดคันเร่งอัตโนมัติ กดซ้ำเพื่อดับไฟ A/T', 'ปุ่มแดงข้างคันเร่ง (A/THR instinctive disconnect)', { w: 0.016, h: 0.016 });
  });
  th('lev', 'sb', 'SPEED BRAKE lever', 'DOWN, ARMED for landing, FLIGHT DETENT in the air, UP on the ground.', 'คันเบรกอากาศ: DOWN = เก็บ · ARMED = กางเองเมื่อล้อแตะพื้น · FLIGHT DETENT = กางได้มากสุดตอนบิน · UP = ใช้บนพื้นเท่านั้น', 'คัน SPEED BRAKE: ดึงขึ้นเพื่อ ARM', { w: 0.03, h: 0.04, pos: ['DOWN', 'ARMED', '50%', 'FLIGHT DETENT', 'UP'], v: 0, u: 16 });
  th('lev', 'fl', 'FLAP lever', 'UP 1 2 5 10 15 25 30 40, with gates at 1 and 15.', 'คันแฟลป 9 ตำแหน่ง มีบ่ากั้นที่ 1 และ 15 กันเลื่อนเลยตอน go-around · ลงจอดปกติใช้ 30 หรือ 40', 'คันแฟลป 0 · 1 · 2 · 3 · FULL', { w: 0.03, h: 0.04, step: 1, u: 14 });
  both((s0, d, t) => th('lev', 'tw' + s0, 'STAB TRIM wheel' + t, 'Turns with electric or autopilot trim; can be turned by hand.', 'วงล้อปรับแพนหางระดับ: หมุนเองทุกครั้งที่ trim ทำงาน และหมุนมือได้เมื่อไฟฟ้าใช้ไม่ได้ มีแถบขาวให้เห็นว่ากำลังหมุน', 'วงล้อ pitch trim ข้างคันเร่ง ปกติไม่ต้องแตะ', { w: 0.03, h: 0.16, step: 1, u: 6 }));
  th('lev', 'ti', 'STAB TRIM indicator', 'Trim in units. The green band is the take-off range.', 'เข็มบอกค่า trim (units) แถบเขียวคือช่วงที่ใช้วิ่งขึ้นได้ ถ้าอยู่นอกแถบจะมีเสียงเตือนตอนเร่งเครื่อง', 'ตัวเลขข้างวงล้อ trim', { w: 0.02, h: 0.12, info: 1 });
  const sl = (k, id, x, y, n, en, t, ab, o) => it('thr', 'sl', k, id, x, y, n, en, t, ab, o);
  [1, 2].forEach((i) => sl('slev', 'st' + i, i < 2 ? -0.0145 : 0.0145, 0.038, 'ENGINE START lever ' + i, 'IDLE opens the fuel; CUTOFF shuts the engine down.', 'คันสตาร์ตเครื่อง ' + i + ': IDLE = จ่ายเชื้อเพลิงและจุดระเบิด (ตอนสตาร์ตยกเมื่อ N2 ถึง 25%) · CUTOFF = ดับเครื่อง', 'สวิตช์ ENG MASTER ' + i, { w: 0.026, h: 0.02, pos: ['IDLE', 'CUTOFF'], v: 0, u: 30 }));
  sl('slev', 'pb', -0.09, -0.012, 'PARKING BRAKE lever', 'Press both brake pedals, then pull the lever up.', 'คันเบรกจอด: เหยียบเบรกสองเท้าก่อนแล้วดึงขึ้น ไฟแดงข้าง ๆ ติด', 'ปุ่มหมุน PARK BRK', { w: 0.03, h: 0.022, pos: ['OFF', 'SET'], v: 0, u: 24 });
  sl('an', 'pbl', -0.058, 0.012, 'PARKING BRAKE light', 'Red: parking brake is set.', 'ไฟแดง: เบรกจอดทำงานอยู่', 'ข้อความ PARK BRK บนจอ ECAM', { w: 0.013, h: 0.013, col: 'r', tx: ['●', ''] });
  sl('pb', 'horn', 0.054, 0.05, 'HORN CUTOUT', 'Silences the landing gear warning horn.', 'ปิดเสียงเตือนล้อยังไม่กาง (ปิดไม่ได้ถ้ากางแฟลปมากสำหรับลงจอด)', 'ปุ่ม EMER CANC บนแผง ECAM', { rnd: 1 });
  [['cutM', 'STAB TRIM MAIN ELECT', 'สวิตช์ trim บนคันบังคับ', 0.071], ['cutA', 'STAB TRIM AUTO PILOT', 'trim จากออโต้ไพลอต', 0.098]].forEach(([id, n, t, x]) => sl('tg', id, x, -0.028, n + ' cutout', 'Cuts this electric stabilizer trim. Both to CUTOUT for runaway stabilizer.', 'ตัดไฟของ' + t + ' · ถ้าแพนหางหมุนเอง (runaway stabilizer) ให้ตัดทั้งสองตัว แล้วใช้วงล้อมือ', 'ไม่มี ใช้คอมพิวเตอร์ ELAC / SEC ดูแล', { pos: ['CUTOUT', 'NORMAL'], v: 1 }));

  /* ----- engine / APU fire panel, cargo fire ----- */
  const fp = (k, id, x, y, n, en, t, ab, o) => it('fir', 'fp', k, id, x, y, n, en, t, ab, o);
  [['1', -0.099, 'เครื่องยนต์ 1', 'ENG 1'], ['A', 0, 'APU', 'APU'], ['2', 0.099, 'เครื่องยนต์ 2', 'ENG 2']].forEach(([i, x, t, n]) => fp('slev', 'fh' + i, x, 0.004, n + ' fire switch', 'Pull to isolate, then rotate to discharge a bottle.', 'ก้านดับเพลิง' + t + ': ไฟแดงติดเมื่อมีไฟไหม้ · ดึงขึ้น = ตัดเชื้อเพลิง ไฟฟ้า ลม · หมุน = ฉีดถังดับเพลิง', 'ปุ่ม ' + n + ' FIRE บนเพดาน + ปุ่ม AGENT', { w: 0.026, h: 0.058, pos: ['IN', 'PULLED', 'DISCHARGED'], v: 0, u: 22 }));
  [['1', -0.139], ['2', 0.05]].forEach(([i, x]) => { fp('tg', 'od' + i, x, 0.022, 'OVHT DET ' + i, 'Detector loop: A, NORMAL (both) or B.', 'เลือกวงจรตรวจความร้อนเครื่อง ' + i + ': NORMAL = ใช้ทั้งสองวงจร A และ B', 'ปุ่ม LOOP A / B เลือกเองอัตโนมัติ', { pos: ['B', 'NORMAL', 'A'], v: 1 }); fp('an', 'oh' + i, x, -0.006, 'ENG ' + i + ' OVERHEAT', 'Amber: engine overheat.', 'ไฟเหลือง: เครื่อง ' + i + ' ร้อนเกิน ให้ลดคันเร่ง', 'ECAM ENG ' + i + ' BLEED LEAK / OVHT', { w: 0.029, h: 0.0145, col: 'a', tx: ['ENG ' + i, 'OVERHEAT'] }); });
  [['ww', 'WHEEL WELL', 'r', 'ไฟแดง: ไฟไหม้ในช่องเก็บล้อ', 'ECAM L/G BAY'], ['ffl', 'FAULT', 'a', 'ไฟเหลือง: วงจรตรวจไฟเครื่องยนต์เสีย', 'ECAM ENG FIRE LOOP'], ['adi', 'APU DET INOP', 'a', 'ไฟเหลือง: วงจรตรวจไฟ APU เสีย', 'ECAM APU FIRE LOOP']].forEach(([id, n, c0, t, ab], i) => fp('an', id, -0.0495, 0.024 - i * 0.0175, n, 'Fire detection light.', t, ab, { w: 0.033, h: 0.0145, col: c0, tx: id === 'adi' ? ['APU DET', 'INOP'] : [n, ''] }));
  fp('tg', 'ftst', -0.139, -0.031, 'Fire TEST switch', 'FAULT/INOP or OVHT/FIRE: tests lights and bell.', 'ทดสอบระบบตรวจไฟ: OVHT/FIRE = ไฟแดงและกริ่งต้องดังครบ · FAULT/INOP = ทดสอบวงจรเสีย', 'ปุ่ม TEST ข้างปุ่ม FIRE บนเพดาน', { pos: ['FAULT/INOP', 'OFF', 'OVHT/FIRE'], v: 1 });
  fp('pb', 'bellc', 0.028, 0.033, 'BELL CUTOUT', 'Silences the fire bell.', 'หยุดเสียงกริ่งไฟไหม้', 'กดปุ่ม MASTER WARN', { w: 0.018, h: 0.01, txt: '' });
  [['bL', 'L BOTTLE', 'ซ้าย'], ['bR', 'R BOTTLE', 'ขวา'], ['bA', 'APU BOTTLE', 'APU']].forEach(([id, n, t], i) => fp('an', id, 0.147, 0.029 - i * 0.0165, n + ' DISCHARGE', 'Amber: this extinguisher bottle is empty.', 'ไฟเหลือง: ถังดับเพลิง' + t + 'ถูกฉีดหมดแล้ว', 'ไฟ DISCH บนปุ่ม AGENT', { w: 0.036, h: 0.014, col: 'a', tx: [n, 'DISCHARGE'] }));
  fp('tg', 'etst', 0.139, -0.031, 'EXT TEST switch', 'Tests the bottle circuits: three green lights.', 'ทดสอบวงจรถังดับเพลิง ไฟเขียวต้องติดครบสามดวง', 'ปุ่ม TEST เดียวกันบนเพดาน', { pos: ['1', 'OFF', '2'], v: 1 });
  fp('an', 'egl', 0.166, -0.031, 'EXT TEST lights', 'Three green lights: circuits are good.', 'ไฟเขียวสามดวง: วงจรจุดถังดับเพลิงใช้ได้', 'ไฟ SQUIB / DISCH', { w: 0.021, h: 0.012, col: 'g', tx: ['● ● ●', ''] });
  const cg = (k, id, x, y, n, en, t, ab, o) => it('fir', 'ap', k, id, x, 0.153 + y, n, en, t, ab, o);
  cg('an', 'cgT', -0.052, 0.018, 'Cargo EXT TEST lights', 'Green: cargo bottle circuits are good.', 'ไฟเขียว: วงจรถังดับเพลิงห้องสินค้าใช้ได้', 'ไฟ SMOKE / DISCH ห้องสินค้าบนเพดาน', { w: 0.022, h: 0.011, col: 'g', tx: ['FWD AFT', ''] });
  [['F', 'FWD', -0.018], ['A', 'AFT', 0.014]].forEach(([i, n, x]) => { cg('kn', 'cd' + i, x, 0.003, 'Cargo DET SELECT ' + n, 'Smoke detector loop for this hold.', 'เลือกวงจรตรวจควันห้องสินค้า ' + n + ': NORM = ใช้ทั้งสองวงจร', 'เลือกเองอัตโนมัติ', { pos: ['A', 'NORM', 'B'], v: 1, a0: 50, a1: -50, ring: 0.007, solo: 1 }); cg('pb', 'ca' + i, x, -0.017, 'Cargo ARM ' + n, 'Arms the bottles for this hold. Red FWD / AFT light shows smoke.', 'เตรียมฉีดดับเพลิงห้องสินค้า ' + n + ' กดก่อนแล้วจึงกด DISCH', 'ปุ่ม AGENT ห้องสินค้าบนเพดาน', { bar: 1, w: 0.024, lb: n }); });
  cg('pb', 'cdi', 0.051, -0.017, 'Cargo DISCH', 'Guarded: discharges the cargo bottles after ARM.', 'ปุ่มมีฝาครอบ: ฉีดถังดับเพลิงห้องสินค้า (ต้อง ARM ก่อน)', 'ปุ่ม DISCH AGENT ห้องสินค้า', { bar: 1, w: 0.026, lb: 'DISCH' });
  cg('an', 'cdf', 0.051, 0.018, 'Cargo DETECTOR FAULT', 'Amber: smoke detector fault.', 'ไฟเหลือง: ตัวตรวจควันห้องสินค้าเสีย', 'ECAM SMOKE DET FAULT', { w: 0.03, h: 0.0135, col: 'a', tx: ['DETECTOR', 'FAULT'] });
  cg('pb', 'cgt', -0.052, -0.015, 'Cargo FIRE TEST', 'Tests the cargo fire system.', 'ทดสอบระบบดับเพลิงห้องสินค้า', 'ปุ่ม TEST ห้องสินค้าบนเพดาน', { rnd: 1 });

  /* ----- radios and trim on the aft pedestal ----- */
  const ra = (k, id, x, y, n, en, t, ab, o) => it('rad', 'ap', k, id, x, y, n, en, t, ab, o);
  const RADIO = [['c1', 'VHF 1', -0.15, 0.153], ['c2', 'VHF 2', 0.15, 0.153], ['c3', 'VHF 3', 0, 0.021], ['n1', 'NAV 1', -0.15, 0.087], ['n2', 'NAV 2', 0.15, 0.087]];
  RADIO.forEach(([id, n, x, y]) => { const nav = id[0] === 'n', ab = nav ? 'หน้า RAD NAV ใน MCDU (สำรองที่แผง RMP)' : 'แผง RMP';
    ra('win', id + 'A', x - 0.036, y + 0.012, n + ' ACTIVE', 'Frequency in use.', nav ? 'ความถี่ VOR / ILS ที่ใช้อยู่' : 'ความถี่วิทยุที่ใช้พูดอยู่ตอนนี้', ab, { w: 0.044, rad: 1 });
    ra('win', id + 'S', x + 0.036, y + 0.012, n + ' STANDBY', 'Next frequency, set with the knob.', 'ความถี่ถัดไปที่ตั้งรอไว้', ab, { w: 0.044, rad: 1 });
    ra('pb', id + 'T', x, y + 0.012, n + ' TFR', 'Swaps ACTIVE and STANDBY.', 'สลับความถี่ ACTIVE กับ STANDBY ใช้ทุกครั้งที่ ATC ให้เปลี่ยนความถี่', nav ? ab : 'ปุ่มลูกศรสองทางบน RMP', { bar: 1, w: 0.014, lb: 'TFR' });
    ra('en', id + 'M', x + 0.042, y - 0.0155, n + ' MHz', 'Outer knob: whole MHz.', 'วงนอก: ปรับเลขหน้าจุด (MHz)', ab, { r: 0.0118, low: 1 });
    ra('en', id + 'K', x + 0.042, y - 0.0155, n + ' kHz', 'Inner knob: decimals.', 'ปุ่มใน: ปรับเลขหลังจุด (' + (nav ? '50' : '25') + ' kHz)', ab, { r: 0.0075, lift: 0.013 });
    ra('pb', id + 'X', x - 0.042, y - 0.017, n + ' TEST', 'Tests this receiver.', nav ? 'ทดสอบเครื่องรับ VOR / ILS' : 'ทดสอบวิทยุ เปิดเสียงซ่าให้ได้ยิน', 'ทดสอบในหน้า AIDS / BITE', { rnd: 1 }); });
  both((s0, d, t) => { const x = d * 0.15, y = 0.009;
    ra('cell', 'mic' + s0, x, y + 0.031, 'ACP mic selector' + t, 'Which radio or interphone the microphone uses.', 'เลือกว่าไมค์จะพูดออกทางไหน: วิทยุ 1 2 3 · FLT = ห้องนักบิน · SVC = ช่างใต้เครื่อง · PA = ประกาศห้องโดยสาร', 'ปุ่มส่ง (CALL/ON) บนแผง ACP', { w: 0.126, h: 0.013, cells: ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'FLT', 'SVC', 'PA'], v: 0, one: 1 });
    ra('cell', 'rx' + s0, x, y + 0.002, 'ACP receiver switches' + t, 'Push in or out: what this pilot hears.', 'เลือกว่าจะฟังช่องไหนบ้าง เปิดพร้อมกันได้หลายช่อง และหมุนปรับเสียงได้', 'ปุ่มหมุนรับฟังบนแผง ACP', { w: 0.126, h: 0.024, cells: ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'FLT', 'SVC', 'NAV1', 'NAV2', 'ADF1', 'ADF2', 'MKR'], cols: 6, v: 0 });
    ra('tg', 'rt' + s0, x - 0.052, y - 0.03, 'R/T - I/C' + t, 'Talk on the radio or on the interphone.', 'กดค้าง R/T = พูดวิทยุ · I/C = พูดในห้องนักบิน', 'สวิตช์ INT/RAD บน ACP', { pos: ['I/C', 'OFF', 'R/T'], v: 1 });
    ra('tg', 'mb' + s0, x - 0.022, y - 0.03, 'MASK - BOOM' + t, 'Oxygen mask or headset microphone.', 'เลือกไมค์จากหน้ากากออกซิเจน (MASK) หรือหูฟัง (BOOM)', 'สวิตช์ AUDIO SWITCHING / MASK', { pos: ['MASK', 'BOOM'], v: 1 });
    ra('kn', 'vb' + s0, x + 0.015, y - 0.03, 'Filter V - B - R' + t, 'Voice, both, or range (Morse ident) of a navaid.', 'กรองเสียงสถานี VOR / ADF: V = เสียงพูด · B = ทั้งคู่ · R = รหัสมอร์ส', 'ปุ่ม VOICE บน ACP', { pos: ['V', 'B', 'R'], v: 1, a0: 55, a1: -55, ring: 0.0075, solo: 1 });
    ra('tg', 'an' + s0, x + 0.05, y - 0.03, 'ALT - NORM' + t, 'ALT: emergency VHF only if the panel fails.', 'NORM = ปกติ · ALT = ใช้เมื่อแผงเสีย เหลือวิทยุเครื่องเดียว', 'AUDIO SWITCHING บนเพดาน', { pos: ['ALT', 'NORM'], v: 1 }); });
  ra('win', 'xpW', 0, 0.102, 'Transponder code', 'Four digit squawk.', 'รหัส squawk 4 หลัก: 7500 = ถูกจี้ · 7600 = วิทยุเสีย · 7700 = ฉุกเฉิน', 'แผง ATC / TCAS ที่แท่นกลาง', { w: 0.032, rad: 1 });
  ra('en', 'xpL', -0.045, 0.083, 'Code selector (left)', 'First two digits.', 'หมุนตั้งรหัสสองหลักแรก (เลข 0 ถึง 7)', 'แป้นตัวเลข ATC', { r: 0.0095, low: 1 });
  ra('en', 'xpR', 0.045, 0.083, 'Code selector (right)', 'Last two digits.', 'หมุนตั้งรหัสสองหลักหลัง', 'แป้นตัวเลข ATC', { r: 0.0095, low: 1 });
  ra('kn', 'xpM', 0, 0.075, 'Transponder / TCAS mode', 'STBY, ALT OFF, ALT ON, TA, TA/RA.', 'STBY = พัก · ALT ON = ส่งความสูง · TA/RA = TCAS เตือนและสั่งหลบ (ใช้ปกติตอนบิน)', 'STBY / AUTO / ON + TA / TA/RA', { pos: ['STBY', 'ALT OFF', 'ALT ON', 'TA', 'TA/RA'], v: 4, a0: 80, a1: -80, ring: 0.0095, solo: 1 });
  ra('pb', 'xpI', 0.0235, 0.103, 'IDENT', 'Highlights this aircraft on the radar screen.', 'กดเมื่อ ATC สั่ง "squawk ident" ให้จุดบนเรดาร์เด่นขึ้น', 'ปุ่ม IDENT', { rnd: 1 });
  ra('tg', 'xpS', -0.0265, 0.103, 'ATC 1 / 2', 'Which transponder is used.', 'เลือกใช้ transponder ตัวที่ 1 หรือ 2', 'สวิตช์ ATC 1/2', { pos: ['2', '1'], v: 1 });
  ra('gauge', 'rti', 0, -0.022, 'RUDDER TRIM indicator', 'Rudder trim in units left or right.', 'เข็มบอก rudder trim กี่ units ซ้ายหรือขวา', 'ช่องตัวเลข RUD TRIM', { w: 0.09, h: 0.0145, flat: 1 });
  ra('en', 'rtk', 0.034, -0.07, 'RUDDER TRIM', 'Turns the nose left or right without pedal force.', 'หมุนตั้งหางเสือค้างไว้ ใช้เมื่อเครื่องยนต์ดับข้างหนึ่ง จะได้ไม่ต้องเหยียบค้าง', 'ปุ่มหมุน RUD TRIM', { r: 0.019 });
  ra('tg', 'ailt', -0.036, -0.068, 'AILERON TRIM', 'Two switches pushed together: LEFT or RIGHT WING DOWN.', 'สวิตช์คู่ปรับปีกเอียงค้าง ต้องดันสองอันพร้อมกัน', 'ไม่มี (fly-by-wire จัดการให้)', { pos: ['LEFT WING DOWN', 'OFF', 'RIGHT WING DOWN'], v: 1, side: 1 });
  ra('free', 'prn', 0, -0.1485, 'PRINTER', 'Prints messages, weather and clearances.', 'เครื่องพิมพ์ข้อความจากพื้น ข่าวอากาศ และใบอนุญาต (มีตามสายการบิน)', 'เครื่องพิมพ์ที่แท่นกลาง', { w: 0.13, h: 0.06 });
  ra('kn', 'wxM', -0.193, -0.0645, 'WEATHER RADAR mode', 'TEST, WX, WX + turbulence, MAP.', 'โหมดเรดาร์อากาศ: WX = ฝน · WX/T = ฝนและความปั่นป่วน · MAP = พื้นดิน', 'แผง WX RADAR', { pos: ['TEST', 'WX', 'WX/T', 'MAP'], v: 1, a0: 60, a1: -60, ring: 0.008, solo: 1 });
  ra('en', 'wxT', -0.15, -0.067, 'WEATHER RADAR TILT', 'Antenna up or down.', 'ปรับเสาเรดาร์เงยหรือก้ม ให้เห็นเมฆที่ความสูงบิน', 'ปุ่ม TILT', { r: 0.0095 });
  ra('en', 'wxG', -0.107, -0.067, 'WEATHER RADAR GAIN', 'Receiver gain; normally AUTO.', 'ปรับความไวภาพ ปกติใช้ AUTO', 'ปุ่ม GAIN', { r: 0.0095 });
  ra('win', 'adW', 0.124, -0.055, 'ADF frequency', 'NDB frequency in kHz.', 'ความถี่สถานี NDB (kHz)', 'หน้า RAD NAV ใน MCDU', { w: 0.036, rad: 1 });
  ra('en', 'adK', 0.193, -0.067, 'ADF tuning', 'Sets the NDB frequency.', 'หมุนตั้งความถี่ NDB', 'หน้า RAD NAV ใน MCDU', { r: 0.0095 });
  ra('kn', 'adM', 0.153, -0.0745, 'ADF mode', 'ANT: listen only. ADF: needle points at the station.', 'ANT = ฟังอย่างเดียว · ADF = เข็มชี้สถานี', 'ADF เปิดเองเมื่อตั้งความถี่', { pos: ['ANT', 'ADF'], v: 1, a0: 45, a1: -45, ring: 0.0075, solo: 1 });
  ra('cell', 'sel', 0.15, -0.113, 'SELCAL', 'A light and chime when a ground station calls. Push to reset.', 'ไฟและเสียงเมื่อสถานีภาคพื้นเรียกเครื่องเรา จะได้ไม่ต้องฟังวิทยุตลอด กดเพื่อดับ', 'ไฟ CALL บน ACP', { w: 0.12, h: 0.013, cells: ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2'], v: 9, one: 1 });
  [['flP', 'FLOOD', -0.18], ['pnP', 'PANEL', -0.12]].forEach(([id, n, x]) => ra('kn', id, x, -0.159, 'Pedestal ' + n + ' lights', 'Brightness of the pedestal lights.', n === 'FLOOD' ? 'ไฟส่องแท่นกลาง' : 'ไฟตัวหนังสือบนแท่นกลาง', 'ปุ่ม FLOOD LT / INTEG LT', { pos: ['OFF', 'MID', 'BRT'], v: 1, a0: 70, a1: -70, ptr: 0.011 }));
  ra('tg', 'sto', 0.1, -0.155, 'STAB TRIM override', 'OVRD: trim works against the control column cutout.', 'NORM = ปกติ · OVRD = ให้ trim ทำงานได้แม้ดันคันบังคับสวนทาง', 'ไม่มี', { pos: ['OVRD', 'NORM'], v: 1, guard: 1 });
  ra('an', 'dkl', 0.142, -0.155, 'Flight deck door lights', 'LOCK FAIL, or AUTO UNLK when the code was entered.', 'LOCK FAIL = กลอนเสีย · AUTO UNLK = มีคนใส่รหัสฉุกเฉิน กำลังจะเปิดเอง', 'ไฟ OPEN / FAULT ที่แผง COCKPIT DOOR', { w: 0.031, h: 0.018, col: 'a', tx: ['LOCK FAIL', 'AUTO UNLK'] });
  ra('kn', 'dkd', 0.19, -0.159, 'FLT DK DOOR', 'UNLKD, AUTO (locked) or DENY.', 'ประตูห้องนักบิน: UNLKD = ปลดล็อก · AUTO = ล็อก · DENY = ปฏิเสธไม่ให้เข้า', 'สวิตช์ COCKPIT DOOR: UNLOCK · NORM · LOCK', { pos: ['UNLKD', 'AUTO', 'DENY'], v: 1, a0: 55, a1: -55, ptr: 0.0105 });
  OV.items(it, both); OV.link(IT);
  const BY = {}; IT.forEach((d) => { BY[d.id] = d; });

  /* ---------- state + a small flight model (level flight at 3000 ft, gear down, flaps 15) ---------- */
  const FLAPS = [0, 1, 2, 5, 10, 15, 25, 30, 40], FLAPN = ['UP', '1', '2', '5', '10', '15', '25', '30', '40'];
  const RNG = [5, 10, 20, 40, 80, 160, 320, 640];
  const WPT = [['KANOK', 0, 9], ['SAPHA', 3, 16], ['MEKHA', 12, 22], ['TARIN', 22, 18], ['WANDI', 24, 6], ['PHUPA', 16, -4], ['NARAI', 5, -5]];
  const OTHW = [['BUSAR', -9, 14], ['LOMDI', 9, 9], ['CHAON', 15, 30], ['DOKYA', -6, 30]], STNS = [['BKV', -4, 6], ['HNV', 10, 27]], APTS = [['VTBS', 3, -9], ['VTBD', -12, 3], ['VTBU', 28, 26]];
  const SIXS = { L: ['fc', 'irs', 'fuel', 'elec', 'apu', 'ovht'], R: ['ice', 'hyd', 'door', 'eng', 'ovhd', 'air'] };
  function fresh() {
    const s = { t: 0, v: 160, hdg: 2, alt: 3000, vs: 0, bank: 0, pitch: 3.5, e: 0, n: 0, wp: 0, c: {}, spd: 160, sh: 5, sa: 5000, sv: 0, crs: { L: 14, R: 14 }, baro: { L: 1013, R: 1013 }, std: { L: 0, R: 0 }, min: { L: 200, R: 200 },
      at: '', roll: '', pit: '', arm: [], cmd: '', dis: 0, mach: 0, gear: 1, flap: 15, fi: 5, trim: 5, sixT: { L: 0, R: 0 }, fault: null, mc: 0, fire: 0, bell: 0, apw: 0, atw: 0, fmw: 1, gsw: 0, gsi: 0, abd: 0, gpT: 0,
      chr: { L: { m: 0, t: 0 }, R: { m: 0, t: 0 } }, rmi: [0, 0], low: 'ENG', fuelU: 0, page: { L: 'POS', R: 'LEGS' }, yx: 0, yy: 0, held: 0, ped: 0, til: 0, n1: 62, ptt: 0, press: {}, th: [0.55, 0.55], nx: [64, 64.4], fh: 0, bot: { L: 0, R: 0, A: 0 }, g: {}, rt: 0, wt: 2, wg: 0, adf: 293, sq: [2, 1, 4, 5], sb: 0,
      rad: { c1: [118450, 121800], c2: [122950, 124950], c3: [124900, 131800], n1: [109300, 113700], n2: [109300, 108400] } };
    IT.forEach((d) => { if (d.cells) s.g[d.id] = d.one ? d.v : d.cells.map((q, i) => (i < 2 ? 1 : 0)); });
    IT.forEach((d) => { if (d.pos) s.c[d.id] = d.v; }); OV.fresh(s);
    return s;
  }
  const inCmd = (S) => S.cmd === 'A' || S.cmd === 'B', inCws = (S) => S.cmd === 'cA' || S.cmd === 'cB';
  const brgTo = (S) => { const w = WPT[S.wp]; return (Math.atan2(w[1] - S.e, w[2] - S.n) / D2R + 360) % 360; };
  function sim(S, dt) {
    S.t += dt;
    const vms = S.v * 0.5144, fd = S.c.fdL || S.c.fdR || inCmd(S);
    if (!fd) { S.roll = S.pit = ''; }
    /* roll */
    let bt = 0;
    const turnTo = (h, lim) => clamp((((h - S.hdg + 540) % 360) - 180) * 1.3, -lim, lim);
    S.fdR = S.roll === 'HDG SEL' ? turnTo(S.sh, +BY.bank.pos[S.c.bank]) : S.roll === 'LNAV' ? turnTo(brgTo(S), 25) : 0;
    if (inCmd(S)) { bt = S.fdR; S.bank += clamp(bt - S.bank, -5 * dt, 5 * dt); }
    else if (S.held) S.bank = clamp(S.bank + S.yx * 22 * dt, -35, 35);
    else if (inCws(S)) { if (Math.abs(S.bank) < 6) S.bank *= Math.exp(-dt); }
    else S.bank *= Math.exp(-dt * 0.5);
    S.hdg = (S.hdg + 9.81 * Math.tan(S.bank * D2R) / vms / D2R * dt + 360) % 360;
    /* pitch: vertical speed asked for by the mode */
    const da = S.sa - S.alt; let vt = 0;
    if (S.pit === 'V/S') vt = S.sv; else if (S.pit === 'MCP SPD' || S.pit === 'VNAV SPD') vt = da > 0 ? 1900 : -1500; else if (S.pit === 'TO/GA') vt = 2200;
    if (/V\/S|SPD|TO\/GA/.test(S.pit) && vt * da > 0 && Math.abs(da) < Math.max(80, Math.abs(vt) * 0.22)) { S.aq = S.sa; if (S.pit === 'VNAV SPD') S.pit = 'VNAV PTH'; else S.pit = 'ALT ACQ'; }
    if (S.pit === 'ALT ACQ' && Math.abs(S.aq - S.alt) < 15) S.pit = 'ALT HOLD';
    if (/ALT|PTH/.test(S.pit)) vt = clamp((S.aq - S.alt) * 5, -1800, 1800);
    S.fdV = vt;
    if (!inCmd(S)) vt = S.held ? S.yy * 2600 : inCws(S) ? S.vs : S.pit ? S.vs * Math.exp(-dt * 0.4) : 0;
    S.vs += clamp(vt - S.vs, -700 * dt, 700 * dt);
    S.alt = Math.max(500, S.alt + S.vs / 60 * dt); if (S.alt <= 500 && S.vs < 0) S.vs = 0;
    S.trim += clamp((inCmd(S) && S.c.cutA ? 5 + S.vs / 2500 : S.trim) - S.trim, -0.1 * dt, 0.1 * dt);
    /* speed */
    const tgt = S.pit === 'VNAV SPD' || S.pit === 'VNAV PTH' ? (S.fi ? 170 : 220) : S.spd;
    const sbx = [0, 0, 0.5, 0.8, 1][S.c.sb], auto = S.c.at && S.at, on = (i) => S.c['st' + (i + 1)] === 0 && !(S.fh === 1 && !i);
    const need = 58 + S.vs / 80 + (S.gear > 0.5 ? 4 : 0) + S.flap * 0.18 + sbx * 12;
    if (auto) S.v += clamp(tgt - S.v, -1.6 * dt * (1 + sbx), (on(0) && on(1) ? 1.9 : 0.5) * dt);
    else S.v = clamp(S.v + clamp(((S.nx[0] + S.nx[1]) / 2 - need - (S.v - 160) * 0.35) * 0.06, -2.5, 2.5) * dt, 110, 340);
    S.pitch += ((3.5 + S.vs / 420 - (S.v - 160) * 0.05 - S.flap * 0.02 + 0.3) - S.pitch) * (1 - Math.exp(-dt));
    const n1t = S.at === 'GA' ? 95 : clamp(need + clamp(tgt - S.v, -12, 12) * 1.6, 34, 96);
    [0, 1].forEach((i) => { if (auto) S.th[i] += clamp((n1t - 22) / 78 - S.th[i], -0.16 * dt, 0.16 * dt); const t = on(i) ? 22 + S.th[i] * 78 + i * 0.4 : 9; S.nx[i] += (t - S.nx[i]) * (1 - Math.exp(-dt * 0.9)); }); S.n1 = Math.max(S.nx[0], S.nx[1]);
    if (S.c.ff !== 2) S.fuelU += (0.5 + S.n1 / 60) * dt / 3.6 * 0.6;
    S.e += Math.sin(S.hdg * D2R) * S.v / 3600 * dt; S.n += Math.cos(S.hdg * D2R) * S.v / 3600 * dt;
    { const w = WPT[S.wp]; if (Math.hypot(w[1] - S.e, w[2] - S.n) < 0.7) S.wp = (S.wp + 1) % WPT.length; }
    /* gear, flaps */
    const gt = S.c.gear === 2 ? 1 : 0; S.gear = clamp(S.gear + clamp(gt - S.gear, -dt / 5, dt / 5), 0, 1);
    const ft = FLAPS[S.fi]; S.flap += clamp(ft - S.flap, -3 * dt, 3 * dt); S.leM = Math.abs(ft - S.flap) > 0.05 && Math.min(ft, S.flap) < 5;
    ['L', 'R'].forEach((s) => { const c = S.chr[s]; if (c.m === 1) c.t += dt; S.sixT[s] = Math.max(0, S.sixT[s] - dt); });
    S.gpT = Math.max(0, S.gpT - dt);
    if (!S.held && !S.kb) { const k = Math.exp(-dt * 7), tx = inCmd(S) ? clamp((bt - S.bank) / 20, -0.6, 0.6) : 0, ty = inCmd(S) ? clamp((vt - S.vs) / 1500, -0.5, 0.5) : 0; S.yx = tx + (S.yx - tx) * k; S.yy = ty + (S.yy - ty) * k; }
    OV.sim(S, dt);
  }
  /* which annunciators are lit: colour key or '' */
  function lampOf(S, id) {
    const s = id.slice(-1), b = id.slice(0, -1), tst = S.c.lights === 2;
    const w = S.c['wt' + s];
    if (b === 'apW' || b === 'atW' || b === 'fmcW') {
      if (tst) return 'r'; if (w === 0) return 'r'; if (w === 2) return 'a';
      const fl = S.t % 0.8 < 0.45; if (b === 'apW') return S.apw && fl ? 'r' : ''; if (b === 'atW') return S.atw && fl ? 'r' : ''; return S.fmw ? 'a' : '';
    }
    if (tst) return BY[id] && BY[id].col || 'a'; if (b === 'cba') return OV.mainLamp(S, id);
    if (b === 'fire') return (S.fire && !S.bell) || S.c.ftst === 2 ? 'r' : ''; if (b === 'mc') return S.mc || S.sixT[s] > 0 && (S.fault || Object.keys(S.o.oc).length) ? 'a' : '';
    if (b === 'gs') return (S.gsw && !S.gsi) || S.gpT > 0 ? 'a' : '';
    if (/^gr/.test(id)) return S.gear > 0 && S.gear < 1 ? 'r' : ''; if (/^gg/.test(id)) return S.gear === 1 ? 'g' : '';
    if (id === 'leT') return S.leM ? 'a' : ''; if (id === 'leE') return S.fi > 0 && !S.leM && S.flap > 0.5 ? 'g' : '';
    if (id === 'abDis') return S.abd ? 'a' : ''; if (id === 'gpI') return S.gpT > 0 ? 'a' : '';
    if (id === 'sbArm') return S.c.sb === 1 ? 'g' : ''; if (id === 'sbExt') return S.c.sb > 1 && S.fi > 4 ? 'a' : ''; if (id === 'pbl') return S.c.pb ? 'r' : '';
    const ft = S.c.ftst; if (id === 'ww') return ft === 2 ? 'r' : ''; if (id === 'ffl' || id === 'adi') return ft === 0 ? 'a' : ''; if (/^oh/.test(id)) return ft === 2 || (S.fire && id === 'oh1') ? 'a' : ''; if (/^b[LRA]$/.test(id)) return S.bot[id[1]] ? 'a' : '';
    if (id === 'egl') return S.c.etst !== 1 ? 'g' : ''; if (id === 'cgT') return S.cgt > S.t ? 'g' : ''; if (id === 'cdf') return S.cgt > S.t ? 'a' : '';
    return '';
  }
  const modeLit = (S, id) => ({ n1: S.at === 'N1', speed: S.at === 'MCP SPD', vnav: /VNAV/.test(S.pit), lvl: S.pit === 'MCP SPD', hdgSel: S.roll === 'HDG SEL', lnav: S.roll === 'LNAV', vorloc: S.arm.includes('VOR/LOC') && !S.arm.includes('G/S'), app: S.arm.includes('G/S'), altHld: S.pit === 'ALT HOLD' && Math.abs(S.sa - S.alt) > 60, vs: S.pit === 'V/S', cmdA: S.cmd === 'A', cmdB: S.cmd === 'B', cwsA: S.cmd === 'cA', cwsB: S.cmd === 'cB' }[id]);

  /* ---------- pressing / turning: dir = +1 / -1 (a plain press counts as +1). Returns a short Thai result line or '' ---------- */
  function act(S, id, dir) {
    const d = BY[id]; if (!d) return ''; dir = dir || 1;
    const s = id.slice(-1), b = id.slice(0, -1), needFd = () => S.c.fdL || S.c.fdR || inCmd(S);
    const NF = 'ต้องเปิด F/D หรือ CMD ก่อน โหมดนี้จึงทำงาน';
    S.press[id] = S.t; const mine = d.ov || d.rm || b === 'chr'; if (mine) { const m = OV.act(S, d, dir); if (m != null) return m; }
    if (d.pos && d.k !== 'lever' && d.k !== 'lev' && d.k !== 'slev') {
      const o = S.c[id], n = d.pos.length; S.c[id] = dir > 0 && o === n - 1 && !d.stop ? (d.k === 'tg' && n > 1 || d.k === 'kn' ? 0 : o) : clamp(o + dir, 0, n - 1);
      if (id === 'at' && !S.c.at && S.at) { S.at = ''; S.atw = 1; return 'ตัด A/T แล้ว ไฟ A/T กะพริบแดง กดไฟเพื่อดับ'; }
      if (id === 'ff' && S.c.ff === 2) S.fuelU = 0;
      if (id === 'ab') { if (S.c.ab === 0) { S.abd = 1; return 'RTO ใช้บนพื้นก่อนวิ่งขึ้นเท่านั้น ตอนบินอยู่ไฟ AUTO BRAKE DISARM จึงติด'; } S.abd = 0; }
      return d.n + ': ' + d.pos[S.c[id]] + (mine ? OV.after(S, d) : '');
    }
    if (d.cells) { const n = d.cells.length, i = d.cell != null ? d.cell : null; d.cell = null; if (d.one) { S.g[id] = id === 'sel' ? 9 : i != null ? i : (S.g[id] + dir + n) % n; return id === 'sel' ? 'SELCAL: ดับไฟแล้ว' : 'ไมค์: ' + d.cells[S.g[id]]; } const j = i != null ? i : (S.gi = ((S.gi || 0) + dir + n) % n); S.g[id][j] = S.g[id][j] ? 0 : 1; return d.cells[j] + (S.g[id][j] ? ': เปิดฟัง' : ': ปิด'); }
    { const m = /^([cn][123])([TMKX])$/.exec(id); if (m) { const q = S.rad[m[1]], nav = id[0] === 'n', lo = nav ? 108000 : 118000, hi = nav ? 117950 : 136975; if (m[2] === 'T') { q.reverse(); return 'ACTIVE ' + (q[0] / 1000).toFixed(nav ? 2 : 3) + ' MHz'; } if (m[2] === 'X') return d.n + ': ทดสอบแล้ว ใช้ได้'; const st0 = m[2] === 'M' ? 1000 : nav ? 50 : 25, sp = hi - lo + (nav ? 50 : 25); if (m[2] === 'M') { const w = Math.floor((hi - lo) / 1000) + 1, k = Math.floor((q[1] - lo) / 1000); q[1] = lo + ((k + dir + w) % w) * 1000 + (q[1] - lo) % 1000; } else q[1] = lo + (q[1] - lo + dir * st0 + sp) % sp; return 'STANDBY ' + (q[1] / 1000).toFixed(nav ? 2 : 3) + ' · กด TFR เพื่อใช้'; } }
    if (/^tl/.test(id)) { const L = d.solo ? [id === 'tl1' ? 0 : 1] : [0, 1]; d.solo = 0; const was = S.at; S.at = ''; L.forEach((i) => { S.th[i] = clamp(S.th[i] + dir * 0.025, 0, 1); }); return 'คันเร่ง ' + Math.round(S.th[0] * 100) + '% / ' + Math.round(S.th[1] * 100) + '%' + (was ? ' · จับคันเร่งเอง A/T จึงกลับไป ARM' : ''); }
    if (/^rv/.test(id)) { S.rvT = S.t; return S.th[+id[2] - 1] > 0.05 ? 'ยกไม่ได้: คันเร่งต้องอยู่ IDLE ก่อน' : 'ล็อกอยู่: reverse ใช้ได้เมื่ออยู่บนพื้น (ต่ำกว่า 10 ฟุต) เท่านั้น'; }
    if (/^ga/.test(id)) { if (!S.c.fdL && !S.c.fdR) return NF; if (S.c.at) S.at = 'GA'; S.pit = S.roll = 'TO/GA'; S.arm = []; if (S.cmd) { S.cmd = ''; S.apw = 1; } return 'GO-AROUND: ' + (S.c.at ? 'คันเร่งเดินหน้าเอง ' : '') + 'บินตามเส้น F/D ไต่ขึ้น แล้วลดแฟลปเหลือ 15 และเก็บล้อ'; }
    if (/^ad[12]$/.test(id)) { if (S.c.at) { S.c.at = 0; S.at = ''; S.atw = 1; return 'ตัด A/T แล้ว กดอีกครั้งเพื่อดับไฟ'; } S.atw = 0; return 'ดับไฟ A/T แล้ว'; }
    if (/^tw/.test(id)) { S.trim = clamp(S.trim + dir * 0.15, 0, 17); return 'STAB TRIM ' + S.trim.toFixed(1) + ' units'; }
    if (/^fh/.test(id)) { const n = S.c[id], k = id[2]; if (dir < 0) { S.c[id] = 0; if (k === '1') S.fh = 0; return 'ดันก้านกลับ'; } if (!n) { if (!(S.fire && k === '1') && S.c.ftst !== 2) return 'ก้านล็อกอยู่เพราะไม่มีไฟไหม้ (ของจริงกดปุ่ม override ใต้ก้านได้) · ลองเลือก "จำลองเหตุ: ไฟไหม้เครื่องยนต์"'; S.c[id] = 1; if (k === '1' && S.fire) S.fh = 1; return 'ดึงแล้ว: ตัดเชื้อเพลิง ไฟฟ้า ไฮดรอลิก และลมของ' + (k === 'A' ? ' APU' : 'เครื่อง ' + k) + ' · กดต่อเพื่อหมุนฉีดถัง'; } if (n === 1) { S.c[id] = 2; S.bot[k === '1' ? 'L' : k === '2' ? 'R' : 'A'] = 1; if (k === '1' && S.fire) { S.fire = 0; S.bell = 0; S.fault = null; S.mc = 0; } return 'ฉีดถังดับเพลิงแล้ว ไฟ DISCHARGE ติด ' + (k === '1' ? 'และไฟดับ' : ''); } return 'ถังนี้ฉีดหมดแล้ว'; }
    if (d.k === 'lev' && d.pos || d.k === 'slev') { const o = S.c[id], n = clamp(o + dir, 0, d.pos.length - 1); if (o === n && d.pos.length === 2) S.c[id] = 1 - o; else S.c[id] = n; const v = S.c[id]; if (id === 'sb') return 'SPEED BRAKE: ' + d.pos[v] + (v === 4 ? ' · ตอนบินห้ามเกิน FLIGHT DETENT' : v === 1 ? ' · ไฟเขียว SPEED BRAKE ARMED ติด' : ''); if (id === 'pb') return v ? 'ตั้งเบรกจอด ไฟแดงติด (ใช้บนพื้นเท่านั้น)' : 'ปลดเบรกจอด'; return d.n + ': ' + d.pos[v] + (v ? ' · เครื่องยนต์ดับ N1 ตกลง' : ' · จ่ายเชื้อเพลิง เครื่องติดใหม่'); }
    { const D = { rtk: () => { S.rt = Math.round(clamp(S.rt + dir * 0.5, -15, 15) * 2) / 2; return 'RUDDER TRIM ' + (S.rt ? Math.abs(S.rt) + (S.rt < 0 ? ' ซ้าย' : ' ขวา') : '0'); }, wxT: () => { S.wt = clamp(S.wt + dir * 0.5, -15, 15); return 'TILT ' + (S.wt > 0 ? '+' : '') + S.wt + '°'; }, wxG: () => { S.wg = clamp(S.wg + dir, -4, 4); return 'GAIN ' + (S.wg ? (S.wg > 0 ? '+' : '') + S.wg : 'AUTO'); }, adK: () => { S.adf = clamp(S.adf + dir, 190, 1750); return 'ADF ' + S.adf + ' kHz'; }, xpI: () => 'IDENT: จุดของเราเด่นขึ้นบนเรดาร์ ATC', horn: () => 'ปิดเสียงเตือนล้อ (ตอนนี้ไม่มีเสียงเตือน)', bellc: () => { if (S.fire) { S.bell = 1; return 'หยุดเสียงกริ่งแล้ว'; } return 'ตอนนี้ไม่มีเสียงกริ่ง'; }, cgt: () => { S.cgt = S.t + 3; return 'ทดสอบระบบดับเพลิงห้องสินค้า ไฟต้องติดครบ'; }, cdi: () => S.c.caF || S.c.caA ? 'ฉีดถังดับเพลิงห้องสินค้าแล้ว' : 'ต้องกด ARM FWD หรือ AFT ก่อน', fl: () => { const n = clamp(S.fi + dir, 0, 8); if (n === S.fi) return 'แฟลปสุดแล้ว'; S.fi = n; return 'แฟลป ' + FLAPN[n] + (n === 1 || n === 5 ? ' · มีบ่ากั้นที่ตำแหน่งนี้' : ''); } }; if (D[id]) return D[id](); if (id === 'xpL' || id === 'xpR') { const o = id === 'xpL' ? 0 : 2, v = (S.sq[o] * 8 + S.sq[o + 1] + dir + 64) % 64; S.sq[o] = v >> 3; S.sq[o + 1] = v & 7; return 'SQUAWK ' + S.sq.join(''); } if (id === 'caF' || id === 'caA') { S.c[id] = S.c[id] ? 0 : 1; return d.n + (S.c[id] ? ': พร้อมฉีด' : ': ยกเลิก'); } }
    switch (id) {
      case 'gear': S.c.gear = dir > 0 ? (S.c.gear + 1) % 3 : Math.max(0, S.c.gear - 1); return 'คันล้อ: ' + d.pos[S.c.gear] + (S.c.gear === 1 ? ' · ใช้หลังเก็บล้อเรียบร้อยแล้ว' : ' · ไฟแดงติดระหว่างล้อเคลื่อนที่');
      case 'spd': S.spd = clamp(S.spd + dir, 110, 340); return 'ความเร็วที่ตั้ง ' + S.spd + ' kt';
      case 'hdg': S.sh = nrm(S.sh + dir); return 'ทิศที่ตั้ง ' + pad(S.sh, 3) + '°';
      case 'alt': S.sa = clamp(S.sa + dir * 100, 500, 41000); return 'ความสูงที่ตั้ง ' + S.sa + ' ft' + (S.pit === 'ALT HOLD' ? ' · เลือก LVL CHG หรือ V/S เพื่อเริ่มไต่หรือลด' : '');
      case 'crsL': case 'crsR': S.crs[s] = nrm(S.crs[s] + dir); return 'COURSE ' + pad(S.crs[s], 3) + '°';
      case 'minL': case 'minR': S.min[s] = clamp(S.min[s] + dir * 10, 0, 9000); return 'MINS ' + S.min[s] + ' ft';
      case 'baroL': case 'baroR': S.std[s] = 0; S.baro[s] = clamp(S.baro[s] + dir, 950, 1050); return 'BARO ' + S.baro[s] + ' hPa';
      case 'vsW': if (S.pit !== 'V/S') return 'กดปุ่ม V/S ก่อน ล้อหมุนจึงใช้ได้'; S.sv = clamp(S.sv + dir * 100, -6000, 6000); return 'V/S ' + S.sv + ' ft/min';
      case 'co': S.mach = S.mach ? 0 : 1; return S.mach ? 'แสดงเป็น Mach' : 'แสดงเป็น IAS (kt)';
      case 'n1': if (!S.c.at) return 'ต้องเปิด A/T ARM ก่อน'; S.at = S.at === 'N1' ? '' : 'N1'; return S.at ? 'A/T คุมรอบ N1' : 'A/T กลับไป ARM';
      case 'speed': if (!S.c.at) return 'ต้องเปิด A/T ARM ก่อน'; S.at = S.at === 'MCP SPD' ? '' : 'MCP SPD'; return S.at ? 'A/T รักษาความเร็ว ' + S.spd + ' kt' : 'A/T กลับไป ARM';
      case 'lvl': if (!needFd()) return NF; S.pit = 'MCP SPD'; if (S.c.at) S.at = 'N1'; return 'LVL CHG: ไป ' + S.sa + ' ft ที่ ' + S.spd + ' kt' + (inCmd(S) ? '' : ' · ยังไม่ได้เปิด CMD ต้องบินตามเส้น F/D เอง');
      case 'vnav': if (!needFd()) return NF; if (/VNAV/.test(S.pit)) { S.pit = ''; return 'ออกจาก VNAV'; } S.aq = S.sa; S.pit = Math.abs(S.sa - S.alt) < 60 ? 'VNAV PTH' : 'VNAV SPD'; if (S.c.at) S.at = 'FMC SPD'; return 'VNAV: FMC คุมความเร็วและความสูง ช่อง IAS จึงว่าง';
      case 'vs': if (!needFd()) return NF; if (S.pit === 'V/S') { S.pit = ''; return 'ออกจาก V/S'; } S.pit = 'V/S'; S.sv = Math.round(S.vs / 100) * 100; if (S.c.at) S.at = 'MCP SPD'; return 'V/S: หมุนล้อด้านขวาเพื่อตั้งอัตรา';
      case 'altHld': if (!needFd()) return NF; S.pit = 'ALT HOLD'; S.aq = Math.round(S.alt / 10) * 10; if (S.c.at) S.at = 'MCP SPD'; return 'รักษาความสูง ' + S.aq + ' ft';
      case 'hdgSel': if (!needFd()) return NF; S.roll = S.roll === 'HDG SEL' ? '' : 'HDG SEL'; return S.roll ? 'เลี้ยวไป ' + pad(S.sh, 3) + '°' : 'ออกจาก HDG SEL';
      case 'lnav': if (!needFd()) return NF; S.roll = S.roll === 'LNAV' ? '' : 'LNAV'; return S.roll ? 'บินตามเส้นทางไป ' + WPT[S.wp][0] : 'ออกจาก LNAV';
      case 'vorloc': if (!needFd()) return NF; S.arm = S.arm.length ? [] : ['VOR/LOC']; return S.arm.length ? 'VOR/LOC ARM: ตัวขาวบน FMA รอจับแนว' : 'ยกเลิก';
      case 'app': if (!needFd()) return NF; S.arm = S.arm.includes('G/S') ? [] : ['VOR/LOC', 'G/S']; return S.arm.length ? 'APP ARM: รอจับ localizer และ glide slope' : 'ยกเลิก APP';
      case 'spdInt': if (!/VNAV/.test(S.pit)) return 'ใช้ได้เฉพาะตอนเปิด VNAV'; S.spdO = !S.spdO; return S.spdO ? 'ช่อง IAS เปิดให้ตั้งเอง ยังอยู่ใน VNAV' : 'คืนความเร็วให้ FMC';
      case 'altInt': return /VNAV/.test(S.pit) ? 'ลบข้อจำกัดความสูงถัดไปใน FMC แล้ว' : 'ใช้ได้เฉพาะตอนเปิด VNAV';
      case 'cmdA': case 'cmdB': case 'cwsA': case 'cwsB': {
        if (S.dis) return 'คาน DISENGAGE ยังดึงลงอยู่ ยกขึ้นก่อน'; const k = (id[1] === 'm' ? '' : 'c') + s;
        if (S.cmd === k) { S.cmd = ''; S.apw = 1; return 'ออโต้ไพลอตหลุด ไฟ A/P กะพริบแดง กดไฟเพื่อดับ'; }
        S.cmd = k; S.apw = 0; if (id[1] === 'm') { if (!S.pit) { S.pit = 'ALT HOLD'; S.aq = Math.round(S.alt / 100) * 100; } if (!S.roll) { S.roll = 'HDG SEL'; S.sh = nrm(S.hdg); } if (S.c.at && !S.at) S.at = 'MCP SPD'; } return d.n + ' ทำงาน';
      }
      case 'dis': S.dis = S.dis ? 0 : 1; if (S.dis && S.cmd) { S.cmd = ''; S.apw = 1; } return S.dis ? 'ดึงลง: ตัดออโต้ไพลอตทั้งหมด แถบเหลืองโผล่' : 'ยกขึ้น: เปิดออโต้ไพลอตได้อีก';
      case 'apdL': case 'apdR': if (S.cmd) { S.cmd = ''; S.apw = 1; return 'ตัดออโต้ไพลอตแล้ว กดอีกครั้งเพื่อดับไฟและเสียง'; } S.apw = 0; return 'ดับไฟ A/P แล้ว';
      case 'trimL': case 'trimR': if (!S.c.cutM) return 'สวิตช์ MAIN ELECT อยู่ที่ CUTOUT trim ไฟฟ้าจึงไม่ทำงาน ใช้วงล้อมือแทน'; S.trim = clamp(S.trim + dir * 0.3, 0, 15); return 'STAB TRIM ' + S.trim.toFixed(1) + ' units' + (inCmd(S) ? ' · ของจริงการกด trim จะทำให้ออโต้ไพลอตหลุด' : '');
      case 'pttL': case 'pttR': return 'กดค้างเพื่อพูด ปล่อยเพื่อฟัง';
      case 'pedlL': case 'pedlR': S.ped = S.ped > 0 ? -1 : 1; S.pedT = S.t; return S.ped > 0 ? 'เหยียบขวา: หัวเบนขวา' : 'เหยียบซ้าย: หัวเบนซ้าย';
      case 'til': S.til = S.til > 0 ? -1 : 1; S.tilT = S.t; return 'หมุน tiller ' + (S.til > 0 ? 'ขวา' : 'ซ้าย') + ' (ใช้ตอนอยู่บนพื้น)';
      case 'fireL': case 'fireR': if (S.fire && !S.bell) { S.bell = 1; return 'หยุดเสียงกริ่งแล้ว ต่อไปทำ checklist ไฟไหม้'; } return 'ตอนนี้ไม่มีไฟไหม้';
      case 'mcL': case 'mcR': if (S.mc) { S.mc = 0; return 'ดับ MASTER CAUTION แล้ว ระบบยังผิดปกติอยู่ กด six pack เพื่อเรียกดูอีกครั้ง'; } return 'ตอนนี้ไม่มีเตือน';
      case 'sixL': case 'sixR': S.sixT.L = S.sixT.R = 2.5; return 'RECALL: ไฟทั้ง 6 ช่องติดเพื่อทดสอบ แล้วเหลือเฉพาะระบบที่ผิดปกติ';
      case 'apWL': case 'apWR': S.apw = 0; return 'ดับไฟ A/P'; case 'atWL': case 'atWR': S.atw = 0; return 'ดับไฟ A/T'; case 'fmcWL': case 'fmcWR': S.fmw = 0; return 'รับทราบข้อความ FMC';
      case 'gsL': case 'gsR': if (S.gsw) { S.gsi = 1; return 'ปิดเสียง GLIDESLOPE แล้ว'; } return 'ตอนนี้ไม่ได้ต่ำกว่าแนวร่อน';
      case 'gpT': S.gpT = 3; return 'ทดสอบ GPWS: ไฟ BELOW G/S และ INOP ติด';
      case 'mfdE': S.low = S.low === 'ENG' ? '' : 'ENG'; return S.low ? 'จอล่าง: ENG' : 'จอล่าง: ดับ (ปกติตอนบินปล่อยว่างไว้)';
      case 'mfdS': S.low = S.low === 'SYS' ? '' : 'SYS'; return S.low ? 'จอล่าง: SYS' : 'จอล่าง: ดับ';
      case 'flapG': S.fi = (S.fi + (dir > 0 ? 1 : FLAPS.length - 1)) % FLAPS.length; return 'แฟลป ' + FLAPN[S.fi];
      case 'rmi': S.rmi = S.rmi[0] ? [0, 0] : [1, 1]; return S.rmi[0] ? 'เข็ม = ADF' : 'เข็ม = VOR';
      case 'clkL': case 'clkR': { const c = S.chr[s]; c.m = (c.m + 1) % 3; if (!c.m) c.t = 0; return ['ล้างเข็มจับเวลา', 'เริ่มจับเวลา', 'หยุดเวลา'][c.m]; }
      case 'yokeL': case 'yokeR': return inCmd(S) ? 'CMD ทำงานอยู่ คันบังคับขยับตามออโต้ไพลอตเอง' : 'ลากคันบังคับเพื่อบินเอง';
    }
    if (/^cdu/.test(id)) { const P = Object.keys(PAGES); S.page[s] = P[(P.indexOf(S.page[s]) + (dir > 0 ? 1 : P.length - 1)) % P.length]; return 'CDU หน้า ' + S.page[s]; }
    if (/^(fpv|mtrs|ctr|tfc|wxr|sta|wpt|arpt|data|pos|terr)$/.test(b)) { S.c[id] = S.c[id] ? 0 : 1; if (id === 'wxr' + s && S.c[id]) S.c['terr' + s] = 0; if (id === 'terr' + s && S.c[id]) S.c['wxr' + s] = 0; return d.n + (S.c[id] ? ': แสดง' : ': ซ่อน'); }
    return '';
  }
  const pushStd = (S, s) => { S.std[s] = S.std[s] ? 0 : 1; return S.std[s] ? 'BARO: STD (1013)' : 'BARO: ' + S.baro[s] + ' hPa'; };
  /* demo faults */
  const FAULTS = [
    ['ปกติ', () => {}, 'ทุกระบบปกติ'],
    ['น้ำมันแรงดันต่ำ', (S) => { S.mc = 1; S.fault = 'fuel'; }, 'MASTER CAUTION ติดพร้อมช่อง FUEL: เงยดูแผงเชื้อเพลิงบนเพดาน แล้วกด MASTER CAUTION เพื่อดับ'],
    ['ไฮดรอลิกเสีย', (S) => { S.mc = 1; S.fault = 'hyd'; }, 'ช่อง HYD ติดที่ฝั่ง F/O: นักบินต้องบอกกันว่าไฟติดฝั่งไหน'],
    ['ไฟไหม้เครื่องยนต์', (S) => { S.fire = 1; S.bell = 0; S.mc = 1; S.fault = 'ovht'; }, 'FIRE WARN ติดทั้งสองฝั่งพร้อมเสียงกริ่ง: กดเพื่อหยุดเสียง แล้วไปที่แท่นกลาง ดึงก้านดับเพลิง 1 (ติดแดง) และหมุนฉีดถัง'],
    ['ต่ำกว่าแนวร่อน', (S) => { S.gsw = 1; S.gsi = 0; }, 'BELOW G/S ติด: ต้องไต่กลับเข้าแนว หรือ go-around'],
    ['ออโต้ไพลอตหลุด', (S) => { S.cmd = ''; S.apw = 1; }, 'ไฟ A/P กะพริบแดง: จับคันบังคับ บินเอง แล้วกดไฟเพื่อดับ']
  ].concat(OV.FAULTS);
  const clearFault = (S) => { S.fh = 0; S.c.fh1 = S.c.fhA = S.c.fh2 = 0; S.bot = { L: 0, R: 0, A: 0 }; S.fault = null; S.mc = S.fire = S.bell = S.gsw = S.gsi = S.apw = S.atw = 0; OV.clear(S); };

  /* ---------- drawing ---------- */
  const FF = '"Arial Narrow", Arial, sans-serif';
  function T2(g, s, x, y, z, col, al) { g.font = '700 ' + z + 'px ' + FF; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function L2(g, x0, y0, x1, y1, col, w) { g.strokeStyle = col; g.lineWidth = w || 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function PL(g, pts, col, w, fill) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (fill) { g.fillStyle = fill; g.fill(); } if (col) { g.strokeStyle = col; g.lineWidth = w || 2; g.stroke(); } }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function horizon(g, x, y, w, h, cy, pit, bank, k) {
    g.save(); rr(g, x, y, w, h, 14); g.clip(); g.translate(x + w / 2, cy); g.rotate(-bank * D2R); const p = pit * k;
    g.fillStyle = '#1F86E0'; g.fillRect(-w, -h * 2 + p, w * 2, h * 2); g.fillStyle = '#8A5326'; g.fillRect(-w, p, w * 2, h * 2); L2(g, -w, p, w, p, C.w, 2);
    for (let a = -30; a <= 30; a += 2.5) { if (!a) continue; const yy = p - a * k, big = a % 10 === 0, l = big ? w * 0.17 : a % 5 === 0 ? w * 0.09 : w * 0.045; if (Math.abs(yy) > h * 0.42) continue; L2(g, -l, yy, l, yy, C.w, 2); if (big) { T2(g, String(Math.abs(a)), -l - w * 0.06, yy, w * 0.062, C.w); T2(g, String(Math.abs(a)), l + w * 0.06, yy, w * 0.062, C.w); } }
    g.restore();
  }
  function drawPFD(g, S, s) {
    g.fillStyle = C.k; g.fillRect(0, 0, 512, 512);
    const cx = 236, cy = 250, kt = S.v, ft = S.alt + (S.std[s] ? 0 : (S.baro[s] - 1013) * 28);
    /* FMA */
    [[108, 'at'], [214, 'r'], [320, 'p']].forEach(([x], i) => { g.fillStyle = '#2B3036'; g.fillRect(x - 6 + i * 2, 6, 104, 46); });
    const arm = S.arm; T2(g, S.at || (S.c.at ? 'ARM' : ''), 154, 20, 18, S.at ? C.g : C.w); T2(g, S.roll || (inCws(S) ? 'CWS R' : ''), 262, 20, 18, S.roll ? C.g : C.a); T2(g, S.pit || (inCws(S) ? 'CWS P' : ''), 370, 20, 18, S.pit ? C.g : C.a);
    if (arm.length) T2(g, 'VOR/LOC', 262, 41, 15, C.w); if (arm.includes('G/S')) T2(g, 'G/S', 370, 41, 15, C.w);
    horizon(g, 108, 112, 256, 276, cy, S.pitch, S.bank, 8.2);
    T2(g, inCmd(S) ? 'CMD' : inCws(S) ? 'CWS' : S.c['fd' + s] ? 'FD' : '', cx, 94, 24, C.g);
    /* bank scale */
    g.save(); g.translate(cx, cy); [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60].forEach((a) => { const r = 122, l = a % 30 ? 8 : 14, q = (a - 90) * D2R; L2(g, Math.cos(q) * r, Math.sin(q) * r, Math.cos(q) * (r + l), Math.sin(q) * (r + l), C.w, 2); });
    PL(g, [[0, -122], [-8, -136], [8, -136], [0, -122]], C.w, 1, C.w); g.rotate(-S.bank * D2R); PL(g, [[0, -120], [-9, -104], [9, -104], [0, -120]], C.w, 2); g.restore();
    /* flight director + wings */
    if (S.c['fd' + s] && (S.roll || S.pit)) { const dx = clamp((S.fdR - S.bank) * 2.2, -70, 70), dy = clamp(-(S.fdV - S.vs) / 1500 * 40, -70, 70); g.save(); L2(g, cx + dx, cy - 66, cx + dx, cy + 66, C.m, 5); L2(g, cx - 66, cy + dy, cx + 66, cy + dy, C.m, 5); g.restore(); }
    [[-1], [1]].forEach(([d]) => PL(g, [[cx + d * 92, cy - 5], [cx + d * 42, cy - 5], [cx + d * 42, cy + 16], [cx + d * 52, cy + 16], [cx + d * 52, cy + 5], [cx + d * 92, cy + 5], [cx + d * 92, cy - 5]], C.w, 2, '#000')); g.fillStyle = '#000'; g.fillRect(cx - 5, cy - 5, 10, 10); g.strokeStyle = C.w; g.strokeRect(cx - 5, cy - 5, 10, 10);
    if (S.c['fpv' + s]) { const y = cy + (S.pitch - S.vs / 60 / (S.v * 1.688) / D2R) * 8.2; g.strokeStyle = C.w; g.lineWidth = 3; g.beginPath(); g.arc(cx, y, 9, 0, 7); g.stroke(); L2(g, cx - 28, y, cx - 9, y, C.w, 3); L2(g, cx + 9, y, cx + 28, y, C.w, 3); L2(g, cx, y - 9, cx, y - 20, C.w, 3); }
    if (arm.length) { [-2, -1, 1, 2].forEach((k) => { g.strokeStyle = C.w; g.lineWidth = 2; g.beginPath(); g.arc(cx + k * 30, 378, 4, 0, 7); g.stroke(); g.beginPath(); g.arc(354, cy + k * 34, 4, 0, 7); g.stroke(); }); PL(g, [[cx + 40, 369], [cx + 49, 378], [cx + 40, 387], [cx + 31, 378], [cx + 40, 369]], C.m, 2); PL(g, [[354, cy - 50], [363, cy - 40], [354, cy - 30], [345, cy - 40], [354, cy - 50]], C.m, 2); }
    if (S.gsw) T2(g, 'GLIDESLOPE', cx, 350, 18, C.a);
    /* speed tape */
    g.fillStyle = '#3A424C'; g.fillRect(14, 72, 70, 356); g.save(); g.beginPath(); g.rect(14, 72, 84, 356); g.clip();
    for (let v = Math.max(30, Math.floor((kt - 65) / 10) * 10); v < kt + 65; v += 10) { const y = cy - (v - kt) * 3; L2(g, 72, y, 84, y, C.w, 2); if (v % 20 === 0) T2(g, String(v), 44, y, 21, C.w); }
    { const mx = S.fi ? [0, 250, 250, 250, 210, 200, 190, 175, 162][S.fi] : 340, y = cy - (mx - kt) * 3, mn = cy - (S.fi > 4 ? 118 - kt : 150 - kt) * 3; g.fillStyle = C.r; for (let q = 60; q < y; q += 12) g.fillRect(85, q, 8, 7); for (let q = mn; q < 430; q += 12) g.fillRect(85, q, 8, 7); }
    { const y = clamp(cy - (S.spd - kt) * 3, 76, 424); PL(g, [[84, y], [94, y - 9], [98, y - 9], [98, y + 9], [94, y + 9], [84, y]], C.m, 2.5); } g.restore();
    PL(g, [[10, cy - 22], [66, cy - 22], [66, cy - 8], [76, cy], [66, cy + 8], [66, cy + 22], [10, cy + 22], [10, cy - 22]], C.w, 2, '#000'); T2(g, String(Math.round(kt)), 38, cy + 1, 27, C.w);
    T2(g, /VNAV/.test(S.pit) && !S.spdO ? String(S.fi ? 170 : 220) : S.mach ? '.' + pad(S.spd / 661 * 1000, 3) : String(S.spd), 48, 56, 24, C.m); T2(g, 'GS ' + Math.round(kt + 8), 48, 444, 17, C.w);
    /* altitude tape */
    g.fillStyle = '#3A424C'; g.fillRect(392, 72, 72, 356); g.save(); g.beginPath(); g.rect(384, 72, 84, 356); g.clip();
    for (let a = Math.floor((ft - 450) / 100) * 100; a < ft + 450; a += 100) { const y = cy - (a - ft) * 0.42; L2(g, 392, y, 403, y, C.w, a % 500 ? 2 : 4); if (a % 200 === 0) T2(g, String(a), 460, y, 18, C.w, 'right'); }
    { const y = clamp(cy - (S.sa - ft) * 0.42, 80, 420); PL(g, [[393, y - 14], [406, y - 14], [406, y + 14], [393, y + 14], [393, y + 7], [401, y], [393, y - 7], [393, y - 14]], C.m, 2.5); } g.restore();
    PL(g, [[466, cy - 22], [406, cy - 22], [406, cy - 8], [396, cy], [406, cy + 8], [406, cy + 22], [466, cy + 22], [466, cy - 22]], C.w, 2, '#000'); T2(g, String(Math.round(ft / 20) * 20), 461, cy + 1, 22, C.w, 'right');
    T2(g, String(S.sa), 428, 56, 24, C.m); if (S.c['mtrs' + s]) T2(g, Math.round(ft * 0.3048) + ' M', 430, 212, 16, C.w);
    T2(g, S.std[s] ? 'STD' : S.c['baU' + s] ? S.baro[s] + ' HPA' : (S.baro[s] * 0.02953).toFixed(2) + ' IN', 430, 445, 20, C.g);
    T2(g, (S.c['minR' + s] ? 'BARO ' : 'RADIO ') + S.min[s], 330, 404, 15, C.g);
    /* vertical speed */
    PL(g, [[474, 140], [492, 140], [508, 190], [508, 310], [492, 360], [474, 360], [474, 140]], null, 0, '#3A424C'); const vy = (v) => { const a = Math.min(6000, Math.abs(v)) / 1000, q = a < 1 ? a * 44 : a < 2 ? 44 + (a - 1) * 28 : 72 + (a - 2) * 6; return cy - Math.sign(v) * q; };
    [1000, 2000, 6000].forEach((v) => [v, -v].forEach((u) => { L2(g, 486, vy(u), 494, vy(u), C.w, 2); T2(g, String(v / 1000), 480, vy(u), 13, C.w); })); L2(g, 510, cy, 488, vy(S.vs), C.w, 4); if (Math.abs(S.vs) > 400) T2(g, String(Math.round(Math.abs(S.vs) / 50) * 50), 486, S.vs > 0 ? 126 : 374, 16, C.w);
    /* heading arc */
    g.save(); g.beginPath(); g.rect(96, 408, 282, 104); g.clip(); g.fillStyle = '#3A424C'; g.beginPath(); g.arc(cx, 612, 176, 0, 7); g.fill();
    for (let d = -45; d <= 45; d += 5) { const h = Math.round(S.hdg / 5) * 5 + d, a = (h - S.hdg - 90) * D2R, r = 176, l = h % 10 ? 8 : 14; L2(g, cx + Math.cos(a) * r, 612 + Math.sin(a) * r, cx + Math.cos(a) * (r - l), 612 + Math.sin(a) * (r - l), C.w, 2); if (h % 10 === 0 && Math.abs(h - S.hdg) < 33) T2(g, String(((h + 360) % 360) / 10), cx + Math.cos(a) * (r - 27), 612 + Math.sin(a) * (r - 27), 16, C.w); }
    { const a = (clamp(((S.sh - S.hdg + 540) % 360) - 180, -44, 44) - 90) * D2R; PL(g, [[-9, 0], [9, 0], [9, -10], [4, -10], [0, -3], [-4, -10], [-9, -10], [-9, 0]].map(([x, y]) => [cx + Math.cos(a) * (178 - y) - Math.sin(a) * x, 612 + Math.sin(a) * (178 - y) + Math.cos(a) * x]), C.m, 2.5); }
    PL(g, [[cx, 438], [cx - 9, 424], [cx + 9, 424], [cx, 438]], C.w, 2); g.restore(); T2(g, pad(S.sh, 3) + ' H', 170, 500, 16, C.m); T2(g, 'MAG', 306, 500, 16, C.g);
    if (S.fmw) T2(g, '', 0, 0, 1, C.a);
  }
  function drawND(g, S, s) {
    g.fillStyle = C.k; g.fillRect(0, 0, 512, 512);
    const md = S.c['mode' + s], rose = !!S.c['ctr' + s] || md === 3, pln = md === 3, rng = RNG[S.c['rng' + s]], cx = 256, cy = rose ? 278 : 430, R = rose ? 186 : 330, H = pln ? 0 : S.hdg, k = (rose ? R : R) / rng;
    T2(g, 'GS', 14, 22, 15, C.w, 'left'); T2(g, String(Math.round(S.v + 8)), 38, 22, 20, C.w, 'left'); T2(g, 'TAS', 84, 22, 15, C.w, 'left'); T2(g, String(Math.round(S.v * (1 + S.alt / 60000))), 116, 22, 20, C.w, 'left'); T2(g, '250°/8', 14, 46, 17, C.w, 'left');
    if (md === 0 || md === 1) { T2(g, (md ? 'VOR 1  ' : 'ILS 1  ') + (S.rad.n1[0] / 1000).toFixed(2), 500, 22, 17, C.g, 'right'); T2(g, 'CRS ' + pad(S.crs[s], 3), 500, 44, 17, C.w, 'right'); }
    else { const w = WPT[S.wp], ds = Math.hypot(w[1] - S.e, w[2] - S.n), u = 37320 + S.t + ds / S.v * 3600; T2(g, w[0], 500, 22, 20, C.m, 'right'); T2(g, pad(Math.floor(u / 3600), 2) + pad(Math.floor(u / 60) % 60, 2) + '.' + Math.floor(u % 60 / 6) + 'Z', 500, 44, 17, C.w, 'right'); T2(g, ds.toFixed(1) + ' NM', 500, 65, 17, C.w, 'right'); }
    if (!pln) { T2(g, 'TRK', cx - 58, 24, 17, C.g); T2(g, 'MAG', cx + 60, 24, 17, C.g); g.strokeStyle = C.w; g.lineWidth = 2; g.strokeRect(cx - 30, 8, 60, 30); T2(g, pad(nrm(S.hdg), 3), cx, 24, 25, C.w); }
    /* compass */
    const A = rose ? 180 : 60; g.strokeStyle = C.w; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, R, (-90 - A) * D2R, (-90 + A) * D2R); g.stroke();
    if (!pln) for (let h = 0; h < 360; h += 5) { const d = ((h - H + 540) % 360) - 180; if (Math.abs(d) > A) continue; const a = (d - 90) * D2R, l = h % 10 ? 8 : 16; L2(g, cx + Math.cos(a) * R, cy + Math.sin(a) * R, cx + Math.cos(a) * (R - l), cy + Math.sin(a) * (R - l), C.w, 2); if (h % 30 === 0) { g.save(); g.translate(cx + Math.cos(a) * (R - 32), cy + Math.sin(a) * (R - 32)); g.rotate(d * D2R); T2(g, String(h / 10), 0, 0, 22, C.w); g.restore(); } }
    else [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]].forEach(([n, x, y]) => T2(g, n, cx + x * (R + 16), cy + y * (R + 16), 20, C.w));
    g.save(); g.beginPath(); g.rect(0, rose ? 76 : 76, 512, 436); g.clip();
    if (!rose) [0.25, 0.5, 0.75].forEach((f) => { g.strokeStyle = '#9AA4B0'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R * f, (-90 - A) * D2R, (-90 + A) * D2R); g.stroke(); });
    if (!rose) T2(g, String(rng / 2), cx - 16, cy - R / 2 - 2, 18, C.w); else T2(g, String(rng / 2), cx - 14, cy - R / 2, 16, C.w);
    const ref = pln ? WPT[S.wp] : [0, S.e, S.n], P = (e, n) => { const de = e - ref[1], dn = n - ref[2], a = -H * D2R; return [cx + (de * Math.cos(a) + dn * Math.sin(a)) * k, cy - (dn * Math.cos(a) - de * Math.sin(a)) * k]; };
    g.beginPath(); if (rose) { g.arc(cx, cy, R - 2, 0, 7); g.clip(); } else { g.arc(cx, cy, R - 2, Math.PI, 0); g.lineTo(512, 512); g.lineTo(0, 512); g.clip(); }
    if (md > 1) {
      const blob = (e, n, r, cols) => cols.forEach((col, i) => { const q = P(e, n), z = r * k * (1 - i * 0.32); g.fillStyle = col; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(q[0], q[1], z * 1.3, z, 0.5, 0, 7); g.fill(); g.globalAlpha = 1; });
      if (S.c['wxr' + s]) { blob(6, 24, 4, ['#00A838', '#E8D800', '#E0302A']); blob(-8, 12, 3, ['#00A838', '#E8D800']); }
      if (S.c['terr' + s]) { blob(-10, 20, 6, ['#0B7A2A', '#B89A00']); blob(18, 28, 5, ['#0B7A2A', '#B89A00', '#C03020']); T2(g, 'TERR', 20, 300, 17, C.c, 'left'); }
      PL(g, [[S.e, S.n]].concat(WPT.slice(S.wp).map((w) => [w[1], w[2]]), WPT.slice(0, S.wp).map((w) => [w[1], w[2]])).slice(0, WPT.length + 1).map((w) => P(w[0], w[1])), C.m, 3);
      WPT.forEach((w, i) => { const q = P(w[1], w[2]), col = i === S.wp ? C.m : C.w; PL(g, [0, 1, 2, 3, 4].map((j) => { const a = j * Math.PI / 2; return [[q[0], q[1] - 10], [q[0] + 10, q[1]], [q[0], q[1] + 10], [q[0] - 10, q[1]]][j % 4]; }), col, 2.5); T2(g, w[0], q[0] + 15, q[1] + 2, 18, col, 'left'); if (S.c['data' + s]) T2(g, ['FL080', '5000', '4000', '3000A'][i % 4], q[0] + 15, q[1] + 20, 15, col, 'left'); });
      const mk = (L, col, f) => L.forEach(([n, e, no]) => { const q = P(e, no); f(q); T2(g, n, q[0] + 13, q[1] + 2, 16, col, 'left'); });
      if (S.c['wpt' + s]) mk(OTHW, C.c, (q) => PL(g, [[q[0], q[1] - 7], [q[0] + 7, q[1] + 6], [q[0] - 7, q[1] + 6], [q[0], q[1] - 7]], C.c, 2));
      if (S.c['sta' + s]) mk(STNS, C.c, (q) => PL(g, [0, 1, 2, 3, 4, 5, 6].map((j) => [q[0] + 9 * Math.cos(j * Math.PI / 3), q[1] + 9 * Math.sin(j * Math.PI / 3)]), C.c, 2));
      if (S.c['arpt' + s]) mk(APTS, C.c, (q) => { g.strokeStyle = C.c; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 8, 0, 7); g.stroke(); });
      if (S.c['tfc' + s]) [[4, 9, '+12'], [-6, 5, '-08']].forEach(([e, n, a]) => { const q = P(S.e + e, S.n + n); PL(g, [[q[0], q[1] - 9], [q[0] + 9, q[1]], [q[0], q[1] + 9], [q[0] - 9, q[1]], [q[0], q[1] - 9]], C.w, 2); T2(g, a, q[0], q[1] - 17, 14, C.w); });
      if (S.c['pos' + s]) { const q = P(S.e + 0.3, S.n + 0.2); g.strokeStyle = C.w; g.strokeRect(q[0] - 4, q[1] - 4, 8, 8); T2(g, 'GPS', q[0] + 10, q[1], 12, C.w, 'left'); }
    } else { g.save(); g.translate(cx, cy); g.rotate((S.crs[s] - H) * D2R); L2(g, 0, -R + 24, 0, -60, C.w, 4); L2(g, 0, 60, 0, R - 24, C.w, 4); L2(g, md ? -14 : 26, -52, md ? -14 : 26, 52, C.m, 5); [-2, -1, 1, 2].forEach((j) => { g.strokeStyle = C.w; g.lineWidth = 2; g.beginPath(); g.arc(j * 34, 0, 5, 0, 7); g.stroke(); }); g.restore(); }
    if (S.c['tfc' + s]) T2(g, 'TFC', 20, 340, 17, C.c, 'left');
    g.restore();
    if (!pln) { const d = ((S.sh - H + 540) % 360) - 180; if (Math.abs(d) < A) { g.save(); g.translate(cx, cy); g.rotate(d * D2R); g.setLineDash([8, 8]); L2(g, 0, 0, 0, -R, C.m, 2); g.setLineDash([]); PL(g, [[-13, -R], [13, -R], [13, -R - 12], [6, -R - 12], [0, -R - 3], [-6, -R - 12], [-13, -R - 12], [-13, -R]], C.m, 2.5); g.restore(); }
      [['v1', 0, 25, '#35E04A'], ['v2', 1, 310, '#3FD0FF']].forEach(([id, w, b, col]) => { const v = S.c[id + s]; if (v === 1) return; const cc = v ? C.g : C.c, dd = ((b + (v ? 0 : 40) - H + 540) % 360) - 180; g.save(); g.translate(cx, cy); g.rotate(dd * D2R); if (w) { L2(g, -4, -R + 4, -4, -R + 44, cc, 2.5); L2(g, 4, -R + 4, 4, -R + 44, cc, 2.5); } else L2(g, 0, -R + 4, 0, -R + 44, cc, 3); g.restore(); T2(g, (v ? 'VOR ' : 'ADF ') + (w + 1), w ? 500 : 14, 470, 18, cc, w ? 'right' : 'left'); if (v) T2(g, 'DME 12.4', w ? 500 : 14, 492, 16, cc, w ? 'right' : 'left'); });
      if (md > 1 && !rose) L2(g, cx, cy - 26, cx, cy - R, C.w, 1.5); }
    if (!pln) PL(g, [[cx, cy - 24], [cx - 15, cy + 14], [cx + 15, cy + 14], [cx, cy - 24]], C.w, 3);
  }
  function drawENG(g, S) {
    g.fillStyle = C.k; g.fillRect(0, 0, 512, 512); T2(g, 'TAT +18c', 14, 20, 18, C.w, 'left'); T2(g, S.at === 'N1' ? 'CLB' : 'CRZ', 180, 20, 20, C.g);
    const dl = (x, y, r, f, v, red, num) => { const a0 = 0, sp = 210 * D2R; g.fillStyle = '#4A535E'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a0 + sp * clamp(f, 0, 1)); g.closePath(); g.fill(); g.strokeStyle = C.w; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, a0, a0 + sp); g.stroke(); const ar = a0 + sp * red; L2(g, x + Math.cos(ar) * (r - 4), y + Math.sin(ar) * (r - 4), x + Math.cos(ar) * (r + 14), y + Math.sin(ar) * (r + 14), C.r, 4); const a = a0 + sp * clamp(f, 0, 1); L2(g, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, C.w, 4);
      if (num) for (let j = 2; j <= 10; j += 2) { const q = a0 + sp * j / 10.6; T2(g, String(j), x + Math.cos(q) * (r - 14), y + Math.sin(q) * (r - 14), 14, C.w); } g.fillStyle = '#000'; g.fillRect(x + 4, y - 40, 66, 28); g.strokeStyle = C.w; g.lineWidth = 2; g.strokeRect(x + 4, y - 40, 66, 28); T2(g, v, x + 66, y - 25, 22, C.w, 'right'); };
    [[88, 0], [252, 0.4]].forEach(([x, o]) => { const n = S.nx[o ? 1 : 0], off = n < 15, eg = off ? 140 : 380 + n * 4.4; dl(x, 100, 58, n / 106, n.toFixed(1), 0.98, 1); g.save(); T2(g, '95.2', x + 66, 48, 16, C.g, 'right'); { const a = 210 * D2R * 0.9; PL(g, [[x + Math.cos(a) * 58, 100 + Math.sin(a) * 58], [x + Math.cos(a + .1) * 74, 100 + Math.sin(a + .1) * 74], [x + Math.cos(a - .1) * 74, 100 + Math.sin(a - .1) * 74], [x + Math.cos(a) * 58, 100 + Math.sin(a) * 58]], C.g, 2); } g.restore(); dl(x, 250, 50, eg / 1000, String(Math.round(eg)), 0.93); const ff = S.c.ff === 1 ? (off ? 0 : 0.35 + n / 62).toFixed(2) : S.c.ff === 0 ? (S.fuelU / 1000).toFixed(2) : '0.00'; g.strokeStyle = C.w; g.strokeRect(x - 34, 326, 72, 30); T2(g, ff, x + 32, 342, 22, C.w, 'right'); });
    T2(g, 'N1', 172, 146, 18, C.c); T2(g, 'EGT', 172, 292, 18, C.c); T2(g, S.c.ff === 1 ? 'FF' : 'FUEL USED', 172, 376, 17, C.c);
    /* crew alert boxes (off = blank), flap independent; fuel quantity */
    g.strokeStyle = '#59636E'; g.lineWidth = 1; [[370], [440]].forEach(([x]) => { T2(g, 'ENG ' + (x > 400 ? 2 : 1), x + 26, 24, 15, C.c); g.strokeRect(x, 36, 54, 22); g.strokeRect(x, 62, 54, 22); g.strokeRect(x, 88, 54, 22); });
    g.strokeStyle = C.c; g.lineWidth = 2; rr(g, 318, 404, 184, 66, 8); g.stroke(); g.fillStyle = '#000'; g.fillRect(334, 396, 152, 16); T2(g, 'FUEL QTY KGS x 1000', 410, 404, 14, C.c); const u = S.fuelU / 2000; T2(g, (3.03 - u).toFixed(2), 350, 440, 22, C.w); T2(g, '1.63', 410, 440, 22, C.w); T2(g, (3.03 - u).toFixed(2), 470, 440, 22, C.w); T2(g, 'TOTAL', 380, 490, 14, C.c); T2(g, (7.69 - 2 * u).toFixed(1), 440, 490, 20, C.w);
  }
  function drawSec(g, S, what) {
    g.fillStyle = C.k; g.fillRect(0, 0, 512, 512); if (!what) return;
    if (what === 'ENG') { const RW = (n) => [['N2', 86 + n / 14, 1], ['FF', 0.35 + n / 62, 2], ['OIL PRESS', 42 + n / 8, 0], ['OIL TEMP', 78 + n / 9, 0], ['OIL QTY %', 82, 0], ['VIB', 0.4, 1]], RR = S.nx.map((n) => (n < 15 ? [['N2', 14, 1], ['FF', 0, 2], ['OIL PRESS', 6, 0], ['OIL TEMP', 60, 0], ['OIL QTY %', 82, 0], ['VIB', 0.1, 1]] : RW(n))); RR[0].forEach(([n, v0, dp], i) => { const y = 50 + i * 78; T2(g, n, 256, y, 20, C.c); [120, 392].forEach((x, j) => { const v = RR[j][i][1]; g.strokeStyle = C.w; g.lineWidth = 2; g.strokeRect(x - 50, y - 18, 100, 36); T2(g, v.toFixed(dp), x + 42, y + 1, 26, C.w, 'right'); L2(g, x - 50, y + 26, x + 50, y + 26, '#59636E', 3); const f = clamp([v / 105, v / 3, v / 100, v / 155, v / 100, v / 5][i], 0, 1); PL(g, [[x - 50 + f * 100, y + 24], [x - 57 + f * 100, y + 36], [x - 43 + f * 100, y + 36], [x - 50 + f * 100, y + 24]], C.w, 1, C.w); }); }); return; }
    T2(g, 'HYDRAULIC', 256, 40, 24, C.c); T2(g, 'A', 150, 80, 24, C.w); T2(g, 'B', 362, 80, 24, C.w); [['PRESS', S.fault === 'hyd' ? [2990, 1210] : [3000, 3010]], ['QTY %', S.fault === 'hyd' ? [92, 34] : [92, 94]]].forEach(([n, v], i) => { const y = 124 + i * 50; T2(g, n, 256, y, 20, C.c); [150, 362].forEach((x, j) => T2(g, String(v[j]), x, y, 28, v[j] === 1210 || v[j] === 34 ? C.a : C.w)); });
    L2(g, 40, 220, 472, 220, '#59636E', 2); T2(g, 'BRAKE TEMP', 256, 248, 22, C.c); [100, 170, 342, 412].forEach((x, i) => { g.strokeStyle = C.w; g.lineWidth = 2; g.strokeRect(x - 28, 274, 56, 40); T2(g, (0.8 + i * 0.1).toFixed(1), x, 295, 24, C.w); });
    T2(g, 'FLT CTRL', 256, 352, 22, C.c); [['AIL', 90, S.yx], ['ELEV', 256, S.yy], ['RUD', 422, S.pd || 0]].forEach(([n, x, v], i) => { T2(g, n, x, 384, 18, C.w); g.strokeStyle = C.w; g.lineWidth = 2; if (i === 1) { g.strokeRect(x - 7, 400, 14, 90); PL(g, [[x + 8, 445 - v * 40], [x + 24, 435 - v * 40], [x + 24, 455 - v * 40], [x + 8, 445 - v * 40]], C.w, 1, C.w); } else { g.strokeRect(x - 50, 420, 100, 14); PL(g, [[x + v * 45, 436], [x - 10 + v * 45, 452], [x + 10 + v * 45, 452], [x + v * 45, 436]], C.w, 1, C.w); } });
  }
  function drawISFD(g, S) {
    g.fillStyle = C.k; g.fillRect(0, 0, 256, 256); horizon(g, 58, 26, 128, 192, 124, S.pitch, S.bank, 4.2); PL(g, [[80, 124], [106, 124], [106, 134]], C.w, 5); PL(g, [[164, 124], [138, 124], [138, 134]], C.w, 5);
    g.fillStyle = '#333B45'; g.fillRect(6, 26, 50, 192); g.fillRect(188, 26, 62, 192); g.save(); g.beginPath(); g.rect(0, 26, 256, 192); g.clip();
    for (let v = Math.floor((S.v - 50) / 20) * 20; v < S.v + 50; v += 20) T2(g, String(v), 34, 124 - (v - S.v) * 2, 17, C.w); for (let a = Math.floor((S.alt - 500) / 200) * 200; a < S.alt + 500; a += 200) T2(g, String(a), 222, 124 - (a - S.alt) * 0.2, 16, C.w); g.restore();
    [[4, 54, Math.round(S.v)], [186, 66, Math.round(S.alt / 20) * 20]].forEach(([x, w, v]) => { g.fillStyle = '#000'; g.fillRect(x, 110, w, 28); g.strokeStyle = C.w; g.lineWidth = 2; g.strokeRect(x, 110, w, 28); T2(g, String(v), x + w / 2, 125, 20, C.w); });
    T2(g, S.baro.L + ' HPA', 190, 14, 17, C.g); for (let d = -20; d <= 20; d += 10) { const h = Math.round(S.hdg / 10) * 10 + d; T2(g, String(((h + 360) % 360) / 10), 122 + (h - S.hdg) * 3.4, 240, 16, C.w); } PL(g, [[122, 230], [116, 220], [128, 220], [122, 230]], C.w, 1, C.w);
  }
  function face(g, R) { const z = R * 2; g.clearRect(0, 0, z, z); g.fillStyle = '#0B0D10'; g.beginPath(); g.arc(R, R, R - 1, 0, 7); g.fill(); g.strokeStyle = '#2B3138'; g.lineWidth = R * 0.05; g.stroke(); }
  function hand(g, R, a, l, w, col, tail) { g.save(); g.translate(R, R); g.rotate(a); PL(g, [[-w, tail || 0], [-w * 0.7, -l + w * 2], [0, -l], [w * 0.7, -l + w * 2], [w, tail || 0]], null, 0, col); g.restore(); }
  function drawRMI(g, S) {
    face(g, 128); g.save(); g.translate(128, 128); for (let h = 0; h < 360; h += 5) { const a = (h - S.hdg - 90) * D2R; L2(g, Math.cos(a) * 104, Math.sin(a) * 104, Math.cos(a) * (h % 10 ? 96 : 90), Math.sin(a) * (h % 10 ? 96 : 90), C.w, 2); if (h % 30 === 0) { g.save(); g.rotate((h - S.hdg) * D2R); T2(g, ({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' })[h] || String(h / 10), 0, -76, 20, C.w); g.restore(); } }
    PL(g, [[0, -104], [-7, -119], [7, -119], [0, -104]], C.w, 1, C.w); [[25 + S.rmi[0] * 60, '#E9EDF2', 0], [310 - S.rmi[1] * 50, '#6FE08A', 1]].forEach(([b, col, w]) => { g.save(); g.rotate((b - S.hdg) * D2R); if (w) { L2(g, -4, 58, -4, -58, col, 2.5); L2(g, 4, 58, 4, -58, col, 2.5); } else L2(g, 0, 60, 0, -60, col, 4); PL(g, [[0, -72], [-10, -54], [10, -54], [0, -72]], col, 1, col); g.restore(); }); g.restore();
    T2(g, S.rmi[0] ? 'ADF' : 'VOR', 128, 158, 14, C.w);
  }
  function drawClock(g, S, s) {
    face(g, 128); const c = S.chr[s], u = 37320 + S.t; for (let i = 0; i < 60; i++) { const a = i * 6 * D2R - Math.PI / 2; L2(g, 128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112, 128 + Math.cos(a) * (i % 5 ? 105 : 98), 128 + Math.sin(a) * (i % 5 ? 105 : 98), C.w, i % 5 ? 2 : 4); if (i % 10 === 0) T2(g, String(i || 60), 128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82, 19, C.w); }
    g.fillStyle = '#1A1206'; g.fillRect(70, 84, 116, 34); g.fillRect(86, 146, 84, 30); T2(g, pad(Math.floor(u / 3600), 2) + ':' + pad(Math.floor(u / 60) % 60, 2), 128, 102, 30, '#FFC14A'); T2(g, 'UTC', 128, 128, 13, C.w); T2(g, pad(Math.floor(c.t / 60), 2) + ':' + pad(Math.floor(c.t % 60), 2), 128, 162, 24, '#FFC14A'); T2(g, 'CHR', 128, 186, 12, C.w); if (c.m) hand(g, 128, c.t % 60 * 6 * D2R, 104, 3, C.w, 16);
  }
  const FLA = (f) => { const i = FLAPS.findIndex((v) => v >= f), j = Math.max(1, i), a = FLAPS[j - 1], b = FLAPS[j]; return (j - 1 + (f - a) / (b - a)) * 33 - 100; };
  function drawFlap(g, S) { face(g, 128); FLAPN.forEach((n, i) => { const a = (i * 33 - 100) * D2R - Math.PI / 2; L2(g, 128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96, C.w, 5); T2(g, n, 128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76, 22, C.w); }); T2(g, 'FLAPS', 128, 162, 17, C.w); const a = FLA(S.flap) * D2R; hand(g, 128, a, 92, 8, '#F4F6F8', 14); hand(g, 128, a + 0.03, 60, 5, '#AEB6BF', 10); }
  function drawBrk(g, S) { face(g, 128); g.lineWidth = 14; [[0, 0.25, C.r], [0.25, 0.7, '#59636E'], [0.7, 0.82, C.g], [0.92, 1, C.r]].forEach(([a, b, col]) => { g.strokeStyle = col; g.beginPath(); g.arc(128, 128, 106, (a * 300 + 120) * D2R, (b * 300 + 120) * D2R); g.stroke(); }); [0, 1, 2, 3, 4].forEach((n) => { const a = (n / 4 * 300 + 120) * D2R; T2(g, String(n), 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80, 24, C.w); }); T2(g, 'BRAKE PRESS', 128, 164, 17, C.w); T2(g, 'PSI x 1000', 128, 184, 14, C.w); hand(g, 128, (3.02 / 4 * 300 + 210) * D2R, 92, 7, '#F4F6F8', 14); }
  function drawYaw(g, S) { face(g, 128); g.fillStyle = '#1B2027'; g.fillRect(40, 82, 176, 92); const x = 128 + clamp(S.bank * 1.1 + Math.sin(S.t * 1.7) * 3, -60, 60); [-60, -30, 0, 30, 60].forEach((d) => L2(g, 128 + d, 86, 128 + d, 100, C.w, 4)); g.fillStyle = '#F4F6F8'; g.fillRect(x - 7, 100, 14, 62); T2(g, 'YAW DAMPER', 128, 200, 17, C.w); }
  /* CDU pages: [title, page, rows of [small left, left, small right, right], scratch] */
  const PAGES = {
    INIT: () => ['INIT/REF INDEX', '1/1', [['', '<IDENT', '', 'NAV DATA>'], ['', '<POS', '', ''], ['', '<PERF', '', ''], ['', '<TAKEOFF', '', ''], ['', '<APPROACH', '', ''], ['', '<OFFSET', '', 'NAV STATUS>']]],
    POS: (S) => ['POS REF', '2/3', [['FMC POS (GPS L)', 'N13°' + (41 + S.n / 10).toFixed(1), 'GS', Math.round(S.v + 8) + 'KT'], ['IRS L', 'N13°' + (41.1 + S.n / 10).toFixed(1), '', Math.round(S.v + 7) + 'KT'], ['IRS R', 'N13°' + (40.9 + S.n / 10).toFixed(1), '', Math.round(S.v + 9) + 'KT'], ['GPS L', 'N13°' + (41 + S.n / 10).toFixed(1), '', ''], ['GPS R', 'N13°' + (41 + S.n / 10).toFixed(1), '', ''], ['RADIO', 'N13°' + (41.2 + S.n / 10).toFixed(1), '', '']]],
    PERF: () => ['PERF INIT', '1/1', [['GW/CRZ CG', '62.4/22.6%', 'TRIP/CRZ ALT', 'FL330/FL330'], ['FUEL', '7.7', 'CRZ WIND', '---°/---'], ['ZFW', '54.7', 'ISA DEV', '+3°C'], ['RESERVES', '2.5', 'T/C OAT', '-48°C'], ['COST INDEX', '20', 'TRANS ALT', '11000'], ['', '<INDEX', '', 'N1 LIMIT>']]],
    LEGS: (S) => ['ACT RTE LEGS', '1/2', [0, 1, 2, 3, 4].map((i) => { const w = WPT[(S.wp + i) % WPT.length], p = i ? WPT[(S.wp + i - 1) % WPT.length] : [0, S.e, S.n]; return [pad(nrm(Math.atan2(w[1] - p[1], w[2] - p[2]) / D2R), 3) + '°', w[0], Math.hypot(w[1] - p[1], w[2] - p[2]).toFixed(1) + 'NM', ['170/ 3000', '170/ 4000', '210/ 5000', '220/FL080', '220/ 6000'][i]]; }).concat([['', '<RTE 2 LEGS', '', 'RTE DATA>']])],
    CLB: (S) => ['ACT ECON CLB', '1/1', [['CRZ ALT', 'FL330', 'AT ' + WPT[S.wp][0], '170/' + S.sa], ['TGT SPD', '220/.760', 'TO ' + WPT[S.wp][0], '1022.4Z/3NM'], ['SPD REST', '220/10000', '', ''], ['', '', 'CLB N1', '95.2/95.4%'], ['', '<ECON', '', 'ENG OUT>'], ['', '<MAX RATE', '', 'RTA>']]],
    PROG: (S) => ['PROGRESS', '1/4', [['FROM', WPT[(S.wp + 6) % 7][0], 'ALT', Math.round(S.alt) + ''], [pad(brgTo(S), 3) + '°', WPT[S.wp][0], 'DTG', Math.hypot(WPT[S.wp][1] - S.e, WPT[S.wp][2] - S.n).toFixed(1)], ['', WPT[(S.wp + 1) % 7][0], '', '10.2'], ['DEST', 'VTCC', '', '305'], ['', 'TO T/C', '', '1041Z'], ['WIND', '250°/8KT', 'FUEL QTY', '7.7']]]
  };
  const CDUK = [['INIT\nREF', 'INIT'], ['RTE', 'LEGS'], ['CLB', 'CLB'], ['CRZ', 'CLB'], ['DES', 'CLB'], ['MENU', 'INIT'], ['LEGS', 'LEGS'], ['DEP\nARR', 'LEGS'], ['HOLD', 'LEGS'], ['PROG', 'PROG'], ['N1\nLIMIT', 'PERF'], ['FIX', 'POS']];
  /* 730 x 1160 px = 0.146 x 0.232 m; keys: [x, y, w, h, text, page] */
  const CKEYS = (() => { const k = []; CDUK.forEach(([t, p], i) => { const r = i < 5 ? 0 : i < 10 ? 1 : 2, q = r < 2 ? i % 5 : i - 10; k.push([64 + q * 104, 600 + r * 70, 92, 58, t, p]); }); k.push([588, 670, 80, 58, 'EXEC', '']); [['PREV\nPAGE', 'prev'], ['NEXT\nPAGE', 'next']].forEach(([t, p], i) => k.push([64 + i * 104, 810, 92, 58, t, p]));
    '123456789.0±'.split('').forEach((t, i) => k.push([64 + i % 3 * 70, 882 + Math.floor(i / 3) * 62, 58, 52, t, 'n'])); 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['SP', 'DEL', '/', 'CLR']).forEach((t, i) => k.push([290 + i % 5 * 76, 746 + Math.floor(i / 5) * 64, 66, 54, t, 'n'])); return k; })();
  function drawCDU(g, S, s) {
    g.fillStyle = '#4A535D'; rr(g, 0, 0, 730, 1160, 26); g.fill(); g.fillStyle = '#23282E'; rr(g, 70, 24, 590, 548, 16); g.fill(); g.fillStyle = '#000'; g.fillRect(94, 46, 542, 500);
    const [ti, pg, R] = PAGES[S.page[s]](S), MF = 'Menlo, Consolas, monospace', tx = (t, x, y, z, col, al) => { g.font = '600 ' + z + 'px ' + MF; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };
    tx(ti, 340, 68, 28, C.c, 'center'); tx(pg, 626, 68, 20, C.w, 'right'); R.forEach((r, i) => { const y = 104 + i * 68; tx(r[0], 104, y, 19, C.w); tx(r[1], 104, y + 29, 27, i === 0 && S.page[s] === 'LEGS' ? C.m : C.w); tx(r[2], 626, y, 19, C.w, 'right'); tx(r[3], 626, y + 29, 27, C.w, 'right'); });
    tx(S.scr && S.scr[s] || (S.fmw ? 'CHECK ALT TGT' : '['), 104, 524, 27, C.w);
    for (let i = 0; i < 6; i++) [18, 672].forEach((x) => { g.fillStyle = '#15181C'; rr(g, x, 118 + i * 68, 40, 30, 5); g.fill(); g.fillStyle = C.w; g.fillRect(x + 10, 131 + i * 68, 20, 4); });
    CKEYS.forEach(([x, y, w, h, t, p]) => { g.fillStyle = '#14171B'; rr(g, x, y, w, h, p === 'n' && /[0-9.±]/.test(t) ? 26 : 8); g.fill(); g.strokeStyle = '#68727D'; g.lineWidth = 2; g.stroke(); const L = t.split('\n'); L.forEach((q, i) => T2(g, q, x + w / 2, y + h / 2 + (i - (L.length - 1) / 2) * 22, L.length > 1 ? 20 : w > 70 ? 23 : 27, C.w)); });
    g.fillStyle = S.exec ? '#fff' : '#59636E'; g.fillRect(600, 655, 56, 7);
  }
  function cduTap(S, s, px, py) {
    S.scr = S.scr || { L: '', R: '' };
    const k = CKEYS.find((q) => px >= q[0] && px <= q[0] + q[2] && py >= q[1] && py <= q[1] + q[3]); if (!k) return '';
    if (k[5] === 'n') { const t = k[4]; S.scr[s] = t === 'CLR' ? S.scr[s].slice(0, -1) : t === 'DEL' ? 'DELETE' : (S.scr[s] === 'DELETE' ? '' : S.scr[s]).concat(t === 'SP' ? ' ' : t === '±' ? '-' : t).slice(0, 22); if (t === 'CLR') S.fmw = 0; return 'พิมพ์ในบรรทัดล่าง (scratchpad): ' + (S.scr[s] || 'ว่าง'); }
    if (k[5] === 'prev' || k[5] === 'next') return act(S, 'cdu' + s, k[5] === 'next' ? 1 : -1);
    if (!k[5]) return 'EXEC: ยืนยันการแก้แผนบิน ไฟเหนือปุ่มติดเมื่อมีรายการรอ'; S.page[s] = k[5]; return 'CDU หน้า ' + k[4].replace('\n', ' ');
  }

  /* ---------- views: a = look at, e = eye, fit = [w, h] to show whole, hy = hide the yokes ---------- */
  const EYE0 = [-0.53, 1.3, 0.2];
  const VIEWS = {
    all: { a: [0, 0.94, -0.76], e: [0, 1.3, 0.55], fit: [1.95, 0.72], n: 'ทั้งแผง (Full panel)' },
    cap: { a: [-0.42, 0.95, -0.78], e: EYE0, z: 1, n: 'ที่นั่งกัปตัน' },
    fo: { a: [0.42, 0.95, -0.78], e: [0.53, 1.3, 0.2], z: 1, n: 'ที่นั่ง F/O' },
    mcp: { a: [0, 1.155, -0.64], e: [0, 1.25, 0.05], fit: [0.9, 0.17], n: 'MCP + EFIS (ใต้กระจกหน้า)', hy: 1 },
    capp: { a: [-0.56, 0.9, -0.79], e: [-0.54, 1.02, -0.05], fit: [0.68, 0.44], n: 'แผงหน้ากัปตัน', hy: 1 },
    ctr: { a: [0.03, 0.905, -0.79], e: [0.03, 1.02, -0.1], fit: [0.62, 0.4], n: 'แผงกลาง + คันล้อ', hy: 1 },
    fop: { a: [0.56, 0.9, -0.79], e: [0.54, 1.02, -0.05], fit: [0.68, 0.44], n: 'แผงหน้า F/O', hy: 1 },
    low: { a: [0, 0.585, -0.64], e: [0, 1.02, -0.12], fit: [0.6, 0.3], n: 'CDU + จอล่าง', hy: 1 },
    lpl: { a: [-0.54, 0.635, -0.75], e: [-0.54, 0.9, -0.2], fit: [0.44, 0.13], n: 'แผงล่างกัปตัน (ไฟแผง)', hy: 1 },
    lpr: { a: [0.5, 0.635, -0.75], e: [0.5, 0.9, -0.2], fit: [0.44, 0.13], n: 'แผงล่าง F/O (GPWS)', hy: 1 },
    ped: { a: [0, 0.52, -0.27], e: [0, 1.16, 0], fit: [0.34, 0.4], n: 'คันเร่ง + แฟลป (Throttle quadrant)', hy: 1 },
    firp: { a: [0, 0.475, -0.045], e: [0, 0.98, 0.19], fit: [0.38, 0.12], n: 'แผงดับเพลิง (Fire panel)', hy: 1 },
    aft: { a: [0, 0.475, 0.2], e: [0, 1.12, 0.3], fit: [0.5, 0.42], n: 'วิทยุ + trim (Aft pedestal)', hy: 1 },
    yoke: { a: [-0.53, 0.8, -0.5], e: [-0.53, 1.12, 0.12], fit: [0.5, 0.42], n: 'คันบังคับ (Yoke)' },
    side: { a: [-0.93, 0.74, -0.42], e: [-0.4, 1.12, 0.08], fit: [0.4, 0.34], n: 'Tiller (ข้างกัปตัน)', hy: 1 },
    out: { a: [-0.53, 1.28, -20], e: EYE0, z: 0.9, n: 'นอกกระจก' }
  }; Object.assign(VIEWS, OV.VIEWS);
  const ZV = { mcp: 'mcp', efis: 'mcp', warn: 'all', side: 'capp', ctr: 'ctr', gear: 'ctr', low: 'low', thr: 'ped', fir: 'firp', rad: 'aft', ctl: 'yoke' }; Object.assign(ZV, OV.ZV);
  const SND = 'ms-ck-snd-v2';
  const sndPref = () => { try { return localStorage.getItem(SND) === '1'; } catch (e) { return false; } };

  function mount(host) {
    if (host.dataset.ready) return; host.dataset.ready = '1';
    host.innerHTML =
      '<div class="ck-top"><label class="ck-view"><span>มุมมอง</span><select data-s="view" aria-label="เลือกมุมมองแผงหน้า Boeing 737">' + Object.keys(VIEWS).map((k) => '<option value="' + k + '">' + esc(VIEWS[k].n) + '</option>').join('') + '</select></label>' +
        '<label class="ck-view"><span>จำลองเหตุ</span><select data-s="fault" aria-label="จำลองไฟเตือน">' + FAULTS.map((f, i) => '<option value="' + i + '">' + esc(f[0]) + '</option>').join('') + '</select></label>' +
        '<button type="button" class="gb-b" data-a="lp" aria-pressed="false">เรียนรู้รายแผง</button><button type="button" class="gb-b" data-a="yoke" aria-pressed="false">ซ่อนคันบังคับ</button>' +
        '<button type="button" class="gb-b' + (sndPref() ? ' on' : '') + '" data-a="snd" aria-pressed="' + sndPref() + '">เสียง: ' + (sndPref() ? 'เปิด' : 'ปิด') + '</button>' +
        '<button type="button" class="gb-b" data-a="reset">เริ่มใหม่</button></div>' +
      '<div class="ck-stage"><div class="ck-3d"></div><div class="ck-load">กำลังโหลดห้องนักบิน Boeing 737-800…</div><div class="ck-tip" hidden></div></div>' +
      '<div class="ck-guide b7-card"><div class="ck-gh"><b class="ck-n"></b><i class="ck-bar"><i></i></i></div><h4 class="ck-t"></h4><p class="ck-d"></p><p class="b7-en"></p><p class="b7-ab"></p><p class="ck-st" aria-live="polite"></p>' +
        '<div class="ck-nav"><button type="button" class="gb-b" data-g="prev">◀ ย้อน</button><button type="button" class="gb-b" data-g="dn" aria-label="ลดหรือหมุนกลับ">−</button><button type="button" class="gb-b" data-g="up">กด / หมุน +</button><button type="button" class="gb-b on ck-next" data-g="next">ถัดไป ▶</button></div></div>' +
      '<div class="ck-ndl"><p class="ck-ndh">รายการทั้งหมด ' + IT.length + ' ชิ้น · แตะชื่อเพื่อให้กล้องพาไปดู</p><div class="b7-z" role="group" aria-label="หมวด">' + ZONES.map((z) => '<button type="button" data-z="' + z[0] + '">' + z[1] + '<small></small></button>').join('') + '</div><p class="b7-zn"></p><ol class="b7-l"></ol></div>' +
      '<small class="ck-src">แบบจำลองแผงหน้า Boeing 737-800 (NG) วาดเองเพื่อการเรียนรู้ เทียบตำแหน่งจากภาพถ่ายจริง · มีแผงหน้า แท่นกลาง แผงเพดานหน้าและหลัง · ระบบทำงานแบบย่อ · อุปกรณ์จริงต่างกันได้ตามสายการบิน · ลากเพื่อหันมอง ใช้ลูกกลิ้งหรือถ่างนิ้วเพื่อซูม · ลากขึ้นลงบนปุ่มหมุนเพื่อหมุน · ชื่อ waypoint สมมติ</small>';
    const box = host.querySelector('.ck-3d'), load = host.querySelector('.ck-load');
    if (!window.WebGLRenderingContext) { load.textContent = 'อุปกรณ์นี้ไม่รองรับภาพ 3D (WebGL)'; return; }
    loadThree().then((T) => build(T, host, box, load)).catch((e) => { if (window.console) console.error(e); load.hidden = false; load.textContent = 'โหลดภาพ 3D ไม่ได้ ลองต่ออินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่'; });
  }

  function build(T, host, box, load) {
    let S = fresh(), rd;
    try { rd = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { load.textContent = 'อุปกรณ์นี้ไม่รองรับภาพ 3D (WebGL)'; return; }
    const small = Math.min(window.innerWidth || 1024, (window.screen && window.screen.width) || 1024) < 760;
    rd.outputColorSpace = T.SRGBColorSpace; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.2;
    rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false; rd.shadowMap.needsUpdate = true;
    const AN = Math.min(16, rd.capabilities.getMaxAnisotropy()), cv = rd.domElement; cv.className = 'ck-cv'; box.appendChild(cv);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(60, 1.6, 0.03, 60000), keep = [], K = (x) => { keep.push(x); return x; };
    const tex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = K(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = AN; return { c, g: c.getContext('2d'), t, w, h }; };
    const std = (col, r, m, o) => K(new T.MeshStandardMaterial(Object.assign({ color: col, roughness: r == null ? 0.7 : r, metalness: m || 0 }, o || {})));
    const basic = (o) => K(new T.MeshBasicMaterial(Object.assign({ toneMapped: false }, o)));
    const M = { panel: std(0x3F474F, 0.8), plate: std(0x4A535C, 0.75), mcp: std(0x47535F, 0.72), dark: std(0x1C2025, 0.85), bez: std(0x23282D, 0.5, 0.15), blk: std(0x15181B, 0.5, 0.1), grey: std(0xA9B0B7, 0.5, 0.1), ring: std(0x8D959D, 0.5, 0.2), cream: std(0xDAD6C6, 0.5), white: std(0xEDEFF1, 0.45), metal: std(0xB7BEC6, 0.3, 0.8), shell: std(0x8E979F, 0.85), post: std(0x6F7B87, 0.65, 0.1), wall: std(0xB4AFA2, 0.9), floor: std(0x3A4047, 1), red: std(0xC22A22, 0.45), yel: std(0xE8B32C, 0.5), col: std(0x4C5863, 0.55, 0.2) };
    const hitM = K(new T.MeshBasicMaterial({ visible: false }));
    const sh = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2.01, h / 2.01); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    const gc = {}, rbox = (w, h, d, r, b) => { const k = [w, h, d, r, b].join(); if (gc[k]) return gc[k]; b = Math.min(b == null ? 0.0012 : b, d / 2.2, w / 3, h / 3); const g = new T.ExtrudeGeometry(sh(w - 2 * b, h - 2 * b, Math.max(0.0003, r - b)), { depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2); return (gc[k] = K(g)); };
    const add = (geo, mat, x, y, z, par) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); par.add(m); return m; };
    const rb = (w, h, d, r, mat, x, y, z, par, b) => add(rbox(w, h, d, r, b), mat, x, y, z, par);
    const cyG = {}, cyl = (r0, r1, h, mat, x, y, z, par, n) => { const k = [r0, r1, h, n].join(); if (!cyG[k]) { cyG[k] = K(new T.CylinderGeometry(r0, r1, h, n || 28)); cyG[k].rotateX(Math.PI / 2); } return add(cyG[k], mat, x, y, z, par); };
    const plG = {}, plane = (w, h, mat, x, y, z, par) => { const k = w + ',' + h; plG[k] = plG[k] || K(new T.PlaneGeometry(w, h)); return add(plG[k], mat, x, y, z, par); };
    const knurlG = {}, knurl = (r, h) => { const k = r + ',' + h; if (knurlG[k]) return knurlG[k]; const n = 22, g = new T.CylinderGeometry(r * 0.94, r, h, n * 2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-6) continue; const f = Math.cos(Math.atan2(z, x) * n) > 0 ? 1.03 : 0.95; p.setX(i, x * f); p.setZ(i, z * f); } g.computeVertexNormals(); g.rotateX(Math.PI / 2); return (knurlG[k] = K(g)); };
    const beam = (a, b, w, d, mat, par) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = add(K(new T.BoxGeometry(w, d, A.distanceTo(B))), mat, 0, 0, 0, par); m.position.copy(A).add(B).multiplyScalar(0.5); m.lookAt(B); return m; };

    /* ---------- panel lettering: every word goes into one sharp atlas, one mesh per panel ---------- */
    const AT = tex(4096, small ? 1536 : 2560), PXM = small ? 9000 : 13000, labs = {}; let ax = 8, ay = 4, ah = 0; AT.g.fillStyle = '#fff'; AT.g.fillRect(0, 0, 6, 6); const atl = {};
    function word(s, z) { const k = s + '|' + z; if (atl[k]) return atl[k]; const g = AT.g, px = z * PXM; g.font = '700 ' + px + 'px ' + FF; const w = Math.ceil(g.measureText(s).width) + 4, h = Math.ceil(px * 1.25); if (ax + w > 4090) { ax = 4; ay += ah + 3; ah = 0; } g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, ax + 2, ay + h / 2); const r = [ax, ay, w, h]; ax += w + 3; ah = Math.max(ah, h); return (atl[k] = r); }
    function quad(par, x, y, w, h, uv, a, z) { const L = labs[par] = labs[par] || { p: [], u: [], i: [] }, c = Math.cos(a || 0), s = Math.sin(a || 0), n = L.p.length / 3; [[-w, -h], [w, -h], [w, h], [-w, h]].forEach(([X, Y]) => L.p.push(x + (X * c - Y * s) / 2, y + (X * s + Y * c) / 2, z || 0.0006)); const [u0, v0, uw, vh] = uv, W = AT.w, H = AT.h; L.u.push(u0 / W, 1 - (v0 + vh) / H, (u0 + uw) / W, 1 - (v0 + vh) / H, (u0 + uw) / W, 1 - v0 / H, u0 / W, 1 - v0 / H); L.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const lab = (par, s, x, y, z, al, dz) => String(s).split('\n').forEach((q, i, A) => { const r = word(q, Math.round((z || 0.0042) * 1.14e4) / 1e4), w = r[2] / PXM, h = r[3] / PXM; quad(par, al === 'l' ? x + w / 2 : al === 'r' ? x - w / 2 : x, y - (i - (A.length - 1) / 2) * h * 0.86, w, h, r, 0, dz); });
    const line = (par, x0, y0, x1, y1, w, dz) => quad(par, (x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0), w || 0.0006, [1, 1, 4, 4], Math.atan2(y1 - y0, x1 - x0), dz);
    const labM = basic({ map: AT.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.FrontSide }), labD = labM.clone(), labP = labM.clone(); K(labD).color.setHex(0x22262B); K(labP); const labO = K(labM.clone());

    /* ---------- outside: sky, haze, fields far below ---------- */
    const HZ = 0xCBDAE8; sc.fog = new T.Fog(HZ, 3000, 32000); const world = new T.Group(); sc.add(world);
    const sky = tex(8, 512); { const q = sky.g.createLinearGradient(0, 0, 0, 512); [[0, '#2B62B4'], [0.3, '#5A93D8'], [0.47, '#A9CBEC'], [0.5, '#CBDAE8'], [1, '#CBDAE8']].forEach(([a, b]) => q.addColorStop(a, b)); sky.g.fillStyle = q; sky.g.fillRect(0, 0, 8, 512); }
    const dome = add(K(new T.SphereGeometry(50000, 32, 16)), K(new T.MeshBasicMaterial({ map: sky.t, side: T.BackSide, fog: false, depthWrite: false })), 0, 0, 0, world); dome.renderOrder = -5;
    const land = tex(1024, 1024); { const g = land.g, cs = ['#6C8A4A', '#7F9A55', '#9AA765', '#5D7B45', '#A79F6B', '#718F58', '#879E62']; g.fillStyle = cs[0]; g.fillRect(0, 0, 1024, 1024); let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let y = 0; y < 1024; y += 64) { let x = 0; while (x < 1024) { const w = Math.min(1024 - x, 40 + R() * 110); g.fillStyle = cs[(R() * 7) | 0]; g.fillRect(x, y, w - 2, 62); x += w; } } g.strokeStyle = '#C9C4B4'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 257); g.lineTo(1024, 257); g.moveTo(385, 0); g.lineTo(385, 1024); g.stroke(); g.fillStyle = '#5F88A8'; g.beginPath(); g.ellipse(700, 640, 90, 44, 0.4, 0, 7); g.fill(); }
    land.t.wrapS = land.t.wrapT = T.RepeatWrapping; land.t.repeat.set(22, 22); const LT = 80000 / 22, gnd = add(K(new T.PlaneGeometry(80000, 80000)), K(new T.MeshBasicMaterial({ map: land.t })), 0, -900, 0, world); gnd.rotation.x = -Math.PI / 2;

    /* ---------- light ---------- */
    { const es = new T.Scene(), m = K(new T.MeshBasicMaterial({ map: sky.t, side: T.BackSide, color: 0x9A9A9A })); es.add(new T.Mesh(K(new T.SphereGeometry(50, 24, 12)), m)); const pm = new T.PMREMGenerator(rd), rt = K(pm.fromScene(es, 0.04)); pm.dispose(); sc.environment = rt.texture; }
    sc.add(new T.HemisphereLight(0xF0F3F6, 0x70767D, 0.75));
    const sun = new T.DirectionalLight(0xFFF1DC, 1.9); sun.position.set(-1.6, 4.6, 1.2); sun.target.position.set(0, 0.8, -0.7); sc.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 1.1, bottom: -1.1, near: 1, far: 9 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias = 0.002; sun.shadow.bias = -0.0003; sun.shadow.radius = 2.5;
    const flood = new T.DirectionalLight(0xFFF4E6, 0.8); flood.position.set(0, 0.6, 2); sc.add(flood);
    const afl = new T.PointLight(0xFFE9C8, 0, 0.9, 1.5); afl.position.set(0, 1.27, -0.45); sc.add(afl); const pfl = new T.PointLight(0xFFF1DE, 0.4, 2.2, 1.4); pfl.position.set(0, 1.35, 0.1); sc.add(pfl);

    /* ---------- panels ---------- */
    const pit = new T.Group(); sc.add(pit);
    const grp = (x, y, z, rx) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.x = rx || 0; pit.add(g); return g; };
    const G = { pit, mp: grp(0, 0.83, -0.8, -0.1), mcp: grp(0, 1.155, -0.64, -0.08), efL: grp(-0.349, 1.155, -0.64, -0.08), efR: grp(0.349, 1.155, -0.64, -0.08), gl: grp(0, 1.128, -0.648, -0.08), lp: grp(0, 0.63, -0.748, -0.28), as: grp(0, 0.575, -0.648, -0.85), sl: grp(0, 0.4812, -0.1645, -0.96), fp: grp(0, 0.475, -0.045, -1.15), ap: grp(0, 0.475, 0.205, -1.5) };
    const scr = (p, x, y, z) => { cyl(0.0026, 0.0026, 0.0012, M.ring, x, y, z || 0.0004, G[p], 12); quad(p, x, y, 0.0036, 0.0006, [1, 1, 0.1, 0.1], x * 90, (z || 0.0004) + 0.0008); };
    const plate = (p, x, y, w, h, m, no) => { rb(w, h, 0.004, 0.003, m || M.plate, x, y, -0.0018, G[p], 0.0008); if (!no) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => scr(p, x + a * (w / 2 - 0.005), y + b * (h / 2 - 0.005))); };
    { const s = new T.Shape(); [[-0.92, 0.31], [0.92, 0.31], [0.92, -0.09], [0.87, -0.134], [-0.87, -0.134], [-0.92, -0.09]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = K(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false })); add(g, M.panel, 0, 0, -0.0335, G.mp); }
    [-0.232, -0.112, 0.118, 0.262, -0.505, 0.505].forEach((x, i) => rb(0.0008, i > 3 ? 0.225 : 0.36, 0.0006, 0.0002, M.dark, x, i > 3 ? -0.02 : 0.045, -0.0032, G.mp, 0));
    plate('mp', -0.0085, 0.1725, 0.19, 0.089); plate('mp', -0.51, 0.164, 0.15, 0.058); plate('mp', 0.51, 0.164, 0.15, 0.058); plate('mp', -0.368, 0.196, 0.118, 0.036); plate('mp', 0.368, 0.196, 0.118, 0.036); plate('mp', -0.281, 0.192, 0.046, 0.044, null, 1);
    rb(1.76, 0.018, 0.03, 0.008, M.bez, 0, -0.145, 0.004, G.mp, 0.005);
    rb(0.56, 0.1, 0.05, 0.004, M.mcp, 0, 0, -0.0255, G.mcp); ['efL', 'efR'].forEach((k) => rb(0.142, 0.1, 0.05, 0.004, M.blk === 0 ? M.blk : M.mcp, 0, 0, -0.0255, G[k])); [-0.274, 0.274].forEach((x) => [-0.043, 0.043].forEach((y) => scr('mcp', x, y)));
    [-1, 1].forEach((d) => { rb(0.62, 0.085, 0.02, 0.006, M.panel, d * 0.59, 0, -0.012, G.lp); plate('lp', d * 0.5835, 0, 0.225 - (d > 0 ? 0.045 : 0), 0.07); if (d < 0) plate('lp', -0.4075, 0, 0.116, 0.07); else plate('lp', 0.375, 0.002, 0.165, 0.072); });
    rb(0.535, 0.262, 0.03, 0.006, M.panel, 0, -0.004, -0.0165, G.as);
    /* glareshield: a curved band across the deck with a padded top */
    { const s = new T.Shape(), H = [[0.43, 1.214], [0.6, 1.176], [0.78, 1.115], [0.97, 1.02]], B = [[0.97, 0.965], [0.8, 1.05], [0.62, 1.094], [0.43, 1.103]];
      s.moveTo(-0.43, 1.214); H.forEach((p, i) => (i ? s.lineTo(...p) : s.lineTo(...p))); B.forEach((p) => s.lineTo(...p)); B.slice().reverse().forEach(([x, y]) => s.lineTo(-x, y)); H.slice().reverse().forEach(([x, y]) => s.lineTo(-x, y));
      const g = K(new T.ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.008, bevelSegments: 3 })); add(g, M.dark, 0, 0, -1.125, pit); rb(0.87, 0.012, 0.05, 0.005, M.dark, 0, 1.213, -0.65, pit, 0.004); }
    /* shell: posts, sills, walls, ceiling edge, floor, pedestal block */
    [-1, 1].forEach((d) => { beam([d * 0.66, 1.1, -1.06], [d * 0.56, 1.72, -0.62], 0.07, 0.05, M.post, pit); beam([d * 1.0, 1.05, -0.5], [d * 0.86, 1.74, -0.2], 0.07, 0.06, M.post, pit); beam([d * 0.66, 1.12, -1.06], [d * 1.0, 1.07, -0.5], 0.06, 0.08, M.post, pit); beam([d * 1.0, 1.07, -0.5], [d * 1.05, 1.07, 0.9], 0.07, 0.1, M.post, pit); beam([0, 1.72, -0.72], [d * 0.58, 1.7, -0.62], 0.05, 0.08, M.post, pit); beam([d * 0.58, 1.72, -0.62], [d * 0.88, 1.74, -0.15], 0.05, 0.08, M.post, pit);
      rb(0.06, 1.06, 1.8, 0.01, M.wall, d * 0.955, 0.53, 0.35, pit); rb(0.06, 1.06, 0.62, 0.01, M.wall, d * 0.955, 0.53, -0.84, pit); });
    beam([0, 1.16, -1.12], [0, 1.74, -0.7], 0.055, 0.05, M.post, pit); rb(2.1, 0.03, 2.6, 0.01, M.floor, 0, -0.01, 0, pit); rb(2.0, 1.1, 0.03, 0.01, M.dark, 0, 0.5, -1.02, pit);
    rb(0.5, 0.5, 0.12, 0.02, M.panel, 0, 0.25, -0.6, pit);
    /* pedestal bodies: quadrant (arc about QP, radius QR, then a slope), fire panel, aft electronic panel with its modules */
    const QP = [0.36, -0.33], QR = 0.19, arcG = {}, arcP = (a, k) => { const t = a * D2R, R0 = k || QR; return [QP[0] + R0 * Math.cos(t), QP[1] + R0 * Math.sin(t)]; };
    { const sp = new T.Shape(), P0 = [[-0.53, 0.02], [-0.53, 0.44]]; for (let a = -60; a <= 30; a += 5) { const [y, z] = arcP(a); P0.push([z, y]); } P0.push([-0.1, 0.43], [-0.1, 0.02]); P0.forEach(([z, y], i) => (i ? sp.lineTo(-z, y) : sp.moveTo(-z, y))); const g = K(new T.ExtrudeGeometry(sp, { depth: 0.232, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 })); g.translate(0, 0, -0.116); g.rotateY(Math.PI / 2); add(g, M.panel, 0, 0, 0, pit); }
    const arcAt = (a, k) => { const q = a.toFixed(1) + (k || ''); if (!arcG[q]) { const [y, z] = arcP(a, k); arcG[q] = 'arc' + q; G[arcG[q]] = grp(0, y, z, a * D2R - Math.PI / 2); } return arcG[q]; };
    const strip = (x, w, a0, a1, m, h, n) => { n = n || Math.ceil(Math.abs(a1 - a0) / 5); const l = Math.abs(a1 - a0) / n * D2R * QR * 1.06; for (let i = 0; i < n; i++) rb(w, l, 0.002, 0.0003, m, x, 0, h || 0.0004, G[arcAt(a0 + (a1 - a0) * (i + 0.5) / n)], 0); };
    const slM = std(0x08090B, 1, 0); [-0.022, 0.022].forEach((x) => { strip(x, 0.034, -46, 27, M.ring, 0.0002); strip(x, 0.0145, -44, 25, slM, 0.0014); }); strip(-0.083, 0.048, -50, 27, M.blk, 0.0002); strip(0.079, 0.054, -50, 27, M.blk, 0.0002); strip(-0.094, 0.005, -47, 24, M.dark, 0.0012); strip(0.094, 0.005, -47, 24, M.dark, 0.0012);
    const TA = (u) => -34 + u / 17 * 55, gnM = std(0x2E9E58, 0.6); [-0.1105, 0.1105].forEach((x) => { strip(x, 0.011, -36, 23, M.blk, 0.0006); strip(x, 0.0085, TA(4), TA(8.5), gnM, 0.0016, 4); [0, 5, 10, 15].forEach((u) => lab(arcAt(TA(u)), String(u), x, 0, 0.0036, '', 0.003)); });
    const FA = (i) => -45 + i * 8.2, SA = [-45, -34, -14, 6, 21];
    FLAPN.forEach((n, i) => { lab(arcAt(FA(i)), n, 0.079, 0, 0.005, 'r', 0.002); line(arcAt(FA(i)), 0.081, 0, 0.0875, 0, 0.0008, 0.002); }); lab(arcAt(26.5), 'FLAP DOWN', 0.076, 0, 0.0032, '', 0.002);
    [['DOWN', 0], ['ARMED', 1], ['', 2], ['FLIGHT\nDETENT', 3], ['UP', 4]].forEach(([n, i]) => { if (n) lab(arcAt(SA[i]), n, -0.0795, 0, 0.0036, 'l', 0.002); line(arcAt(SA[i]), -0.0815, 0, -0.0885, 0, 0.0008, 0.002); });
    plate('sl', -0.081, -0.018, 0.068, 0.112); plate('sl', 0.081, -0.028, 0.068, 0.09); rb(0.062, 0.128, 0.003, 0.003, M.plate, 0, -0.008, 0.0006, G.sl); [-0.0145, 0.0145].forEach((x) => rb(0.0085, 0.1, 0.002, 0.002, M.blk, x, -0.006, 0.0018, G.sl));
    rb(0.372, 0.092, 0.05, 0.004, M.panel, 0, 0, -0.027, G.fp); [-0.18, 0.18].forEach((x) => [-0.04, 0.04].forEach((y) => scr('fp', x, y)));
    rb(0.37, 0.4, 0.06, 0.02, M.panel, 0, 0.22, -0.055, pit, 0.01); rb(0.462, 0.41, 0.395, 0.02, M.panel, 0, 0.245, 0.205, pit, 0.01); rb(0.462, 0.392, 0.01, 0.004, M.bez, 0, 0, -0.0075, G.ap); [-1, 1].forEach((d) => rb(0.004, 0.4, 0.03, 0.001, M.ring, d * 0.231, 0, 0.002, G.ap)); rb(0.466, 0.004, 0.03, 0.001, M.ring, 0, -0.2, 0.002, G.ap);
    const mod = (x, y, h) => plate('ap', x, y, 0.1475, h - 0.002, M.mcp);
    [-0.15, 0.15].forEach((x) => { mod(x, 0.153, 0.066); mod(x, 0.087, 0.066); mod(x, 0.009, 0.09); mod(x, -0.0645, 0.057); mod(x, -0.1105, 0.035); mod(x, -0.1565, 0.057); }); mod(0, 0.153, 0.066); mod(0, 0.087, 0.066); mod(0, 0.021, 0.066); mod(0, -0.062, 0.1); mod(0, -0.1485, 0.073);

    /* ---------- controls ---------- */
    const CT = {}, hits = [], annT = [];
    const hit = (d, w, h, dep, x, y, z, par) => { const m = add(K(new T.BoxGeometry(w, h, dep)), hitM, x, y, z, par); m.userData.id = d.id; hits.push(m); return m; };
    const dirA = (a) => [-Math.sin(a * D2R), Math.cos(a * D2R)], angOf = (d, i) => d.pos.length < 2 ? 0 : d.a0 + (d.a1 - d.a0) * i / (d.pos.length - 1);
    const NAMEL = { bank: 0 };
    IT.forEach((d) => {
      const g = G[d.p], o = CT[d.id] = { d }; if (!g || d.p === 'pit') return;
      const x = d.x, y = d.y, P = d.p;
      if (d.k === 'pb') {
        if (d.bar) { const w = d.w || 0.019, m = o.mv = new T.Group(); m.position.set(x, y, 0.002); g.add(m); rb(w, 0.0112, 0.007, 0.0015, M.blk, 0, 0, 0, m); o.bar = plane(0.0062, 0.0026, basic({ color: 0x3A3320 }), 0, 0, 0.0037, m); lab(P, d.lb != null ? d.lb : d.n.split(' (')[0], x, y + 0.0095, d.p === 'mcp' ? 0.0045 : 0.0036); }
        else if (d.txt) { const m = o.mv = new T.Group(); m.position.set(x, y, 0.002); g.add(m); rb(d.w, d.h, 0.006, 0.001, M.blk, 0, 0, 0, m); lab(P, d.txt, x, y + 0.012, 0.0044); }
        else { const r = d.cap || 0.0052, m = o.mv = new T.Group(); m.position.set(x, y, d.dz || 0.002); g.add(m); cyl(r, r, 0.007, M.blk, 0, 0, 0.001, m); o.bar = add(K(new T.RingGeometry(r * 0.72, r * 0.9, 24)), basic({ color: 0x4A5058 }), 0, 0, 0.0047, m); }
        hit(d, Math.max(0.014, d.w || (d.cap ? d.cap * 2 : 0.018)), 0.0135, 0.012, x, y, (d.dz || 0) + 0.006, g);
      } else if (d.k === 'win') { rb(d.w + 0.004, 0.0175, 0.002, 0.001, M.blk, x, y, 0.0004, g); o.tx = tex(Math.round(d.w * 5200), 78); o.key = null; plane(d.w, 0.0145, basic({ map: o.tx.t }), x, y, 0.0016, g); hit(d, d.w, 0.0165, 0.006, x, y, 0.002, g); }
      else if (d.k === 'an' || d.k === 'six') { o.tx = tex(Math.round(d.w * 8000), Math.round(d.h * 8000)); const m = o.mv = new T.Group(); m.position.set(x, y, 0.001); g.add(m); rb(d.w + 0.0016, d.h + 0.0016, d.push || d.k === 'six' ? 0.009 : 0.003, 0.001, M.blk, 0, 0, 0, m, 0.0005); plane(d.w, d.h, basic({ map: o.tx.t }), 0, 0, d.push || d.k === 'six' ? 0.0047 : 0.0017, m); annT.push(o); hit(d, d.w, d.h, 0.012, x, y, 0.004, g); }
      else if (d.k === 'lamp') { o.led = cyl(0.0016, 0.0016, 0.002, basic({ color: 0x2A3A2A }), x, y, 0.001, g, 14); lab(P, 'MA', x + (d.x < 0 ? 0 : 0), y + 0.006, 0.0032); hit(d, 0.009, 0.012, 0.006, x, y + 0.002, 0.003, g); }
      else if (d.k === 'en') { const m = o.kn = new T.Group(); m.position.set(x, y, 0); g.add(m); const z0 = d.blk ? 0.013 : d.lift || (d.low ? -0.004 : 0.003); add(knurl(d.r, d.blk ? 0.014 : 0.016), d.blk ? M.blk : M.grey, 0, 0, z0 + 0.006, m); cyl(d.r * 0.7, d.r * 0.8, 0.0012, d.blk ? M.bez : M.white, 0, 0, z0 + 0.0142, m); rb(0.0009, d.r * 0.6, 0.0006, 0.0002, M.white, 0, d.r * 0.35, z0 + (d.blk ? 0.0152 : 0.0152), m, 0); hit(d, d.r * 2, d.r * 2, 0.026, x, y, d.low ? 0.003 : 0.014 + (d.blk ? 0.006 : d.lift || 0), g); }
      else if (d.k === 'kn') { const m = o.kn = new T.Group(); m.position.set(x, y, 0); g.add(m);
        if (d.ptr) { cyl(d.ptr * 0.92, d.ptr, 0.008, M.cream, 0, 0, 0.004, m, 32); const s = new T.Shape(), R = d.ptr; s.moveTo(-R * 0.34, -R * 1.05); s.lineTo(R * 0.34, -R * 1.05); s.lineTo(R * 0.34, R * 0.75); s.lineTo(0, R * 1.15); s.lineTo(-R * 0.34, R * 0.75); s.closePath(); const kg = K(new T.ExtrudeGeometry(s, { depth: 0.011, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.001, bevelSegments: 2 })); add(kg, M.cream, 0, 0, 0.007, m); rb(0.0011, R * 0.95, 0.0006, 0.0002, M.blk, 0, R * 0.45, 0.0192, m, 0); }
        else { cyl(d.ring * 0.95, d.ring, d.solo ? 0.014 : 0.007, d.solo ? M.ring : d.p[0] === 'e' ? M.ring : M.blk, 0, 0, d.solo ? 0.007 : 0.0035, m, 32); if (d.solo || !/^(min|ba|mod|rng|bank)/.test(d.id)) cyl(d.ring * 0.6, d.ring * 0.65, 0.006, M.grey, 0, 0, 0.016, m); rb(0.0013, d.ring * (d.solo ? 0.9 : 0.34), 0.0008, 0.0002, M.white, 0, d.ring * (d.solo ? 0.5 : 0.8), d.solo ? 0.0195 : 0.0073, m, 0); if (/^(mode|rng)/.test(d.id)) cyl(0.0088, 0.0094, 0.009, M.blk, 0, 0, 0.009, m, 32); }
        const R = d.ptr || d.ring, zt = d.p[0] === 'e' || d.id === 'bank' ? 0.0029 : 0.0033;
        d.pos.forEach((t, i) => { const [dx, dy] = dirA(angOf(d, i)); if (d.id === 'bank' && i % 2) { line(P, x + dx * (R + 0.0005), y + dy * (R + 0.0005), x + dx * (R + 0.002), y + dy * (R + 0.002), 0.0005); return; } line(P, x + dx * (R + 0.0006), y + dy * (R + 0.0006), x + dx * (R + (d.ptr ? 0.004 : 0.0022)), y + dy * (R + (d.ptr ? 0.004 : 0.0022)), 0.0007); const q = R + (d.ptr ? 0.0055 : 0.0034), al = dx > 0.35 ? 'l' : dx < -0.35 ? 'r' : ''; lab(P, d.id.startsWith('mdu') ? ['OUTBD\nPFD', 'NORM', 'ENG\nPRI', 'PFD', 'MFD'][i] : t.replace('ENG PRI', 'ENG\nPRI'), x + dx * q, y + dy * q + (al ? 0 : dy > 0 ? (/^cd/.test(d.id) ? 0.0042 : 0.0016) : -0.0016), zt, al); });
        o.kn.rotation.z = angOf(d, S.c[d.id]) * D2R; hit(d, R * 2, R * 2, d.ptr ? 0.02 : 0.008, x, y, d.ptr ? 0.01 : d.solo ? 0.012 : 0.004, g); }
      else if (d.k === 'tg') { cyl(0.0046, 0.005, 0.002, M.metal, x, y, 0.001, g, 6); const m = o.tg = new T.Group(); m.position.set(x, y, 0.002); g.add(m); if (d.side) { m.position.z = 0.001; [-0.009, 0.009].forEach((yy) => { cyl(0.0042, 0.0046, 0.002, M.metal, 0, yy, 0.001, m, 6); cyl(0.0032, 0.0014, 0.015, M.white, 0, yy, 0.008, m, 16); }); } else if (d.guard) { rb(0.015, 0.03, 0.012, 0.002, M.blk, 0, 0, 0.009, m); rb(0.0154, 0.006, 0.0125, 0.001, M.red, 0, -0.008, 0.009, m); } else { const big = d.id === 'at' || d.id === 'lights' || d.id === 'nws' || d.id === 'ff'; cyl(big ? 0.0031 : 0.0021, 0.0013, big ? 0.014 : 0.011, big ? M.white : M.metal, 0, 0, big ? 0.008 : 0.006, m, 16); } o.r = 1; hit(d, 0.016, 0.02, 0.018, x, y, 0.008, g); }
      else if (d.k === 'du') { const w = P === 'as' ? 0.2 : 0.212; rb(w, w, 0.014, 0.007, M.bez, x, y, 0.002, g, 0.003); rb(0.186, 0.186, 0.002, 0.003, M.blk, x, y, 0.0088, g, 0.0005); o.tx = tex(512, 512); o.m = basic({ map: o.tx.t }); plane(0.18, 0.18, o.m, x, y, 0.0101, g); hit(d, 0.2, 0.2, 0.006, x, y, 0.008, g); }
      else if (d.k === 'cdu') { o.tx = tex(730, 1160); rb(0.15, 0.238, 0.014, 0.006, M.bez, x, y, 0.002, g, 0.002); plane(d.w, d.h, basic({ map: o.tx.t, transparent: true }), x, y, 0.0094, g); o.hit = hit(d, d.w, d.h, 0.004, x, y, 0.0085, g); }
      else if (d.flat) { rb(d.w + 0.005, d.h + 0.005, 0.003, 0.001, M.blk, x, y, 0, g); o.tx = tex(512, 82); plane(d.w, d.h, basic({ map: o.tx.t }), x, y, 0.0017, g); hit(d, d.w, d.h, 0.006, x, y, 0.003, g); }
      else if (d.k === 'gauge') { const sq = d.id === 'isfd'; if (sq || d.id === 'rmi' || /^clk/.test(d.id)) rb(d.w + 0.008, d.h + 0.008, 0.01, 0.008, M.bez, x, y, 0, g, 0.002); if (!sq) { const r = d.w / 2; add(K(new T.TorusGeometry(r, 0.0022, 10, 48)), M.blk, x, y, 0.005, g); } o.tx = tex(256, 256); plane(sq ? 0.076 : d.w, sq ? 0.076 : d.w, basic({ map: o.tx.t, transparent: !sq }), x, y, 0.0062, g); hit(d, d.w, d.h, 0.008, x, y, 0.004, g); }
      else if (d.k === 'cell') { const n = d.cells.length, cl = d.cols || n, rw = Math.ceil(n / cl), cw = d.w / cl, ch = d.h / rw; o.cl = d.cells.map((t, i) => { const cx = x - d.w / 2 + cw * (i % cl + 0.5), cy = y + d.h / 2 - ch * (Math.floor(i / cl) + 0.5), kb = rw > 1; if (kb) { cyl(0.0034, 0.0038, 0.007, M.white, cx, cy - 0.002, 0.0035, g, 18); lab(P, t, cx, cy + 0.0042, 0.0026); const m = add(K(new T.CircleGeometry(0.0021, 16)), basic({ color: 0x555B62 }), cx, cy - 0.002, 0.0074, g); return m; } rb(cw - 0.002, 0.0095, 0.006, 0.001, M.blk, cx, cy, 0.002, g); lab(P, t, cx, cy + 0.0078, 0.0028); return plane(cw * 0.5, 0.003, basic({ color: 0x3A3320 }), cx, cy, 0.0053, g); }); hit(d, d.w, d.h, 0.008, x, y, 0.004, g); }
      else if (d.k === 'slev') { const m = o.obj = new T.Object3D(); g.add(m); m.position.set(x, y, 0); if (/^st/.test(d.id)) { rb(0.006, 0.01, 0.03, 0.002, M.metal, 0, 0, 0.014, m); rb(0.025, 0.017, 0.013, 0.004, M.white, 0, 0, 0.032, m, 0.002); G['L' + d.id] = m; lab('L' + d.id, d.id[2], 0, 0, 0.009, '', 0.0392); hit(d, 0.027, 0.02, 0.03, 0, 0, 0.026, m); } else if (d.id === 'pb') { rb(0.022, 0.006, 0.002, 0.001, M.blk, x, y, 0.0004, g); const q = o.pv = new T.Group(); m.add(q); cyl(0.0018, 0.0018, 0.03, M.metal, 0, 0, 0.013, q, 12); rb(0.026, 0.006, 0.006, 0.002, M.metal, 0, 0, 0.028, q); hit(d, 0.03, 0.022, 0.034, 0, 0, 0.016, m); } else { o.fm = std(0xA81F1C, 0.4, 0, { emissive: 0xFF1505, emissiveIntensity: 0 }); const q = o.pv = new T.Group(); m.add(q); rb(0.011, 0.03, 0.02, 0.003, M.blk, 0, -0.008, 0.005, q); rb(0.0215, 0.052, 0.015, 0.0055, o.fm, 0, 0, 0.0215, q, 0.003); G['L' + d.id] = q; lab('L' + d.id, d.id[2] === 'A' ? 'A\nP\nU' : d.id[2], 0, 0, d.id[2] === 'A' ? 0.011 : 0.028, '', 0.0296); hit(d, 0.024, 0.056, 0.034, 0, 0, 0.016, q); } }
      else if (d.k === 'lever') { rb(0.024, 0.15, 0.002, 0.012, M.blk, x, y, 0.0002, g, 0.0006); const m = o.lv = new T.Group(); g.add(m); rb(0.007, 0.012, 0.045, 0.002, M.metal, 0, 0, 0.022, m); { const w = cyl(0.017, 0.017, 0.014, M.white, 0, 0, 0.052, m, 32); w.rotation.y = Math.PI / 2; const t = add(K(new T.TorusGeometry(0.0145, 0.004, 10, 28)), M.white, 0, 0, 0.052, m); t.rotation.y = Math.PI / 2; } m.position.set(x, y, 0); m.userData.y = 1; ['UP', 'OFF', 'DN'].forEach((t, i) => { const yy = [0.118, 0.066, 0.012][i]; lab(P, t, x - 0.016, yy, 0.0044, 'r'); line(P, x - 0.0145, yy, x - 0.0118, yy, 0.0007); }); 'LANDING'.split('').forEach((ch, i) => lab(P, ch, x - 0.036, 0.095 - i * 0.0068, 0.0042)); 'GEAR'.split('').forEach((ch, i) => lab(P, ch, x - 0.036, 0.037 - i * 0.0068, 0.0042)); o.hit = hit(d, 0.036, 0.04, 0.07, x, y, 0.036, g); hit(d, 0.026, 0.15, 0.004, x, y, 0.002, g); }
      else if (d.id === 'vsW') { rb(0.0135, 0.046, 0.003, 0.002, M.blk, x, y, 0, g); const m = o.wh = new T.Group(); m.position.set(x, y, -0.008); g.add(m); const w = add(K(new T.CylinderGeometry(0.02, 0.02, 0.0085, 40)), M.cream, 0, 0, 0, m); w.rotation.z = Math.PI / 2; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, q = add(rbox(0.0088, 0.0012, 0.001, 0.0003, 0), M.ring, 0, Math.sin(a) * 0.0202, Math.cos(a) * 0.0202, m); q.rotation.x = -a; } hit(d, 0.015, 0.046, 0.02, x, y, 0.01, g); lab(P, 'DN', x + 0.0095, y + 0.02, 0.004, 'l'); lab(P, 'UP', x + 0.0095, y - 0.02, 0.004, 'l'); line(P, x + 0.0125, y + 0.014, x + 0.0125, y - 0.014, 0.0006); }
      else if (d.id === 'dis') { rb(0.036, 0.02, 0.002, 0.001, M.blk, x, y, 0.0002, g); o.yl = rb(0.034, 0.006, 0.001, 0.001, M.yel, x, y + 0.0055, 0.0016, g, 0.0002); o.dis = rb(0.034, 0.013, 0.008, 0.002, M.ring, x, y, 0.0055, g); hit(d, 0.036, 0.022, 0.014, x, y, 0.006, g); }
      else if (d.id === 'prn') { rb(0.142, 0.05, 0.012, 0.004, M.plate, x, y + 0.008, 0.004, g); add(K(new T.TorusGeometry(0.05, 0.0025, 8, 24, Math.PI)), M.blk, x, y + 0.022, 0.011, g).scale.set(1, 0.22, 1); rb(0.12, 0.004, 0.004, 0.001, M.blk, x, y - 0.0235, 0.003, g); rb(0.108, 0.012, 0.0006, 0.0003, M.white, x, y - 0.0285, 0.004, g, 0); lab(P, 'PRINTER', x, y + 0.012, 0.0042, '', 0.0112); hit(d, 0.13, 0.06, 0.014, x, y, 0.005, g); }
      else if (d.id === 'plac') { plate(P, x, y, 0.06, 0.062, M.plate, 1); lab(P, 'LANDING GEAR', x, y + 0.024, 0.0036); lab(P, 'LIMIT (IAS)', x, y + 0.0195, 0.003); [['EXTEND', '270K-.82M'], ['RETRACT', '235K'], ['EXTENDED', '320K-.82M']].forEach(([a, b], i) => { lab(P, a, x - 0.026, y + 0.0145 - i * 0.0042, 0.003, 'l'); lab(P, b, x + 0.026, y + 0.0145 - i * 0.0042, 0.003, 'r'); }); lab(P, 'FLAPS LIMIT (IAS)', x, y - 0.0005, 0.0033); [['1 - 250K', '15 - 200K'], ['2 - 250K', '25 - 190K'], ['5 - 250K', '30 - 175K'], ['10 - 210K', '40 - 162K']].forEach(([a, b], i) => { lab(P, a, x - 0.025, y - 0.0055 - i * 0.0046, 0.0031, 'l'); lab(P, b, x + 0.025, y - 0.0055 - i * 0.0046, 0.0031, 'r'); }); lab(P, '230K ALT FLAP EXT', x, y - 0.0265, 0.003); hit(d, 0.058, 0.06, 0.004, x, y, 0.002, g); }
    });
    /* titles that are not next to their control by rule */
    [['mcp', 'COURSE', -0.236, 0.0395], ['mcp', 'COURSE', 0.236, 0.0395], ['mcp', 'IAS/MACH', -0.136, 0.0395], ['mcp', 'HEADING', -0.055, 0.0395], ['mcp', 'ALTITUDE', 0.024, 0.0395], ['mcp', 'VERT SPEED', 0.082, 0.0395], ['mcp', 'A/P ENGAGE', 0.157, 0.0435], ['mcp', 'A/T\nARM', -0.187, 0.027], ['mcp', 'OFF', -0.187, -0.007, 0.004], ['mcp', 'F/D', -0.215, -0.0205, 0.004], ['mcp', 'OFF', -0.215, -0.0463, 0.0038], ['mcp', 'F/D', 0.215, -0.0205, 0.004], ['mcp', 'OFF', 0.215, -0.0463, 0.0038], ['mcp', 'C/O', -0.159, 0.0105, 0.0036], ['mcp', 'DISENGAGE', 0.157, -0.0215, 0.004],
      ['mp', 'N1 SET', -0.072, 0.2125], ['mp', 'SPD REF', -0.012, 0.2125], ['mp', 'AUTO BRAKE', 0.052, 0.2235], ['mp', 'FUEL FLOW', -0.072, 0.1605, 0.0038], ['mp', 'RESET', -0.072, 0.1545, 0.0031], ['mp', 'RATE', -0.081, 0.143, 0.0031, 'r'], ['mp', 'USED', -0.072, 0.1335 - 0.002, 0.0031], ['mp', 'MFD', -0.011, 0.159, 0.0036],
      ['mp', 'LIGHTS', -0.281, 0.2095], ['mp', 'TEST', -0.281, 0.2035, 0.0034], ['mp', 'BRT', -0.269, 0.19, 0.0034, 'l'], ['mp', 'DIM', -0.281, 0.177, 0.0034], ['mp', '1', -0.325, 0.2085, 0.0034], ['mp', '2', -0.325, 0.1845, 0.0034], ['mp', 'TEST', -0.3155, 0.196, 0.003, 'l'], ['mp', '1', 0.408, 0.2085, 0.0034], ['mp', '2', 0.408, 0.1845, 0.0034], ['mp', 'TEST', 0.4155, 0.196, 0.003, 'l'],
      ['mp', 'MAIN PANEL DUs', -0.549, 0.1875], ['mp', 'LOWER DU', -0.474, 0.1875], ['mp', 'MAIN PANEL DUs', 0.549, 0.1875], ['mp', 'LOWER DU', 0.474, 0.1875], ['mp', 'NOSE WHEEL\nSTEERING', -0.79, -0.031, 0.0038], ['mp', 'NORM', -0.79, -0.0425, 0.0032], ['mp', 'ALT', -0.79, -0.0685, 0.0032],
      ['lp', 'OUTBD DU', -0.63, 0.0275, 0.0036], ['lp', 'INBD DU', -0.575, 0.0275, 0.0036], ['lp', 'LOWER DU', -0.52, 0.0275, 0.0036], ['lp', 'MAIN PANEL', -0.68, 0.0275, 0.0036], ['lp', 'BACKGROUND', -0.44, 0.0275, 0.0036], ['lp', 'AFDS FLOOD', -0.375, 0.0275, 0.0036], ['lp', 'OUTBD DU', 0.63, 0.0275, 0.0036], ['lp', 'INBD DU', 0.575, 0.0275, 0.0036], ['lp', 'UPPER DU', 0.52, 0.0275, 0.0036], ['lp', 'GROUND PROXIMITY', 0.378, 0.0335, 0.0038], ['lp', 'SYS TEST', 0.317, -0.0235, 0.003], ['lp', 'FLAP\nINHIBIT', 0.36, 0.0245, 0.003], ['lp', 'GEAR\nINHIBIT', 0.394, 0.0245, 0.003], ['lp', 'TERR\nINHIBIT', 0.428, 0.0245, 0.003]].forEach(([p, t, x, y, z, al]) => lab(p, t, x, y, z || 0.0043, al));
    line('mp', 0.02, 0.146, 0.02, 0.205, 0.0009); line('mcp', 0.112, 0.0435, 0.138, 0.0435, 0.0005); line('mcp', 0.176, 0.0435, 0.202, 0.0435, 0.0005); [['efL'], ['efR']].forEach(([p]) => { [['MINS', -0.043], ['BARO', 0.041]].forEach(([t, x]) => lab(p, t, x, 0.0425, 0.0038)); lab(p, 'FPV', -0.013, 0.0365, 0.0036); lab(p, 'MTRS', 0.013, 0.0365, 0.0036); [['VOR 1', -0.064, 0.0045], ['OFF', -0.0575, -0.008, 'l'], ['ADF 1', -0.064, -0.0205], ['VOR 2', 0.064, 0.0045], ['OFF', 0.0575, -0.008, 'r'], ['ADF 2', 0.064, -0.0205]].forEach(([t, x, y, al]) => lab(p, t, x, y, 0.003, al)); lab(p, 'CTR', -0.024, -0.008, 0.0034, '', 0.0168); lab(p, 'TFC', 0.018, -0.008, 0.0034, '', 0.0168); });
    /* MCP mode lamps glow; course / heading / altitude knobs get white side arcs */
    [-0.24, 0.24, 0.024].forEach((x) => { [-1, 1].forEach((d) => { let p = null; for (let a = 40; a <= 140; a += 12) { const q = [x + d * Math.sin(a * D2R) * 0.0138, -0.0035 + Math.cos(a * D2R) * 0.0138]; if (p) line('mcp', p[0], p[1], q[0], q[1], 0.0006); p = q; } }); });

    /* ---------- yokes, columns, tiller, pedals ---------- */
    const yk = [];
    [['L', -1], ['R', 1]].forEach(([s, d]) => {
      const col = new T.Group(); col.position.set(d * 0.53, 0.02, -0.5); pit.add(col); cyl(0.034, 0.04, 0.7, M.col, 0, 0.35, 0, col).rotation.x = Math.PI / 2; cyl(0.055, 0.06, 0.03, M.blk, 0, 0.015, 0, col).rotation.x = Math.PI / 2;
      const w = new T.Group(); w.position.set(0, 0.75, 0.03); col.add(w); rb(0.075, 0.1, 0.07, 0.02, M.blk, 0, -0.02, 0, w, 0.008);
      const pts = [[-0.168, 0.085], [-0.176, 0.02], [-0.158, -0.052], [-0.1, -0.082], [0, -0.066], [0.1, -0.082], [0.158, -0.052], [0.176, 0.02], [0.168, 0.085]].map((p) => new T.Vector3(p[0], p[1], 0.03 + Math.abs(p[0]) * 0.12)); add(K(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.0135, 12)), M.blk, 0, 0, 0, w);
      [-1, 1].forEach((e) => { const h = new T.Group(); h.position.set(e * 0.166, 0.112, 0.052); h.rotation.z = -e * 0.12; h.rotation.x = 0.15; w.add(h); rb(0.034, 0.075, 0.036, 0.014, M.blk, 0, 0, 0, h, 0.006); if (e === d) {
        const rd1 = cyl(0.0068, 0.0068, 0.007, M.red, e * 0.004, 0.026, 0.02, h, 20); CT['apd' + s].obj = rd1; hit(BY['apd' + s], 0.02, 0.018, 0.02, e * 0.004, 0.026, 0.022, h);
        [-0.005, 0.005].forEach((x) => rb(0.0075, 0.018, 0.007, 0.002, M.cream, x, 0.004, 0.0205, h)); const t = new T.Object3D(); t.position.set(0, 0.004, 0.022); h.add(t); CT['trim' + s].obj = t; hit(BY['trim' + s], 0.024, 0.022, 0.02, 0, 0.004, 0.024, h);
        const p = rb(0.012, 0.022, 0.012, 0.003, M.ring, e * 0.02, 0.006, -0.004, h); CT['ptt' + s].obj = p; hit(BY['ptt' + s], 0.016, 0.026, 0.026, e * 0.024, 0.006, 0, h); } });
      rb(0.088, 0.17, 0.006, 0.006, M.bez, 0, 0.015, 0.05, w); const pp = tex(256, 480); { const g = pp.g; g.fillStyle = '#F3F1E6'; g.fillRect(0, 0, 256, 480); T2(g, 'MORNING STAR 737', 128, 30, 21, '#223'); T2(g, 'BEFORE TAKEOFF', 128, 66, 21, '#223'); ['FLIGHT CONTROLS', 'FLAPS', 'STAB TRIM', 'AUTOBRAKE', 'MCP', 'CDU', 'TRANSPONDER'].forEach((t, i) => { T2(g, t, 14, 110 + i * 48, 19, '#334', 'left'); T2(g, ['CHECKED', '5 GREEN', '_._', 'RTO', 'V2, HDG', 'EXEC', 'TA/RA'][i], 244, 110 + i * 48, 19, '#334', 'right'); L2(g, 12, 128 + i * 48, 244, 128 + i * 48, '#C9C5B4', 1); }); } plane(0.076, 0.142, std(0xffffff, 0.9, 0, { map: pp.t }), 0, 0.008, 0.0535, w); rb(0.05, 0.012, 0.01, 0.003, M.metal, 0, 0.09, 0.055, w);
      const ob = new T.Object3D(); w.add(ob); CT['yoke' + s].obj = ob; hit(BY['yoke' + s], 0.12, 0.2, 0.04, 0, 0, 0.035, w); [-1, 1].forEach((e) => { hit(BY['yoke' + s], 0.06, 0.2, 0.05, e * 0.165, 0.02, 0.045, w); hit(BY['yoke' + s], 0.09, 0.05, 0.04, e * 0.095, -0.075, 0.04, w); });
      yk.push({ col, w });
      const pd = [-1, 1].map((e) => { const p = new T.Group(); p.position.set(d * 0.53 + e * 0.12, 0.16, -0.78); pit.add(p); rb(0.1, 0.17, 0.02, 0.012, M.bez, 0, 0, 0, p, 0.004).rotation.x = -0.4; rb(0.014, 0.16, 0.02, 0.004, M.metal, 0, 0.1, -0.03, p); return { p, e }; }); CT['pedl' + s].obj = pd[0].p; CT['pedl' + s].pd = pd; pd.forEach((q) => hit(BY['pedl' + s], 0.12, 0.2, 0.06, 0, 0, 0.02, q.p));
    });
    const til = new T.Group(); { til.position.set(-0.915, 0.76, -0.42); til.rotation.set(0, Math.PI / 2 - 0.25, 0); pit.add(til); add(K(new T.TorusGeometry(0.062, 0.0085, 12, 40, 4.2)), M.blk, 0, 0, 0.03, til).rotation.z = -0.55; rb(0.02, 0.11, 0.014, 0.006, M.blk, 0, 0, 0.026, til, 0.003); cyl(0.014, 0.014, 0.05, M.blk, 0, 0, 0.005, til); cyl(0.009, 0.007, 0.03, M.blk, 0.0, 0.058, 0.046, til); CT.til.obj = til; hit(BY.til, 0.15, 0.15, 0.06, 0, 0, 0.03, til); }
    RADIO.forEach(([id, n, x, y]) => { lab('ap', 'ACTIVE', x - 0.036, y + 0.0255, 0.0034); lab('ap', 'STANDBY', x + 0.036, y + 0.0255, 0.0034); lab('ap', n, x - 0.006, y - 0.016, 0.0062); lab('ap', 'TEST', x - 0.042, y - 0.0085, 0.003); });
    [-0.15, 0.15].forEach((x) => { [['R/T', -0.052, -0.0095], ['I/C', -0.052, -0.0325], ['BOOM', -0.022, -0.0095], ['MASK', -0.022, -0.0325], ['NORM', 0.05, -0.0095], ['ALT', 0.05, -0.0325]].forEach(([t, dx, y]) => lab('ap', t, x + dx, y, 0.003)); });
    [['sl', 'PARKING\nBRAKE\nPULL', -0.09, 0.024, 0.0038], ['sl', 'STAB TRIM', 0.0845, 0.007, 0.004], ['sl', 'MAIN\nELECT', 0.071, -0.0075, 0.003], ['sl', 'AUTO\nPILOT', 0.098, -0.0075, 0.003], ['sl', 'NORMAL', 0.0845, -0.0165, 0.0027], ['sl', 'CUTOUT', 0.0845, -0.0445, 0.003], ['sl', 'HORN\nCUTOUT', 0.054, 0.038, 0.003], ['sl', 'IDLE', 0, 0.059, 0.0036, '', 0.0026], ['sl', 'CUTOFF', 0, -0.062, 0.0036, '', 0.0026],
      ['fp', 'OVHT DET', -0.139, 0.0385, 0.0034], ['fp', 'OVHT DET', 0.05, 0.0385, 0.0034], ['fp', 'FAULT/\nINOP', -0.162, -0.031, 0.0027], ['fp', 'OVHT/\nFIRE', -0.117, -0.031, 0.0027], ['fp', 'TEST', -0.139, -0.0185, 0.003], ['fp', 'BELL CUTOUT', 0.028, 0.0415, 0.0028], ['fp', 'EXT TEST', 0.139, -0.0185, 0.003], ['fp', 'A', -0.127, 0.03, 0.0028], ['fp', 'B', -0.127, 0.015, 0.0028], ['fp', 'NORMAL', -0.158, 0.022, 0.0025], ['fp', 'A', 0.062, 0.03, 0.0028], ['fp', 'B', 0.062, 0.015, 0.0028],
      ['ap', 'CARGO FIRE · DET SELECT', -0.002, 0.182, 0.0031], ['ap', 'EXT', -0.052, 0.1795, 0.003], ['ap', 'TEST', -0.052, 0.1465, 0.003], ['ap', 'ATC / TCAS', -0.05, 0.1155, 0.0034], ['ap', 'CODE', -0.045, 0.0975, 0.0032], ['ap', 'CODE', 0.045, 0.0975, 0.0032], ['ap', 'IDENT', 0.0365, 0.103, 0.003], ['ap', '1', -0.0265, 0.114, 0.003], ['ap', '2', -0.0265, 0.093, 0.003],
      ['ap', 'RUDDER TRIM', 0.034, -0.042, 0.0038], ['ap', 'NOSE\nLEFT', 0.008, -0.052, 0.0029], ['ap', 'NOSE\nRIGHT', 0.062, -0.052, 0.0029], ['ap', 'AILERON', -0.036, -0.042, 0.0038], ['ap', 'LEFT\nWING\nDOWN', -0.057, -0.068, 0.0028], ['ap', 'RIGHT\nWING\nDOWN', -0.015, -0.068, 0.0028],
      ['ap', 'WEATHER RADAR', -0.15, -0.041, 0.0034], ['ap', 'TILT', -0.15, -0.0525, 0.0034], ['ap', 'GAIN', -0.107, -0.0525, 0.0034], ['ap', 'ADF', 0.093, -0.055, 0.005], ['ap', 'kHz', 0.124, -0.0665, 0.003], ['ap', 'TUNE', 0.193, -0.0525, 0.0032], ['ap', 'SELCAL', 0.15, -0.0975, 0.0034], ['ap', 'FLOOD', -0.18, -0.1345, 0.0036], ['ap', 'PANEL', -0.12, -0.1345, 0.0036], ['ap', 'STAB TRIM', 0.1, -0.1335, 0.0032], ['ap', 'NORM', 0.1, -0.1385, 0.0027], ['ap', 'OVRD', 0.1, -0.175, 0.0027], ['ap', 'FLT DK DOOR', 0.168, -0.1335, 0.0032]].forEach(([p, t, x, y, z, al, dz]) => lab(p, t, x, y, z, al || '', dz));
    /* quadrant levers about their common pivot */
    const lvG = (x) => { const g = new T.Group(); g.position.set(x, QP[0], QP[1]); pit.add(g); return g; }, mk = (par, x, y, z, rx) => { const o = new T.Object3D(); o.position.set(x, y, z); o.rotation.x = rx == null ? -0.9 : rx; par.add(o); return o; };
    const TLV = [1, 2].map((i) => { const e = i < 2 ? -1 : 1, g = lvG(e * 0.022); rb(0.013, 0.085, 0.022, 0.004, M.ring, 0, QR + 0.025, 0, g); const kn = new T.Group(); kn.position.set(e * 0.017, QR + 0.074, 0.004); g.add(kn); { const c = cyl(0.0125, 0.0155, 0.06, M.cream, 0, 0, 0, kn, 32); c.rotation.y = e * Math.PI / 2; } const f = mk(kn, 0, 0, 0, -0.75); G['Ltl' + i] = f; lab('Ltl' + i, String(i), 0, 0.003, 0.009, '', 0.0152); lab('Ltl' + i, 'A/T DISENGAGE', 0, -0.0045, 0.0022, '', 0.0152); CT['tl' + i].obj = f; hit(BY['tl' + i], 0.06, 0.034, 0.034, 0, 0, 0, kn); hit(BY['tl' + i], 0.016, 0.06, 0.024, 0, QR + 0.03, 0, g);
      const rv = new T.Group(); rv.position.set(0, QR + 0.074, -0.016); g.add(rv); rb(0.012, 0.045, 0.008, 0.002, M.ring, 0, 0.022, -0.008, rv); rb(0.03, 0.022, 0.014, 0.006, M.cream, e * 0.006, 0.05, -0.01, rv, 0.003); CT['rv' + i].obj = mk(rv, e * 0.006, 0.05, -0.002, -0.3); CT['rv' + i].pv = rv; hit(BY['rv' + i], 0.032, 0.03, 0.024, e * 0.006, 0.05, -0.008, rv);
      const ga = cyl(0.0042, 0.0042, 0.006, M.metal, 0, QR + 0.049, 0.013, g, 18); CT['ga' + i].obj = mk(g, 0, QR + 0.049, 0.014, 0); hit(BY['ga' + i], 0.013, 0.013, 0.012, 0, QR + 0.049, 0.018, g); const ad = cyl(0.0068, 0.0068, 0.005, M.blk, e * 0.032, 0, 0, kn, 20); ad.rotation.y = Math.PI / 2; CT['ad' + i].obj = mk(kn, e * 0.034, 0, 0, -0.75); hit(BY['ad' + i], 0.01, 0.02, 0.022, e * 0.0345, 0.001, 0.002, kn); return { g }; });
    const hnd = (id, x, w) => { const g = lvG(x); rb(0.004, 0.09, 0.012, 0.0015, M.ring, 0, QR + 0.035, 0, g); rb(w, 0.02, 0.012, 0.004, M.white, 0, QR + 0.085, 0, g, 0.003); const f = mk(g, 0, QR + 0.085, 0, -0.6); G['L' + id] = f; lab('L' + id, id === 'fl' ? 'FLAP' : 'SPD BRK', 0, 0, id === 'fl' ? 0.0062 : 0.0045, '', 0.0118); CT[id].obj = f; hit(BY[id], w + 0.006, 0.03, 0.026, 0, QR + 0.083, 0, g); hit(BY[id], 0.012, 0.07, 0.02, 0, QR + 0.035, 0, g); return g; }, SBL = hnd('sb', -0.094, 0.028), FLL = hnd('fl', 0.094, 0.026);
    const TWH = ['L', 'R'].map((s0, i) => { const g = lvG(i ? 0.133 : -0.133), w = add(K(new T.CylinderGeometry(0.178, 0.178, 0.017, 56, 1)), M.blk, 0, 0, 0, g); w.rotation.z = Math.PI / 2; add(K(new T.TorusGeometry(0.174, 0.0085, 10, 56)), M.blk, 0, 0, 0, g).rotation.y = Math.PI / 2; [0, 180].forEach((a) => { const q = add(K(new T.TorusGeometry(0.1745, 0.0088, 10, 8, 0.32)), M.white, 0, 0, 0, g); q.rotation.set(0, Math.PI / 2, a * D2R + 0.6, 'YXZ'); }); const f = mk(pit, i ? 0.133 : -0.133, QP[0] + 0.17, QP[1] + 0.06, -1.1); CT['tw' + s0].obj = f; const h = lvG(i ? 0.133 : -0.133); hit(BY['tw' + s0], 0.02, 0.09, 0.32, 0, 0.14, 0, h); hit(BY['tw' + s0], 0.02, 0.2, 0.1, 0, 0.03, 0.12, h); return g; });
    const TIP = [-0.1105, 0.1105].map((x) => { const g = lvG(x); rb(0.0105, 0.004, 0.0022, 0.0004, M.white, 0, QR + 0.004, 0, g); return g; }); CT.ti.obj = mk(pit, -0.1105, QP[0] + QR, QP[1] - 0.01, -1.45); { const h = lvG(-0.1105); hit(BY.ti, 0.012, 0.012, 0.13, 0, QR, -0.01, h); const h2 = lvG(0.1105); hit(BY.ti, 0.012, 0.012, 0.13, 0, QR, -0.01, h2); }
    const X = OV.build({ T, K, G, CT, IT, M, hit, lab, line, quad, tex, basic, std, rbox, sh, beam, rb, cyl, plane, add, pit, grp, knurl, dirA, angOf });
    pit.updateMatrixWorld(true); Object.keys(OV.VIEWS).forEach((k) => { const v = VIEWS[k]; if (!v.p) return; const a = G[v.p].localToWorld(new T.Vector3(v.c[0], v.c[1], 0)), n = new T.Vector3(0, 0, 1).transformDirection(G[v.p].matrixWorld), e = a.clone().addScaledVector(n, 0.56); v.a = a.toArray(); v.e = e.toArray(); v.hy = 1; });
    [-1, 1].forEach((d) => lab('gl', 'CLOCK', d * 0.625, 0.0085, 0.0034));
    AT.t.needsUpdate = true;
    Object.keys(labs).forEach((k) => { const L = labs[k], g = K(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(L.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(L.u, 2)); g.setIndex(L.i); const m = new T.Mesh(g, /^(L(tl|st|fl|sb)|ovc)/.test(k) ? labD : /^ov/.test(k) ? labO : /^(ap|fp|sl|arc)/.test(k) ? labP : labM); m.userData.lab = 1; m.renderOrder = 2; G[k].add(m); });
    pit.traverse((o) => { if (o.isMesh && !o.userData.lab && !o.userData.ns && o.material !== hitM && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; });

    /* ---------- selection frame ---------- */
    const selM = basic({ color: 0xFFD21F, transparent: true, depthTest: false }), selG = new T.Group(), bars = [0, 1, 2, 3].map(() => { const m = add(K(new T.BoxGeometry(1, 1, 0.0006)), selM, 0, 0, 0, selG); m.renderOrder = 9; return m; }); selG.visible = false; pit.add(selG);
    function sizeOf(d) { if (d.w) return [d.w + 0.004, (d.h || 0.0165) + 0.004]; if (d.k === 'du') return [0.206, 0.206]; if (d.k === 'pb') return d.cap ? [0.018, 0.018] : [0.023, 0.016]; const r = d.ptr ? d.ptr * 1.25 : d.ring || d.r; return r ? [r * 2 + 0.005, r * 2 + 0.005] : [0.018, 0.022]; }
    function frameSel() { const d = BY[st.sel]; if (!d) { selG.visible = false; return; } const o = CT[d.id], par = o.obj ? o.obj : G[d.p]; if (selG.parent !== par) par.add(selG); const [w, h] = sizeOf(d), t = Math.max(0.0008, Math.min(w, h) * 0.035); selG.position.set(o.obj ? 0 : d.x, o.obj ? 0 : d.k === 'lever' ? 0.06 : d.y, o.obj ? (d.z === 'ctl' ? 0.045 : 0.03) : 0.018); [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [-w / 2, 0, t, h], [w / 2, 0, t, h]].forEach((q, i) => { bars[i].position.set(q[0], q[1], 0); bars[i].scale.set(q[2], q[3], 1); }); selG.visible = true; }

    /* ---------- camera ---------- */
    const V3 = (a) => new T.Vector3(a[0], a[1], a[2]), eye = V3(VIEWS.all.e), eyeG = eye.clone(), dir = new T.Vector3();
    const st = { yaw: 0, pitch: -0.25, zoom: 1, goal: null, w: 0, h: 0, r: 0, q: 1, sel: null, zone: 'mcp', raf: 0, last: 0, slow: 0, seen: false, force: false, dead: false, dT: 1, dT2: 1, hy: false, vhy: false, snd: sndPref(), al: 0, done: new Set(), v: 'all' };
    const fitZ = (e, a, f) => { const dd = V3(e).distanceTo(V3(a)), t = Math.max(f[1], f[0] / (st.w / st.h || 1.67)) / 2 / dd; return clamp(60 / (2 * Math.atan(t) / D2R), 0.5, 9); };
    function aim(a, e, z) { eyeG.copy(V3(e)); const v = V3(a).sub(eyeG); st.goal = { yaw: Math.atan2(v.x, -v.z), pitch: Math.atan2(v.y, Math.hypot(v.x, v.z)), zoom: z }; }
    const selV = host.querySelector('[data-s="view"]'), selF = host.querySelector('[data-s="fault"]'), yb = host.querySelector('[data-a="yoke"]');
    function yokes() { const h = st.hy || st.vhy; yk.forEach((y) => { y.col.visible = !h; }); hits.forEach((m) => { if (/^(yoke|apd|trim|ptt)/.test(m.userData.id)) m.userData.off = h; }); yb.classList.toggle('on', h); yb.setAttribute('aria-pressed', h); yb.textContent = h ? 'แสดงคันบังคับ' : 'ซ่อนคันบังคับ'; rd.shadowMap.needsUpdate = true; }
    function view(k) { const v = VIEWS[k]; st.v = k; selV.value = k; aim(v.a, v.e, v.fit ? fitZ(v.e, v.a, v.fit) : v.z); st.vhy = !!v.hy; st.hy = false; yokes(); kick(); }
    const wp = new T.Vector3(), wn = new T.Vector3(), wq = new T.Quaternion();
    function posOf(d, out) { const o = CT[d.id]; if (o.obj) return o.obj.getWorldPosition(out); return G[d.p].localToWorld(out.set(d.x, d.k === 'lever' ? 0.06 : d.y, 0.01)); }
    function focus(id) { const d = BY[id]; pit.updateMatrixWorld(true); posOf(d, wp); if (d.eye) { const a = [wp.x, wp.y, wp.z]; aim(a, d.eye, fitZ(d.eye, a, d.fit)); st.vhy = true; } else if (d.z === 'thr') { const a = [wp.x, wp.y, wp.z], e = [wp.x * 0.9, wp.y + 0.44, wp.z + 0.3]; aim(a, e, fitZ(e, a, [Math.max(0.2, d.w ? d.w * 2 : 0), Math.max(0.15, (d.h || 0) * 1.7)])); st.vhy = true; } else if (d.p === 'pit') { const e = d.id === 'til' ? VIEWS.side.e : [wp.x * 0.98, wp.y + (/^pedl/.test(id) ? 0.7 : 0.26), /^pedl/.test(id) ? -0.2 : 0.02]; aim([wp.x, wp.y, wp.z], e, fitZ(e, [wp.x, wp.y, wp.z], /^(yoke|pedl)/.test(id) ? [0.5, 0.36] : [0.26, 0.2])); st.vhy = /^(til|pedl)/.test(id); }
      else { G[d.p].getWorldQuaternion(wq); wn.set(0, 0, 1).applyQuaternion(wq); const [w, h] = sizeOf(d), k = 0.46, e = [wp.x * 0.985, wp.y + wn.y * k + 0.05, wp.z + wn.z * k]; aim([wp.x, wp.y, wp.z], e, fitZ(e, [wp.x, wp.y, wp.z], [Math.max(0.2, w * 1.5), Math.max(0.12, h * 1.35)])); st.vhy = true; } st.hy = false; yokes(); }
    function applyCam(dt) { if (st.goal) { const k = 1 - Math.exp(-dt * 4.5), q = st.goal; st.yaw += (q.yaw - st.yaw) * k; st.pitch += (q.pitch - st.pitch) * k; st.zoom += (q.zoom - st.zoom) * k; if (Math.abs(q.yaw - st.yaw) + Math.abs(q.pitch - st.pitch) + Math.abs(q.zoom - st.zoom) < 0.001) st.goal = null; } eye.lerp(eyeG, 1 - Math.exp(-dt * 4.5)); cam.fov = 60 / st.zoom; cam.updateProjectionMatrix(); cam.position.copy(eye); dir.set(Math.sin(st.yaw) * Math.cos(st.pitch), Math.sin(st.pitch), -Math.cos(st.yaw) * Math.cos(st.pitch)); cam.lookAt(eye.x + dir.x, eye.y + dir.y, eye.z + dir.z); }
    function size() { const w = Math.floor(box.clientWidth); if (w < 50) return; const h = Math.round(w * (w < 560 ? 0.8 : 0.6)), pz = cv.clientWidth ? cv.getBoundingClientRect().width / cv.clientWidth : 1, dpr = (window.devicePixelRatio || 1) * (pz || 1), r = small ? Math.min(dpr, 2) * st.q : Math.max(1, Math.min(Math.max(2, dpr * 1.25), Math.max(1.6, Math.sqrt(5.5e6 / (w * h)))) * st.q); if (w === st.w && h === st.h && Math.abs(r - st.r) < 0.02) return; const ch = w !== st.w; st.w = w; st.h = h; st.r = r; rd.setPixelRatio(r); rd.setSize(w, h); cam.aspect = w / h; if (ch && VIEWS[st.v] && VIEWS[st.v].fit && !st.free) { const v = VIEWS[st.v]; aim(v.a, v.e, fitZ(v.e, v.a, v.fit)); st.zoom = st.goal.zoom; } }

    /* ---------- lights and screens ---------- */
    const WR = {};
    RADIO.forEach(([id]) => { const f = (v) => (v / 1000).toFixed(id[0] === 'n' ? 2 : 3); WR[id + 'A'] = () => f(S.rad[id][0]); WR[id + 'S'] = () => f(S.rad[id][1]); }); WR.xpW = () => S.sq.join(''); WR.adW = () => String(S.adf);
    const LC = { r: '#FF4034', a: '#FFB224', g: '#3BEA5A' }, WINV = { wCrsL: () => pad(S.crs.L, 3), wCrsR: () => pad(S.crs.R, 3), wSpd: () => /VNAV/.test(S.pit) && !S.spdO ? '' : S.mach ? '.' + pad(S.spd / 661 * 100, 2) : String(S.spd), wHdg: () => pad(S.sh, 3), wAlt: () => String(S.sa), wVs: () => S.pit === 'V/S' ? (S.sv > 0 ? '+' : S.sv < 0 ? '-' : '') + pad(Math.abs(S.sv), 4) : '' }; Object.assign(WINV, WR);
    function lamps() { X.lamps(S);
      annT.forEach((o) => { const d = o.d; if (d.k === 'six') { const s = d.id.slice(-1), all = S.sixT[s] > 1.2 || S.c.lights === 2, lit = SIXS[s].map((k) => all || ((S.fault === k || S.o.oc[k]) && (S.mc || S.sixT[s] > 0))), key = lit.join(); if (key === o.key) return; o.key = key; const { g, w, h, t } = o.tx; g.fillStyle = '#101214'; g.fillRect(0, 0, w, h); d.tx.forEach((q, i) => T2(g, q, w * (i < 3 ? 0.26 : 0.75), h * (0.2 + (i % 3) * 0.3), h * 0.215, lit[i] ? LC.a : '#59616A')); t.needsUpdate = true; return; }
        let l = lampOf(S, d.id); if (!l && S.pv === d.id && S.t < S.pvT) l = d.col === 'x' ? 'r' : d.col; const key = l + (S.c.lights === 0 ? 'd' : ''); if (key === o.key) return; o.key = key; const { g, w, h, t } = o.tx, dim = S.c.lights === 0 && l; g.globalAlpha = 1;
        if (d.push && !/^gs/.test(d.id)) { g.fillStyle = l ? LC[l] : d.col === 'r' ? '#4A1512' : d.col === 'a' ? '#4B3512' : '#2B2D30'; g.fillRect(0, 0, w, h); const c = l ? '#160C06' : '#9AA0A6'; d.tx.forEach((q, i) => T2(g, q, w / 2, h * (d.sub ? 0.27 + i * 0.24 : 0.32 + i * 0.36), d.sub ? h * 0.2 : i ? h * 0.22 : h * 0.32, c)); if (d.sub) T2(g, d.sub, w / 2, h * 0.8, h * 0.115, c); }
        else { g.fillStyle = '#0F1113'; g.fillRect(0, 0, w, h); const two = !!d.tx[1]; d.tx.forEach((q, i) => { if (!q) return; const z = Math.min(h * (two ? 0.42 : 0.6), w / q.length * 1.75); if (l) { g.shadowColor = LC[l]; g.shadowBlur = 14; } T2(g, q, w / 2, h * (two ? 0.28 + i * 0.45 : 0.52), z, l ? LC[l] : '#6A727B'); g.shadowBlur = 0; }); }
        if (dim) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, w, h); } t.needsUpdate = true; });
      Object.keys(WINV).forEach((k) => { const o = CT[k], v = WINV[k](); if (v === o.key) return; o.key = v; const { g, w, h, t } = o.tx; g.fillStyle = '#140604'; g.fillRect(0, 0, w, h); const rd0 = o.d.rad; g.font = '700 ' + Math.min(h * 0.82, (w - 16) / Math.max(1, v.length) / 0.61) + 'px "Courier New", Menlo, monospace'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = rd0 ? '#FF9A3C' : '#FF5A3C'; g.shadowColor = rd0 ? '#FF7A10' : '#FF3A20'; g.shadowBlur = 9; g.fillText(v, w - 10, h * 0.54); g.shadowBlur = 0; t.needsUpdate = true; });
      IT.forEach((d) => { const o = CT[d.id]; if (o.bar) { const on = d.p === 'mcp' ? modeLit(S, d.id) : S.c[d.id]; o.bar.material.color.setHex(on ? (d.p[0] === 'e' ? 0x8CF09A : 0x7CFF6A) : d.rnd ? 0x4A5058 : 0x3A3320); } });
      IT.forEach((d) => { if (!d.cells) return; const v = S.g[d.id]; CT[d.id].cl.forEach((m, i) => m.material.color.setHex((d.one ? v === i : v[i]) ? (d.one ? 0xFFB040 : 0x6CFF7A) : d.one ? 0x3A3320 : 0x555B62)); });
      ['1', 'A', '2'].forEach((k) => { CT['fh' + k].fm.emissiveIntensity = (S.fire && k === '1') || S.c.ftst === 2 ? 0.9 : 0; });
      ['L', 'R'].forEach((s) => CT['ma' + s].led.material.color.setHex(S.c['fd' + s] && (s === 'L' ? S.cmd !== 'B' : S.cmd === 'B') ? 0x6CFF6A : 0x2A3A2A));
    }
    const BR = [0.3, 0.62, 1];
    function screens() {
      const tk = {}, bl = (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); };
      ['L', 'R'].forEach((s) => { const m = S.c['mdu' + s], a = CT['pfd' + s], b = CT['nd' + s]; if (m === 3) bl(a.tx.g); else drawPFD(a.tx.g, S, s); if (m === 0) bl(b.tx.g); else if (m === 1) drawND(b.tx.g, S, s); else if (m === 2) drawENG(b.tx.g, S); else if (m === 3) drawPFD(b.tx.g, S, s); else drawSec(b.tx.g, S, S.low || 'ENG'); if (OV.dead(S)[s]) { bl(a.tx.g); bl(b.tx.g); } a.m.color.setScalar(BR[S.c['outD' + s]]); b.m.color.setScalar(BR[S.c['inD' + s]]); drawClock(CT['clk' + s].tx.g, S, s); [a, b, CT['clk' + s]].forEach((o) => { o.tx.t.needsUpdate = true; }); });
      drawENG(CT.eng.tx.g, S); if (OV.dead(S).up) bl(CT.eng.tx.g); CT.eng.m.color.setScalar(BR[S.c.upD]); const lo = CT.low.tx.g, dl = S.c.lduL, dr = S.c.lduR; if (dl === 2) drawND(lo, S, 'L'); else if (dr === 2) drawND(lo, S, 'R'); else if (!dl || !dr) drawENG(lo, S); else drawSec(lo, S, S.low); if (OV.dead(S).low) bl(lo); CT.low.m.color.setScalar(BR[S.c.loD]); X.screens(S); labO.color.setScalar([0.5, 0.95, 1.2][S.c.pnO]);
      drawISFD(CT.isfd.tx.g, S); drawRMI(CT.rmi.tx.g, S); drawFlap(CT.flapG.tx.g, S); drawBrk(CT.brkP.tx.g, S); drawYaw(CT.yaw.tx.g, S); { const { g, t } = CT.rti.tx; g.fillStyle = '#0B0D10'; g.fillRect(0, 0, 512, 82); for (let i = -15; i <= 15; i++) { const x = 256 + i * 15.5; L2(g, x, 40, x, i % 5 ? 52 : 62, C.w, i % 5 ? 2 : 4); if (i % 5 === 0) T2(g, String(Math.abs(i)), x, 22, 24, C.w); } PL(g, [[256 + S.rt * 15.5, 56], [244 + S.rt * 15.5, 80], [268 + S.rt * 15.5, 80]], null, 0, C.a); t.needsUpdate = true; } ['eng', 'low', 'isfd', 'rmi', 'flapG', 'brkP', 'yaw'].forEach((k) => { CT[k].tx.t.needsUpdate = true; });
      if (++st.dT2 % 5 === 0 || S.cd) { S.cd = 0; ['L', 'R'].forEach((s) => { drawCDU(CT['cdu' + s].tx.g, S, s); CT['cdu' + s].tx.t.needsUpdate = true; }); }
      labM.color.setScalar([0.55, 0.86, 1.15][S.c.panL]); labP.color.setScalar([0.5, 0.9, 1.15][S.c.pnP]); flood.intensity = [0.45, 0.8, 1.4][S.c.bgL]; afl.intensity = [0, 0.12, 0.35][S.c.afds]; pfl.intensity = [0.35, 1.1, 2][S.c.flP];
    }
    function anim(dt) {
      let mv = false; const e = 1 - Math.exp(-dt * 16), to = (o, k, v) => { const q = v - o[k]; if (Math.abs(q) > 1e-4) mv = true; o[k] += q * e; }; X.anim(S, to);
      IT.forEach((d) => { const o = CT[d.id]; if (o.kn && d.pos) to(o.kn.rotation, 'z', angOf(d, S.c[d.id]) * D2R); if (o.tg) { const n = d.pos.length; if (d.side) to(o.tg.rotation, 'y', (S.c[d.id] - 1) * 0.4); else to(o.tg.rotation, 'x', -(S.c[d.id] / (n - 1) * 2 - 1) * (d.guard ? 0.12 : 0.42)); } if (o.mv) { const p = S.press[d.id] != null && S.t - S.press[d.id] < 0.16; to(o.mv.position, 'z', (d.dz || (d.k === 'an' || d.k === 'six' ? 0.001 : 0.002)) - (p && (d.k === 'pb' || d.push || d.k === 'six') ? 0.002 : 0)); } });
      to(CT.gear.lv.position, 'y', [0.118, 0.066, 0.012][S.c.gear]); CT.gear.hit.position.y = CT.gear.lv.position.y; to(CT.dis.dis.position, 'y', -0.036 - (S.dis ? 0.008 : 0)); CT.vsW.wh.rotation.x = S.sv / 700;
      TLV.forEach((q, i) => to(q.g.rotation, 'x', (22 - S.th[i] * 58) * D2R)); [1, 2].forEach((i) => to(CT['rv' + i].pv.rotation, 'x', S.rvT != null && S.t - S.rvT < 0.3 ? 0.18 : 0)); to(SBL.rotation, 'x', SA[S.c.sb] * D2R); to(FLL.rotation, 'x', FA(S.fi) * D2R);
      TWH.forEach((g) => to(g.rotation, 'x', S.trim * 2.4)); TIP.forEach((g) => to(g.rotation, 'x', TA(S.trim) * D2R)); [1, 2].forEach((i) => to(CT['st' + i].obj.position, 'y', S.c['st' + i] ? -0.046 : 0.036)); to(CT.pb.pv.rotation, 'x', S.c.pb ? -0.1 : 0.75); ['1', 'A', '2'].forEach((k) => { const o = CT['fh' + k], v = S.c['fh' + k]; to(o.pv.position, 'z', v ? 0.014 : 0); to(o.pv.rotation, 'z', v === 2 ? 0.6 : 0); });
      if (S.pedT != null && S.t - S.pedT > 1.2) S.ped = 0; if (S.tilT != null && S.t - S.tilT > 1.2) S.til = 0; S.pd = S.pd || 0; to(S, 'pd', S.ped); S.tl = S.tl || 0; to(S, 'tl', S.til); ['L', 'R'].forEach((s) => CT['pedl' + s].pd.forEach((q) => { q.p.position.z = -0.78 - q.e * S.pd * 0.05; })); til.rotation.z = -S.tl * 0.9;
      yk.forEach((y) => { y.w.rotation.z = -S.yx * 0.95; y.col.rotation.x = S.yy * 0.13 + (S.o.shT > S.t ? Math.sin(S.t * 130) * 0.006 : 0); });
      return mv || S.held || Math.abs(S.yx) + Math.abs(S.yy) > 0.02;
    }
    /* sound: recorded clicks shared with the A320 deck */
    const clips = {}, FILES = { pb: ['korry-1', 'korry-2'], an: ['master-1'], six: ['master-2'], kn: ['selector-1', 'selector-2'], en: ['enc-1', 'enc-2', 'enc-3'], tg: ['toggle-on', 'toggle-off'], lever: ['gear-1'], cdu: ['key-1', 'key-2', 'key-3'], free: ['latch-1'], gauge: ['key-1'], lev: ['thrDet-1', 'thrDet-2'], slev: ['latch-1'], cell: ['key-1', 'key-2'] };
    function snd(k, vol) { if (!st.snd) return; const L = FILES[k] || (k.length > 6 ? [k] : null); if (!L) return; const f = L[(Math.random() * L.length) | 0]; try { const a = clips[f] || (clips[f] = new Audio('audio/sfx/' + f + '.wav')); a.currentTime = 0; a.volume = vol || 0.6; const p = a.play(); if (p && p.catch) p.catch(() => { /* needs a tap first */ }); } catch (e) { /* no audio */ } }

    /* ---------- card, list, selection ---------- */
    const Q = (s) => host.querySelector(s), card = { n: Q('.ck-n'), bar: Q('.ck-bar i'), t: Q('.ck-t'), d: Q('.ck-d'), en: Q('.b7-en'), ab: Q('.b7-ab'), st: Q('.ck-st') }, dn = Q('[data-g="dn"]'), upb = Q('[data-g="up"]'), LI = Q('.b7-l'), ZB = Q('.b7-z');
    const zl = (z) => IT.filter((d) => d.z === z);
    function zone(z) { st.zone = z; ZB.querySelectorAll('button').forEach((b) => { const k = b.dataset.z, l = zl(k), n = l.filter((d) => st.done.has(d.id)).length; b.classList.toggle('on', k === z); b.setAttribute('aria-pressed', k === z); b.querySelector('small').textContent = n + '/' + l.length; }); }
    function list() { Q('.b7-zn').textContent = ZONES.find((q) => q[0] === st.zone)[2]; LI.innerHTML = zl(st.zone).map((d) => '<li><button type="button" data-i="' + d.id + '" class="' + (d.id === st.sel ? 'on' : '') + (st.done.has(d.id) ? ' ok' : '') + '">' + esc(d.n) + '</button></li>').join(''); }
    const canAct = (d) => !(d.k === 'du' || d.k === 'win' || d.k === 'lamp' || d.id === 'plac' || d.id === 'isfd' || d.id === 'yaw' || d.id === 'brkP' || d.info || (d.ov && d.k === 'gauge') || d.id === 'rti' || d.id === 'prn');
    function select(id, fly, msg) { const d = BY[id]; if (!d) return; st.sel = id; st.done.add(id); const zc = d.z !== st.zone; zone(d.z); if (zc || !LI.children.length) list(); else LI.querySelectorAll('button').forEach((b) => { const on = b.dataset.i === id; b.classList.toggle('on', on); if (on) b.classList.add('ok'); });
      const l = zl(d.z); card.n.textContent = ZONES.find((q) => q[0] === d.z)[1] + ' · ' + (l.indexOf(d) + 1) + ' / ' + l.length; card.bar.style.width = (100 * st.done.size / IT.length) + '%'; card.t.textContent = d.n; card.d.textContent = d.th; card.en.textContent = d.en; card.ab.innerHTML = '<b>เทียบ Airbus A320:</b> ' + esc(d.ab); card.st.textContent = msg || '';
      const a = canAct(d), two = a && (d.pos || d.k === 'en' || d.step || d.k === 'cdu' || d.k === 'cell' || /^trim/.test(id)); dn.hidden = !two; upb.hidden = !a; upb.textContent = two ? (d.k === 'en' || d.id === 'vsW' ? 'หมุน +' : 'เปลี่ยนค่า +') : d.k === 'an' && !d.push ? 'ดูตอนไฟติด' : 'กด'; if (fly) focus(id); frameSel(); kick(); }
    function press(id, dir) { const d = BY[id]; let m = ''; if (d.k === 'an' && !d.push) { S.pv = id; S.pvT = S.t + 2.5; m = 'ตัวอย่างตอนไฟติด'; } else if (canAct(d)) m = act(S, id, dir); snd(d.k); st.dT = 1; S.cd = 1; if (id === 'gear') rd.shadowMap.needsUpdate = true; return m; }
    function step(n) { const l = zl(st.zone); let i = l.findIndex((d) => d.id === st.sel) + n; if (i < 0 || i >= l.length) { const zi = ZONES.findIndex((z) => z[0] === st.zone), z = ZONES[(zi + n + ZONES.length) % ZONES.length][0], L = zl(z); select((n > 0 ? L[0] : L[L.length - 1]).id, true); return; } select(l[i].id, true); }
    Q('.ck-nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.g; if (a === 'next' || a === 'prev') { step(a === 'next' ? 1 : -1); return; } if (st.sel) { card.st.textContent = press(st.sel, a === 'up' ? 1 : -1) || ''; kick(); } });
    ZB.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; zone(b.dataset.z); list(); view(ZV[b.dataset.z]); });
    LI.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) select(b.dataset.i, true); });
    selV.addEventListener('change', () => { st.free = false; view(selV.value); });
    selF.addEventListener('change', () => { if (LM.on) learn(false); clearFault(S); const f = FAULTS[+selF.value]; f[1](S); card.t.textContent = f[0]; card.n.textContent = 'จำลองเหตุ'; card.d.textContent = f[2]; card.en.textContent = card.ab.textContent = card.st.textContent = ''; dn.hidden = upb.hidden = true; st.sel = null; frameSel(); if (f[3]) view(f[3]); else if (st.v !== 'cap' && st.v !== 'fo') view('all'); st.dT = 1; kick(); });
    Q('.ck-top').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'lp') learn(!LM.on); if (a === 'yoke') { const h = st.hy || st.vhy; st.hy = !h; st.vhy = false; yokes(); } if (a === 'snd') { st.snd = !st.snd; try { localStorage.setItem(SND, st.snd ? '1' : '0'); } catch (x) { /* private */ } b.classList.toggle('on', st.snd); b.setAttribute('aria-pressed', st.snd); b.textContent = 'เสียง: ' + (st.snd ? 'เปิด' : 'ปิด'); } if (a === 'reset') { S = fresh(); hook.state = S; selF.value = '0'; st.free = false; st.done.clear(); if (LM.on) { S.cd = 1; LM.open(); } else { view('all'); select('crsL', false); list(); S.cd = 1; } } kick(); });

    /* ---------- "panel by panel" mode (js/ckpanels.js) ---------- */
    const LM = window.MSCkPanels.create({
      kind: 'b', T, stage: Q('.ck-stage'), items: IT.map((d) => { const s = d.p === 'pit' ? [0, 0] : sizeOf(d); return { id: d.id, n: d.n, th: d.th, p: d.p, z: d.z, x: d.x, y: d.k === 'lever' ? 0.06 : d.y, w: s[0], h: s[1] }; }),
      group: (k) => G[k], small: () => st.w < 560, view, kick: () => kick(),
      flyTo: (a, e, f) => { aim(a, e, fitZ(e, a, f)); st.v = ''; st.vhy = true; st.hy = false; yokes(); },
      flyItem: (id) => { focus(id); return true; }, mark: (id) => { st.sel = id; frameSel(); }, can: (id) => { const d = BY[id]; return canAct(d) || (d.k === 'an' && !d.push); }, press: (id) => press(id, 1) || ''
    });
    function learn(on) { if (on) LM.open(); else { LM.close(); view('all'); } Q('.b7-card').hidden = on; Q('.ck-ndl').hidden = on; const b = Q('[data-a="lp"]'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); tip.hidden = true; if (!on) { st.sel = null; frameSel(); } }
    /* ---------- pointer ---------- */
    const ray = new T.Raycaster(), nd = new T.Vector2(), tip = Q('.ck-tip'); let lastHit = null;
    function pick(e) { const b = cv.getBoundingClientRect(); nd.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(nd, cam); const h = ray.intersectObjects(hits, false).find((q) => !q.object.userData.off); lastHit = h || null; return h ? h.object.userData.id : null; }
    function tipAt(id, e) { const d = BY[id], b = cv.getBoundingClientRect(), z = b.width / (cv.clientWidth || b.width), x = (e.clientX - b.left) / z, y = (e.clientY - b.top) / z; tip.innerHTML = LM.on ? '<b>' + esc(LM.name(id)) + '</b><span>' + esc(LM.why(id)) + '</span>' : '<b>' + esc(d.n) + '</b>' + (d.pos ? '<span>' + esc(d.pos[S.c[id]]) + '</span>' : ''); tip.hidden = false; tip.style.left = clamp(x + 14, 4, st.w - tip.offsetWidth - 4) + 'px'; tip.style.top = clamp(y + 16, 4, st.h - tip.offsetHeight - 4) + 'px'; }
    const turnable = (d) => d && (d.k === 'en' || d.id === 'vsW' || d.k === 'yoke' || d.k === 'lever' || ((d.k === 'lev' || d.k === 'slev') && d.u)), pts = new Map(); let drag = null, pinch = null, hov = 0;
    const gap = () => { const v = [...pts.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
    cv.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } if (pts.size === 2) { drag = null; S.held = 0; pinch = { d: gap(), z: st.zoom }; return; } const id = pick(e), d = BY[id]; drag = { id, d, hit: lastHit, x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, mv: 0, t: performance.now(), acc: 0, ctl: !LM.on && turnable(d), y0: e.clientY }; if (d && !LM.on && d.k === 'yoke' && !inCmd(S)) S.held = 1; });
    cv.addEventListener('pointermove', (e) => {
      if (pts.has(e.pointerId)) { const o = pts.get(e.pointerId), dy = e.clientY - o.y; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pinch && pts.size === 2) { st.goal = null; st.free = true; st.zoom = clamp(pinch.z * gap() / (pinch.d || 1), 0.6, 9); kick(); return; }
        if (!drag) return; const dx = e.clientX - drag.x, DY = e.clientY - drag.y; drag.mv = Math.max(drag.mv, Math.abs(dx) + Math.abs(DY)); if (drag.mv <= 5) return;
        if (drag.ctl) { const id = drag.id, k = drag.d.k; if (k === 'yoke') { if (S.held) { S.yx = clamp(dx / 90, -1, 1); S.yy = clamp(DY / 90, -1, 1); } } else { drag.acc += k === 'lever' || ((k === 'lev' || k === 'slev') && !/^(tl|pb|fh)/.test(id)) ? dy : -dy; const u = k === 'lever' ? 34 : drag.d.u || 7; while (Math.abs(drag.acc) >= u) { const s = Math.sign(drag.acc); drag.acc -= s * u; let m; if (k === 'lever') { const n = clamp(S.c.gear + s, 0, 2); if (n !== S.c.gear) { m = act(S, 'gear', n > S.c.gear ? 1 : -1); snd('lever'); } } else { if (/^tl/.test(id)) drag.d.solo = e.shiftKey ? 1 : 0; const c0 = S.c[id]; if (drag.d.k === 'slev' && (c0 + s < 0 || c0 + s >= drag.d.pos.length)) continue; m = act(S, id, s); if (!/^t[lw]/.test(id)) snd(k, 0.4); CT[id].kn && (CT[id].kn.rotation.z -= s * 0.22); } if (m != null) { if (st.sel !== id) select(id, false); card.st.textContent = m; } } } if (e.pointerType === 'mouse') tipAt(id, e); st.dT = 1; kick(); return; }
        st.goal = null; st.free = true; st.yaw = clamp(drag.yaw - dx * 0.0042 / st.zoom, -3.3, 3.3); st.pitch = clamp(drag.pitch + DY * 0.0042 / st.zoom, -1.5, 1.5); tip.hidden = true; kick(); return; }
      if (e.pointerType !== 'mouse' || performance.now() - hov < 50) return; hov = performance.now(); const id = pick(e); cv.style.cursor = id ? (!LM.on && turnable(BY[id]) ? 'ns-resize' : 'pointer') : 'grab'; if (id) tipAt(id, e); else tip.hidden = true;
    });
    const up = (e) => { const tap = e.type === 'pointerup' && pts.size === 1 && drag && drag.mv <= 5 && performance.now() - drag.t < 900; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; const q = drag; if (!pts.size) { drag = null; S.held = 0; } if (tap && LM.on) { pick(e); LM.tap(q.id, ray.ray); if (q.id && LM.sel) tipAt(LM.sel, e); else tip.hidden = true; return; } if (!tap || !q.id) return;
      const d = q.d; let m; if (d.k === 'cdu') { const h = q.hit, u = h.object.worldToLocal(h.point.clone()); m = cduTap(S, q.id.slice(-1), (u.x / d.w + 0.5) * 730, (0.5 - u.y / d.h) * 1160) || 'แตะปุ่มบนแป้นเพื่อเปลี่ยนหน้าหรือพิมพ์'; S.cd = 1; st.dT = 1; snd('cdu'); } else if (d.cells) { const h = q.hit, u = h.object.worldToLocal(h.point.clone()), cl = d.cols || d.cells.length, rw = Math.ceil(d.cells.length / cl); d.cell = clamp(Math.floor((0.5 - u.y / d.h) * rw), 0, rw - 1) * cl + clamp(Math.floor((u.x / d.w + 0.5) * cl), 0, cl - 1); m = press(q.id, 1); } else if (/^(tl|tw)/.test(d.id)) m = d.id[1] === 'l' ? 'ลากขึ้นลงเพื่อเดินคันเร่ง' : 'ลากขึ้นลงเพื่อหมุนวงล้อ'; else if (d.push === 'STD') { m = pushStd(S, q.id.slice(-1)); snd('pb'); } else m = d.k === 'en' ? 'ลากขึ้นลง หรือใช้ลูกกลิ้งเพื่อหมุน' : press(q.id, 1); select(q.id, false, m); if (e.pointerType === 'mouse') tipAt(q.id, e); else tip.hidden = true; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { tip.hidden = true; });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const id = LM.on ? null : pick(e), d = BY[id], s = e.deltaY < 0 ? 1 : -1; if (d && (d.k === 'en' || d.id === 'vsW')) { const m = act(S, id, s); if (CT[id].kn) CT[id].kn.rotation.z -= s * 0.22; snd('en', 0.4); if (st.sel !== id) select(id, false); card.st.textContent = m; tipAt(id, e); st.dT = 1; kick(); return; } st.goal = null; st.free = true; st.zoom = clamp(st.zoom * (s > 0 ? 1.12 : 1 / 1.12), 0.6, 9); kick(); }, { passive: false });

    /* ---------- loop ---------- */
    function frame(dt) {
      sim(S, dt); if (anim(dt)) rd.shadowMap.needsUpdate = true; lamps(); st.dT += dt; if (st.dT > 0.1) { st.dT = 0; screens(); }
      if (st.snd && ((S.fire && !S.bell) || S.apw || S.c.ftst === 2 || S.o.horn === 1) && (st.al += dt) > 1.1) { st.al = 0; snd('master-1', 0.5); }
      world.rotation.set(-(S.pitch - 3.5) * D2R, 0, S.bank * D2R, 'ZXY'); gnd.rotation.z = -S.hdg * D2R; gnd.position.y = -S.alt * 0.3048; { const e = S.e * 1852 / LT, n = S.n * 1852 / LT; land.t.offset.set(e % 1, n % 1); }
      selM.opacity = 0.6 + 0.4 * Math.sin(S.t * 5); size(); applyCam(dt); rd.render(sc, cam);
    }
    function tick(now) { st.raf = 0; if (!host.isConnected) { dispose(); return; } const dt = Math.min(0.1, st.last ? (now - st.last) / 1000 : 1 / 60); st.last = now; st.slow = dt > 0.036 ? st.slow + dt : Math.max(0, st.slow - dt * 2); if (st.slow > 1.5 && st.q > 0.6) { st.q *= 0.8; st.slow = 0; } frame(dt); kick(); }
    function kick() { if (!st.raf && !st.dead && (st.seen || st.force) && !document.hidden) st.raf = requestAnimationFrame(tick); }
    function dispose() { st.dead = true; keep.forEach((x) => { try { x.dispose(); } catch (e) { /* gone */ } }); rd.dispose(); }
    if (window.IntersectionObserver) new IntersectionObserver((es) => { st.seen = es[es.length - 1].isIntersecting; if (!st.seen) st.last = 0; kick(); }).observe(host); else st.seen = true;
    document.addEventListener('visibilitychange', () => { st.last = 0; kick(); });
    const hook = { state: S, st, act: (id, v) => press(id, v || 1), view, select, frame: (d) => frame(d || 1 / 60), snap: () => { eye.copy(eyeG); if (st.goal) { st.yaw = st.goal.yaw; st.pitch = st.goal.pitch; st.zoom = st.goal.zoom; st.goal = null; } }, look: (a, e, f) => { size(); aim(a, e, fitZ(e, a, f)); hook.snap(); }, items: IT, lampOf: (id) => lampOf(S, id), atlas: () => ay + ah,
      ndc: (id) => { pit.updateMatrixWorld(true); const p = posOf(BY[id], new T.Vector3()).project(cam); return [p.x, p.y]; }, run: (s) => { for (let t = 0; t < s; t += 0.05) sim(S, 0.05); }, yokes: (h) => { st.hy = h; st.vhy = false; yokes(); } };
    hook.learn = LM; hook.lmNdc = (id) => hook.ndc(id); hook.learnOn = learn; host._ck7 = hook;
    load.hidden = true; size(); view('all'); hook.snap(); select('crsL', false); st.done.clear(); st.sel = null; zone('mcp'); list(); S.cd = 1; frameSel(); card.t.textContent = 'ห้องนักบิน Boeing 737-800'; card.n.textContent = 'เริ่มต้น'; card.bar.style.width = '0'; card.d.textContent = 'แตะปุ่ม ไฟ หรือจอไหนก็ได้เพื่อดูว่าคืออะไร กดได้จริงและจอจะเปลี่ยนตาม หรือกด “ถัดไป” เพื่อไล่ดูทีละชิ้น'; card.en.textContent = 'Tap any control, light or display to see what it does.'; card.ab.innerHTML = ''; dn.hidden = upb.hidden = true;
    frame(1 / 60); kick();
  }

  window.MSCockpit737 = { mount: (root) => (root || document).querySelectorAll('.nt-ck737').forEach(mount) };
})();
