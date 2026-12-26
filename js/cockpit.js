/* MORNING STAR - glass cockpit trainer (line 'cockpit: a320' in a lesson body).
   An original, simplified flight deck in the style of a single-aisle fly-by-wire airliner, built here from rounded extruded shapes and
   canvas textures (three.js 0.160 from a CDN, no add-ons): clickable overhead / pedestal / FCU controls, six live
   display units, a step-by-step flow from cold & dark to take-off and a numbered "read the ND" explainer.
   Teaching model only: times are shortened (IR align, APU, engine start, take-off roll) and every number is rounded.
   Waypoint names and frequencies are made up.
   SOUNDS: control sounds are single takes cut from Freesound CC0 1.0 recordings (ids 879759, 700985, 637863, 512502,
   877301, 643563, 788043, 188194, 815493, 556633, 818295, 588466, 609534, 378085) in audio/sfx; engine audio: Freesound 322178
   by ikbenraar, CC0 1.0 (audio/engine-start-idle.mp3); toggle: Pixabay Content License (milanwulf 166329/166328), trimmed and normalized into audio/sfx/toggle-on.wav and toggle-off.wav. Alerts and a few small events are synthesized here. */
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

  /* ---------- overhead (1.6 × 0.95 m, local y = aft; the smaller aft panel is OVH2): one row per control, built from a table.
     o(kind, id, x, y, name, extra): pb = push button (lg = [upper, lower] legends: [text, colour, lit when value is … / 'av' / null never];
     default legends FAULT / OFF), tg = toggle, kn = rotary; mom = springs back after a push ---------- */
  const OFFL = [['FAULT', 'a', null], ['OFF', 'w', 0]], ONL = [['FAULT', 'a', null], ['ON', 'b', 1]], MOM = ['–', 'PUSH'];
  const ov = (k, id, x, y, n, e) => Object.assign({ id, p: 'ovh', k, x, y, n, pos: k === 'kn' ? ['OFF', 'ON'] : ['OFF', 'ON'] }, k === 'pb' && !(e && (e.leg || e.lg)) ? { lg: OFFL, v: 1 } : {}, e || {});
  const OVH = [
    /* left column: ADIRS · FLT CTL · EVAC · EMER ELEC · GPWS · RCDR · OXYGEN · CALLS · WIPER */
    ov('pb', 'irp1', -0.72, 0.408, 'IR 1', { th: 'ปุ่ม IR 1: ปกติไม่มีไฟ · OFF = ตัด IR ออกจากระบบ (ปุ่มหมุนด้านล่างยังเป็นตัวเปิดหลัก)' }),
    ov('pb', 'irp2', -0.61, 0.408, 'IR 2', { th: 'ปุ่ม IR 2 (ดูปุ่ม IR 1)' }),
    ov('pb', 'irp3', -0.5, 0.408, 'IR 3', { th: 'ปุ่ม IR 3 (สำรอง)' }),
    ov('pb', 'adr1', -0.72, 0.336, 'ADR 1', { th: 'ปุ่ม ADR 1: ข้อมูลอากาศ (ความเร็ว ความสูง) ชุดที่ 1 · OFF = ตัดออกจากระบบ แถบความเร็วและความสูงฝั่งนั้นหาย' }),
    ov('pb', 'adr2', -0.61, 0.336, 'ADR 2', { th: 'ปุ่ม ADR 2: ข้อมูลอากาศ (ความเร็ว ความสูง) ชุดที่ 2 · OFF = ตัดออกจากระบบ แถบความเร็วและความสูงฝั่งนั้นหาย' }),
    ov('pb', 'adr3', -0.5, 0.336, 'ADR 3', { th: 'ปุ่ม ADR 3: ข้อมูลอากาศ (ความเร็ว ความสูง) ชุดที่ 3 · OFF = ตัดออกจากระบบ (ชุดสำรอง)' }),
    { id: 'ir1', p: 'ovh', k: 'kn', x: -0.72, y: 0.258, n: 'ADIRS IR 1', lab: 'IR 1', ly: -0.034, pos: ['OFF', 'NAV', 'ATT'], ang: [0.8, 0, -0.8], th: 'ปุ่มหมุน IR 1: NAV = เปิดระบบนำร่องเฉื่อย ต้อง align นิ่ง ๆ ก่อนใช้ · ATT = โหมดสำรอง เหลือแค่ท่าทางและทิศ ใช้เมื่อโหมด NAV เสีย' },
    { id: 'ir2', p: 'ovh', k: 'kn', x: -0.61, y: 0.258, n: 'ADIRS IR 2', lab: 'IR 2', ly: -0.034, pos: ['OFF', 'NAV', 'ATT'], ang: [0.8, 0, -0.8], th: 'ปุ่มหมุน IR 2' },
    { id: 'ir3', p: 'ovh', k: 'kn', x: -0.5, y: 0.258, n: 'ADIRS IR 3', lab: 'IR 3', ly: -0.034, pos: ['OFF', 'NAV', 'ATT'], ang: [0.8, 0, -0.8], th: 'ปุ่มหมุน IR 3 (สำรอง)' },
    ov('pb', 'elac1', -0.72, 0.138, 'ELAC 1', { th: 'คอมพิวเตอร์คุมแพนหางระดับและปีกเอียง (elevator/aileron) ตัวที่ 1 · ปกติไม่มีไฟ' }),
    ov('pb', 'sec1', -0.61, 0.138, 'SEC 1', { th: 'คอมพิวเตอร์คุมสปอยเลอร์และแพนหางระดับ (spoiler/elevator) ตัวที่ 1' }),
    ov('pb', 'fac1', -0.5, 0.138, 'FAC 1', { th: 'คอมพิวเตอร์ช่วยบิน (flight augmentation) ตัวที่ 1: yaw damper · rudder trim · ขีดจำกัดความเร็ว' }),
    ov('pb', 'evac', -0.755, 0.024, 'EVAC COMMAND', { lab: 'CMD', lg: [['EVAC', 'r', 1], ['ON', 'w', 1]], v: 0, th: 'สั่งอพยพผู้โดยสาร: เสียงเตือนและไฟ EVAC ในห้องโดยสาร ใช้เมื่อฉุกเฉินเท่านั้น' }),
    ov('pb', 'evHorn', -0.69, 0.024, 'EVAC HORN SHUT OFF', { lab: 'HORN OFF', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ปิดเสียงเตือนอพยพในห้องนักบิน (ในห้องโดยสารยังดังอยู่)' }),
    { id: 'evSel', p: 'ovh', k: 'tg', x: -0.624, y: 0.017, n: 'EVAC CAPT / CAPT & PURS', lab: 'CMD BY', pos: ['CAPT', 'C & P'], v: 1, th: 'ใครสั่งอพยพได้: CAPT = กัปตันเท่านั้น · CAPT & PURS = กัปตันและหัวหน้าลูกเรือ' },
    ov('pb', 'gen1L', -0.505, 0.024, 'GEN 1 LINE', { th: 'GEN 1 LINE: ใช้ตอนมีควัน ตัดไฟ GEN 1 ออกจากบัส ปกติไม่มีไฟ' }),
    ov('pb', 'ratMan', -0.42, 0.024, 'RAT & EMER GEN MAN ON', { lab: 'RAT MAN', lg: [['FAULT', 'a', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'กางกังหันลมฉุกเฉิน (RAT) ด้วยมือ ให้ไฟและไฮดรอลิกสำรองเมื่อไฟหลักดับหมด' }),
    ov('pb', 'gSys', -0.66, -0.09, 'GPWS SYS', { lab: 'SYS', th: 'ระบบเตือนใกล้พื้น (GPWS) ปกติเปิด · OFF = ปิดเสียงเตือนทั้งหมด' }),
    ov('pb', 'gGs', -0.58, -0.09, 'GPWS G/S MODE', { lab: 'G/S', th: 'เตือนต่ำกว่าแนวร่อน ILS (glide slope)' }),
    ov('pb', 'gFlap', -0.5, -0.09, 'GPWS FLAP MODE', { lab: 'FLAP', th: 'เตือนเมื่อจะลงจอดโดยแฟลปยังไม่พร้อม' }),
    ov('pb', 'gLdg3', -0.42, -0.09, 'GPWS LDG FLAP 3', { lab: 'LDG FLAP 3', lg: [['', 'w', null], ['ON', 'b', 1]], v: 0, th: 'กดเมื่อตั้งใจลงจอดด้วยแฟลป 3 เพื่อไม่ให้ GPWS เตือนว่าแฟลปไม่สุด' }),
    ov('pb', 'gTerr', -0.74, -0.09, 'GPWS TERR', { lab: 'TERR', th: 'เตือนภูเขาข้างหน้าจากฐานข้อมูลภูมิประเทศ (terrain)' }),
    ov('pb', 'rcdr', -0.75, -0.204, 'RCDR GND CTL', { lab: 'GND CTL', lg: ONL, v: 0, th: 'เปิดเครื่องบันทึกเสียงและข้อมูลการบินบนพื้น (ปกติเปิดเองเมื่อเครื่องยนต์ทำงาน)' }),
    ov('pb', 'cvrE', -0.677, -0.204, 'CVR ERASE', { lab: 'ERASE', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ลบเสียงที่บันทึกใน CVR ทำได้เฉพาะบนพื้นและตั้งเบรกจอด' }),
    ov('pb', 'cvrT', -0.604, -0.204, 'CVR TEST', { lab: 'TEST', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ทดสอบเครื่องบันทึกเสียงในห้องนักบิน (CVR)' }),
    ov('pb', 'crewOx', -0.505, -0.204, 'CREW SUPPLY', { lab: 'CREW SPLY', th: 'เปิดออกซิเจนให้หน้ากากนักบิน ปกติเปิดไว้ตลอด' }),
    ov('pb', 'maskMan', -0.42, -0.204, 'MASK MAN ON', { lab: 'MASK MAN', lg: [['SYS ON', 'w', 1], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ปล่อยหน้ากากออกซิเจนผู้โดยสารด้วยมือ (มีฝาครอบกันกดพลาด)' }),
    ov('pb', 'callMech', -0.74, -0.318, 'CALL MECH', { lab: 'MECH', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'เรียกช่างที่อยู่ใต้ท้องเครื่อง (เสียงแตรที่ล้อหน้า)' }),
    ov('pb', 'callFwd', -0.66, -0.318, 'CALL FWD', { lab: 'FWD', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'เรียกลูกเรือจุดหน้า' }),
    ov('pb', 'callAft', -0.58, -0.318, 'CALL AFT', { lab: 'AFT', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'เรียกลูกเรือจุดท้าย' }),
    ov('pb', 'callAll', -0.5, -0.318, 'CALL ALL', { lab: 'ALL', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'เรียกลูกเรือห้องโดยสารทุกจุด' }),
    ov('pb', 'callEmer', -0.42, -0.318, 'CALL EMER', { lab: 'EMER', lg: [['ON', 'a', 1], ['CALL', 'w', 1]], mom: 1, pos: MOM, v: 0, th: 'เรียกลูกเรือแบบฉุกเฉิน (มีฝาครอบ) เสียงดัง 3 ครั้งในห้องโดยสาร' }),
    { id: 'wipL', p: 'ovh', k: 'kn', x: -0.735, y: -0.425, n: 'WIPER (CAPT)', lab: 'CAPT', pos: ['OFF', 'SLOW', 'FAST'], ang: [0.75, 0, -0.75], th: 'ที่ปัดน้ำฝนกระจกหน้าฝั่งกัปตัน: OFF · SLOW · FAST' },
    ov('pb', 'rainL', -0.64, -0.425, 'RAIN RPLNT (CAPT)', { lab: 'RAIN RPLNT', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ฉีดน้ำยาไล่น้ำฝนบนกระจกฝั่งกัปตัน ใช้เมื่อฝนหนักเท่านั้น' }),
    { id: 'wipR', p: 'ovh', k: 'kn', x: 0.735, y: -0.425, n: 'WIPER (F/O)', lab: 'F/O', pos: ['OFF', 'SLOW', 'FAST'], ang: [0.75, 0, -0.75], th: 'ที่ปัดน้ำฝนกระจกหน้าฝั่งนักบินผู้ช่วย: OFF · SLOW · FAST' },
    ov('pb', 'rainR', 0.64, -0.425, 'RAIN RPLNT (F/O)', { lab: 'RAIN RPLNT', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ฉีดน้ำยาไล่น้ำฝนบนกระจกฝั่งนักบินผู้ช่วย' }),
    /* centre column: FIRE · HYD · FUEL · ELEC · AIR COND */
    ov('pb', 'fire1', -0.305, 0.37, 'ENG 1 FIRE', { lab: 'FIRE', lg: [['FIRE', 'r', 'test1'], ['PUSHED', 'a', 1]], v: 0, th: 'ปุ่มดับเพลิงเครื่องยนต์ 1: ไฟแดงเมื่อไฟไหม้ กดแล้วตัดน้ำมัน ไฟฟ้า ลม และเตรียมถังดับเพลิง' }),
    ov('pb', 'ag11', -0.24, 0.37, 'ENG 1 AGENT 1', { lab: 'AGENT 1', lg: [['SQUIB', 'w', 'sq1'], ['DISCH', 'a', 1]], v: 0, th: 'ฉีดสารดับเพลิงถัง 1 เข้าเครื่องยนต์ 1 (หลังกดปุ่ม FIRE)' }),
    ov('pb', 'ag12', -0.175, 0.37, 'ENG 1 AGENT 2', { lab: 'AGENT 2', lg: [['SQUIB', 'w', 'sq1'], ['DISCH', 'a', 1]], v: 0, th: 'ฉีดสารดับเพลิงถัง 2 เข้าเครื่องยนต์ 1 ถ้าไฟยังไม่ดับ' }),
    ov('pb', 'fireA', -0.06, 0.37, 'APU FIRE', { lab: 'FIRE', lg: [['FIRE', 'r', 'testA'], ['PUSHED', 'a', 1]], v: 0, th: 'ปุ่มดับเพลิง APU' }),
    ov('pb', 'agA', 0.005, 0.37, 'APU AGENT', { lab: 'AGENT', lg: [['SQUIB', 'w', 'sqA'], ['DISCH', 'a', 1]], v: 0, th: 'ฉีดสารดับเพลิงเข้า APU (มีถังเดียว) หลังกดปุ่ม APU FIRE' }),
    ov('pb', 'fTestA', 0.058, 0.37, 'APU FIRE TEST', { lab: 'TEST', nolab: 1, sm: 0.7, lg: [['TEST', 'w', 'cap'], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ทดสอบระบบตรวจจับไฟไหม้ APU: ไฟ FIRE และ SQUIB ติดขณะกด' }),
    ov('pb', 'ag21', 0.17, 0.37, 'ENG 2 AGENT 1', { lab: 'AGENT 1', lg: [['SQUIB', 'w', 'sq2'], ['DISCH', 'a', 1]], v: 0, th: 'ฉีดสารดับเพลิงถัง 1 เข้าเครื่องยนต์ 2' }),
    ov('pb', 'ag22', 0.235, 0.37, 'ENG 2 AGENT 2', { lab: 'AGENT 2', lg: [['SQUIB', 'w', 'sq2'], ['DISCH', 'a', 1]], v: 0, th: 'ฉีดสารดับเพลิงถัง 2 เข้าเครื่องยนต์ 2' }),
    ov('pb', 'fire2', 0.3, 0.37, 'ENG 2 FIRE', { lab: 'FIRE', lg: [['FIRE', 'r', 'test2'], ['PUSHED', 'a', 1]], v: 0, th: 'ปุ่มดับเพลิงเครื่องยนต์ 2' }),
    ov('pb', 'fTest2', 0.117, 0.37, 'ENG 2 FIRE TEST', { lab: 'TEST', nolab: 1, sm: 0.7, lg: [['TEST', 'w', 'cap'], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ทดสอบระบบตรวจจับไฟไหม้เครื่องยนต์ 2: ไฟ FIRE และ SQUIB ติดขณะกด' }),
    ov('pb', 'fTest1', -0.122, 0.37, 'ENG 1 FIRE TEST', { lab: 'TEST', nolab: 1, sm: 0.7, lg: [['TEST', 'w', 'cap'], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ทดสอบระบบตรวจจับไฟไหม้เครื่องยนต์ 1: ไฟ FIRE และ SQUIB ติดขณะกด' }),
    ov('pb', 'hG', -0.28, 0.22, 'ENG 1 PUMP (GREEN)', { lab: 'ENG 1 PUMP', th: 'ปั๊มไฮดรอลิกระบบเขียวที่ติดกับเครื่องยนต์ 1' }),
    ov('pb', 'hRat', -0.17, 0.22, 'RAT MAN ON', { lab: 'RAT MAN', lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'กาง RAT ให้ไฮดรอลิกระบบน้ำเงินเมื่อไม่มีไฟ' }),
    ov('pb', 'hB', -0.06, 0.22, 'BLUE ELEC PUMP', { lab: 'BLUE PUMP', th: 'ปั๊มไฟฟ้าไฮดรอลิกระบบน้ำเงิน ทำงานเองเมื่อมีเครื่องยนต์ติด' }),
    ov('pb', 'hPtu', 0.06, 0.22, 'PTU', { th: 'PTU: ส่งแรงดันระหว่างระบบเขียวกับเหลืองโดยไม่ผสมน้ำมัน (ได้ยินเสียงเห่าตอนแท็กซี่)' }),
    ov('pb', 'hY', 0.17, 0.22, 'YELLOW ELEC PUMP', { lab: 'Y ELEC PUMP', lg: ONL, v: 0, th: 'ปั๊มไฟฟ้าระบบเหลือง เปิดบนพื้นเพื่อใช้เบรกจอด/ประตูสินค้า' }),
    ov('pb', 'hY2', 0.28, 0.22, 'ENG 2 PUMP (YELLOW)', { lab: 'ENG 2 PUMP', th: 'ปั๊มไฮดรอลิกระบบเหลืองที่ติดกับเครื่องยนต์ 2' }),
    ov('pb', 'pL1', -0.31, 0.065, 'L TK PUMP 1', { lab: '1', v: 0, th: 'ปั๊มน้ำมันถังปีกซ้าย 1' }),
    ov('pb', 'pL2', -0.25, 0.065, 'L TK PUMP 2', { lab: '2', v: 0, th: 'ปั๊มน้ำมันถังปีกซ้าย 2' }),
    ov('pb', 'pC1', -0.15, 0.065, 'CTR TK PUMP 1', { lab: '1', th: 'ปั๊มถังกลาง 1 ใช้น้ำมันถังกลางก่อนถังปีก' }),
    ov('pb', 'pC2', -0.09, 0.065, 'CTR TK PUMP 2', { lab: '2', th: 'ปั๊มถังกลาง 2' }),
    ov('pb', 'xfeed', 0, 0.065, 'X FEED', { lg: [['OPEN', 'g', 1], ['ON', 'b', 1]], v: 0, th: 'วาล์วเชื่อมน้ำมันสองฝั่ง ใช้เมื่อน้ำมันไม่สมดุลหรือปั๊มฝั่งหนึ่งเสีย' }),
    ov('pb', 'fMode', 0.1, 0.065, 'FUEL MODE SEL', { lab: 'MODE SEL', lg: [['FAULT', 'a', null], ['MAN', 'w', 1]], v: 0, th: 'โหมดปั๊มถังกลาง: AUTO (ไม่มีไฟ) = ระบบเปิดปิดเอง · MAN = นักบินคุมเอง' }),
    ov('pb', 'pR1', 0.25, 0.065, 'R TK PUMP 1', { lab: '1', v: 0, th: 'ปั๊มน้ำมันถังปีกขวา 1' }),
    ov('pb', 'pR2', 0.31, 0.065, 'R TK PUMP 2', { lab: '2', v: 0, th: 'ปั๊มน้ำมันถังปีกขวา 2' }),
    ov('pb', 'galy', -0.28, -0.03, 'GALY & CAB', { th: 'ไฟฟ้าครัวและห้องโดยสาร ปกติเปิด (ไม่มีไฟ)' }),
    ov('pb', 'comm', -0.185, -0.03, 'COMMERCIAL', { th: 'ไฟฟ้าอุปกรณ์บริการผู้โดยสาร (ไฟห้องโดยสาร จอ น้ำ) ปกติเปิด · ปิดเพื่อลดภาระไฟ' }),
    ov('pb', 'bat1', -0.08, -0.03, 'BAT 1', { v: 0, th: 'แบตเตอรี่ 1: ปุ่มแรกของการเปิดเครื่อง ไฟ OFF ดับ = ต่อเข้าระบบ' }),
    ov('pb', 'bat2', 0.08, -0.03, 'BAT 2', { v: 0, th: 'แบตเตอรี่ 2' }),
    ov('pb', 'acEss', 0.28, -0.03, 'AC ESS FEED', { lg: [['FAULT', 'a', null], ['ALTN', 'w', 1]], v: 0, th: 'เลือกแหล่งจ่ายไฟบัส AC ESS: ปกติ (ไม่มีไฟ) หรือ ALTN' }),
    ov('pb', 'idg1', -0.3, -0.11, 'IDG 1', { lg: [['FAULT', 'a', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ปลดเฟืองขับเครื่องปั่นไฟ 1 เมื่อร้อน/รั่ว (ปลดแล้วต่อคืนบนอากาศไม่ได้)' }),
    ov('pb', 'gen1', -0.2, -0.11, 'GEN 1', { th: 'เครื่องปั่นไฟเครื่องยนต์ 1' }),
    ov('pb', 'apuG', -0.1, -0.11, 'APU GEN', { th: 'เครื่องปั่นไฟของ APU: ให้ไฟ AC เมื่อ APU AVAIL' }),
    ov('pb', 'busTie', 0, -0.11, 'BUS TIE', { th: 'เชื่อมบัสสองฝั่งให้แหล่งไฟเดียวจ่ายได้ทั้งลำ ปกติ AUTO (ไม่มีไฟ)' }),
    ov('pb', 'extPwr', 0.1, -0.11, 'EXT PWR', { lg: [['AVAIL', 'g', null], ['ON', 'b', 1]], v: 0, th: 'ไฟจากรถไฟฟ้าภาคพื้น ติด AVAIL เมื่อเสียบสาย (ในบทเรียนนี้ไม่มีรถไฟฟ้า ใช้ APU แทน)' }),
    ov('pb', 'gen2', 0.2, -0.11, 'GEN 2', { th: 'เครื่องปั่นไฟเครื่องยนต์ 2' }),
    ov('pb', 'idg2', 0.3, -0.11, 'IDG 2', { lg: [['FAULT', 'a', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ปลดเฟืองขับเครื่องปั่นไฟ 2' }),
    ov('pb', 'eb1', -0.3, -0.225, 'ENG 1 BLEED', { lab: 'ENG1 BLEED', th: 'ลมร้อนจากเครื่องยนต์ 1 ไปปรับอากาศ/กันน้ำแข็ง' }),
    ov('pb', 'pack1', -0.22, -0.225, 'PACK 1', { th: 'เครื่องปรับอากาศชุด 1 ใช้ลมจาก bleed' }),
    ov('pb', 'hotAir', -0.14, -0.225, 'HOT AIR', { th: 'ลมร้อนผสมปรับอุณหภูมิแต่ละโซน' }),
    ov('pb', 'apuB', -0.06, -0.225, 'APU BLEED', { leg: 'on', v: 0, th: 'ลมจาก APU: ใช้หมุนสตาร์ตเครื่องยนต์และปรับอากาศบนพื้น' }),
    { id: 'xbleed', p: 'ovh', k: 'kn', x: 0.03, y: -0.232, n: 'X BLEED', pos: ['SHUT', 'AUTO', 'OPEN'], v: 1, ang: [0.75, 0, -0.75], th: 'วาล์วเชื่อมท่อลมสองฝั่ง: AUTO = เปิดเองเมื่อใช้ลม APU' },
    ov('pb', 'ram', 0.12, -0.225, 'RAM AIR', { lg: [['', 'w', null], ['ON', 'b', 1]], v: 0, th: 'เปิดช่องรับลมภายนอกเมื่อ pack เสียทั้งสอง (ใช้ต่ำกว่า 10,000 ft)' }),
    ov('pb', 'pack2', 0.21, -0.225, 'PACK 2', { th: 'เครื่องปรับอากาศชุด 2' }),
    ov('pb', 'eb2', 0.3, -0.225, 'ENG 2 BLEED', { lab: 'ENG2 BLEED', th: 'ลมร้อนจากเครื่องยนต์ 2' }),
    { id: 'packF', p: 'ovh', k: 'kn', x: -0.26, y: -0.312, n: 'PACK FLOW', pos: ['LO', 'NORM', 'HI'], v: 1, ang: [0.75, 0, -0.75], th: 'ปริมาณลมจาก pack: LO ประหยัดน้ำมันเมื่อผู้โดยสารน้อย · NORM ปกติ · HI เมื่ออากาศร้อนหรือไล่ควัน' },
    { id: 'tCk', p: 'ovh', k: 'kn', x: -0.09, y: -0.312, n: 'COCKPIT TEMP', lab: 'COCKPIT', pos: ['18°', '21°', '24°', '27°', '30°'], v: 2, ang: [1.1, 0.55, 0, -0.55, -1.1], ls: 0.0082, lr: 0.034, snd: ['enc'], th: 'ตั้งอุณหภูมิห้องนักบิน 18–30 °C (กลาง = 24) ดูผลที่หน้า COND บนจอ SD' },
    { id: 'tFw', p: 'ovh', k: 'kn', x: 0.08, y: -0.312, n: 'FWD CABIN TEMP', lab: 'FWD CABIN', pos: ['18°', '21°', '24°', '27°', '30°'], v: 2, ang: [1.1, 0.55, 0, -0.55, -1.1], ls: 0.0082, lr: 0.034, snd: ['enc'], th: 'ตั้งอุณหภูมิห้องโดยสารส่วนหน้า 18–30 °C (กลาง = 24) ดูผลที่หน้า COND บนจอ SD' },
    { id: 'tAf', p: 'ovh', k: 'kn', x: 0.25, y: -0.312, n: 'AFT CABIN TEMP', lab: 'AFT CABIN', pos: ['18°', '21°', '24°', '27°', '30°'], v: 2, ang: [1.1, 0.55, 0, -0.55, -1.1], ls: 0.0082, lr: 0.034, snd: ['enc'], th: 'ตั้งอุณหภูมิห้องโดยสารส่วนท้าย 18–30 °C (กลาง = 24) ดูผลที่หน้า COND บนจอ SD' },
    /* right column: FLT CTL · APU · ANTI ICE · CABIN PRESS · SIGNS · INT LT · CARGO SMOKE · VENT · ENG MAN START */
    ov('pb', 'elac2', 0.43, 0.401, 'ELAC 2', { th: 'คอมพิวเตอร์ elevator/aileron ตัวที่ 2' }),
    ov('pb', 'sec2', 0.53, 0.401, 'SEC 2', { th: 'คอมพิวเตอร์ spoiler/elevator ตัวที่ 2' }),
    ov('pb', 'sec3', 0.63, 0.401, 'SEC 3', { th: 'คอมพิวเตอร์ spoiler ตัวที่ 3' }),
    ov('pb', 'fac2', 0.73, 0.401, 'FAC 2', { th: 'คอมพิวเตอร์ช่วยบินตัวที่ 2' }),
    ov('pb', 'apuM', 0.48, 0.2985, 'APU MASTER SW', { leg: 'on', v: 0, th: 'เปิดระบบ APU (เครื่องยนต์เล็กที่หาง) ประตูช่องลมเปิด แล้วจึงกด START' }),
    ov('pb', 'apuS', 0.66, 0.2985, 'APU START', { leg: 'start', pos: ['–', 'ON'], v: 0, th: 'สตาร์ต APU: ไฟ ON ระหว่างหมุน · AVAIL สีเขียว = พร้อมจ่ายไฟและลม' }),
    ov('pb', 'wai', 0.43, 0.196, 'WING ANTI ICE', { lab: 'WING', lg: ONL, v: 0, th: 'ไล่น้ำแข็งที่ปีกด้วยลมร้อน ใช้ในเมฆเย็นจัด' }),
    ov('pb', 'eai1', 0.53, 0.196, 'ENG 1 ANTI ICE', { lab: 'ENG 1', lg: ONL, v: 0, th: 'ไล่น้ำแข็งที่ปากทางเข้าเครื่องยนต์ 1' }),
    ov('pb', 'eai2', 0.63, 0.196, 'ENG 2 ANTI ICE', { lab: 'ENG 2', lg: ONL, v: 0, th: 'ไล่น้ำแข็งที่ปากทางเข้าเครื่องยนต์ 2' }),
    ov('pb', 'probe', 0.73, 0.196, 'PROBE / WINDOW HEAT', { lab: 'PROBE/WDW', lg: ONL, v: 0, th: 'อุ่นหัววัดความเร็วและกระจก (ปกติเปิดเองเมื่อเครื่องยนต์ติด)' }),
    ov('pb', 'cpMode', 0.43, 0.0935, 'CAB PRESS MODE SEL', { lab: 'MODE SEL', lg: [['FAULT', 'a', null], ['MAN', 'w', 1]], v: 0, th: 'ระบบปรับความดันห้องโดยสาร: AUTO (ไม่มีไฟ) หรือ MAN' }),
    { id: 'manVS', p: 'ovh', k: 'tg', x: 0.51, y: 0.0905, n: 'MAN V/S CTL', lab: 'MAN V/S', pos: ['DN', '·', 'UP'], v: 1, th: 'คุมความดันห้องโดยสารด้วยมือเมื่อ MODE SEL = MAN: UP = ความสูงห้องโดยสารเพิ่ม · DN = ลด · ปล่อยไว้กลาง' },
    ov('pb', 'ditch', 0.62, 0.0935, 'DITCHING', { lg: ONL, v: 0, th: 'ปิดช่องลมใต้ท้องทั้งหมด ใช้เมื่อต้องลงน้ำ' }),
    { id: 'ldgElev', p: 'ovh', k: 'kn', x: 0.725, y: 0.0905, n: 'LDG ELEV', pos: ['AUTO', 'MAN'], ang: [0.6, -0.6], th: 'ความสูงสนามปลายทาง: AUTO = ใช้ค่าจาก FMS' },
    { id: 'seat', p: 'ovh', k: 'tg', x: 0.445, y: -0.012, n: 'SEAT BELTS', pos: ['OFF', 'ON'], th: 'ป้ายรัดเข็มขัดในห้องโดยสาร' },
    { id: 'nosm', p: 'ovh', k: 'tg', x: 0.58, y: -0.012, n: 'NO SMOKING', pos: ['OFF', 'ON'], th: 'ป้ายห้ามสูบบุหรี่ / ห้ามใช้อุปกรณ์' },
    { id: 'emerExit', p: 'ovh', k: 'tg', x: 0.715, y: -0.012, n: 'EMER EXIT LT', pos: ['OFF', 'ARM', 'ON'], v: 1, th: 'ไฟทางออกฉุกเฉิน: ARM = ติดเองเมื่อไฟดับ' },
    { id: 'ovInt', p: 'ovh', k: 'kn', x: 0.432, y: -0.1145, n: 'OVHD INTEG LT', lab: 'OVHD INTEG', pos: ['OFF', 'DIM', 'BRT'], v: 2, ang: [0.75, 0, -0.75], th: 'ความสว่างตัวหนังสือบนแผงเพดาน' },
    { id: 'readLt', p: 'ovh', k: 'kn', x: 0.512, y: -0.1145, n: 'READING LT', lab: 'READING', pos: ['OFF', 'DIM', 'BRT'], ang: [0.75, 0, -0.75], th: 'ไฟอ่านเอกสารเหนือที่นั่งนักบิน' },
    { id: 'cmpLt', p: 'ovh', k: 'tg', x: 0.59, y: -0.1145, n: 'STBY COMPASS LT', lab: 'STBY COMP', pos: ['OFF', 'ON'], th: 'ไฟเข็มทิศสำรองกลางกระจกหน้า' },
    { id: 'dome', p: 'ovh', k: 'tg', x: 0.668, y: -0.1145, n: 'DOME', pos: ['OFF', 'DIM', 'BRT'], th: 'ไฟเพดานห้องนักบิน' },
    { id: 'annLt', p: 'ovh', k: 'tg', x: 0.738, y: -0.1145, n: 'ANN LT', pos: ['TEST', 'BRT', 'DIM'], v: 1, th: 'ความสว่างไฟปุ่ม · TEST = ทดสอบให้ไฟทุกดวงติด (ดูว่าหลอดขาดไหม)' },
    ov('pb', 'cargoD', 0.425, -0.214, 'CARGO SMOKE FWD DISCH', { lab: 'FWD', lg: [['SMOKE', 'r', 'testC'], ['DISCH', 'a', 1]], mom: 1, pos: MOM, v: 0, th: 'ฉีดสารดับเพลิงห้องสินค้าหน้าเมื่อมีควัน' }),
    ov('pb', 'cargoA', 0.483, -0.214, 'CARGO SMOKE AFT DISCH', { lab: 'AFT', lg: [['SMOKE', 'r', 'testC'], ['DISCH', 'a', 1]], mom: 1, pos: MOM, v: 0, th: 'ฉีดสารดับเพลิงห้องสินค้าหลังเมื่อมีควัน' }),
    ov('pb', 'fTestC', 0.536, -0.214, 'CARGO SMOKE TEST', { lab: 'TEST', nolab: 1, sm: 0.7, lg: [['TEST', 'w', 'cap'], ['', 'w', null]], mom: 1, pos: MOM, v: 0, th: 'ทดสอบระบบตรวจจับควันห้องสินค้า: ไฟ SMOKE ติดขณะกด' }),
    ov('pb', 'blower', 0.608, -0.214, 'VENT BLOWER', { lab: 'BLOWER', lg: [['FAULT', 'a', null], ['OVRD', 'w', 1]], v: 0, th: 'พัดลมระบายความร้อนอุปกรณ์อิเล็กทรอนิกส์' }),
    ov('pb', 'extract', 0.68, -0.214, 'VENT EXTRACT', { lab: 'EXTRACT', lg: [['FAULT', 'a', null], ['OVRD', 'w', 1]], v: 0, th: 'พัดลมดูดอากาศร้อนออกจากช่องอุปกรณ์' }),
    ov('pb', 'cabFan', 0.752, -0.214, 'CAB FANS', { th: 'พัดลมหมุนเวียนอากาศในห้องโดยสาร ปกติเปิด (ไม่มีไฟ)' }),
    ov('pb', 'man1', 0.445, -0.3165, 'ENG 1 MAN START', { lab: '1', lg: ONL, v: 0, th: 'เปิดวาล์วสตาร์ตเครื่องยนต์ 1 ด้วยมือ (สตาร์ตแบบ manual)' }),
    ov('pb', 'man2', 0.52, -0.3165, 'ENG 2 MAN START', { lab: '2', lg: ONL, v: 0, th: 'เปิดวาล์วสตาร์ตเครื่องยนต์ 2 ด้วยมือ' }),
    ov('pb', 'cgIsol', 0.645, -0.3165, 'CARGO HEAT AFT ISOL VALVE', { lab: 'AFT ISOL', th: 'วาล์วกั้นลมระบายห้องสินค้าหลัง ปิดเองเมื่อพบควัน' }),
    ov('pb', 'cgHot', 0.735, -0.3165, 'CARGO HEAT HOT AIR', { lab: 'HOT AIR', th: 'ลมร้อนอุ่นห้องสินค้าหลัง (ใช้เมื่อมีสัตว์มีชีวิต)' }),
    /* EXT LT across the forward edge */
    { id: 'strobe', p: 'ovh', k: 'tg', x: -0.5, y: -0.425, n: 'STROBE', pos: ['OFF', 'AUTO', 'ON'], th: 'ไฟกะพริบขาวปลายปีก เปิดเมื่อเข้ารันเวย์' },
    { id: 'beacon', p: 'ovh', k: 'tg', x: -0.365, y: -0.425, n: 'BEACON', pos: ['OFF', 'ON'], th: 'ไฟกะพริบแดงบน/ล่างลำตัว เปิดก่อนสตาร์ตเครื่องยนต์ = เตือนคนภาคพื้น' },
    { id: 'wing', p: 'ovh', k: 'tg', x: -0.235, y: -0.425, n: 'WING', pos: ['OFF', 'ON'], th: 'ไฟส่องปีกดูน้ำแข็ง' },
    { id: 'nav', p: 'ovh', k: 'tg', x: -0.1, y: -0.425, n: 'NAV & LOGO', pos: ['OFF', '1', '2'], th: 'ไฟนำร่องแดง/เขียว/ขาว และไฟส่องโลโก้ที่หาง · 1 และ 2 = หลอดชุดที่ 1 / 2 (สำรองกัน)' },
    { id: 'rwy', p: 'ovh', k: 'tg', x: 0.035, y: -0.425, n: 'RWY TURN OFF', pos: ['OFF', 'ON'], th: 'ไฟส่องทางเลี้ยวออกจากรันเวย์' },
    { id: 'land', p: 'ovh', k: 'tg', x: 0.17, y: -0.425, n: 'LAND L', pos: ['RETR', 'OFF', 'ON'], v: 1, th: 'ไฟลงจอดข้างซ้าย: RETRACT = พับเก็บ · ON = กางและติด เปิดตอนวิ่งขึ้นและลงจอด' },
    { id: 'landR', p: 'ovh', k: 'tg', x: 0.305, y: -0.425, n: 'LAND R', pos: ['RETR', 'OFF', 'ON'], v: 1, th: 'ไฟลงจอดข้างขวา: RETRACT = พับเก็บ · ON = กางและติด เปิดตอนวิ่งขึ้นและลงจอด' },
    { id: 'nose', p: 'ovh', k: 'tg', x: 0.44, y: -0.425, n: 'NOSE', pos: ['OFF', 'TAXI', 'T.O'], th: 'ไฟล้อหน้า: TAXI ตอนแท็กซี่ · T.O ตอนวิ่งขึ้น' }
  ];
  const OVH_SECT = [
    ['ovh', -0.79, 0.212, -0.37, 0.461, 'ADIRS'],
    ['ovh', -0.79, 0.096, -0.37, 0.2, 'FLT CTL'],
    ['ovh', -0.79, -0.018, -0.562, 0.086, 'EVAC', 0.012],
    ['ovh', -0.552, -0.018, -0.37, 0.086, 'EMER ELEC', 0.013],
    ['ovh', -0.79, -0.132, -0.37, -0.028, 'GPWS'],
    ['ovh', -0.79, -0.246, -0.562, -0.142, 'RCDR', 0.012],
    ['ovh', -0.552, -0.246, -0.37, -0.142, 'OXYGEN', 0.013],
    ['ovh', -0.79, -0.353, -0.37, -0.256, 'CALLS', 0.013],
    ['ovh', -0.35, 0.295, 0.35, 0.461, 'FIRE'],
    ['ovh', -0.35, 0.18, 0.35, 0.285, 'HYD'],
    ['ovh', -0.35, 0.025, 0.35, 0.17, 'FUEL'],
    ['ovh', -0.35, -0.15, 0.35, 0.015, 'ELEC'],
    ['ovh', -0.35, -0.353, 0.35, -0.16, 'AIR COND'],
    ['ovh', 0.39, 0.3685, 0.79, 0.461, 'FLT CTL'],
    ['ovh', 0.39, 0.266, 0.79, 0.3585, 'APU'],
    ['ovh', 0.39, 0.1635, 0.79, 0.256, 'ANTI ICE'],
    ['ovh', 0.39, 0.061, 0.79, 0.1535, 'CABIN PRESS'],
    ['ovh', 0.39, -0.0415, 0.79, 0.051, 'SIGNS'],
    ['ovh', 0.39, -0.144, 0.79, -0.0515, 'INT LT'],
    ['ovh', 0.39, -0.2465, 0.562, -0.154, 'CARGO SMOKE', 0.012],
    ['ovh', 0.572, -0.2465, 0.79, -0.154, 'VENT', 0.012],
    ['ovh', 0.39, -0.349, 0.575, -0.2565, 'ENG MAN START', 0.012],
    ['ovh', 0.585, -0.349, 0.79, -0.2565, 'CARGO HEAT', 0.012],
    ['ovh', -0.79, -0.47, -0.585, -0.363, 'WIPER', 0.013],
    ['ovh', -0.575, -0.47, 0.575, -0.363, 'EXT LT'],
    ['ovh', 0.585, -0.47, 0.79, -0.363, 'WIPER', 0.013],
    ['ovh2', -0.63, -0.115, -0.37, 0.115, 'RMP 3 · ACP 3', 0.013],
    ['ovh2', -0.355, 0.005, -0.125, 0.115, 'HYD LEAK MEAS VALVES', 0.012],
    ['ovh2', -0.355, -0.115, -0.245, -0.005, 'BLUE PUMP', 0.012],
    ['ovh2', -0.235, -0.115, -0.125, -0.005, 'OXYGEN', 0.012],
    ['ovh2', -0.11, 0.005, 0.09, 0.115, 'FADEC GND PWR', 0.012],
    ['ovh2', -0.11, -0.115, 0.09, -0.005, 'APU AUTO EXTING', 0.012],
    ['ovh2', 0.105, -0.115, 0.3, 0.115, 'SVCE', 0.012],
    ['ovh2', 0.315, -0.115, 0.63, 0.115, 'LIGHT · AUDIO', 0.012]
  ];
  /* extra lettering on the overhead: text, x, y, size */
  const OVH_TXT = [['L TK', -0.28, 0.139, 0.0125], ['CTR TK', -0.12, 0.139, 0.0125], ['R TK', 0.28, 0.139, 0.0125],
    ['ENG 1', -0.24, 0.436, 0.013], ['APU', -0.028, 0.436, 0.013], ['ENG 2', 0.235, 0.436, 0.013], ['BAT 1  V  BAT 2', 0, -0.008, 0.0085]];
  /* ---------- glareshield: FCU push buttons (small, labels painted with the FCU face) and the outboard
     warning panels each side: MASTER WARN / MASTER CAUT / AUTO LAND / CHRONO / SIDE STICK PRIORITY ---------- */
  const BAR = [['', 'w', null], ['━━━', 'g', 1]], FPB = ['fcuPb', 'fcuPb'], GPB = ['gsPb', 'gsPb'];
  const fpb = (id, x, n, lab, th, e) => Object.assign({ id, p: 'fcu', k: 'pb', x, y: -0.03, n, lab, sm: 0.62, nolab: 1, lg: BAR, snd: FPB, th }, e || {});
  const MC_WATCH = ['elac1', 'elac2', 'sec1', 'sec2', 'sec3', 'fac1', 'fac2', 'gSys', 'crewOx', 'hG', 'hY2', 'gen1', 'gen2', 'busTie', 'galy', 'comm', 'adr1', 'adr2', 'adr3', 'cabFan', 'eb1', 'eb2', 'irp1', 'irp2', 'irp3'];   // OFF on any of these = MASTER CAUT
  const GLARE = [
    fpb('spdMach', -0.41, 'SPD/MACH', 'SPD MACH', 'สลับหน้าต่างความเร็วระหว่างนอต (SPD) กับมัค (MACH)', { lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM }),
    fpb('hdgTrk', -0.225, 'HDG-V/S / TRK-FPA', 'HDG V/S', 'สลับการบินตามหัวเครื่อง/อัตราไต่ (HDG-V/S) กับเส้นทางพื้น/มุมไต่ (TRK-FPA)', { lg: [['', 'w', null], ['', 'w', null]] }),
    fpb('loc', -0.06, 'LOC', 'LOC', 'จับแนวกึ่งกลางรันเวย์ของ ILS (localizer) อย่างเดียว'),
    fpb('ap1', -0.015, 'AP 1', 'AP1', 'ระบบบินอัตโนมัติ 1 (autopilot)'),
    fpb('ap2', 0.03, 'AP 2', 'AP2', 'ระบบบินอัตโนมัติ 2'),
    fpb('exped', 0.17, 'EXPED', 'EXPED', 'ไต่/ร่อนให้เร็วที่สุดไปยังความสูงที่ตั้ง'),
    fpb('appr', 0.215, 'APPR', 'APPR', 'จับทั้งแนวกึ่งกลางและแนวร่อน ILS เพื่อลงจอด'),
    fpb('athr', 0.26, 'A/THR', 'A/THR', 'คันเร่งอัตโนมัติ: ระบบปรับแรงขับให้เอง (คันเร่งไม่ขยับ)'),
    fpb('metric', 0.41, 'METRIC ALT', 'METRIC', 'แสดงความสูงเป็นเมตรบน ECAM', { lg: [['', 'w', null], ['', 'w', null]] })
  ];
  ['L', 'R'].forEach((sd) => {
    const p = 'gw' + sd.toLowerCase();
    GLARE.push(
      { id: 'mw' + sd, p, k: 'pb', x: -0.045, y: 0.018, n: 'MASTER WARN', nolab: 1, sm: 0.7, lg: [['MASTER', 'r', 'mw'], ['WARN', 'r', 'mw']], mom: 1, pos: MOM, snd: GPB, th: 'ไฟเตือนแดงกะพริบเมื่อมีเหตุฉุกเฉิน กดเพื่อดับไฟและเสียง (ปัญหายังอยู่ ดูบนจอ E/WD)' },
      { id: 'mc' + sd, p, k: 'pb', x: 0.005, y: 0.018, n: 'MASTER CAUT', nolab: 1, sm: 0.7, lg: [['MASTER', 'a', 'mc'], ['CAUT', 'a', 'mc']], mom: 1, pos: MOM, snd: GPB, th: 'ไฟเตือนเหลืองเมื่อมีระบบผิดปกติ (เช่นปุ่มบนแผงเพดานถูกปิด) กดเพื่อรับทราบ' },
      { id: 'al' + sd, p, k: 'pb', x: 0.05, y: 0.018, n: 'AUTO LAND', nolab: 1, sm: 0.7, lg: [['AUTO', 'r', 'test'], ['LAND', 'r', 'test']], mom: 1, pos: MOM, snd: GPB, th: 'ไฟเตือนเมื่อการลงจอดอัตโนมัติไม่ปลอดภัยต่ำกว่า 200 ft · กดเพื่อทดสอบ' },
      { id: 'chr' + sd, p, k: 'pb', x: -0.03, y: -0.033, n: 'CHRONO', lab: 'CHRONO', sm: 0.6, lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, snd: GPB, th: 'นาฬิกาจับเวลาบนจอ ND: กดเริ่ม/หยุด/ล้าง' },
      { id: 'prio' + sd, p, k: 'pb', x: 0.035, y: -0.033, n: 'SIDE STICK PRIORITY', lab: 'PRIORITY', sm: 0.6, lg: [['', 'w', null], [sd === 'L' ? '◀' : '▶', 'r', 1]], mom: 1, pos: MOM, snd: GPB, th: 'กดค้างเพื่อให้คันบังคับฝั่งนี้มีสิทธิ์เหนืออีกฝั่ง (ปุ่มเดียวกับปุ่มบนหัวคันบังคับ)' });
  });
  /* ---------- controls: p = panel, k = kind (pb push button · tg toggle · kn rotary · lv lever · fk FCU knob),
     x, y = place on the panel (m), pos = position names, v = start value, leg = push-button legend style ---------- */
  /* ECAM control panel on the pedestal, one row between the MCDUs and the thrust quadrant: a page key lights while its page is shown */
  const ECP_KEYS = [['ENG', 'ENGINE'], ['BLEED'], ['PRESS'], ['ELEC'], ['HYD'], ['FUEL'], ['APU'], ['COND'], ['DOOR'], ['WHEEL'], ['F/CTL'], ['ALL', '*'], ['STS', 'STATUS'], ['CLR', '-'], ['RCL', '-']];
  const ECP_TH = { ENGINE: 'หน้าเครื่องยนต์ (น้ำมันหล่อลื่น แรงสั่น วาล์วสตาร์ต)', BLEED: 'หน้าระบบลม bleed: วาล์ว แรงดัน pack', PRESS: 'หน้าความดันห้องโดยสาร', ELEC: 'หน้าระบบไฟฟ้า: แบต บัส เครื่องปั่นไฟ', HYD: 'หน้าไฮดรอลิก 3 ระบบ เขียว น้ำเงิน เหลือง', FUEL: 'หน้าน้ำมัน: ปริมาณแต่ละถัง ปั๊ม X FEED', APU: 'หน้า APU: รอบ อุณหภูมิ ไฟและลม', COND: 'หน้าปรับอากาศ: อุณหภูมิแต่ละโซน', DOOR: 'หน้าประตูทุกบาน', WHEEL: 'หน้าล้อ: เบรก อุณหภูมิ ล้อลง', 'F/CTL': 'หน้าพื้นบังคับการบินและคอมพิวเตอร์ควบคุม', '*': 'ALL: กดซ้ำเพื่อเปิดทีละหน้า', STATUS: 'หน้า STATUS: ระบบที่ใช้ไม่ได้และข้อจำกัด', '-': 'CLR / RCL: ล้าง / เรียกข้อความเตือนกลับ (ในบทเรียนนี้: กลับหน้าอัตโนมัติ)' };
  const ECP = ECP_KEYS.map(([lab, pg], i) => ({ id: 'ecp' + lab.replace(/\W/g, ''), p: 'ped', k: 'pb', x: -0.2135 + i * 0.0305, y: 0.258, n: 'ECAM ' + lab, lab, sm: 0.5, sd: pg || lab, mom: 1, pos: MOM, snd: ['ecpKey', 'ecpKey'],
    nolab: 1, lg: [[lab, 'w', 'cap'], ['━━', 'w', 'sd:' + (pg || lab)]], th: 'ปุ่มเลือกหน้าจอ SD · ' + ECP_TH[pg || lab] }));
  /* EFIS control panels either side of the FCU: BARO (push STD), FD, LS, the five ND overlays, ND MODE, RANGE and the two
     ADF / VOR needle switches; everything redraws the PFD / ND on that side */
  const ND_RNG = [10, 20, 40, 80, 160, 320];
  const ND_WX = [[28, -6, 3.5], [42, 9, 5], [70, -18, 8]];   // NM ahead, NM left(-)/right, radius NM
  const EFIS = [];
  ['L', 'R'].forEach((sd) => {
    const p = sd === 'L' ? 'efl' : 'efr', ep = (id, x, y, lab, th) => ({ id: id + sd, p, k: 'pb', x, y, n: lab + (sd === 'L' ? ' (CAPT)' : ' (F/O)'), lab, sm: 0.46, lg: [['', 'w', null], ['━━', 'g', 1]], v: 0, snd: ['efisKey', 'efisKey'], th });
    EFIS.push(
      ep('fd', -0.118, 0.026, 'FD', 'เปิด/ปิด flight director: เส้นเขียวบน PFD บอกให้เงย/เอียงตาม'),
      ep('ls', -0.088, 0.026, 'LS', 'แสดงสเกลแนว ILS (localizer / glide slope) บน PFD'),
      ep('cstr', -0.038, 0.026, 'CSTR', 'แสดงข้อจำกัดความสูงของ waypoint บน ND (สีม่วง)'),
      ep('wpt', -0.008, 0.026, 'WPT', 'แสดง waypoint อื่นรอบ ๆ บน ND'),
      ep('vord', 0.022, 0.026, 'VOR.D', 'แสดงสถานี VOR / DME บน ND'),
      ep('ndb', 0.052, 0.026, 'NDB', 'แสดงสถานี NDB บน ND'),
      ep('arpt', 0.082, 0.026, 'ARPT', 'แสดงสนามบินบน ND'),
      { id: 'baro' + sd, p, k: 'kn', x: -0.103, y: -0.024, n: 'BARO', pos: ['QNH', 'STD'], ang: [0.5, -0.5], sm: 0.6, nolab: 1, th: 'ตั้งความกดอากาศอ้างอิง: QNH (ค่าสนาม) หรือ STD 1013 hPa เมื่อขึ้นเหนือระดับ transition' },
      { id: 'nav1' + sd, p, k: 'tg', x: -0.055, y: -0.026, n: 'ADF/VOR 1', pos: ['ADF', 'OFF', 'VOR'], v: 2, sm: 0.6, nolab: 1, th: 'เข็มชี้สถานีที่ 1 บน ND: ADF · OFF · VOR' },
      { id: 'ndm' + sd, p, k: 'kn', x: 0, y: -0.024, n: 'ND MODE', pos: ['ROSE LS', 'ROSE VOR', 'ROSE NAV', 'ARC', 'PLAN'], v: 3, ang: [1, 0.5, 0, -0.5, -1], sm: 0.6, nolab: 1, snd: ['selector'], th: 'รูปแบบจอ ND: ROSE (เข็มทิศเต็มวง) LS / VOR / NAV · ARC (มองไปข้างหน้า) · PLAN (เหนืออยู่บน ดูเส้นทาง)' },
      { id: 'nav2' + sd, p, k: 'tg', x: 0.05, y: -0.026, n: 'ADF/VOR 2', pos: ['ADF', 'OFF', 'VOR'], v: 0, sm: 0.6, nolab: 1, th: 'เข็มชี้สถานีที่ 2 บน ND: ADF · OFF · VOR' },
      { id: 'rng' + sd, p, k: 'kn', x: 0.1, y: -0.024, n: 'ND RANGE', pos: ND_RNG.map(String), v: 1, ang: [1, 0.6, 0.2, -0.2, -0.6, -1], sm: 0.6, nolab: 1, snd: ['enc'], th: 'ระยะของจอ ND: 10 · 20 · 40 · 80 · 160 · 320 NM' });
  });
  /* aft pedestal and the panel extras, one table: radio (RMP), transponder / TCAS, audio (ACP), weather radar, cockpit door;
     on the main panel AUTO BRK, A/SKID & N/W STRG. Frequencies and codes are teaching values. */
  const RMP_F = ['118.100', '118.700', '119.100', '121.500', '121.800', '122.800', '124.350', '126.200', '128.950'];
  const XPDR_C = ['2000', '1200', '4721', '5302', '7000'];
  const PED2 = [
    { id: 'rmpXfr', p: 'ped', k: 'pb', x: -0.12, y: -0.348, n: 'RMP TRANSFER', lab: '⇄', sm: 0.5, lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, snd: ['rmpKey', 'rmpKey'], th: 'สลับความถี่ ACTIVE (ที่ใช้อยู่) กับ STBY (ที่ตั้งเตรียมไว้)' },
    { id: 'rmpK', p: 'ped', k: 'kn', x: -0.055, y: -0.35, n: 'RMP STBY FREQ', pos: RMP_F, v: 4, ang: RMP_F.map((x, i) => 1.2 - i * 0.3), sm: 0.55, nolab: 1, snd: ['enc'], th: 'หมุนตั้งความถี่วิทยุ STBY แล้วกด ⇄ เพื่อใช้' },
    { id: 'atcMode', p: 'ped', k: 'tg', x: 0.06, y: -0.35, n: 'XPDR MODE', pos: ['STBY', 'AUTO', 'ON'], v: 0, sm: 0.55, nolab: 1, th: 'ทรานสปอนเดอร์: STBY บนพื้น · AUTO เปิดเองเมื่อลอยขึ้น · ON ส่งตลอด (เรดาร์ภาคพื้นเห็นเรา)' },
    { id: 'atcCode', p: 'ped', k: 'kn', x: 0.12, y: -0.35, n: 'XPDR CODE', pos: XPDR_C, v: 4, ang: [1, 0.5, 0, -0.5, -1], sm: 0.55, nolab: 1, snd: ['enc'], th: 'รหัส squawk 4 หลักที่ ATC ให้มา' },
    { id: 'tcas', p: 'ped', k: 'kn', x: 0.185, y: -0.35, n: 'TCAS', pos: ['STBY', 'TA', 'TA/RA'], v: 0, ang: [0.7, 0, -0.7], sm: 0.55, nolab: 1, th: 'ระบบเตือนชนกลางอากาศ: TA = เตือนอย่างเดียว · TA/RA = บอกให้ไต่/ร่อนหลบด้วย' },
    ...[['VHF1', 'VHF 1'], ['VHF2', 'VHF 2'], ['VHF3', 'VHF 3'], ['HF1', 'HF 1'], ['INT', 'INT'], ['CAB', 'CAB']].map(([lab, n], i) => ({ id: 'acp' + lab, p: 'ped', k: 'pb', x: -0.205 + i * 0.034, y: -0.408, n: 'ACP ' + n, lab, sm: 0.5, nolab: 1, v: lab === 'VHF1' ? 1 : 0, lg: [[lab, 'w', 'cap'], ['━━', 'g', 1]], snd: ['rmpKey', 'rmpKey'], th: 'แผงเสียง (ACP): เลือกช่องที่จะพูดออก (' + n + ')' })),
    { id: 'wxSys', p: 'ped', k: 'tg', x: 0.04, y: -0.405, n: 'WX SYS', pos: ['1', 'OFF', '2'], v: 1, sm: 0.55, nolab: 1, th: 'เรดาร์ตรวจอากาศ: เลือกชุด 1 หรือ 2 · OFF ปิด (ห้ามเปิดใกล้คนบนพื้น)' },
    { id: 'wxMode', p: 'ped', k: 'kn', x: 0.095, y: -0.404, n: 'WX MODE', pos: ['WX', 'WX+T', 'TURB', 'MAP'], v: 0, ang: [0.75, 0.25, -0.25, -0.75], sm: 0.55, nolab: 1, th: 'โหมดเรดาร์: WX = เมฆฝน · WX+T = รวมความปั่นป่วน · MAP = ภาพพื้นดิน' },
    { id: 'wxTilt', p: 'ped', k: 'kn', x: 0.15, y: -0.404, n: 'WX TILT', pos: ['-4°', '-2°', '0°', '+2°', '+4°'], v: 2, ang: [1, 0.5, 0, -0.5, -1], sm: 0.55, nolab: 1, snd: ['enc'], th: 'มุมก้ม/เงยของจานเรดาร์' },
    { id: 'wxGain', p: 'ped', k: 'kn', x: 0.205, y: -0.404, n: 'WX GAIN', pos: ['AUTO', 'LOW', 'HIGH'], v: 0, ang: [0.6, 0, -0.6], sm: 0.55, nolab: 1, th: 'ความไวเรดาร์ ปกติ AUTO' },
    { id: 'door', p: 'ped', k: 'tg', x: -0.185, y: -0.5, n: 'COCKPIT DOOR', pos: ['UNLOCK', 'NORM', 'LOCK'], v: 1, sm: 0.6, nolab: 1, th: 'ประตูห้องนักบิน: NORM = ล็อกปกติ · UNLOCK = เปิดให้ · LOCK = ไม่ให้เข้า' },
    ...['LO', 'MED', 'MAX'].map((s, i) => ({ id: 'ab' + s, p: 'mip', k: 'pb', x: 0.245 + i * 0.045, y: 0.113, n: 'AUTO BRK ' + s, lab: s, sm: 0.7, nolab: 1, v: 0, lg: [['DECEL', 'g', 'decel'], ['ON', 'b', 1]], th: 'เบรกอัตโนมัติ ' + s + ': LO/MED ใช้ลงจอด · MAX ใช้ตอนวิ่งขึ้น (ถ้ายกเลิกวิ่งขึ้นจะเบรกเต็มที่)' })),
    { id: 'askid', p: 'mip', k: 'tg', x: 0.4, y: 0.11, n: 'A/SKID & N/W STRG', pos: ['OFF', 'ON'], v: 1, sm: 0.7, nolab: 1, th: 'ระบบกันล้อล็อก (anti-skid) และการเลี้ยวล้อหน้า ปกติ ON' }
  ];
  /* switching panel (left of the ISIS) and the second radio set on the aft end of the pedestal (first officer's) */
  /* pilots' own strip under PFD / ND, the same on both sides (mirrored): floor light, screen brightness, PFD/ND swap, GPWS, terrain; loudspeaker outboard */
  const DIMR = ['OFF', 'DIM', 'BRT'], DA = [0.75, 0, -0.75], BLANK = [['', 'w', null], ['', 'w', null]];
  const SIDE = [];
  [['L', -1, 'กัปตัน'], ['R', 1, 'ผู้ช่วยนักบิน']].forEach(([k, sg, who]) => {
    const add = (id, kd, x, n, lab, th, e) => SIDE.push(Object.assign({ id: id + k, p: 'mip', k: kd, x: sg * x, y: -0.168, n: n + ' (' + who + ')', lab, sm: kd === 'pb' ? 0.7 : 0.62, nolab: 1, side: 1, th }, e || {}));
    add('fl', 'tg', 0.9, 'FLOOR LIGHT', 'FLOOR LT', 'ไฟส่องพื้นใต้ที่นั่งนักบิน ปรับมืดหรือสว่างได้', { pos: DIMR });
    add('brP', 'kn', 0.835, 'PFD BRIGHTNESS', 'PFD', 'ปรับความสว่างจอ PFD · หมุนไป OFF = ปิดจอ', { pos: DIMR, v: 2, ang: DA });
    add('xfr', 'pb', 0.77, 'PFD/ND XFR', 'PFD/ND XFR', 'สลับภาพ PFD กับ ND ของฝั่งนี้ ใช้เมื่อจอใดจอหนึ่งเสีย', { lg: BLANK });
    add('brN', 'kn', 0.705, 'ND BRIGHTNESS', 'ND', 'ปรับความสว่างจอ ND · หมุนไป OFF = ปิดจอ', { pos: DIMR, v: 2, ang: DA });
    add('gpws', 'pb', 0.63, 'GPWS / G/S', 'GPWS G/S', 'ไฟแดง GPWS = ใกล้พื้นอันตราย · ไฟเหลือง G/S = ต่ำกว่าแนวร่อน · กดเพื่อทดสอบไฟ', { lg: [['GPWS', 'r', 'testgp'], ['G/S', 'a', 'testgp']], mom: 1, pos: MOM });
    add('terr', 'pb', 0.55, 'TERR ON ND', 'TERR ON ND', 'แสดงภูมิประเทศรอบเครื่องบน ND (ขึ้นคำว่า TERR) · แถวสุวรรณภูมิเป็นที่ราบ จึงไม่มีสีภูเขาขึ้น', { lg: [['', 'w', null], ['ON', 'g', 1]] });
    add('lspk', 'kn', 0.992, 'LOUDSPEAKER', 'LOUD SPKR', 'ความดังลำโพงของฝั่งนี้ (ในบทฝึกนี้หมุนได้ แต่ไม่เปลี่ยนเสียงจริง)', { y: -0.045, pos: ['OFF', 'MID', 'MAX'], v: 1, ang: DA });
  });
  /* standby instrument (ISIS): six small controls on its own bezel, under the screen (z = height of the bezel face) */
  const isb = (id, x, y, n, t, th, e) => Object.assign({ id, p: 'mip', k: 'pb', x, y, z: 0.022, n: 'ISIS ' + n, sm: 0.5, nolab: 1, lg: [[t, 'w', 'cap'], null], th }, e || {});
  const ISIS_C = [
    isb('isBugs', -0.324, 0.031, 'BUGS', 'BUGS', 'แสดงหรือซ่อนขีดสีฟ้า (bug) ที่ความเร็ว V2 และความสูงที่ตั้งไว้บน FCU'),
    isb('isLs', -0.29, 0.031, 'LS', 'LS', 'แสดงหรือซ่อนสเกล ILS (localizer / glide slope) บนจอสำรอง'),
    isb('isRst', -0.256, 0.031, 'RST', 'RST', 'ตั้งท่าทางเครื่อง (attitude) ใหม่ ใช้ตอนบินตรงระดับ · จอขึ้น ATT 10 s ระหว่างรอ', { mom: 1, pos: MOM }),
    isb('isUp', -0.324, 0.004, 'BRIGHTNESS +', '+', 'เพิ่มความสว่างจอสำรอง', { mom: 1, pos: MOM }),
    isb('isDn', -0.29, 0.004, 'BRIGHTNESS −', '−', 'ลดความสว่างจอสำรอง', { mom: 1, pos: MOM }),
    { id: 'isBaro', p: 'mip', k: 'kn', x: -0.256, y: 0.0065, z: 0.022, n: 'ISIS BARO', pos: ['1008', '1010', '1013', '1016', '1018'], v: 2, ang: [1, 0.5, 0, -0.5, -1], sm: 0.5, nolab: 1, snd: ['enc'], th: 'หมุนตั้งความกดอากาศ (hPa) ของจอสำรอง · ความสูงบนจอเปลี่ยนตามราว 28 ft ต่อ 1 hPa' }
  ];
  const EXTRA = [
    ...SIDE, ...ISIS_C,
    { id: 'brkFan', p: 'mip', k: 'pb', x: 0.4, y: 0.028, n: 'BRK FAN', lab: 'BRK FAN', sm: 0.7, nolab: 1, side: 1, lg: [['HOT', 'a', null], ['ON', 'b', 1]], th: 'พัดลมเป่าเบรกให้เย็นลง · HOT = เบรกร้อนเกิน ต้องรอให้เย็นก่อนวิ่งขึ้น' },
    ...[['swAtt', 'ATT HDG', 'ทิศทางและท่าทางของเครื่อง (IRS)'], ['swAir', 'AIR DATA', 'ความเร็วและความสูง (ADR)'], ['swDmc', 'EIS DMC', 'คอมพิวเตอร์ที่สร้างภาพบนจอ (DMC)'], ['swXfr', 'ECAM/ND XFR', 'ย้ายภาพ ECAM ไปจอ ND ของฝั่งที่เลือก']]
      .map(([id, n, what], i) => ({ id, p: 'mip', k: 'kn', x: -0.392, y: 0.088 - i * 0.078, n, pos: ['CAPT', 'NORM', 'F/O'], v: 1, ang: [0.75, 0, -0.75], sm: 0.55, nolab: 1, snd: ['selector'], th: 'SWITCHING: ' + what + ' · ปกติ NORM · เมื่ออุปกรณ์ฝั่งใดเสีย หมุนให้ฝั่งนั้นใช้ชุดสำรอง (ในบทฝึกนี้หมุนได้ แต่ยังไม่มีอุปกรณ์เสียจำลอง)' })),
    { id: 'rmpXfr2', p: 'ped3', k: 'pb', x: -0.12, y: -0.004, n: 'RMP 2 TRANSFER', lab: '⇄', sm: 0.5, lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, snd: ['rmpKey', 'rmpKey'], th: 'สลับความถี่ ACTIVE กับ STBY ของวิทยุชุดที่ 2 (นักบินผู้ช่วย)' },
    { id: 'rmpK2', p: 'ped3', k: 'kn', x: -0.055, y: -0.006, n: 'RMP 2 STBY FREQ', pos: RMP_F, v: 1, ang: RMP_F.map((x, i) => 1.2 - i * 0.3), sm: 0.55, nolab: 1, snd: ['enc'], th: 'หมุนตั้งความถี่ STBY ของวิทยุชุดที่ 2' },
    ...[['VHF1', 'VHF 1'], ['VHF2', 'VHF 2'], ['VHF3', 'VHF 3'], ['HF1', 'HF 1'], ['INT', 'INT'], ['CAB', 'CAB']].map(([lab, n], i) => ({ id: 'acp2' + lab, p: 'ped3', k: 'pb', x: -0.205 + i * 0.034, y: -0.06, n: 'ACP 2 ' + n, lab, sm: 0.5, nolab: 1, v: lab === 'VHF2' ? 1 : 0, lg: [[lab.slice(0, 3), 'w', 'cap'], ['━━', 'g', 1]], snd: ['rmpKey', 'rmpKey'], th: 'แผงเสียงชุดที่ 2: เปิดฟัง ' + n + ' ทางหูฟังฝั่งนักบินผู้ช่วย' }))
  ];
  /* aft overhead (over the seats): third radio / audio set and the maintenance panel */
  const o2 = (id, x, y, n, e) => Object.assign(ov('pb', id, x, y, n, e), { p: 'ovh2' });
  const PUSH = { lg: [['', 'w', null], ['', 'w', null]], mom: 1, pos: MOM, v: 0 };
  const OVH2 = [
    { id: 'rmpXfr3', p: 'ovh2', k: 'pb', x: -0.555, y: 0.0, n: 'RMP 3 TRANSFER', lab: '⇄', sm: 0.7, nolab: 1, lg: [['⇄', 'w', 'cap'], ['', 'w', null]], mom: 1, pos: MOM, snd: ['rmpKey', 'rmpKey'], th: 'สลับความถี่ ACTIVE กับ STBY ของวิทยุชุดที่ 3 (สำรอง)' },
    { id: 'rmpK3', p: 'ovh2', k: 'kn', x: -0.44, y: 0.0, n: 'RMP 3 STBY FREQ', pos: RMP_F, v: 3, ang: RMP_F.map((x, i) => 1.2 - i * 0.3), sm: 0.8, nolab: 1, snd: ['enc'], th: 'หมุนตั้งความถี่ STBY ของวิทยุชุดที่ 3' },
    ...[['VHF1', 'VHF 1'], ['VHF2', 'VHF 2'], ['VHF3', 'VHF 3'], ['HF1', 'HF 1'], ['INT', 'INT'], ['CAB', 'CAB']].map(([lab, n], i) => ({ id: 'acp3' + lab, p: 'ovh2', k: 'pb', x: -0.6 + i * 0.04, y: -0.075, n: 'ACP 3 ' + n, lab, sm: 0.65, nolab: 1, v: lab === 'VHF3' ? 1 : 0, lg: [[lab, 'w', 'cap'], ['━━', 'g', 1]], snd: ['rmpKey', 'rmpKey'], th: 'แผงเสียงชุดที่ 3 (ผู้สังเกตการณ์): เปิดฟัง ' + n })),
    ...['G', 'B', 'Y'].map((c, i) => o2('leak' + c, -0.31 + i * 0.07, 0.055, 'LEAK MEASUREMENT ' + c, { lab: c, th: 'วาล์ววัดการรั่วของไฮดรอลิกระบบ ' + ['เขียว', 'น้ำเงิน', 'เหลือง'][i] + ' ช่างใช้บนพื้นเท่านั้น ปกติไม่มีไฟ' })),
    o2('bluOvrd', -0.3, -0.065, 'BLUE PUMP OVRD', { lab: 'OVRD', lg: [['', 'w', null], ['ON', 'w', 1]], v: 0, th: 'บังคับให้ปั๊มไฟฟ้าระบบน้ำเงินทำงานบนพื้นโดยไม่ต้องติดเครื่องยนต์' }),
    o2('oxTmr', -0.18, -0.065, 'OXYGEN TMR RESET', Object.assign({ lab: 'TMR RESET', th: 'รีเซ็ตตัวจับเวลาหลังหน้ากากออกซิเจนผู้โดยสารถูกปล่อย (งานช่าง)' }, PUSH)),
    o2('fad1', -0.055, 0.055, 'FADEC 1 GND PWR', { lab: '1', lg: ONL, v: 0, th: 'จ่ายไฟให้คอมพิวเตอร์เครื่องยนต์ 1 (FADEC) บนพื้นขณะเครื่องดับ เพื่อการซ่อมบำรุง' }),
    o2('fad2', 0.035, 0.055, 'FADEC 2 GND PWR', { lab: '2', lg: ONL, v: 0, th: 'จ่ายไฟให้คอมพิวเตอร์เครื่องยนต์ 2 (FADEC) บนพื้น' }),
    o2('apuExT', -0.055, -0.065, 'APU AUTO EXTING TEST', Object.assign({ lab: 'TEST', th: 'ทดสอบระบบดับเพลิง APU อัตโนมัติ (ทำงานเองเมื่ออยู่บนพื้น)' }, PUSH)),
    o2('apuExR', 0.035, -0.065, 'APU AUTO EXTING RESET', Object.assign({ lab: 'RESET', th: 'รีเซ็ตหลังทดสอบระบบดับเพลิง APU อัตโนมัติ' }, PUSH)),
    o2('svce', 0.2, 0.055, 'SVCE INT OVRD', { lab: 'INT OVRD', lg: [['', 'w', null], ['OVRD', 'w', 1]], v: 0, th: 'เปิดระบบพูดคุยกับช่างที่ช่องเสียบรอบตัวเครื่องแม้ล้อยังไม่กดน้ำหนัก' }),
    { id: 'avLt', p: 'ovh2', k: 'tg', x: 0.19, y: -0.068, n: 'AVIONICS COMPT LT', lab: 'AVIONICS LT', pos: ['OFF', 'AUTO', 'ON'], v: 1, th: 'ไฟในห้องอุปกรณ์อิเล็กทรอนิกส์ใต้พื้น: AUTO = ติดเมื่อเปิดประตู' },
    { id: 'spk3', p: 'ovh2', k: 'kn', x: 0.4, y: 0.045, n: 'LOUD SPEAKER', pos: ['OFF', 'MID', 'MAX'], ang: [0.75, 0, -0.75], th: 'ความดังลำโพงของที่นั่งผู้สังเกตการณ์' },
    { id: 'read3', p: 'ovh2', k: 'kn', x: 0.54, y: 0.045, n: 'OBS READING LT', pos: ['OFF', 'DIM', 'BRT'], ang: [0.75, 0, -0.75], th: 'ไฟอ่านเอกสารของที่นั่งผู้สังเกตการณ์' },
    { id: 'acp3K', p: 'ovh2', k: 'tg', x: 0.46, y: -0.068, n: 'AUDIO SWITCHING', pos: ['CAPT 3', 'NORM', 'F/O 3'], v: 1, th: 'ย้ายนักบินฝั่งที่แผงเสียงเสียมาใช้ ACP 3 · ปกติ NORM' }
  ];
  const CTL = [
    ...OVH, ...OVH2, ...GLARE, ...ECP, ...EFIS, ...PED2, ...EXTRA,
    { id: 'spd', p: 'fcu', k: 'fk', x: -0.33, y: -0.028, n: 'FCU SPD', pos: ['managed', 'selected'] },
    { id: 'hdg', p: 'fcu', k: 'fk', x: -0.12, y: -0.028, n: 'FCU HDG', pos: ['managed', 'selected'] },
    { id: 'alt', p: 'fcu', k: 'fk', x: 0.12, y: -0.028, n: 'FCU ALT', pos: ['100', '5000', '10000', '15000'] },
    { id: 'vs', p: 'fcu', k: 'fk', x: 0.32, y: -0.028, n: 'FCU V/S', pos: ['managed', 'selected'] },
    /* pedestal (local y = forward): thrust quadrant on an arc round a pivot under the panel, detent angles in degrees */
    { id: 'thr', p: 'ped', k: 'lv', x: 0, y: 0.05, n: 'THRUST LEVERS', pos: ['IDLE', 'CL', 'FLX/MCT', 'TOGA'], ang: [-24, -4, 9, 22], th: 'คันเร่ง 2 คัน ลากไปตามร่อง: IDLE · CL (ไต่) · FLX/MCT (วิ่งขึ้นแบบลดแรง) · TOGA (แรงขับสูงสุด) · ลากต่ำกว่า IDLE = ถอยแรงขับ (REV) ใช้ตอนลงจอด' },
    { id: 'rev', p: 'ped', k: 'vx', x: 0, y: 0.05, n: 'REVERSE LATCH', pos: ['STOW', 'REV'], th: 'คันยกถอยแรงขับหน้าคันเร่ง ยกได้เฉพาะคันเร่งอยู่ IDLE และอยู่บนพื้น' },
    { id: 'flap', p: 'ped', k: 'lv', x: 0.178, y: 0, n: 'FLAPS', pos: ['0', '1', '2', '3', 'FULL'], ys: [0.15, 0.1, 0.05, 0, -0.05], th: 'คันแฟลป: ต้องยกด้ามขึ้นก่อนแล้วเลื่อนเข้าช่อง 0 / 1 / 2 / 3 / FULL · วิ่งขึ้นใช้ 1+F' },
    { id: 'splr', p: 'ped', k: 'lv', x: -0.178, y: 0, n: 'SPEED BRAKE', pos: ['RET', 'ARM', '1/2', 'FULL'], ys: [0.15, 0.15, 0.075, 0], th: 'คันสปอยเลอร์: ดึงขึ้น = ARM (กางเองตอนแตะพื้นหรือยกเลิกวิ่งขึ้น) · ดึงถอยหลัง = กางสปอยเลอร์ช่วยชะลอ' },
    { id: 'ths', p: 'ped', k: 'whl', x: 0, y: 0.02, n: 'PITCH TRIM', pos: [], th: 'ล้อปรับ trim หัวเครื่อง (THS) อยู่ข้างคันเร่งทั้งสองฝั่ง หมุนขึ้นลงด้วยการลาก ตั้งค่าตามหน้า PERF ก่อนวิ่งขึ้น' },
    { id: 'm1', p: 'ped', k: 'tg', x: -0.1, y: -0.185, n: 'ENG MASTER 1', lab: '1', nopos: 1, pos: ['OFF', 'ON'], big: 1, th: 'สวิตช์เปิดเชื้อเพลิงและจุดระเบิดเครื่องยนต์ 1 ต้องดึงก้านขึ้นก่อนโยก' },
    { id: 'm2', p: 'ped', k: 'tg', x: -0.03, y: -0.185, n: 'ENG MASTER 2', lab: '2', nopos: 1, pos: ['OFF', 'ON'], big: 1, th: 'สวิตช์เปิดเชื้อเพลิงและจุดระเบิดเครื่องยนต์ 2 ต้องดึงก้านขึ้นก่อนโยก' },
    { id: 'mode', p: 'ped', k: 'kn', x: 0.11, y: -0.198, n: 'ENG MODE', pos: ['CRANK', 'NORM', 'IGN/START'], v: 1, ang: [0.75, 0, -0.75], lr: 0.042, ls: 0.0085, ly: 0.062, th: 'โหมดเครื่องยนต์: IGN/START = เตรียมสตาร์ต · NORM = บินปกติ · CRANK = หมุนเครื่องโดยไม่จุดระเบิด' },
    { id: 'rud', p: 'ped', k: 'rk', x: -0.07, y: -0.495, n: 'RUD TRIM', pos: [], th: 'ปุ่มหมุน trim หางเสือ (rudder) ซ้าย/ขวา ตัวเลขบอกองศา · ปกติวิ่งขึ้นที่ 0' },
    { id: 'park', p: 'ped', k: 'pk', x: 0.07, y: -0.495, n: 'PARKING BRAKE', pos: ['OFF', 'ON'], v: 1, th: 'เบรกจอด: ดึงขึ้นแล้วบิดตามเข็ม = ON · ต้องปลด (OFF) ก่อนวิ่งขึ้น' },
    { id: 'gear', p: 'mip', k: 'lv', x: 0.29, y: -0.1, n: 'LANDING GEAR', pos: ['DOWN', 'UP'], ys: [-0.125, -0.065], th: 'คันล้อ: ลากขึ้น = เก็บล้อ (ทำได้เมื่อลอยพ้นพื้นแล้ว) · ไฟเขียว = ล้อล็อกลง · ไฟแดง UNLK = ล้อกำลังเคลื่อน' }
  ];
  /* things you can grab that are not on a panel: the sidesticks */
  const DU_N = ['PFD 1', 'ND 1', 'E/WD (ECAM บน)', 'SD (ECAM ล่าง)', 'ND 2', 'PFD 2'];
  const PED_TH = 'กดค้างเพื่อเหยียบ: เท้าซ้าย/ขวาคุมหางเสือ (rudder) ให้หัวเครื่องหันซ้าย/ขวา (yaw) และเลี้ยวล้อหน้าบนพื้น · เหยียบปลายแป้นด้านบน = เบรกล้อข้างนั้น · สองฝั่งนักบินต่อถึงกัน';
  const BRK_TH = 'กดค้างเพื่อเบรกล้อข้างนี้ (toe brake) เบรกข้างเดียวหัวเครื่องจะหันไปข้างนั้น · ใช้ปุ่ม "เบรก" ใต้ภาพเพื่อเบรกพร้อมกันสองข้าง';
  const TIL_TH = 'พวงมาลัยเลี้ยวล้อหน้า (tiller): ลากซ้ายขวา ปล่อยแล้วคืนกลาง · เลี้ยวได้ถึง 75° ที่ความเร็วต่ำ · ต้องติดเครื่องยนต์และ N/W STRG = ON';
  const OXY_TH = 'กล่องหน้ากากออกซิเจนนักบิน: แตะเพื่อดึงหน้ากากออกมา แตะอีกครั้งเพื่อเก็บ · ใช้เมื่อความดันห้องนักบินลดหรือมีควัน';
  const TBL_TH = 'โต๊ะพับหน้านักบิน: แตะเพื่อเลื่อนออกมากางวางเอกสาร แตะอีกครั้งเพื่อเก็บ · ต้องเก็บก่อนวิ่งขึ้นและลงจอด เพื่อไม่ให้ขวางแป้นเหยียบ';
  const TIPS = { ipad: ['iPad (EFB)', 'Electronic Flight Bag: แตะเพื่อกรอก INIT + PERF ให้ครบ หรือแตะปุ่มล่างเพื่อจัดเครื่องให้พร้อมวิ่งขึ้น'], pedL: ['RUDDER PEDAL ซ้าย', PED_TH], pedR: ['RUDDER PEDAL ขวา', PED_TH], brkL: ['TOE BRAKE ซ้าย', BRK_TH], brkR: ['TOE BRAKE ขวา', BRK_TH], tillerL: ['TILLER (CAPT)', TIL_TH], tillerR: ['TILLER (F/O)', TIL_TH], oxyL: ['OXYGEN MASK (CAPT)', OXY_TH], oxyR: ['OXYGEN MASK (F/O)', OXY_TH], tblL: ['TABLE (CAPT)', TBL_TH], tblR: ['TABLE (F/O)', TBL_TH], compass: ['STANDBY COMPASS', 'เข็มทิศแม่เหล็กสำรอง ใช้เมื่อจอบอกทิศเสียทั้งหมด · ตัวเลขคือทิศของหัวเครื่อง'], du0:[DU_N[0], 'แตะเพื่อดูจอใหญ่'], du1: [DU_N[1], 'แตะเพื่อดูจอใหญ่'], du2: [DU_N[2], 'แตะเพื่อดูจอใหญ่'], du3: [DU_N[3], 'แตะเพื่อดูจอใหญ่'], du4: [DU_N[4], 'แตะเพื่อดูจอใหญ่'], du5: [DU_N[5], 'แตะเพื่อดูจอใหญ่'], stkL: ['SIDESTICK (CAPT)', 'คันบังคับข้างตัว ลากขึ้นลงซ้ายขวาเพื่อดูการทำงาน ปล่อยแล้วสปริงคืนกลาง · ตอนวิ่งขึ้นดึงกลับที่ VR เพื่อเงยหัว'], stkR: ['SIDESTICK (F/O)', 'คันบังคับข้างตัวของนักบินผู้ช่วย'] };
  const CTL_BY = {}; CTL.forEach((d) => { if (!d.pos) d.pos = ['OFF', 'ON']; CTL_BY[d.id] = d; });   // plain on / off keys need no position list of their own
  /* section boxes painted on the panels: panel, x0, y0, x1, y1, title */
  const SECT = [
    ...OVH_SECT,
    ['ped', -0.22, -0.255, 0.22, -0.115, 'ENG'], ['ped', -0.235, -0.54, 0.235, -0.27, '']
  ];

  /* ---------- the flow: need = [control, value] pairs, wait = extra condition (systems spooling) ---------- */
  const STEPS = [
    { t: 'Cold & Dark', d: 'เครื่องจอดอยู่โดยไม่มีไฟฟ้าเลย จอทุกจอดับ ห้องนักบินแบบนี้เรียกว่า cold & dark เราจะเตรียมเครื่องตามลำดับ (flow) จนถึงวิ่งขึ้น กด “ถัดไป” เพื่อเริ่ม', need: [], cam: 'room' },
    { t: 'BAT 1 + BAT 2 → ON', d: 'แผง ELEC บนเพดาน (overhead) ดูช่องโวลต์ระหว่างปุ่ม BAT ก่อน ต้องเกิน 25.5 V แล้วกดปุ่ม BAT 1 และ BAT 2 ให้ไฟ OFF ดับ แบตเตอรี่จ่ายไฟ DC ได้ แต่จะติดแค่จอ E/WD ตรงกลาง จออื่นต้องรอไฟ AC', need: [['bat1', 1], ['bat2', 1]] },
    { t: 'APU MASTER SW → START', d: 'แผง APU กด MASTER SW (ไฟ ON สีฟ้า) แล้วกด START รอรอบ APU ขึ้นถึง ~95% จนขึ้น AVAIL สีเขียว เครื่องปั่นไฟของ APU จ่ายไฟ AC จอทั้ง 6 จอจะบูต (SELF TEST)', need: [['apuM', 1], ['apuS', 1]], wait: (S) => S.apuAv, w: 'รอ APU AVAIL…' },
    { t: 'ADIRS 1 · 2 · 3 → NAV', d: 'บิดสวิตช์ IR ทั้งสามไปที่ NAV ระบบนำร่องเฉื่อยต้องอยู่นิ่งเพื่อจัดแนว (align) ของจริงใช้ราว 7–10 นาที ที่นี่ย่อเหลือ 12 วินาที ดูการนับถอยหลังบนจอ ND', need: [['ir1', 1], ['ir2', 1], ['ir3', 1]] },
    { t: 'MCDU: INIT (เที่ยวบิน)', d: 'ที่ MCDU ซ้ายบนคันเร่ง (pedestal) กด INIT เปิดหน้าข้อมูลเที่ยวบิน พิมพ์ค่าลงบรรทัดล่างสุดของจอ (scratchpad) แล้วกดปุ่มเล็กข้างจอ (LSK) ตรงช่องนั้น: FROM/TO = VTBS/VTCC (ขวา 1) · COST INDEX = 25 (ซ้าย 5) · CRZ FL = FL350 (ซ้าย 6) · ช่องกรอบสีส้มคือช่องที่ต้องกรอก พิมพ์ผิดกด CLR ลบ', need: [['@init', 1], ['@fromto', 1], ['@ci', 1], ['@crz', 1]] },
    { t: 'MCDU: INIT หน้า 2 (น้ำมัน)', d: 'กดลูกศร → ไปหน้าน้ำหนักและน้ำมัน ใส่ ZFW/ZFWCG = 62.5/27 (ขวา 1) และ BLOCK = 8.5 ตัน (ขวา 2) ระบบคิดน้ำมันเดินทาง (TRIP) น้ำมันสำรอง น้ำหนักวิ่งขึ้น (TOW) และน้ำหนักลงจอด (LW) ให้เอง', need: [['@initB', 1], ['@zfw', 1], ['@block', 1]] },
    { t: 'MCDU: PERF TAKE OFF', d: 'กด PERF ใส่ความเร็ววิ่งขึ้น V1 = 138 · VR = 142 · V2 = 146 (ซ้าย 1–3) · FLAPS/THS = 1/UP0.5 (ขวา 3) · FLEX TO TEMP = 45 (ขวา 4 = วิ่งขึ้นแบบลดแรงขับ) ความเร็วเหล่านี้ไปขึ้นบนแถบความเร็วของ PFD', need: [['@perf', 1], ['@v1', 1], ['@vr', 1], ['@v2', 1], ['@flaps', 1], ['@flex', 1]] },
    { t: 'SIGNS · NAV & LOGO', d: 'เปิดป้าย SEAT BELTS และ NO SMOKING ให้ห้องโดยสาร และเปิดไฟ NAV & LOGO (ไฟเดินอากาศ) ที่แผง EXT LT', need: [['seat', 1], ['nosm', 1], ['nav', 1]] },
    { t: 'FUEL PUMPS → ON', d: 'แผง FUEL กดปั๊มถังปีกซ้าย (L TK 1, 2) และปีกขวา (R TK 1, 2) ให้ไฟ OFF ดับ ปั๊มส่งเชื้อเพลิงไปเครื่องยนต์ (ปั๊มถังกลางเปิดอยู่แล้ว)', need: [['pL1', 1], ['pL2', 1], ['pR1', 1], ['pR2', 1]] },
    { t: 'FCU: ALT 5000', d: 'แผง FCU ใต้กระจกหน้า กดปุ่มหมุน ALT ให้ช่องตัวเลขเป็น 5000 คือความสูงแรกที่หอบังคับการบินอนุญาตให้ไต่ (ตัวเลขจะขึ้นสีฟ้าบนจอ PFD)', need: [['alt', 1]] },
    { t: 'APU BLEED + BEACON → ON', d: 'APU BLEED ส่งลมอัดจาก APU ไปหมุน starter ของเครื่องยนต์ · ไฟ BEACON สีแดงกะพริบบอกคนข้างนอกว่ากำลังจะติดเครื่อง', need: [['apuB', 1], ['beacon', 1]] },
    { t: 'ENG MODE → IGN/START', d: 'ที่คันเร่งตรงกลาง (pedestal) บิด ENG MODE ไป IGN/START เตรียมหัวเทียนและวาล์ว starter จอล่าง (SD) จะเปลี่ยนเป็นหน้า ENGINE', need: [['mode', 2]] },
    { t: 'ENG MASTER 2 → ON', d: 'ติดเครื่องยนต์ 2 (ขวา) ก่อน ดูจอ E/WD: N2 ค่อย ๆ ขึ้น → ราว 16% ฉีดเชื้อเพลิงและจุดระเบิด EGT ขึ้นเร็ว → N2 นิ่งที่ ~58% N1 ~19% = IDLE', need: [['m2', 1]], wait: (S) => S.eng[1].phase === 'run', w: 'รอเครื่อง 2 ติดจนนิ่งที่ IDLE…' },
    { t: 'ENG MASTER 1 → ON', d: 'ติดเครื่องยนต์ 1 (ซ้าย) แบบเดียวกัน พอเครื่องยนต์ติด เครื่องปั่นไฟของเครื่องยนต์ (GEN) รับจ่ายไฟแทน APU ได้', need: [['m1', 1]], wait: (S) => S.eng[0].phase === 'run', w: 'รอเครื่อง 1 ติดจนนิ่งที่ IDLE…' },
    { t: 'After start', d: 'บิด ENG MODE กลับ NORM และปิด APU BLEED (ไม่ต้องใช้ลมจาก APU แล้ว เครื่องยนต์จ่ายลมให้แอร์เอง)', need: [['mode', 1], ['apuB', 0]] },
    { t: 'FLAPS 1 · GND SPLRS ARM', d: 'ตั้งแฟลป 1 (CONF 1+F) สำหรับวิ่งขึ้น และดึงคัน SPEED BRAKE ขึ้นเป็น ARM ให้สปอยเลอร์กางเองถ้าต้องยกเลิกวิ่งขึ้น (reject)', need: [['flap', 1], ['splr', 1]] },
    { t: 'T.O LIGHTS', d: 'ก่อนเข้ารันเวย์: STROBE → ON, LAND L และ R → ON, NOSE → T.O (กดซ้ำจนถึงตำแหน่ง) ให้เครื่องบินลำอื่นมองเห็นชัด', need: [['strobe', 2], ['land', 2], ['landR', 2], ['nose', 2]] },
    { t: 'PARKING BRAKE → OFF', d: 'ได้รับอนุญาตให้วิ่งขึ้นแล้ว (cleared for take-off) บิดเบรกจอดไป OFF', need: [['park', 0]] },
    { t: 'TOGA → Take-off', d: 'ดันคันเร่งไป TOGA ดูจอ PFD: ความเร็วขึ้นบน speed tape · 100 kt · ที่ ~145 kt (VR) ดึง sidestick เงยหัว ~15° (ที่นี่ทำให้อัตโนมัติ) · รอจนเครื่องลอยพ้นพื้นและความสูงเพิ่มขึ้นจริง', need: [['thr', 3]], wait: (S) => S.posClimb, w: 'กำลังวิ่งขึ้น…' },
    { t: 'Positive climb → GEAR UP', d: 'ความสูงเพิ่มขึ้นจริงแล้ว (positive climb) นักบินอีกคนสั่ง “Gear up” ยกคันเกียร์ (LANDING GEAR) ที่แผงกลางขึ้น ไฟ 3 ดวงเปลี่ยนจากเขียวเป็นแดงระหว่างล้อกำลังเก็บ แล้วดับเมื่อล้อเข้าที่', need: [['gear', 1]], wait: (S) => S.gearUp, w: 'ล้อกำลังเก็บ…' }
  ];
  /* step navigator: a short Thai line per step, progress for the steps that wait, and where the camera waits */
  const STEP_X = [
    { s: 'เริ่มจากห้องนักบินที่ยังไม่มีไฟฟ้า' },
    { s: 'เปิดแบตเตอรี่ 2 ก้อน ไฟ DC เข้าระบบ' },
    { s: 'เปิด APU เครื่องปั่นไฟเล็กที่หาง รอ AVAIL', prog: (S) => S.apuN / 95, wcam: 'ecam' },
    { s: 'บิด IR ทั้ง 3 ไป NAV ระบบนำร่องเริ่ม align', prog: (S) => Math.min(...S.align) / ALIGN_T },
    { s: 'ใส่ข้อมูลเที่ยวบินใน MCDU หน้า INIT' },
    { s: 'ใส่น้ำหนักและน้ำมัน ระบบคิดน้ำมันให้' },
    { s: 'ใส่ความเร็ววิ่งขึ้น V1 · VR · V2 และ FLEX' },
    { s: 'ป้ายคาดเข็มขัด / ห้ามสูบ + ไฟเดินอากาศ' },
    { s: 'เปิดปั๊มเชื้อเพลิง 4 ตัวในถังปีก' },
    { s: 'ตั้งความสูงแรกที่ได้รับอนุญาตบน FCU' },
    { s: 'ลมจาก APU ไปหมุน starter + ไฟแดงกะพริบ' },
    { s: 'เตรียมจุดระเบิดเครื่องยนต์' },
    { s: 'สตาร์ตเครื่องขวา ดู N2 ขึ้นบนจอ E/WD', prog: (S) => S.eng[1].n2 / IDLE_N2, wcam: 'ecam' },
    { s: 'สตาร์ตเครื่องซ้ายแบบเดียวกัน', prog: (S) => S.eng[0].n2 / IDLE_N2, wcam: 'ecam' },
    { s: 'ENG MODE กลับ NORM · ปิด APU BLEED' },
    { s: 'แฟลป 1 + อาร์มสปอยเลอร์' },
    { s: 'ไฟวิ่งขึ้น: STROBE · LAND · NOSE T.O' },
    { s: 'ปลดเบรกจอดก่อนวิ่งขึ้น' },
    { s: 'คันเร่ง TOGA วิ่งขึ้น ดูความเร็วบน PFD', prog: (S) => S.posClimb ? 1 : S.air ? 0.9 + S.alt / 90 : ktOf(S) / VR * 0.85, wcam: 'home' },
    { s: 'ไต่ขึ้นแล้ว ยกคันล้อขึ้น', prog: (S) => S.gearUp ? 1 : S.gearT / 3, wcam: 'home' }
  ];
  /* ---------- MCDU (2 units on the pedestal): our own simplified pages; the keypad is drawn once into a 600×720 px texture
     and keys are hit-tested by UV. Rows on the 24×14 screen: 0 title, odd = small labels, even = data, 13 = scratchpad. ---------- */
  const MCDU_KEYS = (() => {
    const K = [], add = (k, x, y, w, h, lab) => K.push({ k, x, y, w, h, lab: lab || k });
    for (let i = 0; i < 6; i++) { const y = 30 + (2 * i + 2.5) * 270 / 14 - 13; add('L' + (i + 1), 20, y, 56, 26, '—'); add('R' + (i + 1), 524, y, 56, 26, '—'); }
    const ARW = { SLEW_L: '←', SLEW_U: '↑', SLEW_R: '→', SLEW_D: '↓' };
    [['DIR', 'PROG', 'PERF', 'INIT', 'DATA', 'BRT'], ['F-PLN', 'RAD NAV', 'FUEL PRED', 'SEC F-PLN', 'ATC COMM', 'MCDU MENU'], ['AIRPORT', 'SLEW_L', 'SLEW_U', 'SLEW_R', 'SLEW_D', 'DIM']]
      .forEach((row, r) => row.forEach((k, c) => add(k, 20 + c * 94, 322 + r * 46, 86, 38, ARW[k])));
    [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', '+/-']].forEach((row, r) => row.forEach((k, c) => add(k, 20 + c * 62, 470 + r * 58, 54, 50)));
    ['ABCDE', 'FGHIJ', 'KLMNO', 'PQRST', 'UVWXY'].forEach((row, r) => [...row].forEach((k, c) => add(k, 222 + c * 72, 470 + r * 40, 64, 34)));
    ['Z', '/', 'SP', 'OVFY', 'CLR'].forEach((k, c) => add(k, 222 + c * 72, 670, 64, 34));
    return K;
  })();
  const MCDU_BY = {}; MCDU_KEYS.forEach((k) => { MCDU_BY[k.k] = k; });
  const mcduKeyAt = (px, py) => MCDU_KEYS.find((k) => px >= k.x && px <= k.x + k.w && py >= k.y && py <= k.y + k.h) || null;
  /* made-up route points between the two airports (names invented here) */
  const FPLN_WPT = ['ANTIX', 'BORVO', 'KELMA', 'NUPAT', 'SIRAK', 'TEVOL'];
  const ROUTE_NM = 320;
  /* fuel figures (tonnes) from the entered weights: a teaching model, not a real performance calculation */
  function fuelCalc(f) {
    if (f.zfw == null || f.block == null) return null;
    const taxi = 0.2, trip = +(0.5 + ROUTE_NM * 0.0105).toFixed(1), rsv = +(trip * 0.05).toFixed(1), altn = 1.2, fin = 1.1;
    const extra = +(f.block - taxi - trip - rsv - altn - fin).toFixed(1), tow = +(f.zfw + f.block - taxi).toFixed(1), lw = +(tow - trip).toFixed(1);
    return { taxi, trip, rsv, altn, fin, extra, tow, lw, time: '0' + Math.floor(ROUTE_NM / 440) + Math.round((ROUTE_NM / 440 % 1) * 60).toString().padStart(2, '0') };
  }
  /* entry checks for the scratchpad → field */
  const FMT = {
    fromto: (v) => /^[A-Z]{4}\/[A-Z]{4}$/.test(v), icao: (v) => /^[A-Z]{4}$/.test(v), flt: (v) => /^[A-Z0-9]{2,8}$/.test(v),
    ci: (v) => /^\d{1,3}$/.test(v) && +v <= 999, crz: (v) => /^(FL)?\d{2,3}(\/-?\d{1,2})?$/.test(v) && +v.replace(/^FL/, '').split('/')[0] <= 410,
    temp: (v) => /^-?\d{1,2}$/.test(v), wt: (v) => /^\d{1,3}(\.\d)?$/.test(v), zfw: (v) => /^\d{2}(\.\d)?(\/\d{1,2}(\.\d)?)?$/.test(v),
    spd: (v) => /^\d{3}$/.test(v) && +v >= 90 && +v <= 200, flaps: (v) => /^[1-3](\/(UP|DN)\d(\.\d)?)?$/.test(v), freq: (v) => /^1[01]\d\.\d{1,2}$/.test(v) && +v >= 108 && +v <= 117.95
  };
  /* one MCDU page = list of text pieces [row, col, text, colour, small, align] */
  const MC = { W: '#F2F5F8', C: '#38C8F0', G: '#34D35E', A: '#FFB21F', M: '#E25CFF', D: '#5D6774' };
  function mcduPage(S, u) {
    const f = S.fms, out = [], T = (r, c, t, col, sm, al) => out.push([r, c, String(t), col || MC.W, !!sm, al || 'l']);
    const L = (n, lab, val, col) => { T(2 * n - 1, 1, lab, MC.W, true); T(2 * n, 0, val, col || MC.C); };
    const R = (n, lab, val, col) => { T(2 * n - 1, 23, lab, MC.W, true, 'r'); T(2 * n, 24, val, col || MC.C, false, 'r'); };
    const box = (n) => '□'.repeat(n);
    const fc = fuelCalc(f);
    const irAligning = [0, 1, 2].some((i) => S.c['ir' + (i + 1)] === 1 && S.align[i] < ALIGN_T);
    switch (u.page) {
      case 'init':
        if (!u.sub) {
          T(0, 12, 'INIT', MC.W, false, 'c'); T(0, 23, '←→', MC.W, false, 'r');
          L(1, 'CO RTE', box(10), MC.A); R(1, 'FROM/TO', f.from ? f.from + '/' + f.to : box(4) + '/' + box(4), f.from ? MC.C : MC.A);
          L(2, 'ALTN/CO RTE', (f.altn || '----') + '/----------');
          L(3, 'FLT NBR', f.flt || box(8), f.flt ? MC.C : MC.A);
          if (irAligning) R(3, '', 'ALIGN IRS→', MC.A);
          L(5, 'COST INDEX', f.ci != null ? String(f.ci) : box(3), f.ci != null ? MC.C : MC.A);
          L(6, 'CRZ FL/TEMP', f.crz != null ? 'FL' + String(f.crz).padStart(3, '0') + '/' + (f.crzT != null ? f.crzT : -(Math.round(f.crz / 10) + 15)) + '°' : box(5) + '/' + box(3) + '°', f.crz != null ? MC.C : MC.A);
          if (fmsFull(S)) R(4, 'READY FOR T.O', 'FILLED ', MC.G); else R(4, 'READY FOR T.O', 'AUTO FILL*', MC.A);
          R(5, 'TROPO', '36090'); R(6, 'GND TEMP', f.gndT != null ? f.gndT + '°' : '---°');
        } else {
          T(0, 12, 'INIT FUEL', MC.W, false, 'c'); T(0, 23, '←→', MC.W, false, 'r');
          L(1, 'TAXI', '0.2'); R(1, 'ZFW/ZFWCG', f.zfw != null ? f.zfw.toFixed(1) + '/' + (f.zfwcg != null ? f.zfwcg.toFixed(1) : '27.0') : box(4) + '/' + box(4), f.zfw != null ? MC.C : MC.A);
          L(2, 'TRIP/TIME', fc ? fc.trip.toFixed(1) + '/' + fc.time : '---.-/----', MC.G); R(2, 'BLOCK', f.block != null ? f.block.toFixed(1) : box(4), f.block != null ? MC.C : MC.A);
          L(3, 'RTE RSV/%', fc ? fc.rsv.toFixed(1) + '/5.0' : '---.-/5.0', fc ? MC.G : MC.C);
          L(4, 'ALTN/TIME', fc ? fc.altn.toFixed(1) + '/0030' : '---.-/----', MC.G); R(4, 'TOW', fc ? fc.tow.toFixed(1) : '---.-', MC.G);
          L(5, 'FINAL/TIME', fc ? fc.fin.toFixed(1) + '/0030' : '---.-/0030', MC.G); R(5, 'LW', fc ? fc.lw.toFixed(1) : '---.-', MC.G);
          L(6, 'EXTRA/TIME', fc ? fc.extra.toFixed(1) + '/' + String(Math.max(0, Math.round(fc.extra * 18))).padStart(4, '0') : '---.-/----', fc && fc.extra < 0 ? MC.A : MC.G); R(6, 'TRIP WIND', 'HD000');
        }
        break;
      case 'fpln': {
        T(0, 1, f.from ? 'FROM' : '', MC.W, true); T(0, 23, f.flt || '', MC.W, true, 'r');
        if (!f.from) { T(6, 12, 'NO FLIGHT PLAN', MC.W, false, 'c'); T(8, 12, 'ENTER FROM/TO ON INIT', MC.D, true, 'c'); break; }
        const rows = [[f.from, '0000', '----']].concat(FPLN_WPT.map((w, i) => [w, '00' + String(8 + i * 7).padStart(2, '0'), String(80 + i * 20) + '/' + (i < 3 ? 'FL' + (120 + i * 80) : 'FL' + String(f.crz || 350))]), [[f.to, '0044', '----']], [['---END OF F-PLN---', '', '']]);
        const sc = clamp(u.scroll, 0, rows.length - 1);
        for (let r = 0; r < 5 && sc + r < rows.length; r++) {
          const w = rows[sc + r], end = !w[1];
          T(2 * r + 2, end ? 12 : 0, w[0], end ? MC.W : sc + r === 0 ? MC.W : MC.G, false, end ? 'c' : 'l');
          if (!end) { T(2 * r + 2, 10, w[1], MC.G); T(2 * r + 2, 24, w[2], MC.G, false, 'r'); if (r) T(2 * r + 1, 6, 'C' + String(40 + (sc + r) * 13).padStart(3, '0') + '°', MC.W, true); }
        }
        T(11, 1, 'DEST', MC.W, true); T(11, 12, 'TIME', MC.W, true); T(11, 23, 'DIST', MC.W, true, 'r');
        T(12, 0, f.to, MC.W); T(12, 10, '0044', MC.W); T(12, 24, String(ROUTE_NM), MC.W, false, 'r');
        break;
      }
      case 'perf':
        T(0, 12, S.air ? 'CLB' : 'TAKE OFF', S.air ? MC.W : MC.G, false, 'c');
        L(1, 'V1', f.v1 || box(3), f.v1 ? MC.C : MC.A); L(2, 'VR', f.vr || box(3), f.vr ? MC.C : MC.A); L(3, 'V2', f.v2 || box(3), f.v2 ? MC.C : MC.A);
        R(1, 'RWY', f.from ? '03L' : '---', MC.G); R(2, 'TO SHIFT', '[M]  [ ]*');
        R(3, 'FLAPS/THS', f.flaps ? f.flaps + '/' + (f.ths || 'UP0.5') : '[ ]/[   ]', MC.C); R(4, 'FLEX TO TEMP', f.flex != null ? f.flex + '°' : '[ ]°');
        L(4, 'TRANS ALT', '11000'); L(5, 'THR RED/ACC', '1500/1500'); R(5, 'ENG OUT ACC', '1500'); R(6, 'NEXT', 'PHASE→', MC.W);
        if (f.v2 && f.zfw != null) { T(3, 9, 'F=' + Math.round(120 + f.zfw * 0.4), MC.G, true); T(5, 9, 'S=' + Math.round(150 + f.zfw * 0.45), MC.G, true); T(7, 9, 'O=' + Math.round(180 + f.zfw * 0.5), MC.G, true); }
        break;
      case 'rad':
        T(0, 12, 'RADIO NAV', MC.W, false, 'c');
        L(1, 'VOR1/FREQ', f.vor1 || '[  ]/[   .  ]'); R(1, 'FREQ/VOR2', f.vor2 || '[   .  ]/[  ]');
        L(2, 'CRS', f.vor1 ? '035' : '[ ]'); R(2, 'CRS', '[ ]');
        L(3, 'ILS/FREQ', f.ils || '[  ]/[   .  ]'); L(4, 'CRS', f.ils ? '033' : '[ ]');
        L(5, 'ADF1/FREQ', f.adf1 || '[  ]/[    . ]'); R(5, 'FREQ/ADF2', '[    . ]/[  ]');
        break;
      case 'prog': {
        const ft = Math.round(S.alt * 3.281);
        T(0, 1, S.air ? 'CLB' : 'TAKE OFF', MC.G); T(0, 23, f.flt || '', MC.W, false, 'r');
        L(1, 'CRZ', f.crz != null ? 'FL' + f.crz : '-----'); R(1, 'REC MAX', 'FL390', MC.M);
        L(2, 'ALT', ft < 30 ? 'GND' : String(ft), MC.G); R(2, 'GS', String(Math.round(ktOf(S))), MC.G);
        L(4, 'BRG/DIST', f.to ? '041°/' + Math.max(0, ROUTE_NM - Math.round(S.dist / 1852)) : '---°/----', MC.G); R(4, 'TO', f.to || '----');
        L(5, 'PREDICTIVE', '<GPS', MC.W); L(6, 'REQUIRED', '1.0NM'); T(11, 12, 'ACCUR', MC.W, true, 'c'); T(12, 12, 'HIGH', MC.G, false, 'c'); R(6, 'ESTIMATED', '0.08NM', MC.G);
        break;
      }
      case 'dir':
        T(0, 12, 'DIR TO', MC.W, false, 'c');
        L(1, 'WAYPOINT', f.dir || box(5), f.dir ? MC.C : MC.A);
        if (f.from) FPLN_WPT.slice(0, 5).forEach((w, i) => { if (i) T(2 * i + 2, 0, '←' + w, MC.C); else T(2, 7, '', MC.C); });
        if (!f.from) T(6, 12, 'NO FLIGHT PLAN', MC.W, false, 'c');
        break;
      case 'data':
        T(0, 12, 'DATA INDEX', MC.W, false, 'c'); T(0, 23, '1/2', MC.W, false, 'r');
        L(1, 'POSITION', '<MONITOR', MC.W); L(2, 'IRS', '<MONITOR', MC.W); L(3, 'GPS', '<MONITOR', MC.W); L(4, '', '<A/C STATUS', MC.W);
        R(1, 'STORED', 'WAYPOINTS>', MC.W); R(2, 'STORED', 'NAVAIDS>', MC.W); R(3, 'STORED', 'ROUTES>', MC.W); R(4, 'STORED', 'RUNWAYS>', MC.W);
        break;
      case 'fuel': {
        T(0, 12, 'FUEL PRED', MC.W, false, 'c');
        T(1, 1, 'AT', MC.W, true); T(1, 10, 'UTC', MC.W, true); T(1, 23, 'EFOB', MC.W, true, 'r');
        T(2, 0, f.to || '----', MC.G); T(2, 10, fc ? '0044' : '----', MC.G); T(2, 24, fc ? (f.block - fc.taxi - fc.trip).toFixed(1) : '--.-', MC.G, false, 'r');
        L(4, 'GW/CG', fc ? (fc.tow).toFixed(1) + '/27.0' : '---.-/--.-', MC.G); R(4, 'FOB', f.block != null ? f.block.toFixed(1) : '--.-', MC.G);
        L(5, 'RTE RSV/%', fc ? fc.rsv.toFixed(1) + '/5.0' : '---.-/5.0'); L(6, 'FINAL/TIME', '1.1/0030'); R(6, 'EXTRA/TIME', fc ? fc.extra.toFixed(1) + '/----' : '--.-/----', MC.G);
        break;
      }
      case 'sec':
        T(0, 12, 'SEC INDEX', MC.W, false, 'c');
        L(1, '', '<COPY ACTIVE', MC.W); L(2, '', '<SEC F-PLN', MC.W); R(1, '', 'ACTIVATE SEC*', MC.D); R(2, '', 'DELETE SEC*', MC.D);
        break;
      case 'atc':
        T(0, 12, 'ATC MENU', MC.W, false, 'c');
        L(1, '', '<LAT REQ', MC.W); L(2, '', '<WHEN CAN WE', MC.W); L(3, '', '<MSG LOG', MC.W); R(1, '', 'VERT REQ>', MC.W); R(2, '', 'OTHER REQ>', MC.W); R(6, '', 'CONNECTION>', MC.W);
        T(10, 12, 'NO DATALINK ON GROUND TEST', MC.D, true, 'c');
        break;
      default:
        T(0, 12, 'MCDU MENU', MC.W, false, 'c');
        L(1, '', '<FMGC', MC.G); L(2, '', '<ATSU', MC.W); L(3, '', '<AIDS', MC.W); L(4, '', '<CFDS', MC.W); T(2, 7, '(REQ)', MC.G, true);
        R(6, 'SELECT', 'DESIRED SYSTEM', MC.W);
    }
    return out;
  }
  /* key → MCDU state change; returns true when the screen must be redrawn */
  function mcduKey(S, u, k) {
    const f = S.fms, sp = u.sp;
    const msg = (m) => { u.msg = m; };
    if (u.msg && k !== 'CLR') u.msg = '';
    const PAGES = { DIR: 'dir', PROG: 'prog', PERF: 'perf', INIT: 'init', DATA: 'data', 'F-PLN': 'fpln', 'RAD NAV': 'rad', 'FUEL PRED': 'fuel', 'SEC F-PLN': 'sec', 'ATC COMM': 'atc', 'MCDU MENU': 'menu' };
    if (PAGES[k]) { u.page = PAGES[k]; u.sub = 0; u.scroll = 0; return true; }
    if (k === 'AIRPORT') { u.page = 'fpln'; u.scroll = f.from ? FPLN_WPT.length + 1 : 0; return true; }
    if (k === 'BRT') { u.brt = Math.min(1.3, u.brt + 0.15); return true; }
    if (k === 'DIM') { u.brt = Math.max(0.35, u.brt - 0.15); return true; }
    if (k === 'SLEW_L' || k === 'SLEW_R') { if (u.page === 'init') u.sub = u.sub ? 0 : 1; return true; }
    if (k === 'SLEW_U' || k === 'SLEW_D') { if (u.page === 'fpln') u.scroll = clamp(u.scroll + (k === 'SLEW_U' ? 1 : -1), 0, FPLN_WPT.length + 2); return true; }
    if (k === 'CLR') { if (u.msg) u.msg = ''; else if (sp) u.sp = sp === 'CLR' ? '' : sp.slice(0, -1); else u.sp = 'CLR'; return true; }
    if (k === '+/-') { u.sp = sp.endsWith('-') ? sp.slice(0, -1) + '+' : sp.endsWith('+') ? sp.slice(0, -1) + '-' : sp + '-'; return true; }
    if (k === 'SP') { if (sp.length < 22) u.sp = sp + ' '; return true; }
    if (k === 'OVFY') { if (sp.length < 22) u.sp = sp + 'Δ'; return true; }
    if (k.length === 1) { if (sp === 'CLR') u.sp = ''; if (u.sp.length < 22) u.sp += k; return true; }
    if (!/^[LR][1-6]$/.test(k)) return false;
    /* line select keys */
    const v = sp.trim(), side = k[0], n = +k[1];
    const put = (ok, set) => { if (!v) return; if (v === 'CLR') { msg('NOT ALLOWED'); return; } if (!ok(v)) { msg('FORMAT ERROR'); return; } set(v); u.sp = ''; };
    const p = u.page;
    if (p === 'menu' && k === 'L1') { u.page = 'init'; u.sub = 0; return true; }
    if (p === 'init' && !u.sub) {
      if (k === 'R1') put(FMT.fromto, (x) => { [f.from, f.to] = x.split('/'); });
      else if (k === 'L2') put(FMT.icao, (x) => { f.altn = x; });
      else if (k === 'L3') put(FMT.flt, (x) => { f.flt = x; });
      else if (k === 'L5') put(FMT.ci, (x) => { f.ci = +x; });
      else if (k === 'L6') put(FMT.crz, (x) => { const [a, b] = x.replace(/^FL/, '').split('/'); f.crz = +a; f.crzT = b != null ? +b : null; });
      else if (k === 'R6') put(FMT.temp, (x) => { f.gndT = +x; });
      else if (k === 'R4' && !v) { if (!fmsFull(S)) { fmsFill(S); u.page = 'init'; u.sub = 0; msg('AUTO FILL COMPLETE'); } }
      else if (k === 'R3' && !v) { /* ALIGN IRS prompt: the IRs are already aligning on the ADIRS panel */ msg('IRS ALIGNING ON ADIRS PANEL'); }
      else if (v) msg('NOT ALLOWED');
      return true;
    }
    if (p === 'init' && u.sub) {
      if (k === 'R1') put(FMT.zfw, (x) => { const [a, b] = x.split('/'); if (+a < 35 || +a > 64) { msg('ENTRY OUT OF RANGE'); u.sp = x; return; } f.zfw = +a; if (b != null) f.zfwcg = +b; });
      else if (k === 'R2') put(FMT.wt, (x) => { if (+x < 1 || +x > 19) { msg('ENTRY OUT OF RANGE'); u.sp = x; return; } f.block = +x; });
      else if (v) msg('NOT ALLOWED');
      return true;
    }
    if (p === 'perf') {
      const sp3 = (key) => put(FMT.spd, (x) => { f[key] = x; });
      if (k === 'L1') sp3('v1'); else if (k === 'L2') sp3('vr'); else if (k === 'L3') sp3('v2');
      else if (k === 'R3') put(FMT.flaps, (x) => { const [a, b] = x.split('/'); f.flaps = a; f.ths = b || f.ths || 'UP0.5'; });
      else if (k === 'R4') put(FMT.temp, (x) => { f.flex = +x; });
      else if (v) msg('NOT ALLOWED');
      return true;
    }
    if (p === 'rad') {
      if (k === 'L1') put((x) => FMT.freq(x) || /^[A-Z]{3}$/.test(x), (x) => { f.vor1 = /^[A-Z]/.test(x) ? x + '/116.00' : 'BKK/' + x; });
      else if (k === 'R1') put((x) => FMT.freq(x) || /^[A-Z]{3}$/.test(x), (x) => { f.vor2 = (/^[A-Z]/.test(x) ? '113.20/' + x : x + '/DMA'); });
      else if (k === 'L3') put(FMT.freq, (x) => { f.ils = 'IBKK/' + x; });
      else if (k === 'L5') put((x) => /^\d{3,4}(\.\d)?$/.test(x), (x) => { f.adf1 = 'BK/' + x; });
      else if (v) msg('NOT ALLOWED');
      return true;
    }
    if (p === 'dir' && side === 'L') {
      if (n === 1) put((x) => /^[A-Z]{2,5}$/.test(x), (x) => { f.dir = x; });
      else if (f.from && FPLN_WPT[n - 1]) { f.dir = FPLN_WPT[n - 1]; u.sp = ''; }
      return true;
    }
    if (v) msg('NOT ALLOWED');
    return true;
  }
  /* FMS tasks the tutorial can ask for: [key to highlight, what to type, check, fill-in for “ทำให้”] */
  const TASK = {
    '@init': { n: 'MCDU INIT', key: 'INIT', h: 'กดปุ่ม INIT', ok: (S) => S.mcdu[0].page === 'init' || !!S.fms.from, auto: (S) => { S.mcdu[0].page = 'init'; S.mcdu[0].sub = 0; } },
    '@fromto': { n: 'FROM/TO → VTBS/VTCC', key: 'R1', h: 'พิมพ์ VTBS/VTCC แล้วกดปุ่มข้างจอ ขวา 1', ok: (S) => !!S.fms.from, auto: (S) => { S.fms.from = 'VTBS'; S.fms.to = 'VTCC'; S.mcdu[0].page = 'init'; S.mcdu[0].sub = 0; } },
    '@ci': { n: 'COST INDEX → 25', key: 'L5', h: 'พิมพ์ 25 แล้วกดปุ่มซ้าย 5', ok: (S) => S.fms.ci != null, auto: (S) => { S.fms.ci = 25; } },
    '@crz': { n: 'CRZ FL → FL350', key: 'L6', h: 'พิมพ์ FL350 แล้วกดปุ่มซ้าย 6', ok: (S) => S.fms.crz != null, auto: (S) => { S.fms.crz = 350; } },
    '@initB': { n: 'INIT หน้า 2 (น้ำมัน)', key: 'SLEW_R', h: 'กดลูกศร → ไปหน้าถัดไป', ok: (S) => (S.mcdu[0].page === 'init' && S.mcdu[0].sub === 1) || S.fms.zfw != null, auto: (S) => { S.mcdu[0].page = 'init'; S.mcdu[0].sub = 1; } },
    '@zfw': { n: 'ZFW/ZFWCG → 62.5/27', key: 'R1', h: 'พิมพ์ 62.5/27 แล้วกดปุ่มขวา 1', ok: (S) => S.fms.zfw != null, auto: (S) => { S.fms.zfw = 62.5; S.fms.zfwcg = 27; S.mcdu[0].page = 'init'; S.mcdu[0].sub = 1; } },
    '@block': { n: 'BLOCK FUEL → 8.5', key: 'R2', h: 'พิมพ์ 8.5 แล้วกดปุ่มขวา 2', ok: (S) => S.fms.block != null, auto: (S) => { S.fms.block = 8.5; } },
    '@perf': { n: 'MCDU PERF', key: 'PERF', h: 'กดปุ่ม PERF', ok: (S) => S.mcdu[0].page === 'perf' || !!S.fms.v1, auto: (S) => { S.mcdu[0].page = 'perf'; } },
    '@v1': { n: 'V1 → 138', key: 'L1', h: 'พิมพ์ 138 แล้วกดปุ่มซ้าย 1', ok: (S) => !!S.fms.v1, auto: (S) => { S.fms.v1 = '138'; S.mcdu[0].page = 'perf'; } },
    '@vr': { n: 'VR → 142', key: 'L2', h: 'พิมพ์ 142 แล้วกดปุ่มซ้าย 2', ok: (S) => !!S.fms.vr, auto: (S) => { S.fms.vr = '142'; } },
    '@v2': { n: 'V2 → 146', key: 'L3', h: 'พิมพ์ 146 แล้วกดปุ่มซ้าย 3', ok: (S) => !!S.fms.v2, auto: (S) => { S.fms.v2 = '146'; } },
    '@flaps': { n: 'FLAPS/THS → 1/UP0.5', key: 'R3', h: 'พิมพ์ 1/UP0.5 แล้วกดปุ่มขวา 3', ok: (S) => !!S.fms.flaps, auto: (S) => { S.fms.flaps = '1'; S.fms.ths = 'UP0.5'; } },
    '@flex': { n: 'FLEX TO TEMP → 45', key: 'R4', h: 'พิมพ์ 45 แล้วกดปุ่มขวา 4', ok: (S) => S.fms.flex != null, auto: (S) => { S.fms.flex = 45; } }
  };
  /* shortcut: fill every empty INIT and PERF field at once (values already typed in stay) */
  const fmsFull = (S) => Object.values(TASK).every((t) => t.ok(S));
  function fmsFill(S) {
    const pages = S.mcdu.map((u) => [u.page, u.sub]);
    Object.values(TASK).forEach((t) => { if (!t.ok(S)) t.auto(S); });
    if (!S.fms.flt) S.fms.flt = 'MS101';
    if (!S.fms.altn) S.fms.altn = 'VTCL';
    S.mcdu.forEach((u, i) => { [u.page, u.sub] = pages[i]; });
  }
  const VIEWS = {
    room: { a: [0, 1.0, -0.9], e: [0, 1.4, 1.0], fit: [4.3, 2.95], n: 'ทั้งห้องนักบิน (มองจากหลังเบาะ)' },
    home: { a: [-0.28, 1.06, -1.6], z: 1, n: 'ด้านหน้า' },
    stick: { a: [-0.9, 0.8, -0.14], z: 1.9, n: 'คันบังคับ (Sidestick)' },
    mip: { a: [-0.15, 0.8, -0.88], z: 1.45, n: 'จอแสดงผล (Displays)' },
    ecam: { a: [0, 0.8, -0.88], z: 2.6, n: 'จอ ECAM (E/WD + SD)' },
    ovh: { a: [0, 1.784, -0.129], e: [0, 0.93, 0.155], fit: [1.66, 1.0], n: 'แผงเพดาน (Overhead)' },
    ovh2: { a: [0, 1.905, 0.535], e: [0, 1.313, 0.625], fit: [1.36, 0.36], n: 'แผงเพดานด้านหลัง (Aft overhead)' },
    fcu: { a: [0, 1.065, -0.8], z: 2.5, n: 'FCU (Glareshield)' },
    side: { a: [-0.98, 0.74, -0.2], z: 1.3, n: 'ด้านข้างกัปตัน (Tiller · Oxygen)' },
    ipad: { a: [-0.97, 1.16, -0.44], z: 2.6, n: 'iPad (EFB) · กรอกให้อัตโนมัติ' },
    table: { a: [-0.53, 0.56, -0.68], z: 1.5, n: 'โต๊ะพับ (Table)' },
    feet: { a: [-0.5, 0.2, -0.64], z: 1.25, n: 'แป้นเหยียบ (Rudder pedals)' },
    ped: { a: [0, 0.47, -0.27], z: 1.55, n: 'คันเร่ง (Pedestal)' },
    mcdu: { a: [0, 0.59, -0.67], z: 2.8, n: 'MCDU (คอมพิวเตอร์การบิน)' },
    out: { a: [-0.5, 1.18, -20], z: 0.95, n: 'นอกกระจก' }
  };
  const PZ = { ovh: 1.75, ovh2: 1.6, ped: 1.8, fcu: 2.6, mip: 1.4 };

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
  const IDLE_N1 = 19.5, IDLE_N2 = 58.5;
  /* thrust lever angle (degrees on the quadrant arc) → commanded N1, continuous between the detents */
  const TLA_DET = [-24, -4, 9, 22], TLA_REV = -40;
  const TLA_N1 = [[-24, IDLE_N1], [-4, 85], [9, 93], [22, 98]];
  function n1Cmd(a) {
    if (a < -24) return IDLE_N1 + (72 - IDLE_N1) * clamp((-24 - a) / 16, 0, 1);   // reverse range: idle reverse → full reverse
    for (let i = 1; i < TLA_N1.length; i++) if (a <= TLA_N1[i][0]) { const [a0, n0] = TLA_N1[i - 1], [a1, n1] = TLA_N1[i]; return n0 + (n1 - n0) * (a - a0) / (a1 - a0); }
    return 98;
  }
  const detOf = (a) => a >= 20 ? 3 : a >= 7 ? 2 : a >= -6 ? 1 : 0;
  /* critically damped spring, solved exactly so any frame step is stable: x → goal with no overshoot */
  function spring(x, v, goal, w, dt) {
    const e = Math.exp(-w * dt), d = x - goal, c = v + w * d;
    return [goal + (d + c * dt) * e, (v - w * c * dt) * e];
  }
  const newEng = () => ({ phase: 'off', lit: false, n1: 0, n2: 0, egt: 15, ff: 0, av: 0 });
  function freshState() {
    const c = {}; CTL.forEach((d) => { c[d.id] = d.v || 0; });
    return { c, apuN: 0, apuEgt: 15, apuFlap: 0, apuAv: false, align: [0, 0, 0], alT: [-99, -99, -99], eng: [newEng(), newEng()], v: 0, dist: 0, pitch: 0, alt: 0, vs: 0, air: false, rot: false, posClimb: false, gearT: 0, gearUp: false, t: 0, cfgWarn: false, du: [0, 0, 0, 0, 0, 0], duOn: [0, 0, 0, 0, 0, 0],
      sel: { spd: 160, hdg: 90, vs: 1200 }, prev: { spd: 0, hdg: 0, vs: 0 }, ths: 0, rudT: 0, stk: { x: 0, y: 0 }, ped: 0, pedDir: 0, pedHold: 0, pedT: 0, psi: 0, lat: 0, nw: 0, tiller: 0, brkL: 0, brkR: 0, brkHoldL: 0, brkHoldR: 0, brkTL: 0, brkTR: 0, oxyL: 0, oxyR: 0, tblL: 0, tblR: 0, isB: 2, isR: 0,
      tla: [-24, -24], tlv: [0, 0], tlg: [-24, -24], tlw: 9, revOn: false,
      fms: { from: '', to: '', altn: '', flt: '', ci: null, crz: null, crzT: null, gndT: null, zfw: null, zfwcg: null, block: null, v1: null, vr: null, v2: null, flaps: null, ths: null, flex: null, vor1: '', vor2: '', ils: '', adf1: '', dir: '' },
      mcdu: [0, 1].map(() => ({ page: 'menu', sub: 0, sp: '', msg: '', scroll: 0, brt: 1 })) };
  }
  const acOn = (S) => !!((S.apuAv && S.c.apuG) || S.eng[0].phase === 'run' || S.eng[1].phase === 'run');
  const dcOn = (S) => !!(S.c.bat1 || S.c.bat2 || acOn(S));
  const irOk = (S, i) => S.c['ir' + (i + 1)] === 1 && S.c['irp' + (i + 1)] === 1 && S.align[i] >= ALIGN_T;
  const attOk = (S, i) => irOk(S, i) || (S.c['ir' + (i + 1)] === 2 && S.c['irp' + (i + 1)] === 1 && dcOn(S));   // ATT: attitude and heading only
  const adrOk = (S, i) => S.c['ir' + (i + 1)] > 0 && S.c['adr' + (i + 1)] === 1 && dcOn(S);
  const batV = (S, i) => (S.c['bat' + (i + 1)] ? (acOn(S) ? 28.1 : 25.8) : 26.4) - i * 0.1;
  const bleed = (S) => S.c.apuB === 1 && S.apuAv;
  const ktOf = (S) => S.v * 1.944;
  function stepEng(E, dt, master, canStart, lever) {
    const k = (tau) => 1 - Math.exp(-dt / tau);
    if (!master) { if (E.phase !== 'off') { E.phase = 'stop'; E.lit = false; } }
    else if ((E.phase === 'off' || E.phase === 'stop') && canStart) { E.phase = 'start'; E.lit = false; }
    if (E.av > 0) E.av -= dt;
    if (E.phase === 'run') {
      /* spool-up is slow at low N1 and quickens as the core speeds up (about 7 s IDLE → TOGA); spool-down is quicker */
      const tgt = lever, d = tgt - E.n1, rate = d > 0 ? 0.1 + 0.7 * Math.pow(E.n1 / 100, 2) : 0.45;
      E.n1 += clamp(d * rate * dt, -12 * dt, 14 * dt);
      const f = clamp((E.n1 - IDLE_N1) / (98 - IDLE_N1), 0, 1.05);
      E.n2 += (IDLE_N2 + (E.n1 - IDLE_N1) * (99 - IDLE_N2) / (98 - IDLE_N1) - E.n2) * k(0.35);
      E.egt += (430 + 470 * Math.pow(f, 1.25) + Math.max(0, d) * 1.3 - E.egt) * k(1.6);
      E.ff += (300 + 3700 * Math.pow(f, 1.6) - E.ff) * k(0.4);
    } else if (E.phase === 'start') {
      if (!E.lit) {
        if (!canStart) { E.phase = 'stop'; return; }   // start air lost before light-off: the start stops
        E.n2 += (25 - E.n2) * k(7.5);   // starter: ignition at 16 % N2, light-off a few seconds later
        E.egt += (15 + E.n2 * 0.6 - E.egt) * k(3);
        E.ign = E.n2 >= 16; if (E.n2 >= 19) E.lit = true;
      } else {
        E.n2 += clamp((IDLE_N2 + 0.6 - E.n2) * 0.22, 1.1, 5) * dt;
        E.ff += ((E.n2 < 50 ? 260 : 300) - E.ff) * k(0.6);
        E.egt += ((E.n2 < 48 ? 640 : 430) - E.egt) * k(2.2);
      }
      const n1t = E.n2 < 20 ? E.n2 * 0.12 : 2.4 + (E.n2 - 20) / (IDLE_N2 - 20) * (IDLE_N1 - 2.4);
      E.n1 += (n1t - E.n1) * k(1.5);
      if (E.lit && E.n2 >= IDLE_N2 - 0.3) { E.phase = 'run'; E.av = 10; }
    } else {
      E.n1 += -E.n1 * k(5); E.n2 += -E.n2 * k(6); E.egt += (15 - E.egt) * k(9); E.ff = 0;
      if (E.phase === 'stop' && E.n2 < 0.4) E.phase = 'off';
    }
  }
  const hdgNow = (S) => (Math.round(90 + (S.psi || 0) / D2R) % 360 + 360) % 360;
  /* steering: tiller (75° up to 20 kt, none by 80) and pedals (6° up to 40 kt, none by 130) turn the nose wheel when
     N/W STRG is on and an engine runs; the rudder takes over with airspeed; one toe brake pulls the nose to that side */
  function steer(S, dt) {
    const kt = ktOf(S), nws = S.c.askid === 1 && S.eng.some((E) => E.phase === 'run');
    S.nw = nws && !S.air ? clamp(S.tiller * 75 * clamp((80 - kt) / 60, 0, 1) + S.ped * 6 * clamp((130 - kt) / 90, 0, 1), -75, 75) : 0;
    let r = clamp(S.v * Math.tan(S.nw * D2R) / 12.6, -0.3, 0.3) + S.ped * 0.06 * clamp((kt - 20) / 60, 0, 1);
    if (!S.air) r += (S.brkR - S.brkL) * clamp(S.v / 8, 0, 1) * 0.12;
    if (S.v > 0.05) S.psi += r * dt;
    S.dist += S.v * Math.cos(S.psi) * dt;
    S.lat += S.v * Math.sin(S.psi) * dt;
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
    /* thrust levers: each angle chases its goal (the pointer while dragging, a detent after a THR button) on a critically damped spring */
    if (!c.rev) S.tlg = S.tlg.map((g) => Math.max(g, TLA_DET[0]));   // latch down: no reverse range
    for (let i = 0; i < 2; i++) { const r = spring(S.tla[i], S.tlv[i], S.tlg[i], S.tlw, dt); S.tla[i] = r[0]; S.tlv[i] = r[1]; }
    c.thr = detOf(Math.max(S.tlg[0], S.tlg[1]));
    S.revOn = !S.air && c.rev && Math.min(S.tla[0], S.tla[1]) < -26;
    stepEng(S.eng[0], dt, c.m1 === 1 && dc, can, n1Cmd(S.tla[0]));
    stepEng(S.eng[1], dt, c.m2 === 1 && dc, can, n1Cmd(S.tla[1]));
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
    if (!S.cfgWarn) S.mwAck = false;
    if (S.chrSt === 1) S.chrT = (S.chrT || 0) + dt;
    S.mcOn = dcOn(S) && MC_WATCH.some((k) => c[k] === 0); if (!S.mcOn) S.mcAck = false;
    if (!S.air) {
      if (c.park) S.v = 0;
      else if (S.revOn) S.v = Math.max(0, S.v - (0.6 + 2.4 * f + (c.splr >= 1 ? 0.8 : 0)) * dt);   // reverse thrust (+ ground spoilers) slow the aircraft
      else S.v = Math.max(0, S.v + (3.0 * f - (f < 0.06 ? 0.35 : 0.02) - (c.splr >= 2 ? 0.25 : 0)) * dt);
      const brk = (S.brkL + S.brkR) / 2;
      if (brk > 0.02) S.v = Math.max(0, S.v - 3 * brk * dt);                 // toe brakes
      if (Math.abs(S.lat) > 23) S.v = Math.max(0, S.v - 0.9 * dt);            // rolling on grass drags
      steer(S, dt);
      if (kt >= VR || (kt >= VR - 10 && S.stk.y > 0.35)) S.rot = true;   // auto rotation at VR, or pull the sidestick back a little earlier
      if (S.rot) S.pitch = Math.min(15, S.pitch + 2.8 * dt);
      if (S.pitch >= 9 && kt >= VR + 4) S.air = true;
    } else {
      S.v = Math.min(88, S.v + (1.3 * f - 0.25) * dt);
      const tgtFt = Number(CTL_BY.alt.pos[c.alt]) || 5000, ft = S.alt * 3.281, lvl = ft >= tgtFt - 60;
      S.pitch += ((lvl ? 2.5 : 15) + S.stk.y * 5 - S.pitch) * (1 - Math.exp(-dt / 2));
      if (!lvl) S.ths += (1.5 + S.pitch * 0.12 - S.ths) * (1 - Math.exp(-dt / 6));   // auto pitch trim follows in the climb: the wheels turn
      const vs = lvl ? (tgtFt / 3.281 - S.alt) * 0.5 : S.v * Math.sin((S.pitch - 3) * D2R);
      S.alt = Math.max(0, S.alt + vs * dt); S.vs = vs;
      steer(S, dt);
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

  /* PFD extras driven by the EFIS panel: flight director bars (FD), ILS scales (LS), baro reference (QNH / STD) */
  function drawPFD(g, S, side) {
    drawPFD0(g, S, side);
    const sd = side ? 'R' : 'L', c = S.c, ir = irOk(S, side), dc = dcOn(S);
    if (!dc) return;
    if (ir && c['fd' + sd] && (S.eng[0].phase === 'run' || S.eng[1].phase === 'run')) {
      const py = 122 - clamp((S.air ? 12 : 0) - S.pitch, -12, 12) * 3.2;
      L2(g, 92, py, 164, py, COL.g, 2.4); L2(g, 128, 86, 128, 158, COL.g, 2.4);
    }
    if (c['ls' + sd]) {
      [-2, -1, 1, 2].forEach((k) => { g.strokeStyle = COL.w; g.lineWidth = 1.2; g.beginPath(); g.arc(194, 122 + k * 16, 2.6, 0, 7); g.stroke(); g.beginPath(); g.arc(128 + k * 16, 202, 2.6, 0, 7); g.stroke(); });
      T2(g, 'ILS1', 70, 214, 9, COL.m || '#FF55FF', 'left'); T2(g, '109.30', 70, 225, 9, '#FF55FF', 'left');
    }
    const std = c['baro' + sd] === 1;
    g.fillStyle = '#000'; g.fillRect(208, 232, 46, 22);
    if (std) { g.strokeStyle = COL.y; g.lineWidth = 1; g.strokeRect(212, 234, 36, 16); T2(g, 'STD', 230, 242, 11, COL.b); }
    else { T2(g, 'QNH', 214, 242, 8, COL.w, 'left'); T2(g, '1013', 252, 242, 10, COL.b, 'right'); }
  }
  function drawPFD0(g, S, side) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    const ir = attOk(S, side), adr = adrOk(S, side), kt = ktOf(S), ft = S.alt * 3.281, c = S.c;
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
      const H = hdgNow(S);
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
  const ND_WPT = [['BINAP', 20, -8], ['TOKAM', 35, 12], ['RUSEN', 62, -22], ['PAVIT', 110, 30], ['SOMLA', 190, -40]], ND_VOR = [['BKV', 3, -6], ['HNV', 48, 9], ['CMV', 230, 40]], ND_NDB = [['BK', 8, 3], ['PL', 95, -15]], ND_APT = [['VTBS', 0.6, 0], ['VTBD', -2, 14], ['VTCC', 300, 70]];
  const PLAN = [['RW09', 0, 0], ['KAPOK', 7, 0], ['LOTUS', 12, 4], ['MANGO', 16, 10]];   // NM east, NM north of the runway threshold
  function TN(g, s, x, y, size, col, al) { g.font = '700 ' + size + 'px ' + NDF; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
  function star(g, x, y, r, col) {
    g.strokeStyle = col; g.lineWidth = 2.6; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r; const px = x + Math.sin(a) * rr, py = y - Math.cos(a) * rr; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); g.stroke();
  }
  function drawND(g, S, side, hi) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    const ir = irOk(S, side), adr = adrOk(S, side), kt = ktOf(S), H = hdgNow(S);
    const sd = side ? 'R' : 'L', c = S.c, rng = ND_RNG[c['rng' + sd] == null ? 1 : c['rng' + sd]], md = c['ndm' + sd] == null ? 3 : c['ndm' + sd], rose = md !== 3, plan = md === 4;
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
    const cx = 256, cy = rose ? 262 : 412, R = rose ? 196 : 318, A = rose ? 180 : 52, Hc = plan ? 0 : H;
    g.strokeStyle = NDC.w; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2 - A * D2R, -Math.PI / 2 + A * D2R); g.stroke();
    for (let d = -A; d < A || (A < 180 && d <= A); d += 5) {
      const h = (Hc + d + 360) % 360, a = d * D2R, s = Math.sin(a), co = Math.cos(a), l = h % 10 ? 10 : 20;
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
    TN(g, String(rng / 2), cx - (R / 2) * Math.sin(A * D2R) - 16, cy - (R / 2) * Math.cos(A * D2R), 22, NDC.c);
    TN(g, String(rng), cx - R * Math.sin(A * D2R) + 4, cy - R * Math.cos(A * D2R) + 30, 22, NDC.c);
    /* 5 · flight plan: runway box, green legs, star waypoints */
    const sc = R / rng, P = plan ? (e, n) => [cx + (e - ax) * sc, cy - n * sc] : (e, n) => [cx + (-n) * sc, cy - (e - ax) * sc];
    g.save(); g.beginPath(); g.arc(cx, cy, R - 2, 0, Math.PI * 2); if (!rose) g.rect(0, cy, 512, 512 - cy); g.clip();
    { const a = P(0, 0.12), b = P(1.3, -0.12); g.strokeStyle = NDC.w; g.lineWidth = 2.4; g.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); TN(g, 'RW09', a[0] + 14, (a[1] + b[1]) / 2, 20, NDC.w, 'left'); }
    g.strokeStyle = NDC.g; g.lineWidth = 3; g.beginPath();
    PLAN.forEach((p, i) => { const q = P(p[1], p[2]); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke();
    PLAN.slice(1).forEach((p) => { const q = P(p[1], p[2]); star(g, q[0], q[1], 12, NDC.w); TN(g, p[0], q[0] + 18, q[1] - 2, 22, p === nx ? NDC.w : NDC.g, 'left'); });
    /* EFIS overlays (made-up beacons and fixes): CSTR altitude constraints, WPT other fixes, VOR.D, NDB, ARPT */
    if (c['cstr' + sd]) PLAN.slice(1).forEach((p, i) => { const q = P(p[1], p[2]); TN(g, ['3000', 'FL070', 'FL100'][i] || '', q[0] + 18, q[1] + 20, 18, NDC.m, 'left'); });
    if (c['wpt' + sd]) ND_WPT.forEach(([n, e, no]) => { const q = P(e, no); g.strokeStyle = NDC.m; g.lineWidth = 2; g.strokeRect(q[0] - 6, q[1] - 6, 12, 12); TN(g, n, q[0] + 12, q[1], 18, NDC.m, 'left'); });
    if (c['vord' + sd]) ND_VOR.forEach(([n, e, no]) => { const q = P(e, no); g.strokeStyle = NDC.m; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](q[0] + 9 * Math.cos(a), q[1] + 9 * Math.sin(a)); } g.closePath(); g.stroke(); TN(g, n, q[0] + 14, q[1], 18, NDC.m, 'left'); });
    if (c['ndb' + sd]) ND_NDB.forEach(([n, e, no]) => { const q = P(e, no); g.fillStyle = NDC.m; g.beginPath(); g.moveTo(q[0], q[1] - 9); g.lineTo(q[0] - 8, q[1] + 6); g.lineTo(q[0] + 8, q[1] + 6); g.closePath(); g.fill(); TN(g, n, q[0] + 12, q[1], 18, NDC.m, 'left'); });
    if (c['arpt' + sd]) ND_APT.forEach(([n, e, no]) => { const q = P(e, no); star(g, q[0], q[1], 13, NDC.m); TN(g, n, q[0] + 16, q[1] + 16, 18, NDC.m, 'left'); });
    if (c.wxSys != null && c.wxSys !== 1 && c.wxMode !== 3 && !plan) {   /* weather radar returns: made-up cells ahead, stronger at the core */
      ND_WX.forEach(([e, n, r]) => { const q = P(ax + e, n), k = r * sc; [[1, '#00C040'], [0.62, '#E8D800'], [0.3, '#E0302A']].forEach(([f, col]) => { g.globalAlpha = 0.55; g.fillStyle = col; g.beginPath(); g.ellipse(q[0], q[1], k * f * 1.3, k * f, 0.4, 0, 7); g.fill(); }); g.globalAlpha = 1; });
      if (c.wxMode === 1 || c.wxMode === 2) ND_WX.forEach(([e, n, r]) => { const q = P(ax + e, n); g.fillStyle = '#FF55FF'; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(q[0] + r * sc * 0.4, q[1], r * sc * 0.35, r * sc * 0.25, 0, 0, 7); g.fill(); g.globalAlpha = 1; });
    }
    if (md === 0 || md === 1) {   /* ROSE LS / VOR: course needle through the centre, deviation dots */
      const col = md ? NDC.c : NDC.m; g.save(); g.translate(cx, cy); g.rotate((90 - H) * D2R);
      L2(g, 0, -R + 20, 0, -60, col, 4); L2(g, 0, 60, 0, R - 20, col, 4); L2(g, 0, -40, 0, 40, col, 4);
      [-2, -1, 1, 2].forEach((k) => { g.strokeStyle = NDC.w; g.lineWidth = 2; g.beginPath(); g.arc(k * 36, 0, 5, 0, 7); g.stroke(); });
      g.restore(); TN(g, md ? 'VOR1 113.70' : 'ILS1 109.30', 256, 54, 20, col); TN(g, 'CRS 090°', 256, 78, 20, NDC.c);
    }
    g.restore();
    /* aircraft symbol (fixed, bottom centre in ARC mode) */
    g.strokeStyle = NDC.y; g.lineWidth = 5; g.lineCap = 'round';
    g.save(); g.translate(cx, cy); if (plan) g.rotate(Math.PI / 2);
    L2(g, 0, -26, 0, 22, NDC.y, 5); L2(g, -26, -8, 26, -8, NDC.y, 5); L2(g, -10, 18, 10, 18, NDC.y, 5); g.restore();
    g.lineCap = 'butt';
    /* 6 · bottom: VOR / ADF and system messages */
    const n1 = ['ADF1', '', 'VOR1'][c['nav1' + sd] == null ? 2 : c['nav1' + sd]], n2 = ['ADF2', '', 'VOR2'][c['nav2' + sd] == null ? 0 : c['nav2' + sd]];
    if (n1) { TN(g, n1, 12, 474, 20, n1[0] === 'A' ? NDC.g : NDC.w, 'left'); TN(g, '---', 12, 498, 20, NDC.g, 'left'); }
    if (n2) { TN(g, n2, 500, 474, 20, n2[0] === 'A' ? NDC.g : NDC.w, 'right'); TN(g, '---', 500, 498, 20, NDC.g, 'right'); }
    if (c.wxSys != null && c.wxSys !== 1) TN(g, ['WXR', '', 'WXR'][c.wxSys] + ' ' + CTL_BY.wxTilt.pos[c.wxTilt], 256, 470, 18, NDC.c);
    if (c[side ? 'terrR' : 'terrL'] && c.gTerr) TN(g, 'TERR', 500, 446, 20, NDC.c, 'right');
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

  /* ---------- SD system pages chosen on the ECAM control panel (simplified schematics drawn here; numbers rounded) ---------- */
  const SD_PAGES = ['ENGINE', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'STATUS'];
  const engRun = (S, i) => S.eng[i].phase === 'run';
  const valve = (g, x, y, open, ok) => { g.strokeStyle = ok === false ? COL.a : COL.g; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); if (open) L2(g, x, y - 7, x, y + 7, ok === false ? COL.a : COL.g, 1.6); else L2(g, x - 7, y, x + 7, y, ok === false ? COL.a : COL.g, 1.6); };
  const boxT = (g, x, y, w, h, s, col) => { g.strokeStyle = COL.w; g.lineWidth = 1.2; g.strokeRect(x, y, w, h); if (s) T2(g, s, x + w / 2, y + h / 2, 10, col || COL.w); };
  const SD_DRAW = {
    BLEED(g, S) {
      const c = S.c;
      [0, 1].forEach((i) => {
        const x = i ? 190 : 66, on = engRun(S, i) && c[i ? 'eb2' : 'eb1'];
        T2(g, String(i + 1), x, 210, 12, COL.w); valve(g, x, 182, on, c[i ? 'eb2' : 'eb1'] ? undefined : false);
        T2(g, on ? '42' : 'XX', x, 156, 11, on ? COL.g : COL.a); T2(g, 'PSI', x + 22, 156, 8, COL.b);
        L2(g, x, 175, x, 120, on ? COL.g : COL.d, 1.6);
        boxT(g, x - 22, 82, 44, 22, 'PACK ' + (i + 1), c['pack' + (i + 1)] ? COL.w : COL.a);
        valve(g, x, 112, c['pack' + (i + 1)] && (on || bleed(S)));
      });
      L2(g, 66, 132, 190, 132, COL.g, 1.4); valve(g, 128, 132, c.xbleed === 2 || (c.xbleed === 1 && bleed(S)));
      T2(g, 'X BLEED', 128, 148, 8, COL.w);
      T2(g, 'APU', 128, 196, 10, COL.w); valve(g, 128, 176, bleed(S)); L2(g, 128, 169, 128, 139, bleed(S) ? COL.g : COL.d, 1.4);
      T2(g, 'RAM AIR', 128, 62, 9, COL.w); valve(g, 128, 76, !!c.ram);
    },
    PRESS(g, S) {
      const alt = Math.round(S.alt * 3.281), cab = Math.round(Math.min(alt, 8000) * 0.18 / 50) * 50, dp = (alt * 0.00022).toFixed(1);
      T2(g, 'ΔP', 50, 56, 11, COL.w); dial(g, 50, 96, 26, dp / 9, 8.6 / 9, dp, '', false); T2(g, 'PSI', 50, 140, 8, COL.b);
      T2(g, 'V/S', 128, 56, 11, COL.w); dial(g, 128, 96, 26, 0.5 + clamp(S.vs * 0.2, -0.4, 0.4), 0.95, String(Math.round(S.vs * 60 * 0.15 / 50) * 50), '', false); T2(g, 'FT/MIN', 128, 140, 8, COL.b);
      T2(g, 'CAB ALT', 206, 56, 11, COL.w); dial(g, 206, 96, 26, cab / 10000, 0.88, String(cab), '', false); T2(g, 'FT', 206, 140, 8, COL.b);
      T2(g, S.c.cpMode ? 'MAN' : 'SYS 1', 128, 168, 11, S.c.cpMode ? COL.a : COL.g);
      T2(g, 'LDG ELEV ' + (S.c.ldgElev ? 'MAN' : 'AUTO'), 128, 188, 10, COL.g); if (S.c.ditch) T2(g, 'DITCHING', 128, 206, 11, COL.a);
      boxT(g, 30, 196, 40, 18, S.c.pack1 ? 'PACK 1' : '', COL.g); boxT(g, 186, 196, 40, 18, S.c.pack2 ? 'PACK 2' : '', COL.g);
    },
    ELEC(g, S) {
      const c = S.c, ac = acOn(S);
      [['BAT 1', 'bat1', 40], ['BAT 2', 'bat2', 216]].forEach(([n, k, x]) => { boxT(g, x - 28, 38, 56, 34); T2(g, n, x, 46, 10, COL.w); T2(g, c[k] ? '28 V  2 A' : 'OFF', x, 62, 10, c[k] ? COL.g : COL.w); });
      boxT(g, 92, 40, 72, 20, 'DC BAT', dcOn(S) ? COL.g : COL.a);
      [['DC 1', 50], ['DC ESS', 128], ['DC 2', 206]].forEach(([n, x]) => boxT(g, x - 30, 92, 60, 18, n, dcOn(S) && (ac || n === 'DC ESS') ? COL.g : COL.a));
      [['AC 1', 50], ['AC ESS', 128], ['AC 2', 206]].forEach(([n, x]) => boxT(g, x - 30, 126, 60, 18, n, ac ? COL.g : COL.a));
      [[0, 'GEN 1', 'gen1', 40], [1, 'GEN 2', 'gen2', 216]].forEach(([i, n, k, x]) => { boxT(g, x - 28, 168, 56, 48); const on = engRun(S, i) && c[k]; T2(g, n, x, 178, 10, c[k] ? COL.w : COL.a); T2(g, on ? '115 V' : 'XX', x, 194, 10, on ? COL.g : COL.a); T2(g, on ? '400 HZ' : '', x, 208, 10, COL.g); });
      boxT(g, 100, 168, 56, 48); T2(g, 'APU GEN', 128, 178, 10, COL.w); T2(g, S.apuAv && c.apuG ? '115 V' : 'XX', 128, 194, 10, S.apuAv && c.apuG ? COL.g : COL.a);
      T2(g, c.extPwr ? 'EXT PWR' : '', 128, 154, 9, COL.g); if (!c.busTie) T2(g, 'BUS TIE OFF', 128, 222, 9, COL.a);
    },
    HYD(g, S) {
      const c = S.c, ptu = c.hPtu && (engRun(S, 0) || engRun(S, 1));
      const sys = [['GREEN', (engRun(S, 0) && c.hG) || (ptu && engRun(S, 1) && c.hY2)], ['BLUE', c.hB && (engRun(S, 0) || engRun(S, 1))], ['YELLOW', (engRun(S, 1) && c.hY2) || (c.hY && acOn(S)) || (ptu && engRun(S, 0) && c.hG)]];
      sys.forEach(([n, on], i) => {
        const x = 48 + i * 80; T2(g, n, x, 44, 11, on ? COL.w : COL.a); T2(g, on ? '3000' : '0', x, 64, 13, on ? COL.g : COL.a);
        L2(g, x, 74, x, 170, on ? COL.g : COL.a, 2); g.strokeStyle = on ? COL.g : COL.a; g.strokeRect(x - 10, 176, 20, 34);
        g.fillStyle = on ? COL.g : COL.a; g.fillRect(x - 9, 180, 18, 26);
      });
      T2(g, 'PTU', 128, 120, 10, COL.w); L2(g, 64, 130, 192, 130, ptu ? COL.g : COL.d, 1.2);
      T2(g, 'ELEC', 208, 100, 9, c.hY ? COL.g : COL.w); T2(g, 'RAT', 128, 154, 9, COL.w);
    },
    FUEL(g, S) {
      const c = S.c, used = S.eng.reduce((a, E) => a + (E.ff || 0), 0), fob = Math.max(0, 12400 - Math.round(used));
      T2(g, 'F.USED', 128, 40, 10, COL.w); T2(g, '0 KG', 128, 54, 11, COL.g);
      [['L', 40, 'pL1', 'pL2', 4200], ['CTR', 128, 'pC1', 'pC2', 4000], ['R', 216, 'pR1', 'pR2', 4200]].forEach(([n, x, a, b, kg]) => {
        g.strokeStyle = COL.w; g.lineWidth = 1.2; g.strokeRect(x - 34, 120, 68, 50); T2(g, n, x, 132, 10, COL.w); T2(g, String(kg), x, 154, 13, COL.g);
        [a, b].forEach((k, j) => { const on = c[k] && dcOn(S); L2(g, x - 10 + j * 20, 110, x - 10 + j * 20, 120, on ? COL.g : COL.a, 2); });
      });
      L2(g, 40, 98, 216, 98, c.xfeed ? COL.g : COL.d, 1.4); valve(g, 128, 98, !!c.xfeed); T2(g, 'X FEED', 128, 84, 8, COL.w);
      T2(g, c.fMode ? 'MAN' : 'AUTO', 128, 182, 9, c.fMode ? COL.a : COL.g);
      T2(g, 'FOB', 60, 204, 11, COL.w); T2(g, fob + ' KG', 170, 204, 13, COL.g, 'right');
    },
    COND(g, S) {
      const c = S.c, on = (c.pack1 || c.pack2) && (bleed(S) || engRun(S, 0) || engRun(S, 1));
      g.strokeStyle = COL.w; g.lineWidth = 1.2; g.beginPath(); g.moveTo(20, 120); g.lineTo(40, 70); g.lineTo(236, 70); g.lineTo(236, 120); g.closePath(); g.stroke();
      [['CKPT', 62, 'tCk'], ['FWD', 128, 'tFw'], ['AFT', 196, 'tAf']].forEach(([n, x, k]) => { T2(g, n, x, 84, 10, COL.w); T2(g, on ? String(18 + 3 * c[k]) : 'XX', x, 104, 13, on ? COL.g : COL.a); });
      T2(g, 'HOT AIR', 128, 150, 10, COL.w); valve(g, 128, 170, c.hotAir && on);
      T2(g, '°C', 236, 50, 9, COL.b); T2(g, 'TEMP', 40, 50, 9, COL.w);
    },
    DOOR(g, S) {
      g.strokeStyle = COL.w; g.lineWidth = 1.4; g.beginPath(); g.moveTo(128, 30); g.quadraticCurveTo(162, 40, 162, 80); g.lineTo(162, 210); g.lineTo(94, 210); g.lineTo(94, 80); g.quadraticCurveTo(94, 40, 128, 30); g.stroke();
      [[98, 70], [158, 70], [98, 120], [158, 120], [98, 150], [158, 150], [98, 196], [158, 196]].forEach(([x, y]) => { g.fillStyle = COL.g; g.fillRect(x - 3, y - 6, 6, 12); });
      [['CABIN', 70], ['EMER EXIT', 135], ['CABIN', 196]].forEach(([n, y]) => { T2(g, n, 52, y, 9, COL.w); T2(g, n, 204, y, 9, COL.w); });
      T2(g, 'CARGO', 128, 102, 9, COL.w); T2(g, 'CARGO', 128, 176, 9, COL.w);
      T2(g, 'ALL DOORS CLOSED', 128, 226 - 8, 9, COL.g);
    },
    WHEEL(g, S) {
      const up = S.gearUp, c = S.c;
      [[128, 60], [64, 150], [192, 150]].forEach(([x, y], i) => {
        g.fillStyle = up ? '#000' : COL.g; g.strokeStyle = up ? COL.w : COL.g; g.beginPath(); g.moveTo(x - 12, y - 8); g.lineTo(x + 12, y - 8); g.lineTo(x, y + 8); g.closePath(); g.fill(); g.stroke();
        if (i) { [-20, 20].forEach((dx) => { g.strokeStyle = COL.w; g.strokeRect(x + dx - 9, y + 20, 18, 34); T2(g, String(60 + Math.round(S.v * 0.6) - (c.brkFan ? 15 : 0)), x + dx, y + 64, 10, COL.g); }); }
      });
      T2(g, 'BRAKES', 128, 172, 10, COL.w); T2(g, '°C', 128, 214, 9, COL.b);
      if (c.park) T2(g, 'PARK BRK', 128, 110, 11, COL.g); T2(g, 'AUTO BRK', 128, 128, 9, COL.w);
      T2(g, c.hY || engRun(S, 1) ? 'ACCU PRESS' : 'NORM BRK', 128, 92, 9, COL.g);
    },
    'F/CTL'(g, S) {
      const c = S.c, st = S.stk || { x: 0, y: 0 };
      [['ELAC', ['elac1', 'elac2'], 60, 44], ['SEC', ['sec1', 'sec2', 'sec3'], 196, 44]].forEach(([n, ks, x, y]) => { T2(g, n, x, y, 10, COL.w); ks.forEach((k, i) => { g.strokeStyle = c[k] ? COL.g : COL.a; g.strokeRect(x - 24 + i * 20, y + 10, 16, 16); T2(g, String(i + 1), x - 16 + i * 20, y + 18, 10, c[k] ? COL.g : COL.a); }); });
      g.strokeStyle = COL.w; g.lineWidth = 1.4; g.beginPath(); g.moveTo(20, 120); g.lineTo(236, 120); g.stroke();
      [[40, -st.x], [216, st.x]].forEach(([x, d]) => { L2(g, x - 16, 120, x + 16, 120 + d * 18, COL.g, 3); });
      T2(g, 'AIL', 128, 108, 9, COL.w); T2(g, 'SPD BRK', 128, 140, 9, COL.w);
      T2(g, 'ELEV', 128, 182, 9, COL.w); L2(g, 96, 196, 160, 196 + st.y * 14, COL.g, 3);
      T2(g, 'PITCH TRIM ' + (S.ths || 0).toFixed(1) + '°', 128, 214, 9, COL.g); T2(g, 'RUD', 40, 200, 9, COL.w);
      L2(g, 14, 214, 66, 214, COL.w, 1); const rx = 40 + clamp((S.ped || 0) * 22 + (S.rudT || 0) * 0.5, -26, 26); L2(g, rx, 207, rx, 221, COL.g, 3);
    }
  };
  function drawSD(g, S) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    const c = S.c, start = S.eng.some((E) => E.phase === 'start') || c.mode === 2;
    const both = S.eng[0].phase === 'run' && S.eng[1].phase === 'run';
    const page = S.sdSel || (start ? 'ENGINE' : c.apuM && !both ? 'APU' : 'STATUS');
    T2(g, page, 128, 16, 14, COL.w); L2(g, 128 - page.length * 5, 25, 128 + page.length * 5, 25, COL.w, 1.2);
    if (SD_DRAW[page]) SD_DRAW[page](g, S);
    else if (page === 'APU') {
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

  /* ---------- sound ----------
     Controls: synthesized here with Web Audio. Every kind of control has its own recipe (filtered-noise transients + resonant
     tones), pre-rendered once (OfflineAudioContext) in 3 slightly different takes and played from a small voice pool with a
     little random pitch (±1.5 %) and level (±10 %), so repeated presses never sound robotic. On and off differ.
     Engines: a real turbofan recording is the base. engine audio: Freesound 322178 "F16 fighter jet start up" by ikbenraar,
     CC0 1.0 (audio/engine-start-idle.mp3, 59.8 s), fetched only once sound is on and the cockpit is in view. Segments measured
     from its RMS / high-band envelope: 0–10 s starter, 10–12.5 s ignition, ~12.5–14 s light-off, 14–18 s spool to idle,
     18–54 s steady idle (the loop is cut from 24–48 s with an equal-power cross-fade), 54–60 s fade. Each engine plays its own
     copy panned left / right, its rate following N2; a synthesized roar (low-passed noise, cut-off rising with N1, soft
     saturation) adds the thrust; if the file cannot load, a fully synthesized engine stands in. Everything outside is heard
     through the hull: low-shelf lift, high-shelf cut, low-pass ~4.5 kHz and a short generated room. Alert tones are our own. */
  /* event: n = noise (filter type, centre f, q) or o = oscillator wave (f -> f2); g peak, a attack, d decay (time constant), t start, len hold */
  const SFX = {
    /* lit push-button (overhead): plastic thock, faint spring tail; release (off) a little lower and softer */
    korry: [{ t: 0, n: 'bandpass', f: 900, q: 3, g: 0.75, a: 0.002, d: 0.01 }, { t: 0, o: 'sine', f: 900, f2: 720, g: 0.25, d: 0.02 }, { t: 0.07, n: 'bandpass', f: 2200, q: 4, g: 0.18, d: 0.004 }, { t: 0.075, o: 'sine', f: 1900, g: 0.035, d: 0.05 }],
    gsPb: [{ t: 0, n: 'bandpass', f: 900, q: 3, g: 0.75, a: 0.002, d: 0.01 }, { t: 0, o: 'sine', f: 900, f2: 720, g: 0.25, d: 0.02 }, { t: 0.07, n: 'bandpass', f: 2200, q: 4, g: 0.18, d: 0.004 }, { t: 0.075, o: 'sine', f: 1900, g: 0.035, d: 0.05 }],
    fcuPb: [{ t: 0, n: 'bandpass', f: 2000, q: 2.5, g: 0.55, d: 0.006 }, { t: 0, o: 'sine', f: 1150, g: 0.06, d: 0.012 }],
    korryOff: [{ t: 0, n: 'bandpass', f: 760, q: 3, g: 0.55, a: 0.002, d: 0.011 }, { t: 0, o: 'sine', f: 780, f2: 620, g: 0.2, d: 0.02 }, { t: 0.06, n: 'bandpass', f: 1900, q: 4, g: 0.12, d: 0.004 }],
    /* toggle switch: two-stage metallic snap (pull-up, then throw) with a ~180 Hz thunk */
    toggle: [{ t: 0, n: 'bandpass', f: 3800, q: 4, g: 0.3, d: 0.003 }, { t: 0.045, n: 'highpass', f: 4500, q: 0.7, g: 0.9, a: 0.0005, d: 0.004 }, { t: 0.045, o: 'sine', f: 180, f2: 140, g: 0.55, d: 0.025 }, { t: 0.046, o: 'sine', f: 4700, g: 0.05, d: 0.05 }],
    toggleOff: [{ t: 0, n: 'bandpass', f: 3300, q: 4, g: 0.25, d: 0.003 }, { t: 0.04, n: 'highpass', f: 4000, q: 0.7, g: 0.7, a: 0.0005, d: 0.004 }, { t: 0.04, o: 'sine', f: 158, f2: 125, g: 0.5, d: 0.025 }],
    /* ENG MASTER: lift the lever over its lock, then a heavy drop */
    master: [{ t: 0, n: 'bandpass', f: 1500, q: 3, g: 0.4, d: 0.006 }, { t: 0.02, n: 'bandpass', f: 600, q: 1, g: 0.12, a: 0.04, d: 0.05 }, { t: 0.17, o: 'sine', f: 120, f2: 80, g: 0.9, d: 0.05 }, { t: 0.17, n: 'lowpass', f: 500, q: 1, g: 0.8, d: 0.03 }, { t: 0.17, n: 'bandpass', f: 2600, q: 3, g: 0.3, d: 0.005 }],
    masterOff: [{ t: 0, n: 'bandpass', f: 1350, q: 3, g: 0.35, d: 0.006 }, { t: 0.13, o: 'sine', f: 105, f2: 72, g: 0.8, d: 0.05 }, { t: 0.13, n: 'lowpass', f: 450, q: 1, g: 0.7, d: 0.03 }],
    /* red guard cover: hinge creak + light clack (open), clack + short creak (close) */
    guardOpen: [{ t: 0, o: 'sawtooth', f: 92, f2: 118, g: 0.05, a: 0.02, d: 0.04, len: 0.08 }, { t: 0.12, n: 'bandpass', f: 2200, q: 3, g: 0.55, d: 0.006 }],
    guardClose: [{ t: 0, n: 'bandpass', f: 1700, q: 3, g: 0.6, d: 0.007 }, { t: 0.01, o: 'sawtooth', f: 110, f2: 90, g: 0.035, a: 0.01, d: 0.03, len: 0.04 }],
    /* rotary selector (ENG MODE, IR modes, nav lights): chunky clunk */
    selector: [{ t: 0, n: 'bandpass', f: 1200, q: 2, g: 0.8, d: 0.008 }, { t: 0, o: 'sine', f: 260, f2: 200, g: 0.4, d: 0.03 }, { t: 0.012, n: 'bandpass', f: 3200, q: 3, g: 0.3, d: 0.003 }],
    /* knob detent (FCU SPD/HDG/ALT/V/S, BARO, brightness): tiny ratchet tick; knob push / pull: deeper clicks */
    enc: [{ t: 0, n: 'bandpass', f: 5200, q: 6, g: 0.35, a: 0.0005, d: 0.0018 }, { t: 0.004, n: 'bandpass', f: 3600, q: 5, g: 0.15, d: 0.0015 }],
    fcuPush: [{ t: 0, n: 'bandpass', f: 1300, q: 2, g: 0.7, d: 0.008 }, { t: 0, o: 'sine', f: 520, f2: 400, g: 0.25, d: 0.02 }],
    fcuPull: [{ t: 0, n: 'lowpass', f: 700, q: 1, g: 0.7, d: 0.012 }, { t: 0, o: 'sine', f: 330, f2: 240, g: 0.35, d: 0.03 }, { t: 0.03, n: 'bandpass', f: 2400, q: 3, g: 0.2, d: 0.004 }],
    /* thrust levers: deep detent clunk (the friction slide runs live); reverse latch: metallic latch */
    thrDet: [{ t: 0, o: 'sine', f: 190, f2: 130, g: 0.7, d: 0.035 }, { t: 0, n: 'lowpass', f: 480, q: 1, g: 0.6, d: 0.02 }, { t: 0, n: 'bandpass', f: 2100, q: 2, g: 0.22, d: 0.005 }],
    latch: [{ t: 0, n: 'bandpass', f: 2600, q: 3, g: 0.7, d: 0.006 }, { t: 0, o: 'sine', f: 1300, g: 0.16, d: 0.06 }, { t: 0.05, n: 'bandpass', f: 1500, q: 2, g: 0.45, d: 0.006 }],
    /* flap lever: lift click, then a lower, longer clunk than the thrust levers */
    flapLift: [{ t: 0, n: 'bandpass', f: 2200, q: 3, g: 0.5, d: 0.005 }, { t: 0.01, n: 'bandpass', f: 700, q: 1, g: 0.15, a: 0.02, d: 0.05 }],
    flapDet: [{ t: 0, o: 'sine', f: 150, f2: 100, g: 0.85, d: 0.06 }, { t: 0, n: 'lowpass', f: 350, q: 1, g: 0.75, d: 0.035 }, { t: 0, n: 'bandpass', f: 1500, q: 2, g: 0.3, d: 0.007 }],
    /* speed brake: its own ratchet */
    sbRatchet: [0, 0.025, 0.05].map((t) => ({ t, n: 'bandpass', f: 3000, q: 4, g: 0.5, d: 0.003 })).concat([{ t: 0.085, n: 'bandpass', f: 1600, q: 2, g: 0.7, d: 0.008 }, { t: 0.085, o: 'sine', f: 420, g: 0.15, d: 0.02 }]),
    /* pitch trim wheel clack, rudder trim knob tick */
    trimWhl: [{ t: 0, n: 'bandpass', f: 1800, q: 4, g: 0.45, d: 0.004 }, { t: 0, o: 'sine', f: 900, g: 0.06, d: 0.01 }],
    rudTick: [{ t: 0, n: 'bandpass', f: 2600, q: 8, g: 0.4, d: 0.003 }, { t: 0, o: 'sine', f: 1250, g: 0.08, d: 0.012 }],
    /* gear lever: pull click and big thunk; then (in the air) hydraulic motor + door thumps */
    gearPull: [{ t: 0, n: 'bandpass', f: 2000, q: 3, g: 0.5, d: 0.005 }, { t: 0.13, o: 'sine', f: 115, f2: 80, g: 0.95, d: 0.07 }, { t: 0.13, n: 'lowpass', f: 300, q: 1, g: 0.75, d: 0.05 }],
    gearMotor: [{ t: 0, n: 'bandpass', f: 380, q: 2, g: 0.22, a: 0.3, d: 1.2, len: 2.7 }, { t: 0, o: 'sawtooth', f: 132, f2: 150, g: 0.035, a: 0.3, d: 1.2, len: 2.7 },
      { t: 1.15, o: 'sine', f: 85, f2: 60, g: 0.8, d: 0.08 }, { t: 1.15, n: 'lowpass', f: 250, q: 1, g: 0.6, d: 0.06 }, { t: 2.85, o: 'sine', f: 75, f2: 55, g: 0.9, d: 0.1 }, { t: 2.85, n: 'lowpass', f: 220, q: 1, g: 0.6, d: 0.08 }],
    /* parking brake: pull-and-turn clunk + hydraulic hiss */
    park: [{ t: 0, n: 'bandpass', f: 1100, q: 2, g: 0.3, d: 0.006 }, { t: 0.08, o: 'sine', f: 145, f2: 100, g: 0.8, d: 0.06 }, { t: 0.08, n: 'lowpass', f: 500, q: 1, g: 0.7, d: 0.04 }, { t: 0.2, n: 'bandpass', f: 6000, q: 0.7, g: 0.22, a: 0.02, d: 0.3 }],
    /* sidestick: faint spring; its take-over push-button: its own click */
    stick: [{ t: 0, n: 'lowpass', f: 300, q: 0.8, g: 0.14, a: 0.02, d: 0.12 }, { t: 0, o: 'sine', f: 520, f2: 640, g: 0.012, a: 0.03, d: 0.1 }],
    prio: [{ t: 0, n: 'bandpass', f: 2000, q: 2, g: 0.5, d: 0.005 }, { t: 0.04, n: 'bandpass', f: 2800, q: 3, g: 0.2, d: 0.003 }],
    /* keys: MCDU rubber tap (CLR a little different), radio / ATC key, ECAM key, EFIS key, master warning / caution button */
    key: [{ t: 0, n: 'lowpass', f: 900, q: 0.7, g: 0.5, a: 0.002, d: 0.008 }, { t: 0, o: 'sine', f: 230, f2: 180, g: 0.14, d: 0.012 }],
    keyClr: [{ t: 0, n: 'lowpass', f: 700, q: 0.7, g: 0.55, a: 0.002, d: 0.012 }, { t: 0, o: 'sine', f: 190, f2: 150, g: 0.16, d: 0.015 }],
    rmpKey: [{ t: 0, n: 'bandpass', f: 3600, q: 3, g: 0.6, d: 0.0035 }, { t: 0, o: 'sine', f: 2100, g: 0.05, d: 0.006 }],
    ecpKey: [{ t: 0, n: 'bandpass', f: 2400, q: 2.5, g: 0.55, d: 0.005 }, { t: 0, o: 'sine', f: 1400, g: 0.06, d: 0.01 }],
    efisKey: [{ t: 0, n: 'bandpass', f: 1800, q: 3, g: 0.55, d: 0.006 }, { t: 0, o: 'sine', f: 1100, f2: 950, g: 0.08, d: 0.012 }],
    mwPb: [{ t: 0, n: 'bandpass', f: 1100, q: 1.5, g: 0.7, d: 0.012 }, { t: 0, o: 'sine', f: 640, f2: 520, g: 0.25, d: 0.02 }],
    fire: [{ t: 0, o: 'sine', f: 110, f2: 75, g: 1, d: 0.09 }, { t: 0, n: 'lowpass', f: 600, q: 1, g: 0.9, d: 0.06 }, { t: 0, n: 'bandpass', f: 2500, q: 2, g: 0.3, d: 0.008 }],
    door: [{ t: 0, o: 'sawtooth', f: 118, g: 0.06, a: 0.01, d: 0.25, len: 0.35 }, { t: 0.36, n: 'bandpass', f: 1400, q: 2, g: 0.6, d: 0.01 }],
    printer: [{ t: 0, o: 'square', f: 210, g: 0.02, a: 0.01, d: 0.05, len: 0.7 }].concat([0.1, 0.25, 0.4, 0.55].map((t) => ({ t, n: 'bandpass', f: 3000, q: 3, g: 0.2, d: 0.004 }))),
    /* engine start: igniter snap, light-off whump (synthesized, played on top of the recording) */
    ign: [{ t: 0, n: 'highpass', f: 5000, q: 0.7, g: 0.6, a: 0.0003, d: 0.0025 }, { t: 0, n: 'bandpass', f: 1800, q: 2, g: 0.25, d: 0.004 }],
    whump: [{ t: 0, o: 'sine', f: 70, f2: 45, g: 1, a: 0.03, d: 0.25 }, { t: 0, n: 'lowpass', f: 220, q: 0.7, g: 0.9, a: 0.05, d: 0.3 }],
    /* alerts: original tones, kept gentle */
    warn: [{ t: 0, o: 'triangle', f: 880, g: 0.28, a: 0.005, d: 0.22 }, { t: 0, o: 'sine', f: 1320, g: 0.16, a: 0.005, d: 0.2 }],
    caut: [{ t: 0, o: 'sine', f: 660, g: 0.3, a: 0.004, d: 0.45 }, { t: 0, o: 'sine', f: 990, g: 0.14, a: 0.004, d: 0.4 }],
    apdisc: [523, 659, 784, 659, 523, 659, 784, 1047].map((f, i) => ({ t: i * 0.11, o: 'triangle', f, g: 0.22, a: 0.004, d: 0.06 })),
    alt: [523, 659, 784].map((f) => ({ t: 0, o: 'sine', f, g: 0.13, a: 0.02, d: 0.55 })),
    /* step done (navigator): soft two-note cue, unlike any control or alert */
    stepDone: [{ t: 0, o: 'sine', f: 988, g: 0.12, a: 0.006, d: 0.12 }, { t: 0.11, o: 'sine', f: 1319, g: 0.11, a: 0.006, d: 0.2 }, { t: 0.11, o: 'sine', f: 2638, g: 0.015, a: 0.006, d: 0.12 }],
    /* stand-in for the IR selector clip */
    irSel: [{ t: 0, n: 'bandpass', f: 1500, q: 2, g: 0.7, d: 0.006 }, { t: 0, o: 'sine', f: 330, f2: 260, g: 0.3, d: 0.025 }]
  };
  /* which sound each control makes: [on / forward, off / back]. No generic fallback: a control without a sound is reported. */
  const SND_KIND = { pb: ['korry', 'korryOff'], tg: ['toggle', 'toggleOff'], kn: ['selector'], fk: ['fcuPush', 'fcuPull'], vx: ['latch'], pk: ['park'], whl: ['trimWhl'], rk: ['rudTick'] };
  const SND_ID = { m1: ['master', 'masterOff'], m2: ['master', 'masterOff'], thr: ['thrDet'], flap: ['flapDet'], splr: ['sbRatchet'], gear: ['gearPull'], ir1: ['irSel'], ir2: ['irSel'], ir3: ['irSel'] };
  /* recorded control sounds (audio/sfx/*.wav, single takes cut from Freesound CC0 1.0 recordings: ids 879759, 700985,
     637863, 512502, 877301, 643563, 788043, 188194, 815493, 556633, 818295, 588466, 609534, 378085). Each sound key plays one
     clip family (random take, ±3 % pitch, ±10 % level); the same family is never used by two kinds of control. The synthesized
     recipes above stay as the fallback if the clips cannot load, and for the few events with no recording (alerts, igniter). */
  const CLIP_OF = {
    korry: ['korry', 2, 1], gsPb: ['korry', 2, 0.8], fcuPb: ['pkey', 1, 0.86], korryOff: ['korryOff', 2, 1], toggle: ['toggle-on', 0, 1], toggleOff: ['toggle-off', 0, 1], master: ['master', 2, 0.85], masterOff: ['master', 2, 0.75],
    irSel: ['irSel', 3, 1], selector: ['selector', 2, 1], enc: ['enc', 3, 1], rudTick: ['rud', 3, 1], fcuPush: ['fcuPush', 2, 1], fcuPull: ['fcuPull', 2, 0.9],
    thrDet: ['thrDet', 3, 0.8], latch: ['latch', 1, 1], flapDet: ['flapDet', 1, 0.95], gearPull: ['gear', 1, 0.62], park: ['park', 1, 1], sbRatchet: ['sb', 2, 1],
    trimWhl: ['trim', 3, 1], key: ['key', 3, 1], keyClr: ['keyClr', 1, 1], ecpKey: ['pkey', 1, 1], efisKey: ['pkey', 1, 1.15], rmpKey: ['pkey', 1, 1.32]
  };
  function sndKey(d, v) {
    const s = d.snd || SND_ID[d.id] || SND_KIND[d.k];
    if (!s) return null;
    if (d.k === 'fk') return v === 1 && d.id !== 'alt' ? s[1] : s[0];
    return s[v || !s[1] ? 0 : 1] || s[0];
  }
  function sndMap() { return CTL.map((d) => [d.id, sndKey(d, 1), sndKey(d, 0)]); }
  /* sound is off by default; only a tap on the sound button turns it on (remembered on this device under a new key, so older test builds' "on" does not count) */
  const SND_LS = 'ms-ck-snd-v2';
  function sndPref() { try { return localStorage.getItem(SND_LS) === '1'; } catch (e) { return false; } }
  function setSndPref(on) { try { localStorage.setItem(SND_LS, on ? '1' : '0'); } catch (e) { /* private mode */ } }
  const ENG_URL = 'audio/engine-start-idle.mp3';
  const REC = { ign: 10, lit: 12.5, idle: 18, loop0: 24, loop1: 48, xf: 1.5 };
  /* where in the recording a start should be for a given N2 (our start curve is rate-matched to it) */
  const recAt = (n2) => n2 < 16 ? n2 / 16 * REC.ign : n2 < 19 ? REC.ign + (n2 - 16) / 3 * (REC.lit - REC.ign) : Math.min(REC.idle, REC.lit + (n2 - 19) / (IDLE_N2 - 23) * (REC.idle - REC.lit));
  function makeSound() {
    const AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AC) return null;
    const ctx = new AC(), sr = ctx.sampleRate;
    const flt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
    const gain = (v) => { const g = ctx.createGain(); g.gain.value = v || 0; return g; };
    const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };
    /* master: out → limiter → speakers */
    const out = gain(0), lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25;
    chain(out, lim, ctx.destination);
    /* hull: engines, APU and runway rumble are heard from inside */
    const hull = gain(1), ls = flt('lowshelf', 180, 0.7), hs = flt('highshelf', 3000, 0.7), lp = flt('lowpass', 4500, 0.5);
    ls.gain.value = 3; hs.gain.value = -5;
    chain(hull, ls, hs, lp, out);
    const room = ctx.createConvolver(), wet = gain(0.18);
    { const n = Math.round(sr * 0.32), ir = ctx.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2) * (i < sr * 0.004 ? 0 : 1); }
      room.buffer = ir; }
    chain(lp, room, wet, out);
    const sfxBus = gain(0.9); sfxBus.connect(out);
    const amb = gain(1); amb.connect(out);
    const nb = ctx.createBuffer(1, sr * 3, sr), w = nb.getChannelData(0);
    for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
    const noise = (off) => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.start(0, off || 0); return s; };
    const nz = noise(0);
    /* ambience: APU (whine + intake roar), packs, avionics fans, runway rumble */
    const apuO = osc('sine', 400), apuG = gain(); chain(apuO, apuG, hull);
    const apuNF = flt('bandpass', 900, 0.8), apuNG = gain(); chain(nz, apuNF, apuNG, hull);
    const rollF = flt('lowpass', 160, 0.8), rollG = gain(); chain(nz, rollF, rollG, hull);
    const packF = flt('bandpass', 2600, 0.5), packG = gain(); chain(nz, packF, packG, amb);
    const avF = flt('lowpass', 520, 0.7), avG = gain(); chain(nz, avF, avG, amb);
    const avO = osc('sine', 117), avOG = gain(); chain(avO, avOG, amb);
    /* thrust lever friction slide, gain follows lever speed */
    const slF = flt('bandpass', 700, 1.2), slG = gain(); chain(nz, slF, slG, sfxBus);
    /* soft saturation for the roar at high thrust */
    const sat = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; sat[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); }
    /* engines: each its own chain, panned left / right */
    const engs = [-0.6, 0.6].map((pan, i) => {
      const pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (pn) pn.pan.value = pan;
      const bus = gain(1); if (pn) chain(bus, pn, hull); else bus.connect(hull);
      const det = i ? 1.012 : 0.991, nzE = noise(0.7 + i * 1.1);
      const wh = osc('sine', 3000 * det), wh2 = osc('sine', 6000 * det), whG = gain(), wh2G = gain(0.3);
      chain(wh, whG, bus); chain(wh2, wh2G, whG);
      const fan = osc('sawtooth', 60 * det), fanF = flt('lowpass', 900, 0.8), fanG = gain(); chain(fan, fanF, fanG, bus);
      const rumF = flt('lowpass', 160, 0.7), rumG = gain(); chain(nzE, rumF, rumG, bus);
      const roarF = flt('lowpass', 400, 0.6), drive = gain(1), shp = ctx.createWaveShaper(), roarG = gain();
      shp.curve = sat; shp.oversample = '2x'; chain(nzE, roarF, drive, shp, roarG, bus);
      const st = osc('sawtooth', 300), stF = flt('bandpass', 800, 5), stG = gain(); chain(st, stF, stG, bus);
      const recG = gain(); recG.connect(bus);
      return { bus, det, wh, wh2, whG, fan, fanF, fanG, rumF, rumG, roarF, drive, roarG, st, stF, stG, recG, src: null, sg: null, mode: '', pos: 0, ignT: 0, lit: false, last: '' };
    });
    /* control sounds: 3 takes each */
    const bufs = {};
    function render(rec, jit) {
      const len = Math.max(...rec.map((e) => e.t + (e.len || 0) + (e.a || 0.002) + e.d * 7)) + 0.02;
      const oc = new OAC(1, Math.ceil(len * sr), sr);
      const nzb = oc.createBuffer(1, Math.ceil(len * sr), sr), nd = nzb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      rec.forEach((e) => {
        const pf = 1 + (Math.random() - 0.5) * 0.06 * jit, gv = e.g * (1 + (Math.random() - 0.5) * 0.2 * jit), a = e.a || 0.002, t0 = e.t, hold = e.len || 0;
        let src;
        if (e.n) { src = oc.createBufferSource(); src.buffer = nzb; const f = oc.createBiquadFilter(); f.type = e.n; f.frequency.value = e.f * pf; f.Q.value = e.q || 1; src.connect(f); src.out = f; }
        else { src = oc.createOscillator(); src.type = e.o; src.frequency.setValueAtTime(e.f * pf, t0); if (e.f2) src.frequency.exponentialRampToValueAtTime(e.f2 * pf, t0 + a + hold + e.d * 3); src.out = src; }
        const g = oc.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gv, t0 + a);
        if (hold) g.gain.setValueAtTime(gv, t0 + a + hold);
        g.gain.setTargetAtTime(0, t0 + a + hold, e.d);
        src.out.connect(g); g.connect(oc.destination);
        src.start(t0); src.stop(t0 + a + hold + e.d * 7 + 0.01);
      });
      return oc.startRendering();
    }
    const S2 = { ctx, on: false, ready: null, bufs, voices: 0, rec: null, recErr: '', gains: {} };
    S2.ready = OAC ? Promise.all(Object.keys(SFX).map((k) => Promise.all([0, 1, 1].map((j) => render(SFX[k], j))).then((b) => { bufs[k] = b; }))).then(() => Object.keys(bufs).length) : Promise.resolve(0);
    const clips = {};
    S2.clips = clips;
    S2.play = (k, vol, dest) => {
      if (S2.voices > 14) return null;
      const cf = CLIP_OF[k], cb = cf && clips[cf[0]], b = cb && cb.length ? cb : bufs[k]; if (!b) return null;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b[(Math.random() * b.length) | 0]; s.playbackRate.value = (cb && cb.length ? cf[2] : 1) * (0.97 + Math.random() * 0.06);
      g.gain.value = (vol == null ? 1 : vol) * (cb && cb.length ? 0.75 : 1) * (0.9 + Math.random() * 0.2);
      s.connect(g); g.connect(dest || sfxBus); S2.voices++; s.onended = () => { S2.voices--; }; s.start();
      return s;
    };
    /* recorded control clips: fetched once, a family that fails to load keeps its synthesized stand-in */
    S2.loadClips = () => S2.clipsP || (S2.clipsP = Promise.all([...new Set(Object.values(CLIP_OF).map((c) => c[0] + '|' + c[1]))].map((fk) => {
      const [nm, n] = fk.split('|');
      return Promise.all(Array.from({ length: Math.max(1, +n) }, (x, i) => fetch('audio/sfx/' + nm + (+n ? '-' + (i + 1) : '') + '.wav').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((ab) => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); }))))
        .then((bs) => { clips[nm] = bs; }, () => { /* keep the synthesized stand-in */ });
    })).then(() => Object.keys(clips).length));
    /* the recording: fetched once, cut into a start one-shot and a seamless idle loop */
    S2.load = () => {
      S2.loadClips();
      if (S2.rec || S2.loading || S2.recErr) return S2.loading;
      const fail = (e) => { S2.recErr = String(e && e.message || e || 'decode'); S2.loading = null; };
      S2.loading = fetch(ENG_URL).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then((ab) => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); }))
        .then((b) => {
          const r = b.sampleRate, nc = b.numberOfChannels, cut = (t0, t1) => { const o = ctx.createBuffer(nc, Math.round((t1 - t0) * r), r); for (let c = 0; c < nc; c++) o.getChannelData(c).set(b.getChannelData(c).subarray(Math.round(t0 * r), Math.round(t0 * r) + o.length)); return o; };
          const start = cut(0, REC.idle + REC.xf + 0.5);
          /* idle loop: N = L − X samples; the first X are an equal-power blend of the head with the samples just past N,
             so the wrap from N−1 to 0 continues the recording without a seam */
          const seg = cut(REC.loop0, REC.loop1), X = Math.round(REC.xf * r), N = seg.length - X, loop = ctx.createBuffer(nc, N, r);
          for (let c = 0; c < nc; c++) { const s = seg.getChannelData(c), o = loop.getChannelData(c); o.set(s.subarray(0, N)); for (let i = 0; i < X; i++) { const a = i / X * Math.PI / 2; o[i] = s[i] * Math.sin(a) + s[N + i] * Math.cos(a); } }
          S2.rec = { start, loop, dur: b.duration, ch: nc, loopLen: N / r }; S2.loading = null;
          return S2.rec;
        }).catch(fail);
      return S2.loading;
    };
    const fadeTo = (g, v, t, dur) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + dur); };
    function play(e, buf, off, loop, fade) {
      const t = ctx.currentTime, s = ctx.createBufferSource(), g = gain(0);
      s.buffer = buf; s.loop = !!loop; chain(s, g, e.recG); s.start(t, Math.max(0, off % buf.duration));
      if (e.src) { const os = e.src, og = e.sg; fadeTo(og, 0, t, fade); try { os.stop(t + fade + 0.05); } catch (x) { /* stopped */ } }
      fadeTo(g, 1, t, fade); e.src = s; e.sg = g;
    }
    function stopRec(e, fade) { if (!e.src) return; const t = ctx.currentTime; fadeTo(e.sg, 0, t, fade); try { e.src.stop(t + fade + 0.05); } catch (x) { /* stopped */ } e.src = null; e.sg = null; e.mode = ''; }
    let lastT = 0;
    S2.update = (S) => {
      const t = ctx.currentTime, dt = Math.min(0.2, lastT ? Math.max(0, t - lastT) : 0); lastT = t;
      const T = (p, v, tc) => p.setTargetAtTime(v, t, tc || 0.12);
      T(out.gain, S2.on ? 0.5 : 0);
      if (S2.on && !S2.rec && !S2.recErr) S2.load();
      const rec = S2.rec, G = S2.gains;
      const a = S.apuN / 100; T(apuO.frequency, 300 + 1900 * a); T(apuG.gain, G.apu = 0.04 * a); T(apuNG.gain, 0.25 * a);
      T(rollG.gain, S.air ? 0 : Math.min(0.5, S.v / 60) * 0.8);
      const packs = (S.c.pack1 || S.c.pack2) && (bleed(S) || S.eng.some((E) => E.phase === 'run'));
      T(packG.gain, packs ? 0.06 : 0);
      const av = dcOn(S); T(avG.gain, av ? 0.1 : 0); T(avOG.gain, av ? 0.004 : 0);
      T(slG.gain, Math.min(1, (Math.abs(S.tlv[0]) + Math.abs(S.tlv[1])) / 90) * 0.35, 0.03);
      S.eng.forEach((E, i) => {
        const e = engs[i], n2 = E.n2, n1 = E.n1, sp = clamp(n2 / IDLE_N2, 0, 1.8), f = clamp((n1 - IDLE_N1) / (98 - IDLE_N1), 0, 1.05), synth = !rec;
        /* recording: start one-shot rate-matched to N2, then the idle loop whose rate follows N2 */
        if (rec) {
          if (E.phase === 'start' && e.mode !== 'start' && n2 < 40) { e.mode = 'start'; e.pos = recAt(n2); play(e, rec.start, e.pos, false, 0.15); }
          if (e.mode === 'start') {
            const r = clamp(1 + (recAt(n2) - e.pos) * 0.6, 0.7, 1.5); e.src.playbackRate.setTargetAtTime(r * e.det, t, 0.1); e.pos += r * dt;
            if (E.phase === 'run' || e.pos >= REC.idle - 0.3 || E.phase !== 'start') { e.mode = 'loop'; play(e, rec.loop, Math.random() * rec.loopLen, true, 1.2); }
          } else if (n2 > 0.6 && E.phase !== 'off' && e.mode !== 'loop') { e.mode = 'loop'; play(e, rec.loop, Math.random() * rec.loopLen, true, 0.6); }
          if (e.mode === 'loop') {
            const r = n2 >= IDLE_N2 ? 1 + (n2 - IDLE_N2) / (99 - IDLE_N2) * 0.16 : Math.max(0.3, sp);
            e.src.playbackRate.setTargetAtTime(r * e.det, t, 0.15);
            if (E.phase === 'off' && n2 < 0.6) stopRec(e, 0.8);
          }
          const rg = e.mode === 'start' ? 1.1 : 1.1 * Math.pow(Math.min(1, sp), 1.6) * (1 + 0.5 * f);
          T(e.recG.gain, rg); G['rec' + i] = rg;
        } else T(e.recG.gain, 0);
        /* synthesized layers: full engine when there is no recording, a little body on top of it otherwise */
        T(e.wh.frequency, Math.max(60, 3000 * e.det * sp)); T(e.wh2.frequency, Math.max(120, 6000 * e.det * sp));
        T(e.whG.gain, (synth ? 0.05 : 0.01) * Math.min(1, sp * 1.2));
        T(e.fan.frequency, (30 + n1 * 2.2) * e.det); T(e.fanF.frequency, 300 + n1 * 25); T(e.fanG.gain, (synth ? 0.05 : 0.012) * Math.min(1, n1 / 15));
        T(e.rumF.frequency, 120 + n1 * 4); T(e.rumG.gain, (synth ? 1 : 0.25) * Math.min(1, sp));
        T(e.roarF.frequency, 250 + f * f * 3500); T(e.drive.gain, 1 + 3 * f); T(e.roarG.gain, G['roar' + i] = 0.32 * Math.pow(f, 1.5));
        const starting = E.phase === 'start' || (E.phase === 'run' && E.av > 8);
        T(e.st.frequency, 260 + n2 * 22); T(e.stF.frequency, (260 + n2 * 22) * 2); T(e.stG.gain, starting && n2 < 50 ? (synth ? 0.06 : 0.015) * Math.min(1, n2 / 8) : 0, 0.4);
        /* igniter ticks ~2 / s from 16 % N2 until light-off, then the light-off whump */
        if (E.phase === 'start' && E.ign && !E.lit) { e.ignT -= dt; if (e.ignT <= 0) { e.ignT = 0.5; if (S2.on) S2.play('ign', 0.5, e.bus); } } else e.ignT = 0;
        if (E.lit && !e.lit && E.phase === 'start' && S2.on) S2.play('whump', 0.9, e.bus);
        e.lit = E.lit;
        G['wh' + i] = (synth ? 0.05 : 0.01) * Math.min(1, sp * 1.2); G['rum' + i] = (synth ? 1 : 0.25) * Math.min(1, sp);
      });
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
        '<div class="ck-seg" role="group" aria-label="โหมด"><button type="button" class="on" data-m="learn">สอนทีละขั้น</button><button type="button" data-m="panel">เรียนรู้รายแผง</button><button type="button" data-m="free">เล่นอิสระ</button></div>' +
        '<button type="button" class="gb-b' + (sndPref() ? ' on' : '') + '" data-a="snd" aria-pressed="' + sndPref() + '">เสียง: ' + (sndPref() ? 'เปิด' : 'ปิด') + '</button>' +
        '<button type="button" class="gb-b" data-a="reset">เริ่มใหม่</button>' +
      '</div>' +
      '<div class="ck-stage"><div class="ck-3d"></div><div class="ck-load">กำลังโหลดห้องนักบิน 3D…</div><div class="ck-tip" hidden></div>' +
        '<div class="ck-tag" hidden><b></b><span></span></div>' +
        '<div class="ck-steps shut"><button type="button" class="ck-sh" aria-expanded="false"><b>ขั้นตอน</b><span class="ck-shc"></span><i aria-hidden="true">▾</i></button><ol class="ck-sl">' +
          STEPS.slice(1).map((s, i) => '<li data-i="' + (i + 1) + '"><button type="button"><i>' + (i + 1) + '</i><span><b>' + esc(s.t) + '</b><small>' + esc(STEP_X[i + 1].s) + '</small>' + (STEP_X[i + 1].prog ? '<em class="ck-pg"><u></u></em>' : '') + '</span></button></li>').join('') + '</ol></div>' +
        '<div class="ck-ndm" hidden>' + ND_PARTS.map((p) => '<button type="button" data-k="' + p.k + '" aria-label="' + esc(p.t) + '">' + p.k + '</button>').join('') + '</div>' +
        '<div class="ck-thr" role="group" aria-label="คันเร่ง"><span>THR</span>' + CTL_BY.thr.pos.map((p, i) => '<button type="button" data-t="' + i + '">' + (i === 2 ? 'FLX' : p) + '</button>').join('') + '<button type="button" data-split aria-pressed="false" title="ลากคันเร่งทีละคัน (หรือกด Shift ค้างขณะลาก)">แยกคันเร่ง</button></div>' +
        '<div class="ck-feet" role="group" aria-label="แป้นเหยียบ"><output></output><div><button type="button" data-f="L">◀ เท้าซ้าย</button><button type="button" data-f="B">เบรก</button><button type="button" data-f="R">เท้าขวา ▶</button></div></div>' +
        '<div class="ck-done" hidden></div></div>' +
      '<div class="ck-ndl" hidden><p class="ck-ndh">อ่านจอ ND (Navigation Display) · แตะหมายเลขเพื่อดูส่วนนั้นบนจอ<span class="ck-ndw" hidden> · ต้องเปิดไฟและ align ADIRS ก่อน (ขั้น 1–3) จอ ND จึงแสดงครบ</span></p><ol>' +
        ND_PARTS.map((p) => '<li><button type="button" data-k="' + p.k + '"><i>' + p.k + '</i><b>' + esc(p.t) + '</b><span>' + esc(p.d) + '</span></button></li>').join('') + '</ol></div>' +
      '<div class="ck-guide">' +
        '<div class="ck-gh"><b class="ck-n"></b><i class="ck-bar"><i></i></i></div>' +
        '<h4 class="ck-t"></h4><p class="ck-d"></p><p class="ck-st" aria-live="polite"></p>' +
        '<div class="ck-nav"><button type="button" class="gb-b" data-g="prev">◀ ย้อน</button><button type="button" class="gb-b" data-g="go">ไปที่ปุ่ม</button><button type="button" class="gb-b" data-g="show">ทำให้</button><button type="button" class="gb-b" data-g="reset">เริ่มใหม่</button><button type="button" class="gb-b on ck-next" data-g="next">ถัดไป ▶</button></div>' +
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
    rd.outputColorSpace = T.SRGBColorSpace;
    rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.35;
    rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false; rd.shadowMap.needsUpdate = true;
    const AN = Math.min(16, rd.capabilities.getMaxAnisotropy());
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
    function knurl(r0, r1, h, n, dp) {
      const g = new T.CylinderGeometry(r0, r1, h, n * 2, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-6) continue; const f = 1 + (dp || 0.07) * Math.sign(Math.cos(Math.atan2(z, x) * n) || 1); p.setX(i, x * f); p.setZ(i, z * f); }
      g.computeVertexNormals(); g.rotateX(Math.PI / 2); return K(g);
    }

    /* ---------- surfaces: procedural roughness grain, carpet ---------- */
    /* small bumps in the surface: a height pattern turned into a normal map (moulded plastic grain, leather cells) */
    const normalTex = (size, cell, depth, rep) => {
      const h = document.createElement('canvas'); h.width = h.height = size; const hg = h.getContext('2d'); hg.fillStyle = '#808080'; hg.fillRect(0, 0, size, size);
      for (let i = 0; i < size * size / (cell * cell) * 2.2; i++) { const x = Math.random() * size, y = Math.random() * size, r = cell * (0.35 + Math.random() * 0.6); hg.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.45)';
        [0, size, -size].forEach((ox) => [0, size, -size].forEach((oy) => { hg.beginPath(); hg.arc(x + ox, y + oy, r, 0, 7); hg.fill(); })); }
      const src = hg.getImageData(0, 0, size, size).data, out = canvasTex(size, size, true), im = out.g.createImageData(size, size), H = (x, y) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const nx = (H(x - 1, y) - H(x + 1, y)) * depth, ny = (H(x, y + 1) - H(x, y - 1)) * depth, l = Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
        im.data[i] = 128 + 127 * nx / l; im.data[i + 1] = 128 + 127 * ny / l; im.data[i + 2] = 128 + 127 / l; im.data[i + 3] = 255; }
      out.g.putImageData(im, 0, 0); out.t.wrapS = out.t.wrapT = T.RepeatWrapping; out.t.repeat.set(rep, rep); return out.t;
    };
    const plasticN = normalTex(256, 2, 1.1, 8), leatherN = normalTex(256, 7, 2.2, 10);
    const grain = canvasTex(256, 256, true);
    { const g = grain.g, im = g.createImageData(256, 256), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = 168 + Math.random() * 46 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(im, 0, 0); }
    /* wear on the roughness map: finger smudges (glossier patches) and hair-line scratches */
    { const g = grain.g; for (let i = 0; i < 26; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 8 + Math.random() * 22, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(132,132,132,.22)'); gr.addColorStop(1, 'rgba(132,132,132,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.lineWidth = 0.8; for (let i = 0; i < 70; i++) { const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * 6.3, l = 6 + Math.random() * 26; g.strokeStyle = 'rgba(245,245,245,.55)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } grain.t.needsUpdate = true; }
    grain.t.wrapS = grain.t.wrapT = T.RepeatWrapping; grain.t.repeat.set(4, 4);
    const carpet = canvasTex(128, 128);
    { const g = carpet.g; g.fillStyle = '#2B3038'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2400; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(18,20,24,.5)' : 'rgba(70,76,86,.35)'; g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); } }
    carpet.t.wrapS = carpet.t.wrapT = T.RepeatWrapping; carpet.t.repeat.set(6, 6);
    const std = (col, r, m, extra) => K(new T.MeshStandardMaterial(Object.assign({ color: col, roughness: r == null ? 0.8 : r, metalness: m || 0.05, roughnessMap: grain.t, normalMap: plasticN, normalScale: new T.Vector2(0.35, 0.35) }, extra || {})));
    const M = {
      dark: std(0x2C3036, 0.75), shell: std(0xA3AAB2, 0.85), post: std(0x9EA6AF, 0.7, 0.05), liner: std(0xB4BBC4, 0.9), floor: std(0xFFFFFF, 1, 0, { map: carpet.t, normalMap: null, roughnessMap: null }),
      knob: std(0x1B1E23, 0.55, 0.15), metal: std(0xB4BCC6, 0.32, 0.75), seat: std(0x353C48, 0.95, 0, { normalMap: leatherN, normalScale: new T.Vector2(0.6, 0.6) }), leather: std(0x3A3F48, 0.55, 0, { normalMap: leatherN, normalScale: new T.Vector2(0.8, 0.8) }),
      tog: std(0xF7F8FA, 0.35, 0.05, { emissive: 0x3A3C40 }), bez: std(0x15181C, 0.45, 0.2), panel: std(0x6A747F, 0.8), frame: std(0x8E98A4, 0.6, 0.1), white: std(0xE6EAEE, 0.5), red: std(0x9E2A2A, 0.5)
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
    dome.renderOrder = -20; sc.add(dome);
    /* the ground is a stack of flat sheets only centimetres apart, too close for the depth buffer once we climb (it flickered, grass showed
       through the runway): draw them bottom-up before everything else and write no depth. Custom blending keeps the see-through sheets
       in the opaque queue, so this order holds for them too. */
    const flat = (m, order) => { m.renderOrder = order; m.material.depthWrite = false; if (m.material.transparent) { m.material.transparent = false; m.material.blending = T.CustomBlending; m.material.blendSrcAlpha = T.OneFactor; m.material.blendDstAlpha = T.OneMinusSrcAlphaFactor; } return m; };
    const hills = canvasTex(1024, 128);
    { const g = hills.g;
      [['#A3B4C4', 70, 0.8], ['#8E9F9C', 92, 1.6]].forEach(([col, base, f]) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(0, 128);
        for (let x = 0; x <= 1024; x += 8) g.lineTo(x, base - 26 * Math.sin(x / 1024 * Math.PI * 2 * f * 3 + base) * Math.sin(x / 1024 * Math.PI * 2 * 5 * f) - 10 * Math.sin(x / 37));
        g.lineTo(1024, 128); g.closePath(); g.fill();
      }); }
    hills.t.wrapS = T.RepeatWrapping; hills.t.repeat.set(3, 0.9); hills.t.offset.y = 0.1;   // the lowest tenth would be under the ground
    const ring = new T.Mesh(K(new T.CylinderGeometry(4600, 4600, 270, 64, 1, true)), K(new T.MeshBasicMaterial({ map: hills.t, transparent: true, side: T.BackSide, depthWrite: false })));
    ring.position.y = GY + 135; world.add(flat(ring, -18));
    const grassT = canvasTex(256, 256);
    { const g = grassT.g; g.fillStyle = '#6E8A4C'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 60; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 10 + Math.random() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); const c = Math.random() < 0.5 ? '96,122,64' : '132,150,88'; gr.addColorStop(0, 'rgba(' + c + ',.55)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 2200; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(80,104,54,.5)' : 'rgba(150,166,100,.35)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1); } }
    grassT.t.wrapS = grassT.t.wrapT = T.RepeatWrapping; grassT.t.repeat.set(240, 240);
    const grass = new T.Mesh(K(new T.PlaneGeometry(12000, 12000)), K(new T.MeshStandardMaterial({ map: grassT.t, roughness: 1 })));
    grass.rotation.x = -Math.PI / 2; grass.position.y = GY; world.add(flat(grass, -19));
    const rwy = new T.Group(); world.add(rwy);
    const RL = 4200, TH = 95;   // runway length, threshold 95 m behind the eye (z grows towards the tail)
    const mown = new T.Mesh(K(new T.PlaneGeometry(150, RL + 300)), K(new T.MeshStandardMaterial({ color: 0x8FA866, roughness: 1, transparent: true, opacity: 0.35, depthWrite: false })));
    mown.rotation.x = -Math.PI / 2; mown.position.set(0, GY + 0.01, TH - RL / 2); rwy.add(flat(mown, -17));
    /* base asphalt: edge lines + dashed centre line, repeats every 50 m */
    const rwyT = canvasTex(256, 512);
    { const g = rwyT.g; g.fillStyle = '#4A4E54'; g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 5000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? 'rgba(28,30,34,' + (0.2 + v * 0.4).toFixed(2) + ')' : 'rgba(120,124,130,' + ((v - 0.5) * 0.35).toFixed(2) + ')'; g.fillRect(Math.random() * 256, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      g.fillStyle = 'rgba(30,32,36,.25)'; g.fillRect(96, 0, 64, 512);
      g.fillStyle = '#ECEEF0'; g.fillRect(5, 0, 5, 512); g.fillRect(246, 0, 5, 512); g.fillRect(125, 0, 6, 307); }
    rwyT.t.wrapT = T.RepeatWrapping; rwyT.t.repeat.set(1, RL / 50);
    const strip = new T.Mesh(K(new T.PlaneGeometry(45, RL)), K(new T.MeshStandardMaterial({ map: rwyT.t, roughness: 0.92 })));
    strip.rotation.x = -Math.PI / 2; strip.position.set(0, GY + 0.03, TH - RL / 2); rwy.add(flat(strip, -14));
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
    const marks = new T.Mesh(K(new T.PlaneGeometry(45, 1000)), K(new T.MeshStandardMaterial({ map: mk.t, transparent: true, roughness: 0.85 })));
    marks.rotation.x = -Math.PI / 2; marks.position.set(0, GY + 0.04, TH - 500); rwy.add(flat(marks, -13));
    /* parallel taxiway with links, yellow centre line */
    const twT = canvasTex(64, 256);
    { const g = twT.g; g.fillStyle = '#55595F'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(30,32,36,.3)'; g.fillRect(Math.random() * 64, Math.random() * 256, 1.5, 1.5); } g.fillStyle = '#E2B53A'; g.fillRect(31, 0, 2, 256); }
    twT.t.wrapT = T.RepeatWrapping; twT.t.repeat.set(1, RL / 40);
    const twM = K(new T.MeshStandardMaterial({ map: twT.t, roughness: 0.95 }));
    const tw = new T.Mesh(K(new T.PlaneGeometry(23, RL)), twM); tw.rotation.x = -Math.PI / 2; tw.position.set(150, GY + 0.02, TH - RL / 2); rwy.add(flat(tw, -16));
    [60, -1400, -2900].forEach((z) => { const l = new T.Mesh(K(new T.PlaneGeometry(130, 23)), K(new T.MeshStandardMaterial({ color: 0x55595F, roughness: 0.95 }))); l.rotation.x = -Math.PI / 2; l.position.set(85, GY + 0.025, z); rwy.add(flat(l, -15)); });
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
    sc.add(new T.HemisphereLight(0xEDEFF2, 0x6A6E74, 1.0));
    const sun = new T.DirectionalLight(0xFFEBD2, 2.6); sun.position.set(-1.8, 5.2, -5.2); sun.target.position.set(0, 0.9, -0.4); sc.add(sun); sc.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 2, far: 12 }); sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.012; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
    const fillL = new T.DirectionalLight(0xBFD2EA, 0.35); fillL.position.set(1, 1.2, 2.5); sc.add(fillL);
    const flood = new T.DirectionalLight(0xFFF0DC, 1.05); flood.position.set(-0.3, -1, 0.8); sc.add(flood);   // flood light under the glareshield / overhead

    /* ---------- cockpit shell ---------- */
    const pit = new T.Group(); sc.add(pit);
    M.floor.emissive.setHex(0xFFE2B8); M.floor.emissiveMap = M.floor.map; M.floor.emissiveIntensity = 0;   // floor lights, switched on the pilots' strips
    { const fl = rboxM(2.6, 0.03, 2.4, 0.02, M.floor, 0, -0.005, -0.2, pit, 0.005); fl.userData.floor = 1; }
    /* glareshield: one curved profile across the deck, a soft rounded lip over the FCU */
    { const s = new T.Shape(); s.moveTo(0.8, 0.985); s.lineTo(0.8, 1.112); s.quadraticCurveTo(0.8, 1.146, 0.834, 1.148); s.lineTo(0.98, 1.143);
      s.quadraticCurveTo(1.1, 1.14, 1.135, 1.118); s.lineTo(1.15, 1.09); s.lineTo(1.15, 0.985); s.lineTo(0.8, 0.985);
      pit.add(new T.Mesh(extrudeX(s, 2.26, PROF, 0.012), M.dark)); }
    rboxM(2.1, 0.46, 0.06, 0.03, M.dark, 0, 0.28, -0.86, pit);                     // knee panel
    /* front bulkhead behind the panels and a deck up to the windscreen sill: only the windows may show outside */
    rboxM(2.56, 1.12, 0.05, 0.02, M.dark, 0, 0.55, -1.2, pit);
    rboxM(2.44, 0.03, 0.2, 0.01, M.dark, 0, 1.1, -1.12, pit);
    /* pedestal body: side profile (high at the main panel, low at the back) extruded across */
    { const s = new T.Shape(); s.moveTo(0.82, 0); s.lineTo(0.82, 0.598); s.lineTo(-0.445, 0.283); s.lineTo(-0.445, 0); s.lineTo(0.82, 0);
      pit.add(new T.Mesh(extrudeX(s, 0.5, PROF, 0.012), M.dark)); }
    /* ---------- windows. Each pane is a quad c0 bottom-front/inner, c1 bottom-aft/outer, c2 top-outer, c3 top-inner (it may be
       slightly twisted, so everything is built from a bilinear map of it). Round the opening: a lining trim band the colour of
       the walls, a reveal that steps out to the glass (shows the thickness), a black rubber seal, then tinted glass. ---------- */
    const trimM = std(0xBCC3CB, 0.85, 0.02, { side: T.DoubleSide }), sealM = std(0x121417, 0.55, 0, { side: T.DoubleSide }), revM = std(0x8C939C, 0.75, 0.05, { side: T.DoubleSide });
    const tintM = K(new T.MeshPhysicalMaterial({ color: 0x9DB6C9, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.13, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false }));
    const smokeM = K(new T.MeshStandardMaterial({ color: 0x1B2631, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.6, side: T.DoubleSide }));
    const EYE0 = new T.Vector3(0, 1.3, 0);
    function pane(q) {
      const c = q.map((p) => new T.Vector3(p[0], p[1], p[2])), W = c[0].distanceTo(c[1]), H = c[0].distanceTo(c[3]);
      const at = (u, v) => { const a = c[0].clone().lerp(c[1], u), b = c[3].clone().lerp(c[2], u); return a.lerp(b, v); };
      const n = new T.Vector3().subVectors(c[1], c[0]).cross(new T.Vector3().subVectors(c[3], c[0])).normalize();
      if (n.dot(at(0.5, 0.5).sub(EYE0)) < 0) n.negate();   // n points out of the aircraft
      /* rounded-rectangle loop in the pane's (u, v), m = margin outside the opening (m), off = shift outwards along n */
      const loop = (m, rr, off) => {
        const mu = m / W, mv = m / H, ru = (rr + m) / W, rv = (rr + m) / H, pts = [];
        [[1 + mu - ru, 1 + mv - rv, 0], [-mu + ru, 1 + mv - rv, Math.PI / 2], [-mu + ru, -mv + rv, Math.PI], [1 + mu - ru, -mv + rv, Math.PI * 1.5]].forEach(([cu, cv, a0]) => {
          for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; pts.push(at(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv).addScaledVector(n, off || 0)); }
        });
        return pts;
      };
      return { c, at, n, W, H, loop };
    }
    function band(A, B, mat) {
      const pos = [];
      for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; [A[i], B[i], B[j], A[i], B[j], A[j]].forEach((p) => pos.push(p.x, p.y, p.z)); }
      const g = K(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, mat); pit.add(m); return m;
    }
    function fan(A, mat) {
      const o = A.reduce((s, p) => s.add(p), new T.Vector3()).divideScalar(A.length), pos = [];
      for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; [o, A[i], A[j]].forEach((p) => pos.push(p.x, p.y, p.z)); }
      const g = K(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, mat); m.userData.noSh = 1; pit.add(m); return m;
    }
    function bar(a, b, w, h, mat) {   // thin box from a to b
      const d = new T.Vector3().subVectors(b, a), m = new T.Mesh(rbox(d.length(), w, h, Math.min(w, h) / 2.2, Math.min(w, h) / 4), mat);
      m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), d.normalize()); pit.add(m); return m;
    }
    function opening(q, rr, m, depth) {
      const P2 = pane(q);
      band(P2.loop(0.012, rr, 0), P2.loop(m, rr, 0), trimM);                          // lining trim
      band(P2.loop(0.012, rr, 0), P2.loop(0, rr, depth), revM);                       // reveal out to the glass
      band(P2.loop(-0.012, rr, depth + 0.002), P2.loop(0.001, rr, depth + 0.002), sealM);   // rubber seal on the glass edge
      fan(P2.loop(-0.004, rr, depth + 0.004), tintM);                                 // glass
      return P2;
    }
    const WS = { yb: 1.13, yt: 1.635, zbC: -1.17, zbS: -1.07, ztC: -0.9, ztS: -0.84 };
    const sticks = [], pedals = [];
    /* rudder pedals: a pair on each side of the pedestal, hanging from arms that go forward under the knee panel */
    { const tread = std(0x8A929C, 0.4, 0.75), rib = std(0x23262B, 0.7, 0.2);
      [-1, 1].forEach((s) => {
        [-1, 1].forEach((side) => {
          const g = new T.Group(); g.position.set(s * 0.5 + side * 0.115, 0.17, -0.62); pit.add(g);
          const id = side < 0 ? 'pedL' : 'pedR';
          const plate = new T.Group(); plate.rotation.x = -0.5; g.add(plate);
          const add = (w, h, d, r, mat, x, y, z) => { const m = rboxM(w, h, d, r, mat, x, y, z, plate); m.userData.ped = id; return m; };
          add(0.11, 0.165, 0.022, 0.014, tread, 0, 0, 0);
          for (let i = 0; i < 6; i++) add(0.092, 0.009, 0.008, 0.003, rib, 0, -0.06 + i * 0.024, 0.014);
          add(0.12, 0.022, 0.035, 0.009, rib, 0, -0.092, 0.006);          // heel lip
          rboxM(0.112, 0.032, 0.04, 0.012, std(0xD5DAE0, 0.35, 0.6), 0, 0.1, 0.012, plate).userData.ped = side < 0 ? 'brkL' : 'brkR';   // toe brake bar
          rboxM(0.03, 0.03, 0.24, 0.008, M.metal, 0, -0.04, -0.13, g);     // push arm
          rboxM(0.022, 0.15, 0.022, 0.006, M.metal, 0, -0.09, -0.03, g);   // hanger down to the floor
          rboxM(0.075, 0.012, 0.2, 0.004, M.knob, 0, -0.158, -0.08, g);    // floor track
          pedals.push({ g, plate, side, z: g.position.z });
        });
      });
    }
    /* nose wheel tillers and oxygen mask boxes on both side consoles; the standby compass high on the centre post */
    const tillers = [], oxys = [];
    /* pilots' tables: a base that slides out from under the main panel, then a leaf that folds over towards the seat (t 0 = stowed, 1 = open) */
    const tables = [['L', -0.53], ['R', 0.53]].map(([k, x]) => {
      const g = new T.Group(); g.position.set(x, 0.5105, -0.925); pit.add(g);
      const top = std(0x9AA2AB, 0.7, 0.05), edge = std(0x2A2E34, 0.6), W = 0.38, D = 0.2, H = 0.006;
      rboxM(W, H, D, 0.0025, top, 0, H / 2, 0, g, 0.001);
      rboxM(W, H * 2, 0.008, 0.003, edge, 0, H, D / 2 + 0.003, g, 0.001);           // front lip
      const grip = rboxM(0.09, 0.012, 0.014, 0.005, M.metal, 0, H, D / 2 + 0.012, g, 0.002);
      const leaf = new T.Group(); leaf.position.set(0, H, D / 2 - 0.002); g.add(leaf);
      rboxM(W, H, D - 0.004, 0.0025, top, 0, H / 2, -D / 2, leaf, 0.001);
      const pt = canvasTex(512, 360); { const c = pt.g; c.fillStyle = '#F6F4EC'; c.fillRect(0, 0, 512, 360); c.fillStyle = '#1C2430'; c.fillRect(0, 0, 512, 46); T2(c, 'FLIGHT PLAN', 256, 24, 26, '#FFFFFF');
        [['FLT', 'MS101'], ['ROUTE', 'VTBS - VTCC'], ['CRZ', 'FL350'], ['ALTN', 'VTCL'], ['FUEL', '8.5 T'], ['V1 / VR / V2', '138 / 142 / 146']].forEach(([a, b], i) => { const y = 78 + i * 46; T2(c, a, 30, y, 22, '#5A6472', 'left'); T2(c, b, 482, y, 24, '#1C2430', 'right'); L2(c, 24, y + 22, 488, y + 22, '#CFCABB', 2); }); pt.t.needsUpdate = true; }
      const pg = new T.Mesh(K(new T.PlaneGeometry(0.2, 0.14)), K(new T.MeshStandardMaterial({ map: pt.t, roughness: 0.9 }))); pg.rotation.x = Math.PI / 2; pg.position.set(0, -0.0008, -D / 2); pg.visible = false; leaf.add(pg);
      g.traverse((m) => { if (m.isMesh) m.userData.ped = 'tbl' + k; }); return { g, leaf, pg, key: 'tbl' + k, t: 0 };
    });
    const cmpT = canvasTex(160, 80);
    { const tag = (o, id) => o.traverse((m) => { if (m.isMesh) m.userData.ped = id; });
      const disc = (r, h, mat, x, y, z, par) => { const m = new T.Mesh(K(new T.CylinderGeometry(r, r, h, 24)), mat); m.position.set(x, y, z); par.add(m); return m; };
      const boxM = std(0x8F969F, 0.55, 0.25), mask = std(0xE4E7EB, 0.4, 0.1), tab = std(0x2A2E34, 0.6);
      [-1, 1].forEach((s) => {
        const id = s < 0 ? 'L' : 'R';
        const tg = new T.Group(); tg.position.set(s * 1.075, 0.71, 0.05); pit.add(tg);
        disc(0.038, 0.016, M.bez, 0, 0.008, 0, tg);
        disc(0.013, 0.03, M.metal, 0, 0.028, 0, tg);
        const wh = new T.Group(); wh.position.y = 0.046; tg.add(wh);
        const rim = new T.Mesh(K(new T.TorusGeometry(0.046, 0.009, 12, 32)), M.knob); rim.rotation.x = Math.PI / 2; wh.add(rim);
        rboxM(0.092, 0.01, 0.016, 0.004, M.metal, 0, 0, 0, wh);
        disc(0.011, 0.034, M.white, 0, 0.018, 0.042, wh);                    // spinner handle
        tag(tg, 'tiller' + id); tillers.push({ wh, id: 'tiller' + id, x: 0 });
        const ox = new T.Group(); ox.position.set(s * 1.06, 0.71, -0.42); pit.add(ox);
        rboxM(0.13, 0.055, 0.15, 0.012, boxM, 0, 0.028, 0, ox);
        const lid = new T.Group(); lid.position.set(s * 0.065, 0.058, 0); ox.add(lid);      // hinge on the outboard edge
        rboxM(0.128, 0.01, 0.148, 0.006, boxM, -s * 0.065, 0, 0, lid);
        const lt = canvasTex(256, 128); { const g = lt.g; g.fillStyle = '#C9CED5'; g.fillRect(0, 0, 256, 128); T2(g, 'OXYGEN', 128, 46, 40, '#14171C'); T2(g, 'MASK', 128, 90, 40, '#14171C'); lt.t.needsUpdate = true; }
        const face = new T.Mesh(K(new T.PlaneGeometry(0.1, 0.05)), K(new T.MeshStandardMaterial({ map: lt.t, roughness: 0.6 }))); face.rotation.x = -Math.PI / 2; face.position.set(-s * 0.065, 0.0057, 0); lid.add(face);
        [-0.035, 0.035].forEach((z) => rboxM(0.022, 0.016, 0.028, 0.006, tab, -s * 0.122, 0.002, z, lid));   // squeeze tabs
        const mk = new T.Group(); mk.position.y = 0.04; mk.visible = false; ox.add(mk);
        const cup = new T.Mesh(K(new T.SphereGeometry(0.048, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), mask); cup.scale.set(1, 0.9, 1.15); mk.add(cup);
        const seal = new T.Mesh(K(new T.TorusGeometry(0.047, 0.007, 10, 28)), M.knob); seal.rotation.x = Math.PI / 2; seal.scale.set(1, 1.15, 1); mk.add(seal);
        disc(0.018, 0.022, M.knob, 0, 0.047, 0, mk);                           // regulator
        const hose = new T.Mesh(K(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0.055, 0), new T.Vector3(s * 0.035, 0.08, 0.03), new T.Vector3(s * 0.055, 0.02, 0.055), new T.Vector3(s * 0.04, -0.035, 0.04)]), 24, 0.008, 10)), tab); mk.add(hose);
        tag(ox, 'oxy' + id); oxys.push({ lid, mk, s, key: 'oxy' + id, t: 0 });
      });
      const cg = new T.Group(); cg.position.set(0, 1.548, -0.915); pit.add(cg);
      rboxM(0.092, 0.058, 0.05, 0.014, M.bez, 0, 0, 0, cg);
      rboxM(0.02, 0.05, 0.02, 0.006, M.dark, 0, 0.048, -0.02, cg);                // bracket up to the post
      const cf = new T.Mesh(K(new T.PlaneGeometry(0.072, 0.036)), K(new T.MeshBasicMaterial({ map: cmpT.t, toneMapped: false }))); cf.position.z = 0.0262; cg.add(cf);
      tag(cg, 'compass');
    }
    [-1, 1].forEach((s) => {
      /* windscreen: big raked pane, narrow centre post (the two trims meet at x = 0) */
      const wq = [[s * 0.03, WS.yb, WS.zbC], [s * 1.065, WS.yb, WS.zbS], [s * 1.0, WS.yt, WS.ztS], [s * 0.03, WS.yt, WS.ztC]];
      const wp = opening(wq, 0.05, 0.08, 0.04);
      /* wiper parked along the bottom edge, outside the glass */
      const o2 = (u, v, k) => wp.at(u, v).addScaledVector(wp.n, k);
      bar(o2(0.86, 0.015, 0.07), o2(0.3, 0.05, 0.07), 0.012, 0.007, M.knob);
      bar(o2(0.08, 0.06, 0.065), o2(0.66, 0.06, 0.065), 0.006, 0.012, M.knob);
      { const hub = new T.Mesh(K(new T.CylinderGeometry(0.014, 0.016, 0.02, 14)), M.knob); hub.position.copy(o2(0.86, 0.015, 0.068)); hub.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), wp.n); pit.add(hub); }
      /* sun visor folded up under the brow on a rail */
      { const g = new T.Group(), xa = new T.Vector3().subVectors(wp.c[1], wp.c[0]).normalize(), za = wp.n.clone().negate(), ya = new T.Vector3().crossVectors(za, xa);
        g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa, ya, za)); g.position.copy(wp.at(0.5, 0.97)).addScaledVector(wp.n, -0.075); pit.add(g);
        const v = new T.Mesh(rbox(0.46, 0.2, 0.005, 0.02, 0.002), smokeM); v.rotation.x = -1.15; v.position.set(0, -0.04, 0.03); g.add(v);
        const fr = new T.Mesh(rbox(0.47, 0.012, 0.01, 0.004, 0.002), M.knob); g.add(fr);
        bar(wp.at(0.05, 1).addScaledVector(wp.n, -0.07), wp.at(0.95, 1).addScaledVector(wp.n, -0.07), 0.01, 0.01, M.metal); }
      /* side windows: the front one slides aft (sash, handle, lock, rails), the rear one is fixed */
      const sq = [[s * 1.14, 1.07, -0.96], [s * 1.14, 1.07, -0.36], [s * 1.13, 1.58, -0.38], [s * 1.13, 1.58, -0.9]];
      const sw = opening(sq, 0.05, 0.065, 0.035);
      band(sw.loop(-0.004, 0.05, 0.026), sw.loop(-0.03, 0.05, 0.026), std(0x3B4048, 0.5, 0.4, { side: T.DoubleSide }));   // sliding sash
      { const pt = (u, v, k) => sw.at(u, v).addScaledVector(sw.n, k);
        const hc = new T.CatmullRomCurve3([pt(0.93, 0.32, 0.02), pt(0.93, 0.34, -0.03), pt(0.93, 0.66, -0.03), pt(0.93, 0.68, 0.02)]);
        pit.add(new T.Mesh(K(new T.TubeGeometry(hc, 24, 0.0085, 10, false)), M.knob));
        bar(pt(0.86, 0.14, -0.012), pt(0.96, 0.14, -0.012), 0.02, 0.012, M.red);    // lock lever
        [0.02, 0.98].forEach((v) => bar(pt(-0.02, v, -0.012), sw.at(1, v).addScaledVector(sw.n, -0.012).add(new T.Vector3(0, 0, 0.62)), 0.012, 0.01, M.metal)); }
      opening([[s * 1.14, 1.07, -0.3], [s * 1.14, 1.07, 0.34], [s * 1.13, 1.58, 0.32], [s * 1.13, 1.58, -0.24]], 0.05, 0.06, 0.035);
      /* pillar between the two side windows, and the lining aft of the rear one (their trim bands do not meet on their own) */
      { const x = s * 1.15, v = (y, z) => new T.Vector3(x, y, z);
        band([v(1.04, -0.36), v(1.66, -0.385)], [v(1.04, -0.3), v(1.66, -0.24)], trimM);
        band([v(1.04, 0.34), v(1.66, 0.32)], [v(1.04, 1.05), v(1.66, 1.05)], trimM); }
      /* corner post between windscreen and side window: lining panel */
      band([wp.at(1, -0.12).addScaledVector(wp.n, 0.002), wp.at(1, 1.12).addScaledVector(wp.n, 0.002)], [new T.Vector3(s * 1.15, 1.0, -1.02), new T.Vector3(s * 1.15, 1.71, -0.93)], trimM);
      rboxM(0.1, 1.07, 2.36, 0.04, M.shell, s * 1.21, 0.535, -0.11, pit);         // wall under the side windows, up to the bulkhead
      rboxM(0.1, 0.4, 2.14, 0.02, M.liner, s * 1.2, 1.78, 0.02, pit);              // wall above
      rboxM(0.12, 0.08, 1.9, 0.03, M.frame, s * 1.18, 1.03, -0.05, pit);           // sill
      /* side console: a full-height box beside the pilot's outboard leg, its top at forearm height */
      rboxM(0.36, 0.1, 0.84, 0.03, M.panel, s * 0.985, 0.66, -0.17, pit, 0.01);
      rboxM(0.33, 0.62, 0.8, 0.02, M.shell, s * 1.0, 0.31, -0.17, pit);
      rboxM(0.16, 0.022, 0.24, 0.012, M.leather, s * 0.9, 0.718, 0.11, pit, 0.005);   // forearm pad behind the stick
      /* sidestick: 35 cm outboard of the seat centre, a forearm ahead of the elbow; stepped rubber boot, shaft,
         shaped grip leaning back, thumb button */
      const base = new T.Group(); base.position.set(s * 0.9, 0.71, -0.14); pit.add(base);
      rboxM(0.16, 0.008, 0.18, 0.012, M.dark, 0, 0.003, 0, base, 0.002);
      const bootM = std(0x5A6673, 0.85, 0);
      for (let i = 0; i < 5; i++) rboxM(0.142 - i * 0.021, 0.011, 0.16 - i * 0.024, 0.012, bootM, 0, 0.0125 + i * 0.0105, 0, base, 0.003);
      const stick = new T.Group(); stick.position.set(0, 0.045, 0); base.add(stick);
      const sh = new T.Mesh(K(new T.CylinderGeometry(0.011, 0.016, 0.03, 16)), M.knob); sh.position.y = 0.022; stick.add(sh);
      const grip = new T.Group(); grip.position.y = 0.032; grip.rotation.x = 0.16; grip.rotation.z = -s * 0.06; grip.scale.setScalar(1.05); stick.add(grip);
      const gm = std(0x17191D, 0.42, 0.2), part = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); grip.add(m); return m; };
      const round = (r, len, mat, x, y, z) => { const m = part(K(new T.CylinderGeometry(r, r, len, 20)), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; };
      part(rbox(0.05, 0.011, 0.048, 0.016, 0.004), gm, 0, 0.004, 0);                       // hand-rest flange
      const gp = [[0, 0.006], [0.019, 0.008], [0.015, 0.024], [0.0135, 0.05], [0.015, 0.075], [0.021, 0.095], [0.029, 0.114], [0.03, 0.13], [0.025, 0.145], [0.012, 0.153], [0, 0.154]].map((p) => new T.Vector2(p[0], p[1]));
      part(K(new T.LatheGeometry(gp, 32)), gm, 0, 0, 0).scale.set(1, 1, 0.8);              // neck and flared head
      part(rbox(0.031, 0.04, 0.008, 0.012, 0.0025), M.bez, 0, 0.122, 0.022);               // face plate
      round(0.0095, 0.004, M.knob, 0, 0.127, 0.028); round(0.0065, 0.007, gm, 0, 0.127, 0.031); round(0.004, 0.004, M.knob, 0, 0.127, 0.036);   // hat switch
      [0.107, 0.141].forEach((y) => round(0.0022, 0.002, M.metal, 0, y, 0.027));          // plate screws
      round(0.0085, 0.006, M.metal, -s * 0.02, 0.134, 0.019); round(0.0065, 0.012, std(0xD11F1F, 0.35), -s * 0.02, 0.134, 0.023);   // red take-over button
      round(0.0055, 0.008, M.knob, s * 0.022, 0.129, 0.018);                              // side button
      sticks.push({ g: stick, grip, id: s < 0 ? 'stkL' : 'stkR', x: 0, y: 0 });
      /* seats: cushion, curved back, headrest, arm rests */
      const seat = new T.Group(); seat.position.set(s * 0.55, 0, 0.5); pit.add(seat);
      rboxM(0.5, 0.11, 0.5, 0.05, M.seat, 0, 0.47, 0, seat, 0.03);
      const bk = rboxM(0.52, 0.66, 0.13, 0.08, M.seat, 0, 0.86, 0.25, seat, 0.04); bk.rotation.x = -0.14;
      const hr = rboxM(0.32, 0.17, 0.11, 0.06, M.seat, 0, 1.3, 0.31, seat, 0.03); hr.rotation.x = -0.14;
      [-1, 1].forEach((k) => rboxM(0.06, 0.05, k === -s ? 0.26 : 0.36, 0.02, M.leather, k * 0.29, 0.69, k === -s ? 0.17 : 0.02, seat, 0.01));   // inner arm rest folded back, clear of the radios
      rboxM(0.12, 0.42, 0.12, 0.03, M.dark, 0, 0.21, 0.02, seat, 0.01);
    });
    const aftWall = rboxM(2.56, 2.0, 0.05, 0.02, M.liner, 0, 0.99, 1.02, pit);     // rear bulkhead (cut away while the camera stands behind it)
    /* brow above the windscreen up to the roof, the roof liner, overhead housing */
    { const b = rboxM(2.36, 0.4, 0.04, 0.02, M.liner, 0, 1.79, -0.73, pit); b.rotation.x = 0.66; }
    rboxM(2.5, 0.04, 1.76, 0.015, M.liner, 0, 1.97, 0.19, pit);
    rboxM(2.32, 0.07, 0.1, 0.03, M.frame, 0, 1.645, -0.865, pit);                   // windscreen top rail

    /* ---------- panels: a canvas face with painted labels; controls sit on the local xy plane, +z out.
       Each face has a second, half-size canvas with only the lettering: it is the emissive map, so the legends
       glow like real integral panel lighting once there is electrical power. ---------- */
    const P = {}, litMats = [];
    function panel(key, w, h, pos, rx, ppm, depth, col) {
      const g = new T.Group(); g.position.set(pos[0], pos[1], pos[2]); g.rotation.x = rx; pit.add(g);
      const ct = canvasTex(Math.round(w * ppm), Math.round(h * ppm)), lt = canvasTex(Math.round(w * ppm), Math.round(h * ppm));   // glow layer of the lettering, same size as the face so the text stays crisp
      const mat = K(new T.MeshStandardMaterial({ map: ct.t, roughness: 1, roughnessMap: grain.t, metalness: 0.04, emissive: 0xFFF2DE, emissiveMap: lt.t, emissiveIntensity: 0.5 }));   // lettering stays readable with the power off
      litMats.push(mat); mat.userData.key = key;
      const face = new T.Mesh(K(new T.PlaneGeometry(w, h)), mat); face.position.z = 0.0006; g.add(face);
      const back = new T.Mesh(rbox(w + 0.016, h + 0.016, depth, 0.012, 0.006), M.dark); back.position.z = -depth / 2; g.add(back);
      P[key] = { key, g, w, h, ppm, ct, lt, col: col || '#6C7884', X: (x) => (x + w / 2) * ppm, Y: (y) => (h / 2 - y) * ppm, S: (m) => m * ppm };
      return P[key];
    }
    const dirty = (p) => { p.ct.t.needsUpdate = true; p.lt.t.needsUpdate = true; };
    panel('ovh', 1.6, 0.95, [0, 1.784, -0.129], 1.25, small ? 1600 : 2400, 0.08);   // forward edge where it always was, the extra length runs aft over the seats
    rboxM(1.74, 1.07, 0.1, 0.04, M.liner, 0, 0, -0.07, P.ovh.g, 0.02);            // overhead housing in the roof
    panel('ovh2', 1.3, 0.26, [0, 1.905, 0.535], 1.42, small ? 1600 : 2400, 0.03);   // aft overhead: radio set 3 and the maintenance panel
    panel('ped', 0.5, 1.1, [0, 0.484, -0.262], -1.32, small ? 1500 : 2200, 0.03);   // sits just proud of the sloped body (its bevel adds ~12 mm)
    panel('ped3', 0.5, 0.17, [0, 0.3265, 0.353], -1.32, small ? 1500 : 2200, 0.03);   // aft end of the pedestal: radio set 2
    panel('mip', 2.1, 0.48, [0, 0.77, -0.87], -0.12, small ? 1300 : 1900, 0.05);
    panel('fcu', 0.9, 0.11, [0, 1.06, -0.786], 0, 1700, 0.02, '#3A424C');
    panel('efl', 0.28, 0.11, [-0.72, 1.06, -0.786], 0, 1200, 0.02, '#3A424C');
    panel('efr', 0.28, 0.11, [0.72, 1.06, -0.786], 0, 1200, 0.02, '#3A424C');
    panel('gwl', 0.16, 0.11, [-0.95, 1.06, -0.786], 0, 1500, 0.02, '#3A424C');   // warning panels outboard of the EFIS panels
    panel('gwr', 0.16, 0.11, [0.95, 1.06, -0.786], 0, 1500, 0.02, '#3A424C');
    /* text on a panel; white / lit colours also go on the glow layer (grey = unlit legend) */
    const PT = (p, s, x, y, size, col, al) => {
      col = col || '#F2F5F8';
      if (p.key === 'mip') size *= 1.18;   // the main panel is read from furthest away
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
        /* frame with a gap in the top edge for the title (no filled plate behind it) */
        const z = s[6] || 0.017; g.font = '700 ' + Math.round(p.S(z)) + 'px Arial, sans-serif'; const half = s[5] ? (g.measureText(s[5]).width + p.S(0.014)) / 2 : 0, mx = (x0 + x1) / 2;
        g.beginPath(); g.moveTo(mx - half, y0); g.lineTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.lineTo(x1, y0); g.lineTo(mx + half, y0); g.stroke();
        if (s[5]) PT(p, s[5], (s[1] + s[3]) / 2, s[4], z);
      });
    }

    /* ---------- controls ---------- */
    const CT = {}, clickables = [];
    sticks.forEach((k) => { const m = new T.Mesh(K(new T.CylinderGeometry(0.04, 0.03, 0.17, 10)), K(new T.MeshBasicMaterial({ visible: false }))); m.position.y = 0.08; m.userData.id = k.id; k.grip.add(m); clickables.push(m); });   // the ray test does not look inside groups: one unseen cylinder around the grip takes the touch
    pit.traverse((o) => { if (o.isMesh && o.userData.ped) { o.userData.id = o.userData.ped; clickables.push(o); } });
    const ringT = canvasTex(128, 128);
    { const g = ringT.g; g.shadowColor = '#FFD54A'; g.shadowBlur = 14; g.strokeStyle = '#FFE27A'; g.lineWidth = 9; g.beginPath(); if (g.roundRect) g.roundRect(16, 16, 96, 96, 18); else g.rect(16, 16, 96, 96); g.stroke(); }
    const ringM = K(new T.MeshBasicMaterial({ map: ringT.t, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    const ringG = K(new T.PlaneGeometry(1, 1));
    const slotM = std(0x0A0C0F, 1);
    const knurlS = knurl(0.0138, 0.0165, 0.016, 32, 0.03), knurlF = knurl(0.0135, 0.0145, 0.018, 22), knurlE = knurl(0.011, 0.012, 0.014, 16);
    /* lever profiles: an arm that rises from the slot and curves back towards the pilot */
    const armShape = (() => { const s = new T.Shape(); s.moveTo(-0.0065, 0); s.lineTo(0.0065, 0); s.quadraticCurveTo(0.008, 0.045, -0.006, 0.072); s.lineTo(-0.018, 0.072); s.quadraticCurveTo(-0.005, 0.045, -0.0065, 0); return s; })();
    const armG = extrudeX(armShape, 0.012, LEVR, 0.0015);
    function pbFace(o) {
      const g = o.face.g, d = o.d, v = S.c[d.id], pw = dcOn(S);
      g.fillStyle = '#121519'; g.fillRect(0, 0, 128, 128);
      const sh = g.createLinearGradient(0, 0, 0, 128); sh.addColorStop(0, 'rgba(255,255,255,.07)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 128);
      const one = d.lg && !d.lg[1];   // a single big name in the middle of the key
      if (!one) { g.strokeStyle = '#262A31'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 64); g.lineTo(118, 64); g.stroke(); }
      let U = { t: 'FAULT', c: COL.a, on: false }, Lw = null;
      if (d.leg === 'off') Lw = { t: 'OFF', c: COL.w, on: v === 0 };
      else if (d.leg === 'on') Lw = { t: 'ON', c: COL.b, on: v === 1 };
      else if (d.leg === 'start') { U = { t: 'AVAIL', c: COL.g, on: S.apuAv }; Lw = { t: 'ON', c: COL.b, on: v === 1 && !S.apuAv }; }
      else if (d.lg) { const L = (q) => q && q[0] ? { t: q[0], c: COL[q[1]], cap: q[2] === 'cap', on: q[2] === 'cap' ? true : q[2] === 'av' ? S.apuAv : q[2] === 'test' ? S.fireT === 1 : /^test/.test(q[2]) ? S.fireT === q[2].slice(4) : /^sq/.test(q[2]) ? S.fireT === q[2].slice(2) || S.c['fire' + q[2].slice(2)] === 1 : q[2] === 'mw' ? S.cfgWarn && !S.mwAck && S.t % 0.8 < 0.5 : q[2] === 'mc' ? S.mcOn && !S.mcAck : q[2] === 'decel' ? !S.air && S.v > 3 && v === 1 && Math.max(S.tla[0], S.tla[1]) <= TLA_DET[0] + 1 : String(q[2]).startsWith('sd:') ? S.sdSel === q[2].slice(3) : q[2] != null && v === q[2] } : null; U = L(d.lg[0]); Lw = L(d.lg[1]); }
      const lampT = S.c.annLt === 0;   // ANN LT TEST: every legend lights
      [[U, 36], [Lw, 94]].forEach(([q, y]) => {
        if (!q) return;
        g.font = '700 32px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const lit = (q.on || lampT) && pw;
        if (q.cap) g.font = '800 46px Arial, sans-serif';                  // the key's own name: big, always readable
        if (lit) { g.shadowColor = q.c; g.shadowBlur = 18; g.fillStyle = q.c; } else { g.shadowBlur = 0; g.fillStyle = q.cap ? '#EEF2F7' : '#7C8593'; }
        g.fillText(q.t, 64, one ? 66 : y, 108);
        if (lit && q.t === 'OFF') { g.strokeStyle = q.c; g.lineWidth = 3; g.strokeRect(24, y - 19, 80, 38); }
        g.shadowBlur = 0;
      });
      o.face.t.needsUpdate = true;
    }
    function addCtl(d) {
      const p = P[d.p], root = new T.Group(); root.position.set(d.x, d.y, d.z || 0); p.g.add(root); if (d.sm && d.k !== 'pb') root.scale.setScalar(d.sm);
      const o = { d, root, fp: [0.05, 0.05], top: 0.03 };
      const mark = (m) => { m.userData.id = d.id; clickables.push(m); return m; };
      if (d.k === 'pb') {
        o.face = canvasTex(128, 128);
        const faceM = K(new T.MeshStandardMaterial({ map: o.face.t, emissive: 0xFFFFFF, emissiveMap: o.face.t, emissiveIntensity: 0.9, roughness: 0.62, metalness: 0 }));
        const s = d.sm || 1;
        rboxM(0.048 * s, 0.048 * s, 0.006, 0.006 * s, M.bez, 0, 0, 0.003, root, 0.002);              // bezel ring on the panel
        const b = new T.Group(); b.position.z = 0.008; root.add(b);
        b.add(mark(new T.Mesh(rbox(0.04 * s, 0.04 * s, 0.014 * s, 0.005 * s, 0.002), M.bez)));
        const f = new T.Mesh(K(new T.PlaneGeometry(0.035 * s, 0.035 * s)), faceM); f.position.z = 0.0072; b.add(mark(f));
        o.btn = b; o.fp = [0.05 * s, 0.05 * s]; o.top = 0.018 * s;
        if (!d.nolab) PT(p, d.lab || d.n, d.x, d.y + 0.038 * s + (s < 1 ? 0.002 : 0), (d.lab ? 0.013 : 0.0122) * (s < 1 ? 0.72 : 1));
      } else if (d.k === 'tg') {
        const big = d.big ? 1.5 : 1;
        const base = new T.Mesh(K(new T.CylinderGeometry(0.009 * big, 0.0105 * big, 0.006, 20)), M.metal); base.rotation.x = Math.PI / 2; base.position.z = 0.003; root.add(base);
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const lev = new T.Mesh(K(new T.CylinderGeometry(0.0026 * big, 0.0036 * big, 0.03 * big, 12)), M.tog); lev.rotation.x = Math.PI / 2; lev.position.z = 0.016 * big; piv.add(lev);
        const tip = d.big ? new T.Mesh(rbox(0.024, 0.014, 0.02, 0.005, 0.003), M.tog) : new T.Mesh(K(new T.SphereGeometry(0.0068, 16, 12)), M.tog); tip.position.z = 0.032 * big; piv.add(tip);
        if (d.big) [-1, 1].forEach((k) => rboxM(0.004, 0.05, 0.03, 0.002, M.dark, k * 0.022, 0, 0.015, root, 0.001));   // guard ribs either side
        const hb = new T.Mesh(K(new T.BoxGeometry(0.045, 0.06, 0.05)), hit); hb.position.z = 0.02; root.add(mark(hb));
        o.fp = [0.05, 0.065]; o.top = 0.03 * big;
        if (!d.nolab) PT(p, d.lab || d.n, d.x, d.y + 0.047, d.big ? 0.0135 : 0.0122);
        const n = d.pos.length; if (!d.nolab && !d.nopos) { const lf = /^ovh/.test(d.p) && d.x > 0.1; d.pos.forEach((s, i) => PT(p, s, d.x + (lf ? -0.015 : 0.015) * big, d.y + (i - (n - 1) / 2) * 0.021, 0.0105, '#F2F5F8', lf ? 'right' : 'left')); }   // right half of the overhead: names on the left, where the lever does not cover them
      } else if (d.k === 'kn') {
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const kb = new T.Mesh(knurlS, M.knob); kb.position.z = 0.008; piv.add(mark(kb));
        const bar = new T.Mesh(rbox(0.008, 0.032, 0.01, 0.003, 0.002), M.knob); bar.position.z = 0.019; piv.add(mark(bar));
        const ln = new T.Mesh(K(new T.PlaneGeometry(0.0018, 0.013)), K(new T.MeshBasicMaterial({ color: 0xF2F5F8 }))); ln.position.set(0, 0.0085, 0.0242); piv.add(ln);
        o.fp = [0.05, 0.05]; o.top = 0.025;
        if (!d.nolab) PT(p, d.lab || d.n, d.x, d.y + (d.ly || 0.047), 0.0122);
        if (!d.nolab) d.pos.forEach((s, i) => { const a = d.ang[i], r = d.lr || 0.032; PT(p, s, d.x - Math.sin(a) * r, d.y + Math.cos(a) * r, d.ls || 0.0098); });
      } else if (d.k === 'fk') {
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const kb = new T.Mesh(knurlF, M.knob); kb.position.z = 0.009; piv.add(mark(kb));
        const cap = new T.Mesh(K(new T.CylinderGeometry(0.0095, 0.011, 0.004, 24)), M.metal); cap.rotation.x = Math.PI / 2; cap.position.z = 0.0195; piv.add(mark(cap));
        const dot = new T.Mesh(K(new T.PlaneGeometry(0.0016, 0.006)), K(new T.MeshBasicMaterial({ color: 0xF2F5F8 }))); dot.position.set(0, 0.0115, 0.0182); piv.add(dot);
        o.fp = [0.04, 0.04]; o.top = 0.02; o.ang = 0;
      } else if (d.id === 'thr') {
        /* thrust quadrant: a raised arc block with two levers turning round a pivot under the panel; engraved cheeks either side */
        const QY = d.y, QZ = -0.12, QR = 0.165, A = (deg) => deg * D2R;
        const arcPts = (r, a0, a1, n) => { const out = []; for (let i = 0; i <= n; i++) { const a = A(a0 + (a1 - a0) * i / n); out.push([QY + r * Math.sin(a), QZ + r * Math.cos(a)]); } return out; };
        const block = (r, a0, a1, w, mat, x) => { const s = new T.Shape(), q = arcPts(r, a0, a1, 32); s.moveTo(q[0][0], -0.02); q.forEach((v) => s.lineTo(v[0], v[1])); s.lineTo(q[q.length - 1][0], -0.02); s.lineTo(q[0][0], -0.02); const m = new T.Mesh(extrudeX(s, w, LEVR, Math.min(0.006, w / 3)), mat); m.position.x = x || 0; p.g.add(m); return m; };
        block(QR, -50, 40, 0.17, M.dark);
        [-0.091, 0.091].forEach((x) => block(QR + 0.014, -52, 42, 0.007, M.bez, x));
        [-0.05, 0.05].forEach((x) => { const s = new T.Shape(), o1 = arcPts(QR + 0.0015, -46, 30, 24), i1 = arcPts(QR - 0.006, 30, -46, 24); s.moveTo(o1[0][0], o1[0][1]); o1.concat(i1).forEach((v) => s.lineTo(v[0], v[1])); const sl = new T.Mesh(extrudeX(s, 0.012, LEVR, 0), slotM); sl.position.x = x; p.g.add(sl); });
        [-1, 1].forEach((sd) => {
          const ct = canvasTex(720, 400), g = ct.g, PXM = 2000, zc = -0.02;
          const toPx = (y, z) => [((sd < 0 ? -(y - QY) : (y - QY)) + 0.18) * PXM, (0.1 - (z - zc)) * PXM];
          const at = (r, deg) => toPx(QY + r * Math.sin(A(deg)), QZ + r * Math.cos(A(deg)));
          g.clearRect(0, 0, 720, 400); g.lineCap = 'round';
          [['REV', -40], ['IDLE', -24], ['CL', -4], ['FLX/MCT', 9], ['TOGA', 22]].forEach(([nm, deg]) => {
            const p0 = at(QR + 0.003, deg), p1 = at(QR + 0.012, deg);
            g.strokeStyle = nm === 'REV' ? '#FFB21F' : '#F2F5F8'; g.lineWidth = 6; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke();
            const pt = at(QR - 0.024, deg);
            g.save(); g.translate(pt[0], pt[1]); g.rotate((sd < 0 ? -1 : 1) * A(deg)); g.font = '700 26px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = nm === 'REV' ? '#FFB21F' : '#F2F5F8'; g.fillText(nm, 0, 0); g.restore();
          });
          g.strokeStyle = 'rgba(242,245,248,.75)'; g.lineWidth = 3; g.beginPath();
          for (let k = 0; k <= 20; k++) { const v = at(QR + 0.007, -24 + k); if (k) g.lineTo(v[0], v[1]); else g.moveTo(v[0], v[1]); } g.stroke();
          g.strokeStyle = 'rgba(255,178,31,.8)'; g.beginPath(); for (let k = 0; k <= 16; k++) { const v = at(QR + 0.007, -40 + k); if (k) g.lineTo(v[0], v[1]); else g.moveTo(v[0], v[1]); } g.stroke();
          ct.t.needsUpdate = true;
          const pl = new T.Mesh(K(new T.PlaneGeometry(0.36, 0.2)), K(new T.MeshBasicMaterial({ map: ct.t, transparent: true, depthWrite: false, toneMapped: false, color: 0xC8CCD2 })));
          const xa = new T.Vector3(0, sd < 0 ? -1 : 1, 0), ya = new T.Vector3(0, 0, 1), za = new T.Vector3().crossVectors(xa, ya);
          pl.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa, ya, za)); pl.position.set(sd * 0.0985, QY, zc); pl.userData.noSh = 1; p.g.add(pl);
        });
        o.QR = QR; o.QZ = QZ;
        o.lev = [-0.05, 0.05].map((x, j) => {
          const g = new T.Group(); g.position.set(x, QY, QZ); p.g.add(g);
          const arm = new T.Mesh(armG, M.metal); arm.position.z = QR - 0.006; g.add(mark(arm)); arm.userData.ix = j;
          /* tall flat black stem (narrow neck, rounded paddle, neck again) with a white barrel grip pointing outwards */
          const sx = j ? 1 : -1, stx = -0.03 * sx, z0 = QR - 0.008;
          const ss = new T.Shape();
          ss.moveTo(-0.011, z0); ss.lineTo(0.011, z0); ss.lineTo(0.012, z0 + 0.016); ss.quadraticCurveTo(0.026, (z0 + 0.022 + 0.028), 0.025, (z0 + 0.036 + 0.028));
          ss.lineTo(0.022, (z0 + 0.058 + 0.028)); ss.quadraticCurveTo(0.02, (z0 + 0.07 + 0.028), 0.008, (z0 + 0.074 + 0.028)); ss.lineTo(0.008, (z0 + 0.104 + 0.028)); ss.lineTo(-0.012, (z0 + 0.104 + 0.028));
          ss.lineTo(-0.012, (z0 + 0.074 + 0.028)); ss.quadraticCurveTo(-0.027, (z0 + 0.068 + 0.028), -0.027, (z0 + 0.054 + 0.028)); ss.lineTo(-0.025, (z0 + 0.028 + 0.028));
          ss.quadraticCurveTo(-0.022, z0 + 0.018, -0.011, z0 + 0.015); ss.lineTo(-0.011, z0);
          const stm = new T.Mesh(extrudeX(ss, 0.022, LEVR, 0.003), std(0x3A3F47, 0.45, 0.25)); stm.position.x = stx; g.add(mark(stm)); stm.userData.ix = j;
          const tube = (r, len, x, z, mat, y) => { const m = new T.Mesh(K(new T.CylinderGeometry(r, r, len, 24)), mat); m.rotation.z = Math.PI / 2; m.position.set(x, y || 0, z); g.add(m); return m; };
          const gz = QR + 0.124;
          const grip = tube(0.0175, 0.048, sx * 0.004, gz, M.white, -0.002); mark(grip); grip.userData.ix = j;
          [-0.019, 0.027].forEach((dx) => tube(0.0192, 0.006, sx * dx, gz, M.white, -0.002));   // collars at both ends of the barrel
          tube(0.009, 0.004, sx * 0.0315, gz, M.metal, -0.002); tube(0.0045, 0.004, sx * 0.0335, gz, M.knob, -0.002);   // disconnect button
          /* reverse latch in front of the stem: lift it to unlock the reverse range */
          const lt = new T.Group(); lt.position.set(stx, 0.03, QR + 0.08); g.add(lt);
          const lb = new T.Mesh(rbox(0.009, 0.026, 0.007, 0.002, 0.001), M.knob); lt.add(lb);
          const tip = new T.Mesh(K(new T.CylinderGeometry(0.0075, 0.0075, 0.018, 16)), M.white); tip.rotation.z = Math.PI / 2; tip.position.set(0, 0.016, 0); lt.add(tip);
          [lb, tip].forEach((m) => { m.userData.id = 'rev'; clickables.push(m); });
          g.latch = lt; return g;
        });
        o.fp = [0.17, 0.13]; o.top = QR + 0.04;
        PT(p, 'THR', 0, 0.215, 0.015); PT(p, '1', -0.05, -0.115, 0.014); PT(p, '2', 0.05, -0.115, 0.014);
      } else if (d.k === 'vx') {
        o.fp = [0.12, 0.05]; o.top = 0.16;
      } else if (d.id === 'flap') {
        /* flap gate: slot with a notch at every position; the handle must be lifted to leave a notch */
        const y0 = d.ys[d.ys.length - 1] - 0.016, y1 = d.ys[0] + 0.016;
        const slot = new T.Mesh(rbox(0.011, y1 - y0, 0.004, 0.005, 0.001), slotM); slot.position.set(d.x, (y0 + y1) / 2, 0.001); p.g.add(slot);
        d.ys.forEach((y) => { const nt = new T.Mesh(rbox(0.012, 0.007, 0.004, 0.002, 0.001), slotM); nt.position.set(d.x + 0.009, y, 0.001); p.g.add(nt); });
        o.mov = root; root.position.y = d.ys[0];
        const lifter = new T.Group(); root.add(lifter); o.lifter = lifter;
        const stem = new T.Mesh(K(new T.CylinderGeometry(0.0045, 0.0055, 0.05, 12)), M.metal); stem.rotation.x = Math.PI / 2; stem.position.z = 0.025; lifter.add(mark(stem));
        const af = new T.Shape(); af.moveTo(-0.012, 0); af.quadraticCurveTo(-0.012, 0.012, 0, 0.011); af.quadraticCurveTo(0.014, 0.008, 0.016, 0); af.quadraticCurveTo(0.012, -0.006, 0, -0.007); af.quadraticCurveTo(-0.012, -0.007, -0.012, 0);
        const grip = new T.Mesh(extrudeX(af, 0.058, LEVR, 0.002), M.white); grip.position.z = 0.056; lifter.add(mark(grip));
        o.fp = [0.07, 0.04]; o.top = 0.07;
        d.pos.forEach((s, i) => PT(p, s, d.x + 0.04, d.ys[i], 0.0115, '#F2F5F8', 'left'));
        PT(p, 'FLAPS', d.x, d.ys[d.ys.length - 1] - 0.034, 0.014);
      } else if (d.id === 'splr') {
        const y0 = d.ys[3] - 0.016, y1 = d.ys[0] + 0.016;
        const slot = new T.Mesh(rbox(0.011, y1 - y0, 0.004, 0.005, 0.001), slotM); slot.position.set(d.x, (y0 + y1) / 2, 0.001); p.g.add(slot);
        o.mov = root; root.position.y = d.ys[0];
        const lifter = new T.Group(); root.add(lifter); o.lifter = lifter;
        const stem = new T.Mesh(K(new T.CylinderGeometry(0.004, 0.005, 0.04, 10)), M.metal); stem.rotation.x = Math.PI / 2; stem.position.z = 0.02; lifter.add(mark(stem));
        /* grey stem, white wedge head with its name */
        stem.scale.y = 1.6; stem.position.z = 0.032;
        const sg = new T.Shape(); sg.moveTo(-0.011, 0); sg.lineTo(0.013, 0); sg.quadraticCurveTo(0.019, 0.002, 0.017, 0.014); sg.lineTo(0.01, 0.022); sg.lineTo(-0.012, 0.014); sg.lineTo(-0.011, 0);
        const grip = new T.Mesh(extrudeX(sg, 0.034, LEVR, 0.003), M.white); grip.position.z = 0.062; lifter.add(mark(grip));
        o.fp = [0.05, 0.04]; o.top = 0.088;
        PT(p, 'SPEED BRAKE', d.x, d.ys[3] - 0.034, 0.0115);
        PT(p, 'RET', d.x - 0.03, d.ys[0] + 0.006, 0.0105, '#F2F5F8', 'right'); PT(p, 'ARM', d.x - 0.03, d.ys[0] - 0.014, 0.009, '#F2F5F8', 'right');
        PT(p, '1/2', d.x - 0.03, d.ys[2], 0.0105, '#F2F5F8', 'right'); PT(p, 'FULL', d.x - 0.03, d.ys[3], 0.0105, '#F2F5F8', 'right');
      } else if (d.k === 'pk') {
        /* parking brake: T-handle, pull and turn */
        rboxM(0.05, 0.05, 0.006, 0.024, M.bez, 0, 0, 0.003, root, 0.002);
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const sh = new T.Mesh(K(new T.CylinderGeometry(0.006, 0.007, 0.03, 12)), M.metal); sh.rotation.x = Math.PI / 2; sh.position.z = 0.015; piv.add(mark(sh));
        const tb = new T.Mesh(rbox(0.06, 0.016, 0.016, 0.0075, 0.004), M.knob); tb.position.z = 0.034; piv.add(mark(tb));
        o.fp = [0.07, 0.07]; o.top = 0.045;
        PT(p, 'PARK BRK', d.x, d.y + 0.042, 0.0115); PT(p, 'OFF', d.x - 0.034, d.y + 0.018, 0.0095); PT(p, 'ON', d.x + 0.034, d.y - 0.018, 0.0095);
      } else if (d.k === 'whl') {
        /* pitch trim wheels: one in each side of the pedestal, rims showing through slots; the THS scale with its pointer is on the side wall */
        const tg = K(new T.CylinderGeometry(0.075, 0.075, 0.022, 48)); tg.rotateZ(Math.PI / 2);
        const rimG = K(new T.TorusGeometry(0.075, 0.0035, 6, 48)); rimG.rotateY(Math.PI / 2);
        o.wh = [-1, 1].map((sd) => {
          const g = new T.Group(); g.position.set(sd * 0.226, d.y, -0.052); p.g.add(g);
          g.add(mark(new T.Mesh(tg, M.knob)));
          [-0.0105, 0.0105].forEach((x) => { const r = new T.Mesh(rimG, M.metal); r.position.x = x; g.add(r); });
          for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, st2 = new T.Mesh(rbox(0.023, 0.012, 0.004, 0.002, 0.001), M.white); st2.position.set(0, Math.sin(a) * 0.0755, Math.cos(a) * 0.0755); st2.rotation.x = -a; g.add(st2); }
          const sl = new T.Mesh(rbox(0.03, 0.16, 0.004, 0.004, 0.001), slotM); sl.position.set(sd * 0.226, d.y, 0.0015); p.g.add(sl);
          return g;
        });
        /* side-wall scale: canvas plane on each outer face, pointer slides along it */
        o.ptr = [-1, 1].map((sd) => {
          const ct = canvasTex(256, 96), g = ct.g; g.fillStyle = '#0C0F12'; g.fillRect(0, 0, 256, 96);
          g.strokeStyle = '#F2F5F8'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 30); g.lineTo(236, 30); g.stroke();
          for (let k = 0; k <= 8; k++) { const x = 20 + k * 27; g.beginPath(); g.moveTo(x, 30); g.lineTo(x, k % 2 ? 40 : 46); g.stroke(); }
          g.font = '700 20px Arial, sans-serif'; g.fillStyle = '#F2F5F8'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('UP', sd < 0 ? 236 : 20, 72); g.fillText('DN', sd < 0 ? 20 : 236, 72); g.fillText('0', sd < 0 ? 69 : 187, 72); g.beginPath(); g.moveTo(sd < 0 ? 69 : 187, 24); g.lineTo(sd < 0 ? 69 : 187, 52); g.stroke(); g.fillText('PITCH TRIM', 128, 12);
          ct.t.needsUpdate = true;
          const pl = new T.Mesh(K(new T.PlaneGeometry(0.16, 0.06)), K(new T.MeshBasicMaterial({ map: ct.t, toneMapped: false, color: 0xC8CCD2 })));
          const xa = new T.Vector3(0, sd < 0 ? -1 : 1, 0), ya = new T.Vector3(0, 0, 1), za = new T.Vector3().crossVectors(xa, ya);
          pl.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa, ya, za)); pl.position.set(sd * 0.2515, d.y, -0.04); pl.userData.noSh = 1; p.g.add(pl);
          const m = new T.Mesh(K(new T.ConeGeometry(0.0045, 0.012, 3)), M.white); m.rotation.x = Math.PI; m.position.set(sd * 0.253, d.y, -0.022); p.g.add(m); return m;
        });
        o.fp = [0.04, 0.16]; o.top = 0.03; root.position.x = -0.226;
      } else if (d.k === 'rk') {
        /* rudder trim knob with its L / R readout */
        const piv = new T.Group(); root.add(piv); o.piv = piv;
        const kb = new T.Mesh(knurlS, M.knob); kb.position.z = 0.008; piv.add(mark(kb));
        const ln = new T.Mesh(K(new T.PlaneGeometry(0.0018, 0.013)), K(new T.MeshBasicMaterial({ color: 0xF2F5F8 }))); ln.position.set(0, 0.0085, 0.0162); piv.add(ln);
        o.win = canvasTex(160, 56);
        const wm = new T.Mesh(K(new T.PlaneGeometry(0.05, 0.0175)), K(new T.MeshBasicMaterial({ map: o.win.t, toneMapped: false }))); wm.position.set(0, -0.034, 0.0015); wm.userData.noSh = 1; root.add(wm);
        o.fp = [0.06, 0.08]; o.top = 0.025;
        PT(p, 'RUD TRIM', d.x, d.y + 0.04, 0.0115); PT(p, 'L', d.x - 0.03, d.y, 0.01); PT(p, 'R', d.x + 0.03, d.y, 0.01);
      } else if (d.id === 'gear') {
        const slot = new T.Mesh(rbox(0.012, 0.09, 0.004, 0.005, 0.001), slotM); slot.position.set(d.x, -0.095, 0.001); p.g.add(slot);
        o.mov = root; root.position.y = d.ys[0];
        const stem = new T.Mesh(K(new T.CylinderGeometry(0.005, 0.006, 0.06, 12)), M.metal); stem.rotation.x = Math.PI / 2; stem.position.z = 0.03; root.add(mark(stem));
        const wh = new T.Mesh(K(new T.CylinderGeometry(0.019, 0.019, 0.014, 24)), M.white); wh.rotation.z = Math.PI / 2; wh.position.z = 0.064; root.add(mark(wh));
        const tyre = new T.Mesh(K(new T.TorusGeometry(0.0185, 0.003, 8, 24)), M.knob); tyre.rotation.y = Math.PI / 2; tyre.position.z = 0.064; root.add(tyre);
        o.fp = [0.06, 0.06]; o.top = 0.08;
        PT(p, 'UP', d.x - 0.026, d.ys[1], 0.012, '#F2F5F8', 'right'); PT(p, 'DOWN', d.x - 0.026, d.ys[0], 0.012, '#F2F5F8', 'right');
      }
      const ring = new T.Mesh(ringG, ringM); ring.scale.set(o.fp[0] * 1.5, o.fp[1] * 1.5, 1); ring.position.z = o.top + 0.004; ring.renderOrder = 10; ring.visible = false; ring.userData.noSh = 1;
      (o.mov || root).add(ring); o.ring = ring;
      /* contact shadow on the panel face under each control (cheap ambient occlusion) */
      if (d.k !== 'lv' && d.k !== 'vx' && !d.z && p.ct) { const g = p.ct.g, r = p.S(Math.min(0.03, Math.max(o.fp[0], o.fp[1]) * 0.48)) * (d.sm && d.k !== 'pb' ? d.sm : 1), cx = p.X(d.x), cy = p.Y(d.y - 0.003);
        const sh = g.createRadialGradient(cx, cy, r * 0.25, cx, cy, r); sh.addColorStop(0, 'rgba(14,20,30,.24)'); sh.addColorStop(1, 'rgba(4,6,10,0)'); g.fillStyle = sh; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); p.ct.t.needsUpdate = true; }
      CT[d.id] = o;
    }
    ['ovh', 'ovh2', 'ped', 'ped3', 'fcu', 'mip', 'efl', 'efr', 'gwl', 'gwr'].forEach((k) => paintBase(P[k]));
    CTL.forEach(addCtl);
    ['ovh', 'ovh2', 'ped'].forEach((k) => paintSections(P[k]));
    [['RMP 2', -0.12, 0.062, 0.011], ['STBY', -0.055, -0.03, 0.0075], ['ACP 2', -0.12, -0.038, 0.0085]].forEach(([s, x, y, z]) => PT(P.ped3, s, x, y, z));
    /* from the pilot's eye the glareshield hides the main panel above y = 0.176: keep lettering under 0.17 */
    PT(P.mip, 'SWITCHING', -0.392, 0.154, 0.01);
    [['ATT HDG'], ['AIR DATA'], ['EIS DMC'], ['ECAM/ND XFR']].forEach(([s], i) => PT(P.mip, s, -0.392, 0.12 - i * 0.078, 0.0078));
    OVH_TXT.forEach(([s, x, y, z]) => PT(P.ovh, s, x, y, z));
    const PP = P.ped;
    /* aft pedestal: radio panel (ACTIVE / STBY windows) and transponder code window; painted for now, driven later */
    /* aft pedestal lettering; the radio / transponder windows are live (rmpDraw) */
    [['MASTER', -0.065, -0.235, 0.0105], ['ON', -0.152, -0.172, 0.0085], ['OFF', -0.152, -0.198, 0.0085],
     ['RMP 1', -0.12, -0.275, 0.011], ['ATC', 0.12, -0.275, 0.011], ['STBY', -0.055, -0.373, 0.0075], ['XPDR', 0.06, -0.373, 0.0075], ['CODE', 0.12, -0.373, 0.0075], ['TCAS', 0.185, -0.373, 0.0075],
      ['ACP', -0.12, -0.386, 0.0085], ['WX SYS', 0.04, -0.428, 0.0072], ['WX MODE', 0.095, -0.428, 0.0072], ['TILT', 0.15, -0.428, 0.0072], ['GAIN', 0.205, -0.428, 0.0072], ['DOOR', -0.185, -0.472, 0.009]].forEach(([s, x, y, z]) => PT(PP, s, x, y, z));
    let radW = null; const mkRadW = () => [-0.12, 0.12].map((x) => { const t = canvasTex(320, 48), m = new T.Mesh(K(new T.PlaneGeometry(0.18, 0.027)), scrM(t.t)); m.position.set(x, -0.305, 0.0016); m.userData.noSh = 1; PP.g.add(m); return t; });
    let radW2 = null, radW3 = null, ovW = null, ovKey = '';
    let radKey = '';
    function rmpDraw() {
      if (!radW) radW = mkRadW();
      if (!radW2) { radW2 = canvasTex(320, 48); const m = new T.Mesh(K(new T.PlaneGeometry(0.18, 0.027)), scrM(radW2.t)); m.position.set(-0.12, 0.032, 0.0016); m.userData.noSh = 1; P.ped3.g.add(m); }
      if (!radW3) { radW3 = canvasTex(640, 96); radW3.g.scale(2, 2); const m = new T.Mesh(K(new T.PlaneGeometry(0.2, 0.03)), scrM(radW3.t)); m.position.set(-0.5, 0.055, 0.0016); m.userData.noSh = 1; P.ovh2.g.add(m); }
      const c = S.c, dc = dcOn(S), key = [dc, c.rmpK, S.rmpAct, c.rmpK2, S.rmpAct2, c.rmpK3, S.rmpAct3, c.atcCode, c.atcMode, c.tcas].join('|'); if (key === radKey) return; radKey = key;
      const win = (t, a, b, ca, cb) => { const g = t.g; g.fillStyle = '#121519'; g.fillRect(0, 0, 320, 48); [[6, a, ca], [166, b, cb]].forEach(([x, s, col]) => { g.fillStyle = '#06080A'; g.fillRect(x, 4, 148, 40); if (dc) { g.shadowColor = col; g.shadowBlur = 6; T2(g, s, x + 74, 25, 30, col); g.shadowBlur = 0; } }); t.t.needsUpdate = true; };
      win(radW[0], S.rmpAct || '121.800', RMP_F[c.rmpK], COL.o, COL.o);
      win(radW[1], XPDR_C[c.atcCode], ['STBY', 'AUTO', 'ON'][c.atcMode] + ' ' + ['', 'TA', 'TA/RA'][c.tcas], COL.o, COL.w);
      win(radW3, S.rmpAct3 || '121.500', RMP_F[c.rmpK3], COL.o, COL.o);
      win(radW2, S.rmpAct2 || '119.100', RMP_F[c.rmpK2], COL.o, COL.o);
    }
    /* overhead windows: battery volts (read straight off the batteries, so they show with everything switched off) and the ADIRS ON BAT light */
    function ovhWin() {
      if (!ovW) ovW = [[0.088, 0.026, 0, -0.032], [0.052, 0.02, -0.405, 0.258]].map(([w, h, x, y]) => { const t = canvasTex(Math.round(w * 5000), Math.round(h * 5000)), m = new T.Mesh(K(new T.PlaneGeometry(w, h)), scrM(t.t)); m.position.set(x, y, 0.0016); m.userData.noSh = 1; P.ovh.g.add(m); return t; });
      const v = [0, 1].map((i) => batV(S, i).toFixed(1)), ob = (dcOn(S) && !acOn(S) && [1, 2, 3].some((i) => S.c['ir' + i] > 0)) || (S.c.annLt === 0 && dcOn(S)), key = v.join() + ob; if (key === ovKey) return; ovKey = key;
      { const g = ovW[0].g; g.fillStyle = '#121519'; g.fillRect(0, 0, 440, 130); [6, 224].forEach((x, i) => { g.fillStyle = '#06080A'; g.fillRect(x, 8, 210, 114); T2(g, v[i], x + 90, 68, 78, COL.g); T2(g, 'V', x + 188, 82, 40, COL.w); }); ovW[0].t.needsUpdate = true; }
      { const g = ovW[1].g; g.fillStyle = '#0A0C0F'; g.fillRect(0, 0, 260, 100); g.strokeStyle = '#3A4049'; g.lineWidth = 4; g.strokeRect(2, 2, 256, 96); T2(g, 'ON BAT', 130, 52, 56, ob ? COL.a : '#5D6774'); ovW[1].t.needsUpdate = true; }
    }
    /* display units on the main panel: PFD 1 · ND 1 · E/WD · SD · ND 2 · PFD 2 (ND at 512 px so its text stays sharp).
       Each sits in a deep rounded bezel behind a glass face: the picture is the emissive map, a clear coat adds a faint reflection. */
    const MP = P.mip, du = [], duM = [], DU_AT = [[-0.82, 0.01], [-0.57, 0.01], [0, 0.07], [0, -0.132], [0.57, 0.01], [0.82, 0.01]];
    const scrM = (t) => K(new T.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xFFFFFF, emissiveMap: t, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, toneMapped: false }));
    DU_AT.forEach(([x, y], i) => {
      const z = i === 2 || i === 3 ? 0.85 : 1;   // the two ECAM screens are a little smaller: both must fit between the glareshield and the MCDUs
      rboxM(0.236 * z, 0.236 * z, 0.03, 0.014, M.bez, x, y, 0.012, MP.g, 0.004);
      /* drawn in 256 (ND: 512) units on a finer canvas, so the text stays sharp on high-density screens */
      const W0 = i === 1 || i === 4 ? 512 : 256, px = small ? 512 : 1024, ct = canvasTex(px, px); ct.W = W0; ct.g.scale(px / W0, px / W0);
      const scr = new T.Mesh(K(new T.PlaneGeometry(0.2 * z, 0.2 * z)), scrM(ct.t)); scr.position.set(x, y, 0.0275); duM.push(scr); scr.userData.noSh = 1; MP.g.add(scr);
      scr.userData.id = 'du' + i; clickables.push(scr);   // tap a screen to see it large
      du.push(ct);
    });
    const isis = canvasTex(384, 384); isis.g.scale(3, 3);
    let isisM; { rboxM(0.11, 0.169, 0.024, 0.01, M.bez, -0.29, 0.0705, 0.01, MP.g, 0.003);
      const bl = canvasTex(128, 32); bl.g.fillStyle = '#0E1013'; bl.g.fillRect(0, 0, 128, 32); T2(bl.g, 'BARO', 64, 17, 26, '#F2F5F8'); bl.t.needsUpdate = true; const bm = new T.Mesh(K(new T.PlaneGeometry(0.024, 0.006)), K(new T.MeshBasicMaterial({ map: bl.t }))); bm.position.set(-0.256, -0.0075, 0.0224); bm.userData.noSh = 1; MP.g.add(bm);
      const sc2 = isisM = new T.Mesh(K(new T.PlaneGeometry(0.09, 0.09)), scrM(isis.t)); sc2.position.set(-0.29, 0.1, 0.0225); sc2.userData.noSh = 1; MP.g.add(sc2); }
    /* clock: UTC on top, chrono (CHRONO button on the glareshield: start · stop · reset) and elapsed time below */
    const clk = canvasTex(384, 384); clk.g.scale(3, 3);
    { const m = new T.Mesh(K(new T.CircleGeometry(0.036, 40)), scrM(clk.t)); m.position.set(-0.29, -0.12, 0.0135); m.userData.noSh = 1; MP.g.add(m); }
    { const g = MP.ct.g;
      PT(MP, 'LDG GEAR', 0.29, 0.03, 0.015); [-0.03, 0, 0.03].forEach((dx) => { g.fillStyle = '#0C0F12'; g.fillRect(MP.X(0.29 + dx - 0.013), MP.Y(-0.004), MP.S(0.026), MP.S(0.022)); });
      PT(MP, 'AUTO BRK', 0.29, 0.161, 0.013); ['LO', 'MED', 'MAX'].forEach((s, i) => PT(MP, s, 0.245 + i * 0.045, 0.142, 0.009)); PT(MP, 'A/SKID', 0.4, 0.15, 0.01); PT(MP, 'N/W STRG', 0.4, 0.138, 0.008);
      PT(MP, 'CLOCK', -0.29, -0.055, 0.013); g.fillStyle = '#0C0F12'; g.beginPath(); g.arc(MP.X(-0.29), MP.Y(-0.12), MP.S(0.04), 0, 7); g.fill(); }
    rboxM(0.09, 0.09, 0.012, 0.04, M.bez, -0.29, -0.12, 0.006, MP.g, 0.003);
    /* lettering of the pilots' strips, loudspeaker grilles, triple brake pressure gauge */
    CTL.forEach((d) => { if (d.side) PT(MP, d.lab, d.x, d.y + (d.k === 'pb' ? 0.0275 : d.k === 'tg' ? 0.03 : 0.0255), 0.0072); });
    [-0.992, 0.992].forEach((x) => { const g = MP.ct.g; g.fillStyle = '#4A545F'; g.beginPath(); g.arc(MP.X(x), MP.Y(0.055), MP.S(0.04), 0, 7); g.fill(); g.fillStyle = '#0D1014';
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (Math.hypot(i, j) < 6.3) { g.beginPath(); g.arc(MP.X(x + i * 0.0058), MP.Y(0.055 + j * 0.0058), MP.S(0.0018), 0, 7); g.fill(); } });
    const tri = canvasTex(256, 256);
    rboxM(0.082, 0.082, 0.012, 0.01, M.bez, 0.402, -0.088, 0.006, MP.g, 0.003);
    { const m = new T.Mesh(K(new T.PlaneGeometry(0.072, 0.072)), scrM(tri.t)); m.position.set(0.402, -0.088, 0.0135); m.userData.noSh = 1; MP.g.add(m); }
    let triKey = '';
    function sideDraw() {   // what the strips change: screen brightness and swap, floor light, brake gauge
      const c = S.c, on = [0, 0.4, 1];
      [['L', 0, 1], ['R', 5, 4]].forEach(([k, pf, nd]) => {
        const a = c['xfr' + k] ? nd : pf, b = c['xfr' + k] ? pf : nd;
        [[pf, a, c['brP' + k]], [nd, b, c['brN' + k]]].forEach(([at, src, v]) => { const m = duM[at]; m.material.emissiveMap = du[src].t; m.material.emissiveIntensity = on[v]; m.userData.id = 'du' + src; });
      });
      M.floor.emissiveIntensity = [0, 0.25, 0.6][Math.max(c.flL, c.flR)];
      const br = c.park ? 2.6 : 0, key = br + '|' + dcOn(S); if (key === triKey) return; triKey = key;
      const g = tri.g; g.fillStyle = '#0B0D10'; g.fillRect(0, 0, 256, 256);
      const dial = (x, y, rr, a0, a1, max, v, step) => {
        g.strokeStyle = '#F2F5F8'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, rr, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
        for (let i = 0; i <= max; i += step) { const a = a0 + (a1 - a0) * i / max, C = Math.cos(a), N = Math.sin(a); L2(g, x + C * rr, y + N * rr, x + C * (rr - 10), y + N * (rr - 10), '#F2F5F8', 3); if (max === 4 || i % 3 === 0) T2(g, String(i), x + C * (rr + 13), y + N * (rr + 13), 17, '#F2F5F8'); }
        const a = a0 + (a1 - a0) * v / max; L2(g, x, y, x + Math.cos(a) * (rr - 6), y + Math.sin(a) * (rr - 6), '#FFD54A', 5); g.fillStyle = '#2B3138'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
      };
      dial(128, 92, 58, -Math.PI * 0.9, -Math.PI * 0.1, 4, 3, 1); T2(g, 'ACCU PRESS', 128, 116, 18, '#F2F5F8');
      dial(34, 194, 52, Math.PI * 0.32, -Math.PI * 0.32, 3, br, 1); dial(222, 194, 52, Math.PI * 0.68, Math.PI * 1.32, 3, br, 1);
      T2(g, 'BRAKES', 128, 184, 17, '#F2F5F8'); T2(g, 'PSI x1000', 128, 206, 14, '#F2F5F8'); tri.t.needsUpdate = true;
    }
    const gearLights = [-0.03, 0, 0.03].map((dx) => { const m = new T.Mesh(K(new T.PlaneGeometry(0.022, 0.018)), K(new T.MeshBasicMaterial({ color: 0x14171C, toneMapped: false }))); m.position.set(0.29 + dx, 0.007, 0.0015); m.userData.noSh = 1; MP.g.add(m); return m; });
    [P.efl, P.efr].forEach((p) => { [['BARO', -0.103], ['1', -0.055], ['ND MODE', 0], ['2', 0.05], ['RANGE', 0.1]].forEach(([s, x]) => PT(p, s, x, -0.002, 0.0082)); [-0.055, 0.05].forEach((x) => { PT(p, 'VOR', x + 0.017, -0.017, 0.0062, '#F2F5F8', 'left'); PT(p, 'ADF', x + 0.017, -0.036, 0.0062, '#F2F5F8', 'left'); }); dirty(p); });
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
      CTL.forEach((d) => { if (d.p === 'fcu' && d.k === 'pb') PT(p, d.lab, d.x, -0.008, 0.0085); });
      dirty(p);
    }
    paintFCU();
    ['ovh', 'ovh2', 'ped', 'ped3', 'mip', 'gwl', 'gwr'].forEach((k) => dirty(P[k]));
    /* everything in the deck casts and receives the sun's shadow (rings, screens and glass excluded) */
    pit.traverse((o) => { if (o.isMesh && !o.userData.noSh) { o.castShadow = !o.userData.floor; o.receiveShadow = true; } });

    /* MCDUs: one keypad texture shared by both units, a live screen each; keys found from the hit UV */
    const mcduKp = canvasTex(600, 720);
    { const g = mcduKp.g;
      g.fillStyle = '#2A313B'; g.fillRect(0, 0, 600, 720);
      g.fillStyle = '#05070A'; g.fillRect(84, 24, 432, 282);
      [['FAIL', 20], ['FM', 114], ['MCDU MENU', 490]].forEach(([s, x]) => { g.fillStyle = '#14171C'; g.fillRect(x, 306, 74, 12); g.font = '700 9px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4E5662'; g.fillText(s, x + 37, 312); });
      MCDU_KEYS.forEach((k) => {
        const page = k.y >= 322 && k.y < 460, lsk = /^[LR][1-6]$/.test(k.k), alpha = k.y >= 470 && k.x >= 222;
        const gr = g.createLinearGradient(0, k.y, 0, k.y + k.h); gr.addColorStop(0, page ? '#3D4652' : '#464E59'); gr.addColorStop(1, page ? '#262C35' : '#2B313A');
        g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(k.x, k.y, k.w, k.h, 6) : g.rect(k.x, k.y, k.w, k.h); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#F2F5F8'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const t = k.lab, two = t.includes(' ') && page;
        g.font = '700 ' + (lsk ? 18 : page ? (two || t.length > 5 ? 12 : 14) : alpha ? 17 : 19) + 'px Arial, sans-serif';
        if (two) { const [a, b] = [t.slice(0, t.indexOf(' ')), t.slice(t.indexOf(' ') + 1)]; g.fillText(a, k.x + k.w / 2, k.y + k.h / 2 - 7); g.fillText(b, k.x + k.w / 2, k.y + k.h / 2 + 7); }
        else g.fillText(t, k.x + k.w / 2, k.y + k.h / 2 + 1);
      });
      mcduKp.t.needsUpdate = true; }
    /* raised keys: a pillow-shaped cap per key that samples its own patch of the keypad texture, so the UV hit test
       works on the caps unchanged; the plate under them gets a second texture with a soft shadow round every key */
    const mcduPl = canvasTex(600, 720);
    { const g = mcduPl.g; g.drawImage(mcduKp.t.image, 0, 0);
      g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 9; g.shadowOffsetY = 5; g.fillStyle = '#0B0E13';
      MCDU_KEYS.forEach((k) => { g.beginPath(); g.roundRect ? g.roundRect(k.x, k.y, k.w, k.h, 8) : g.rect(k.x, k.y, k.w, k.h); g.fill(); });
      mcduPl.t.needsUpdate = true; }
    const mcduPlM = K(new T.MeshStandardMaterial({ map: mcduPl.t, roughness: 0.7, metalness: 0.05 }));
    const mcduCapM = K(new T.MeshStandardMaterial({ map: mcduKp.t, roughness: 0.42, metalness: 0.08 }));
    const CAP_Z = 0.0062, CAP_H = 0.0058;
    const capG = MCDU_KEYS.map((k) => {
      const w = k.w / 3000, h = k.h / 3000, cx = (k.x + k.w / 2) / 3000 - 0.1, cy = 0.12 - (k.y + k.h / 2) / 3000;
      const geo = K(new T.PlaneGeometry(w, h, 16, 12)), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let n = 0; n < p.count; n++) {
        const x = p.getX(n), y = p.getY(n), fx = 1 - Math.pow(Math.abs(2 * x / w), 5), fy = 1 - Math.pow(Math.abs(2 * y / h), 5);
        p.setZ(n, CAP_H * Math.pow(Math.max(0, fx * fy), 0.3));
        uv.setXY(n, (cx + x + 0.1) / 0.2, (cy + y + 0.12) / 0.24);
      }
      geo.computeVertexNormals();
      return { geo, cx, cy };
    });
    const MCDU = [-0.118, 0.118].map((x, i) => {
      const y = 0.42, g = new T.Group(); g.position.set(x, y, 0); PP.g.add(g);
      rboxM(0.214, 0.254, 0.02, 0.008, M.bez, 0, 0, -0.004, g, 0.003);
      const kp = new T.Mesh(K(new T.PlaneGeometry(0.2, 0.24)), mcduPlM); kp.position.z = 0.006; g.add(kp);
      kp.userData.id = 'mcdu' + (i + 1); kp.userData.mcdu = i; clickables.push(kp);
      const caps = {};
      MCDU_KEYS.forEach((k, n) => {
        const c = new T.Mesh(capG[n].geo, mcduCapM); c.position.set(capG[n].cx, capG[n].cy, CAP_Z); c.castShadow = c.receiveShadow = true;
        c.userData.id = kp.userData.id; c.userData.mcdu = i; g.add(c); clickables.push(c); caps[k.k] = c;
      });
      const scr = canvasTex(480, 280), sm = new T.Mesh(K(new T.PlaneGeometry(0.14, 0.09)), scrM(scr.t));
      sm.position.set(0, 0.12 - 165 / 3000, 0.0072); sm.userData.noSh = 1; g.add(sm);
      const ring = new T.Mesh(ringG, ringM); ring.visible = false; ring.renderOrder = 10; ring.userData.noSh = 1; ring.position.z = 0.012; g.add(ring);
      return { g, kp, caps, scr, ring, key: '', i };
    });
    /* key centre in MCDU-local metres (keypad 600×720 px over 0.2×0.24 m) */
    const keyLocal = (k) => new T.Vector3((k.x + k.w / 2) / 3000 - 0.1, 0.12 - (k.y + k.h / 2) / 3000, 0.0065);
    function drawMCDU(i) {
      const m = MCDU[i], u = S.mcdu[i], g = m.scr.g, W = 480, H = 280, cw = W / 24, rh = H / 14;
      g.fillStyle = '#05070A'; g.fillRect(0, 0, W, H);
      if (!acOn(S)) { g.font = '700 13px Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(200,210,225,.3)'; g.fillText('NO POWER', W / 2, H / 2 - 4); g.font = '12px Tahoma, sans-serif'; g.fillText('ต้องมีไฟ AC', W / 2, H / 2 + 14); m.scr.t.needsUpdate = true; return; }
      g.globalAlpha = clamp(u.brt, 0.35, 1);
      mcduPage(S, u).forEach(([r, c, t, col, sm, al]) => {
        g.font = '700 ' + (sm ? 15 : 20) + 'px "Courier New", monospace'; g.textBaseline = 'middle'; g.fillStyle = col;
        const w = t.length * cw, x0 = al === 'r' ? c * cw - w : al === 'c' ? c * cw - w / 2 + cw / 2 : c * cw;
        [...t].forEach((ch, j) => {
          const x = x0 + j * cw + cw / 2, y = r * rh + rh / 2;
          if (ch === '□') { g.strokeStyle = col; g.lineWidth = 1.5; g.strokeRect(x - cw * 0.36, y - rh * 0.36, cw * 0.72, rh * 0.72); }
          else { g.textAlign = 'center'; g.fillText(ch, x, y + 1); }
        });
      });
      /* scratchpad */
      const sp = u.msg || u.sp;
      g.font = '700 20px "Courier New", monospace'; g.textAlign = 'center'; g.fillStyle = u.msg ? MC.A : MC.W;
      [...sp].forEach((ch, j) => g.fillText(ch, j * cw + cw / 2, 13 * rh + rh / 2 + 1));
      g.globalAlpha = 1;
      m.scr.t.needsUpdate = true;
    }
    /* ---------- iPad (EFB) on an arm by the captain's side window; it runs on its own battery, so it is always on ---------- */
    const IPB = { fill: [36, 470, 528, 124], ready: [36, 616, 528, 124] };   // buttons on the 600 × 800 screen
    const ipad = (() => {
      const g = new T.Group(), P = VIEWS.ipad.a; g.position.set(P[0], P[1], P[2]); pit.add(g); g.lookAt(-0.5, 1.3, 0.32);
      const body = rboxM(0.172, 0.226, 0.008, 0.012, M.bez, 0, 0, -0.0045, g, 0.002);
      rboxM(0.182, 0.05, 0.014, 0.008, M.knob, 0, -0.06, -0.012, g, 0.002);          // clamp behind it
      const c = canvasTex(small ? 600 : 1200, small ? 800 : 1600); c.g.scale(small ? 1 : 2, small ? 1 : 2);
      const s = new T.Mesh(K(new T.PlaneGeometry(0.156, 0.208)), scrM(c.t)); s.position.z = 0.0006; s.userData.noSh = 1; g.add(s);
      [body, s].forEach((m) => { m.userData.id = 'ipad'; clickables.push(m); }); s.userData.scr = 1;
      const back = g.localToWorld(new T.Vector3(0, -0.06, -0.02));
      bar(back, new T.Vector3(-1.12, 1.075, -0.5), 0.016, 0.016, M.metal);             // arm to the window sill
      return { g, c };
    })();
    const ip = { msg: '' };
    function drawIpad() {
      const g = ipad.c.g, f = S.fms, W = 600, rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      const tx = (t, x, y, sz, col, al, wt) => { g.font = (wt || 600) + ' ' + sz + 'px "IBM Plex Sans Thai", Tahoma, sans-serif'; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };
      g.fillStyle = '#0E1626'; g.fillRect(0, 0, W, 800);
      rr(0, 0, W, 78, 0, '#17233B'); tx('EFB', 36, 41, 32, '#FFFFFF', 'left', 700); tx('MORNING STAR', W - 36, 41, 22, '#9FB4D6', 'right');
      tx(f.from ? f.from + '  →  ' + f.to : 'ยังไม่ได้กรอก INIT', 36, 120, 34, f.from ? '#FFFFFF' : '#FFC24D', 'left', 700);
      const fc = fuelCalc(f), rows = [['CRZ', f.crz != null ? 'FL' + f.crz : '—'], ['CI', f.ci != null ? f.ci : '—'], ['ZFW', f.zfw != null ? f.zfw.toFixed(1) + ' t' : '—'], ['BLOCK', f.block != null ? f.block.toFixed(1) + ' t' : '—'], ['TOW', fc ? fc.tow.toFixed(1) + ' t' : '—'], ['FLEX', f.flex != null ? f.flex + '°' : '—'], ['V1', f.v1 || '—'], ['VR', f.vr || '—'], ['V2', f.v2 || '—']];
      rows.forEach(([k, v], i) => { const x = 36 + (i % 3) * 180, y = 160 + Math.floor(i / 3) * 92; rr(x, y, 168, 80, 12, '#1A2740'); tx(k, x + 16, y + 23, 19, '#8FA5C8'); tx(String(v), x + 16, y + 54, 29, v === '—' ? '#5E7194' : '#6FE3A1', 'left', 700); });
      const btn = (B, col, a, b) => { rr(B[0], B[1], B[2], B[3], 22, col); tx(a, B[0] + B[2] / 2, B[1] + 46, 35, '#FFFFFF', 'center', 700); tx(b, B[0] + B[2] / 2, B[1] + 90, 22, 'rgba(255,255,255,.88)', 'center', 500); };
      const full = fmsFull(S);
      btn(IPB.fill, full ? '#1F7A4C' : '#2563D9', full ? 'กรอกครบแล้ว ✓' : 'AUTO FILL INIT', full ? 'INIT + PERF พร้อมใช้' : 'กรอก INIT + PERF ให้ครบ');
      btn(IPB.ready, '#B4530A', 'พร้อมวิ่งขึ้น', 'จัดเครื่องให้ครบถึงก่อนดัน TOGA');
      tx(ip.msg || 'แตะปุ่มเพื่อเริ่ม', W / 2, 770, 21, '#9FB4D6', 'center', 500);
      ipad.c.t.needsUpdate = true;
    }
    function ipadTap() {
      const h = st.hit, uv = h && h.object.userData.scr && h.uv, y = uv ? (1 - uv.y) * 800 : 0;
      snd('latch');
      if (y >= IPB.ready[1] - 8 && y <= IPB.ready[1] + IPB.ready[3] + 8) readyTO(); else autoFill();
    }
    function autoFill() {
      const had = fmsFull(S); fmsFill(S);
      if (!had) { S.mcdu[0].page = 'init'; S.mcdu[0].sub = 0; S.mcdu[0].sp = ''; }
      ip.msg = acOn(S) ? 'ส่งข้อมูลเข้า MCDU แล้ว' : 'กรอกแล้ว · MCDU จะแสดงเมื่อมีไฟ AC';
      mcduKey0 = ''; showStep(); kick();
    }
    /* fresh aircraft, whole flow done up to (not including) TOGA; what was typed into the FMS stays */
    function readyTO() {
      const fms = S.fms, n = STEPS.findIndex((s) => s.need.some((x) => x[0] === 'thr'));
      S = freshState(); hook.state = S; Object.assign(S.fms, fms); fmsFill(S);
      for (let i = 1; i < n; i++) complete(i);
      ip.msg = 'พร้อมวิ่งขึ้น · ดันคันเร่งไป TOGA';
      mcduKey0 = ''; updAll(true); goStep(n); if (st.mode !== 'learn') view('home');
      kick();
    }
    let mcduT = 0, mcduKey0 = '';
    function mcduTick(dt) {
      const key = JSON.stringify([S.fms, S.mcdu, acOn(S), S.c.ir1, S.c.ir2, S.c.ir3, S.align.map((a) => a >= ALIGN_T), ip.msg]);
      mcduT += dt;
      const live = S.mcdu.some((u) => u.page === 'prog');
      if (key !== mcduKey0 || (live && mcduT > 0.5)) { mcduKey0 = key; mcduT = 0; drawMCDU(0); drawMCDU(1); drawIpad(); }
    }
    function mcduPress(i, k, quiet) {
      if (!k || !acOn(S)) return;
      if (mcduKey(S, S.mcdu[i], k.k)) { drawMCDU(i); mcduKey0 = ''; }
      if (!quiet && st.snd && st.snd.on) st.snd.play(k.k === 'CLR' ? 'keyClr' : 'key');
      const cap = MCDU[i].caps[k.k];
      if (cap) { cap.position.z = CAP_Z - 0.0035; setTimeout(() => { cap.position.z = CAP_Z; kick(); }, 90); }
      kick();
    }
    function updCtl(o, snap) {
      const d = o.d, v = S.c[d.id];
      if (d.k === 'pb') { pbFace(o); o.btn.position.z = v ? 0.006 : 0.008; }
      else if (d.k === 'tg') { const n = d.pos.length; o.goalR = -(v - (n - 1) / 2) * 0.55; }
      else if (d.k === 'kn') o.goalR = d.ang[v];
      else if (d.k === 'fk') o.goalR = -o.ang;
      else if (d.k === 'lv' && d.ys) o.goalY = d.ys[v];
      else if (d.k === 'pk') o.goalR = v ? -Math.PI / 2 : 0;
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
    const eye = EYE.clone(), eyeG = EYE.clone();   // eye = where the camera is, eyeG = where it glides to
    const aimAt = (p, e) => { eyeG.copy(e ? new T.Vector3(e[0], e[1], e[2]) : EYE); const v = new T.Vector3(p[0], p[1], p[2]).sub(eyeG); return { yaw: Math.atan2(v.x, -v.z), pitch: Math.atan2(v.y, Math.hypot(v.x, v.z)) }; };
    const st = { yaw: 0, pitch: 0, zoom: 1, goal: null, w: 0, h: 0, mode: 'learn', si: 0, seenDone: false, adv: 0, show: null, showT: 0, raf: 0, last: 0, q: 1, r: 0, slow: 0, seen: false, force: false, drawT: 0, statT: 0, dead: false, nd: false, ndHi: 0 };
    /* zoom that shows a whole panel (width, height in m) from its own eye point, whatever the shape of the picture */
    function fitZoom(V) { const d = Math.hypot(V.a[0] - V.e[0], V.a[1] - V.e[1], V.a[2] - V.e[2]), t = Math.max(V.fit[1], V.fit[0] / (st.w / st.h || 1.67)) / 2 / d; return clamp(66 / (2 * Math.atan(t) / D2R), 0.6, 6); }
    function view(k) { const V = VIEWS[k] || VIEWS.home, a = aimAt(V.a, V.e); st.goal = { yaw: a.yaw, pitch: a.pitch, zoom: V.fit ? fitZoom(V) : V.z }; }
    { const V = VIEWS.room, a = aimAt(V.a, V.e); st.yaw = a.yaw; st.pitch = a.pitch; st.zoom = fitZoom(V); eye.copy(eyeG); }   // the lesson opens on the whole flight deck
    const dir = new T.Vector3();
    function applyCam(dt) {
      if (st.goal) {
        const k = 1 - Math.exp(-dt * 4);
        st.yaw += (st.goal.yaw - st.yaw) * k; st.pitch += (st.goal.pitch - st.pitch) * k; st.zoom += (st.goal.zoom - st.zoom) * k;
        if (Math.abs(st.goal.yaw - st.yaw) + Math.abs(st.goal.pitch - st.pitch) + Math.abs(st.goal.zoom - st.zoom) < 0.002) st.goal = null;
      }
      eye.lerp(eyeG, 1 - Math.exp(-dt * 4)); if (eye.distanceToSquared(eyeG) < 1e-7) eye.copy(eyeG);
      cam.fov = 66 / st.zoom; cam.updateProjectionMatrix();
      const shake = !S.air && S.v > 1 ? Math.min(1, S.v / 50) : 0;
      aftWall.visible = eye.z < 0.92;
      cam.position.copy(eye); cam.position.y += shake * (0.0016 * Math.sin(S.t * 41) + 0.001 * Math.sin(S.t * 23));
      dir.set(Math.sin(st.yaw) * Math.cos(st.pitch), Math.sin(st.pitch), -Math.cos(st.yaw) * Math.cos(st.pitch));
      cam.lookAt(cam.position.x + dir.x, cam.position.y + dir.y, cam.position.z + dir.z);
    }
    /* ND 1 picture point (512 px) -> world, for the numbered markers */
    const ndW = new T.Vector3();
    function ndPoint(u, v) { const q = DU_AT[S.c.xfrL ? 0 : 1]; ndW.set(q[0] - 0.1 + u / 512 * 0.2, q[1] + 0.1 - v / 512 * 0.2, 0.028); return MP.g.localToWorld(ndW); }
    function aimND() { MP.g.updateMatrixWorld(true); const w = ndPoint(256, 270); const a = aimAt([w.x, w.y, w.z]); st.goal = { yaw: a.yaw, pitch: a.pitch, zoom: st.w && st.w < 560 ? 4.6 : 5.2 }; }

    /* ---------- tutorial ---------- */
    const G = { n: host.querySelector('.ck-n'), bar: host.querySelector('.ck-bar i'), t: host.querySelector('.ck-t'), d: host.querySelector('.ck-d'), st: host.querySelector('.ck-st'), done: host.querySelector('.ck-done') };
    const SL = host.querySelector('.ck-sl'), SP = host.querySelector('.ck-steps');
    const isTask = (id) => id[0] === '@';
    const needOk = (nd) => isTask(nd[0]) ? TASK[nd[0]].ok(S) : S.c[nd[0]] === nd[1];
    /* perform one need without the user (tutorial jump, “ทำให้”) */
    const doNeed = (nd, quiet) => { if (isTask(nd[0])) { const k = MCDU_BY[TASK[nd[0]].key]; TASK[nd[0]].auto(S); mcduKey0 = ''; if (!quiet && k) mcduPress(0, { k: '__' }, false); return true; } return act(nd[0], quiet ? nd[1] : undefined, quiet); };
    const stepDone = (i) => { const s = STEPS[i]; return s.need.every(needOk) && (!s.wait || s.wait(S)); };
    /* the control the current step wants next (steps with several controls light them one at a time, in order) */
    const curNeed = () => { const s = STEPS[st.si]; return st.si ? s.need.find((nd) => !needOk(nd)) || null : null; };
    const needTxt = (nd) => isTask(nd[0]) ? TASK[nd[0]].n : CTL_BY[nd[0]].n + ' → ' + CTL_BY[nd[0]].pos[nd[1]];
    const ctlPos = (id) => { if (isTask(id)) return MCDU[0].g.localToWorld(keyLocal(MCDU_BY[TASK[id].key])); const o = CT[id], w = new T.Vector3(); (o.mov || o.root).getWorldPosition(w); return w; };
    function aimCtl(id) {
      pit.updateMatrixWorld(true);
      if (SP && !SP.classList.contains('shut')) setSteps(false);   // the list folds while the camera flies to a control
      const w = ctlPos(id), o = CT[id] || { d: { p: 'mcdu' } }, a = aimAt([w.x, w.y, w.z], (VIEWS[o.d.p] || {}).e && o.d.p === 'ovh2' ? VIEWS.ovh2.e : null);
      let z = PZ[o.d.p] || 1.5; if (id === 'thr') z = 1.9; if (isTask(id)) z = 3; if (st.w && st.w < 560) z *= 0.82;
      st.goal = { yaw: a.yaw, pitch: a.pitch, zoom: z };
    }
    function aimStep(i) {
      const s = STEPS[i], nd = i ? s.need.find((x) => !needOk(x)) : null, X = STEP_X[i] || {};
      st.tgt = nd ? nd[0] : null; st.waitAim = false;
      if (nd) { aimCtl(nd[0]); return; }
      view(X.wcam || s.cam || (i ? 'home' : 'room'));
    }
    function showStep() {
      const i = st.si, s = STEPS[i], N = STEPS.length - 1;
      G.n.textContent = i ? 'ขั้น ' + i + ' / ' + N : 'เริ่มต้น';
      G.bar.style.width = (i / N * 100) + '%';
      G.t.textContent = s.t; G.d.textContent = s.d;
      host.querySelector('[data-g="prev"]').disabled = i === 0;
      host.querySelector('[data-g="next"]').disabled = i === N;
      host.querySelector('[data-g="show"]').disabled = i === 0;
      host.querySelector('[data-g="go"]').disabled = i === 0;
      st.seenDone = i > 0 && stepDone(i);
      SL.querySelectorAll('li').forEach((li) => { const k = +li.dataset.i; li.classList.toggle('cur', k === i); });
      const cur = SL.querySelector('li.cur'); if (cur) SL.scrollTop = Math.max(0, cur.offsetTop - SL.clientHeight / 2 + cur.offsetHeight / 2);
      host.querySelector('.ck-shc').textContent = i ? i + '/' + N + ' · ' + s.t : '';
      status();
    }
    function status() {
      const i = st.si, s = STEPS[i];
      /* the list: done ticks and progress of waiting steps */
      SL.querySelectorAll('li').forEach((li) => {
        const k = +li.dataset.i, dn = k < i || (k === i && stepDone(k)); li.classList.toggle('done', dn); li.classList.toggle('next', k > i);
        const pg = li.querySelector('.ck-pg u'), X = STEP_X[k];
        if (pg && X.prog) pg.style.width = Math.round(clamp(dn ? 1 : k === i ? X.prog(S) : 0, 0, 1) * 100) + '%';
      });
      G.st.classList.remove('ok');
      if (!i) { G.st.textContent = ''; return; }
      if (st.hintT > 0) return;
      const left = s.need.filter((nd) => !needOk(nd)).map(needTxt);
      let txt;
      if (left.length) txt = 'ต่อไป: ' + left[0] + (left.length > 1 ? ' · แล้ว ' + left.slice(1).join(' · ') : '');
      else if (s.wait && !s.wait(S)) { const X = STEP_X[i]; txt = (s.w || 'รอสักครู่…') + (X.prog ? ' ' + Math.round(clamp(X.prog(S), 0, 1) * 100) + '%' : ''); }
      else { txt = '✓ เรียบร้อย'; G.st.classList.add('ok'); }
      if (s.need[0] && s.need[0][0] === 'apuM' && S.c.apuM && !S.c.apuS && !S.apuAv) txt = 'ต่อไป: APU START → ON (กดหลัง MASTER SW)';
      if ((s.need[0][0] === 'm2' || s.need[0][0] === 'm1') && !(S.c.mode === 2 && bleed(S))) txt += ' · ต้องมี APU BLEED ON และ ENG MODE IGN/START';
      if (s.need[0] && s.need[0][0] === 'thr' && S.c.park) txt = 'ยังดึงเบรกจอดอยู่ — บิด PARKING BRAKE เป็น OFF';
      G.st.textContent = txt;
    }
    function highlight() {
      Object.values(CT).forEach((o) => { o.ring.visible = false; });
      if (st.mode === 'panel') { if (LM.sel && CT[LM.sel]) CT[LM.sel].ring.visible = true; return; }
      if (st.mode !== 'learn' || st.nd) return;
      MCDU.forEach((m) => { m.ring.visible = false; });
      const nd = curNeed(); if (!nd) return;
      if (isTask(nd[0])) { const k = MCDU_BY[TASK[nd[0]].key], p = keyLocal(k), r = MCDU[0].ring; r.visible = true; r.position.set(p.x, p.y, 0.012); r.scale.set(k.w / 3000 * 1.6, k.h / 3000 * 1.9, 1); } else CT[nd[0]].ring.visible = true;
    }
    /* floating label over the control to use next: "3 · APU MASTER SW → ON"; camera follows when the next control is off screen */
    const TAG = host.querySelector('.ck-tag');
    function placeTag(dt) {
      const nd = st.mode === 'learn' && !st.nd ? curNeed() : null;
      if (!nd) {
        TAG.hidden = true;
        const s = STEPS[st.si], X = STEP_X[st.si] || {};
        if (st.si && st.mode === 'learn' && !st.nd && s.wait && !s.wait(S) && X.wcam && !st.waitAim && !st.free) { st.waitAim = true; view(X.wcam); }
        st.tgt = null; return;
      }
      pit.updateMatrixWorld(true);
      const p = ctlPos(nd[0]).project(cam), x = (p.x + 1) / 2 * st.w, y = (1 - p.y) / 2 * st.h, out = p.z > 1 || x < 0 || y < 0 || x > st.w || y > st.h;
      if (nd[0] !== st.tgt) {
        st.tgt = nd[0];
        if ((out || Math.abs(p.x) > 0.7 || Math.abs(p.y) > 0.7) && !st.free) aimCtl(nd[0]);
      }
      TAG.hidden = out;
      if (out) return;
      const lab = st.si + ' · ' + needTxt(nd);
      if (TAG.dataset.l !== lab) { TAG.dataset.l = lab; TAG.firstChild.textContent = lab; TAG.lastChild.textContent = isTask(nd[0]) ? TASK[nd[0]].h : CTL_BY[nd[0]].k === 'lv' || DRAG_TIP[nd[0]] ? (DRAG_TIP[nd[0]] || 'ลากหรือแตะ') : 'แตะ'; }
      TAG.style.transform = 'translate(' + Math.round(clamp(x, 70, st.w - 70)) + 'px,' + Math.round(y - 34) + 'px) translate(-50%,-100%)';
    }
    const DRAG_TIP = { thr: 'ลากคันเร่ง หรือกดปุ่ม THR ด้านล่าง', flap: 'ลากคันแฟลป', splr: 'แตะเพื่อดึงขึ้น ARM', gear: 'ลากหรือแตะคันล้อ', park: 'แตะเพื่อบิด', alt: 'แตะหรือหมุนลูกกลิ้ง' };
    /* a press on the wrong control: it still works (free systems), but the label shakes and a short Thai hint shows */
    function userAct(id) { const ok = act(id); userCheck(id); return ok; }
    function userCheck(id) {
      if (st.mode === 'learn' && st.si && !st.nd && !stepDone(st.si) && CTL_BY[id]) {
        const s = STEPS[st.si], nd = curNeed();
        if (nd && !s.need.some((x) => x[0] === id)) {
          G.st.textContent = 'ยังไม่ใช่ปุ่มนี้ — ขั้นนี้: ' + needTxt(nd) + ' (กด “ไปที่ปุ่ม” เพื่อดูตำแหน่ง)'; G.st.classList.remove('ok'); st.hintT = 2.5;
          TAG.classList.remove('shake'); void TAG.offsetWidth; TAG.classList.add('shake');
        }
      }

    }
    function goStep(n, instant) {
      n = clamp(n, 0, STEPS.length - 1);
      if (instant) for (let i = 1; i < n; i++) complete(i);
      st.si = n; st.show = null; st.adv = 0; st.free = false; st.hintT = 0; G.done.hidden = true;
      showStep(); if (!st.nd) aimStep(n);
    }
    function complete(i) {
      const s = STEPS[i];
      s.need.forEach((nd) => { for (let k = 0; k < 8 && !needOk(nd); k++) doNeed(nd, true); });
      if (s.wait && i < STEPS.length - 1) for (let t = 0; t < 240 && !s.wait(S); t += 0.05) sim(S, 0.05);
      updAll(true);
    }
    function showMe() { st.show = STEPS[st.si].need.filter((nd) => !needOk(nd)).map((nd) => nd.slice()); st.showT = 0.35; }

    /* ---------- actions ---------- */
    function act(id, v, quiet) {
      const o = CT[id]; if (!o) return false;
      const d = o.d, c = S.c;
      let nv = v != null ? v : (c[id] + 1) % Math.max(1, d.pos.length);
      if (id === 'apuS') { if (!c.apuM || !dcOn(S)) nv = 0; else if (c.apuS) nv = 1; }
      if (id === 'gear' && nv && !S.air) nv = 0;                   // squat switch: the gear stays down on the ground
      if (id === 'rev' && nv && (S.air || Math.max(S.tlg[0], S.tlg[1]) > TLA_DET[0] + 1)) nv = 0;   // reverse only on the ground from IDLE
      if (d.k === 'fk' && id !== 'alt' && v == null && nv) S.prev[id] = 0;
      const was = c[id];
      c[id] = nv;
      if (id === 'apuM' && !nv) c.apuS = 0;
      if (id === 'thr') {
        /* the THR buttons / a tap glide both levers to the detent (~0.4 s); instant when the tutorial sets things up */
        S.tlg = [d.ang[nv], d.ang[nv]]; S.tlw = 9;
        if (quiet) { S.tla = S.tlg.slice(); S.tlv = [0, 0]; }
      }
      if (id === 'rev') { S.tlg = nv ? [TLA_REV, TLA_REV] : S.tlg.map((g) => Math.max(g, TLA_DET[0])); S.tlw = 7; if (quiet) { S.tla = S.tlg.slice(); S.tlv = [0, 0]; } }
      if (!quiet && st.snd && st.snd.on) {
        const k = sndKey(d, nv); if (k && (nv !== was || d.k === 'pb' || d.k === 'fk')) st.snd.play(k);
        if (id === 'gear' && nv && S.air) st.snd.play('gearMotor', 0.8);
      }
      if (d.k === 'fk') { o.push = 0.15; paintFCU(); }
      const pbAll = () => Object.values(CT).forEach((x) => { if (x.d.k === 'pb') pbFace(x); });
      if (d.mom && nv) {
        /* momentary push buttons spring back; FIRE TEST lights FIRE / SQUIB / SMOKE while held */
        if (/^fTest/.test(id)) { S.fireT = id.slice(5); pbAll(); }
        if (id === 'rmpXfr') { const a = S.rmpAct || '121.800'; S.rmpAct = RMP_F[c.rmpK]; const k = RMP_F.indexOf(a); if (k >= 0) c.rmpK = k; updCtl(CT.rmpK); }
        if (id === 'rmpXfr2') { const a = S.rmpAct2 || '119.100'; S.rmpAct2 = RMP_F[c.rmpK2]; const k = RMP_F.indexOf(a); if (k >= 0) c.rmpK2 = k; updCtl(CT.rmpK2); }
        if (id === 'rmpXfr3') { const a = S.rmpAct3 || '121.500'; S.rmpAct3 = RMP_F[c.rmpK3]; const k = RMP_F.indexOf(a); if (k >= 0) c.rmpK3 = k; updCtl(CT.rmpK3); }
        if (/^chr[LR]$/.test(id)) { S.chrSt = ((S.chrSt || 0) + 1) % 3; if (S.chrSt === 1) S.chrT = 0; }
        if (d.sd) { const i0 = SD_PAGES.indexOf(S.sdSel); S.sdSel = d.sd === '-' ? null : d.sd === '*' ? SD_PAGES[(i0 + 1) % SD_PAGES.length] : S.sdSel === d.sd ? null : d.sd; pbAll(); }
        if (id === 'mwL' || id === 'mwR') S.mwAck = true;
        if (id === 'mcL' || id === 'mcR') S.mcAck = true;
        if (id === 'alL' || id === 'alR') { S.fireT = 1; pbAll(); setTimeout(() => { S.fireT = 0; pbAll(); }, 1500); }
        setTimeout(() => { if (st.dead || !S.c[id]) return; S.c[id] = 0; if (/^fTest/.test(id)) { S.fireT = 0; pbAll(); } updCtl(o); kick(); }, /^fTest/.test(id) ? 1500 : 300);
      }
      if (/^fire[1A2]$/.test(id)) pbAll();   // PUSHED arms the squibs
      if (id === 'isUp' || id === 'isDn') S.isB = clamp(S.isB + (id === 'isUp' ? 1 : -1), 0, 2);
      if (id === 'isRst') S.isR = S.t + 10;
      if (/^gpws/.test(id)) { S.fireT = 'gp'; pbAll(); setTimeout(() => { S.fireT = 0; pbAll(); }, 1500); }
      if (id === 'annLt' && (nv === 0 || was === 0)) pbAll();
      if (/^ab(LO|MED|MAX)$/.test(id) && nv) ['abLO', 'abMED', 'abMAX'].forEach((k) => { if (k !== id && c[k]) { c[k] = 0; updCtl(CT[k]); } });
      updCtl(o);
      kick();
      return true;
    }

    /* ---------- input: drag to look, wheel / pinch to zoom, tap a control ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const stage = host.querySelector('.ck-stage'), tip = host.querySelector('.ck-tip');
    /* zoom: tap a display to see it large; × closes at once, a tap outside or Esc asks first */
    const zm = document.createElement('div'); zm.className = 'ck-zoom'; zm.hidden = true;
    zm.innerHTML = '<div class="ck-zb" role="dialog" aria-modal="true"><div class="ck-zh"><b></b><button type="button" class="ck-zx" aria-label="ปิด">×</button></div><canvas width="1024" height="1024"></canvas></div>';
    stage.appendChild(zm);
    const zc = zm.querySelector('canvas'), zg = zc.getContext('2d'); let zoomI = null;
    function openZoom(i) { zoomI = i; zm.querySelector('b').textContent = DU_N[i]; zm.hidden = false; zoomCopy(); }
    function closeZoom() { zoomI = null; zm.hidden = true; }
    const askClose = () => { if (window.confirm('ออกจากหน้านี้?')) closeZoom(); };
    function zoomCopy() { if (zoomI == null) return; zg.drawImage(du[zoomI].c, 0, 0, 1024, 1024); }
    zm.querySelector('.ck-zx').addEventListener('click', (e) => { e.stopPropagation(); closeZoom(); });
    zm.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    zm.addEventListener('click', (e) => { if (e.target === zm) askClose(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && zoomI != null) { e.preventDefault(); askClose(); } });
    const pickHit = (e) => {
      const r = cv.getBoundingClientRect();
      ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      const h = ray.intersectObjects(clickables, false)[0];
      st.hit = h || null;
      return h ? h.object : null;
    };
    const pick = (e) => { const o = pickHit(e); return o ? o.userData.id : null; };
    const mcduHitKey = () => { const uv = st.hit && st.hit.uv; return uv ? mcduKeyAt(uv.x * 600, (1 - uv.y) * 720) : null; };
    const MCDU_TH = { INIT: 'หน้าข้อมูลเที่ยวบิน (สนามบินต้นทาง/ปลายทาง น้ำหนัก น้ำมัน)', PERF: 'หน้าสมรรถนะ: ความเร็ววิ่งขึ้น V1/VR/V2, FLEX', 'F-PLN': 'แผนการบิน: เส้นทางและจุดผ่าน', 'RAD NAV': 'ตั้งความถี่วิทยุนำร่อง VOR / ILS / ADF', PROG: 'ความคืบหน้าของเที่ยวบิน', DIR: 'บินตรงไปจุดที่เลือก', DATA: 'ดัชนีข้อมูลระบบ', 'FUEL PRED': 'ทำนายน้ำมันที่เหลือ', 'SEC F-PLN': 'แผนการบินสำรอง', 'ATC COMM': 'ข้อความกับหอบังคับการบิน (datalink)', 'MCDU MENU': 'เมนูเลือกระบบ', AIRPORT: 'ข้ามไปสนามบินปลายทางในแผนการบิน', CLR: 'ลบตัวอักษรท้าย / ล้างข้อความ', BRT: 'เพิ่มความสว่างจอ', DIM: 'ลดความสว่างจอ', OVFY: 'บินผ่านจุด (overfly)', SLEW_L: 'หน้าก่อนหน้า', SLEW_R: 'หน้าถัดไป', SLEW_U: 'เลื่อนรายการขึ้น', SLEW_D: 'เลื่อนรายการลง' };
    const tipAt = (id, e) => {
      const r = stage.getBoundingClientRect();
      if (id.startsWith('mcdu')) {
        const k = mcduHitKey(), lsk = k && /^[LR][1-6]$/.test(k.k);
        tip.innerHTML = '<b>MCDU ' + id.slice(4) + (k ? ' · ' + esc(lsk ? (k.k[0] === 'L' ? 'LSK ซ้าย ' : 'LSK ขวา ') + k.k[1] : k.lab) : '') + '</b><span>' + esc(k ? (lsk ? 'ปุ่มข้างจอ: ใส่ค่าจากบรรทัดล่างสุดลงช่องนี้ หรือเลือกคำสั่ง' : MCDU_TH[k.k] || (k.k.length === 1 ? 'พิมพ์ลงบรรทัดล่างสุด (scratchpad)' : '')) : 'คอมพิวเตอร์จัดการการบิน: พิมพ์แล้วกดปุ่มข้างจอ') + '</span>';
        tip.hidden = false; tip.style.left = Math.max(4, Math.min(e.clientX - r.left + 14, r.width - 250)) + 'px'; tip.style.top = Math.min(e.clientY - r.top + 12, r.height - 90) + 'px'; return;
      }
      const d = CTL_BY[id], tp = TIPS[id];
      let val = '';
      if (id === 'thr') val = S.tla.map((a) => n1Cmd(a).toFixed(0) + '% N1').join(' / ') + ' · ' + CTL_BY.thr.pos[S.c.thr];
      else if (id === 'ths') val = (S.ths >= 0 ? 'UP ' : 'DN ') + Math.abs(S.ths).toFixed(1) + '°';
      else if (id === 'rud') val = (S.rudT < 0 ? 'L ' : S.rudT > 0 ? 'R ' : '') + Math.abs(S.rudT).toFixed(1) + '°';
      else if (d && d.pos.length) val = d.pos[S.c[id]];
      const name = d ? d.n : tp ? tp[0] : id, th = d ? d.th : tp ? tp[1] : '';
      tip.innerHTML = '<b>' + esc(name) + (val ? ' · ' + esc(val) : '') + '</b>' + (th ? '<span>' + esc(th) + '</span>' : '');
      tip.hidden = false; tip.style.left = Math.max(4, Math.min(e.clientX - r.left + 14, r.width - 250)) + 'px'; tip.style.top = Math.min(e.clientY - r.top + 12, r.height - 90) + 'px';
    };
    const learnTip = (id, e) => { const r = stage.getBoundingClientRect(); tip.innerHTML = '<b>' + esc(LM.name(id)) + '</b><span>' + esc(LM.why(id)) + '</span>'; tip.hidden = false; tip.style.left = Math.max(4, Math.min(e.clientX - r.left + 14, r.width - 250)) + 'px'; tip.style.top = Math.min(e.clientY - r.top + 12, r.height - 90) + 'px'; };
    /* ---- dragging levers, wheels, knobs and sidesticks (each pointer its own drag: two fingers can move two levers) ---- */
    const DRAG_IDS = { thr: 1, flap: 1, splr: 1, gear: 1, ths: 1, rud: 1, stkL: 1, stkR: 1, pedL: 1, pedR: 1, brkL: 1, brkR: 1, tillerL: 1, tillerR: 1 };
    const setBrake = (side, on) => { S['brkHold' + side] = on ? 1 : 0; if (on) S['brkT' + side] = 0.45; };
    const cdrag = new Map();
    const toScr = (v) => { const r = cv.getBoundingClientRect(), p = v.clone().project(cam); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; };
    const snd = (k, v, dest) => { if (st.snd && st.snd.on) st.snd.play(k, v, dest); };
    /* soft magnetic detents: within ±3° a notch pulls the lever in (quadratic), so leaving it takes a little extra travel */
    function magnet(raw) {
      const Z = 3, ds = S.c.rev ? TLA_DET.concat([TLA_REV]) : TLA_DET;
      for (const d of ds) { const x = raw - d; if (Math.abs(x) < Z) return d + x * Math.abs(x) / Z; }
      return raw;
    }
    function startCtlDrag(e, obj) {
      const id = obj.userData.id, dg = { id, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0, t: performance.now(), acc: 0 };
      if (id === 'thr') {
        const q = CT.thr, ix = obj.userData.ix || 0, R = q.QR + 0.124;
        const pt = (a) => toScr(P.ped.g.localToWorld(new T.Vector3(q.lev[ix].position.x, CTL_BY.thr.y + R * Math.sin(a * D2R), q.QZ + R * Math.cos(a * D2R))));
        const p0 = pt(S.tla[ix]), p1 = pt(S.tla[ix] + 1);
        dg.dir = { x: p1.x - p0.x, y: p1.y - p0.y }; dg.a0 = S.tla.slice(); dg.ix = ix; dg.both = !(e.shiftKey || st.split); dg.det = null;
        cdrag.forEach((o) => { if (o.id === 'thr' && o.ix !== ix) { o.both = false; dg.both = false; } });
      } else if (id === 'flap' || id === 'splr' || id === 'gear') {
        const o = CT[id], m = o.mov, p0 = toScr(m.parent.localToWorld(m.position.clone())), p1 = toScr(m.parent.localToWorld(m.position.clone().add(new T.Vector3(0, 0.01, 0))));
        dg.dir = { x: p1.x - p0.x, y: p1.y - p0.y }; dg.y0m = m.position.y; o.drag = true; o.dragY = m.position.y;
        if (id === 'flap') snd('flapLift');
      } else if (id === 'stkL' || id === 'stkR') { const k = sticks.find((s) => s.id === id); k.held = true; dg.k = k; snd('stick', 0.8); }
      else if (id === 'pedL' || id === 'pedR') { dg.ped = true; S.pedHold = id === 'pedL' ? -1 : 1; S.pedT = 0.45; snd('stick', 0.6); tipAt(id, e); }
      else if (id === 'brkL' || id === 'brkR') { dg.brk = id.slice(-1); setBrake(dg.brk, true); snd('stick', 0.6); tipAt(id, e); }
      else if (id === 'tillerL' || id === 'tillerR') { dg.tl = tillers.find((t) => t.id === id); dg.tl.held = true; }
      cdrag.set(e.pointerId, dg);
    }
    function moveCtlDrag(dg, e) {
      const dx = e.clientX - dg.x0, dy = e.clientY - dg.y0, ddx = e.clientX - dg.lx, ddy = e.clientY - dg.ly; dg.lx = e.clientX; dg.ly = e.clientY;
      dg.moved = Math.max(dg.moved, Math.abs(dx) + Math.abs(dy));
      if (dg.moved <= 4 || dg.ped || dg.brk) return;
      tip.hidden = true;
      if (dg.dir) {
        const L = dg.dir.x * dg.dir.x + dg.dir.y * dg.dir.y || 1, k = (dx * dg.dir.x + dy * dg.dir.y) / L;
        if (dg.id === 'thr') {
          const lo = S.c.rev ? TLA_REV : TLA_DET[0], a = magnet(clamp(dg.a0[dg.ix] + k, lo, 22));
          if (dg.both) S.tlg = [a, a]; else S.tlg[dg.ix] = a;
          S.tlw = 28;
          const near = (S.c.rev ? TLA_DET.concat([TLA_REV]) : TLA_DET).find((d) => Math.abs(a - d) < 0.4);
          if (near != null && near !== dg.det) snd('thrDet', near === TLA_DET[3] || near === TLA_REV ? 1 : 0.8);
          dg.det = near != null ? near : (dg.det != null && Math.abs(a - dg.det) > 1.5 ? null : dg.det);
        } else {
          const o = CT[dg.id], ys = o.d.ys, lo = Math.min(...ys), hi = Math.max(...ys);
          o.dragY = clamp(dg.y0m + k * 0.01, lo, hi);
        }
      } else if (dg.id === 'ths') {
        const was = S.ths; S.ths = clamp(S.ths - ddy * 0.03, -4, 13.5); dg.acc += Math.abs(S.ths - was);
        if (dg.acc >= 0.5) { dg.acc = 0; snd('trimWhl'); }
      } else if (dg.id === 'rud') {
        const was = S.rudT; S.rudT = Math.round(clamp(S.rudT + ddx * 0.05, -20, 20) * 10) / 10; dg.acc += Math.abs(S.rudT - was);
        if (dg.acc >= 0.5) { dg.acc = 0; snd('rudTick'); }
      } else if (dg.tl) { S.tiller = dg.tl.x = clamp(dx / 90, -1, 1);
      } else if (dg.k) { dg.k.x = clamp(dx / 70, -1, 1); dg.k.y = clamp(dy / 70, -1, 1); }
      kick();
    }
    function endCtlDrag(dg, e) {
      const tap = dg.moved <= 4 && performance.now() - dg.t < 700;
      if (dg.ped) { S.pedHold = 0; kick(); return; }
      if (dg.brk) { setBrake(dg.brk, false); kick(); return; }
      if (dg.tl) { dg.tl.held = false; if (dg.moved <= 4) tipAt(dg.id, e); kick(); return; }
      const o = CT[dg.id];
      if (o && o.drag) {
        o.drag = false;
        if (!tap) {
          const ys = o.d.ys; let bi = 0; ys.forEach((y, i) => { if (Math.abs(y - o.dragY) < Math.abs(ys[bi] - o.dragY)) bi = i; });
          if (dg.id === 'splr' && ys[bi] === ys[0]) bi = S.c.splr <= 1 ? S.c.splr : 0;
          o.mov.position.y = o.dragY; if (act(dg.id, bi)) userCheck(dg.id);
        }
      }
      if (dg.k) { dg.k.held = false; if (!tap) snd('stick', 0.6); }
      if (tap) {
        if (dg.id === 'stkL' || dg.id === 'stkR') snd('prio');
        else if (dg.id !== 'ths' && dg.id !== 'rud') userAct(dg.id);
        tipAt(dg.id, e);
      }
      kick();
    }
    const pts = new Map(); let drag = null, pinch = null, hoverT = 0;
    const gap = () => { const v = [...pts.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
    cv.addEventListener('pointerdown', (e) => {
      unlockAudio();
      const hit = pickHit(e), hid = hit && hit.userData.id;
      if (hid && DRAG_IDS[hid] && st.mode !== 'panel') { cv.setPointerCapture(e.pointerId); startCtlDrag(e, hit); return; }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId);
      if (pts.size === 2) { drag = null; pinch = { d: gap(), z: st.zoom }; } else drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, moved: 0, t: performance.now() };
    });
    cv.addEventListener('pointermove', (e) => {
      const dg = cdrag.get(e.pointerId); if (dg) { moveCtlDrag(dg, e); return; }
      if (pts.has(e.pointerId)) {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && pts.size === 2) { st.goal = null; st.zoom = clamp(pinch.z * gap() / (pinch.d || 1), 0.8, 6); kick(); return; }
        if (drag) {
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
          if (drag.moved > 5) { st.goal = null; st.free = true; st.yaw = clamp(drag.yaw - dx * 0.0045 / st.zoom, -1.6, 1.9); st.pitch = clamp(drag.pitch + dy * 0.0045 / st.zoom, -1.1, 1.52); tip.hidden = true; kick(); }
        }
        return;
      }
      if (e.pointerType !== 'mouse' || performance.now() - hoverT < 50) return;
      hoverT = performance.now();
      const id = pick(e);
      if (st.mode === 'panel') { cv.style.cursor = id ? 'pointer' : 'grab'; if (id) learnTip(id, e); else tip.hidden = true; return; }
      cv.style.cursor = id ? (/^(ped|brk|oxy|tbl|compass)/.test(id) ? 'pointer' : /^tiller/.test(id) ? 'ew-resize' : DRAG_IDS[id] ? 'ns-resize' : 'pointer') : 'grab';
      if (id) tipAt(id, e); else tip.hidden = true;
    });
    const up = (e) => {
      const dg = cdrag.get(e.pointerId); if (dg) { cdrag.delete(e.pointerId); endCtlDrag(dg, e); return; }
      const tap = e.type === 'pointerup' && pts.has(e.pointerId) && pts.size === 1 && drag && drag.moved <= 5 && performance.now() - drag.t < 700;
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null;
      if (tap) {
        const id = pick(e); if (st.mode === 'panel') { LM.tap(id, ray.ray); if (id && LM.sel) learnTip(LM.sel, e); else tip.hidden = true; return; } if (!id) return;
        if (/^du\d$/.test(id) && !st.nd) { openZoom(+id[2]); return; }
        if (id.startsWith('mcdu')) { const k = mcduHitKey(); mcduPress(st.hit.object.userData.mcdu, k); if (e.pointerType === 'mouse') tipAt(id, e); return; }
        if (id === 'ipad') { ipadTap(); if (e.pointerType === 'mouse') tip.hidden = true; return; }
        if (/^(oxy|tbl)/.test(id)) { S[id] = S[id] ? 0 : 1; snd('latch'); kick(); } else if (id !== 'compass') userAct(id);
        if (e.pointerType === 'mouse') tipAt(id, e);
      }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { tip.hidden = true; });
    host.addEventListener('keydown', unlockAudio);
    /* wheel over an FCU knob turns it (SPD 1 kt · HDG 1° · V/S 100 ft/min · ALT one preset); over a lever it nudges it; elsewhere it zooms */
    function turn(id, dir) {
      const o = CT[id];
      if (id === 'alt') { S.c.alt = clamp(S.c.alt + dir, 0, CTL_BY.alt.pos.length - 1); }
      else if (id === 'spd') S.sel.spd = clamp(S.sel.spd + dir, 100, 350);
      else if (id === 'hdg') S.sel.hdg = (S.sel.hdg + dir + 359) % 360 + 1;
      else if (id === 'vs') S.sel.vs = clamp(S.sel.vs + dir * 100, -6000, 6000);
      if (id !== 'alt') S.prev[id] = 4;
      snd('enc');
      o.ang += dir * 0.18; updCtl(o); paintFCU(); st.drawT = 1; kick();
    }
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const id = st.mode === 'panel' ? null : pick(e), dir = e.deltaY < 0 ? 1 : -1;
      if (id && CTL_BY[id] && CTL_BY[id].k === 'fk') { turn(id, dir); tipAt(id, e); return; }
      if (id === 'thr') {
        const lo = S.c.rev ? TLA_REV : TLA_DET[0], b = Math.max(S.tlg[0], S.tlg[1]), a = clamp(b + dir * 1.5, lo, 22);
        const crossed = TLA_DET.find((d) => (b - d) * (a - d) < 0 || a === d);
        S.tlg = [a, a]; S.tlw = 14; if (crossed != null) snd('thrDet', 0.8);
        tipAt(id, e); kick(); return;
      }
      if (id === 'ths') { S.ths = clamp(S.ths + dir * 0.5, -4, 13.5); snd('trimWhl'); tipAt(id, e); kick(); return; }
      if (id === 'rud') { S.rudT = Math.round(clamp(S.rudT + dir * 0.5, -20, 20) * 10) / 10; snd('rudTick'); tipAt(id, e); kick(); return; }
      st.goal = null; st.zoom = clamp(st.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.8, 6); kick();
    }, { passive: false });
    /* on-screen feet: hold to steer or brake while looking outside (mouse, touch, Space / Enter) */
    const feetOut = host.querySelector('.ck-feet output');
    host.querySelectorAll('.ck-feet button').forEach((b) => {
      const f = b.dataset.f, set = (on) => {
        unlockAudio(); b.classList.toggle('on', on);
        if (f === 'B') { setBrake('L', on); setBrake('R', on); } else { S.pedHold = on ? (f === 'L' ? -1 : 1) : 0; if (on) S.pedT = 0.45; }
        kick();
      };
      b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); set(true); });
      ['pointerup', 'pointercancel', 'blur'].forEach((n) => b.addEventListener(n, () => { if (b.classList.contains('on')) set(false); }));
      b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); set(true); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') set(false); });
    });
    const sel = host.querySelector('.ck-view select');
    sel.addEventListener('change', () => { if (st.nd) setND(false); view(sel.value); kick(); });
    host.querySelector('.ck-thr').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      unlockAudio();
      if (b.dataset.split != null) { st.split = !st.split; b.classList.toggle('on', st.split); b.setAttribute('aria-pressed', String(st.split)); return; }
      act('thr', +b.dataset.t);
    });
    host.querySelector('.ck-seg').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      st.mode = b.dataset.m; host.querySelectorAll('.ck-seg button').forEach((x) => x.classList.toggle('on', x === b));
      host.querySelector('.ck-guide').hidden = st.mode !== 'learn'; host.querySelector('.ck-free').hidden = st.mode !== 'free';
      if ((st.mode === 'panel') !== LM.on) learnPanels(st.mode === 'panel');
      if (st.mode === 'learn' && !st.nd) aimStep(st.si);
      kick();
    });
    /* "panel by panel" mode (js/ckpanels.js): the deck is powered up for it, and the lesson's own aircraft comes back afterwards */
    let S0 = null, si0 = 0; const boxH = new T.Box3(), boxL = new T.Box3Helper(boxH, 0xFFD21F); boxL.visible = false; sc.add(boxL);
    const LM = window.MSCkPanels.create({
      kind: 'a', T, stage, items: CTL.concat(Object.keys(TIPS).map((k) => ({ id: k, n: TIPS[k][0], th: TIPS[k][1] })), [1, 2].map((i) => ({ id: 'mcdu' + i, n: 'MCDU ' + i + (i === 1 ? ' (กัปตัน)' : ' (F/O)'), th: '' }))),
      group: (k) => P[k].g, small: () => st.w < 560, view, kick: () => kick(),
      flyTo: (a, e, f) => { const q = aimAt(a, e); st.goal = { yaw: q.yaw, pitch: q.pitch, zoom: clamp(66 / (2 * Math.atan(Math.max(f[1], f[0] / (st.w / st.h || 1.67)) / 2 / Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2])) / D2R), 0.6, 6) }; st.free = false; },
      flyItem: (id) => { if (id === 'tblL') { view('table'); return true; } if (!/^(tiller|oxy|stk|tbl)R$/.test(id)) return false; const m = clickables.find((q) => q.userData.id === id); if (!m) return false; pit.updateMatrixWorld(true); const w = new T.Vector3(); m.getWorldPosition(w); const q = aimAt([w.x, w.y, w.z], [0.5, 1.3, 0.32]); st.goal = { yaw: q.yaw, pitch: q.pitch, zoom: 1.6 }; return true; },
      mark: (id) => { boxL.visible = false; if (!id || CT[id]) return; pit.updateMatrixWorld(true); boxH.makeEmpty(); clickables.forEach((m) => { if (m.userData.id === id) boxH.expandByObject(m); }); boxL.visible = !boxH.isEmpty(); },
      can: (id) => !!CTL_BY[id] || /^(oxy|tbl)/.test(id), press: (id) => { if (/^(oxy|tbl)/.test(id)) { S[id] = S[id] ? 0 : 1; snd('latch'); return ''; } act(id); const d = CTL_BY[id]; return d.pos.length ? 'ตอนนี้: ' + d.pos[S.c[id]] : ''; }
    });
    function learnPanels(on) {
      if (st.nd) setND(false);
      if (on) { S0 = S; si0 = st.si; readyTO(); st.free = false; setSteps(false); LM.open(); } else { if (S0) { S = S0; hook.state = S; S0 = null; updAll(true); st.drawT = 1; goStep(si0); } LM.close(); if (st.mode === 'free') view('home'); }
      ['.ck-steps', '.ck-thr', '.ck-feet'].forEach((q) => { host.querySelector(q).style.display = on ? 'none' : ''; }); host.querySelector('[data-a="nd"]').hidden = on; tip.hidden = true;
    }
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
        const on = !(st.snd ? st.snd.on : sndPref());
        setSndPref(on);
        if (on && !st.snd) st.snd = makeSound();
        if (on && !st.snd) { b.textContent = 'ไม่มีเสียง'; return; }
        if (st.snd) st.snd.on = on;
        b.textContent = 'เสียง: ' + (on ? 'เปิด' : 'ปิด'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
        audioState();
      }
      if (b.dataset.a === 'reset') { S = freshState(); hook.state = S; ip.msg = ''; updAll(true); if (st.mode === 'panel') { S0 = S; si0 = 0; readyTO(); LM.open(); } else goStep(0); }
    });
    /* step list: tap a row to go there (forward rows complete the steps in between); the header folds the list */
    SL.addEventListener('click', (e) => { const li = e.target.closest('li'); if (!li) return; const k = +li.dataset.i; if (st.nd) setND(false); if (st.mode !== 'learn') host.querySelector('.ck-seg [data-m="learn"]').click(); goStep(k, k > st.si); if (st.w < 560) setSteps(false); kick(); });
    function setSteps(open) { SP.classList.toggle('shut', !open); host.querySelector('.ck-sh').setAttribute('aria-expanded', String(open)); }
    host.querySelector('.ck-sh').addEventListener('click', () => setSteps(SP.classList.contains('shut')));
    setSteps(false);   // folded to one line by default; a tap on the header opens it
    host.querySelector('.ck-nav').addEventListener('click', (e) => {
      const b = e.target.closest('[data-g]'); if (!b) return;
      if (st.nd) setND(false);
      if (b.dataset.g === 'prev') goStep(st.si - 1);
      if (b.dataset.g === 'next') { if (st.si > 0 && !stepDone(st.si)) complete(st.si); goStep(st.si + 1); }
      if (b.dataset.g === 'show') { st.free = false; showMe(); }
      if (b.dataset.g === 'go') { st.free = false; st.tgt = null; aimStep(st.si); }
      if (b.dataset.g === 'reset') { S = freshState(); hook.state = S; ip.msg = ''; updAll(true); goStep(0); }
      kick();
    });

    /* ---------- loop ---------- */
    function size() {
      const w = Math.max(260, Math.floor(box.clientWidth)), h = Math.round(w * (w < 560 ? 0.95 : 0.6));
      /* render resolution: screen density × the lesson's own zoom, plus some supersampling so small lettering stays crisp;
         at least 2 on a computer, bounded by a pixel budget, and stepped down (st.q) if frames get slow, but never below the screen's own density (up to 2) */
      const pz = cv.clientWidth ? cv.getBoundingClientRect().width / cv.clientWidth : 1, dpr = (window.devicePixelRatio || 1) * (pz || 1);
      const r = small ? Math.min(dpr, 2) * st.q : Math.max(1, Math.min(dpr, 2), Math.min(Math.max(2, dpr * 1.25), Math.max(2, Math.sqrt(5.5e6 / (w * h)))) * st.q);
      if (w === st.w && h === st.h && Math.abs(r - st.r) < 0.02) return;
      st.w = w; st.h = h; st.r = r; rd.setPixelRatio(r); rd.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    function screens() {
      const draws = [(g) => drawPFD(g, S, 0), (g) => drawND(g, S, 0, st.nd ? st.ndHi : 0), (g) => drawEWD(g, S), (g) => drawSD(g, S), (g) => drawND(g, S, 1, 0), (g) => drawPFD(g, S, 1)];
      du.forEach((ct, i) => {
        const g = ct.g, W = ct.W;
        if (!S.duOn[i]) { g.fillStyle = '#050607'; g.fillRect(0, 0, W, W); g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, 0, W, W * 0.23); const u = W / 256; g.font = '700 ' + (11 * u) + 'px Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(200,210,225,.32)'; g.fillText('NO POWER', W / 2, W / 2 - 6 * u); g.font = (10 * u) + 'px Tahoma, sans-serif'; g.fillText(i === 2 ? 'เปิด BAT 1+2' : 'ต้องมีไฟ AC (APU GEN / ENG)', W / 2, W / 2 + 10 * u); }
        else if (S.du[i] > 0) selfTest(g, S.du[i], W);
        else draws[i](g);
        ct.t.needsUpdate = true;
      });
      { const g = cmpT.g, h = hdgNow(S); g.fillStyle = '#0A0C0F'; g.fillRect(0, 0, 160, 80); g.save(); g.beginPath(); g.rect(6, 6, 148, 68); g.clip();
        for (let d = -40; d <= 40; d += 5) { const v = (Math.round(h / 5) * 5 + d + 360) % 360, x = 80 + (((v - h + 540) % 360) - 180) * 2; L2(g, x, 12, x, v % 10 ? 24 : 32, '#F2F5F8', 2); if (v % 30 === 0) T2(g, ({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' })[v] || String(v / 10), x, 52, 24, '#F2F5F8'); }
        g.restore(); L2(g, 80, 4, 80, 76, '#FFD54A', 3); cmpT.t.needsUpdate = true; }
      { const off = Math.round(Math.abs(S.lat)), s = 'HDG ' + pad(hdgNow(S), 3) + ' · ' + Math.round(ktOf(S)) + ' kt · ' + (off < 1 ? 'กลางทางวิ่ง' : (off > 23 ? 'ออกนอกทางวิ่ง ' : 'ห่างเส้นกลาง ') + off + ' m ' + (S.lat > 0 ? 'ขวา' : 'ซ้าย'));
        if (feetOut.textContent !== s) feetOut.textContent = s; }
      const g = isis.g; g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
      if (dcOn(S) && S.t < S.isR) { T2(g, 'ATT', 64, 54, 18, COL.y); T2(g, Math.ceil(S.isR - S.t) + ' s', 64, 76, 16, COL.y); }
      else if (dcOn(S)) {
        const cy = 60 + S.pitch * 2, q = +CTL_BY.isBaro.pos[S.c.isBaro], kt = ktOf(S), ft = S.alt * 3.281 + (q - 1013) * 28;
        g.fillStyle = '#2E8BD6'; g.fillRect(30, 0, 64, 112); g.save(); g.beginPath(); g.rect(30, 0, 64, 112); g.clip(); g.fillStyle = '#8A5A2B'; g.fillRect(30, cy, 64, 128); L2(g, 30, cy, 94, cy, COL.w, 1.2);
        [-20, -10, 10, 20].forEach((d) => { const y = cy - d * 2; L2(g, 54, y, 70, y, COL.w, 1); T2(g, String(Math.abs(d)), 78, y, 8, COL.w); }); g.restore();
        L2(g, 40, 60, 54, 60, COL.y, 3); L2(g, 70, 60, 84, 60, COL.y, 3); g.fillStyle = COL.y; g.fillRect(60.5, 58.5, 3, 3);
        /* speed and altitude tapes with a window in the middle */
        g.save(); g.beginPath(); g.rect(0, 0, 128, 112); g.clip(); g.fillStyle = '#33383F'; g.fillRect(0, 0, 28, 112); g.fillRect(96, 0, 32, 112);
        for (let v = Math.max(0, Math.ceil((kt - 50) / 20) * 20); v <= kt + 50; v += 20) { const y = 60 - (v - kt) * 1.1; L2(g, 23, y, 28, y, COL.w, 1); T2(g, String(v), 12, y, 9, COL.w); }
        for (let v = Math.ceil((ft - 500) / 200) * 200; v <= ft + 500; v += 200) { const y = 60 - (v - ft) * 0.11; L2(g, 96, y, 100, y, COL.w, 1); T2(g, String(v), 114, y, 8, COL.w); }
        if (S.c.isBugs) { const v2 = +S.fms.v2 || 0, al = +CTL_BY.alt.pos[S.c.alt] || 0; if (v2) { const y = clamp(60 - (v2 - kt) * 1.1, 3, 109); L2(g, 20, y, 30, y, COL.b, 3); } const y = clamp(60 - (al - ft) * 0.11, 3, 109); L2(g, 94, y, 104, y, COL.b, 3); }
        g.restore();
        [[0, 28, Math.round(kt)], [96, 32, Math.round(ft / 10) * 10]].forEach(([x, w, v]) => { g.fillStyle = '#000'; g.fillRect(x, 52, w, 16); g.strokeStyle = COL.y; g.lineWidth = 1; g.strokeRect(x + 0.5, 52.5, w - 1, 15); T2(g, String(v), x + w / 2, 60, 11, COL.g); });
        if (S.c.isLs) { [-16, -8, 8, 16].forEach((d) => { g.strokeStyle = COL.w; g.lineWidth = 1; g.beginPath(); g.arc(62 + d, 106, 1.8, 0, 7); g.stroke(); g.beginPath(); g.arc(90, 60 + d * 1.6, 1.8, 0, 7); g.stroke(); }); L2(g, 62, 102, 62, 110, COL.y, 1.5); L2(g, 86, 60, 94, 60, COL.y, 1.5); }
        T2(g, q + ' hPa', 64, 120, 11, COL.b);
      }
      isisM.material.emissiveIntensity = [0.25, 0.55, 1][S.isB];
      isis.t.needsUpdate = true;
      rmpDraw(); ovhWin(); sideDraw();
      zoomCopy();
      { const g = clk.g, dc = dcOn(S), hm = (s) => pad(Math.floor(s / 60) % 100, 2) + ':' + pad(Math.floor(s % 60), 2); g.fillStyle = '#06080A'; g.fillRect(0, 0, 128, 128);
        if (dc) { const u = 10 * 3600 + 42 * 60 + S.t; T2(g, 'UTC', 64, 22, 12, COL.w); T2(g, pad(Math.floor(u / 3600) % 24, 2) + ':' + pad(Math.floor(u / 60) % 60, 2) + ':' + pad(Math.floor(u % 60), 2), 64, 42, 19, COL.g);
          T2(g, 'CHR', 30, 72, 11, COL.w); T2(g, S.chrSt ? hm(S.chrT || 0) : '--:--', 82, 72, 16, COL.g); T2(g, 'ET', 30, 98, 11, COL.w); T2(g, hm(S.eng.some((E) => E.phase === 'run') ? S.t : 0), 82, 98, 16, COL.g); }
        clk.t.needsUpdate = true; }
    }
    function lamps() {
      const dc = dcOn(S), key = dc + '|' + S.apuAv + '|' + S.c.apuS + '|' + (S.cfgWarn && !S.mwAck && S.t % 0.8 < 0.5) + '|' + (S.mcOn && !S.mcAck);
      if (key !== lampKey) { lampKey = key; Object.values(CT).forEach((o) => { if (o.d.k === 'pb') pbFace(o); }); paintFCU(); }
      const gl = !dc || S.gearUp ? 0x14171C : S.c.gear ? 0xE0362E : 0x2ED16B;
      gearLights.forEach((m) => m.material.color.setHex(gl));
      const li = dc ? 0.95 : 0.5; litMats.forEach((m) => { const v = /^ovh/.test(m.userData.key) && dc ? [0.12, 0.45, li][S.c.ovInt] : li; if (m.emissiveIntensity !== v) m.emissiveIntensity = v; });
    }
    /* levers that move continuously: thrust levers on their arc, latches, gate lifts, trim wheels, rudder trim, sidesticks */
    let rudTxt = '';
    function animLevers(dt) {
      let moving = false;
      const q = CT.thr;
      q.lev.forEach((g, i) => {
        const r = -S.tla[i] * D2R; if (Math.abs(g.rotation.x - r) > 1e-4) moving = true; g.rotation.x = r;
        const lz = q.QR + 0.08 + (S.c.rev ? 0.012 : 0); g.latch.position.z += (lz - g.latch.position.z) * (1 - Math.exp(-dt * 18));
      });
      const fl = CT.flap; fl.lifter.position.z += ((fl.drag ? 0.009 : 0) - fl.lifter.position.z) * (1 - Math.exp(-dt * 20));
      const sb = CT.splr; sb.lifter.position.z += ((S.c.splr === 1 || sb.drag ? 0.01 : 0) - sb.lifter.position.z) * (1 - Math.exp(-dt * 16));
      ['flap', 'splr', 'gear'].forEach((id) => { const o = CT[id]; if (o.drag) o.mov.position.y = o.dragY; });
      const tw = CT.ths, ths = clamp(S.ths, -4, 13.5);
      tw.wh.forEach((g) => { const r = ths * 0.45; if (Math.abs(g.rotation.x - r) > 1e-4) moving = true; g.rotation.x = r; });
      tw.ptr.forEach((m) => { m.position.y = tw.d.y + 0.0675 - (ths + 4) / 17.5 * 0.135; });
      const rk = CT.rud; rk.piv.rotation.z = -S.rudT * 0.1;
      const rt = (S.rudT < -0.05 ? 'L ' : S.rudT > 0.05 ? 'R ' : '') + Math.abs(S.rudT).toFixed(1);
      if (rt !== rudTxt) { rudTxt = rt; const g = rk.win.g; g.fillStyle = '#07090B'; g.fillRect(0, 0, 160, 56); if (dcOn(S)) { g.font = '700 38px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFB21F'; g.fillText(rt, 80, 30); } rk.win.t.needsUpdate = true; }
      /* sidesticks: follow the drag, spring back to centre when let go */
      sticks.forEach((k, i) => {
        if (!k.held) { const e = Math.exp(-dt * 10); k.x *= e; k.y *= e; }
        const rx = k.y * 0.3, rz = -k.x * 0.3; if (Math.abs(k.g.rotation.x - rx) + Math.abs(k.g.rotation.z - rz) > 1e-4) moving = true;
        k.g.rotation.x = rx; k.g.rotation.z = rz;
        if (i === 0) { S.stk.x = k.x; S.stk.y = -k.y; }
      });
      /* rudder pedals: push while held (a quick tap still shows), one goes forward as the other comes back, both sides together */
      S.pedT = Math.max(0, S.pedT - dt);
      if (S.pedHold) S.pedDir = S.pedHold; else if (!S.pedT) S.pedDir = 0;
      S.ped += (S.pedDir - S.ped) * (1 - Math.exp(-dt * 9));
      if (Math.abs(S.pedDir - S.ped) > 1e-3 || S.pedT) moving = true;
      ['L', 'R'].forEach((s) => {
        S['brkT' + s] = Math.max(0, S['brkT' + s] - dt);
        const to = S['brkHold' + s] || S['brkT' + s] ? 1 : 0;
        S['brk' + s] += (to - S['brk' + s]) * (1 - Math.exp(-dt * 10));
        if (Math.abs(to - S['brk' + s]) > 1e-3) moving = true;
      });
      pedals.forEach((q) => { q.g.position.z = q.z - q.side * S.ped * 0.06; q.plate.rotation.x = -0.5 - S[q.side < 0 ? 'brkL' : 'brkR'] * 0.3; });
      /* tillers spring back to centre; mask boxes open and the mask rises out */
      if (!tillers.some((t) => t.held)) S.tiller *= Math.exp(-dt * 6);
      tillers.forEach((t) => { if (!t.held) t.x *= Math.exp(-dt * 6); const r = -t.x * 1.6; if (Math.abs(t.wh.rotation.y - r) > 1e-3) moving = true; t.wh.rotation.y = r; });
      oxys.forEach((o) => {
        const to = S[o.key] ? 1 : 0; if (Math.abs(to - o.t) > 1e-3) moving = true; o.t += (to - o.t) * (1 - Math.exp(-dt * 8));
        o.lid.rotation.z = -o.s * o.t * 2; o.mk.visible = o.t > 0.05; o.mk.position.y = 0.02 + o.t * 0.085;
      });
      tables.forEach((o) => {
        const to = S[o.key] ? 1 : 0; if (o.t !== to) { moving = true; o.t = to > o.t ? Math.min(1, o.t + dt / 1.3) : Math.max(0, o.t - dt / 1.3); rd.shadowMap.needsUpdate = true; }
        const e = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
        o.g.position.z = -0.925 + 0.2 * e(o.t / 0.5); o.leaf.rotation.x = Math.PI * e((o.t - 0.5) / 0.5); o.pg.visible = o.t > 0.55;
      });
      return moving;
    }
    function frame(dt) {
      sim(S, dt);
      if (st.show && st.show.length) { st.showT -= dt; if (st.showT <= 0) { const nd = st.show[0]; doNeed(nd); if (needOk(nd)) st.show.shift(); st.showT = 0.55; } }
      mcduTick(dt);
      if (st.mode === 'learn' && st.si > 0) {
        const ok = stepDone(st.si);
        if (ok && !st.seenDone) {
          st.seenDone = true;
          if (st.snd && st.snd.on) st.snd.play('stepDone');
          if (st.si < STEPS.length - 1) st.adv = 0.6;
          else { G.done.hidden = false; G.done.innerHTML = '<b>Positive climb · Gear up</b><span>วิ่งขึ้นสำเร็จ! เครื่องกำลังไต่ไป ' + esc(CTL_BY.alt.pos[S.c.alt]) + ' ft · กด “เริ่มใหม่” เพื่อลองอีกครั้ง หรือ “เล่นอิสระ”</span>'; }
        }
        if (st.adv > 0) { st.adv -= dt; if (st.adv <= 0) goStep(st.si + 1); }
      }
      if (st.hintT > 0) st.hintT -= dt;
      if ((st.statT += dt) > 0.25) { st.statT = 0; if (st.mode === 'learn') status(); }
      lamps();
      let moving = false;
      Object.values(CT).forEach((o) => {
        const k = 1 - Math.exp(-dt * 14);
        if (o.piv && o.goalR != null) { const r = o.d.k === 'tg' ? o.piv.rotation.x : o.piv.rotation.z, dr = o.goalR - r; if (Math.abs(dr) > 1e-3) moving = true; if (o.d.k === 'tg') o.piv.rotation.x += dr * k; else o.piv.rotation.z += dr * k; }
        if (o.mov && o.goalY != null) { const dy = o.goalY - o.mov.position.y; if (Math.abs(dy) > 1e-4) moving = true; o.mov.position.y += dy * (1 - Math.exp(-dt * 8)); }
        if (o.push != null) { o.push -= dt; o.piv.position.z = o.push > 0 ? -0.004 : 0; if (o.push <= 0) o.push = null; }
      });
      if (animLevers(dt)) moving = true;
      if (moving || st.shT > 0) rd.shadowMap.needsUpdate = true;   // the deck is static: redraw the sun's shadow only while a lever or switch moves
      st.shT = moving ? 0.2 : (st.shT || 0) - dt;
      highlight(); ringM.opacity = 0.55 + 0.45 * Math.sin(S.t * 5.5); { const y = st.mode === 'panel'; ringM.blending = y ? T.NormalBlending : T.AdditiveBlending; ringM.color.setHex(y ? 0xFFB800 : 0xFFFFFF); if (y) ringM.opacity = 1; }
      rwy.position.z = S.dist; rwy.position.x = -S.lat;
      grassT.t.offset.y = (S.dist / 40) % 1; grassT.t.offset.x = (S.lat / 40) % 1;
      world.position.y = -S.alt; world.rotation.x = -S.pitch * D2R; dome.rotation.x = world.rotation.x; world.rotation.y = dome.rotation.y = S.psi;
      if ((st.drawT += dt) > 0.1) { st.drawT = 0; screens(); }
      if (st.snd) st.snd.update(S);
      size(); applyCam(dt); rd.render(sc, cam); placeMarks(); placeTag(dt);
    }
    function tick(now) {
      st.raf = 0;
      if (!host.isConnected) { dispose(); return; }
      const dt = Math.min(0.1, st.last ? (now - st.last) / 1000 : 1 / 60); st.last = now;
      /* about 1.5 s of frames slower than ~28 fps: render fewer pixels */
      st.slow = dt > 0.036 ? st.slow + dt : Math.max(0, st.slow - dt * 2); if (st.slow > 1.5 && st.q > 0.6) { st.q *= 0.8; st.slow = 0; }
      frame(dt);
      kick();
    }
    function kick() { if (!st.raf && !st.dead && (st.seen || st.force) && !document.hidden) st.raf = requestAnimationFrame(tick); }
    function audioState() { if (!st.snd) return; const want = st.snd.on && (st.seen || st.force) && !document.hidden; if (want) { st.snd.ctx.resume(); st.snd.load(); } else if (st.snd.ctx.state === 'running') st.snd.ctx.suspend(); }
    /* browsers start audio only after a gesture: the first press / key inside the widget turns sound on (unless it was switched off) */
    function unlockAudio() {
      if (!sndPref()) return;
      if (!st.snd) st.snd = makeSound();
      if (!st.snd) return;
      st.snd.on = true; audioState();
    }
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
    size(); screens(); goStep(0); applyCam(0);
    /* bounce light: photograph the finished cockpit from the pilot's seat once and light every surface with it, so the panels,
       windows and lining tint each other (a one-off stand-in for ray tracing that costs nothing per frame) */
    { const cube = new T.WebGLCubeRenderTarget(small ? 128 : 256, { type: T.HalfFloatType }), cc = new T.CubeCamera(0.03, 9000, cube); cc.position.set(0, 1.15, -0.1);
      rd.shadowMap.needsUpdate = true; cc.update(rd, sc); const pm = new T.PMREMGenerator(rd), rt = pm.fromCubemap(cube.texture); pm.dispose(); cube.dispose(); K(rt); sc.environment = rt.texture; rd.shadowMap.needsUpdate = true; }
    rd.render(sc, cam);
    /* hooks for tests / other scripts */
    const hook = { fill: () => autoFill(), ready: () => readyTO(), zoom: (i) => openZoom(i),
      /* test aid: for every step, where its current target lands on screen after the camera move (NDC, OUT = off screen) */
      aimCheck: () => { const out = []; for (let k = 1; k < STEPS.length; k++) { goStep(k, false); st.free = false; aimStep(k); hook.snapCam(); cam.aspect = st.w / st.h || cam.aspect; frame(1 / 60); const id = st.tgt || ((STEPS[k].need || [])[0] || [])[0]; if (!id) { out.push(k + ' (wait)'); continue; } pit.updateMatrixWorld(true); const p = ctlPos(id).clone().project(cam); out.push(k + ' ' + id + ' ' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + (Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.92 || p.z > 1 ? ' OUT' : '')); } return out.join('\n'); },
      state: S, act: (id, v) => act(id, v), step: (n) => goStep(n, true), view: (k) => view(k), nd: (on, k) => { setND(on); if (k) hiND(k); },
      look: (y, p, z) => { st.goal = null; st.yaw = y; st.pitch = p; st.zoom = z || 1; frame(1 / 60); frame(1 / 60); },
      snapCam: () => { eye.copy(eyeG); if (st.goal) { st.yaw = st.goal.yaw; st.pitch = st.goal.pitch; st.zoom = st.goal.zoom; st.goal = null; } },
      run: (sec) => { for (let t = 0; t < sec; t += 0.05) { sim(S, 0.05); animLevers(0.05); } updAll(true); },
      force: (on) => { st.force = on; kick(); }, frame: (dt) => frame(dt || 1 / 60), st,
      sound: () => { if (!st.snd) st.snd = makeSound(); if (st.snd) st.snd.on = true; return st.snd; }, sndMap, sndKey: (id, v) => sndKey(CTL_BY[id], v),
      mcdu: (i, keys) => { keys.forEach((k) => mcduPress(i, MCDU_BY[k], true)); drawMCDU(i); return S.mcdu[i]; }
    };
    hook.learn = LM; hook.lmNdc = (id) => { pit.updateMatrixWorld(true); const m = clickables.find((q) => q.userData.id === id); if (!m) return null; const p = (CT[id] ? ctlPos(id) : new T.Box3().setFromObject(m).getCenter(new T.Vector3())).project(cam); return [p.x, p.y]; };
    host._ck = hook;
    kick();
  }

  window.MSCockpit = { mount: (root) => (root || document).querySelectorAll('.nt-cockpit').forEach(mount) };
})();
