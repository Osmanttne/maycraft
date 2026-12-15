// Grade 9 / Geometry: angles, triangles, polygons, area, circles, volume, similar figures, Pythagorean theorem, special right triangles, trig ratios
import { R, small, fr, sq, sup, choices, triangle, rect, showFrac, PI } from '../mathkit.js';

const deg = n => n + '°';
const piAns = (k, unit = '') => k === 1 ? PI + unit : k + PI + unit; // 12π
const piChoices = (k, wrongs) => choices(piAns(k), wrongs.filter(w => w > 0 && w !== k).map(w => piAns(+w.toFixed(2))), () => piAns(k + R.int(1, 12)));

export const topics = [
  {
    id: 'geo.angles', name: 'Angle pairs', short: 'Angles', color: '#48dbfb',
    gen(l) {
      if (l === 1) { const a = R.int(10, 80), comp = R.coin(); return { q: small(`Two angles are <b>${comp ? 'complementary' : 'supplementary'}</b>. One is ${deg(comp ? a : a + 60)}. What is the other (in degrees)?`), a: comp ? 90 - a : 120 - a, steps: [`${comp ? 'Complementary angles add to 90°' : 'Supplementary angles add to 180°'}.`, `${comp ? 90 : 180} − ${comp ? a : a + 60} = <b>${deg(comp ? 90 - a : 120 - a)}</b>`] }; }
      if (l === 2) { const a = R.int(25, 155), k = R.pick(['vertical', 'linear pair']); return { q: small(`Two lines cross. One angle is ${deg(a)}. What is the angle that forms a <b>${k}</b> with it?`), a: k === 'vertical' ? a : 180 - a, steps: [k === 'vertical' ? 'Vertical angles (across from each other) are equal.' : 'A linear pair makes a straight line: they add to 180°.', `<b>${deg(k === 'vertical' ? a : 180 - a)}</b>`] }; }
      const x = R.int(8, 30), m = R.int(2, 4), b = 180 - (m + 1) * x; if (b <= 0) return this.gen(l);
      return { q: small(`Two angles form a linear pair: one is ${m}x° and the other is (x + ${b})°. What is x?`), a: x, steps: [`They add to 180: ${m}x + x + ${b} = 180`, `${m + 1}x = ${180 - b} → x = <b>${x}</b>`] };
    },
    lesson: {
      title: 'Angle Pairs', body: `<ul><li><b>Complementary</b> angles add to 90°. <b>Supplementary</b> angles add to 180°.</li><li>When two lines cross, <b>vertical angles</b> (opposite each other) are equal.</li><li>Angles side by side on a straight line form a <b>linear pair</b> and add to 180°.</li></ul>`,
      examples: [['complement of 35°', '55°'], ['vertical to 110°', '110°']]
    }
  },
  {
    id: 'geo.tri', name: 'Triangle angles', short: 'Triangles', color: '#1dd1a1',
    gen(l) {
      if (l === 1) { const a = R.int(20, 90), b = R.int(20, 160 - a); return { q: small(`A triangle has angles ${deg(a)} and ${deg(b)}. What is the third angle?`), a: 180 - a - b, steps: [`The angles of a triangle add to 180°.`, `180 − ${a} − ${b} = <b>${deg(180 - a - b)}</b>`] }; }
      if (l === 2) { const v = R.int(20, 140), base = (180 - v) / 2; if (!Number.isInteger(base)) return this.gen(l); return { q: small(`An isosceles triangle has a vertex angle of ${deg(v)}. What is each base angle?`), a: base, steps: [`The two base angles are equal and all three add to 180°.`, `(180 − ${v}) ÷ 2 = <b>${deg(base)}</b>`] }; }
      const a = R.int(30, 80), b = R.int(30, 80); return { q: small(`A triangle has interior angles ${deg(a)} and ${deg(b)}. What is the exterior angle at the third corner?`), a: a + b, steps: [`An exterior angle equals the sum of the two far-away interior angles.`, `${a} + ${b} = <b>${deg(a + b)}</b>`] };
    },
    lesson: {
      title: 'Triangle Angles', body: `<ul><li>The three angles of every triangle add to <b>180°</b>.</li><li><b>Isosceles</b>: two equal sides and two equal base angles. <b>Equilateral</b>: all angles 60°.</li><li>An <b>exterior angle</b> equals the sum of the two remote interior angles.</li></ul>`,
      examples: [['angles 50° and 70°', 'third is 60°'], ['isosceles, vertex 40°', 'base angles 70°']]
    }
  },
  {
    id: 'geo.poly', name: 'Polygon angles', short: 'Polygons', color: '#5f9bff',
    gen(l) {
      const N = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 10: 'decagon', 12: 'dodecagon', 9: 'nonagon' }, n = +R.pick(Object.keys(N));
      if (l === 1) return { q: small(`What is the sum of the interior angles of a ${N[n]} (${n} sides)?`), a: (n - 2) * 180, steps: [`Sum = (n − 2) × 180°`, `(${n} − 2) × 180 = <b>${deg((n - 2) * 180)}</b>`] };
      if (l === 2) { const v = (n - 2) * 180 / n; return { q: small(`What is each interior angle of a regular ${N[n]}?`), a: v, steps: [`Sum = (${n} − 2) × 180 = ${(n - 2) * 180}°`, `÷ ${n} equal angles = <b>${deg(v)}</b>`] }; }
      const e = R.pick([10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72]); return { q: small(`Each exterior angle of a regular polygon is ${deg(e)}. How many sides does it have?`), a: 360 / e, steps: [`Exterior angles of any polygon add to 360°.`, `360 ÷ ${e} = <b>${360 / e}</b> sides`] };
    },
    lesson: {
      title: 'Polygon Angles', body: `<ul><li>Interior angles of an n-sided polygon add to <b>(n − 2) × 180°</b>.</li><li>In a <b>regular</b> polygon all angles are equal: divide the sum by n.</li><li>Exterior angles always add to <b>360°</b>.</li></ul>`,
      examples: [['hexagon sum', '4 × 180 = 720°'], ['regular octagon angle', '1080 ÷ 8 = 135°']]
    }
  },
  {
    id: 'geo.area', name: 'Area of shapes', short: 'Area', color: '#feca57',
    gen(l) {
      if (l === 1) { const b = R.int(3, 20), h = R.int(2, 15) * 2; return { q: small(`Find the area of a triangle with base ${b} and height ${h}.`), a: b * h / 2, steps: [`Triangle area = ½ × base × height`, `½ × ${b} × ${h} = <b>${b * h / 2}</b>`] }; }
      if (l === 2) { const b1 = R.int(3, 12), b2 = b1 + R.int(2, 10), h = R.int(2, 10) * 2; return { q: small(`Find the area of a trapezoid with bases ${b1} and ${b2} and height ${h}.`), a: (b1 + b2) * h / 2, steps: [`Trapezoid area = ½ × (b₁ + b₂) × h`, `½ × (${b1} + ${b2}) × ${h} = ½ × ${b1 + b2} × ${h} = <b>${(b1 + b2) * h / 2}</b>`] }; }
      const W = R.int(8, 16), H = R.int(6, 12), cw = R.int(2, W - 4), ch = R.int(2, H - 3); return { q: `${small(`An L-shape is a ${W} × ${H} rectangle with a ${cw} × ${ch} corner cut out. What is its area?`)}`, a: W * H - cw * ch, steps: [`Whole rectangle: ${W} × ${H} = ${W * H}`, `Cut out: ${cw} × ${ch} = ${cw * ch}`, `${W * H} − ${cw * ch} = <b>${W * H - cw * ch}</b>`] };
    },
    lesson: {
      title: 'Area of Shapes', body: `<ul><li>Rectangle / parallelogram: A = base × height</li><li>Triangle: A = ½ × base × height</li><li>Trapezoid: A = ½ × (base₁ + base₂) × height</li><li>Composite shapes: add the pieces, or subtract the missing part.</li></ul><p>The height is always measured <b>straight up</b> (perpendicular to the base).</p>`,
      examples: [['triangle b = 10, h = 6', '30'], ['trapezoid 4, 8, h = 5', '30']]
    }
  },
  {
    id: 'geo.circle', name: 'Circles', short: 'Circles', color: '#ff9f43',
    gen(l) {
      const r = R.int(2, 12);
      if (l === 1) return { q: small(`A circle has radius ${r}. What is its circumference? (in terms of π)`), a: piAns(2 * r), choices: piChoices(2 * r, [r, r * r, 4 * r, 2 * r + 2]), steps: [`C = 2πr`, `2 × π × ${r} = <b>${piAns(2 * r)}</b>`] };
      if (l === 2) return { q: small(`A circle has ${R.coin() ? `radius ${r}` : `diameter ${2 * r}`}. What is its area? (in terms of π)`), a: piAns(r * r), choices: piChoices(r * r, [2 * r, 4 * r * r, r * r + r, 2 * r * r]), steps: [`A = πr². Radius = ${r}.`, `π × ${r}² = <b>${piAns(r * r)}</b>`] };
      const d = R.pick([30, 45, 60, 90, 120, 180]), rr = 12, arc = 2 * rr * d / 360;
      return { q: small(`In a circle of radius ${rr}, what is the length of an arc with central angle ${deg(d)}? (in terms of π)`), a: piAns(arc), choices: piChoices(arc, [2 * rr, rr * rr * d / 360, arc * 2, d / 10]), steps: [`Arc = (angle ÷ 360) × 2πr`, `(${d} ÷ 360) × 2π × ${rr} = <b>${piAns(arc)}</b>`] };
    },
    lesson: {
      title: 'Circles', body: `<ul><li>Circumference: C = 2πr = πd</li><li>Area: A = πr²</li><li>An arc is a fraction of the circle: arc length = ${fr('angle', '360°')} × 2πr</li><li>"In terms of π" means leave π as a symbol: 2π × 5 = 10π.</li></ul>`,
      examples: [['r = 4, area', '16π'], ['r = 6, 90° arc', '¼ × 12π = 3π']]
    }
  },
  {
    id: 'geo.volume', name: 'Volume', short: 'Volume', color: '#c58bff',
    gen(l) {
      if (l === 1) { const a = R.int(2, 12), b = R.int(2, 10), c = R.int(2, 10); return { q: small(`Find the volume of a box ${a} × ${b} × ${c}.`), a: a * b * c, steps: [`Volume = length × width × height`, `${a} × ${b} × ${c} = <b>${a * b * c}</b>`] }; }
      const r = R.int(2, 9), h = R.int(2, 12) * 3;
      if (l === 2) return { q: small(`Find the volume of a cylinder with radius ${r} and height ${h}. (in terms of π)`), a: piAns(r * r * h), choices: piChoices(r * r * h, [2 * r * h, r * h, r * r * h / 3, r * r * h * 2]), steps: [`V = πr²h`, `π × ${r * r} × ${h} = <b>${piAns(r * r * h)}</b>`] };
      return { q: small(`Find the volume of a cone with radius ${r} and height ${h}. (in terms of π)`), a: piAns(r * r * h / 3), choices: piChoices(r * r * h / 3, [r * r * h, 2 * r * h / 3, r * h, r * r * h / 2]), steps: [`V = ⅓πr²h`, `⅓ × π × ${r * r} × ${h} = <b>${piAns(r * r * h / 3)}</b>`] };
    },
    lesson: {
      title: 'Volume', body: `<p>Volume measures how much space a solid fills (cubic units).</p><ul><li>Prism (box): V = base area × height</li><li>Cylinder: V = πr²h</li><li>Cone and pyramid: <b>⅓</b> of the matching prism or cylinder: V = ⅓πr²h</li><li>Sphere: V = ${fr(4, 3)}πr³</li></ul>`,
      examples: [['box 3 × 4 × 5', '60'], ['cylinder r = 3, h = 10', '90π']]
    }
  },
  {
    id: 'geo.similar', name: 'Similar figures', short: 'Similar', color: '#ff6bcb',
    gen(l) {
      const k = R.int(2, 5), a = R.int(2, 9), b = R.int(2, 9);
      if (l === 1) return { q: small(`Two triangles are similar. A side of ${a} in the small one matches ${a * k} in the big one. A side of ${b} in the small one matches what in the big one?`), a: b * k, steps: [`Scale factor: ${a * k} ÷ ${a} = ${k}`, `${b} × ${k} = <b>${b * k}</b>`] };
      if (l === 2) { const t = R.int(4, 20), s = R.int(2, 6), sh = s * R.int(2, 6); return { q: small(`A ${s} ft pole casts a ${sh} ft shadow. At the same time a tree casts a ${t * sh / s} ft shadow. How tall is the tree in ft?`), a: t, steps: [`Similar triangles: ${fr('height', 'shadow')} is the same: ${fr(s, sh)} = ${fr('h', t * sh / s)}`, `h = ${t * sh / s} × ${s} ÷ ${sh} = <b>${t} ft</b>`] }; }
      return { q: small(`Two similar figures have a scale factor of ${k}. The smaller has area ${a}. What is the area of the larger?`), a: a * k * k, steps: [`Areas scale by the square of the scale factor: ${k}² = ${k * k}`, `${a} × ${k * k} = <b>${a * k * k}</b>`] };
    },
    lesson: {
      title: 'Similar Figures', body: `<p><b>Similar</b> figures have the same shape but different size. Matching angles are equal and matching sides are in proportion.</p><ul><li>Find the <b>scale factor</b> from one matching pair of sides, then multiply.</li><li>Set up a proportion: ${fr(3, 5)} = ${fr('x', 20)} → x = 12.</li><li>Areas scale by k², volumes by k³.</li></ul>`,
      examples: [['sides 4 → 12, 5 → ?', '15'], ['scale 3, small area 10', '90']]
    }
  },
  {
    id: 'geo.pyth', name: 'Pythagorean theorem and distance', short: 'Pythagorean', color: '#10ac84',
    gen(l) {
      const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]], [a, b, c] = R.pick(T);
      if (l === 1) return { q: `${small('Find the hypotenuse')}${triangle(a, b, 'c = ?')}`, a: c, steps: [`a² + b² = c²: ${a * a} + ${b * b} = ${c * c}`, `c = ${sq(c * c)} = <b>${c}</b>`] };
      const x1 = R.int(-6, 6), y1 = R.int(-6, 6), s = R.coin() ? 1 : -1, x2 = x1 + a * s, y2 = y1 + b * (R.coin() ? 1 : -1);
      if (l === 2) return { q: small(`What is the distance between (${x1}, ${y1}) and (${x2}, ${y2})?`), a: c, steps: [`Distance = ${sq('(Δx)² + (Δy)²')}: Δx = ${Math.abs(x2 - x1)}, Δy = ${Math.abs(y2 - y1)}`, `${sq(`${a * a} + ${b * b}`)} = ${sq(c * c)} = <b>${c}</b>`] };
      const ok = `${a}, ${b}, ${c}`; return { q: small('Which set of side lengths makes a <b>right</b> triangle?'), a: ok, choices: choices(ok, [`${a}, ${b}, ${c + 1}`, `${a + 1}, ${b}, ${c}`, `${a}, ${b + 2}, ${c}`, `${a}, ${a}, ${c}`]), steps: [`Check a² + b² = c² for each set.`, `${a * a} + ${b * b} = ${c * c} ✓ → <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Pythagorean Theorem and Distance', body: `<p>In a right triangle: <b>a² + b² = c²</b> (c is the hypotenuse, across from the right angle).</p><ul><li>The <b>distance formula</b> is the same idea on a graph: d = ${sq('(x₂ − x₁)² + (y₂ − y₁)²')}.</li><li>The converse: if a² + b² = c², the triangle is right.</li></ul>`,
      examples: [['(1, 1) to (4, 5)', `${sq('9 + 16')} = 5`]]
    }
  },
  {
    id: 'geo.special', name: 'Special right triangles', short: 'Special triangles', color: '#ff7a59',
    gen(l) {
      const n = R.int(2, 12);
      if (l === 1 || (l === 3 && R.coin())) { const ok = `${n}${sq(2)}`; return { q: small(`A 45°-45°-90° triangle has legs of ${n}. How long is the hypotenuse?`), a: ok, choices: choices(ok, [`${n}${sq(3)}`, `${2 * n}`, `${n * 2}${sq(2)}`, `${n}`]), steps: [`45-45-90: hypotenuse = leg × ${sq(2)}`, `<b>${ok}</b>`] }; }
      const which = R.coin() ? 'hyp' : 'long', ok = which === 'hyp' ? String(2 * n) : `${n}${sq(3)}`;
      return { q: small(`A 30°-60°-90° triangle has a short leg of ${n}. How long is the ${which === 'hyp' ? 'hypotenuse' : 'longer leg'}?`), a: ok, choices: choices(ok, [String(2 * n), `${n}${sq(3)}`, `${n}${sq(2)}`, `${2 * n}${sq(3)}`, String(3 * n)]), steps: [`30-60-90 sides are x : x${sq(3)} : 2x, with x = ${n}`, `<b>${ok}</b>`] };
    },
    lesson: {
      title: 'Special Right Triangles', body: `<ul><li><b>45°-45°-90°</b>: sides x, x, x${sq(2)}. The hypotenuse is a leg times ${sq(2)}.</li><li><b>30°-60°-90°</b>: sides x, x${sq(3)}, 2x. Short leg x (across from 30°), long leg x${sq(3)}, hypotenuse 2x.</li></ul>`,
      examples: [['45-45-90, leg 5', `hyp 5${sq(2)}`], ['30-60-90, short 4', `long 4${sq(3)}, hyp 8`]]
    }
  },
  {
    id: 'geo.trig', name: 'Trig ratios', short: 'SOH CAH TOA', color: '#ff5964',
    gen(l) {
      const [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
      const lbl = `<text x="190" y="112" font-size="15">θ</text>`;
      const fn = l === 1 ? R.pick(['sin', 'cos', 'tan']) : R.pick(['sin', 'cos', 'tan']), val = { sin: [a, c], cos: [b, c], tan: [a, b] }[fn], ok = fr(...val);
      if (l === 3) { const h = R.pick([10, 20, 50]), ang = R.pick([[30, 0.5774], [45, 1], [60, 1.7321]]), H = +(h * ang[1]).toFixed(1); return { q: small(`You stand ${h} m from a tower and look up at ${ang[0]}° to its top. How tall is the tower, to the nearest tenth of a meter? (tan ${ang[0]}° ≈ ${ang[1]})`), a: H, tol: 0.11, steps: [`tan θ = opposite ÷ adjacent → height = ${h} × tan ${ang[0]}°`, `${h} × ${ang[1]} ≈ <b>${H} m</b>`] }; }
      return { q: `${small(`Find ${fn} θ`)}${triangle(a, b, c, lbl)}`, a: ok, choices: choices(ok, [fr(a, c), fr(b, c), fr(a, b), fr(b, a), fr(c, a)]), steps: [`From θ: opposite = ${a}, adjacent = ${b}, hypotenuse = ${c}.`, `SOH CAH TOA: ${fn} = ${fn === 'sin' ? 'opposite ÷ hypotenuse' : fn === 'cos' ? 'adjacent ÷ hypotenuse' : 'opposite ÷ adjacent'}`, `<b>${val[0]}/${val[1]}</b>`] };
    },
    lesson: {
      title: 'Trig Ratios', body: `<p>In a right triangle, pick an angle θ. Then the sides are <b>opposite</b> θ, <b>adjacent</b> to θ, and the <b>hypotenuse</b>.</p><p style="text-align:center"><b>SOH CAH TOA</b></p><ul><li>sin θ = opposite ÷ hypotenuse</li><li>cos θ = adjacent ÷ hypotenuse</li><li>tan θ = opposite ÷ adjacent</li></ul>`,
      examples: [['opp 3, adj 4, hyp 5', `sin = ${fr(3, 5)}, cos = ${fr(4, 5)}, tan = ${fr(3, 4)}`]]
    }
  },
];

export const chapters = [
  { name: 'Angle Arches', topics: ['geo.angles', 'geo.tri'] },
  { name: 'Polygon Plaza', topics: ['geo.poly'] },
  { name: 'Area Atrium', topics: ['geo.area', 'geo.circle'] },
  { name: 'Volume Vaults', topics: ['geo.volume'] },
  { name: 'Mirror Maze', topics: ['geo.similar', 'geo.pyth'] },
  { name: 'Triangle Temple', topics: ['geo.special', 'geo.trig'] },
];
