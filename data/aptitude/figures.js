/* ความถนัด - รูปประกอบ SVG (เรียกด้วยบรรทัด 'fig: ชื่อ') */
(function () {
  const plane = (x, y, rot, dot, bar) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path class="ap-w" d="M-5,-8 L-46,12 L-46,19 L-5,11Z M5,-8 L46,12 L46,19 L5,11Z M-4,30 L-19,40 L-19,45 L-4,41Z M4,30 L19,40 L19,45 L4,41Z"/>' +
    '<path class="ap-b" d="M0,-48 C5,-43 6,-33 6,-20 L6,28 C6,36 3,43 0,47 C-3,43 -6,36 -6,28 L-6,-20 C-6,-33 -5,-43 0,-48Z"/><circle class="ap-dot" cx="' + dot * 38 + '" cy="13" r="6"/><rect class="ap-bar" x="' + (bar > 0 ? 7 : -19) + '" y="37" width="12" height="6" rx="1"/></g>';
  const adi = (x, id, bank, pitch) => '<g transform="translate(' + x + ' 82)"><clipPath id="' + id + '"><circle r="62"/></clipPath><g clip-path="url(#' + id + ')"><g transform="rotate(' + bank + ') translate(0 ' + pitch + ')"><rect x="-110" y="-160" width="220" height="160" fill="#3E8EDB"/><rect x="-110" width="220" height="160" fill="#8A5A33"/><path d="M-110 0H110" stroke="#fff" stroke-width="2.5"/></g></g>' +
    '<circle r="62" fill="none" stroke="#26282E" stroke-width="6"/><path d="M-40 0h24l7 8M40 0h-24l-7 8" fill="none" stroke="#FFD21F" stroke-width="5"/><circle r="3" fill="#FFD21F"/></g>';
  const cells = (list, x, y, cls) => list.map((c) => '<rect class="' + cls + '" x="' + (x + c[1] * 30 + 1) + '" y="' + (y + c[0] * 30 + 1) + '" width="28" height="28" rx="4"/>').join('');
  const gap = [[0, 3], [1, 1], [1, 2], [1, 3], [2, 1], [3, 1]], inGap = gap.map(String), full = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!inGap.includes(r + ',' + c)) full.push([r, c]);
  const turned = gap.map((c) => [c[1], 3 - c[0]]).map((c) => [c[0] - 1, c[1]]);   // the gap turned 90 degrees clockwise
  Object.assign(window.MS_FIGS, {
    'apt-rot': '<svg viewBox="0 0 420 150" role="img" aria-label="ต้นแบบ ภาพหมุน และภาพกลับด้านของเครื่องบิน">' + plane(70, 60, 0, -1, 1) + plane(210, 60, 90, -1, 1) + plane(350, 60, 0, 1, -1) +
      '<text x="70" y="140" text-anchor="middle">ต้นแบบ</text><text x="210" y="140" text-anchor="middle">หมุน ใช้ได้</text><text x="350" y="140" text-anchor="middle">กลับด้าน ใช้ไม่ได้</text></svg>',
    'apt-jig': '<svg viewBox="0 0 360 170" role="img" aria-label="ช่องว่างบนกระดานและชิ้นส่วนที่พอดี"><g class="apt-board">' + cells(full, 20, 10, 'ap-full') + cells(gap, 20, 10, 'ap-gap') + '</g><g class="apt-shape">' + cells(turned, 210, 25, 'ap-cell') + '</g><text x="80" y="158" text-anchor="middle">ช่องว่าง</text><text x="270" y="158" text-anchor="middle">ชิ้นที่พอดี</text></svg>',
    'apt-adi': '<svg viewBox="0 0 380 185" role="img" aria-label="หน้าปัดเอียงซ้าย 30 องศา และหน้าปัดหัวขึ้น">' + adi(95, 'fadi1', 30, 0) + adi(285, 'fadi2', 0, 24) + '<text x="95" y="175" text-anchor="middle">เอียงซ้าย 30°</text><text x="285" y="175" text-anchor="middle">หัวขึ้น</text></svg>',
    'apt-scan': '<svg viewBox="0 0 400 190" role="img" aria-label="ลำดับการกวาดสายตา ไฟเตือน มาตรวัด เลขคณิต"><rect class="ln k1" x="140" y="10" width="120" height="44" rx="10"/><text x="200" y="38" text-anchor="middle">1 ไฟเตือน</text><rect class="ln k2" x="265" y="130" width="120" height="44" rx="10"/><text x="325" y="158" text-anchor="middle">2 มาตรวัด</text><rect class="ln k3" x="15" y="130" width="120" height="44" rx="10"/><text x="75" y="158" text-anchor="middle">3 เลขคณิต</text>' +
      '<path class="ln" d="M268 48Q318 70 324 120M317 111l7 10 7-10M258 158H144M153 151l-10 7 10 7M76 122Q82 70 132 48M121 46l12 2-6 10"/></svg>'
  });
})();
