/* คณิตศาสตร์ - รูปประกอบ SVG */
window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  'm1-frac':
    '<svg viewBox="0 0 500 200" role="img" aria-label="เลขชี้กำลังเศษส่วน ตัวเศษคือกำลัง ตัวส่วนคือราก">' +
    '<text x="118" y="112" class="big" text-anchor="middle">x</text>' +
    '<text x="152" y="76" text-anchor="middle" class="tc1">m</text>' +
    '<path class="ln th" d="M140 86H164"/>' +
    '<text x="152" y="106" text-anchor="middle" class="tc4">n</text>' +
    '<path class="ln c1" d="M172 70H242"/><path class="fa1" d="M242 64L254 70L242 76Z"/>' +
    '<text x="262" y="76" class="tc1">ตัวเศษ = ยกกำลัง m</text>' +
    '<path class="ln c4" d="M172 100H242"/><path class="fa4" d="M242 94L254 100L242 106Z"/>' +
    '<text x="262" y="106" class="tc4">ตัวส่วน = รากที่ n</text>' +
    '<path class="k0" d="M60 145H440V185H60Z"/>' +
    '<text x="250" y="171" text-anchor="middle">8^(2/3) = (∛8)² = 2² = 4</text>' +
    '</svg>',

  'm1-tree':
    '<svg viewBox="0 0 500 270" role="img" aria-label="แผนภาพแยกตัวประกอบ 180 เพื่อถอดราก">' +
    '<text x="250" y="40" class="big" text-anchor="middle">√180</text>' +
    '<path class="ln th" d="M236 50L162 82M264 50L338 82"/>' +
    '<text x="150" y="102" text-anchor="middle">4</text><text x="350" y="102" text-anchor="middle">45</text>' +
    '<path class="ln th" d="M144 110L116 140M156 110L184 140"/>' +
    '<path class="k0" d="M92 142H208V172H92Z"/>' +
    '<text x="110" y="163" text-anchor="middle">2</text><text x="190" y="163" text-anchor="middle">2</text>' +
    '<path class="ln th" d="M342 110L306 140M358 110L418 140"/>' +
    '<text x="300" y="163" text-anchor="middle">9</text>' +
    '<path class="k4" d="M408 145H442V171H408Z"/><text x="425" y="163" text-anchor="middle">5</text>' +
    '<text x="425" y="192" text-anchor="middle" class="sm">อยู่ใต้ราก</text>' +
    '<path class="ln th" d="M294 170L276 200M306 170L324 200"/>' +
    '<path class="k3" d="M252 202H348V232H252Z"/>' +
    '<text x="270" y="223" text-anchor="middle">3</text><text x="330" y="223" text-anchor="middle">3</text>' +
    '<text x="20" y="212" class="sm">แต่ละคู่ดึงออกมาได้ 1 ตัว</text>' +
    '<text x="20" y="250">√180 = 2 · 3 · √5 = 6√5</text>' +
    '</svg>',

  'm2-chain':
    '<svg viewBox="0 0 520 180" role="img" aria-label="ตัวคูณต่อกัน 100 คูณ 1.25 คูณ 0.80 คูณ 1.10 ได้ 110">' +
    '<path class="k0 ln" d="M10 75H80V115H10Z"/><text x="45" y="101" text-anchor="middle">100</text>' +
    '<path class="k1 ln" d="M155 75H225V115H155Z"/><text x="190" y="101" text-anchor="middle">125</text>' +
    '<path class="k4 ln" d="M300 75H370V115H300Z"/><text x="335" y="101" text-anchor="middle">100</text>' +
    '<path class="k3 ln" d="M440 75H510V115H440Z"/><text x="475" y="101" text-anchor="middle">110</text>' +
    '<path class="ln c1" d="M86 95H143"/><path class="fa1" d="M143 89L153 95L143 101Z"/>' +
    '<path class="ln c4" d="M231 95H288"/><path class="fa4" d="M288 89L298 95L288 101Z"/>' +
    '<path class="ln c3" d="M376 95H428"/><path class="fa3" d="M428 89L438 95L428 101Z"/>' +
    '<text x="117" y="62" text-anchor="middle" class="tc1">×1.25</text>' +
    '<text x="262" y="62" text-anchor="middle" class="tc4">×0.80</text>' +
    '<text x="405" y="62" text-anchor="middle" class="tc3">×1.10</text>' +
    '<text x="117" y="134" text-anchor="middle" class="sm">ขึ้น 25%</text>' +
    '<text x="262" y="134" text-anchor="middle" class="sm">ลด 20%</text>' +
    '<text x="405" y="134" text-anchor="middle" class="sm">ขึ้น 10%</text>' +
    '<text x="260" y="168" text-anchor="middle">100 × 1.25 × 0.80 × 1.10 = 110</text>' +
    '</svg>',

  'm2-compare':
    '<svg viewBox="0 0 520 290" role="img" aria-label="กราฟแท่งเทียบดอกเบี้ยเชิงเดียวกับทบต้นตลอด 5 ปี">' +
    '<path class="k4 ln th" d="M70 18H84V32H70Z"/><text x="92" y="31" class="sm">เชิงเดียว: ปีที่ 5 ได้ 1,500</text>' +
    '<path class="k1 ln th" d="M70 43H84V57H70Z"/><text x="92" y="56" class="sm">ทบต้น: ปีที่ 5 ได้ 1,611</text>' +
    /* simple bars: 1000..1500, 0.12 px per dollar, baseline 250 */
    '<path class="k4 ln th" d="M68 250V130H88V250"/>' +
    '<path class="k4 ln th" d="M148 250V118H168V250"/>' +
    '<path class="k4 ln th" d="M228 250V106H248V250"/>' +
    '<path class="k4 ln th" d="M308 250V94H328V250"/>' +
    '<path class="k4 ln th" d="M388 250V82H408V250"/>' +
    '<path class="k4 ln th" d="M468 250V70H488V250"/>' +
    /* compound bars: 1000, 1100, 1210, 1331, 1464, 1611 */
    '<path class="k1 ln th" d="M92 250V130H112V250"/>' +
    '<path class="k1 ln th" d="M172 250V118H192V250"/>' +
    '<path class="k1 ln th" d="M252 250V105H272V250"/>' +
    '<path class="k1 ln th" d="M332 250V90H352V250"/>' +
    '<path class="k1 ln th" d="M412 250V74H432V250"/>' +
    '<path class="k1 ln th" d="M492 250V57H512V250"/>' +
    '<path class="ln" d="M50 250H516"/>' +
    '<text x="90" y="272" text-anchor="middle" class="sm">0</text><text x="170" y="272" text-anchor="middle" class="sm">1</text>' +
    '<text x="250" y="272" text-anchor="middle" class="sm">2</text><text x="330" y="272" text-anchor="middle" class="sm">3</text>' +
    '<text x="410" y="272" text-anchor="middle" class="sm">4</text><text x="490" y="272" text-anchor="middle" class="sm">5</text>' +
    '<text x="8" y="272" class="sm">ปีที่</text>' +
    '</svg>',

  'm3-four':
    '<svg viewBox="0 0 520 400" role="img" aria-label="กราฟสี่แบบ เลขชี้กำลังโตขึ้นและลดลง เชิงเส้นโตขึ้นและลดลง">' +
    '<path class="ln th dash" d="M260 10V390M10 200H510"/>' +
    /* top-left: exponential growth */
    '<path class="ln th" d="M40 160H240M40 160V30"/>' +
    '<path class="ln c3" d="M40 148C120 145 185 115 228 36"/>' +
    '<text x="140" y="20" text-anchor="middle" class="tc3">เลขชี้กำลัง: โตขึ้น</text>' +
    '<text x="140" y="185" text-anchor="middle" class="sm">y = a · bᵗ, b &gt; 1</text>' +
    '<text x="246" y="165" class="sm">t</text>' +
    /* top-right: exponential decay */
    '<path class="ln th" d="M300 160H500M300 160V30"/>' +
    '<path class="ln c1" d="M300 40C330 120 400 143 490 150"/>' +
    '<text x="400" y="20" text-anchor="middle" class="tc1">เลขชี้กำลัง: ลดลง</text>' +
    '<text x="400" y="185" text-anchor="middle" class="sm">y = a · bᵗ, 0 &lt; b &lt; 1</text>' +
    '<text x="504" y="165" class="sm">t</text>' +
    /* bottom-left: linear growth */
    '<path class="ln th" d="M40 360H240M40 360V230"/>' +
    '<path class="ln c4" d="M40 330L230 245"/>' +
    '<text x="140" y="220" text-anchor="middle" class="tc4">เชิงเส้น: โตขึ้น</text>' +
    '<text x="140" y="385" text-anchor="middle" class="sm">y = a + mt, m &gt; 0</text>' +
    '<text x="246" y="365" class="sm">t</text>' +
    /* bottom-right: linear decay */
    '<path class="ln th" d="M300 360H500M300 360V230"/>' +
    '<path class="ln c2" d="M300 245L480 360"/>' +
    '<text x="400" y="220" text-anchor="middle" class="tc2">เชิงเส้น: ลดลง</text>' +
    '<text x="400" y="385" text-anchor="middle" class="sm">y = a + mt, m &lt; 0</text>' +
    '<text x="504" y="365" class="sm">t</text>' +
    '</svg>',

  'm3-scatter':
    '<svg viewBox="0 0 520 260" role="img" aria-label="แผนภาพการกระจาย ความสัมพันธ์ทางบวกแบบแข็ง และทางลบแบบอ่อน">' +
    '<path class="ln th dash" d="M260 10V250"/>' +
    '<path class="ln th" d="M40 210H240M40 210V25"/>' +
    '<path class="ln th dash c3" d="M50 196L235 48"/>' +
    '<circle class="dot" cx="55" cy="192" r="4"/><circle class="dot" cx="70" cy="170" r="4"/><circle class="dot" cx="85" cy="169" r="4"/>' +
    '<circle class="dot" cx="100" cy="149" r="4"/><circle class="dot" cx="115" cy="146" r="4"/><circle class="dot" cx="130" cy="123" r="4"/>' +
    '<circle class="dot" cx="145" cy="119" r="4"/><circle class="dot" cx="160" cy="98" r="4"/><circle class="dot" cx="175" cy="97" r="4"/>' +
    '<circle class="dot" cx="190" cy="76" r="4"/><circle class="dot" cx="205" cy="74" r="4"/><circle class="dot" cx="225" cy="49" r="4"/>' +
    '<text x="140" y="242" text-anchor="middle" class="tc3">ทางบวก · แข็ง</text>' +
    '<path class="ln th" d="M300 210H500M300 210V25"/>' +
    '<path class="ln th dash c1" d="M310 70L490 165"/>' +
    '<circle class="dot" cx="315" cy="84" r="4"/><circle class="dot" cx="330" cy="66" r="4"/><circle class="dot" cx="345" cy="109" r="4"/>' +
    '<circle class="dot" cx="360" cy="78" r="4"/><circle class="dot" cx="375" cy="115" r="4"/><circle class="dot" cx="390" cy="94" r="4"/>' +
    '<circle class="dot" cx="405" cy="141" r="4"/><circle class="dot" cx="420" cy="124" r="4"/><circle class="dot" cx="435" cy="161" r="4"/>' +
    '<circle class="dot" cx="450" cy="135" r="4"/><circle class="dot" cx="465" cy="171" r="4"/><circle class="dot" cx="480" cy="158" r="4"/>' +
    '<text x="400" y="242" text-anchor="middle" class="tc1">ทางลบ · อ่อน</text>' +
    '</svg>',

  'm4-square':
    '<svg viewBox="0 0 520 290" role="img" aria-label="สี่เหลี่ยมจัตุรัสด้านยาวขึ้น 10 เปอร์เซ็นต์ พื้นที่เพิ่ม 21 เปอร์เซ็นต์">' +
    '<path class="k4" d="M60 40H260V240H60Z"/>' +
    '<path class="k0" d="M260 40H280V240H260ZM60 240H260V260H60Z"/>' +
    '<path class="k1" d="M260 240H280V260H260Z"/>' +
    '<path class="ln" d="M60 40H280V260H60Z"/><path class="ln th" d="M260 40V260M60 240H280"/>' +
    '<text x="160" y="30" text-anchor="middle">s</text><text x="282" y="30" text-anchor="middle" class="sm">0.1s</text>' +
    '<text x="48" y="146" text-anchor="end">s</text><text x="54" y="256" text-anchor="end" class="sm">0.1s</text>' +
    '<text x="160" y="146" text-anchor="middle">s² (เดิม)</text>' +
    '<text x="315" y="90">พื้นที่ใหม่ = (1.1s)²</text>' +
    '<text x="315" y="120">= 1.21s²</text>' +
    '<text x="315" y="160" class="sm">แถบเหลือง 2 แถบ = 0.2s²</text>' +
    '<text x="315" y="185" class="sm">มุมชมพู = 0.01s²</text>' +
    '<text x="315" y="225" class="tc1">เพิ่ม 21% ไม่ใช่ 20%</text>' +
    '</svg>',

  'm5-line':
    '<svg viewBox="0 0 500 280" role="img" aria-label="กราฟน้ำมันที่เหลือกับเวลา ลดลงด้วยอัตราคงที่ 7 ลิตรต่อชั่วโมง">' +
    '<path class="ln" d="M60 240H470M60 240V30"/>' +
    '<path class="ln c4" d="M60 63L410 210"/>' +
    '<path class="ln th dash" d="M110 84H260V147"/>' +
    '<circle class="dot" cx="110" cy="84" r="5"/><circle class="dot" cx="260" cy="147" r="5"/><circle class="dot" cx="410" cy="210" r="5"/>' +
    '<text x="118" y="70">(1, 52)</text>' +
    '<text x="250" y="178" text-anchor="end">(4, 31)</text>' +
    '<text x="420" y="205">(7, 10)</text>' +
    '<text x="218" y="78" text-anchor="middle" class="sm">3 ชม.</text>' +
    '<text x="268" y="118" class="sm">−21 ลิตร</text>' +
    '<text x="300" y="45" text-anchor="middle" class="tc4">อัตรา = −21 ÷ 3 = −7 ลิตร/ชม.</text>' +
    '<text x="60" y="260" text-anchor="middle" class="sm">0</text><text x="110" y="260" text-anchor="middle" class="sm">1</text>' +
    '<text x="260" y="260" text-anchor="middle" class="sm">4</text><text x="410" y="260" text-anchor="middle" class="sm">7</text>' +
    '<text x="470" y="260" text-anchor="end" class="sm">ชั่วโมง</text>' +
    '<text x="68" y="28" class="sm">ลิตร</text>' +
    '</svg>',

  'm5-chain':
    '<svg viewBox="0 0 540 205" role="img" aria-label="ตัวแปลงหน่วยต่อกัน หน่วยตัดกันจนเหลือกิโลเมตร">' +
    '<text x="36" y="100" text-anchor="end">1</text><text x="41" y="100" class="tc1">h</text>' +
    '<path class="ln c1" d="M38 104L54 88"/>' +
    '<text x="80" y="100" text-anchor="middle">×</text>' +
    '<text x="122" y="78" text-anchor="end">60</text><text x="127" y="78" class="tc4">min</text>' +
    '<path class="ln c4" d="M124 82L158 66"/>' +
    '<path class="ln th" d="M100 90H170"/>' +
    '<text x="128" y="116" text-anchor="end">1</text><text x="133" y="116" class="tc1">h</text>' +
    '<path class="ln c1" d="M130 120L146 104"/>' +
    '<text x="190" y="100" text-anchor="middle">×</text>' +
    '<text x="232" y="78" text-anchor="end">60</text><text x="237" y="78" class="tc3">s</text>' +
    '<path class="ln c3" d="M234 82L248 66"/>' +
    '<path class="ln th" d="M205 90H275"/>' +
    '<text x="222" y="116" text-anchor="end">1</text><text x="227" y="116" class="tc4">min</text>' +
    '<path class="ln c4" d="M224 120L258 104"/>' +
    '<text x="295" y="100" text-anchor="middle">×</text>' +
    '<text x="340" y="78" text-anchor="end">1</text><text x="345" y="78">km</text>' +
    '<path class="ln th" d="M315 90H395"/>' +
    '<text x="345" y="116" text-anchor="end">288</text><text x="350" y="116" class="tc3">s</text>' +
    '<path class="ln c3" d="M347 120L361 104"/>' +
    '<text x="415" y="100" text-anchor="middle">=</text>' +
    '<text x="472" y="100" text-anchor="end" class="big">12.5</text><text x="478" y="100" class="big">km</text>' +
    '<text x="270" y="160" text-anchor="middle" class="sm">หน่วยบนกับล่างตัดกันทีละคู่ เหลือ km ตามที่ต้องการ</text>' +
    '<text x="270" y="188" text-anchor="middle">60 × 60 ÷ 288 = 12.5</text>' +
    '</svg>',

  'm6-area':
    '<svg viewBox="0 0 500 300" role="img" aria-label="แบบจำลองพื้นที่ของ a บวก b ทั้งหมดยกกำลังสอง">' +
    '<path class="k4" d="M40 40H190V190H40Z"/>' +
    '<path class="k0" d="M190 40H260V190H190ZM40 190H190V260H40Z"/>' +
    '<path class="k1" d="M190 190H260V260H190Z"/>' +
    '<path class="ln" d="M40 40H260V260H40Z"/><path class="ln th" d="M190 40V260M40 190H260"/>' +
    '<text x="115" y="32" text-anchor="middle">a</text><text x="225" y="32" text-anchor="middle">b</text>' +
    '<text x="28" y="120" text-anchor="middle">a</text><text x="28" y="230" text-anchor="middle">b</text>' +
    '<text x="115" y="121" text-anchor="middle">a²</text><text x="225" y="121" text-anchor="middle">ab</text>' +
    '<text x="115" y="231" text-anchor="middle">ab</text><text x="225" y="231" text-anchor="middle">b²</text>' +
    '<text x="290" y="100">(a + b)²</text>' +
    '<text x="290" y="130">= a² + 2ab + b²</text>' +
    '<text x="290" y="170" class="sm">แถบ ab มี 2 แถบ จึงได้ 2ab</text>' +
    '<text x="290" y="196" class="tc1">ไม่ใช่แค่ a² + b²</text>' +
    '</svg>',

  'm6-frac':
    '<svg viewBox="0 0 500 220" role="img" aria-label="เศษซ้อนสองแบบ เส้นยาวบอกการหารหลัก">' +
    '<path class="ln th dash" d="M250 10V210"/>' +
    /* left: (1/2) / 3 */
    '<text x="120" y="46" text-anchor="middle">1</text>' +
    '<path class="ln th" d="M108 54H132"/>' +
    '<text x="120" y="76" text-anchor="middle">2</text>' +
    '<path class="ln thick c1" d="M85 90H155"/>' +
    '<text x="120" y="120" text-anchor="middle">3</text>' +
    '<text x="120" y="165" text-anchor="middle">= ½ ÷ 3 = 1/6</text>' +
    '<text x="120" y="195" text-anchor="middle" class="sm">เส้นยาว: ½ หารด้วย 3</text>' +
    /* right: 1 / (2/3) */
    '<text x="380" y="70" text-anchor="middle">1</text>' +
    '<path class="ln thick c4" d="M345 84H415"/>' +
    '<text x="380" y="110" text-anchor="middle">2</text>' +
    '<path class="ln th" d="M368 118H392"/>' +
    '<text x="380" y="140" text-anchor="middle">3</text>' +
    '<text x="380" y="170" text-anchor="middle">= 1 ÷ ⅔ = 3/2</text>' +
    '<text x="380" y="195" text-anchor="middle" class="sm">เส้นยาว: 1 หารด้วย ⅔</text>' +
    '</svg>',
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  'm7-pm':
    '<svg viewBox="0 0 480 300" role="img" aria-label="กราฟ y เท่ากับ x กำลังสอง ตัดเส้น y เท่ากับ 25 สองจุดที่ x เท่ากับ ลบ 5 และ 5">' +
    '<path class="ln th" d="M20 260H460M240 278V18M452 255l8 5-8 5M235 26l5-8 5 8"/>' +
    '<text x="462" y="252" class="sm">x</text><text x="250" y="22" class="sm">y</text>' +
    '<path class="ln thick c4" d="M76 20Q240 500 404 20"/>' +
    '<path class="ln c1" d="M30 60H450"/>' +
    '<path class="ln th dash" d="M90 60V260M390 60V260"/>' +
    '<circle class="dot" cx="90" cy="60" r="5"/><circle class="dot" cx="390" cy="60" r="5"/>' +
    '<text x="90" y="284" text-anchor="middle">x = −5</text><text x="390" y="284" text-anchor="middle">x = 5</text>' +
    '<text x="252" y="150" class="tc4">y = x²</text>' +
    '<text x="446" y="84" text-anchor="end" class="tc1">y = 25</text>' +
    '<text x="100" y="44" class="sm">2 จุดตัด = 2 คำตอบ</text>' +
    '</svg>',

  'm8-match':
    '<svg viewBox="0 0 520 230" role="img" aria-label="เทียบสัมประสิทธิ์ x กำลังสอง บวก 2k x บวก k กำลังสอง กับ x กำลังสอง บวก 10x บวก c">' +
    '<text x="260" y="22" text-anchor="middle" class="sm">(x + k)² กระจายได้</text>' +
    '<rect class="k0" x="100" y="38" width="60" height="34" rx="6"/><rect class="k1" x="222" y="38" width="76" height="34" rx="6"/><rect class="k2" x="360" y="38" width="60" height="34" rx="6"/>' +
    '<rect class="k0" x="100" y="128" width="60" height="34" rx="6"/><rect class="k1" x="222" y="128" width="76" height="34" rx="6"/><rect class="k2" x="360" y="128" width="60" height="34" rx="6"/>' +
    '<text x="20" y="61" class="sm">ซ้าย</text><text x="20" y="151" class="sm">ขวา</text>' +
    '<text x="130" y="61" text-anchor="middle">x²</text><text x="195" y="61" text-anchor="middle">+</text><text x="260" y="61" text-anchor="middle">2k·x</text><text x="329" y="61" text-anchor="middle">+</text><text x="390" y="61" text-anchor="middle">k²</text>' +
    '<text x="130" y="151" text-anchor="middle">x²</text><text x="195" y="151" text-anchor="middle">+</text><text x="260" y="151" text-anchor="middle">10x</text><text x="329" y="151" text-anchor="middle">+</text><text x="390" y="151" text-anchor="middle">c</text>' +
    '<text x="470" y="106" text-anchor="middle" class="big">=</text>' +
    '<path class="ln c0" d="M130 78V116M260 78V116M390 78V116"/>' +
    '<path class="fa0" d="M124 114l6 10 6-10Z"/><path class="fa0" d="M254 114l6 10 6-10Z"/><path class="fa0" d="M384 114l6 10 6-10Z"/>' +
    '<text x="130" y="196" text-anchor="middle" class="sm">1 = 1</text>' +
    '<text x="260" y="196" text-anchor="middle" class="tc1">2k = 10</text><text x="260" y="220" text-anchor="middle" class="sm">k = 5</text>' +
    '<text x="390" y="196" text-anchor="middle" class="tc2">c = k²</text><text x="390" y="220" text-anchor="middle" class="sm">c = 25</text>' +
    '</svg>',

  'm9-three':
    '<svg viewBox="0 0 540 240" role="img" aria-label="ระบบสมการสามแบบ เส้นตัดกันหนึ่งจุด เส้นขนาน และเส้นทับกัน">' +
    '<path class="ln th dash" d="M180 10V230M360 10V230"/>' +
    /* one solution */
    '<path class="ln th" d="M25 150H165M45 165V25"/>' +
    '<path class="ln thick c4" d="M30 160L160 40"/><path class="ln thick c1" d="M30 60L160 150"/>' +
    '<circle class="dot" cx="92" cy="103" r="5"/>' +
    '<text x="95" y="192" text-anchor="middle">1 คำตอบ</text><text x="95" y="216" text-anchor="middle" class="sm">ความชันต่างกัน</text>' +
    /* no solution */
    '<path class="ln th" d="M205 150H345M225 165V25"/>' +
    '<path class="ln thick c4" d="M210 110L340 30"/><path class="ln thick c1" d="M210 165L340 85"/>' +
    '<text x="275" y="192" text-anchor="middle">ไม่มีคำตอบ</text><text x="275" y="216" text-anchor="middle" class="sm">ขนาน ไม่ตัดกัน</text>' +
    /* infinitely many */
    '<path class="ln th" d="M385 150H525M405 165V25"/>' +
    '<path class="ln thick c4" d="M390 160L520 50"/><path class="ln c1 dash" d="M390 160L520 50"/>' +
    '<text x="455" y="192" text-anchor="middle">อนันต์คำตอบ</text><text x="455" y="216" text-anchor="middle" class="sm">เส้นเดียวกัน ทับกัน</text>' +
    '</svg>',

  'm9-curve':
    '<svg viewBox="0 0 480 320" role="img" aria-label="พาราโบลา y เท่ากับ x กำลังสองลบ 4 ตัดเส้นตรง y เท่ากับ x บวก 2 ที่จุด ลบ 2 ศูนย์ และ 3 ห้า">' +
    '<path class="ln th" d="M20 220H460M240 314V16M452 215l8 5-8 5M235 24l5-8 5 8"/>' +
    '<text x="462" y="212" class="sm">x</text><text x="250" y="22" class="sm">y</text>' +
    '<path class="ln thick c2" d="M101.4 60Q240 540 378.6 60"/>' +
    '<path class="ln thick c4" d="M60 270L420 90"/>' +
    '<circle class="dot" cx="360" cy="120" r="5"/><circle class="dot" cx="160" cy="220" r="5"/>' +
    '<text x="378" y="140">(3, 5)</text><text x="178" y="242">(−2, 0)</text>' +
    '<text x="330" y="70" text-anchor="end" class="tc4">y = x + 2</text>' +
    '<text x="300" y="300" class="tc2">y = x² − 4</text>' +
    '</svg>',

  'm10-line':
    '<svg viewBox="0 0 500 140" role="img" aria-label="เส้นจำนวนแสดง ลบ 3 น้อยกว่าหรือเท่ากับ x น้อยกว่า 4 จุดทึบที่ลบ 3 จุดโปร่งที่ 4">' +
    '<path class="ln" d="M20 70H375M389 70H480"/><path class="fa4" d="M480 70l-10-6v12Z"/><path class="fa4" d="M20 70l10-6v12Z"/>' +
    '<path class="ln th" d="M40 63V77M78 63V77M116 63V77M154 63V77M192 63V77M230 63V77M268 63V77M306 63V77M344 63V77M382 63V77M420 63V77M458 63V77"/>' +
    '<path class="ln thick c3" d="M116 70H375"/>' +
    '<circle class="dot" cx="116" cy="70" r="7"/><circle class="ln c3" cx="382" cy="70" r="7"/>' +
    '<text x="40" y="104" text-anchor="middle" class="sm">−5</text><text x="78" y="104" text-anchor="middle" class="sm">−4</text><text x="116" y="104" text-anchor="middle">−3</text>' +
    '<text x="154" y="104" text-anchor="middle" class="sm">−2</text><text x="192" y="104" text-anchor="middle" class="sm">−1</text><text x="230" y="104" text-anchor="middle" class="sm">0</text>' +
    '<text x="268" y="104" text-anchor="middle" class="sm">1</text><text x="306" y="104" text-anchor="middle" class="sm">2</text><text x="344" y="104" text-anchor="middle" class="sm">3</text>' +
    '<text x="382" y="104" text-anchor="middle">4</text><text x="420" y="104" text-anchor="middle" class="sm">5</text><text x="458" y="104" text-anchor="middle" class="sm">6</text>' +
    '<text x="116" y="40" text-anchor="middle" class="sm">จุดทึบ = รวม −3</text><text x="382" y="40" text-anchor="middle" class="sm">จุดโปร่ง = ไม่รวม 4</text>' +
    '<text x="250" y="132" text-anchor="middle" class="tc3">−3 ≤ x &lt; 4</text>' +
    '</svg>',

  'm10-half':
    '<svg viewBox="0 0 460 330" role="img" aria-label="กราฟอสมการ y มากกว่า 2x ลบ 1 เส้นประ แรเงาด้านบนของเส้น">' +
    '<path class="k4" d="M317 21L20 21L20 309L173 309Z"/><rect class="ln th" x="20" y="21" width="420" height="288"/>' +
    '<path class="ln th" d="M20 165H440M230 309V21M432 160l8 5-8 5M225 29l5-8 5 8"/>' +
    '<text x="446" y="170" class="sm">x</text><text x="238" y="44" class="sm">y</text>' +
    '<path class="ln thick c4 dash" d="M173 309L317 21"/>' +
    '<circle class="dot" cx="230" cy="165" r="4"/>' +
    '<text x="36" y="56" class="big">y &gt; 2x − 1</text>' +
    '<text x="30" y="292" class="sm">(0, 0): 0 &gt; −1 จริง</text>' +
    '<text x="330" y="60" class="sm">เส้นประ =</text><text x="330" y="80" class="sm">ไม่รวมเส้น</text>' +
    '<text x="360" y="270" class="sm">ไม่แรเงา</text>' +
    '</svg>',

  'm10-system':
    '<svg viewBox="0 0 480 350" role="img" aria-label="ระบบอสมการ y น้อยกว่าหรือเท่ากับ ลบ x บวก 6 และ y มากกว่าหรือเท่ากับ x ลบ 2 บริเวณซ้อนกันอยู่ทางซ้ายของจุด 4 สอง">' +
    '<path class="k3" d="M30 10L210 190L60 340L30 340Z"/><rect class="ln th" x="30" y="10" width="440" height="330"/>' +
    '<path class="ln th" d="M30 250H470M90 340V10M462 245l8 5-8 5M85 18l5-8 5 8"/>' +
    '<text x="454" y="240" class="sm">x</text><text x="98" y="32" class="sm">y</text>' +
    '<path class="ln thick c1" d="M30 10L360 340"/><path class="ln thick c4" d="M60 340L390 10"/>' +
    '<circle class="dot" cx="210" cy="190" r="5"/><text x="232" y="196">(4, 2)</text>' +
    '<text x="105" y="150">คำตอบ</text>' +
    '<text x="460" y="300" text-anchor="end" class="tc1">y ≤ −x + 6</text><text x="460" y="326" text-anchor="end" class="tc4">y ≥ x − 2</text>' +
    '</svg>',

  'm11-ages':
    '<svg viewBox="0 0 480 220" role="img" aria-label="ตารางอายุลูกและแม่ ตอนนี้ และอีก 12 ปี">' +
    '<rect class="k0" x="20" y="62" width="440" height="46" rx="6"/><rect class="k1" x="20" y="114" width="440" height="46" rx="6"/>' +
    '<path class="ln th" d="M140 20V160M290 20V160M20 58H460"/>' +
    '<text x="215" y="44" text-anchor="middle">ตอนนี้</text><text x="375" y="44" text-anchor="middle">อีก 12 ปี</text>' +
    '<text x="40" y="92">ลูก</text><text x="40" y="144">แม่</text>' +
    '<text x="215" y="92" text-anchor="middle">x</text><text x="375" y="92" text-anchor="middle">x + 12</text>' +
    '<text x="215" y="144" text-anchor="middle">3x</text><text x="375" y="144" text-anchor="middle">3x + 12</text>' +
    '<path class="ln th c3" d="M236 86H326M244 138H326"/><path class="fa3" d="M326 81l9 5-9 5Z"/><path class="fa3" d="M326 133l9 5-9 5Z"/>' +
    '<text x="240" y="200" text-anchor="middle" class="big">3x + 12 = 2(x + 12)</text>' +
    '</svg>',
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  'm12-slope':
    '<svg viewBox="0 0 500 320" role="img" aria-label="เส้นตรงผ่านจุด A(1, 1) และ B(4, 3) แสดงระยะไป 3 และระยะขึ้น 2 ความชัน 2/3">' +
    '<path class="ln th" d="M30 260H470M90 305V20"/>' +
    '<path class="dot" d="M470 260l-10-5v10zM90 20l-5 10h10z"/>' +
    '<text x="474" y="280" class="sm">x</text><text x="98" y="28" class="sm">y</text><text x="76" y="280" class="sm">O</text>' +
    '<path class="k0" d="M140 210H290V110Z"/>' +
    '<path class="ln c4 thick" d="M40 276.7L410 30"/>' +
    '<path class="ln c1" d="M140 210H290"/><path class="ln c3" d="M290 210V110"/>' +
    '<circle cx="140" cy="210" r="5" class="dot"/><circle cx="290" cy="110" r="5" class="dot"/>' +
    '<text x="96" y="190">A(1, 1)</text><text x="280" y="100" text-anchor="end">B(4, 3)</text>' +
    '<text x="215" y="234" text-anchor="middle" class="tc1">run = 3</text>' +
    '<text x="300" y="166" class="tc3">rise = 2</text>' +
    '<text x="350" y="240" class="big">m = 2/3</text>' +
    '</svg>',

  'm12-parperp':
    '<svg viewBox="0 0 520 290" role="img" aria-label="ซ้าย เส้นขนานสองเส้นความชัน 2 ขวา เส้นตั้งฉากความชัน 2 และ ลบครึ่ง">' +
    '<path class="ln th dash" d="M260 10V280"/>' +
    '<path class="ln c4 thick" d="M52 246L148 54"/><path class="ln c1 thick" d="M122 246L218 54"/>' +
    '<text x="70" y="60" class="tc4">m = 2</text><text x="200" y="140" class="tc1">m = 2</text>' +
    '<text x="135" y="276" text-anchor="middle">ขนาน: ความชันเท่ากัน</text>' +
    '<path class="ln c4 thick" d="M342 246L438 54"/><path class="ln c3 thick" d="M290 100L490 200"/>' +
    '<path class="ln th" d="M396.3 137.5L408.8 143.7L402.5 156.3"/>' +
    '<circle cx="390" cy="150" r="4" class="dot"/>' +
    '<text x="446" y="64" class="tc4">m = 2</text><text x="420" y="232" class="tc3">m = −½</text>' +
    '<text x="390" y="276" text-anchor="middle">ตั้งฉาก: 2 × (−½) = −1</text>' +
    '</svg>',

  'm12-hv':
    '<svg viewBox="0 0 480 270" role="img" aria-label="เส้นแนวตั้ง x = 3 และเส้นแนวนอน y = 2 ตัดกันที่จุด (3, 2)">' +
    '<path class="ln th" d="M20 170H460M200 255V15"/>' +
    '<path class="dot" d="M460 170l-10-5v10zM200 15l-5 10h10z"/>' +
    '<text x="462" y="190" class="sm">x</text><text x="208" y="24" class="sm">y</text><text x="186" y="190" class="sm">O</text>' +
    '<path class="ln th" d="M240 165v10M280 165v10M320 165v10M195 130h10M195 90h10"/>' +
    '<text x="326" y="192" class="sm">3</text><text x="188" y="84" text-anchor="end" class="sm">2</text>' +
    '<path class="ln c1 thick" d="M320 30V255"/>' +
    '<path class="ln c4 thick" d="M30 90H450"/>' +
    '<circle cx="320" cy="90" r="5" class="dot"/><text x="328" y="114">(3, 2)</text>' +
    '<text x="328" y="40" class="tc1">x = 3</text><text x="328" y="60" class="sm">ไม่นิยามความชัน</text>' +
    '<text x="36" y="80" class="tc4">y = 2</text><text x="36" y="118" class="sm">ความชัน 0</text>' +
    '</svg>',

  'm13-model':
    '<svg viewBox="0 0 480 320" role="img" aria-label="กราฟยอดเงินในบัตร B = 500 − 35d เริ่มที่ 500 บาท และลดลงวันละ 35 บาท">' +
    '<path class="ln th" d="M70 280H450M70 280V30"/>' +
    '<path class="dot" d="M450 280l-10-5v10zM70 30l-5 10h10z"/>' +
    '<text x="430" y="302" class="sm">d (วัน)</text><text x="78" y="28" class="sm">B (บาท)</text>' +
    '<path class="ln th" d="M190 275v10M310 275v10M65 60h10"/>' +
    '<text x="70" y="300" text-anchor="middle" class="sm">0</text><text x="190" y="300" text-anchor="middle" class="sm">5</text><text x="310" y="300" text-anchor="middle" class="sm">10</text>' +
    '<text x="60" y="65" text-anchor="end" class="sm">500</text>' +
    '<path class="k0" d="M214 152.4H262V183.2Z"/>' +
    '<path class="ln c4 thick" d="M70 60L406 275.6"/>' +
    '<path class="ln c1" d="M214 152.4H262"/><path class="ln c3" d="M262 152.4V183.2"/>' +
    '<circle cx="70" cy="60" r="5" class="dot"/>' +
    '<text x="90" y="58">ค่าเริ่มต้น 500 (d = 0)</text>' +
    '<text x="238" y="145" text-anchor="middle" class="tc1">2 วัน</text><text x="270" y="176" class="tc3">−70</text>' +
    '<text x="250" y="110" class="sm">ความชัน = −70 ÷ 2 = −35 บาท/วัน</text>' +
    '</svg>',

  'm13-profit':
    '<svg viewBox="0 0 500 340" role="img" aria-label="กราฟกำไร P = 50n − 400 ตัดแกนตั้งที่ −400 และตัดแกนนอนที่ n = 8">' +
    '<path class="ln th" d="M70 170H470M70 320V30"/>' +
    '<path class="dot" d="M470 170l-10-5v10zM70 30l-5 10h10z"/>' +
    '<text x="440" y="192" class="sm">n (ชิ้น)</text><text x="78" y="28" class="sm">กำไร P (บาท)</text>' +
    '<path class="ln th" d="M190 165v10M310 165v10"/>' +
    '<text x="190" y="190" text-anchor="middle" class="sm">4</text><text x="314" y="190" class="sm">8</text>' +
    '<path class="ln c3 thick" d="M70 310L430 100"/>' +
    '<circle cx="70" cy="310" r="5" class="dot"/><circle cx="310" cy="170" r="5" class="dot"/>' +
    '<text x="82" y="330" class="tc1">−400 = ทุนคงที่ต่อวัน</text>' +
    '<text x="300" y="155" text-anchor="end">จุดคุ้มทุน n = 8</text>' +
    '<text x="250" y="88" class="tc3">ความชัน +50 บาท/ชิ้น</text>' +
    '</svg>',

  'm14-machine':
    '<svg viewBox="0 0 520 220" role="img" aria-label="เครื่องจักรฟังก์ชัน ใส่ 3 เข้าไปใน f(x) = x² + 1 ได้ผลลัพธ์ 10">' +
    '<circle class="k4 ln" cx="65" cy="95" r="45"/>' +
    '<text x="65" y="90" text-anchor="middle" class="sm">input</text><text x="65" y="114" text-anchor="middle" class="big">3</text>' +
    '<path class="ln" d="M112 95H158"/><path class="fa4" d="M168 95l-12-6v12z"/>' +
    '<path class="k0 ln" d="M172 50H348V140H172Z"/>' +
    '<text x="260" y="88" text-anchor="middle" class="big">f(x) = x² + 1</text>' +
    '<text x="260" y="118" text-anchor="middle" class="sm">ยกกำลังสอง แล้วบวก 1</text>' +
    '<path class="ln" d="M352 95H398"/><path class="fa3" d="M408 95l-12-6v12z"/>' +
    '<circle class="k3 ln" cx="455" cy="95" r="45"/>' +
    '<text x="455" y="90" text-anchor="middle" class="sm">output</text><text x="455" y="114" text-anchor="middle" class="big">10</text>' +
    '<text x="260" y="186" text-anchor="middle">f(3) = 3² + 1 = 10</text>' +
    '<text x="260" y="210" text-anchor="middle" class="sm">ใส่อะไรเข้าไป ก็ทำตามกฎเดิมทุกครั้ง</text>' +
    '</svg>',

  'm14-hline':
    '<svg viewBox="0 0 520 340" role="img" aria-label="กราฟ f(x) = x³ − 9x กับเส้นแนวนอน y = 4 ตัดสามจุด และ y = 14 ตัดหนึ่งจุด">' +
    '<path class="ln th" d="M20 180H500M260 335V10"/>' +
    '<path class="dot" d="M500 180l-10-5v10zM260 10l-5 10h10z"/>' +
    '<text x="490" y="200" class="sm">x</text><text x="268" y="20" class="sm">y</text>' +
    '<text x="88" y="172" text-anchor="end" class="sm">−3</text><text x="250" y="198" text-anchor="end" class="sm">0</text><text x="432" y="198" class="sm">3</text>' +
    '<path class="ln c1 dash" d="M30 148H490"/><path class="ln c3 dash" d="M30 68H490"/>' +
    '<path class="ln c4 thick" d="M53.75 331.9C191.25 -331.8 328.75 691.8 466.25 28.1"/>' +
    '<circle cx="108.9" cy="148" r="5" class="dot"/><circle cx="235" cy="148" r="5" class="dot"/><circle cx="436.1" cy="148" r="5" class="dot"/>' +
    '<circle cx="457.5" cy="68" r="5" class="dot"/>' +
    '<text x="290" y="140" class="tc1">y = 4 : ตัด 3 จุด</text>' +
    '<text x="36" y="58" class="tc3">y = 14 : ตัด 1 จุด</text>' +
    '</svg>',

  'm15-parts':
    '<svg viewBox="0 0 520 360" role="img" aria-label="พาราโบลา y = x² − 2x − 15 มีราก −3 และ 5 จุดยอด (1, −16) แกนสมมาตร x = 1">' +
    '<path class="ln th" d="M20 157H505M215 350V12"/>' +
    '<path class="dot" d="M505 157l-10-5v10zM215 12l-5 10h10z"/>' +
    '<text x="495" y="177" class="sm">x</text><text x="223" y="22" class="sm">y</text>' +
    '<path class="ln th dash" d="M257 25V335"/><text x="263" y="40" class="sm">x = 1</text>' +
    '<path class="ln c4 thick" d="M30.2 25.4Q257 608.6 483.8 25.4"/>' +
    '<circle cx="89" cy="157" r="5" class="dot"/><circle cx="425" cy="157" r="5" class="dot"/>' +
    '<circle cx="257" cy="317" r="5" class="fa1"/><circle cx="215" cy="307" r="5" class="dot"/>' +
    '<text x="82" y="178" text-anchor="end" class="tc3">−3</text><text x="432" y="178" class="tc3">5</text>' +
    '<text x="265" y="340" class="tc1">จุดยอด (1, −16)</text>' +
    '<text x="205" y="335" text-anchor="end" class="sm">(0, −15)</text>' +
    '</svg>',

  'm15-disc':
    '<svg viewBox="0 0 540 240" role="img" aria-label="สามพาราโบลา D มากกว่า 0 ตัดแกน x สองจุด D เท่ากับ 0 แตะหนึ่งจุด D น้อยกว่า 0 ไม่ตัด">' +
    '<path class="ln th dash" d="M180 10V220M360 10V220"/>' +
    '<path class="ln th" d="M15 150H165M195 150H345M375 150H525"/>' +
    '<path class="ln c3 thick" d="M30 85Q90 285 150 85"/>' +
    '<path class="ln c0 thick" d="M210 50Q270 250 330 50"/>' +
    '<path class="ln c1 thick" d="M390 15Q450 215 510 15"/>' +
    '<circle cx="54.5" cy="150" r="5" class="dot"/><circle cx="125.5" cy="150" r="5" class="dot"/>' +
    '<circle cx="270" cy="150" r="5" class="dot"/>' +
    '<text x="90" y="208" text-anchor="middle">D &gt; 0</text><text x="90" y="226" text-anchor="middle" class="sm">2 รากจริง</text>' +
    '<text x="270" y="190" text-anchor="middle">D = 0</text><text x="270" y="210" text-anchor="middle" class="sm">1 ราก (แตะ)</text>' +
    '<text x="450" y="190" text-anchor="middle">D &lt; 0</text><text x="450" y="210" text-anchor="middle" class="sm">ไม่มีรากจริง</text>' +
    '</svg>',

  'm16-long':
    '<svg viewBox="0 0 520 330" role="img" aria-label="การหารยาว 2x³ + x² − 7x + 5 ด้วย x − 2 ได้ผลหาร 2x² + 5x + 3 เศษ 11">' +
    '<text x="320" y="42" text-anchor="end" class="tc4">2x²</text><text x="390" y="42" text-anchor="end" class="tc4">+ 5x</text><text x="450" y="42" text-anchor="end" class="tc4">+ 3</text>' +
    '<path class="ln" d="M180 90V56H462"/>' +
    '<text x="170" y="80" text-anchor="end">x − 2</text>' +
    '<text x="250" y="80" text-anchor="end">2x³</text><text x="320" y="80" text-anchor="end">+ x²</text><text x="390" y="80" text-anchor="end">− 7x</text><text x="450" y="80" text-anchor="end">+ 5</text>' +
    '<text x="250" y="112" text-anchor="end" class="tc1">−(2x³</text><text x="320" y="112" text-anchor="end" class="tc1">− 4x²)</text>' +
    '<path class="ln th" d="M200 122H330"/>' +
    '<text x="320" y="148" text-anchor="end">5x²</text><text x="390" y="148" text-anchor="end">− 7x</text>' +
    '<text x="320" y="178" text-anchor="end" class="tc1">−(5x²</text><text x="390" y="178" text-anchor="end" class="tc1">− 10x)</text>' +
    '<path class="ln th" d="M265 188H400"/>' +
    '<text x="390" y="214" text-anchor="end">3x</text><text x="450" y="214" text-anchor="end">+ 5</text>' +
    '<text x="390" y="244" text-anchor="end" class="tc1">−(3x</text><text x="450" y="244" text-anchor="end" class="tc1">− 6)</text>' +
    '<path class="ln th" d="M335 254H462"/>' +
    '<text x="450" y="280" text-anchor="end" class="big tc3">11</text><text x="462" y="280" class="sm">← เศษ</text>' +
    '<text x="40" y="148" class="sm">หาร → คูณ</text><text x="40" y="170" class="sm">→ ลบ → ดึงลง</text>' +
    '<text x="260" y="318" text-anchor="middle">ผลหาร 2x² + 5x + 3 เศษ 11</text>' +
    '</svg>',

  'm16-zeros':
    '<svg viewBox="0 0 520 320" role="img" aria-label="กราฟ p(x) = (x + 1)(x − 2)(x − 4) ตัดแกน x ที่ −1, 2 และ 4">' +
    '<path class="ln th" d="M20 138H510M172 300V10"/>' +
    '<path class="dot" d="M510 138l-10-5v10zM172 10l-5 10h10z"/>' +
    '<text x="500" y="158" class="sm">x</text><text x="180" y="20" class="sm">y</text>' +
    '<path class="ln th dash" d="M102 32V138M312 32V138M452 32V138"/>' +
    '<path class="ln c4 thick" d="M60 283.2C204.67 -353.7 349.33 516.3 494 33.2"/>' +
    '<circle cx="102" cy="138" r="5" class="dot"/><circle cx="312" cy="138" r="5" class="dot"/><circle cx="452" cy="138" r="5" class="dot"/>' +
    '<text x="102" y="24" text-anchor="middle" class="tc1">x + 1</text><text x="312" y="24" text-anchor="middle" class="tc3">x − 2</text><text x="452" y="24" text-anchor="middle" class="tc2">x − 4</text>' +
    '<text x="94" y="128" text-anchor="end" class="sm">−1</text><text x="304" y="158" text-anchor="end" class="sm">2</text><text x="460" y="158" class="sm">4</text>' +
    '<text x="330" y="305" text-anchor="middle">p(x) = (x + 1)(x − 2)(x − 4)</text>' +
    '</svg>',
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  'm17-cycle':
    '<svg viewBox="0 0 480 300" role="img" aria-label="กำลังของ i หมุนวนทีละ 90 องศา i ลบหนึ่ง ลบ i และหนึ่ง แล้ววนกลับ">' +
    '<circle class="ln c2" cx="240" cy="150" r="100"/>' +
    '<path class="fa2" d="M163.6 85L176.3 80.7L167.9 72.3Z"/><path class="fa2" d="M175 226.4L162.3 222.1L170.7 213.7Z"/>' +
    '<path class="fa2" d="M316.4 215L312.1 227.7L303.7 219.3Z"/><path class="fa2" d="M305 73.6L309.3 86.3L317.7 77.9Z"/>' +
    '<circle class="fa0" cx="240" cy="50" r="7"/><circle class="fa1" cx="140" cy="150" r="7"/>' +
    '<circle class="fa3" cx="240" cy="250" r="7"/><circle class="fa4" cx="340" cy="150" r="7"/>' +
    '<text x="240" y="34" text-anchor="middle">i¹ = i</text>' +
    '<text x="126" y="140" text-anchor="end">i² = −1</text>' +
    '<text x="240" y="286" text-anchor="middle">i³ = −i</text>' +
    '<text x="354" y="140">i⁴ = 1</text>' +
    '<text x="126" y="178" text-anchor="end" class="sm">(i⁶, i¹⁰ …)</text>' +
    '<text x="354" y="178" class="sm">(i⁸, i¹² …)</text>' +
    '<text x="240" y="132" text-anchor="middle" class="sm">คูณ i หนึ่งครั้ง</text>' +
    '<text x="240" y="178" text-anchor="middle" class="sm">= หมุน 90°</text>' +
    '</svg>',

  'm18-numline':
    '<svg viewBox="0 0 520 220" role="img" aria-label="เส้นจำนวน ค่าสัมบูรณ์ของ x ลบ 2 ไม่เกิน 3 อยู่ระหว่าง ลบ 1 ถึง 5 และมากกว่า 3 อยู่นอกช่วง">' +
    '<text x="260" y="30" text-anchor="middle">|x − 2| ≤ 3  →  −1 ≤ x ≤ 5</text>' +
    '<path class="ln th" d="M30 80H490"/><path class="dot" d="M494 80l-10-5v10z"/><path class="dot" d="M26 80l10-5v10z"/>' +
    '<path class="ln th" d="M44 75v10M80 75v10M116 75v10M152 75v10M188 75v10M224 75v10M260 75v10M296 75v10M332 75v10M368 75v10M404 75v10M440 75v10M476 75v10"/>' +
    '<path class="ln c3 thick" d="M152 80H368"/>' +
    '<circle class="fa3" cx="152" cy="80" r="6"/><circle class="fa3" cx="368" cy="80" r="6"/><circle class="dot" cx="260" cy="80" r="3.5"/>' +
    '<text x="206" y="66" text-anchor="middle" class="sm tc3">ห่าง 3</text><text x="314" y="66" text-anchor="middle" class="sm tc3">ห่าง 3</text>' +
    '<text x="44" y="104" text-anchor="middle" class="sm">−4</text><text x="80" y="104" text-anchor="middle" class="sm">−3</text><text x="116" y="104" text-anchor="middle" class="sm">−2</text><text x="152" y="104" text-anchor="middle" class="sm">−1</text><text x="188" y="104" text-anchor="middle" class="sm">0</text><text x="224" y="104" text-anchor="middle" class="sm">1</text><text x="260" y="104" text-anchor="middle" class="sm">2</text><text x="296" y="104" text-anchor="middle" class="sm">3</text><text x="332" y="104" text-anchor="middle" class="sm">4</text><text x="368" y="104" text-anchor="middle" class="sm">5</text><text x="404" y="104" text-anchor="middle" class="sm">6</text><text x="440" y="104" text-anchor="middle" class="sm">7</text><text x="476" y="104" text-anchor="middle" class="sm">8</text>' +
    '<text x="260" y="140" text-anchor="middle">|x − 2| &gt; 3  →  x &lt; −1 หรือ x &gt; 5</text>' +
    '<path class="ln th" d="M30 180H490"/>' +
    '<path class="ln th" d="M44 175v10M80 175v10M116 175v10M152 175v10M188 175v10M224 175v10M260 175v10M296 175v10M332 175v10M368 175v10M404 175v10M440 175v10M476 175v10"/>' +
    '<path class="ln c1 thick" d="M146 180H34M374 180H486"/><path class="fa1" d="M24 180l12-6v12z"/><path class="fa1" d="M496 180l-12-6v12z"/>' +
    '<circle class="ln c1" cx="152" cy="180" r="6"/><circle class="ln c1" cx="368" cy="180" r="6"/><circle class="dot" cx="260" cy="180" r="3.5"/>' +
    '<text x="44" y="204" text-anchor="middle" class="sm">−4</text><text x="80" y="204" text-anchor="middle" class="sm">−3</text><text x="116" y="204" text-anchor="middle" class="sm">−2</text><text x="152" y="204" text-anchor="middle" class="sm">−1</text><text x="188" y="204" text-anchor="middle" class="sm">0</text><text x="224" y="204" text-anchor="middle" class="sm">1</text><text x="260" y="204" text-anchor="middle" class="sm">2</text><text x="296" y="204" text-anchor="middle" class="sm">3</text><text x="332" y="204" text-anchor="middle" class="sm">4</text><text x="368" y="204" text-anchor="middle" class="sm">5</text><text x="404" y="204" text-anchor="middle" class="sm">6</text><text x="440" y="204" text-anchor="middle" class="sm">7</text><text x="476" y="204" text-anchor="middle" class="sm">8</text>' +
    '</svg>',

  'm18-vgraph':
    '<svg viewBox="0 0 480 340" role="img" aria-label="กราฟ y เท่ากับ ค่าสัมบูรณ์ของ 2x ลบ 4 เป็นรูปตัว V จุดยอดที่ 2 ศูนย์ ส่วนที่ติดลบถูกพับขึ้น">' +
    '<path class="ln th" d="M60 250H418M130 335V22"/><path class="dot" d="M426 250l-10-5v10z"/><path class="dot" d="M130 14l-5 10h10z"/>' +
    '<text x="432" y="256" class="sm">x</text><text x="140" y="24" class="sm">y</text>' +
    '<path class="ln c1 dash" d="M170 330L210 250"/>' +
    '<path class="ln c4 thick" d="M110 50L210 250L310 50"/>' +
    '<path class="ln th dash" d="M185 296V212"/><path class="fa1" d="M185 203l-5 10h10z"/>' +
    '<circle class="dot" cx="210" cy="250" r="4.5"/><circle class="dot" cx="130" cy="90" r="4.5"/>' +
    '<text x="220" y="274" class="sm">(2, 0)</text><text x="122" y="98" text-anchor="end" class="sm">(0, 4)</text>' +
    '<text x="318" y="62" class="tc4">y = |2x − 4|</text>' +
    '<text x="122" y="336" text-anchor="end" class="sm tc1">y = 2x − 4</text>' +
    '<text x="194" y="304" class="sm tc1">พับขึ้น</text>' +
    '</svg>',

  'm19-exterior':
    '<svg viewBox="0 0 480 260" role="img" aria-label="สามเหลี่ยมที่ต่อฐานออกไป มุมภายนอก 130 องศา เท่ากับ x บวก x บวก 30">' +
    '<path class="k0" d="M70 210L100 210A30 30 0 0 0 88 186Z"/>' +
    '<path class="k1" d="M190 50L172 74A30 30 0 0 0 209.8 72.6Z"/>' +
    '<path class="k3" d="M330 210L360 210A30 30 0 0 0 310.2 187.4Z"/>' +
    '<path class="ln" d="M70 210L330 210L190 50Z"/><path class="ln" d="M330 210H455"/>' +
    '<text x="106" y="203">x</text>' +
    '<text x="190" y="104" text-anchor="middle">x + 30</text>' +
    '<text x="364" y="190">130°</text>' +
    '<text x="240" y="248" text-anchor="middle" class="sm">130° = x + (x + 30) → x = 50</text>' +
    '</svg>',

  'm19-parallel':
    '<svg viewBox="0 0 500 310" role="img" aria-label="เส้นขนาน l และ m ถูกเส้นตัด เกิดมุม a ถึง h มุมแหลมเท่ากันทั้งหมด มุมป้านเท่ากันทั้งหมด">' +
    '<path class="k3" d="M280 90L298 90A18 18 0 0 0 290 75Z"/><path class="k3" d="M280 90L262 90A18 18 0 0 0 270 105Z"/>' +
    '<path class="k3" d="M200 210L218 210A18 18 0 0 0 210 195Z"/><path class="k3" d="M200 210L182 210A18 18 0 0 0 190 225Z"/>' +
    '<path class="k1" d="M280 90L287.8 78.4A14 14 0 0 0 266 90Z"/><path class="k1" d="M280 90L272.2 101.6A14 14 0 0 0 294 90Z"/>' +
    '<path class="k1" d="M200 210L207.8 198.4A14 14 0 0 0 186 210Z"/><path class="k1" d="M200 210L192.2 221.6A14 14 0 0 0 214 210Z"/>' +
    '<path class="ln" d="M40 90H460M40 210H460M313.3 40L173.3 250"/>' +
    '<path class="ln th" d="M396 84l7 6-7 6M396 204l7 6-7 6"/>' +
    '<text x="468" y="96">l</text><text x="468" y="216">m</text>' +
    '<text x="257" y="72">a</text><text x="298" y="84">b</text><text x="247" y="114">c</text><text x="290" y="118">d</text>' +
    '<text x="176" y="192">e</text><text x="218" y="204">f</text><text x="166" y="236">g</text><text x="210" y="238">h</text>' +
    '<text x="250" y="280" text-anchor="middle" class="tc3">มุมแหลม: b = c = f = g</text>' +
    '<text x="250" y="302" text-anchor="middle" class="tc1">มุมป้าน: a = d = e = h</text>' +
    '</svg>',

  'm19-polygon':
    '<svg viewBox="0 0 480 260" role="img" aria-label="หกเหลี่ยมด้านเท่าถูกแบ่งจากจุดยอดเดียวเป็นสามเหลี่ยม 4 รูป ผลรวมมุม 720 องศา">' +
    '<path class="k0" d="M50 130L100 43.4L200 43.4Z"/><path class="k1" d="M50 130L200 43.4L250 130Z"/>' +
    '<path class="k3" d="M50 130L250 130L200 216.6Z"/><path class="k4" d="M50 130L200 216.6L100 216.6Z"/>' +
    '<path class="ln" d="M250 130L200 43.4L100 43.4L50 130L100 216.6L200 216.6Z"/>' +
    '<path class="ln th dash" d="M50 130L200 43.4M50 130L250 130M50 130L200 216.6"/>' +
    '<circle class="dot" cx="50" cy="130" r="4"/>' +
    '<text x="117" y="78" text-anchor="middle" class="sm">1</text><text x="167" y="106" text-anchor="middle" class="sm">2</text>' +
    '<text x="167" y="164" text-anchor="middle" class="sm">3</text><text x="117" y="193" text-anchor="middle" class="sm">4</text>' +
    '<text x="285" y="80">6 ด้าน → 4 สามเหลี่ยม</text>' +
    '<text x="285" y="114">4 × 180° = 720°</text>' +
    '<text x="285" y="160" class="sm">ถ้าด้านเท่ามุมเท่า</text>' +
    '<text x="285" y="188">720° ÷ 6 = 120°</text>' +
    '<text x="240" y="250" text-anchor="middle" class="sm">n ด้าน แบ่งได้ n − 2 สามเหลี่ยม → 180(n − 2)</text>' +
    '</svg>',

  'm20-isos':
    '<svg viewBox="0 0 520 255" role="img" aria-label="สามเหลี่ยมหน้าจั่วที่มีมุม 40 องศา เป็นได้สองแบบ 40 40 100 และ 40 70 70">' +
    '<path class="k0 ln" d="M30 190L230 190L130 106Z"/>' +
    '<path class="ln th" d="M84.5 153.4L75.5 142.6M175.5 153.4L184.5 142.6"/>' +
    '<text x="58" y="184">40°</text><text x="202" y="184" text-anchor="end">40°</text>' +
    '<text x="130" y="140" text-anchor="middle">100°</text>' +
    '<path class="k4 ln" d="M310 190L430 190L370 25.2Z"/>' +
    '<path class="ln th" d="M346.6 110L333.4 105.2M393.4 110L406.6 105.2"/>' +
    '<text x="326" y="182">70°</text><text x="414" y="182" text-anchor="end">70°</text>' +
    '<text x="370" y="84" text-anchor="middle">40°</text>' +
    '<text x="130" y="222" text-anchor="middle">กรณี 1: 40° เป็นมุมฐาน</text>' +
    '<text x="130" y="246" text-anchor="middle" class="sm">40 + 40 + 100 = 180</text>' +
    '<text x="370" y="222" text-anchor="middle">กรณี 2: 40° เป็นมุมยอด</text>' +
    '<text x="370" y="246" text-anchor="middle" class="sm">40 + 70 + 70 = 180</text>' +
    '</svg>',

  'm20-special':
    '<svg viewBox="0 0 520 262" role="img" aria-label="สามเหลี่ยม 45 45 90 ด้าน x x x รูทสอง และสามเหลี่ยม 30 60 90 ด้าน x x รูทสาม 2x">' +
    '<path class="k0 ln" d="M40 200L40 60L180 200Z"/><path class="ln th" d="M40 186h14v14"/>' +
    '<text x="110" y="36" text-anchor="middle">45° − 45° − 90°</text>' +
    '<text x="30" y="135" text-anchor="end">x</text><text x="110" y="222" text-anchor="middle">x</text>' +
    '<text x="118" y="122" class="tc1">x√2</text>' +
    '<text x="46" y="102" class="sm">45°</text><text x="150" y="193" text-anchor="end" class="sm">45°</text>' +
    '<text x="110" y="252" text-anchor="middle" class="sm">1 : 1 : √2</text>' +
    '<path class="k4 ln" d="M300 200L300 100L473 200Z"/><path class="ln th" d="M300 186h14v14"/>' +
    '<text x="386" y="76" text-anchor="middle">30° − 60° − 90°</text>' +
    '<text x="290" y="155" text-anchor="end">x</text><text x="386" y="222" text-anchor="middle">x√3</text>' +
    '<text x="394" y="140" class="tc1">2x</text>' +
    '<text x="306" y="135" class="sm">60°</text><text x="440" y="193" text-anchor="end" class="sm">30°</text>' +
    '<text x="386" y="252" text-anchor="middle" class="sm">1 : √3 : 2</text>' +
    '</svg>',

  'm20-similar':
    '<svg viewBox="0 0 480 275" role="img" aria-label="สามเหลี่ยม ABC มี DE ขนานกับ BC AD 3 DB 6 DE 4 BC 12">' +
    '<path class="k4" d="M180 100L300 100L420 240L60 240Z"/><path class="k0" d="M240 30L180 100L300 100Z"/>' +
    '<path class="ln" d="M240 30L60 240L420 240Z"/><path class="ln" d="M180 100H300"/>' +
    '<path class="ln th" d="M236 94l6 6-6 6M236 234l6 6-6 6"/>' +
    '<text x="240" y="22" text-anchor="middle">A</text>' +
    '<text x="172" y="104" text-anchor="end">D</text><text x="308" y="104">E</text>' +
    '<text x="52" y="250" text-anchor="end">B</text><text x="428" y="250">C</text>' +
    '<text x="200" y="64" text-anchor="end" class="tc1">3</text>' +
    '<text x="112" y="174" text-anchor="end" class="tc1">6</text>' +
    '<text x="268" y="94" text-anchor="middle" class="tc1">4</text>' +
    '<text x="240" y="266" text-anchor="middle" class="tc1">12</text>' +
    '<text x="410" y="64" text-anchor="middle" class="sm">ด้าน 1 : 3</text>' +
    '<text x="410" y="88" text-anchor="middle" class="sm">พื้นที่ 1 : 9</text>' +
    '</svg>',

  'm21-sector':
    '<svg viewBox="0 0 500 265" role="img" aria-label="เซกเตอร์ 90 องศา รัศมี 4 และเซกเมนต์ที่ได้จากเซกเตอร์ลบสามเหลี่ยม">' +
    '<path class="k0" d="M130 130L230 130A100 100 0 0 0 130 30Z"/>' +
    '<circle class="ln" cx="130" cy="130" r="100"/>' +
    '<path class="ln" d="M130 30V130H230"/><path class="ln th" d="M130 116h14v14"/>' +
    '<circle class="dot" cx="130" cy="130" r="3.5"/>' +
    '<text x="180" y="152" text-anchor="middle" class="sm">r = 4</text><text x="150" y="110" class="sm">90°</text>' +
    '<path class="k1" d="M470 130A100 100 0 0 0 370 30Z"/>' +
    '<circle class="ln" cx="370" cy="130" r="100"/>' +
    '<path class="ln th dash" d="M370 130L470 130L370 30Z"/><path class="ln" d="M370 30L470 130"/>' +
    '<circle class="dot" cx="370" cy="130" r="3.5"/>' +
    '<text x="420" y="150" text-anchor="middle" class="sm">4</text><text x="362" y="84" text-anchor="end" class="sm">4</text>' +
    '<text x="130" y="256" text-anchor="middle">เซกเตอร์ = 4π</text>' +
    '<text x="370" y="256" text-anchor="middle">เซกเมนต์ = 4π − 8</text>' +
    '</svg>',

  'm21-angles':
    '<svg viewBox="0 0 480 280" role="img" aria-label="มุมที่จุดศูนย์กลาง 100 องศา และมุมในวงกลม 50 องศา รองรับส่วนโค้ง AB เดียวกัน">' +
    '<path class="k4" d="M180 140L199.2 156.1A25 25 0 0 1 160.8 156.1Z"/>' +
    '<path class="k1" d="M180 30L168.2 55.4A28 28 0 0 0 191.8 55.4Z"/>' +
    '<circle class="ln" cx="180" cy="140" r="110"/>' +
    '<path class="ln c0 thick" d="M95.7 210.7A110 110 0 0 0 264.3 210.7"/>' +
    '<path class="ln c4" d="M180 140L264.3 210.7M180 140L95.7 210.7"/>' +
    '<path class="ln c1" d="M180 30L264.3 210.7M180 30L95.7 210.7"/>' +
    '<circle class="dot" cx="180" cy="140" r="3.5"/><circle class="dot" cx="180" cy="30" r="3.5"/>' +
    '<text x="180" y="20" text-anchor="middle">P</text><text x="170" y="134" text-anchor="end">O</text>' +
    '<text x="272" y="228">A</text><text x="88" y="228" text-anchor="end">B</text>' +
    '<text x="180" y="188" text-anchor="middle" class="sm">100°</text><text x="180" y="82" text-anchor="middle" class="sm">50°</text>' +
    '<text x="300" y="96" class="tc0">ส่วนโค้ง AB = 100°</text>' +
    '<text x="300" y="130" class="tc4">ที่จุดศูนย์กลาง = 100°</text>' +
    '<text x="300" y="164" class="tc1">ในวงกลม = 50°</text>' +
    '<text x="300" y="196" class="sm">(ครึ่งหนึ่งของส่วนโค้ง)</text>' +
    '</svg>',

  'm21-tangent':
    '<svg viewBox="0 0 520 255" role="img" aria-label="มุมในครึ่งวงกลมเป็นมุมฉาก และรัศมีตั้งฉากกับเส้นสัมผัส">' +
    '<circle class="ln" cx="120" cy="125" r="95"/>' +
    '<path class="ln" d="M25 125H215"/><path class="ln c4" d="M25 125L72.5 42.7L215 125"/>' +
    '<path class="ln th" d="M66.5 53.1L76.9 59.1L82.9 48.7"/>' +
    '<circle class="dot" cx="120" cy="125" r="3.5"/>' +
    '<text x="120" y="146" text-anchor="middle" class="sm">เส้นผ่านศูนย์กลาง</text>' +
    '<text x="120" y="246" text-anchor="middle" class="sm">มุมในครึ่งวงกลม = 90°</text>' +
    '<circle class="ln" cx="380" cy="135" r="70"/>' +
    '<path class="ln c4" d="M380 135L429.5 85.5"/><path class="ln c1" d="M372.9 28.9L479 135"/>' +
    '<path class="ln th" d="M422.4 92.6L429.5 99.7L436.6 92.6"/>' +
    '<circle class="dot" cx="380" cy="135" r="3.5"/><circle class="dot" cx="429.5" cy="85.5" r="3.5"/>' +
    '<text x="372" y="152" text-anchor="end">O</text><text x="398" y="104" text-anchor="end">r</text><text x="438" y="80">T</text>' +
    '<text x="400" y="246" text-anchor="middle" class="sm">รัศมี ⊥ เส้นสัมผัส</text>' +
    '</svg>',

  'm21-coord':
    '<svg viewBox="0 0 480 300" role="img" aria-label="วงกลมบนระนาบพิกัด จุดศูนย์กลาง 3 ลบ 2 รัศมี 4">' +
    '<path class="ln th" d="M40 100H418M150 262V24"/><path class="dot" d="M426 100l-10-5v10z"/><path class="dot" d="M150 16l-5 10h10z"/>' +
    '<text x="432" y="106" class="sm">x</text><text x="160" y="26" class="sm">y</text><text x="142" y="118" text-anchor="end" class="sm">O</text>' +
    '<circle class="k4 ln" cx="225" cy="150" r="100"/>' +
    '<path class="ln th dash" d="M225 150V100M225 150H150"/>' +
    '<path class="ln c1" d="M225 150H325"/>' +
    '<circle class="dot" cx="225" cy="150" r="4"/>' +
    '<text x="225" y="92" text-anchor="middle" class="sm">3</text><text x="142" y="156" text-anchor="end" class="sm">−2</text>' +
    '<text x="232" y="174" class="sm">(3, −2)</text><text x="275" y="142" text-anchor="middle" class="tc1">r = 4</text>' +
    '<text x="240" y="290" text-anchor="middle">(x − 3)² + (y + 2)² = 16</text>' +
    '</svg>',
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  /* ---------- ch22 trigonometry ---------- */
  'm22-sohcahtoa':
    '<svg viewBox="0 0 520 270" role="img" aria-label="สามเหลี่ยมมุมฉาก ด้าน 8 15 17 กับมุม x และค่า sin cos tan">' +
    '<path class="k0" d="M361 210L321 210A40 40 0 0 1 325.7 191.2Z"/>' +
    '<path class="ln thick c1" d="M80 210V60"/><path class="ln thick c4" d="M80 210H361"/><path class="ln thick c2" d="M80 60L361 210"/>' +
    '<path class="ln th" d="M80 196h14v14"/>' +
    '<text x="306" y="203">x</text>' +
    '<text x="68" y="140" text-anchor="end" class="tc1">8</text><text x="68" y="162" text-anchor="end" class="sm">ข้าม</text>' +
    '<text x="220" y="236" text-anchor="middle" class="tc4">15</text><text x="220" y="258" text-anchor="middle" class="sm">ชิด</text>' +
    '<text x="200" y="112" text-anchor="middle" class="tc2">17</text><text x="236" y="112" class="sm">ฉาก</text>' +
    '<text x="395" y="90">sin x = 8/17</text>' +
    '<text x="395" y="130">cos x = 15/17</text>' +
    '<text x="395" y="170">tan x = 8/15</text>' +
    '</svg>',

  'm22-special':
    '<svg viewBox="0 0 480 270" role="img" aria-label="สามเหลี่ยม 30-60-90 ด้าน 1 รากสาม 2 และสามเหลี่ยม 45-45-90 ด้าน 1 1 รากสอง">' +
    '<path class="k1 ln" d="M50 200L206 200L50 110Z"/><path class="ln th" d="M50 186h14v14"/>' +
    '<text x="38" y="160" text-anchor="end">1</text><text x="128" y="225" text-anchor="middle">√3</text><text x="135" y="146">2</text>' +
    '<text x="150" y="196" class="sm">30°</text><text x="56" y="138" class="sm">60°</text>' +
    '<text x="128" y="258" text-anchor="middle" class="sm">30°-60°-90° → 1 : √3 : 2</text>' +
    '<path class="k4 ln" d="M300 200L410 200L300 90Z"/><path class="ln th" d="M300 186h14v14"/>' +
    '<text x="288" y="150" text-anchor="end">1</text><text x="355" y="225" text-anchor="middle">1</text><text x="362" y="140">√2</text>' +
    '<text x="372" y="195" class="sm">45°</text><text x="305" y="128" class="sm">45°</text>' +
    '<text x="355" y="258" text-anchor="middle" class="sm">45°-45°-90° → 1 : 1 : √2</text>' +
    '</svg>',

  'm22-quadrants':
    '<svg viewBox="0 0 500 310" role="img" aria-label="สี่จตุภาค จตุภาคหนึ่งบวกทุกตัว สองบวกเฉพาะ sin สามบวกเฉพาะ tan สี่บวกเฉพาะ cos">' +
    '<path class="k0" d="M270 40H440V140H270Z"/><path class="k1" d="M60 40H230V140H60Z"/><path class="k2" d="M60 160H230V260H60Z"/><path class="k3" d="M270 160H440V260H270Z"/>' +
    '<path class="ln" d="M40 150H452M250 290V28"/><path class="dot" d="M462 150l-12 -6v12z"/><path class="dot" d="M250 18l-6 12h12z"/>' +
    '<text x="355" y="82" text-anchor="middle" class="big">I · A</text><text x="355" y="112" text-anchor="middle">ทุกตัว +</text>' +
    '<text x="145" y="82" text-anchor="middle" class="big">II · S</text><text x="145" y="112" text-anchor="middle">sin +</text>' +
    '<text x="145" y="202" text-anchor="middle" class="big">III · T</text><text x="145" y="232" text-anchor="middle">tan +</text>' +
    '<text x="355" y="202" text-anchor="middle" class="big">IV · C</text><text x="355" y="232" text-anchor="middle">cos +</text>' +
    '<text x="470" y="172" text-anchor="end" class="sm">0°</text><text x="258" y="30" class="sm">90°</text>' +
    '<text x="40" y="172" class="sm">180°</text><text x="258" y="300" class="sm">270°</text>' +
    '</svg>',

  'm22-ref240':
    '<svg viewBox="0 0 500 300" role="img" aria-label="มุม 240 องศาอยู่ในจตุภาคสาม มุมอ้างอิงกับแกน x เท่ากับ 60 องศา">' +
    '<path class="ln th" d="M60 140H440M250 260V20"/><path class="dot" d="M450 140l-12 -6v12z"/><path class="dot" d="M250 10l-6 12h12z"/>' +
    '<text x="452" y="162" class="sm">x</text><text x="262" y="22" class="sm">y</text>' +
    '<path class="k1" d="M250 140L200 140A50 50 0 0 0 225 183.3Z"/>' +
    '<path class="ln th c4" d="M272 140A22 22 0 1 0 239 159"/>' +
    '<path class="ln thick" d="M250 140L195 235.3"/><circle class="dot" cx="195" cy="235.3" r="4"/>' +
    '<path class="ln th dash" d="M195 235V140"/>' +
    '<text x="217" y="164" text-anchor="middle" class="sm">60°</text>' +
    '<text x="280" y="118" class="tc4">240°</text>' +
    '<text x="120" y="230" class="sm">จตุภาค III</text>' +
    '<text x="250" y="290" text-anchor="middle">cos 240° = −cos 60° = −1/2</text>' +
    '</svg>',

  /* ---------- ch23 reading data ---------- */
  'm23-line':
    '<svg viewBox="0 0 520 290" role="img" aria-label="กราฟเส้นยอดขายร้าน A และร้าน B หกเดือน หน่วยพันบาท">' +
    '<path class="ln th dash" d="M70 206.7H490M70 173.3H490M70 140H490M70 106.7H490M70 73.3H490M70 40H490"/>' +
    '<path class="ln" d="M70 30V240H490"/>' +
    '<text x="62" y="245" text-anchor="end" class="sm">0</text><text x="62" y="178" text-anchor="end" class="sm">20</text>' +
    '<text x="62" y="111" text-anchor="end" class="sm">40</text><text x="62" y="45" text-anchor="end" class="sm">60</text>' +
    '<path class="ln c4 dash" d="M100 140L170 140L240 123.3L310 106.7L380 106.7L450 90"/>' +
    '<path class="ln thick c1" d="M100 173.3L170 156.7L240 106.7L310 123.3L380 90L450 73.3"/>' +
    '<circle class="fa1" cx="100" cy="173.3" r="4.5"/><circle class="fa1" cx="170" cy="156.7" r="4.5"/><circle class="fa1" cx="240" cy="106.7" r="4.5"/>' +
    '<circle class="fa1" cx="310" cy="123.3" r="4.5"/><circle class="fa1" cx="380" cy="90" r="4.5"/><circle class="fa1" cx="450" cy="73.3" r="4.5"/>' +
    '<circle class="fa4" cx="100" cy="140" r="4.5"/><circle class="fa4" cx="170" cy="140" r="4.5"/><circle class="fa4" cx="240" cy="123.3" r="4.5"/>' +
    '<circle class="fa4" cx="310" cy="106.7" r="4.5"/><circle class="fa4" cx="380" cy="106.7" r="4.5"/><circle class="fa4" cx="450" cy="90" r="4.5"/>' +
    '<text x="100" y="264" text-anchor="middle" class="sm">ม.ค.</text><text x="170" y="264" text-anchor="middle" class="sm">ก.พ.</text>' +
    '<text x="240" y="264" text-anchor="middle" class="sm">มี.ค.</text><text x="310" y="264" text-anchor="middle" class="sm">เม.ย.</text>' +
    '<text x="380" y="264" text-anchor="middle" class="sm">พ.ค.</text><text x="450" y="264" text-anchor="middle" class="sm">มิ.ย.</text>' +
    '<text x="80" y="24" class="sm">พันบาท</text>' +
    '<text x="330" y="24" class="tc1">● ร้าน A</text><text x="420" y="24" class="tc4">● ร้าน B</text>' +
    '</svg>',

  'm23-bar':
    '<svg viewBox="0 0 480 280" role="img" aria-label="กราฟแท่งสมาชิกชมรม ปี 2021 12 คน 2022 18 คน 2023 15 คน 2024 24 คน">' +
    '<path class="ln th dash" d="M70 166.7H450M70 103.3H450M70 40H450"/>' +
    '<path class="k0 ln" d="M105 230V154H155V230"/><path class="k1 ln" d="M185 230V116H235V230"/>' +
    '<path class="k2 ln" d="M265 230V135H315V230"/><path class="k3 ln" d="M345 230V78H395V230"/>' +
    '<path class="ln" d="M70 30V230H450"/>' +
    '<text x="62" y="235" text-anchor="end" class="sm">0</text><text x="62" y="171" text-anchor="end" class="sm">10</text>' +
    '<text x="62" y="108" text-anchor="end" class="sm">20</text><text x="62" y="45" text-anchor="end" class="sm">30</text>' +
    '<text x="130" y="146" text-anchor="middle">12</text><text x="210" y="140" text-anchor="middle">18</text>' +
    '<text x="290" y="127" text-anchor="middle">15</text><text x="370" y="70" text-anchor="middle">24</text>' +
    '<text x="130" y="254" text-anchor="middle" class="sm">2021</text><text x="210" y="254" text-anchor="middle" class="sm">2022</text>' +
    '<text x="290" y="254" text-anchor="middle" class="sm">2023</text><text x="370" y="254" text-anchor="middle" class="sm">2024</text>' +
    '<text x="80" y="24" class="sm">จำนวนสมาชิก (คน)</text>' +
    '</svg>',

  'm23-scatter':
    '<svg viewBox="0 0 420 340" role="img" aria-label="แผนภาพการกระจายเวลาไปและกลับ สี่จุด A B C D กับเส้น y เท่ากับ x">' +
    '<path class="ln th dash" d="M120 290V40M170 290V40M220 290V40M270 290V40M320 290V40M70 240H320M70 190H320M70 140H320M70 90H320M70 40H320"/>' +
    '<path class="ln" d="M70 30V290H330"/>' +
    '<path class="ln c3 dash" d="M70 290L320 40"/><text x="326" y="50" class="tc3 sm">y = x</text>' +
    '<circle class="fa1" cx="120" cy="140" r="6"/><circle class="fa1" cx="195" cy="190" r="6"/>' +
    '<circle class="fa1" cx="245" cy="90" r="6"/><circle class="fa1" cx="295" cy="215" r="6"/>' +
    '<text x="128" y="132">A</text><text x="203" y="182">B</text><text x="253" y="82">C</text><text x="303" y="207">D</text>' +
    '<text x="62" y="295" text-anchor="end" class="sm">0</text><text x="62" y="195" text-anchor="end" class="sm">20</text>' +
    '<text x="62" y="95" text-anchor="end" class="sm">40</text>' +
    '<text x="170" y="310" text-anchor="middle" class="sm">20</text><text x="270" y="310" text-anchor="middle" class="sm">40</text>' +
    '<text x="200" y="334" text-anchor="middle" class="sm">ขาไป (นาที)</text>' +
    '<text x="76" y="24" class="sm">ขากลับ (นาที)</text>' +
    '</svg>',

  'm23-rate':
    '<svg viewBox="0 0 500 295" role="img" aria-label="กราฟขั้นบันไดอัตราการพิมพ์ พื้นที่สามช่อง 60 60 และ 30 หน้า รวม 150 หน้า">' +
    '<path class="k0" d="M70 140H220V240H70Z"/><path class="k1" d="M220 90H320V240H220Z"/><path class="k3" d="M320 190H470V240H320Z"/>' +
    '<path class="ln th dash" d="M70 190H470M70 140H470M70 90H470M70 40H470"/>' +
    '<path class="ln" d="M70 30V240H480"/>' +
    '<path class="ln thick" d="M70 140H220V90H320V190H470"/>' +
    '<text x="62" y="245" text-anchor="end" class="sm">0</text><text x="62" y="195" text-anchor="end" class="sm">10</text>' +
    '<text x="62" y="145" text-anchor="end" class="sm">20</text><text x="62" y="95" text-anchor="end" class="sm">30</text>' +
    '<text x="62" y="45" text-anchor="end" class="sm">40</text>' +
    '<text x="70" y="262" text-anchor="middle" class="sm">0</text><text x="220" y="262" text-anchor="middle" class="sm">3</text>' +
    '<text x="320" y="262" text-anchor="middle" class="sm">5</text><text x="470" y="262" text-anchor="middle" class="sm">8</text>' +
    '<text x="145" y="218" text-anchor="middle" class="sm">3 × 20 = 60</text>' +
    '<text x="270" y="170" text-anchor="middle" class="sm">2 × 30 = 60</text>' +
    '<text x="395" y="221" text-anchor="middle" class="sm">3 × 10 = 30</text>' +
    '<text x="270" y="288" text-anchor="middle" class="sm">เวลา (นาที)</text>' +
    '<text x="76" y="24" class="sm">หน้า/นาที</text>' +
    '<text x="470" y="24" text-anchor="end">รวม 150 หน้า</text>' +
    '</svg>',

  /* ---------- ch24 probability ---------- */
  'm24-denoms':
    '<svg viewBox="0 0 520 235" role="img" aria-label="ตารางเดียวกันสามรูป ไฮไลต์ทั้งตาราง แถว ม.5 และคอลัมน์กีฬา เป็นตัวส่วน 200 90 และ 80">' +
    /* panel 1: whole table */
    '<path class="k0" d="M60 70H160V160H60Z"/>' +
    '<path class="ln th" d="M60 40H160V160H60ZM20 70H160M20 100H160M20 130H160M110 40V160M60 160H20V70"/>' +
    '<text x="85" y="60" text-anchor="middle" class="sm">กีฬา</text><text x="135" y="60" text-anchor="middle" class="sm">ดนตรี</text>' +
    '<text x="40" y="90" text-anchor="middle" class="sm">ม.4</text><text x="40" y="120" text-anchor="middle" class="sm">ม.5</text><text x="40" y="150" text-anchor="middle" class="sm">ม.6</text>' +
    '<text x="85" y="90" text-anchor="middle" class="sm">36</text><text x="135" y="90" text-anchor="middle" class="sm">24</text>' +
    '<text x="85" y="120" text-anchor="middle" class="sm">30</text><text x="135" y="120" text-anchor="middle" class="sm">60</text>' +
    '<text x="85" y="150" text-anchor="middle" class="sm">14</text><text x="135" y="150" text-anchor="middle" class="sm">36</text>' +
    '<text x="90" y="192" text-anchor="middle" class="big">÷ 200</text><text x="90" y="220" text-anchor="middle" class="sm">สุ่มจากทุกคน</text>' +
    /* panel 2: row */
    '<path class="k1" d="M230 100H330V130H230Z"/>' +
    '<path class="ln th" d="M230 40H330V160H230ZM190 70H330M190 100H330M190 130H330M280 40V160M230 160H190V70"/>' +
    '<text x="255" y="60" text-anchor="middle" class="sm">กีฬา</text><text x="305" y="60" text-anchor="middle" class="sm">ดนตรี</text>' +
    '<text x="210" y="90" text-anchor="middle" class="sm">ม.4</text><text x="210" y="120" text-anchor="middle" class="sm">ม.5</text><text x="210" y="150" text-anchor="middle" class="sm">ม.6</text>' +
    '<text x="255" y="90" text-anchor="middle" class="sm">36</text><text x="305" y="90" text-anchor="middle" class="sm">24</text>' +
    '<text x="255" y="120" text-anchor="middle" class="sm">30</text><text x="305" y="120" text-anchor="middle" class="sm">60</text>' +
    '<text x="255" y="150" text-anchor="middle" class="sm">14</text><text x="305" y="150" text-anchor="middle" class="sm">36</text>' +
    '<text x="260" y="192" text-anchor="middle" class="big">÷ 90</text><text x="260" y="220" text-anchor="middle" class="sm">ถ้าเป็น ม.5</text>' +
    /* panel 3: column */
    '<path class="k4" d="M400 70H450V160H400Z"/>' +
    '<path class="ln th" d="M400 40H500V160H400ZM360 70H500M360 100H500M360 130H500M450 40V160M400 160H360V70"/>' +
    '<text x="425" y="60" text-anchor="middle" class="sm">กีฬา</text><text x="475" y="60" text-anchor="middle" class="sm">ดนตรี</text>' +
    '<text x="380" y="90" text-anchor="middle" class="sm">ม.4</text><text x="380" y="120" text-anchor="middle" class="sm">ม.5</text><text x="380" y="150" text-anchor="middle" class="sm">ม.6</text>' +
    '<text x="425" y="90" text-anchor="middle" class="sm">36</text><text x="475" y="90" text-anchor="middle" class="sm">24</text>' +
    '<text x="425" y="120" text-anchor="middle" class="sm">30</text><text x="475" y="120" text-anchor="middle" class="sm">60</text>' +
    '<text x="425" y="150" text-anchor="middle" class="sm">14</text><text x="475" y="150" text-anchor="middle" class="sm">36</text>' +
    '<text x="430" y="192" text-anchor="middle" class="big">÷ 80</text><text x="430" y="220" text-anchor="middle" class="sm">ถ้าชอบกีฬา</text>' +
    '</svg>',

  'm24-venn':
    '<svg viewBox="0 0 500 280" role="img" aria-label="แผนภาพเวนน์ ม.4 60 คน ชอบกีฬา 80 คน ซ้อนกัน 36 คน รวม 104 คน">' +
    '<circle class="k1 ln" cx="190" cy="135" r="90"/><circle class="k4 ln" cx="310" cy="135" r="100"/>' +
    '<text x="150" y="28" text-anchor="middle" class="tc1">ม.4 = 60</text><text x="350" y="24" text-anchor="middle" class="tc4">ชอบกีฬา = 80</text>' +
    '<text x="150" y="141" text-anchor="middle" class="big">24</text>' +
    '<text x="250" y="141" text-anchor="middle" class="big">36</text><text x="250" y="163" text-anchor="middle" class="sm">ทั้งสอง</text>' +
    '<text x="355" y="141" text-anchor="middle" class="big">44</text>' +
    '<text x="250" y="266" text-anchor="middle">60 + 80 − 36 = 104 คน</text>' +
    '</svg>',

  /* ---------- ch25 statistics I ---------- */
  'm25-hist':
    '<svg viewBox="0 0 460 285" role="img" aria-label="ฮิสโทแกรม อ่าน 0 เล่ม 6 คน 1 เล่ม 14 คน 2 เล่ม 12 คน 3 เล่ม 8 คน">' +
    '<path class="ln th dash" d="M80 192H390M80 144H390M80 96H390M80 48H390"/>' +
    '<path class="k0 ln" d="M90 240V168H160V240"/><path class="k1 ln" d="M160 240V72H230V240"/>' +
    '<path class="k2 ln" d="M230 240V96H300V240"/><path class="k3 ln" d="M300 240V144H370V240"/>' +
    '<path class="ln" d="M80 38V240H400"/>' +
    '<text x="72" y="245" text-anchor="end" class="sm">0</text><text x="72" y="197" text-anchor="end" class="sm">4</text>' +
    '<text x="72" y="149" text-anchor="end" class="sm">8</text><text x="72" y="101" text-anchor="end" class="sm">12</text>' +
    '<text x="72" y="53" text-anchor="end" class="sm">16</text>' +
    '<text x="125" y="160" text-anchor="middle">6</text><text x="195" y="64" text-anchor="middle">14</text>' +
    '<text x="265" y="88" text-anchor="middle">12</text><text x="335" y="136" text-anchor="middle">8</text>' +
    '<text x="125" y="262" text-anchor="middle" class="sm">0</text><text x="195" y="262" text-anchor="middle" class="sm">1</text>' +
    '<text x="265" y="262" text-anchor="middle" class="sm">2</text><text x="335" y="262" text-anchor="middle" class="sm">3</text>' +
    '<text x="245" y="282" text-anchor="middle" class="sm">จำนวนเล่ม</text>' +
    '<text x="86" y="30" class="sm">จำนวนคน</text>' +
    '</svg>',

  'm25-dot':
    '<svg viewBox="0 0 500 205" role="img" aria-label="แผนภาพจุด 0 ประตู 3 คน 1 ประตู 5 คน 2 ประตู 4 คน 3 ประตู 2 คน และ 9 ประตู 1 คนเป็นค่าผิดปกติ">' +
    '<path class="ln" d="M40 150H470M50 150v6M95 150v6M140 150v6M185 150v6M230 150v6M275 150v6M320 150v6M365 150v6M410 150v6M455 150v6"/>' +
    '<circle class="dot" cx="50" cy="130" r="7"/><circle class="dot" cx="50" cy="113" r="7"/><circle class="dot" cx="50" cy="96" r="7"/>' +
    '<circle class="dot" cx="95" cy="130" r="7"/><circle class="dot" cx="95" cy="113" r="7"/><circle class="dot" cx="95" cy="96" r="7"/>' +
    '<circle class="dot" cx="95" cy="79" r="7"/><circle class="dot" cx="95" cy="62" r="7"/>' +
    '<circle class="dot" cx="140" cy="130" r="7"/><circle class="dot" cx="140" cy="113" r="7"/><circle class="dot" cx="140" cy="96" r="7"/><circle class="dot" cx="140" cy="79" r="7"/>' +
    '<circle class="dot" cx="185" cy="130" r="7"/><circle class="dot" cx="185" cy="113" r="7"/>' +
    '<circle class="fa1" cx="455" cy="130" r="7"/><circle class="ln c1" cx="455" cy="130" r="14"/>' +
    '<text x="455" y="100" text-anchor="middle" class="tc1">outlier</text>' +
    '<text x="50" y="174" text-anchor="middle" class="sm">0</text><text x="95" y="174" text-anchor="middle" class="sm">1</text>' +
    '<text x="140" y="174" text-anchor="middle" class="sm">2</text><text x="185" y="174" text-anchor="middle" class="sm">3</text>' +
    '<text x="230" y="174" text-anchor="middle" class="sm">4</text><text x="275" y="174" text-anchor="middle" class="sm">5</text>' +
    '<text x="320" y="174" text-anchor="middle" class="sm">6</text><text x="365" y="174" text-anchor="middle" class="sm">7</text>' +
    '<text x="410" y="174" text-anchor="middle" class="sm">8</text><text x="455" y="174" text-anchor="middle" class="sm">9</text>' +
    '<text x="250" y="198" text-anchor="middle" class="sm">จำนวนประตู</text>' +
    '</svg>',

  'm25-sd':
    '<svg viewBox="0 0 500 235" role="img" aria-label="แผนภาพจุดสองชุด ค่าเฉลี่ย 10 เท่ากัน ชุด A เกาะกลุ่ม SD เล็ก ชุด B กระจาย SD ใหญ่">' +
    '<path class="ln c3 dash" d="M250 30V205"/><text x="258" y="140" class="tc3 sm">ค่าเฉลี่ย 10</text>' +
    '<text x="40" y="28" class="tc4">ชุด A: SD เล็ก</text>' +
    '<path class="ln" d="M40 90H460"/>' +
    '<circle class="fa4" cx="230" cy="80" r="7"/><circle class="fa4" cx="250" cy="80" r="7"/><circle class="fa4" cx="250" cy="63" r="7"/>' +
    '<circle class="fa4" cx="250" cy="46" r="7"/><circle class="fa4" cx="270" cy="80" r="7"/>' +
    '<text x="50" y="110" text-anchor="middle" class="sm">0</text><text x="150" y="110" text-anchor="middle" class="sm">5</text>' +
    '<text x="350" y="110" text-anchor="middle" class="sm">15</text><text x="450" y="110" text-anchor="middle" class="sm">20</text>' +
    '<text x="40" y="150" class="tc1">ชุด B: SD ใหญ่</text>' +
    '<path class="ln" d="M40 200H460"/>' +
    '<circle class="fa1" cx="90" cy="190" r="7"/><circle class="fa1" cx="170" cy="190" r="7"/><circle class="fa1" cx="250" cy="190" r="7"/>' +
    '<circle class="fa1" cx="330" cy="190" r="7"/><circle class="fa1" cx="410" cy="190" r="7"/>' +
    '<text x="50" y="220" text-anchor="middle" class="sm">0</text><text x="150" y="220" text-anchor="middle" class="sm">5</text>' +
    '<text x="350" y="220" text-anchor="middle" class="sm">15</text><text x="450" y="220" text-anchor="middle" class="sm">20</text>' +
    '</svg>',

  'm25-box':
    '<svg viewBox="0 0 500 190" role="img" aria-label="แผนภาพกล่อง ต่ำสุด 10 Q1 18 มัธยฐาน 25 Q3 32 สูงสุด 40">' +
    '<path class="k4 ln" d="M194 50H306V100H194Z"/><path class="ln thick c1" d="M250 50V100"/>' +
    '<path class="ln" d="M130 75H194M306 75H370M130 60V90M370 60V90"/>' +
    '<text x="130" y="36" text-anchor="middle" class="sm">ต่ำสุด</text><text x="194" y="36" text-anchor="middle" class="sm">Q1</text>' +
    '<text x="250" y="36" text-anchor="middle" class="tc1 sm">มัธยฐาน</text><text x="306" y="36" text-anchor="middle" class="sm">Q3</text>' +
    '<text x="370" y="36" text-anchor="middle" class="sm">สูงสุด</text>' +
    '<path class="ln c2" d="M194 114H306M194 108V120M306 108V120"/>' +
    '<path class="ln th" d="M40 136H460M50 136v6M130 136v6M210 136v6M290 136v6M370 136v6M450 136v6"/>' +
    '<text x="50" y="158" text-anchor="middle" class="sm">0</text><text x="130" y="158" text-anchor="middle" class="sm">10</text>' +
    '<text x="210" y="158" text-anchor="middle" class="sm">20</text><text x="290" y="158" text-anchor="middle" class="sm">30</text>' +
    '<text x="370" y="158" text-anchor="middle" class="sm">40</text><text x="450" y="158" text-anchor="middle" class="sm">50</text>' +
    '<text x="250" y="183" text-anchor="middle" class="tc2">IQR = 32 − 18 = 14</text>' +
    '</svg>',

  /* ---------- ch26 statistics II ---------- */
  'm26-fit':
    '<svg viewBox="0 0 480 320" role="img" aria-label="แผนภาพการกระจายชั่วโมงอ่านกับคะแนน เส้นแนวโน้ม y เท่ากับ 5x บวก 50 ทำนาย 6 ชั่วโมงได้ 80 และจุดผิดปกติที่ 4 ชั่วโมง 92 คะแนน">' +
    '<path class="ln th dash" d="M70 210H420M70 150H420M70 90H420"/>' +
    '<path class="ln" d="M70 50V270H430"/>' +
    '<path class="ln thick c3" d="M70 240L420 90"/>' +
    '<path class="ln th dash c4" d="M280 270V150H70"/><circle class="ln c4" cx="280" cy="150" r="7"/>' +
    '<text x="62" y="155" text-anchor="end" class="tc4">80</text>' +
    '<path class="ln dash c1" d="M210 114V180"/><text x="218" y="134" class="tc1">22</text>' +
    '<circle class="fa1" cx="210" cy="114" r="5"/>' +
    '<circle class="dot" cx="105" cy="219" r="4.5"/><circle class="dot" cx="140" cy="204" r="4.5"/><circle class="dot" cx="175" cy="201" r="4.5"/>' +
    '<circle class="dot" cx="245" cy="171" r="4.5"/><circle class="dot" cx="297.5" cy="138" r="4.5"/><circle class="dot" cx="315" cy="138" r="4.5"/>' +
    '<circle class="dot" cx="350" cy="117" r="4.5"/><circle class="dot" cx="385" cy="108" r="4.5"/>' +
    '<text x="300" y="72" class="tc3">y = 5x + 50</text>' +
    '<text x="62" y="275" text-anchor="end" class="sm">40</text><text x="62" y="215" text-anchor="end" class="sm">60</text>' +
    '<text x="62" y="95" text-anchor="end" class="sm">100</text>' +
    '<text x="70" y="290" text-anchor="middle" class="sm">0</text><text x="140" y="290" text-anchor="middle" class="sm">2</text>' +
    '<text x="210" y="290" text-anchor="middle" class="sm">4</text><text x="280" y="290" text-anchor="middle" class="sm">6</text>' +
    '<text x="350" y="290" text-anchor="middle" class="sm">8</text><text x="420" y="290" text-anchor="middle" class="sm">10</text>' +
    '<text x="245" y="314" text-anchor="middle" class="sm">ชั่วโมงอ่านหนังสือ</text>' +
    '<text x="76" y="40" class="sm">คะแนน</text>' +
    '</svg>',

  'm26-ci':
    '<svg viewBox="0 0 480 160" role="img" aria-label="ช่วงความเชื่อมั่นจาก 6.5 ถึง 7.1 มีค่ากลาง 6.8 และส่วนเผื่อ 0.3 ทั้งสองข้าง">' +
    '<path class="k4" d="M185 50H335V70H185Z"/><path class="ln thick c4" d="M185 60H335M185 46V74M335 46V74"/>' +
    '<circle class="fa1" cx="260" cy="60" r="6"/>' +
    '<text x="185" y="36" text-anchor="middle">6.5</text><text x="260" y="36" text-anchor="middle" class="tc1">6.8</text><text x="335" y="36" text-anchor="middle">7.1</text>' +
    '<text x="222" y="92" text-anchor="middle" class="sm">0.3</text><text x="297" y="92" text-anchor="middle" class="sm">0.3</text>' +
    '<path class="ln th" d="M50 108H470M60 108v6M185 108v6M310 108v6M435 108v6"/>' +
    '<text x="60" y="130" text-anchor="middle" class="sm">6.0</text><text x="185" y="130" text-anchor="middle" class="sm">6.5</text>' +
    '<text x="310" y="130" text-anchor="middle" class="sm">7.0</text><text x="435" y="130" text-anchor="middle" class="sm">7.5</text>' +
    '<text x="260" y="154" text-anchor="middle" class="sm">ค่าเฉลี่ยกลุ่มตัวอย่าง 6.8 ± 0.3 ชั่วโมง</text>' +
    '</svg>',

  'm26-design':
    '<svg viewBox="0 0 500 285" role="img" aria-label="ตารางสองคูณสอง สุ่มเลือกทำให้ขยายผลถึงประชากรได้ สุ่มแบ่งกลุ่มทำให้สรุปเป็นเหตุผลได้">' +
    '<path class="k1" d="M150 70H320V170H150Z"/><path class="k0" d="M320 70H490V170H320Z"/>' +
    '<path class="k0" d="M150 170H320V270H150Z"/><path class="k3" d="M320 170H490V270H320Z"/>' +
    '<path class="ln th" d="M150 20H490V270H150ZM20 70H490M20 170H490M320 20V270M20 70V270H150"/>' +
    '<text x="235" y="50" text-anchor="middle" class="sm">ไม่สุ่มแบ่งกลุ่ม</text><text x="405" y="50" text-anchor="middle" class="sm">สุ่มแบ่งกลุ่ม</text>' +
    '<text x="85" y="125" text-anchor="middle" class="sm">ไม่สุ่มเลือก</text><text x="85" y="225" text-anchor="middle" class="sm">สุ่มเลือก</text>' +
    '<text x="235" y="112" text-anchor="middle" class="sm">ขยายผล: ไม่ได้</text><text x="235" y="140" text-anchor="middle" class="sm">เหตุผล: ไม่ได้</text>' +
    '<text x="405" y="112" text-anchor="middle" class="sm">ขยายผล: ไม่ได้</text><text x="405" y="140" text-anchor="middle">เหตุผล: ได้</text>' +
    '<text x="235" y="212" text-anchor="middle">ขยายผล: ได้</text><text x="235" y="240" text-anchor="middle" class="sm">เหตุผล: ไม่ได้</text>' +
    '<text x="405" y="212" text-anchor="middle">ขยายผล: ได้</text><text x="405" y="240" text-anchor="middle">เหตุผล: ได้</text>' +
    '</svg>',

  /* ---------- ch27 volume ---------- */
  'm27-prisms':
    '<svg viewBox="0 0 520 220" role="img" aria-label="ลูกบาศก์ด้าน s กล่องด้าน l w h และทรงกระบอกรัศมี r สูง h">' +
    '<path class="k0 ln" d="M40 160H120V80H40Z"/><path class="ln" d="M40 80L65 55H145L120 80M120 160L145 135V55"/>' +
    '<path class="ln th dash" d="M40 160L65 135H145M65 135V55"/>' +
    '<text x="80" y="182" text-anchor="middle">s</text><text x="153" y="100">s</text>' +
    '<path class="k1 ln" d="M190 160H310V90H190Z"/><path class="ln" d="M190 90L220 60H340L310 90M310 160L340 130V60"/>' +
    '<path class="ln th dash" d="M190 160L220 130H340M220 130V60"/>' +
    '<text x="250" y="182" text-anchor="middle">l</text><text x="348" y="100">h</text><text x="333" y="160">w</text>' +
    '<path class="k4" d="M385 60V160A45 12 0 0 0 475 160V60Z"/><ellipse class="k4 ln" cx="430" cy="60" rx="45" ry="12"/>' +
    '<path class="ln" d="M385 60V160A45 12 0 0 0 475 160V60"/><path class="ln th dash" d="M385 160A45 12 0 0 1 475 160"/>' +
    '<path class="ln th" d="M430 160H475"/><circle class="dot" cx="430" cy="160" r="3"/><text x="446" y="154" class="sm">r</text>' +
    '<text x="484" y="115">h</text>' +
    '<text x="80" y="210" text-anchor="middle">V = s³</text><text x="265" y="210" text-anchor="middle">V = lwh</text>' +
    '<text x="430" y="210" text-anchor="middle">V = πr²h</text>' +
    '</svg>',

  'm27-pointy':
    '<svg viewBox="0 0 520 230" role="img" aria-label="กรวย พีระมิดฐานสี่เหลี่ยม และทรงกลม พร้อมสูตรปริมาตร">' +
    '<path class="k0" d="M90 40L35 160A55 13 0 0 0 145 160Z"/><path class="ln" d="M35 160L90 40L145 160A55 13 0 0 1 35 160"/>' +
    '<path class="ln th dash" d="M35 160A55 13 0 0 1 145 160M90 40V160"/><path class="ln th" d="M90 160H145"/>' +
    '<text x="96" y="115">h</text><text x="113" y="154" class="sm">r</text>' +
    '<path class="k1" d="M268 45L205 170H305L330 145Z"/>' +
    '<path class="ln" d="M205 170H305L330 145M268 45L205 170M268 45L305 170M268 45L330 145"/>' +
    '<path class="ln th dash" d="M205 170L230 145H330M268 45L230 145M268 45V158"/>' +
    '<text x="274" y="118">h</text>' +
    '<circle class="k3 ln" cx="440" cy="105" r="60"/><path class="ln th dash" d="M380 105A60 15 0 0 0 500 105"/>' +
    '<path class="ln th" d="M440 105H500"/><circle class="dot" cx="440" cy="105" r="3"/><text x="462" y="98" class="sm">r</text>' +
    '<text x="90" y="215" text-anchor="middle">V = ⅓πr²h</text><text x="268" y="215" text-anchor="middle">V = ⅓ × ฐาน × h</text>' +
    '<text x="440" y="215" text-anchor="middle">V = ⁴⁄₃πr³</text>' +
    '</svg>',

  'm27-hollow':
    '<svg viewBox="0 0 500 250" role="img" aria-label="วงแหวนรัศมีนอก R รัศมีใน r พื้นที่ πR² ลบ πr² คูณความสูงได้ปริมาตรท่อ">' +
    '<path class="k2 ln" fill-rule="evenodd" d="M40 125A90 90 0 1 0 220 125A90 90 0 1 0 40 125ZM80 125A50 50 0 1 0 180 125A50 50 0 1 0 80 125Z"/>' +
    '<circle class="dot" cx="130" cy="125" r="3"/>' +
    '<path class="ln c1" d="M130 125H220"/><text x="200" y="118" class="tc1">R</text>' +
    '<path class="ln c4" d="M130 125L94.6 89.6"/><text x="120" y="100" class="tc4">r</text>' +
    '<text x="260" y="80" class="sm">พื้นที่วงแหวน</text><text x="260" y="108">πR² − πr²</text>' +
    '<text x="260" y="150" class="sm">ปริมาตรท่อสูง h</text><text x="260" y="178">V = π(R² − r²)h</text>' +
    '</svg>',
});

