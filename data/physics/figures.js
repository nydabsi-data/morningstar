/* ฟิสิกส์ - รูปประกอบ SVG (เรียกด้วยบรรทัด 'fig: ชื่อ') */
Object.assign(window.MS_FIGS, {
  'geo-angles':
    '<svg viewBox="0 0 520 420" role="img" aria-label="มุมในสามเหลี่ยม สี่เหลี่ยม มุมตรงข้าม และมุมแย้ง">' +
    '<path class="ln th dash" d="M260 10V410M10 210H510"/>' +
    /* A: triangle 180 */
    '<path class="k0" d="M40 170L64 170A24 24 0 0 0 51.7 149.1Z"/><path class="k1" d="M220 170L196 170A24 24 0 0 1 204.1 152Z"/><path class="k3" d="M110 45L125.9 63A24 24 0 0 1 98.3 65.9Z"/>' +
    '<path class="ln" d="M40 170L220 170L110 45Z"/>' +
    '<text x="70" y="163">a</text><text x="184" y="163">b</text><text x="104" y="92">c</text>' +
    '<text x="130" y="198" text-anchor="middle">a + b + c = 180°</text>' +
    /* B: quadrilateral 360 */
    '<path class="k1" d="M300 170L480 170L320 70Z"/><path class="k3" d="M480 170L450 50L320 70Z"/>' +
    '<path class="ln" d="M300 170L480 170L450 50L320 70Z"/><path class="ln dash" d="M480 170L320 70"/>' +
    '<text x="360" y="150" class="sm">180°</text><text x="420" y="92" class="sm">180°</text>' +
    '<text x="390" y="198" text-anchor="middle">2 × 180° = 360°</text>' +
    /* C: vertical angles */
    '<path class="k1" d="M130 315L150.8 299.4A26 26 0 0 1 152.7 327.6Z"/><path class="k1" d="M130 315L109.2 330.6A26 26 0 0 1 107.3 302.4Z"/>' +
    '<path class="ln" d="M40 265L220 365M50 375L210 255"/>' +
    '<text x="160" y="320">x</text><text x="88" y="320">x</text>' +
    '<text x="130" y="405" text-anchor="middle">มุมตรงข้าม เท่ากัน</text>' +
    /* D: parallel lines, alternate angles */
    '<path class="k3" d="M422 270L407 288.7A24 24 0 0 1 398 270Z"/><path class="k3" d="M358 350L373 331.3A24 24 0 0 1 382 350Z"/>' +
    '<path class="ln" d="M290 270H490M290 350H490M330 385L450 235"/>' +
    '<path class="ln th" d="M466 264l7 6-7 6M466 344l7 6-7 6"/>' +
    '<text x="380" y="295">y</text><text x="388" y="342">y</text>' +
    '<text x="390" y="405" text-anchor="middle">เส้นขนาน: มุมแย้ง เท่ากัน</text>' +
    '</svg>',

  'geo-shapes':
    '<svg viewBox="0 0 540 400" role="img" aria-label="สูตรพื้นที่และปริมาตรของรูปทรงพื้นฐาน">' +
    '<path class="ln th dash" d="M180 10V390M360 10V390M10 200H530"/>' +
    /* circle */
    '<circle class="k0 ln" cx="90" cy="85" r="55"/><path class="ln" d="M90 85H145"/><circle cx="90" cy="85" r="3" class="dot"/><text x="112" y="78">r</text>' +
    '<text x="90" y="165" text-anchor="middle" class="sm">วงกลม</text><text x="90" y="188" text-anchor="middle">C = 2πr · A = πr²</text>' +
    /* triangle */
    '<path class="k1 ln" d="M210 140L340 140L250 40Z"/><path class="ln dash" d="M250 40V140"/><path class="ln th" d="M250 130h10v10"/>' +
    '<text x="236" y="98">h</text><text x="290" y="132" class="sm">ฐาน b</text>' +
    '<text x="270" y="165" text-anchor="middle" class="sm">สามเหลี่ยม</text><text x="270" y="188" text-anchor="middle">A = ½ × b × h</text>' +
    /* trapezoid */
    '<path class="k2 ln" d="M380 140L520 140L490 50L420 50Z"/><path class="ln dash" d="M440 50V140"/>' +
    '<text x="455" y="44" text-anchor="middle">a</text><text x="480" y="132">b</text><text x="446" y="100">h</text>' +
    '<text x="450" y="165" text-anchor="middle" class="sm">สี่เหลี่ยมคางหมู</text><text x="450" y="188" text-anchor="middle">A = ½(a + b) × h</text>' +
    /* sphere */
    '<circle class="k3 ln" cx="90" cy="280" r="55"/><path class="ln dash" d="M35 280A55 14 0 0 0 145 280"/><path class="ln th dash" d="M35 280A55 14 0 0 1 145 280"/>' +
    '<path class="ln" d="M90 280H145"/><circle cx="90" cy="280" r="3" class="dot"/><text x="112" y="273">r</text>' +
    '<text x="90" y="365" text-anchor="middle" class="sm">ทรงกลม</text><text x="90" y="388" text-anchor="middle">V = ⁴⁄₃ πr³</text>' +
    /* cylinder */
    '<path class="k4" d="M225 235V320A45 12 0 0 0 315 320V235Z"/><ellipse class="k4 ln" cx="270" cy="235" rx="45" ry="12"/>' +
    '<path class="ln" d="M225 235V320A45 12 0 0 0 315 320V235"/><path class="ln th dash" d="M225 320A45 12 0 0 1 315 320"/>' +
    '<path class="ln th" d="M270 235H315"/><text x="285" y="229" class="sm">r</text><text x="322" y="285">h</text>' +
    '<text x="270" y="365" text-anchor="middle" class="sm">ปริซึม / ทรงกระบอก</text><text x="270" y="388" text-anchor="middle">V = พื้นที่ฐาน × สูง</text>' +
    /* cone */
    '<path class="k0" d="M450 222L400 322A50 13 0 0 0 500 322Z"/><path class="ln" d="M400 322L450 222L500 322A50 13 0 0 1 400 322"/>' +
    '<path class="ln th dash" d="M400 322A50 13 0 0 1 500 322M450 222V322"/><text x="456" y="290">h</text>' +
    '<text x="450" y="365" text-anchor="middle" class="sm">พีระมิด / กรวย</text><text x="450" y="388" text-anchor="middle">V = ⅓ × ฐาน × สูง</text>' +
    '</svg>',

  'geo-pyth':
    '<svg viewBox="0 0 540 370" role="img" aria-label="ทฤษฎีบทปีทาโกรัส สามเหลี่ยม 3-4-5 พร้อมสี่เหลี่ยมบนแต่ละด้าน">' +
    '<path class="k1 ln th" d="M60 140H150V230H60Z"/><path class="k3 ln th" d="M150 230H270V350H150Z"/><path class="k0 ln th" d="M150 140L270 230L360 110L240 20Z"/>' +
    '<path class="ln thick" d="M150 140L270 230L150 230Z"/><path class="ln th" d="M150 218h12v12"/>' +
    '<text x="105" y="190" text-anchor="middle">a² = 9</text><text x="210" y="295" text-anchor="middle">b² = 16</text><text x="255" y="130" text-anchor="middle">c² = 25</text>' +
    '<text x="158" y="192" class="sm">a</text><text x="206" y="224" class="sm">b</text><text x="196" y="202" class="sm">c</text>' +
    '<text x="390" y="200" class="big">c² = a² + b²</text><text x="390" y="232">25 = 9 + 16</text><text x="390" y="262">c = 5</text>' +
    '<text x="390" y="300" class="sm">c = ด้านตรงข้าม</text><text x="390" y="320" class="sm">มุมฉาก (ยาวสุด)</text>' +
    '</svg>',

  'geo-similar':
    '<svg viewBox="0 0 540 225" role="img" aria-label="สามเหลี่ยมคล้าย 3-4-5 และ 6-8-10">' +
    '<path class="k4 ln" d="M40 190V130L120 190Z"/><path class="k4 ln" d="M200 190V70L360 190Z"/>' +
    '<path class="k1" d="M120 190L102 190A18 18 0 0 1 105.6 179.2Z"/><path class="k1" d="M360 190L342 190A18 18 0 0 1 345.6 179.2Z"/>' +
    '<path class="ln th" d="M40 180h10v10M200 180h10v10"/>' +
    '<text x="26" y="166">3</text><text x="76" y="210">4</text><text x="86" y="152">5</text>' +
    '<text x="184" y="136">6</text><text x="276" y="210">8</text><text x="286" y="122">10</text>' +
    '<path class="ln th dash" d="M92 118Q140 52 196 62"/><path class="ln th" d="M186 55l10 7-11 5"/><text x="100" y="80">× 2</text>' +
    '<text x="385" y="110" class="sm">มุมเท่ากันทุกมุม</text><text x="385" y="138" class="sm">ด้าน × 2 ทุกด้าน</text><text x="385" y="172">3 : 4 : 5</text><text x="385" y="198">= 6 : 8 : 10</text>' +
    '</svg>',

  'var-types':
    '<svg viewBox="0 0 540 245" role="img" aria-label="กราฟแปรผันตรงเป็นเส้นตรงผ่านจุดกำเนิด กราฟแปรผกผันเป็นเส้นโค้งไฮเพอร์โบลา">' +
    '<path class="ln th dash" d="M270 10V235"/>' +
    /* direct */
    '<path class="ln th" d="M40 200H250M40 200V20M244 195l6 5-6 5M35 26l5-6 5 6"/><text x="30" y="16" class="sm">y</text><text x="254" y="205" class="sm">x</text>' +
    '<path class="ln th dash" d="M100 149.5V200M160 99V200"/><path class="ln thick c0" d="M40 200L230 40"/>' +
    '<circle class="k1 ln th" cx="100" cy="149.5" r="5"/><circle class="k1 ln th" cx="160" cy="99" r="5"/>' +
    '<text x="100" y="218" text-anchor="middle" class="sm">x</text><text x="160" y="218" text-anchor="middle" class="sm">2x</text>' +
    '<text x="56" y="52" class="sm">x × 2 → y × 2</text><text x="145" y="240" text-anchor="middle">แปรผันตรง y = kx</text>' +
    /* inverse */
    '<path class="ln th" d="M310 200H520M310 200V20M514 195l6 5-6 5M305 26l5-6 5 6"/><text x="300" y="16" class="sm">y</text><text x="524" y="205" class="sm">x</text>' +
    '<path class="ln th dash" d="M350 125V200M390 162.5V200"/>' +
    '<polyline class="ln thick c2" points="328,33.3 332,63.6 338,92.9 345,114.3 355,133.3 370,150 390,162.5 420,172.7 460,180 510,185"/>' +
    '<circle class="k1 ln th" cx="350" cy="125" r="5"/><circle class="k1 ln th" cx="390" cy="162.5" r="5"/>' +
    '<text x="350" y="218" text-anchor="middle" class="sm">x</text><text x="390" y="218" text-anchor="middle" class="sm">2x</text>' +
    '<text x="380" y="70" class="sm">x × 2 → y ÷ 2</text><text x="415" y="240" text-anchor="middle">แปรผกผัน y = k/x</text>' +
    '</svg>',

  'line-slope':
    '<svg viewBox="0 0 540 250" role="img" aria-label="เส้นตรง y = mx + c ความชันคือ Δy หาร Δx และเส้นที่มีความชันบวก ลบ และศูนย์">' +
    '<path class="ln th dash" d="M270 10V240"/>' +
    /* slope triangle */
    '<path class="ln th" d="M40 210H250M40 210V20M244 205l6 5-6 5M35 26l5-6 5 6"/><text x="30" y="16" class="sm">y</text><text x="254" y="215" class="sm">x</text>' +
    '<path class="k0" d="M90 132.5H190V77.5Z"/><path class="ln th dash" d="M90 132.5H190V77.5"/>' +
    '<path class="ln thick" d="M40 160L240 50"/><circle class="dot" cx="40" cy="160" r="4"/>' +
    '<text x="22" y="165" class="sm">c</text><text x="140" y="150" text-anchor="middle">Δx</text><text x="196" y="110">Δy</text>' +
    '<text x="56" y="56">m = Δy / Δx</text><text x="145" y="242" text-anchor="middle">y = mx + c</text>' +
    /* three slopes */
    '<path class="ln th" d="M300 210H520M300 210V20M514 205l6 5-6 5M295 26l5-6 5 6"/>' +
    '<path class="ln thick c3" d="M320 190L500 60"/><path class="ln thick c1" d="M320 60L500 190"/><path class="ln thick c4" d="M320 125H500"/>' +
    '<text x="512" y="50" text-anchor="end" class="tc3">m &gt; 0</text><text x="318" y="50" class="tc1">m &lt; 0</text><text x="328" y="117" class="tc4">m = 0</text>' +
    '<text x="410" y="242" text-anchor="middle">เอียงขึ้น · เอียงลง · นอน</text>' +
    '</svg>',

  'graph-area':
    '<svg viewBox="0 0 540 250" role="img" aria-label="ความชันของกราฟ s–t คือความเร็ว และพื้นที่ใต้กราฟ v–t คือการกระจัด">' +
    '<path class="ln th dash" d="M270 10V240"/>' +
    /* slope of s-t */
    '<path class="ln th" d="M40 210H250M40 210V20M244 205l6 5-6 5M35 26l5-6 5 6"/><text x="30" y="16" class="sm">s</text><text x="254" y="215" class="sm">t</text>' +
    '<path class="k0" d="M130 179.4H200V108Z"/>' +
    '<polyline class="ln thick" points="40,210 80,203.2 120,182.8 160,148.8 200,101.2 240,40"/>' +
    '<path class="ln c1" d="M110 199.8L215 92.7"/><circle class="k1 ln th" cx="160" cy="148.8" r="5"/>' +
    '<text x="165" y="197" text-anchor="middle" class="sm">Δt</text><text x="206" y="148" class="sm">Δs</text>' +
    '<text x="56" y="56" class="tc1">ความชัน = v</text><text x="145" y="242" text-anchor="middle">ความชันกราฟ s–t = ความเร็ว</text>' +
    /* area under v-t */
    '<path class="k3" d="M310 140V50L424 140Z"/><path class="k1" d="M424 140L500 200V140Z"/>' +
    '<path class="ln th" d="M310 140H520M310 230V20M514 135l6 5-6 5M305 26l5-6 5 6"/><text x="300" y="16" class="sm">v</text><text x="524" y="145" class="sm">t</text>' +
    '<path class="ln thick" d="M310 50L500 200"/><path class="ln th dash" d="M500 200V140"/>' +
    '<text x="330" y="125" class="big">+</text><text x="474" y="168" class="big">−</text>' +
    '<text x="430" y="226" class="sm">ใต้แกน t = ค่าลบ</text><text x="415" y="248" text-anchor="middle">พื้นที่ใต้ v–t = การกระจัด</text>' +
    '</svg>',

  'var-linearize':
    '<svg viewBox="0 0 540 245" role="img" aria-label="กราฟ y กับ x เป็นเส้นโค้ง เปลี่ยนแกนนอนเป็น x กำลังสองจะได้เส้นตรง">' +
    /* curve */
    '<path class="ln th" d="M40 200H230M40 200V20M224 195l6 5-6 5M35 26l5-6 5 6"/><text x="30" y="16" class="sm">y</text><text x="234" y="205" class="sm">x</text>' +
    '<polyline class="ln thick c2" points="40,200 78,193.6 116,174.4 154,142.4 192,97.6 220,58"/>' +
    '<text x="135" y="240" text-anchor="middle">y กับ x → เส้นโค้ง</text>' +
    /* arrow */
    '<path class="ln" d="M250 120H288M281 114l7 6-7 6"/><text x="269" y="104" text-anchor="middle" class="sm">เปลี่ยนแกน</text>' +
    /* straight line */
    '<path class="ln th" d="M320 200H510M320 200V20M504 195l6 5-6 5M315 26l5-6 5 6"/><text x="310" y="16" class="sm">y</text><text x="514" y="205" class="sm">x²</text>' +
    '<path class="ln thick c3" d="M320 200L495 50"/>' +
    '<text x="340" y="60" class="sm">ความชัน = k</text><text x="415" y="240" text-anchor="middle">y กับ x² → เส้นตรง</text>' +
    '</svg>'
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  'c1-disp':
    '<svg viewBox="0 0 520 240" role="img" aria-label="ครึ่งวงกลม ระยะทาง πr การกระจัด 2r และครบวงกลม ระยะทาง 2πr การกระจัดเป็นศูนย์">' +
    '<path class="ln th dash" d="M340 10V230"/>' +
    /* half circle */
    '<path class="ln th dash" d="M180 170V70"/><text x="186" y="128" class="sm">r</text>' +
    '<path class="ln thick c1" d="M80 170A100 100 0 0 1 280 170"/><path class="fa1" d="M190 70l-12 -6v12z"/>' +
    '<path class="ln thick c4" d="M80 170H266"/><path class="fa4" d="M280 170l-14 -7v14z"/>' +
    '<circle class="dot" cx="80" cy="170" r="4"/><circle class="dot" cx="280" cy="170" r="4"/>' +
    '<text x="180" y="52" text-anchor="middle" class="tc1">ระยะทาง = πr</text>' +
    '<text x="80" y="196" text-anchor="middle" class="sm">เริ่ม</text><text x="280" y="196" text-anchor="middle" class="sm">จบ</text>' +
    '<text x="180" y="196" text-anchor="middle" class="tc4">การกระจัด = 2r</text>' +
    '<text x="180" y="226" text-anchor="middle" class="sm">เดินครึ่งวงกลม</text>' +
    /* full circle */
    '<circle class="ln thick c1" cx="430" cy="110" r="55"/><path class="fa1" d="M424 55l12 -6v12z"/>' +
    '<circle class="dot" cx="430" cy="165" r="4"/><text x="430" y="115" text-anchor="middle" class="sm">ครบวง</text>' +
    '<text x="430" y="196" text-anchor="middle" class="tc1">ระยะทาง = 2πr</text>' +
    '<text x="430" y="222" text-anchor="middle" class="tc4">การกระจัด = 0</text>' +
    '</svg>',

  'c1-ticker':
    '<svg viewBox="0 0 520 240" role="img" aria-label="แถบกระดาษจากเครื่องเคาะสัญญาณเวลา จุดห่างเท่ากัน ห่างขึ้น และชิดลง">' +
    /* row 1: constant */
    '<text x="40" y="28" class="tc4">ห่างเท่ากัน = v คงที่</text><text x="480" y="28" text-anchor="end" class="sm">1 ช่วง = 1/50 s</text>' +
    '<path class="k4 ln th" d="M40 38H480V62H40Z"/>' +
    '<circle class="k1 ln th" cx="60" cy="50" r="5"/><circle class="dot" cx="100" cy="50" r="3"/><circle class="dot" cx="140" cy="50" r="3"/><circle class="dot" cx="180" cy="50" r="3"/><circle class="dot" cx="220" cy="50" r="3"/><circle class="dot" cx="260" cy="50" r="3"/><circle class="dot" cx="300" cy="50" r="3"/><circle class="dot" cx="340" cy="50" r="3"/><circle class="dot" cx="380" cy="50" r="3"/><circle class="dot" cx="420" cy="50" r="3"/><circle class="dot" cx="460" cy="50" r="3"/>' +
    /* row 2: speeding up */
    '<text x="40" y="96" class="tc3">ห่างขึ้นเรื่อย ๆ = เร็วขึ้น</text>' +
    '<path class="k3 ln th" d="M40 106H480V130H40Z"/>' +
    '<circle class="k1 ln th" cx="60" cy="118" r="5"/><circle class="dot" cx="74" cy="118" r="3"/><circle class="dot" cx="94" cy="118" r="3"/><circle class="dot" cx="120" cy="118" r="3"/><circle class="dot" cx="152" cy="118" r="3"/><circle class="dot" cx="190" cy="118" r="3"/><circle class="dot" cx="234" cy="118" r="3"/><circle class="dot" cx="284" cy="118" r="3"/><circle class="dot" cx="340" cy="118" r="3"/><circle class="dot" cx="402" cy="118" r="3"/><circle class="dot" cx="470" cy="118" r="3"/>' +
    /* row 3: slowing down */
    '<text x="40" y="164" class="tc1">ชิดลงเรื่อย ๆ = ช้าลง</text>' +
    '<path class="k1 ln th" d="M40 174H480V198H40Z"/>' +
    '<circle class="k0 ln th" cx="60" cy="186" r="5"/><circle class="dot" cx="120" cy="186" r="3"/><circle class="dot" cx="172" cy="186" r="3"/><circle class="dot" cx="216" cy="186" r="3"/><circle class="dot" cx="252" cy="186" r="3"/><circle class="dot" cx="280" cy="186" r="3"/><circle class="dot" cx="300" cy="186" r="3"/><circle class="dot" cx="312" cy="186" r="3"/>' +
    '<path class="ln th" d="M40 224H20M27 218l-7 6 7 6"/>' +
    '<text x="50" y="229" class="sm">ดึงกระดาษไปทางซ้าย: จุดวงกลมซ้ายสุด = จุดแรก</text>' +
    '</svg>',

  'c1-vt':
    '<svg viewBox="0 0 520 250" role="img" aria-label="กราฟ v–t ความเร็วต้น 5 m/s เร่ง 2 m/s² นาน 4 s ความชันคือความเร่ง พื้นที่ใต้กราฟ 36 m">' +
    '<path class="k3" d="M60 220V160L300 64V220Z"/>' +
    '<path class="ln th" d="M60 220H315M60 220V20M309 215l6 5-6 5M55 26l5-6 5 6"/><text x="48" y="16" class="sm">v</text><text x="320" y="225" class="sm">t</text>' +
    '<path class="ln th dash" d="M60 64H300V220"/>' +
    '<path class="ln thick c1" d="M60 160L300 64"/><circle class="dot" cx="60" cy="160" r="4"/><circle class="dot" cx="300" cy="64" r="4"/>' +
    '<text x="52" y="165" text-anchor="end" class="sm">5</text><text x="52" y="69" text-anchor="end" class="sm">13</text>' +
    '<text x="60" y="240" text-anchor="middle" class="sm">0</text><text x="300" y="240" text-anchor="middle" class="sm">4 s</text>' +
    '<text x="180" y="200" text-anchor="middle" class="tc3">s = 36 m</text>' +
    '<text x="340" y="72" class="tc1">ความชัน = a</text><text x="340" y="96" class="sm">(13 − 5) ÷ 4 = 2 m/s²</text>' +
    '<text x="340" y="150" class="tc3">พื้นที่ = s</text><text x="340" y="174" class="sm">½(5 + 13) × 4 = 36 m</text>' +
    '</svg>',

  'c1-freefall':
    '<svg viewBox="0 0 520 350" role="img" aria-label="ปล่อยหินจากสูง 45 m ทุกวินาทีตกได้ 5 20 45 m ความเร็ว 10 20 30 m/s ความเร่ง g ทิศลงตลอด">' +
    '<path class="ln th" d="M90 30V300M84 30h12M84 60h12M84 150h12M84 300h12"/>' +
    '<text x="80" y="35" text-anchor="end" class="sm">0</text><text x="80" y="65" text-anchor="end" class="sm">5 m</text><text x="80" y="155" text-anchor="end" class="sm">20 m</text><text x="80" y="305" text-anchor="end" class="sm">45 m</text>' +
    '<path class="ln th dash" d="M96 60H140M96 150H140M96 300H140"/>' +
    '<circle class="k0 ln" cx="150" cy="30" r="10"/><circle class="k0 ln" cx="150" cy="60" r="10"/><circle class="k0 ln" cx="150" cy="150" r="10"/><circle class="k0 ln" cx="150" cy="300" r="10"/>' +
    '<path class="ln thick" d="M70 312H360"/>' +
    '<text x="175" y="36">ปล่อย: t = 0, u = 0</text>' +
    '<text x="175" y="66">t = 1 s · v = 10 m/s</text>' +
    '<text x="175" y="156">t = 2 s · v = 20 m/s</text>' +
    '<text x="175" y="298">t = 3 s · v = 30 m/s</text>' +
    '<path class="ln thick c4" d="M450 110V178"/><path class="fa4" d="M450 192l-7 -14h14z"/>' +
    '<text x="462" y="160" class="tc4">g</text><text x="450" y="216" text-anchor="middle" class="sm">ลงตลอด</text>' +
    '<text x="260" y="340" text-anchor="middle" class="sm">45 = ½ × 10 × t² → t = 3 s</text>' +
    '</svg>',

  'c2-friction':
    '<svg viewBox="0 0 520 245" role="img" aria-label="กราฟแรงเสียดทานกับแรงที่ดัน ตอนนิ่ง f เท่ากับแรงที่ดันจนถึง μsN แล้วเมื่อไถลลดเหลือ μkN คงที่">' +
    '<path class="ln th" d="M70 210H490M70 210V20M484 205l6 5-6 5M65 26l5-6 5 6"/><text x="58" y="18" class="sm">f</text>' +
    '<path class="ln th dash" d="M70 80H230V210M70 120H240"/>' +
    '<path class="ln thick c3" d="M70 210L230 80"/><path class="ln th c1" d="M230 80L240 120"/><path class="ln thick c4" d="M240 120H470"/>' +
    '<circle class="k1 ln th" cx="230" cy="80" r="5"/>' +
    '<text x="62" y="85" text-anchor="end" class="sm">μsN</text><text x="62" y="125" text-anchor="end" class="sm">μkN</text>' +
    '<text x="240" y="70" class="sm">fs สูงสุด</text>' +
    '<text x="165" y="198" text-anchor="middle" class="tc3">นิ่ง: f = F</text>' +
    '<text x="355" y="108" text-anchor="middle" class="tc4">ไถล: f = μkN คงที่</text>' +
    '<text x="230" y="232" text-anchor="middle" class="sm">เริ่มไถล</text><text x="490" y="232" text-anchor="end" class="sm">แรงที่ดัน F</text>' +
    '</svg>',

  'c2-incline':
    '<svg viewBox="0 0 520 290" role="img" aria-label="กล่องบนพื้นเอียงมุม θ แรง mg แตกเป็น mg sinθ ขนานพื้น และ mg cosθ ตั้งฉากพื้น มีแรง N และแรงเสียดทาน f">' +
    '<path class="k4" d="M40 270H340V96.8Z"/><path class="ln" d="M40 270H340V96.8Z"/><path class="ln th" d="M328 270V258H340"/>' +
    '<path class="ln th" d="M85 270A45 45 0 0 0 79 247.5"/><text x="92" y="263">θ</text>' +
    '<path class="k0 ln" d="M156.9 202.5L217.5 167.5L195.5 129.4L134.9 164.4Z"/>' +
    /* mg */
    '<path class="ln thick" d="M176.2 166V254"/><path class="dot" d="M176.2 266l-6 -12h12z"/><text x="184" y="262">mg</text>' +
    /* components */
    '<path class="ln c2 dash" d="M176.2 166L143.3 185"/><path class="fa2" d="M132.9 191L140.3 179.8L146.3 190.2Z"/>' +
    '<path class="ln c2 dash" d="M176.2 166L213.5 230.6"/><path class="fa2" d="M219.5 241L208.3 233.6L218.7 227.6Z"/>' +
    '<text x="126" y="200" text-anchor="end" class="tc2">mg sinθ</text><text x="228" y="252" class="tc2">mg cosθ</text>' +
    /* N */
    '<path class="ln thick c4" d="M176.2 166L138.9 101.4"/><path class="fa4" d="M132.9 91L144.1 98.4L133.7 104.4Z"/><text x="122" y="90" text-anchor="end" class="tc4">N</text>' +
    /* f */
    '<path class="ln thick c3" d="M219.8 161.5L252.7 142.5"/><path class="fa3" d="M263.1 136.5L255.7 147.7L249.7 137.3Z"/><text x="270" y="134" class="tc3">f</text>' +
    '<circle class="dot" cx="176.2" cy="166" r="3"/>' +
    /* notes */
    '<text x="360" y="120" class="sm">ขนานพื้นเอียง</text><text x="360" y="144" class="tc2">mg sinθ</text>' +
    '<text x="360" y="186" class="sm">ตั้งฉากพื้นเอียง</text><text x="360" y="210">N = mg cosθ</text>' +
    '<text x="360" y="240" class="sm">f = μ mg cosθ</text>' +
    '</svg>',

  'c2-pulley':
    '<svg viewBox="0 0 520 335" role="img" aria-label="รอกลื่นแขวนมวล 3 kg และ 2 kg ความเร่ง 2 m/s² แรงตึงเชือก 24 N">' +
    '<path class="ln thick" d="M100 18H200"/><path class="ln th" d="M112 18l-8 -8M132 18l-8 -8M152 18l-8 -8M172 18l-8 -8M192 18l-8 -8"/>' +
    '<path class="ln" d="M150 18V60"/><circle class="k4 ln" cx="150" cy="60" r="28"/><circle class="dot" cx="150" cy="60" r="3"/>' +
    '<path class="ln" d="M122 60V210M178 60V140"/>' +
    '<path class="k0 ln" d="M92 210H152V260H92Z"/><text x="122" y="241" text-anchor="middle">3 kg</text>' +
    '<path class="k1 ln" d="M158 140H198V176H158Z"/><text x="178" y="163" text-anchor="middle" class="sm">2 kg</text>' +
    '<path class="ln c3" d="M70 210V238"/><path class="fa3" d="M70 250l-6 -12h12z"/><text x="60" y="236" text-anchor="end" class="tc3">a</text>' +
    '<path class="ln c3" d="M222 176V148"/><path class="fa3" d="M222 136l-6 12h12z"/><text x="230" y="162" class="tc3">a</text>' +
    '<path class="ln th dash" d="M280 20V265"/>' +
    /* FBD of 2 kg */
    '<text x="400" y="34" text-anchor="middle" class="sm">แยกก้อน 2 kg</text>' +
    '<path class="k1 ln" d="M380 150H420V190H380Z"/>' +
    '<path class="ln thick c4" d="M400 150V90"/><path class="fa4" d="M400 78l-6 12h12z"/><text x="410" y="100" class="tc4">T = 24 N</text>' +
    '<path class="ln thick" d="M400 190V238"/><path class="dot" d="M400 250l-6 -12h12z"/><text x="410" y="240">mg = 20 N</text>' +
    '<path class="ln c3" d="M350 190V162"/><path class="fa3" d="M350 150l-6 12h12z"/><text x="340" y="176" text-anchor="end" class="tc3">a</text>' +
    '<text x="260" y="296" text-anchor="middle" class="sm">a = (3 − 2)(10) ÷ 5 = 2 m/s²</text>' +
    '<text x="260" y="322" text-anchor="middle" class="sm">T − 20 = 2(2) → T = 24 N</text>' +
    '</svg>',

  'c2-box':
    '<svg viewBox="0 0 520 225" role="img" aria-label="แผนภาพแรงของกล่อง 4 kg ถูกดึง 20 N แรงเสียดทาน 10 N แรงตั้งฉาก 40 N ความเร่ง 2.5 m/s²">' +
    '<path class="k0 ln" d="M150 80H250V140H150Z"/><text x="200" y="116" text-anchor="middle">4 kg</text>' +
    '<path class="ln thick c4" d="M200 80V34"/><path class="fa4" d="M200 22l-6 12h12z"/><text x="210" y="40" class="tc4">N = 40 N</text>' +
    '<path class="ln thick" d="M200 140V188"/><path class="dot" d="M200 200l-6 -12h12z"/><text x="210" y="192">mg = 40 N</text>' +
    '<path class="ln thick c2" d="M250 110H318"/><path class="fa2" d="M330 110l-12 -6v12z"/><text x="290" y="98" text-anchor="middle" class="tc2">F = 20 N</text>' +
    '<path class="ln thick c1" d="M150 110H122"/><path class="fa1" d="M110 110l12 -6v12z"/><text x="144" y="98" text-anchor="end" class="tc1">f = 10 N</text>' +
    '<path class="ln th dash" d="M350 20V210"/>' +
    '<text x="370" y="50" class="sm">N = mg = 40 N</text><text x="370" y="76" class="sm">f = 0.25 × 40 = 10 N</text>' +
    '<text x="370" y="124" class="sm">a = (20 − 10) ÷ 4</text><text x="370" y="150" class="tc3">a = 2.5 m/s²</text>' +
    '<path class="ln c3" d="M372 186H426"/><path class="fa3" d="M438 186l-12 -6v12z"/><text x="446" y="191" class="tc3">a</text>' +
    '</svg>',

  'c3-moment':
    '<svg viewBox="0 0 520 300" role="img" aria-label="โมเมนต์ แรง F กระทำที่ปลายแขน r ระยะตั้งฉากจากจุดหมุนถึงแนวแรงคือ r⊥ เท่ากับ r sinθ">' +
    '<path class="ln th dash" d="M230 78.8L300 200M300 200H372"/>' +
    '<path class="ln thick" d="M60 200H300"/>' +
    '<path class="ln c2" d="M60 200L240 96.1"/><path class="ln th" d="M231.3 101.1L236.3 109.8L245 104.8"/>' +
    '<path class="ln th" d="M332 200A32 32 0 0 1 316 227.7"/><text x="336" y="234">θ</text>' +
    '<path class="ln thick c4" d="M300 200L339 267.5"/><path class="fa4" d="M345 277.9L333.8 270.5L344.2 264.5Z"/><text x="354" y="284" class="tc4">F</text>' +
    '<circle class="k0 ln" cx="60" cy="200" r="7"/><circle class="dot" cx="300" cy="200" r="3"/>' +
    '<text x="60" y="230" text-anchor="middle" class="sm">จุดหมุน O</text><text x="180" y="222" text-anchor="middle" class="sm">r</text>' +
    '<text x="140" y="138" text-anchor="middle" class="tc2">r⊥</text>' +
    '<text x="330" y="60">M = F × r⊥</text><text x="330" y="88" class="sm">r⊥ = r sinθ</text><text x="330" y="112" class="sm">(ไม่ใช่ระยะ r)</text>' +
    '</svg>',

  'c3-couple':
    '<svg viewBox="0 0 500 210" role="img" aria-label="แรงคู่ควบ แรง F สองแรงขนานทิศตรงข้ามห่างกัน d ทำให้หมุนอย่างเดียว โมเมนต์เท่ากับ F คูณ d">' +
    '<circle class="k4 ln" cx="150" cy="105" r="70"/><circle class="dot" cx="150" cy="105" r="3"/>' +
    '<path class="ln th dash" d="M80 15V195M220 15V195"/>' +
    '<path class="ln thick c1" d="M80 105V47"/><path class="fa1" d="M80 35l-6 12h12z"/><text x="70" y="50" text-anchor="end" class="tc1">F</text>' +
    '<path class="ln thick c1" d="M220 105V163"/><path class="fa1" d="M220 175l-6 -12h12z"/><text x="230" y="170" class="tc1">F</text>' +
    '<path class="ln th" d="M80 105H220"/><text x="110" y="126" text-anchor="middle" class="sm">d</text>' +
    '<path class="ln c2" d="M122 92A32 32 0 0 1 178 92"/><path class="fa2" d="M180 104l-7 -12h12z"/>' +
    '<text x="280" y="90" class="big">M = F · d</text>' +
    '<text x="280" y="122" class="sm">ΣF = 0 จึงไม่เลื่อนที่</text><text x="280" y="146" class="sm">แต่หมุนได้ (ตามเข็ม)</text>' +
    '</svg>',

  'c3-plank':
    '<svg viewBox="0 0 520 300" role="img" aria-label="กระดานยาว 2 m หนัก 100 N เด็ก 400 N ยืนห่าง A 0.5 m แรงรองรับ A 350 N และ B 150 N">' +
    '<path class="k0 ln" d="M60 140H460V154H60Z"/>' +
    /* distances */
    '<path class="ln th" d="M60 120H460M60 114v12M160 114v12M260 114v12M460 114v12"/>' +
    '<text x="110" y="112" text-anchor="middle" class="sm">0.5 m</text><text x="210" y="112" text-anchor="middle" class="sm">0.5 m</text><text x="360" y="112" text-anchor="middle" class="sm">1 m</text>' +
    /* weights */
    '<text x="160" y="36" text-anchor="middle" class="sm">เด็ก 40 kg</text>' +
    '<path class="ln thick c1" d="M160 46V126"/><path class="fa1" d="M160 138l-6 -12h12z"/><text x="170" y="80" class="tc1">400 N</text>' +
    '<path class="ln thick c1" d="M260 147V166"/><path class="fa1" d="M260 178l-6 -12h12z"/><text x="270" y="176" class="tc1">100 N</text>' +
    /* supports */
    '<path class="ln thick c4" d="M60 240V168"/><path class="fa4" d="M60 156l-6 12h12z"/><text x="48" y="176" text-anchor="end">A</text>' +
    '<path class="ln thick c4" d="M460 192V168"/><path class="fa4" d="M460 156l-6 12h12z"/><text x="472" y="176">B</text>' +
    '<text x="64" y="262" text-anchor="middle" class="tc4">R(A) = 350 N</text><text x="456" y="214" text-anchor="middle" class="tc4">R(B) = 150 N</text>' +
    '<text x="260" y="290" text-anchor="middle" class="sm">รอบ A: R(B) × 2 = 100 × 1 + 400 × 0.5</text>' +
    '</svg>',

  'c3-stability':
    '<svg viewBox="0 0 520 210" role="img" aria-label="สมดุลเสถียร ลูกบอลในชาม สมดุลสะเทิน บนพื้นราบ สมดุลไม่เสถียร บนยอดเนิน">' +
    '<path class="ln th dash" d="M173 10V200M347 10V200"/>' +
    /* stable */
    '<path class="ln thick" d="M27 107.1A90 90 0 0 0 147 107.1"/>' +
    '<circle class="k3 ln" cx="87" cy="118" r="12"/><circle class="ln th dash" cx="120" cy="110.7" r="12"/>' +
    '<text x="87" y="168" text-anchor="middle" class="tc3">เสถียร</text><text x="87" y="192" text-anchor="middle" class="sm">C.M. สูงขึ้น → กลับ</text>' +
    /* neutral */
    '<path class="ln thick" d="M195 130H325"/>' +
    '<circle class="k4 ln" cx="240" cy="118" r="12"/><circle class="ln th dash" cx="284" cy="118" r="12"/>' +
    '<text x="260" y="168" text-anchor="middle" class="tc4">สะเทิน</text><text x="260" y="192" text-anchor="middle" class="sm">C.M. ระดับเดิม → อยู่นิ่ง</text>' +
    /* unstable */
    '<path class="ln thick" d="M373 152.9A90 90 0 0 1 493 152.9"/>' +
    '<circle class="k1 ln" cx="433" cy="118" r="12"/><circle class="ln th dash" cx="476.1" cy="127.6" r="12"/>' +
    '<text x="433" y="182" text-anchor="middle" class="tc1">ไม่เสถียร</text><text x="433" y="204" text-anchor="middle" class="sm">C.M. ต่ำลง → ล้ม</text>' +
    '</svg>'
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  /* ===== บทที่ 4 งานและพลังงาน ===== */
  'c4-work':
    '<svg viewBox="0 0 520 270" role="img" aria-label="แรง F ทำมุม θ กับการกระจัด s ส่วนของแรงตามแนวการเคลื่อนที่คือ F cos θ งาน W = Fs cos θ">' +
    '<path class="ln th" d="M20 200H500"/>' +
    '<path class="k4 ln" d="M120 140H220V200H120Z"/>' +
    '<path class="ln th dash" d="M220 170H342.9V84"/>' +
    '<path class="ln th" d="M260 170A40 40 0 0 0 252.8 147.1"/><text x="263" y="163" class="sm">θ</text>' +
    '<path class="ln c1" d="M220 170L334.7 89.7"/><path class="fa1" d="M342.9 84L336.5 95.8L329.6 86Z"/>' +
    '<text x="350" y="82" class="tc1">F</text>' +
    '<text x="282" y="192" text-anchor="middle" class="sm">F cos θ</text><text x="350" y="134" class="sm">F sin θ</text>' +
    '<path class="ln c4" d="M120 225H290"/><path class="fa4" d="M300 225l-12 -6v12z"/><text x="310" y="231" class="tc4">การกระจัด s</text>' +
    '<text x="360" y="186" class="sm">ส่วนที่ทำงาน = F cos θ</text>' +
    '<text x="260" y="262" text-anchor="middle">W = Fs cos θ</text>' +
    '</svg>',

  'c4-sign':
    '<svg viewBox="0 0 520 210" role="img" aria-label="แรงทิศเดียวกับการเคลื่อนที่ทำงานบวก แรงเสียดทานสวนทางทำงานลบ แรงตั้งฉากไม่ทำงาน">' +
    '<path class="ln th dash" d="M175 20V200M345 20V200"/>' +
    /* theta 0 */
    '<path class="ln th" d="M20 130H160"/><path class="k4 ln" d="M70 100H110V130H70Z"/>' +
    '<path class="ln c1" d="M110 115H143"/><path class="fa1" d="M155 115l-12 -6v12z"/><text x="132" y="104" class="tc1">F</text>' +
    '<path class="ln c4" d="M50 150H118"/><path class="fa4" d="M130 150l-12 -6v12z"/><text x="138" y="155" class="tc4">s</text>' +
    '<text x="90" y="180" text-anchor="middle" class="sm">θ = 0°</text><text x="90" y="203" text-anchor="middle">W = +Fs</text>' +
    /* theta 180 */
    '<path class="ln th" d="M190 130H330"/><path class="k4 ln" d="M240 100H280V130H240Z"/>' +
    '<path class="ln c1" d="M240 122H207"/><path class="fa1" d="M195 122l12 -6v12z"/><text x="203" y="111" class="tc1">f</text>' +
    '<path class="ln c4" d="M220 150H288"/><path class="fa4" d="M300 150l-12 -6v12z"/><text x="308" y="155" class="tc4">s</text>' +
    '<text x="260" y="180" text-anchor="middle" class="sm">θ = 180°</text><text x="260" y="203" text-anchor="middle">W = −fs</text>' +
    /* theta 90 */
    '<path class="ln th" d="M360 130H500"/><path class="k4 ln" d="M410 100H450V130H410Z"/>' +
    '<path class="ln c1" d="M430 100V62"/><path class="fa1" d="M430 50l-6 12h12z"/><text x="440" y="66" class="tc1">N</text>' +
    '<path class="ln c4" d="M390 150H458"/><path class="fa4" d="M470 150l-12 -6v12z"/><text x="478" y="155" class="tc4">s</text>' +
    '<text x="430" y="180" text-anchor="middle" class="sm">θ = 90°</text><text x="430" y="203" text-anchor="middle">W = 0</text>' +
    '</svg>',

  'c4-spring':
    '<svg viewBox="0 0 520 240" role="img" aria-label="สปริงยืดออกเป็นระยะ x จากความยาวปกติ แรง F = kx กราฟ F กับ x เป็นเส้นตรง พื้นที่สามเหลี่ยมใต้กราฟคือ Esp = ½kx²">' +
    /* wall + springs */
    '<path class="ln thick" d="M30 35V145"/><path class="ln th" d="M30 45l-10 10M30 70l-10 10M30 95l-10 10M30 120l-10 10"/>' +
    '<path class="ln th" d="M30 75H250M30 135H250"/>' +
    '<polyline class="ln" points="30,60 38,60 42.6,52 51.9,68 61.1,52 70.4,68 79.6,52 88.9,68 98.1,52 107.4,68 112,60 120,60"/>' +
    '<path class="k0 ln" d="M120 45H150V75H120Z"/>' +
    '<polyline class="ln" points="30,120 38,120 46.4,112 63.1,128 79.9,112 96.6,128 113.4,112 130.1,128 146.9,112 163.6,128 172,120 180,120"/>' +
    '<path class="k0 ln" d="M180 105H210V135H180Z"/>' +
    '<path class="ln c1" d="M210 120H240"/><path class="fa1" d="M252 120l-12 -6v12z"/><text x="226" y="100" class="tc1">F</text>' +
    '<path class="ln th dash" d="M120 40V165"/>' +
    '<path class="ln th" d="M120 158H180M120 152v12M180 152v12"/><text x="150" y="182" text-anchor="middle">x</text>' +
    '<text x="140" y="210" text-anchor="middle" class="sm">x = ระยะที่ยืดออก</text>' +
    /* F-x graph */
    '<path class="ln th" d="M300 210H505M300 210V25M499 205l6 5-6 5M295 31l5-6 5 6"/><text x="288" y="22" class="sm">F</text><text x="510" y="215" class="sm">x</text>' +
    '<path class="k1" d="M300 210H460V60Z"/><path class="ln th dash" d="M460 60V210M300 60H460"/>' +
    '<path class="ln thick c1" d="M300 210L470 50.6"/>' +
    '<text x="296" y="65" text-anchor="end" class="sm">kx</text><text x="460" y="228" text-anchor="middle" class="sm">x</text>' +
    '<text x="318" y="100" class="sm">ความชัน = k</text>' +
    '<text x="410" y="180" text-anchor="middle">Esp = ½kx²</text>' +
    '</svg>',

  'c4-slide':
    '<svg viewBox="0 0 520 410" role="img" aria-label="กล่อง 2 kg ไถลจากความสูง 5 m พลังงานศักย์ 100 J เปลี่ยนเป็นพลังงานจลน์ ถ้าลื่นได้ 10 m/s ถ้าแรงเสียดทานทำงาน −40 J เหลือ 60 J">' +
    /* scene */
    '<path class="ln th" d="M40 170H500"/>' +
    '<path class="k0 ln" d="M60 40L300 170H60Z"/>' +
    '<path class="ln th" d="M48 40V170M42 40h12M42 170h12"/><text x="70" y="145">h = 5 m</text>' +
    '<path class="k4 ln" d="M81.1 51.5L109.3 66.7L122.6 42.1L94.4 26.9Z"/><text x="130" y="34" class="sm">2 kg, v = 0</text>' +
    '<path class="ln c4" d="M149.6 63.6L236 110.3"/><path class="fa4" d="M246.4 116L238.7 105L232.9 115.6Z"/>' +
    '<path class="k4 ln" d="M330 142H362V170H330Z"/>' +
    '<path class="ln c4" d="M368 156H420"/><path class="fa4" d="M432 156l-12 -6v12z"/><text x="440" y="161" class="tc4">v</text>' +
    '<text x="400" y="192" text-anchor="middle" class="sm">ระดับอ้างอิง h = 0</text>' +
    /* energy bars */
    '<path class="ln th dash" d="M60 340H470M185 225V385M335 225V385"/>' +
    '<path class="k3 ln th" d="M80 240H105V340H80Z"/><path class="ln c4" d="M115 340H140"/>' +
    '<text x="92" y="232" text-anchor="middle" class="sm">100</text><text x="127" y="332" text-anchor="middle" class="sm">0</text>' +
    '<text x="92" y="358" text-anchor="middle" class="sm">Ep</text><text x="127" y="358" text-anchor="middle" class="sm">Ek</text>' +
    '<text x="110" y="380" text-anchor="middle" class="sm">บนสุด</text>' +
    '<path class="ln c3" d="M230 340H255"/><path class="k4 ln th" d="M265 240H290V340H265Z"/>' +
    '<text x="242" y="332" text-anchor="middle" class="sm">0</text><text x="277" y="232" text-anchor="middle" class="sm">100</text>' +
    '<text x="242" y="358" text-anchor="middle" class="sm">Ep</text><text x="277" y="358" text-anchor="middle" class="sm">Ek</text>' +
    '<text x="260" y="380" text-anchor="middle" class="sm">ล่าง (ลื่น)</text>' +
    '<path class="ln c3" d="M365 340H390"/><path class="k4 ln th" d="M398 280H423V340H398Z"/><path class="k1 ln th" d="M431 300H456V340H431Z"/>' +
    '<text x="377" y="332" text-anchor="middle" class="sm">0</text><text x="410" y="272" text-anchor="middle" class="sm">60</text><text x="443" y="292" text-anchor="middle" class="tc1">−40</text>' +
    '<text x="377" y="358" text-anchor="middle" class="sm">Ep</text><text x="410" y="358" text-anchor="middle" class="sm">Ek</text><text x="443" y="358" text-anchor="middle" class="sm">W(f)</text>' +
    '<text x="410" y="380" text-anchor="middle" class="sm">ล่าง (มีแรงเสียดทาน)</text>' +
    '<text x="260" y="404" text-anchor="middle" class="tc4">v = 10 m/s</text><text x="410" y="404" text-anchor="middle" class="tc4">v ≈ 7.7 m/s</text>' +
    '<text x="40" y="232" class="sm">J</text>' +
    '</svg>',

  /* ===== บทที่ 5 โมเมนตัม ===== */
  'c5-ft':
    '<svg viewBox="0 0 520 250" role="img" aria-label="กราฟแรงกับเวลา ชนแข็งใช้เวลาสั้นแรงมาก เบาะใช้เวลานานแรงน้อย พื้นที่ใต้กราฟเท่ากันคือการดล">' +
    '<path class="ln th" d="M50 200H505M50 200V20M499 195l6 5-6 5M45 26l5-6 5 6"/><text x="38" y="16" class="sm">F</text><text x="510" y="205" class="sm">t</text>' +
    '<polygon class="k4" points="80,200 100,198.4 120,193.8 140,186.7 160,178 180,168.7 200,160 220,152.9 240,148.3 260,146.7 280,148.3 300,152.9 320,160 340,168.7 360,178 380,186.7 400,193.8 420,198.4 440,200"/>' +
    '<polyline class="ln c4" points="80,200 100,198.4 120,193.8 140,186.7 160,178 180,168.7 200,160 220,152.9 240,148.3 260,146.7 280,148.3 300,152.9 320,160 340,168.7 360,178 380,186.7 400,193.8 420,198.4 440,200"/>' +
    '<polygon class="k1" points="80,200 90,189.3 100,160 110,120 120,80 130,50.7 140,40 150,50.7 160,80 170,120 180,160 190,189.3 200,200"/>' +
    '<polyline class="ln c1" points="80,200 90,189.3 100,160 110,120 120,80 130,50.7 140,40 150,50.7 160,80 170,120 180,160 190,189.3 200,200"/>' +
    '<path class="ln th dash" d="M80 120H200"/><text x="206" y="124" class="sm">F เฉลี่ย</text>' +
    '<text x="180" y="58" class="tc1">ชนแข็ง: t สั้น F มาก</text>' +
    '<text x="290" y="134" class="tc4">เบาะ: t ยาว F น้อย</text>' +
    '<text x="275" y="238" text-anchor="middle">พื้นที่ใต้กราฟ = ΔP (เท่ากันทั้งสอง)</text>' +
    '</svg>',

  'c5-bounce':
    '<svg viewBox="0 0 520 250" role="img" aria-label="ลูกบอล 0.2 kg วิ่ง 10 m/s ชนกำแพงแล้วเด้งกลับ 8 m/s การดล −3.6 kg·m/s แรงเฉลี่ย 180 N">' +
    '<text x="40" y="30" class="sm">ทิศบวก</text><path class="ln" d="M96 25H140"/><path class="dot" d="M150 25l-10 -5v10z"/>' +
    '<path class="ln thick" d="M420 20V175"/><path class="ln th" d="M420 35l14 -10M420 65l14 -10M420 95l14 -10M420 125l14 -10M420 155l14 -10"/>' +
    '<text x="40" y="76">ก่อนชน</text>' +
    '<circle class="k0 ln" cx="220" cy="70" r="18"/><text x="220" y="108" text-anchor="middle" class="sm">0.2 kg</text>' +
    '<path class="ln c4" d="M245 70H360"/><path class="fa4" d="M372 70l-12 -6v12z"/><text x="305" y="56" text-anchor="middle" class="tc4">u = +10 m/s</text>' +
    '<text x="40" y="156">หลังชน</text>' +
    '<circle class="k0 ln" cx="320" cy="150" r="18"/>' +
    '<path class="ln c1" d="M295 150H200"/><path class="fa1" d="M188 150l12 -6v12z"/><text x="245" y="136" text-anchor="middle" class="tc1">v = −8 m/s</text>' +
    '<text x="40" y="205">ΔP = 0.2(−8 − 10) = −3.6 kg·m/s</text>' +
    '<text x="40" y="235">F = 3.6 / 0.02 = 180 N</text><text x="245" y="235" class="sm">(ทิศออกจากกำแพง)</text>' +
    '</svg>',

  'c5-stick':
    '<svg viewBox="0 0 520 260" role="img" aria-label="มวล 2 kg วิ่ง 6 m/s ชนมวล 1 kg ที่หยุดนิ่งแล้วติดกันไปด้วย 4 m/s พลังงานจลน์ลดจาก 36 J เหลือ 24 J">' +
    /* before */
    '<path class="ln th" d="M30 90H320"/>' +
    '<path class="k1 ln" d="M60 50H110V90H60Z"/><text x="85" y="75" text-anchor="middle" class="sm">2 kg</text>' +
    '<path class="ln c4" d="M115 70H173"/><path class="fa4" d="M185 70l-12 -6v12z"/><text x="150" y="56" text-anchor="middle" class="tc4">6 m/s</text>' +
    '<path class="k3 ln" d="M260 55H295V90H260Z"/><text x="277" y="77" text-anchor="middle" class="sm">1 kg</text><text x="277" y="46" text-anchor="middle" class="sm">นิ่ง</text>' +
    '<text x="340" y="66">ก่อน</text><text x="340" y="88" class="sm">Ek = 36 J</text>' +
    /* after */
    '<path class="ln th" d="M30 180H320"/>' +
    '<path class="k1 ln" d="M160 140H210V180H160Z"/><path class="k3 ln" d="M210 145H245V180H210Z"/>' +
    '<text x="185" y="165" text-anchor="middle" class="sm">2 kg</text><text x="227" y="167" text-anchor="middle" class="sm">1 kg</text>' +
    '<path class="ln c4" d="M250 160H298"/><path class="fa4" d="M310 160l-12 -6v12z"/><text x="280" y="140" text-anchor="middle" class="tc4">4 m/s</text>' +
    '<text x="340" y="156">หลัง (ติดกัน)</text><text x="340" y="178" class="sm">Ek = 24 J</text>' +
    '<text x="40" y="220">2×6 + 1×0 = (2 + 1)v → v = 4 m/s</text>' +
    '<text x="40" y="248" class="sm">พลังงานจลน์หายไป 36 − 24 = 12 J กลายเป็นความร้อน</text>' +
    '</svg>',

  'c5-recoil':
    '<svg viewBox="0 0 520 200" role="img" aria-label="ปืน 4 kg ยิงกระสุน 0.01 kg ออกไป 400 m/s ปืนถอยหลัง 1 m/s โมเมนตัมรวมยังเป็นศูนย์">' +
    '<path class="k2 ln" d="M150 72H300V88H200L190 120H168L172 88H150Z"/>' +
    '<text x="210" y="112" class="sm">ปืน 4 kg</text>' +
    '<path class="dot" d="M350 75H364Q372 80 364 85H350Z"/><text x="360" y="108" text-anchor="middle" class="sm">0.01 kg</text>' +
    '<path class="ln c4" d="M380 80H450"/><path class="fa4" d="M462 80l-12 -6v12z"/><text x="420" y="62" text-anchor="middle" class="tc4">v = 400 m/s</text>' +
    '<path class="ln c1" d="M140 80H72"/><path class="fa1" d="M60 80l12 -6v12z"/><text x="100" y="62" text-anchor="middle" class="tc1">V = 1 m/s</text>' +
    '<text x="260" y="155" text-anchor="middle" class="sm">ก่อนยิง ΣP = 0 → หลังยิงก็ต้องเป็น 0</text>' +
    '<text x="260" y="185" text-anchor="middle">4 × V = 0.01 × 400 → V = 1 m/s</text>' +
    '</svg>',

  /* ===== บทที่ 6 โพรเจกไทล์ ===== */
  'c6-xy':
    '<svg viewBox="0 0 520 320" role="img" aria-label="โพรเจกไทล์แยกสองแกน เงาบนพื้นเคลื่อนที่ระยะเท่ากันทุกช่วงเวลา vx คงที่ เงาบนผนังเหมือนการตกอิสระ vy ลดลงเป็นศูนย์ที่จุดสูงสุดแล้วกลับทิศ">' +
    '<path class="ln th" d="M40 250H480M30 40V260M40 285H470"/>' +
    '<path class="ln th dash" d="M250 90H30M250 90V285"/>' +
    '<path class="ln thick" d="M70 250Q250 -70 430 250"/>' +
    '<circle class="dot" cx="70" cy="250" r="4"/><circle class="dot" cx="115" cy="180" r="4"/><circle class="dot" cx="160" cy="130" r="4"/><circle class="dot" cx="205" cy="100" r="4"/><circle class="dot" cx="250" cy="90" r="4"/><circle class="dot" cx="295" cy="100" r="4"/><circle class="dot" cx="340" cy="130" r="4"/><circle class="dot" cx="385" cy="180" r="4"/><circle class="dot" cx="430" cy="250" r="4"/>' +
    /* wall shadow */
    '<circle class="k1 ln th" cx="30" cy="250" r="5"/><circle class="k1 ln th" cx="30" cy="180" r="5"/><circle class="k1 ln th" cx="30" cy="130" r="5"/><circle class="k1 ln th" cx="30" cy="100" r="5"/><circle class="k1 ln th" cx="30" cy="90" r="5"/>' +
    '<text x="14" y="26" class="sm">แนวดิ่ง: เหมือนตกอิสระ</text>' +
    /* ground shadow */
    '<circle class="k4 ln th" cx="70" cy="285" r="5"/><circle class="k4 ln th" cx="115" cy="285" r="5"/><circle class="k4 ln th" cx="160" cy="285" r="5"/><circle class="k4 ln th" cx="205" cy="285" r="5"/><circle class="k4 ln th" cx="250" cy="285" r="5"/><circle class="k4 ln th" cx="295" cy="285" r="5"/><circle class="k4 ln th" cx="340" cy="285" r="5"/><circle class="k4 ln th" cx="385" cy="285" r="5"/><circle class="k4 ln th" cx="430" cy="285" r="5"/>' +
    '<text x="250" y="312" text-anchor="middle" class="sm">แนวราบ: ระยะเท่ากันทุกช่วงเวลา (vx คงที่)</text>' +
    /* velocity components */
    '<path class="ln c4" d="M160 130H195"/><path class="fa4" d="M205 130l-12 -6v12z"/>' +
    '<path class="ln c1" d="M160 130V100"/><path class="fa1" d="M160 90l-6 12h12z"/>' +
    '<text x="182" y="150" class="tc4">vx</text><text x="152" y="120" text-anchor="end" class="tc1">vy</text>' +
    '<path class="ln c4" d="M250 90H285"/><path class="fa4" d="M295 90l-12 -6v12z"/><text x="250" y="68" text-anchor="middle" class="sm">vy = 0</text>' +
    '<path class="ln c4" d="M340 130H375"/><path class="fa4" d="M385 130l-12 -6v12z"/>' +
    '<path class="ln c1" d="M340 130V160"/><path class="fa1" d="M340 170l-6 -12h12z"/>' +
    '<text x="362" y="122" class="tc4">vx</text><text x="348" y="176" class="tc1">vy</text>' +
    '</svg>',

  'c6-launch':
    '<svg viewBox="0 0 480 250" role="img" aria-label="แตกความเร็วต้น u ที่ทำมุม θ กับแนวระดับ ได้ ux = u cos θ และ uy = u sin θ">' +
    '<path class="ln th dash" d="M326 200V68M150 68H326"/>' +
    '<path class="ln c4" d="M150 200H314"/><path class="fa4" d="M326 200l-12 -6v12z"/>' +
    '<path class="ln c1" d="M150 200V80"/><path class="fa1" d="M150 68l-6 12h12z"/>' +
    '<path class="ln thick" d="M150 200L318 74"/><path class="dot" d="M326 68L320 80L312.8 70.4Z"/>' +
    '<path class="ln th" d="M195 200A45 45 0 0 0 186 173"/><text x="200" y="192" class="sm">θ</text>' +
    '<text x="226" y="122">u</text>' +
    '<text x="238" y="226" text-anchor="middle" class="tc4">ux = u cos θ</text>' +
    '<text x="140" y="140" text-anchor="end" class="tc1">uy = u sin θ</text>' +
    '<text x="238" y="246" text-anchor="middle" class="sm">θ วัดจากแนวระดับ</text>' +
    '</svg>',

  'c6-full':
    '<svg viewBox="0 0 540 200" role="img" aria-label="เตะบอล 20 m/s มุม 30 องศา ขึ้น 1 วินาที ลง 1 วินาที สูงสุด 5 m ไกล 34.6 m ที่จุดสูงสุด vy = 0 vx = 17.3 m/s"><g transform="translate(0 -100)">' +
    '<path class="ln th" d="M40 230H500"/>' +
    '<path class="ln thick" d="M60 230Q260 114 460 230"/>' +
    '<path class="ln c4" d="M60 230L129 190"/><path class="fa4" d="M137.9 185L130.5 196.2L124.5 185.8Z"/>' +
    '<text x="70" y="166" class="tc4">u = 20 m/s</text>' +
    '<path class="ln th" d="M95 230A35 35 0 0 0 90.3 212.5"/><text x="100" y="224" class="sm">30°</text>' +
    '<circle class="dot" cx="260" cy="172" r="4"/>' +
    '<path class="ln c4" d="M260 172H326"/><path class="fa4" d="M338 172l-12 -6v12z"/>' +
    '<text x="255" y="154" text-anchor="end" class="sm">vy = 0</text><text x="272" y="160" class="tc4">vx ≈ 17.3 m/s</text>' +
    '<path class="ln th dash" d="M260 176V230"/><text x="268" y="214">H = 5 m</text>' +
    '<path class="ln c4" d="M382 185L451 225"/><path class="fa4" d="M460 230L446.6 229.2L452.6 218.8Z"/><text x="392" y="178" class="sm">20 m/s</text>' +
    '<text x="160" y="250" text-anchor="middle" class="sm">ขึ้น 1 s</text><text x="360" y="250" text-anchor="middle" class="sm">ลง 1 s</text>' +
    '<path class="ln th" d="M60 264H460M60 258v12M460 258v12"/><text x="260" y="290" text-anchor="middle">R ≈ 34.6 m (T = 2 s)</text>' +
    '</g>' +
    '</svg>',

  'c6-cliff':
    '<svg viewBox="0 0 520 340" role="img" aria-label="ขว้างของแนวระดับ 15 m/s จากหน้าผาสูง 45 m ตกห่างฐาน 45 m ใช้เวลา 3 s เท่ากับก้อนที่ปล่อยตกเฉยๆ ทุกวินาทีอยู่ที่ความสูงเดียวกัน">' +
    '<path class="k0 ln" d="M20 60H100V285H20Z"/><text x="60" y="180" text-anchor="middle">45 m</text>' +
    '<path class="ln th" d="M100 285H500"/>' +
    '<path class="ln c4" d="M105 40H163"/><path class="fa4" d="M175 40l-12 -6v12z"/><text x="183" y="46" class="tc4">15 m/s</text>' +
    '<path class="ln thick" d="M100 60Q212.5 60 325 285"/>' +
    '<path class="ln th dash" d="M115 85H175M115 160H250M115 285V60"/>' +
    '<circle class="k1 ln th" cx="115" cy="85" r="6"/><circle class="k1 ln th" cx="115" cy="160" r="6"/><circle class="k1 ln th" cx="115" cy="279" r="6"/>' +
    '<circle class="k4 ln th" cx="175" cy="85" r="6"/><circle class="k4 ln th" cx="250" cy="160" r="6"/><circle class="k4 ln th" cx="325" cy="279" r="6"/>' +
    '<text x="192" y="80" class="sm">t = 1 s</text><text x="266" y="158" class="sm">t = 2 s</text><text x="335" y="276" class="sm">t = 3 s</text>' +
    '<path class="ln th" d="M100 310H325M100 304v12M325 304v12"/><text x="212" y="332" text-anchor="middle">45 m</text>' +
    '<text x="340" y="110" class="tc1">ปล่อยตก</text><text x="410" y="110" class="sm">กับ</text><text x="440" y="110" class="tc4">ขว้าง</text>' +
    '<text x="340" y="136" class="sm">ถึงพื้นพร้อมกัน t = 3 s</text>' +
    '</svg>'
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  /* ---------- บทที่ 7 การเคลื่อนที่แบบวงกลม ---------- */
  'c7-centripetal':
    '<svg viewBox="0 0 520 310" role="img" aria-label="วัตถุเคลื่อนที่เป็นวงกลม ความเร็วอยู่ในแนวเส้นสัมผัส แรงและความเร่งสู่ศูนย์กลางชี้เข้าหาศูนย์กลาง ถ้าเชือกขาดวัตถุพุ่งไปตามเส้นสัมผัส">' +
    '<circle class="ln th" cx="160" cy="150" r="110"/><circle class="dot" cx="160" cy="150" r="3"/>' +
    '<path class="dot" d="M270 162l-6 -12h12z"/>' +
    '<path class="ln th dash" d="M160 150H50"/><text x="100" y="142" class="sm">r</text>' +
    /* top: v and Fc */
    '<path class="ln th" d="M160 150V49"/>' +
    '<path class="ln thick c1" d="M160 50V98"/><path class="fa1" d="M160 110l-6 -12h12z"/>' +
    '<path class="ln thick c4" d="M169 40H250"/><path class="fa4" d="M262 40l-12 -6v12z"/>' +
    '<circle class="k2 ln" cx="160" cy="40" r="9"/>' +
    '<text x="214" y="28" class="tc4">v</text><text x="170" y="88" class="tc1">Fc, ac</text>' +
    /* bottom: string breaks */
    '<path class="ln dash" d="M150 260H52"/><path class="dot" d="M40 260l12 -6v12z"/>' +
    '<circle class="k2 ln" cx="160" cy="260" r="9"/>' +
    '<text x="160" y="295" text-anchor="middle" class="sm">เชือกขาด → พุ่งตามเส้นสัมผัส</text>' +
    /* formulas */
    '<text x="320" y="70">ac = v² / r</text><text x="320" y="102">ΣFc = mv² / r</text>' +
    '<text x="320" y="150" class="tc4">v ตามเส้นสัมผัส</text><text x="320" y="176" class="tc1">Fc ชี้เข้าศูนย์กลาง</text>' +
    '<text x="320" y="214" class="sm">อัตราเร็วคงที่</text><text x="320" y="236" class="sm">แต่ทิศความเร็วเปลี่ยน</text>' +
    '</svg>',

  'c7-vertical':
    '<svg viewBox="0 0 520 350" role="img" aria-label="แกว่งเชือกเป็นวงกลมแนวดิ่ง ที่จุดสูงสุดแรงตึงและน้ำหนักชี้ลงทั้งคู่ ที่จุดต่ำสุดแรงตึงชี้ขึ้น น้ำหนักชี้ลง">' +
    '<circle class="ln th dash" cx="150" cy="175" r="115"/><circle class="dot" cx="150" cy="175" r="3"/>' +
    '<path class="ln th" d="M150 175V69M150 175V281"/>' +
    '<path class="ln th dash" d="M150 175H265"/><text x="205" y="168" class="sm">r</text>' +
    /* top */
    '<path class="ln thick c1" d="M150 69V112"/><path class="fa1" d="M150 124l-6 -12h12z"/>' +
    '<path class="ln thick c3" d="M166 64V110"/><path class="fa3" d="M166 122l-6 -12h12z"/>' +
    '<circle class="k2 ln" cx="150" cy="60" r="9"/>' +
    '<text x="140" y="108" text-anchor="end" class="tc1">T</text><text x="176" y="108" class="tc3">mg</text>' +
    /* bottom */
    '<path class="ln thick c1" d="M150 281V238"/><path class="fa1" d="M150 226l-6 12h12z"/>' +
    '<path class="ln thick c3" d="M150 299V326"/><path class="fa3" d="M150 338l-6 -12h12z"/>' +
    '<circle class="k2 ln" cx="150" cy="290" r="9"/>' +
    '<text x="140" y="252" text-anchor="end" class="tc1">T</text><text x="160" y="332" class="tc3">mg</text>' +
    /* formulas */
    '<text x="300" y="80" class="sm">จุดสูงสุด</text><text x="300" y="106">T + mg = mv²/r</text>' +
    '<text x="300" y="166" class="sm">ครบวงได้เมื่อ (T ≥ 0)</text><text x="300" y="192">v บน ≥ √(gr)</text>' +
    '<text x="300" y="256" class="sm">จุดต่ำสุด</text><text x="300" y="282">T − mg = mv²/r</text>' +
    '</svg>',

  'c7-conical':
    '<svg viewBox="0 0 520 320" role="img" aria-label="ลูกตุ้มกรวย เชือกทำมุม theta กับแนวดิ่ง แตกแรงตึงเป็น T cos theta สมดุลกับ mg และ T sin theta เป็นแรงสู่ศูนย์กลาง">' +
    '<path class="ln th" d="M130 30H210"/><path class="ln th" d="M140 30l-8 -8M156 30l-8 -8M172 30l-8 -8M188 30l-8 -8M204 30l-8 -8"/>' +
    '<ellipse class="ln th dash" cx="170" cy="230" rx="110" ry="30"/>' +
    '<path class="ln th dash" d="M170 30V230M170 230H280"/><circle class="dot" cx="170" cy="230" r="3"/>' +
    '<path class="ln" d="M170 30L280 230"/>' +
    '<path class="ln th" d="M170 70A40 40 0 0 0 189.3 65.1"/><text x="174" y="94" class="sm">θ</text>' +
    '<text x="186" y="224" class="sm">r</text>' +
    /* forces */
    '<path class="ln thick c1" d="M280 230L238.5 154.6"/><path class="fa1" d="M232.8 144.1L243.8 151.7L233.2 157.5Z"/>' +
    '<path class="ln c1 dash" d="M280 230V162"/><path class="fa1" d="M280 150l-6 12h12z"/>' +
    '<path class="ln c1 dash" d="M280 230H234"/><path class="fa1" d="M222 230l12 -6v12z"/>' +
    '<path class="ln thick c3" d="M280 240V288"/><path class="fa3" d="M280 300l-6 -12h12z"/>' +
    '<circle class="k2 ln" cx="280" cy="230" r="9"/>' +
    '<text x="212" y="146" class="tc1">T</text><text x="288" y="182" class="sm">T cosθ</text>' +
    '<text x="238" y="248" text-anchor="end" class="sm">T sinθ</text><text x="290" y="296" class="tc3">mg</text>' +
    /* formulas */
    '<text x="345" y="80">T cosθ = mg</text><text x="345" y="112">T sinθ = mv²/r</text>' +
    '<text x="345" y="156" class="big">tanθ = v²/(rg)</text>' +
    '</svg>',

  'c7-orbit':
    '<svg viewBox="0 0 520 300" role="img" aria-label="ดาวเทียมโคจรรอบดาวมวล M แรงดึงดูดชี้เข้าศูนย์กลาง ระยะ r เท่ากับรัศมีดาว R บวกความสูง h">' +
    '<circle class="ln th dash" cx="150" cy="160" r="120"/>' +
    '<circle class="k4 ln" cx="150" cy="160" r="60"/><circle class="dot" cx="150" cy="160" r="3"/>' +
    '<path class="ln th" d="M150 160H210"/><path class="ln c0" d="M210 160H270"/>' +
    '<text x="180" y="152" text-anchor="middle" class="sm">R</text><text x="240" y="152" text-anchor="middle" class="tc0">h</text>' +
    '<text x="132" y="200" text-anchor="middle">M</text>' +
    '<path class="ln thick c1" d="M150 49V86"/><path class="fa1" d="M150 98l-6 -12h12z"/>' +
    '<path class="ln thick c4" d="M159 40H222"/><path class="fa4" d="M234 40l-12 -6v12z"/>' +
    '<circle class="k2 ln" cx="150" cy="40" r="8"/>' +
    '<text x="132" y="36" text-anchor="end">m</text><text x="196" y="28" class="tc4">v</text><text x="158" y="80" class="tc1">F</text>' +
    /* formulas */
    '<text x="305" y="70">GMm/r² = mv²/r</text><text x="305" y="110" class="big">v = √(GM/r)</text>' +
    '<text x="305" y="150">r = R + h</text>' +
    '<text x="305" y="192" class="sm">v ไม่ขึ้นกับมวลดาวเทียม m</text><text x="305" y="216" class="sm">T² ∝ r³</text>' +
    '</svg>',

  /* ---------- บทที่ 8 การเคลื่อนที่แบบหมุน ---------- */
  'c8-v-omega':
    '<svg viewBox="0 0 540 280" role="img" aria-label="จุดบนจานเดียวกันมีอัตราเร็วเชิงมุมเท่ากัน จุดที่ไกลแกนมีอัตราเร็วมากกว่า และรอกที่คล้องสายพานเดียวกันมีอัตราเร็วที่ขอบเท่ากัน">' +
    '<path class="ln th dash" d="M250 10V270"/>' +
    /* same disc */
    '<circle class="k4 ln" cx="130" cy="125" r="95"/><circle class="dot" cx="130" cy="125" r="3"/>' +
    '<path class="ln th" d="M130 125V30"/>' +
    '<path class="ln th" d="M152 125A22 22 0 0 0 130 103"/><path class="dot" d="M120 103l12 -6v12z"/><text x="150" y="152" class="sm">ω</text>' +
    '<path class="ln thick c4" d="M130 80H104"/><path class="fa4" d="M92 80l12 -6v12z"/>' +
    '<path class="ln thick c4" d="M130 30H78"/><path class="fa4" d="M66 30l12 -6v12z"/>' +
    '<circle class="k1 ln th" cx="130" cy="80" r="5"/><circle class="k1 ln th" cx="130" cy="30" r="5"/>' +
    '<text x="140" y="86" class="sm">A</text><text x="140" y="26" class="sm">B</text>' +
    '<text x="88" y="70" text-anchor="end" class="tc4">vA</text><text x="62" y="22" text-anchor="end" class="tc4">vB</text>' +
    '<text x="130" y="248" text-anchor="middle" class="sm">แกนเดียวกัน: ω เท่ากัน</text><text x="130" y="272" text-anchor="middle">v = ωr (ไกลแกน v มาก)</text>' +
    /* belt */
    '<circle class="k0 ln" cx="330" cy="125" r="60"/><circle class="k3 ln" cx="470" cy="125" r="30"/>' +
    '<circle class="dot" cx="330" cy="125" r="3"/><circle class="dot" cx="470" cy="125" r="3"/>' +
    '<path class="ln thick" d="M342.9 66.4L476.4 95.7A30 30 0 0 1 476.4 154.3L342.9 183.6A60 60 0 1 1 342.9 66.4"/>' +
    '<path class="ln th" d="M330 125H270M470 125H500"/>' +
    '<text x="296" y="118" class="sm">r₁</text><text x="478" y="118" class="sm">r₂</text>' +
    '<path class="ln thick c4" d="M376.3 73.7L415.4 82.3"/><path class="fa4" d="M427.1 84.8L414.1 88.2L416.7 76.4Z"/>' +
    '<text x="392" y="64" class="tc4">v</text>' +
    '<text x="395" y="248" text-anchor="middle" class="sm">สายพาน: v ที่ขอบเท่ากัน</text><text x="395" y="272" text-anchor="middle">ω₁r₁ = ω₂r₂</text>' +
    '</svg>',

  'c8-torque':
    '<svg viewBox="0 0 520 290" role="img" aria-label="ทอร์กเท่ากับแรงคูณระยะตั้งฉากจากแกนหมุนถึงแนวแรง r ตั้งฉาก เท่ากับ r sin theta">' +
    '<path class="ln th" d="M60 200L48 222H72Z"/>' +
    '<path class="ln th dash" d="M100 84.5L300 200M300 200H345"/>' +
    '<path class="ln th" d="M128.7 101.1L123.7 109.8L115 104.8"/>' +
    '<path class="ln thick" d="M60 200H300"/>' +
    '<path class="ln thick c3" d="M60 200L120 96.1"/>' +
    '<circle class="k0 ln" cx="60" cy="200" r="8"/>' +
    '<path class="ln th" d="M60 172A28 28 0 0 1 88 200"/><path class="dot" d="M88 210l-6 -12h12z"/>' +
    '<path class="ln th" d="M332 200A32 32 0 0 1 327.7 216"/><text x="342" y="222" class="sm">θ</text>' +
    '<path class="ln thick c1" d="M300 200L386.6 250"/><path class="fa1" d="M397 256L383.6 255.2L389.6 244.8Z"/>' +
    '<text x="180" y="222" text-anchor="middle" class="sm">r</text>' +
    '<text x="70" y="140" class="tc3">r⊥</text><text x="394" y="238" class="tc1">F</text>' +
    '<text x="200" y="112" class="sm">แนวแรง</text>' +
    /* formulas */
    '<text x="330" y="60" class="big">τ = F · r⊥</text><text x="330" y="94" class="sm">r⊥ = r sinθ</text>' +
    '<text x="330" y="134">Στ = Iα</text><text x="330" y="160" class="sm">(เทียบ ΣF = ma)</text>' +
    '</svg>',

  'c8-inertia':
    '<svg viewBox="0 0 540 255" role="img" aria-label="โมเมนต์ความเฉื่อยของวงแหวน จานตัน และทรงกลมตัน มวลยิ่งอยู่ไกลแกน I ยิ่งมาก">' +
    /* ring */
    '<path class="k1" fill-rule="evenodd" d="M30 90A60 60 0 1 0 150 90A60 60 0 1 0 30 90ZM40 90A50 50 0 1 0 140 90A50 50 0 1 0 40 90Z"/>' +
    '<circle class="ln" cx="90" cy="90" r="60"/><circle class="ln th" cx="90" cy="90" r="50"/>' +
    '<path class="ln th" d="M90 90H150"/><circle class="dot" cx="90" cy="90" r="3"/><text x="112" y="83" class="sm">r</text>' +
    '<text x="90" y="182" text-anchor="middle" class="sm">วงแหวน</text><text x="90" y="208" text-anchor="middle">I = mr²</text>' +
    /* disc */
    '<circle class="k0 ln" cx="270" cy="90" r="60"/>' +
    '<path class="ln th" d="M270 90H330"/><circle class="dot" cx="270" cy="90" r="3"/><text x="292" y="83" class="sm">r</text>' +
    '<text x="270" y="182" text-anchor="middle" class="sm">จาน / ทรงกระบอกตัน</text><text x="270" y="208" text-anchor="middle">I = ½mr²</text>' +
    /* sphere */
    '<circle class="k3 ln" cx="450" cy="90" r="60"/><path class="ln th dash" d="M390 90A60 15 0 0 0 510 90"/>' +
    '<path class="ln th" d="M450 90H510"/><circle class="dot" cx="450" cy="90" r="3"/><text x="472" y="83" class="sm">r</text>' +
    '<text x="450" y="182" text-anchor="middle" class="sm">ทรงกลมตัน</text><text x="450" y="208" text-anchor="middle">I = (2/5)mr²</text>' +
    '<text x="270" y="245" text-anchor="middle" class="sm">มวลอยู่ไกลแกน → I มาก → หมุนยาก (กลิ้งลงพื้นเอียงถึงทีหลัง)</text>' +
    '</svg>',

  'c8-skater':
    '<svg viewBox="0 0 520 275" role="img" aria-label="นักสเก็ตกางแขน I มาก หมุนช้า หุบแขน I น้อย หมุนเร็ว เพราะโมเมนตัมเชิงมุมคงที่">' +
    '<text x="260" y="26" text-anchor="middle" class="big">I₁ω₁ = I₂ω₂</text>' +
    /* arms out */
    '<circle class="ln" cx="130" cy="62" r="13"/>' +
    '<path class="ln" d="M130 75V165M130 165L112 225M130 165L148 225M55 95H205"/>' +
    '<circle class="dot" cx="55" cy="95" r="4"/><circle class="dot" cx="205" cy="95" r="4"/>' +
    '<path class="ln c4 dash" d="M55 95A75 14 0 0 0 205 95"/><path class="fa4" d="M142 109l-12 -6v12z"/>' +
    '<text x="130" y="252" text-anchor="middle" class="sm">กางแขน: I มาก</text><text x="130" y="272" text-anchor="middle" class="tc4">ω น้อย (ช้า)</text>' +
    /* middle arrow */
    '<path class="ln" d="M240 140H276"/><path class="dot" d="M288 140l-12 -6v12z"/>' +
    /* arms in */
    '<circle class="ln" cx="390" cy="62" r="13"/>' +
    '<path class="ln" d="M390 75V165M390 165L372 225M390 165L408 225M390 95L370 112L388 122M390 95L410 112L392 122"/>' +
    '<path class="ln c4 dash" d="M364 112A26 6 0 0 0 416 112"/><path class="fa4" d="M400 118l-10 -5v10z"/>' +
    '<path class="ln th c4" d="M352 96A40 24 0 0 0 352 128M428 96A40 24 0 0 1 428 128"/>' +
    '<text x="390" y="252" text-anchor="middle" class="sm">หุบแขน: I น้อย</text><text x="390" y="272" text-anchor="middle" class="tc4">ω มาก (เร็ว)</text>' +
    '</svg>',

  /* ---------- บทที่ 9 การเคลื่อนที่แบบซิมเปิลฮาร์มอนิก ---------- */
  'c9-spring':
    '<svg viewBox="0 0 540 330" role="img" aria-label="มวลติดสปริงที่ปลายสุด ความเร็วเป็นศูนย์ แรงมากสุดชี้เข้าจุดสมดุล ที่จุดสมดุลแรงเป็นศูนย์ ความเร็วมากสุด">' +
    '<path class="ln th dash" d="M280 25V295M190 40V295M370 40V295"/>' +
    /* row 1: s = -A */
    '<path class="ln" d="M40 45V90M40 90H400"/>' +
    '<polyline class="ln th" points="40,70 48,70 59.4,60 70.8,80 82.2,60 93.6,80 105,60 116.4,80 127.8,60 139.2,80 150.6,60 162,70 170,70"/>' +
    '<path class="k2 ln" d="M170 50H210V90H170Z"/>' +
    '<path class="ln thick c1" d="M190 38H250"/><path class="fa1" d="M262 38l-12 -6v12z"/><text x="226" y="28" class="tc1">F</text>' +
    '<text x="410" y="66" class="sm">v = 0</text><text x="410" y="86" class="sm">F, a มากสุด</text>' +
    /* row 2: s = 0 */
    '<path class="ln" d="M40 140V185M40 185H400"/>' +
    '<polyline class="ln th" points="40,165 48,165 68.4,155 88.8,175 109.2,155 129.6,175 150,155 170.4,175 190.8,155 211.2,175 231.6,155 252,165 260,165"/>' +
    '<path class="k2 ln" d="M260 145H300V185H260Z"/>' +
    '<path class="ln thick c4" d="M280 133H350"/><path class="fa4" d="M362 133l-12 -6v12z"/><text x="318" y="123" class="tc4">v</text>' +
    '<text x="410" y="161" class="sm">F = 0, a = 0</text><text x="410" y="181" class="sm">v มากสุด</text>' +
    /* row 3: s = +A */
    '<path class="ln" d="M40 235V280M40 280H400"/>' +
    '<polyline class="ln th" points="40,260 48,260 77.4,250 106.8,270 136.2,250 165.6,270 195,250 224.4,270 253.8,250 283.2,270 312.6,250 342,260 350,260"/>' +
    '<path class="k2 ln" d="M350 240H390V280H350Z"/>' +
    '<path class="ln thick c1" d="M370 228H310"/><path class="fa1" d="M298 228l12 -6v12z"/><text x="326" y="218" class="tc1">F</text>' +
    '<text x="410" y="256" class="sm">v = 0</text><text x="410" y="276" class="sm">F, a มากสุด</text>' +
    /* axis labels */
    '<text x="190" y="318" text-anchor="middle">−A</text><text x="280" y="318" text-anchor="middle">0</text><text x="370" y="318" text-anchor="middle">+A</text>' +
    '</svg>',

  'c9-graphs':
    '<svg viewBox="0 0 540 330" role="img" aria-label="กราฟการกระจัด ความเร็ว และความเร่งกับเวลา ความเร็วนำการกระจัด 90 องศา ความเร่งนำการกระจัด 180 องศา">' +
    '<path class="ln th dash" d="M195 22V295M290 22V295M385 22V295M480 22V295"/>' +
    '<path class="ln th" d="M100 60H505M100 160H505M100 260H505M100 22V295"/>' +
    '<path class="ln th" d="M95 30H105M95 130H105M95 230H105"/>' +
    '<polyline class="ln thick c4" points="100,60 115.8,52.2 131.7,45 147.5,38.8 163.3,34 179.2,31 195,30 210.8,31 226.7,34 242.5,38.8 258.3,45 274.2,52.2 290,60 305.8,67.8 321.7,75 337.5,81.2 353.3,86 369.2,89 385,90 400.8,89 416.7,86 432.5,81.2 448.3,75 464.2,67.8 480,60"/>' +
    '<polyline class="ln thick c3" points="100,130 115.8,131 131.7,134 147.5,138.8 163.3,145 179.2,152.2 195,160 210.8,167.8 226.7,175 242.5,181.2 258.3,186 274.2,189 290,190 305.8,189 321.7,186 337.5,181.2 353.3,175 369.2,167.8 385,160 400.8,152.2 416.7,145 432.5,138.8 448.3,134 464.2,131 480,130"/>' +
    '<polyline class="ln thick c1" points="100,260 115.8,267.8 131.7,275 147.5,281.2 163.3,286 179.2,289 195,290 210.8,289 226.7,286 242.5,281.2 258.3,275 274.2,267.8 290,260 305.8,252.2 321.7,245 337.5,238.8 353.3,234 369.2,231 385,230 400.8,231 416.7,234 432.5,238.8 448.3,245 464.2,252.2 480,260"/>' +
    '<text x="30" y="66" class="tc4">s</text><text x="30" y="166" class="tc3">v</text><text x="30" y="266" class="tc1">a</text>' +
    '<text x="90" y="35" text-anchor="end" class="sm">A</text><text x="90" y="135" text-anchor="end" class="sm">ωA</text><text x="90" y="235" text-anchor="end" class="sm">ω²A</text>' +
    '<text x="512" y="65" class="sm">t</text><text x="512" y="165" class="sm">t</text><text x="512" y="265" class="sm">t</text>' +
    '<text x="195" y="318" text-anchor="middle" class="sm">T/4</text><text x="290" y="318" text-anchor="middle" class="sm">T/2</text><text x="385" y="318" text-anchor="middle" class="sm">3T/4</text><text x="480" y="318" text-anchor="middle" class="sm">T</text>' +
    '</svg>',

  'c9-circle':
    '<svg viewBox="0 0 540 285" role="img" aria-label="เงาของวัตถุที่เคลื่อนที่เป็นวงกลมด้วย omega คงที่ เคลื่อนที่แบบซิมเปิลฮาร์มอนิก แอมพลิจูดเท่ากับรัศมี ได้กราฟ sin">' +
    '<circle class="ln" cx="120" cy="140" r="90"/><circle class="dot" cx="120" cy="140" r="3"/>' +
    '<path class="dot" d="M108 50l12 -6v12z"/><text x="84" y="38" class="sm">ω</text>' +
    '<path class="ln th" d="M120 140H210"/>' +
    '<path class="ln" d="M120 140L177.9 71.1"/>' +
    '<path class="ln th" d="M145 140A25 25 0 0 0 136.1 120.8"/><text x="150" y="134" class="sm">θ</text>' +
    '<text x="156" y="114" class="sm">r = A</text>' +
    /* screen / s axis */
    '<path class="ln th" d="M260 45V235M260 140H510"/><text x="516" y="145" class="sm">t</text>' +
    '<path class="ln th" d="M255 50H265M255 230H265"/>' +
    '<text x="252" y="55" text-anchor="end" class="sm">+A</text><text x="252" y="235" text-anchor="end" class="sm">−A</text>' +
    '<text x="260" y="32" text-anchor="middle" class="sm">ฉาก (เงา)</text>' +
    '<polyline class="ln thick c4" points="260,140 270,116.7 280,95 290,76.4 300,62.1 310,53.1 320,50 330,53.1 340,62.1 350,76.4 360,95 370,116.7 380,140 390,163.3 400,185 410,203.6 420,217.9 430,226.9 440,230 450,226.9 460,217.9 470,203.6 480,185 490,163.3 500,140"/>' +
    '<path class="ln th dash" d="M186 71.1H293"/>' +
    '<circle class="k2 ln" cx="177.9" cy="71.1" r="8"/><circle class="k1 ln th" cx="260" cy="71.1" r="6"/><circle class="dot" cx="293.3" cy="71.1" r="4"/>' +
    '<text x="270" y="275" text-anchor="middle">เงา: s = A sin ωt</text>' +
    '</svg>',

  'c9-pendulum':
    '<svg viewBox="0 0 520 320" role="img" aria-label="ลูกตุ้มอย่างง่าย ความยาวเชือก l แกว่งมุม theta แรงดึงกลับคือ mg sin theta คาบเท่ากับ 2 pi รากที่สองของ l หาร g">' +
    '<path class="ln th" d="M110 30H190"/><path class="ln th" d="M120 30l-8 -8M136 30l-8 -8M152 30l-8 -8M168 30l-8 -8M184 30l-8 -8"/>' +
    '<path class="ln th dash" d="M150 30V250M57 229.4A220 220 0 0 0 243 229.4"/>' +
    '<path class="ln" d="M150 30L243 229.4"/>' +
    '<path class="ln th" d="M150 70A40 40 0 0 0 166.9 66.3"/><text x="154" y="94" class="sm">θ</text>' +
    '<text x="206" y="126">l</text>' +
    '<path class="ln thick c3" d="M243 241V296"/><path class="fa3" d="M243 308l-6 -12h12z"/>' +
    '<path class="ln thick c1" d="M243 229.4L193.2 252.7"/><path class="fa1" d="M182.3 257.7L195.7 258.1L190.7 247.3Z"/>' +
    '<circle class="k2 ln" cx="243" cy="229.4" r="11"/>' +
    '<text x="253" y="302" class="tc3">mg</text><text x="176" y="282" text-anchor="end" class="tc1">mg sinθ</text>' +
    /* formulas */
    '<text x="320" y="80" class="sm">แรงดึงกลับ = mg sinθ</text>' +
    '<text x="320" y="122" class="big">T = 2π√(l/g)</text><text x="320" y="156">ω = √(g/l)</text>' +
    '<text x="320" y="196" class="sm">ไม่ขึ้นกับมวลลูกตุ้ม</text>' +
    '</svg>'
});



window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  /* four basic shapes under a v–t graph */
  'area-shapes':
    '<svg viewBox="0 0 520 420" role="img" aria-label="พื้นที่ใต้กราฟ v–t: สี่เหลี่ยม สามเหลี่ยม คางหมู และพื้นที่เหนือกับใต้แกน">' +
    '<path class="ln th dash" d="M260 10V410M10 210H510"/>' +
    /* rectangle */
    '<path class="k0" d="M50 80H190V160H50Z"/><path class="ln th" d="M50 160H235M50 160V30"/><path class="ln thick" d="M50 80H190"/>' +
    '<text x="34" y="30" class="sm">v</text><text x="238" y="164" class="sm">t</text><text x="30" y="84" class="sm">10</text><text x="186" y="178" class="sm">5</text>' +
    '<text x="84" y="125" class="sm">10 × 5 = 50</text><text x="92" y="200" class="sm">① สี่เหลี่ยม</text>' +
    /* triangle */
    '<path class="k1" d="M310 160L450 50V160Z"/><path class="ln th" d="M310 160H495M310 160V30"/><path class="ln thick" d="M310 160L450 50"/><path class="ln th dash" d="M310 50H450"/>' +
    '<text x="294" y="30" class="sm">v</text><text x="498" y="164" class="sm">t</text><text x="290" y="54" class="sm">20</text><text x="446" y="178" class="sm">4</text>' +
    '<text x="372" y="140" class="sm">½×4×20 = 40</text><text x="350" y="200" class="sm">② สามเหลี่ยม</text>' +
    /* trapezoid */
    '<path class="k2" d="M50 320L190 270V370H50Z"/><path class="ln th" d="M50 370H235M50 370V240"/><path class="ln thick" d="M50 320L190 270"/>' +
    '<text x="34" y="240" class="sm">v</text><text x="238" y="374" class="sm">t</text><text x="30" y="324" class="sm">10</text><text x="196" y="274" class="sm">20</text><text x="186" y="388" class="sm">6</text>' +
    '<text x="66" y="350" class="sm">½(10+20)×6 = 90</text><text x="92" y="408" class="sm">③ คางหมู</text>' +
    /* above and below the axis */
    '<path class="k0" d="M310 270L380 320H310Z"/><path class="k1" d="M380 320L450 370V320Z"/><path class="ln th" d="M310 320H495M310 380V240"/><path class="ln thick" d="M310 270L450 370"/>' +
    '<text x="294" y="240" class="sm">v</text><text x="498" y="324" class="sm">t</text><text x="290" y="274" class="sm">10</text><text x="284" y="374" class="sm">−10</text><text x="446" y="312" class="sm">4</text>' +
    '<text x="322" y="310" class="sm">+10</text><text x="416" y="340" class="sm">−10</text><text x="340" y="408" class="sm">④ เหนือ / ใต้แกน</text>' +
    '</svg>',
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  /* ===== trigonometry, chapter 0 ===== */
  'trig-sides':
    '<svg viewBox="0 0 520 250" role="img" aria-label="สามเหลี่ยมมุมฉาก: ด้านข้ามอยู่ตรงข้ามมุม θ ด้านชิดติดมุม θ ด้านฉากคือด้านยาวสุด">' +
    '<path class="k0" d="M70 200H390V50Z"/><path class="ln" d="M70 200H390V50Z"/><path class="ln th" d="M372 200V182H390"/>' +
    '<path class="ln thick c0" d="M126 200A56 56 0 0 0 120.7 176.2"/><text x="136" y="192">θ</text>' +
    '<text x="190" y="108">ฉาก</text><text x="400" y="130">ข้าม</text><text x="212" y="224">ชิด</text>' +
    '<text x="70" y="30" class="sm">sin = ข้าม/ฉาก · cos = ชิด/ฉาก · tan = ข้าม/ชิด</text>' +
    '</svg>',
  'trig-special':
    '<svg viewBox="0 0 540 230" role="img" aria-label="สามเหลี่ยม 30-60-90 ด้าน 1, รากสาม, 2 สามเหลี่ยม 37-53-90 ด้าน 3, 4, 5 และ 45-45-90 ด้าน 1, 1, รากสอง">' +
    '<path class="k1" d="M30 170H160V95Z"/><path class="ln" d="M30 170H160V95Z"/><text x="56" y="166" class="sm">30°</text><text x="130" y="122" class="sm">60°</text><text x="166" y="138" class="sm">1</text><text x="86" y="188" class="sm">√3</text><text x="80" y="124" class="sm">2</text>' +
    '<path class="k2" d="M210 170H338V74Z"/><path class="ln" d="M210 170H338V74Z"/><text x="236" y="166" class="sm">37°</text><text x="308" y="106" class="sm">53°</text><text x="344" y="128" class="sm">3</text><text x="272" y="188" class="sm">4</text><text x="260" y="114" class="sm">5</text>' +
    '<path class="k0" d="M392 170H492V70Z"/><path class="ln" d="M392 170H492V70Z"/><text x="414" y="166" class="sm">45°</text><text x="466" y="106" class="sm">45°</text><text x="498" y="124" class="sm">1</text><text x="440" y="188" class="sm">1</text><text x="422" y="112" class="sm">√2</text>' +
    '<text x="30" y="30" class="sm">ด้านที่สั้นสุดอยู่ตรงข้ามมุมเล็กสุดเสมอ</text>' +
    '</svg>',
  'trig-circle':
    '<svg viewBox="0 0 520 330" role="img" aria-label="วงกลมหนึ่งหน่วย จุดคือ cos และ sin ควอดรันต์ 1 บวกทุกตัว 2 sin บวก 3 tan บวก 4 cos บวก">' +
    '<circle class="ln" cx="260" cy="165" r="120"/><path class="ln th" d="M110 165H410M260 315V15"/>' +
    '<path class="ln thick c0" d="M260 165L356 93"/><path class="ln th dash" d="M356 93V165"/><circle class="k1 ln th" cx="356" cy="93" r="6"/>' +
    '<text x="366" y="86">(cos θ, sin θ)</text><text x="288" y="160" class="sm">θ</text>' +
    '<text x="388" y="184" class="sm">0°</text><text x="268" y="38" class="sm">90°</text><text x="112" y="184" class="sm">180°</text><text x="268" y="305" class="sm">270°</text>' +
    '<text x="286" y="125" class="sm">Q1 All</text><text x="178" y="125" class="sm">Q2 Sin</text><text x="178" y="222" class="sm">Q3 Tan</text><text x="286" y="222" class="sm">Q4 Cos</text>' +
    '</svg>',
  'trig-wave':
    '<svg viewBox="0 0 540 230" role="img" aria-label="กราฟ sin เริ่มที่ 0 กราฟ cos เริ่มที่ 1 ทั้งสองแกว่งระหว่างลบหนึ่งถึงหนึ่ง">' +
    '<path class="ln th" d="M50 115H500M50 200V25"/><path class="ln th dash" d="M50 45H490M50 185H490"/>' +
    '<path class="ln thick c0" d="M50 115C85 57 110 45 160 45S235 75 270 115S330 185 380 185S455 157 490 115"/>' +
    '<path class="ln thick c1" d="M50 45C100 45 125 75 160 115S220 185 270 185S345 157 380 115S440 45 490 45"/>' +
    '<text x="28" y="49" class="sm">1</text><text x="22" y="189" class="sm">−1</text><text x="150" y="212" class="sm">90°</text><text x="256" y="212" class="sm">180°</text><text x="366" y="212" class="sm">270°</text><text x="476" y="212" class="sm">360°</text>' +
    '<text x="150" y="30" class="sm">sin θ</text><text x="440" y="30" class="sm">cos θ</text>' +
    '</svg>',
});

window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
  /* one triangle for each of the five sin/cos/tan calculations */
  'trig-calc':
    '<svg viewBox="0 0 520 540" role="img" aria-label="สามเหลี่ยมของตัวอย่างคำนวณ 1 ถึง 5 พร้อมความยาวด้านและมุม">' +
    '<path class="ln th dash" d="M260 10V360M10 180H510M10 360H510"/>' +
    /* 1 */
    '<path class="k0" d="M40 140H190V30Z"/><path class="ln" d="M40 140H190V30Z"/><path class="ln th" d="M176 140V126H190"/><text x="70" y="135">θ</text><text x="196" y="92">3</text><text x="112" y="160">4</text><text x="100" y="76">5</text><text x="20" y="28">①</text>' +
    /* 2 */
    '<path class="k1" d="M300 140H450V30Z"/><path class="ln" d="M300 140H450V30Z"/><path class="ln th" d="M436 140V126H450"/><text x="414" y="70">53°</text><text x="456" y="92">3</text><text x="372" y="160">4</text><text x="360" y="76">5</text><text x="280" y="28">②</text>' +
    /* 3 */
    '<path class="k2" d="M30 320H198V250Z"/><path class="ln" d="M30 320H198V250Z"/><path class="ln th" d="M184 320V306H198"/><text x="66" y="315">θ</text><text x="204" y="292">5</text><text x="108" y="340">12</text><text x="96" y="274">?</text><text x="20" y="208">③</text>' +
    /* 4 */
    '<path class="k0" d="M300 320H456V230Z"/><path class="ln" d="M300 320H456V230Z"/><path class="ln th" d="M442 320V306H456"/><text x="336" y="315">30°</text><text x="464" y="280">?</text><text x="372" y="340">?</text><text x="356" y="264">20</text><text x="280" y="208">④</text>' +
    /* 5 */
    '<path class="k1" d="M160 500H320V380Z"/><path class="ln" d="M160 500H320V380Z"/><path class="ln th" d="M306 500V486H320"/><text x="196" y="495">37°</text><text x="328" y="446">?</text><text x="236" y="522">8</text><text x="130" y="390">⑤</text>' +
    '</svg>',
});

(function () {
  const svg = (w, h, label, body) => '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">' + body + '</svg>';
  const t = (x, y, s, sm) => '<text x="' + x + '" y="' + y + '"' + (sm === false ? '' : ' class="sm"') + '>' + s + '</text>';
  const p = (d, c) => '<path class="ln ' + (c || '') + '" d="' + d + '"/>';
  /* arrow from (x1,y1) to (x2,y2) */
  const arrow = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), h = (k) => (x2 - 11 * Math.cos(a + k)).toFixed(1) + ' ' + (y2 - 11 * Math.sin(a + k)).toFixed(1); return p('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + h(0.45) + 'L' + x2 + ' ' + y2 + 'L' + h(-0.45), 'thick ' + (c || '')); };
  const car = (x, y, k) => '<path class="' + (k || 'k0') + ' ln th" d="M' + x + ' ' + y + 'h56v-14h-12l-8-12h-22l-6 12h-8z"/><circle class="dot" cx="' + (x + 13) + '" cy="' + (y + 2) + '" r="6"/><circle class="dot" cx="' + (x + 43) + '" cy="' + (y + 2) + '" r="6"/>';
  const axes = (x, y, w, h, ylab) => p('M' + x + ' ' + y + 'h' + w + 'M' + x + ' ' + (y + 4) + 'v' + (-h - 4), 'th') + t(x - 16, y - h + 4, ylab) + t(x + w + 4, y + 4, 't');

  window.MS_FIGS = Object.assign(window.MS_FIGS || {}, {
    'c1-avg': svg(520, 190, 'อัตราเร็วเฉลี่ย: ปั่น 60 เมตรใช้ 10 วินาที เดิน 60 เมตรใช้ 30 วินาที รวม 120 เมตร 40 วินาที',
      p('M40 100H480', 'th') + p('M40 90v20M260 90v20M480 90v20', 'th') + arrow(44, 72, 254, 72, 'c0') + arrow(264, 72, 474, 72, 'c1') +
      t(96, 56, 'ปั่น 60 m · 6 m/s') + t(318, 56, 'เดิน 60 m · 2 m/s') + t(122, 122, 'ใช้ 10 s') + t(346, 122, 'ใช้ 30 s') +
      t(128, 165, 'เฉลี่ย = 120 m ÷ 40 s = 3 m/s (ไม่ใช่ 4)')),
    'c1-accel': svg(520, 230, 'รถเร่งขึ้น ความเร่งทิศเดียวกับความเร็ว รถช้าลง ความเร่งทิศตรงข้าม',
      car(50, 80) + arrow(116, 70, 236, 70, 'c0') + t(160, 58, 'v') + arrow(116, 92, 196, 92, 'c1') + t(204, 97, 'a') + t(300, 75, 'เร็วขึ้น: a ไปทางเดียวกับ v') +
      p('M20 116H500', 'th dash') +
      car(50, 185, 'k1') + arrow(116, 175, 236, 175, 'c0') + t(160, 163, 'v') + arrow(196, 197, 116, 197, 'c1') + t(204, 202, 'a') + t(300, 180, 'ช้าลง: a สวนทางกับ v')),
    'c1-sign': svg(520, 170, 'แกนเครื่องหมาย ไปทางขวาเป็นบวก ไปทางซ้ายเป็นลบ',
      p('M30 90H490', 'th') + p('M260 80v20M140 84v12M380 84v12', 'th') + t(254, 118, '0') + t(128, 118, '−10') + t(370, 118, '+10') +
      arrow(268, 60, 400, 60, 'c0') + t(290, 42, 'v = +5 (ไปขวา)') + arrow(252, 60, 120, 60, 'c1') + t(116, 42, 'v = −5 (ไปซ้าย)') + t(150, 150, 'เลือกขวาเป็น + แล้วซ้ายต้องเป็น −')),
    'c1-graphs': svg(540, 200, 'กราฟ s-t v-t a-t ของการเคลื่อนที่ด้วยความเร่งคงที่',
      axes(30, 160, 120, 120, 's') + p('M30 160Q100 156 140 50', 'thick c0') + axes(215, 160, 120, 120, 'v') + p('M215 160L320 60', 'thick c1') + axes(400, 160, 110, 120, 'a') + p('M400 100H500', 'thick c0') +
      t(48, 186, 's–t: โค้งหงาย') + t(234, 186, 'v–t: ตรงเอียง') + t(424, 186, 'a–t: ราบ') + t(150, 20, 'ออกตัวจากหยุดนิ่ง เร่งคงที่')),
    'c1-throw': svg(520, 300, 'โยนขึ้น ความเร็วลดลงจนเป็นศูนย์ที่จุดสูงสุด แล้วตกลงเร็วขึ้น ความเร่ง g ชี้ลงตลอด',
      p('M30 270H490', 'th') + '<circle class="k0 ln th" cx="150" cy="255" r="9"/><circle class="k0 ln th" cx="150" cy="150" r="9"/><circle class="k1 ln th" cx="240" cy="55" r="9"/><circle class="k2 ln th" cx="330" cy="150" r="9"/><circle class="k2 ln th" cx="330" cy="255" r="9"/>' +
      arrow(150, 240, 150, 175, 'c0') + arrow(150, 135, 150, 100, 'c0') + arrow(330, 165, 330, 200, 'c0') + arrow(350, 225, 350, 270, 'c0') +
      t(60, 215, 'ขึ้น: v มาก') + t(84, 122, 'v ลด') + t(212, 34, 'สูงสุด v = 0') + t(344, 184, 'ลง: v เพิ่ม') +
      arrow(462, 80, 462, 150, 'c1') + t(474, 118, 'g') + t(430, 174, 'g ลงตลอด')),
    'c1-river': svg(520, 260, 'เรือข้ามแม่น้ำ ความเร็วเรือ 4 กระแสน้ำ 3 รวมกันได้ 5',
      '<path class="k2" d="M20 40H500V210H20Z"/>' + p('M20 40H500M20 210H500') + arrow(130, 205, 130, 55, 'c0') + arrow(130, 55, 243, 55, 'c1') + arrow(130, 205, 243, 58) +
      t(46, 135, 'เรือ 4 m/s') + t(150, 80, 'น้ำ 3 m/s') + t(206, 148, 'รวม 5 m/s') + t(300, 130, '√(4² + 3²) = 5') + t(200, 240, 'ฝั่งเริ่มต้น')),
  });
})();
