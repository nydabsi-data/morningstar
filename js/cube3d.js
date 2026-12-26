/* ภาพ 3 มิติแบบเล่นได้ของบท "กล่อง ลูกเต๋า ลูกบาศก์" ('cube3d: fold' ใน data/aptitude/lessons.js)
   แต่ละฉากเป็นลำดับ step: { d: วินาที, c: คำอธิบาย, f(k) -> ภาพที่ k = 0..1 } วาดเป็น SVG ไม่ใช้ไลบรารี
   แกน: x = ขวา, y = บน, z = เข้าหาผู้ดู ; yaw 45 = เห็นหน้า (ซ้ายล่าง) บน และขวา เหมือนภาพโจทย์ */
(function () {
  const EN = () => document.documentElement.lang === 'en', L = (t, e) => EN() ? e : t;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const rot = (v, ax, deg) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), [x, y, z] = v; return ax === 'x' ? [x, y * c - z * s, y * s + z * c] : ax === 'y' ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z]; };
  const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
  const DIRS = [['ขวา', 1, 0, 0], ['ซ้าย', -1, 0, 0], ['บน', 0, 1, 0], ['ล่าง', 0, -1, 0], ['หน้า', 0, 0, 1], ['หลัง', 0, 0, -1]];
  const side = (n) => DIRS.find((d) => dot(d.slice(1), n) > 0.9)[0];

  /* ---------- drawing ---------- */
  // six faces of a box: o = top-left corner seen from outside, u = right, v = down
  const boxFaces = (b) => { const [x, y, z, w, h, d] = b, X = x + w, Y = y + h, Z = z + d; return [
    { o: [x, Y, Z], u: [w, 0, 0], v: [0, -h, 0], n: [0, 0, 1] }, { o: [X, Y, Z], u: [0, 0, -d], v: [0, -h, 0], n: [1, 0, 0] }, { o: [x, Y, z], u: [w, 0, 0], v: [0, 0, d], n: [0, 1, 0] },
    { o: [X, Y, z], u: [-w, 0, 0], v: [0, -h, 0], n: [0, 0, -1] }, { o: [x, Y, z], u: [0, 0, d], v: [0, -h, 0], n: [-1, 0, 0] }, { o: [x, y, Z], u: [w, 0, 0], v: [0, 0, -d], n: [0, -1, 0] }]; };
  // back-to-front order of separate axis-aligned boxes: B may cover A unless some axis puts A in front
  function order(bs, cam) {
    const covers = (B, A) => { for (let i = 0; i < 3; i++) { if (cam[i] > 1e-6 && B[i] + B[i + 3] <= A[i] + 1e-6) return false; if (cam[i] < -1e-6 && A[i] + A[i + 3] <= B[i] + 1e-6) return false; } return true; };
    const left = bs.slice(), out = [], mid = (b) => cam[0] * (b[0] + b[3] / 2) + cam[1] * (b[1] + b[4] / 2) + cam[2] * (b[2] + b[5] / 2);
    left.sort((p, q) => mid(p.b) - mid(q.b));
    while (left.length) { let i = left.findIndex((p) => !left.some((q) => q !== p && covers(p.b, q.b) && !covers(q.b, p.b))); if (i < 0) i = 0; out.push(left.splice(i, 1)[0]); }
    return out;
  }
  const PAT = {                                   // pictures printed on a face (100 x 100)
    plus: '<path class="c3-m" d="M50 22V78M22 50H78"/>', half: '<path class="c3-p" d="M0 0H100L0 100Z"/>', arrow: '<path class="c3-m" d="M50 80V22M28 44L50 20L72 44"/>', bar: '<path class="c3-p" d="M0 66H100V100H0Z"/>', dot: '<circle class="c3-p" cx="50" cy="50" r="22"/>', tri: '<path class="c3-p" d="M0 100L50 0L100 100Z"/>',
    none: '' };
  const PIP = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 24], [28, 50], [28, 76], [72, 24], [72, 50], [72, 76]] };
  Object.keys(PIP).forEach((k) => { PAT['d' + k] = PIP[k].map((p) => '<circle class="c3-pip" cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>').join(''); });
  const FILL = { a: '--c5', b: '--c2', c: '--c4', d: '--c6', e: '--c1' };
  function draw(sc, yaw, pitch, W, H) {
    const a = yaw * Math.PI / 180, p = pitch * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a), sp = Math.sin(p), cp = Math.cos(p), cam = [sa * cp, sp, ca * cp], S = sc.s, c0 = sc.at || [0, 0, 0];
    const pv = (v) => { const d = v[0] * sa + v[2] * ca; return [(v[0] * ca - v[2] * sa) * S, -(v[1] * cp - d * sp) * S]; };
    const pt = (v) => { const q = pv([v[0] - c0[0], v[1] - c0[1], v[2] - c0[2]]); return [q[0] + W / 2, q[1] + H / 2]; }, r = (x) => x.toFixed(2);
    const face = (f) => {
      const o = pt(f.o), u = pv(f.u), v = pv(f.v), front = dot(f.n, cam) > 1e-4;
      if (!front && !f.two) return '';
      const lit = 0.5 + 0.5 * (f.n[1] * 0.75 - f.n[0] * 0.45 + f.n[2] * 0.2), k = front ? Math.round(mix(74, 20, Math.min(1, Math.max(0, lit)))) : 12, col = FILL[f.c || 'a'];
      const pts = [o, [o[0] + u[0], o[1] + u[1]], [o[0] + u[0] + v[0], o[1] + u[1] + v[1]], [o[0] + v[0], o[1] + v[1]]].map((q) => r(q[0]) + ',' + r(q[1])).join(' ');
      let s = '<polygon class="c3-f" style="fill:color-mix(in srgb,var(' + col + ') ' + k + '%,var(--card))' + (f.g ? ';opacity:' + f.g : '') + '" points="' + pts + '"/>';
      if (front && (f.t || f.m)) s += '<g transform="matrix(' + [u[0] / 100, u[1] / 100, v[0] / 100, v[1] / 100, o[0], o[1]].map((x) => x.toFixed(4)).join(' ') + ')">' + (f.m ? PAT[f.m] : '<text x="50" y="68">' + f.t + '</text>') + '</g>';
      return s;
    };
    let s = (sc.floor || []).map((f) => '<polygon class="c3-fl" points="' + [f, add(f, [1, 0, 0]), add(f, [1, 0, 1]), add(f, [0, 0, 1])].map((q) => pt(q).map(r).join(',')).join(' ') + '"/>').join('');
    if (sc.faces) s += sc.faces.map((f) => ({ f, z: dot(add(f.o, mul(add(f.u, f.v), 0.5)), cam) })).sort((x, y) => x.z - y.z).map((x) => face(x.f)).join('');
    if (sc.boxes) s += order(sc.boxes, cam).map((b) => boxFaces(b.b).map((f, i) => face(Object.assign(f, { c: b.c, g: b.g, t: b.t && b.t[i] }))).join('')).join('');
    return s;
  }

  /* ---------- scenes ---------- */
  /* 1. folding a net */
  const NET = [
    { n: 'กากบาท', s: '.#..,####,.#..', root: 2 }, { n: 'ตัว Z', s: '#...,####,...#', root: 2 }, { n: 'ขั้นบันได', s: '##..,.##.,..##', root: 2 },
    { n: 'มีลาย', s: '.#..,####,.#..', root: 2, m: ['bar', 'dot', 'arrow', 'half', 'none', 'tri'] }];
  function netCells(s) { const o = []; s.split(',').forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') o.push([y, x]); })); return o; }
  function foldTree(cells, root) { const seen = { [root]: { p: -1, d: 0 } }, q = [root]; while (q.length) { const i = q.shift(); [[0, 1, 'R'], [0, -1, 'L'], [1, 0, 'D'], [-1, 0, 'U']].forEach((e) => { const j = cells.findIndex((c) => c[0] === cells[i][0] + e[0] && c[1] === cells[i][1] + e[1]); if (j >= 0 && !(j in seen)) { seen[j] = { p: i, d: seen[i].d + 1, e: e[2] }; q.push(j); } }); } return seen; }
  function foldFaces(cells, root, ang) {          // ang(depth) = fold angle 0..90
    const T = foldTree(cells, root), F = { [root]: { o: [-0.5, 0.5, 0.5], u: [1, 0, 0], v: [0, -1, 0], n: [0, 0, 1] } };
    Object.keys(T).map(Number).sort((a, b) => T[a].d - T[b].d).forEach((i) => { const t = T[i]; if (t.p < 0) return; const f = F[t.p], r = ang(t.d) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), e = { R: f.u, L: mul(f.u, -1), D: f.v, U: mul(f.v, -1) }[t.e], e2 = add(mul(e, c), mul(f.n, -s)), n = add(mul(f.n, c), mul(e, s));
      F[i] = t.e === 'R' ? { o: add(f.o, f.u), u: e2, v: f.v, n } : t.e === 'L' ? { o: add(f.o, e2), u: mul(e2, -1), v: f.v, n } : t.e === 'D' ? { o: add(f.o, f.v), u: f.u, v: e2, n } : { o: add(f.o, e2), u: f.u, v: mul(e2, -1), n }; });
    return cells.map((_, i) => F[i]);
  }
  function fold(N) {
    const cells = netCells(N.s), T = foldTree(cells, N.root), max = Math.max(...Object.values(T).map((t) => t.d)), LB = 'ABCDEF', end = foldFaces(cells, N.root, () => 90), opp = end.map((f) => end.findIndex((g) => dot(f.n, g.n) < -0.9)), pair = [], col = 'bcd';
    end.forEach((_, i) => { if (!pair.some((p) => p.includes(i))) pair.push([i, opp[i]]); });
    const pic = (lv, k, o) => { o = o || {}; const fs = foldFaces(cells, N.root, (d) => d < lv ? 90 : d === lv ? 90 * k : 0), mid = mul(fs.reduce((s, f) => add(s, add(f.o, mul(add(f.u, f.v), 0.5))), [0, 0, 0]), 1 / 6);
      return { s: o.z === undefined ? mix(62, 92, Math.min(1, (lv - 1 + k) / max)) : mix(62, 92, o.z), at: mid, yaw: o.y === undefined ? 20 : o.y, pitch: o.p === undefined ? 16 : o.p, faces: fs.map((f, i) => Object.assign(f, { o: add(f.o, mul(f.n, o.x || 0)), two: true, t: N.m ? '' : LB[i], m: N.m && N.m[i], c: o.pair ? col[pair.findIndex((p) => p.includes(i))] : i === N.root ? 'b' : 'a' })) }; };
    const at = (d) => Object.keys(T).filter((i) => T[i].d === d).map((i) => LB[i]).join(', '), S = [{ d: 2.5, c: 'กล่องที่คลี่อยู่ ด้านที่เห็นคือด้านนอก เลือกหน้า ' + LB[N.root] + ' (สีเหลือง) เป็นหน้าหลัก แล้วให้มันอยู่นิ่ง', f: () => pic(1, 0) }];
    for (let d = 1; d <= max; d++) S.push({ d: 2.6, c: d === 1 ? 'พับหน้าที่ติดกับ ' + LB[N.root] + ' ไปข้างหลัง 90° ก่อน: ' + at(1) : 'พับหน้าถัดไปอีก 90°: ' + at(d), f: (k) => pic(d, k) });
    if (N.m) S[0].c = 'หน้าที่เป็นลูกศร (สีเหลือง) อยู่นิ่ง จำว่าลูกศรชี้ไปหาหน้าแถบทึบ';
    S.slice(1).forEach((x, i) => { if (N.m) x.c = ['พับสี่หน้าที่ติดกับลูกศรไปข้างหลัง สังเกตว่าลายที่ติดกันยังติดกันตรงรอยพับเดิม', 'พับหน้าสุดท้ายปิดด้านหลัง'][i] || ''; });
    S.push({ d: 2.2, c: N.m ? 'หมุนมาดูมุม: ลูกศรชี้ขึ้นหาแถบทึบเหมือนเดิม และด้านขวาคือหน้าครึ่งทึบ ตัวเลือกที่ลูกศรชี้ไปทางอื่นผิดทันที' : 'หมุนมาดูมุมแบบที่โจทย์วาด เห็นได้ครั้งละ 3 หน้า', f: (k) => pic(9, 1, { y: mix(20, 45, k), p: mix(16, 30, k), z: k }) });
    S.push(N.m ? { d: 5, c: 'หมุนดูรอบกล่อง แถบทึบอยู่ชิดขอบที่ติดกับหน้าลูกศรเสมอ ไม่ว่าจะหมุนกล่องไปทางใด', f: (k) => pic(9, 1, { y: 45 + 360 * k, p: 30, z: 1 }) }
      : { d: 3, c: 'แยกหน้าออกจากกัน คู่สีเดียวกันคือหน้าตรงข้าม: ' + pair.map((p) => LB[p[0]] + '–' + LB[p[1]]).join(' · ') + ' สองหน้านี้ไม่มีทางเห็นพร้อมกันบนกล่องจริง', f: (k) => pic(9, 1, { y: mix(45, 62, k), p: 30, z: 1 - k * 0.7, x: 0.7 * k, pair: true }) });
    return S;
  }
  /* 2. rolling a die, 3. turning a marked cube */
  const unit = (R, c, mk) => { const base = boxFaces([-0.5, -0.5, -0.5, 1, 1, 1]); return base.map((f, i) => Object.assign({ o: add(R(f.o), c), u: R(f.u), v: R(f.v), n: R(f.n) }, mk(i))); };
  const MV = { R: ['ขวา', 'z', -90, 1, 0], L: ['ซ้าย', 'z', 90, -1, 0], B: ['ไปข้างหลัง', 'x', -90, 0, -1], F: ['เข้าหาตัว', 'x', 90, 0, 1], TR: ['Turn right', 'y', 90], TL: ['Turn left', 'y', -90], FR: ['Flip right', 'z', -90], FL: ['Flip left', 'z', 90], FW: ['Forwards', 'x', 90], BW: ['Backwards', 'x', -90] };
  const WHY = { R: 'หน้าซ้ายขึ้นมาอยู่บน หน้าบนลงไปอยู่ขวา หน้ากับหลังไม่เปลี่ยน', L: 'หน้าขวาขึ้นมาอยู่บน หน้าบนลงไปอยู่ซ้าย หน้ากับหลังไม่เปลี่ยน', B: 'หน้าที่หันเข้าหาตัวขึ้นมาอยู่บน หน้าบนไปอยู่หลัง ซ้ายกับขวาไม่เปลี่ยน', F: 'หน้าหลังขึ้นมาอยู่บน หน้าบนลงมาอยู่หน้า ซ้ายกับขวาไม่เปลี่ยน',
    TR: 'หมุนรอบแกนตั้ง: หน้าไปขวา ขวาไปหลัง บนล่างไม่เปลี่ยน', TL: 'หมุนรอบแกนตั้ง: ขวามาหน้า หน้าไปซ้าย บนล่างไม่เปลี่ยน', FR: 'พลิกไปทางขวา: บนไปขวา ซ้ายขึ้นบน หน้าหลังไม่เปลี่ยน', FL: 'พลิกไปทางซ้าย: บนไปซ้าย ขวาขึ้นบน หน้าหลังไม่เปลี่ยน', FW: 'คว่ำมาข้างหน้า: บนลงมาหน้า หน้าลงล่าง ซ้ายขวาไม่เปลี่ยน', BW: 'หงายไปข้างหลัง: หน้าขึ้นบน บนไปหลัง ซ้ายขวาไม่เปลี่ยน' };
  const PIPS = ['d2', 'd3', 'd1', 'd5', 'd4', 'd6'];   // front, right, top, back, left, bottom (opposite sides add up to 7)
  function motion(mv, die) {
    const S = [], hist = []; let c = [0, 0.5, 0];
    const mk = (i) => die ? { m: PIPS[i], c: 'a' } : { m: i === 0 ? 'plus' : 'none', c: i === 0 ? 'b' : 'a' };
    const R = (v) => hist.reduce((x, h) => rot(x, h[0], h[1]), v), path = [[0, 0]]; mv.forEach((m) => { if (die) { const l = path[path.length - 1]; path.push([l[0] + MV[m][3], l[1] + MV[m][4]]); } });
    const cx = (Math.min(...path.map((q) => q[0])) + Math.max(...path.map((q) => q[0]))) / 2, cz = (Math.min(...path.map((q) => q[1])) + Math.max(...path.map((q) => q[1]))) / 2, floor = die ? path.map((q) => [q[0] - 0.5, 0, q[1] - 0.5]) : [], base = { s: die ? 78 : 118, at: [cx, 0.45, cz], floor };
    const read = () => { const o = {}; unit(R, [0, 0, 0], mk).forEach((f) => { o[side(f.n)] = f.m; }); return die ? 'ตอนนี้ บน ' + o['บน'][1] + ' · หน้า ' + o['หน้า'][1] + ' · ขวา ' + o['ขวา'][1] : 'ตอนนี้เครื่องหมาย + อยู่ด้าน' + Object.keys(o).find((k) => o[k] === 'plus'); };
    const still = (h, at) => ({ faces: unit((v) => h.reduce((x, q) => rot(x, q[0], q[1]), v), at, mk) });
    { const at = c.slice(); S.push({ d: 2, c: 'เริ่มต้น ' + read().replace('ตอนนี้ ', '').replace('ตอนนี้', '') + (die ? ' (ด้านซ้ายล่างของภาพคือหน้าที่หันเข้าหาตัว)' : ' (ด้านซ้ายล่างของภาพคือ "หน้า")'), f: () => Object.assign({}, base, still([], at)) }); }
    mv.forEach((m, i) => {
      const M = MV[m], h = hist.slice(), at = c.slice(), piv = die ? add(at, [M[3] * 0.5, -0.5, M[4] * 0.5]) : at;
      hist.push([M[1], M[2]]); if (die) c = add(c, [M[3], 0, M[4]]);
      S.push({ d: 3.4, c: 'ครั้งที่ ' + (i + 1) + ' ' + (die ? 'กลิ้ง' : '') + M[0] + ': ' + WHY[m] + ' › ' + read(), f: (k) => { k = Math.min(1, k * 1.8); const t = (v) => rot(h.reduce((x, q) => rot(x, q[0], q[1]), v), M[1], M[2] * k), off = add(piv, rot(add(at, mul(piv, -1)), M[1], M[2] * k)); return Object.assign({}, base, { faces: unit(t, off, mk) }); } });
    });
    return S;
  }
  /* 4. counting, 5. views: towers h[row][col], row 0 at the back */
  const stack = (h, lift, style) => { const o = [], R = h.length, C = h[0].length; h.forEach((r, z) => r.forEach((n, x) => { for (let y = 0; y < n; y++) o.push(Object.assign({ b: [x - C / 2, y + (lift ? lift * y : 0), z - R / 2, 1, 1, 1] }, style ? style(x, y, z) : {})); })); return o; };
  const LC = ['a', 'b', 'c'];
  function count(h) {
    const top = Math.max(...h.flat()), n = [...Array(top)].map((_, y) => h.flat().filter((v) => v > y).length), sum = n.reduce((a, b) => a + b, 0), big = h.length > 3, s = big ? 40 : 50;
    const pic = (g, lv) => ({ s: s - g * (big ? 2 : 6), at: [0, top / 2 + g * (top - 1) / 2, 0], boxes: stack(h, g, (x, y) => ({ c: g > 0 || lv ? LC[y] : 'a', g: lv && y !== lv - 1 ? 0.18 : undefined })) });
    const S = [{ d: 2.2, c: 'กองนี้มีลูกบาศก์กี่ลูก ลองนับก่อนกดเล่น', f: () => pic(0) }, { d: 2.6, c: 'ยกแยกเป็นชั้น ลูกที่ถูกบังจะโผล่ให้เห็น', f: (k) => pic(1.3 * k) }];
    n.forEach((v, y) => S.push({ d: 2.6, c: 'ชั้นที่ ' + (y + 1) + (y ? ' นับเฉพาะหลักที่สูงตั้งแต่ ' + (y + 1) + ' ลูก' : ' (ล่างสุด) เท่ากับจำนวนหลักทั้งหมด') + ' = ' + v + ' ลูก', f: () => pic(1.3, y + 1) }));
    S.push({ d: 2.4, c: 'รวม ' + n.join(' + ') + ' = ' + sum + ' ลูก', f: (k) => pic(1.3 * (1 - k)) });
    return S;
  }
  function views(h) {
    const R = h.length, C = h[0].length, fr = h[0].map((_, c) => Math.max(...h.map((r) => r[c]))), rt = h.map((r) => Math.max(...r)).reverse(), top = Math.max(...h.flat());
    const pic = (y, p) => ({ s: 56, at: [0, top / 2, 0], yaw: y, pitch: p, boxes: stack(h) });
    return [{ d: 2.2, c: 'กองนี้เมื่อมองตรงจากหน้า จากขวา และจากบน จะเห็นเป็นรูปใด', f: () => pic(45, 30) },
      { d: 2.4, c: 'เดินไปอยู่หน้ากอง (ด้านซ้ายล่างของภาพ) แล้วก้มให้สายตาอยู่ระดับเดียวกัน', f: (k) => pic(45 * (1 - k), 30 * (1 - k)) },
      { d: 3, c: 'มุมหน้า: แต่ละแนวเห็นแค่หลักที่สูงที่สุด จากซ้ายไปขวา ' + fr.join(', '), f: () => pic(0, 0) },
      { d: 2.6, c: 'เดินอ้อมไปทางขวาของกอง', f: (k) => pic(90 * k, 14 * Math.sin(Math.PI * k)) },
      { d: 3, c: 'มุมขวา: ซ้ายมือคือแถวหน้า ขวามือคือแถวหลัง ได้ ' + rt.join(', '), f: () => pic(90, 0) },
      { d: 2.4, c: 'ขึ้นไปมองจากบน', f: (k) => pic(90 - 90 * k, 90 * k) },
      { d: 3, c: 'มุมบน: เห็นแค่ผังพื้นว่าช่องไหนมีหลัก ไม่รู้ความสูง (' + h.flat().filter(Boolean).length + ' ช่อง)', f: () => pic(0, 90) },
      { d: 2, c: 'กลับมามุมเดิม', f: (k) => pic(45 * k, 90 - 60 * k) }];
  }
  /* 6. blocks that touch */
  const JENGA = [0, 1, 2].map((x) => [x, 0, 0, 1, 1, 3]).concat([0, 1, 2].map((z) => [0, 1, z, 3, 1, 1]), [[0, 2, 0, 1, 1, 3], [2, 2, 0, 1, 1, 3]]);
  const TOUCH = [{ n: 'ท่อนกลาง', b: JENGA, t: 4 }, { n: 'โจทย์', b: [[0, 0, 0, 3, 1, 1], [0, 0, 1, 3, 1, 1], [0, 0, 2, 3, 1, 1], [0, 1, 0, 1, 1, 3], [1, 1, 0, 1, 1, 3], [2, 1, 0, 1, 1, 3], [0, 2, 1, 3, 1, 1]], t: 5 }];
  const meets = (a, b) => { const g = [0, 1, 2].map((i) => Math.min(a[i] + a[i + 3], b[i] + b[i + 3]) - Math.max(a[i], b[i])); const z = g.findIndex((v) => Math.abs(v) < 1e-6); return z >= 0 && g.every((v, i) => i === z || v > 1e-6) ? [z, b[z] > a[z] ? 1 : -1] : null; };
  function touch(P) {
    const t = P.b[P.t], G = { up: [], down: [], side: [] }, dir = P.b.map((b, i) => { if (i === P.t) return null; const m = meets(t, b); if (!m) return null; const k = m[0] === 1 ? (m[1] > 0 ? 'up' : 'down') : 'side'; G[k].push(i); return k; });
    const ctr = [1.5, 1.5, 1.5], tc = [t[0] + t[3] / 2, t[2] + t[5] / 2];
    const pic = (g, hi) => ({ s: mix(56, 38, g), at: ctr, boxes: P.b.map((b, i) => { const v = b.slice(), mx = b[0] + b[3] / 2 - tc[0], mz = b[2] + b[5] / 2 - tc[1]; v[1] += g * 1.5 * Math.sign(b[1] - t[1]); if (b[1] === t[1] && i !== P.t) { if (Math.abs(mx) > Math.abs(mz)) v[0] += g * 1.3 * Math.sign(mx); else v[2] += g * 1.3 * Math.sign(mz); } return { b: v, c: i === P.t ? 'b' : hi && hi.includes(dir[i]) ? 'c' : 'a', g: hi && i !== P.t && !hi.includes(dir[i]) ? 0.2 : undefined }; }) });
    const n = [G.up.length, G.down.length, G.side.length];
    return [{ d: 2.4, c: 'ท่อนสีเหลืองแตะกับท่อนอื่นกี่ท่อน (แตะกันแค่ขอบหรือมุมไม่นับ)', f: () => pic(0) }, { d: 2.6, c: 'แยกท่อนรอบ ๆ ออก เพื่อดูให้ครบทุกด้าน', f: (k) => pic(k) },
      { d: 2.4, c: 'ด้านบน ' + (n[0] ? 'มี ' + n[0] + ' ท่อนวางทับ' : 'ไม่มีท่อนวางทับ = 0'), f: () => pic(1, ['up']) }, { d: 2.4, c: 'ด้านล่างมี ' + n[1] + ' ท่อนรองอยู่', f: () => pic(1, ['down']) }, { d: 2.4, c: 'ด้านข้างแนบกัน ' + n[2] + ' ท่อน', f: () => pic(1, ['side']) },
      { d: 2.6, c: 'รวม ' + n.join(' + ') + ' = ' + (n[0] + n[1] + n[2]) + ' ท่อน', f: (k) => pic(1 - k, ['up', 'down', 'side']) }];
  }
  /* 7. missing piece of a 3 x 3 x 3 cube */
  const MISS = [{ n: 'ตัวอย่าง', m: ['2,2,2', '1,2,2', '2,1,2', '2,2,1'] }, { n: 'โจทย์', m: ['0,2,2', '1,2,2', '2,2,2', '2,1,2', '2,0,2', '2,2,1'] }];   // x,y,z
  function missing(P) {
    const all = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) all.push([x, y, z]);
    const isM = (c) => P.m.includes(c.join()), row = [2, 1, 0].map((y) => P.m.filter((s) => +s.split(',')[1] === y).length), n = P.m.length;
    const pic = (off, lv, both) => ({ s: both ? mix(43, 58, 1 - Math.min(1, off / 3.3)) : 58, at: [1.5 + (both ? off / 2 : 0), 1.5, 1.5 - (both ? off / 2 : 0)], boxes: all.filter((c) => both || !isM(c)).map((c) => { const m = isM(c); return { b: [c[0] + (m ? off : 0), c[1], c[2] - (m ? off : 0), 1, 1, 1], c: m ? 'b' : 'a', g: lv !== undefined && c[1] !== lv ? 0.15 : undefined }; }) });
    return [{ d: 2.4, c: 'ลูกบาศก์ 3 × 3 × 3 นี้ขาดไปกี่ลูก และชิ้นที่ขาดหน้าตาอย่างไร', f: () => pic(0) },
      { d: 2.4, c: 'ดูทีละชั้น ชั้นบนต้องมี 9 ลูก ขาด ' + row[0], f: () => pic(0, 2) }, { d: 2.4, c: 'ชั้นกลางขาด ' + row[1], f: () => pic(0, 1) }, { d: 2.4, c: 'ชั้นล่างขาด ' + row[2] + ' รวมขาด ' + row.join(' + ') + ' = ' + n + ' ลูก ตัดตัวเลือกที่จำนวนลูกไม่เท่านี้', f: () => pic(0, 0) },
      { d: 2.6, c: 'ชิ้นที่ขาด (สีเหลือง) มี ' + n + ' ลูก จำว่าลูกไหนต่อกับลูกไหน', f: () => pic(3.3, undefined, true) }, { d: 3, c: 'เลื่อนเข้าไปแล้วเต็มพอดี', f: (k) => pic(3.3 * (1 - k), undefined, true) }];
  }
  /* 8. painted cube cut into n x n x n */
  function paint(n) {
    const all = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) all.push([x, y, z]);
    const f = (c) => c.reduce((s, v) => s + (v === 0) + (v === n - 1), 0), C = ['e', 'd', 'b', 'c'], m = n - 2, N = [m * m * m, 6 * m * m, 12 * m, 8], s = n === 3 ? 54 : 40;
    const pic = (g, only, col) => ({ s: mix(s, s * 0.66, g), at: [n / 2, n / 2, n / 2], boxes: all.map((c) => ({ b: c.map((v) => v + (v - (n - 1) / 2) * g * 0.75).concat([1, 1, 1]), c: col ? C[f(c)] : 'a', g: only !== undefined && f(c) !== only ? 0.1 : undefined })) });
    return [{ d: 2.2, c: 'ทาสีนอกกล่องทุกด้าน แล้วตัดเป็น ' + n + ' × ' + n + ' × ' + n + ' = ' + n * n * n + ' ลูก', f: () => pic(0) }, { d: 2.6, c: 'แยกออกจากกัน สีบอกว่าลูกนั้นถูกทากี่ด้าน', f: (k) => pic(k, undefined, true) },
      { d: 2.4, c: 'มุม: โดนสี 3 ด้าน มี 8 ลูกเสมอ', f: () => pic(1, 3, true) }, { d: 2.4, c: 'ขอบ (ไม่รวมมุม): โดนสี 2 ด้าน = 12 ขอบ × ' + m + ' = ' + N[2], f: () => pic(1, 2, true) }, { d: 2.4, c: 'กลางหน้า: โดนสี 1 ด้าน = 6 หน้า × ' + m + '² = ' + N[1], f: () => pic(1, 1, true) },
      { d: 2.4, c: 'ข้างใน: ไม่โดนสี = ' + m + '³ = ' + N[0], f: () => pic(1, 0, true) }, { d: 2.4, c: 'ตรวจ: ' + N.slice().reverse().join(' + ') + ' = ' + n * n * n + ' ลูก', f: (k) => pic(1 - k, undefined, true) }];
  }
  const H1 = [[3, 2, 1], [2, 1, 1], [1, 1, 1]], H2 = [[3, 3, 3], [3, 1, 1], [2, 1, 0]], RING = [[2, 2, 2, 2], [2, 0, 0, 2], [2, 0, 0, 2], [2, 2, 2, 2]];
  const SETS = {
    fold: ['พับกล่อง', NET.map((n) => [n.n, () => fold(n)])],
    roll: ['กลิ้งลูกเต๋า', [['ขวา › หลัง', () => motion(['R', 'B'], true)], ['ซ้าย › เข้าหาตัว › ขวา', () => motion(['L', 'F', 'R'], true)]]],
    flip: ['พลิกกล่อง', [['ตัวอย่าง 1', () => motion(['TR', 'FL', 'FW'])], ['ตัวอย่าง 2', () => motion(['BW', 'FR', 'TL', 'TL'])], ['ครบ 6 คำสั่ง', () => motion(['TR', 'TL', 'FW', 'BW', 'FR', 'FL'])]]],
    count: ['นับลูกบาศก์', [['บันได', () => count(H1)], ['มีหลุม', () => count(H2)], ['วงแหวน', () => count(RING)]]],
    views: ['มองต่างมุม', [['กองที่ 1', () => views(H1)], ['กองที่ 2', () => views(H2)]]],
    touch: ['นับท่อนที่แตะ', TOUCH.map((p) => [p.n, () => touch(p)])],
    missing: ['ชิ้นที่หายไป', MISS.map((p) => [p.n, () => missing(p)])],
    paint: ['กล่องทาสี', [['3 × 3 × 3', () => paint(3)], ['4 × 4 × 4', () => paint(4)]]]
  };

  /* ---------- player ---------- */
  const W = 460, H = 320, IC = { play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z', prev: 'M6 5h2.6v14H6zM19 5v14l-9.5-7z', next: 'M15.4 5H18v14h-2.6zM5 5v14l9.5-7z' };
  const ico = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[k] + '"/></svg>';
  function build(el) {
    const [kind, one] = (el.dataset.set || 'fold').split(/\s+/), set = SETS[kind]; if (!set) return;
    const list = one === undefined ? set[1] : [set[1][+one]];
    el.innerHTML = (list.length > 1 ? '<div class="c3-chips">' + list.map((x, i) => '<button type="button" class="gb-b" data-i="' + i + '">' + x[0] + '</button>').join('') + '</div>' : '') +
      '<div class="c3-stage"><svg class="c3-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + set[0] + '"></svg><button type="button" class="c3-big" aria-label="' + L('เล่น', 'Play') + '">' + ico('play') + '</button></div>' +
      '<p class="c3-cap" aria-live="polite"></p><div class="c3-bar"><button type="button" class="c3-b" data-a="prev" aria-label="' + L('ขั้นก่อนหน้า', 'Previous step') + '">' + ico('prev') + '</button><button type="button" class="c3-b" data-a="play" aria-label="' + L('เล่นหรือหยุด', 'Play or pause') + '">' + ico('play') + '</button><button type="button" class="c3-b" data-a="next" aria-label="' + L('ขั้นถัดไป', 'Next step') + '">' + ico('next') + '</button>' +
      '<input type="range" min="0" max="1000" value="0" aria-label="' + L('เลื่อนดู', 'Seek') + '"><span class="c3-n"></span></div><small class="c3-tip">' + L('ลากภาพเพื่อหมุนดูรอบ ๆ แตะสองครั้งเพื่อกลับมุมเดิม', 'Drag to look around. Double-tap to reset the view') + '</small>';
    const $ = (s) => el.querySelector(s), svg = $('.c3-svg'), cap = $('.c3-cap'), rg = $('input'), big = $('.c3-big'), pb = $('[data-a=play]');
    let S, T, t = 0, on = false, last = 0, dy = 0, dp = 0, cur = -1, pic = -1;
    const start = (i) => S.slice(0, i).reduce((s, x) => s + x.d, 0);
    const where = () => { let i = 0, a = 0; while (i < S.length - 1 && t >= a + S[i].d - 1e-6) { a += S[i].d; i++; } return [i, Math.min(1, (t - a) / S[i].d)]; };
    function show() {
      const [i, k] = where(), sc = S[i].f(ease(Math.min(1, k * 1.25)));
      svg.innerHTML = draw(sc, (sc.yaw === undefined ? 45 : sc.yaw) + dy, Math.max(-90, Math.min(90, (sc.pitch === undefined ? 30 : sc.pitch) + dp)), W, H);
      if (i !== cur) { cur = i; cap.textContent = S[i].c; $('.c3-n').textContent = (i + 1) + '/' + S.length; }
      rg.value = Math.round(t / T * 1000);
    }
    const play = (v) => { if (v && t >= T - 0.01) t = 0; on = v; big.hidden = v || t > 0; pb.innerHTML = ico(v ? 'pause' : 'play'); last = 0; if (v) requestAnimationFrame(tick); };
    function tick(now) { if (!on) return; if (!el.isConnected) { on = false; return; } if (last) t = Math.min(T, t + Math.min(0.1, (now - last) / 1000)); last = now; show(); if (t >= T) play(false); else requestAnimationFrame(tick); }
    const load = (i) => { pic = i; S = list[i][1](); T = start(S.length); t = 0; cur = -1; dy = dp = 0; play(false); big.hidden = false; show(); el.querySelectorAll('.c3-chips button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); };
    const go = (i) => { play(false); i = Math.max(0, Math.min(S.length - 1, i)); t = start(i) + S[i].d * 0.999; big.hidden = true; show(); };
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) load(+b.dataset.i); else if (b === big) play(true); else if (b.dataset.a === 'play') play(!on); else go(where()[0] + (b.dataset.a === 'next' ? 1 : -1)); });
    rg.addEventListener('input', () => { play(false); t = rg.value / 1000 * T; big.hidden = true; show(); });
    let d = null; svg.addEventListener('pointerdown', (e) => { d = [e.clientX, e.clientY, dy, dp]; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener('pointermove', (e) => { if (!d) return; dy = d[2] - (e.clientX - d[0]) * 0.6; dp = d[3] + (e.clientY - d[1]) * 0.4; show(); });
    ['pointerup', 'pointercancel'].forEach((n) => svg.addEventListener(n, () => { d = null; })); svg.addEventListener('dblclick', () => { dy = dp = 0; show(); });
    el.c3 = { load, go, steps: () => S, list, end: () => { play(false); t = T; big.hidden = true; show(); } };
    load(0);
  }
  window.MSCube3D = { mount: (root) => root.querySelectorAll('.nt-cube3d').forEach((el) => { if (!el.dataset.on) { el.dataset.on = '1'; build(el); } }), SETS, draw, foldFaces, netCells };
})();
