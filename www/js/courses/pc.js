// Grade 11 / Trig & pre-calculus: radians, the unit circle, trig identities, sequences, series, matrices, vectors
import { R, M, P, small, fr, sq, sup, sub, choices, showFrac } from '../mathkit.js';

const PI = 'π', th = 'θ';
const radStr = (n, d) => { [n, d] = fracPair(n, d); return n === 0 ? '0' : d === 1 ? (n === 1 ? PI : n + PI) : fr(n === 1 ? PI : n + PI, d); };
function fracPair(n, d) { const g = gcd(n, d); return [n / g, d / g]; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
const ANG = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
const h2 = fr(sq(2), 2), h3 = fr(sq(3), 2), half = fr(1, 2);
const neg = s => s === '0' ? '0' : '−' + s;
function sinStr(a) { const r = ((a % 360) + 360) % 360, ref = r <= 90 ? r : r <= 180 ? 180 - r : r <= 270 ? r - 180 : 360 - r, v = { 0: '0', 30: half, 45: h2, 60: h3, 90: '1' }[ref]; return r > 180 ? neg(v) : v; }
function cosStr(a) { const r = ((a % 360) + 360) % 360, ref = r <= 90 ? r : r <= 180 ? 180 - r : r <= 270 ? r - 180 : 360 - r, v = { 0: '1', 30: h3, 45: h2, 60: half, 90: '0' }[ref]; return r > 90 && r < 270 ? neg(v) : v; }
const ALLV = ['0', '1', '−1', half, neg(half), h2, neg(h2), h3, neg(h3)];

export const topics = [
  {
    id: 'pc.rad', name: 'Radians', short: 'Radians', color: '#ff9f43',
    gen(l) {
      const a = R.pick(ANG.filter(x => x)), ok = radStr(a, 180);
      if (l === 3) { const [n, d] = fracPair(a, 180); return { q: small(`Convert ${radStr(a, 180)} radians to degrees.`), a, show: a + '°', steps: [`Multiply by ${fr('180°', PI)}`, `${radStr(a, 180)} × ${fr(180, PI)} = <b>${a}°</b>`] }; }
      return { q: small(`Convert ${a}° to radians.`), a: ok, choices: choices(ok, [radStr(a, 360), radStr(2 * a, 180), radStr(Math.abs(180 - a) || 90, 180), radStr(a + 30, 180), radStr(a, 90)].filter(s => s !== ok)), steps: [`Multiply by ${fr(PI, '180°')}`, `${a} × ${fr(PI, 180)} = <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Radians', body: `<p>A <b>radian</b> measures an angle by arc length on a circle of radius 1. A full turn is 2${PI} radians = 360°.</p><ul><li>${PI} radians = 180°</li><li>Degrees → radians: × ${fr(PI, 180)}. Radians → degrees: × ${fr(180, PI)}.</li><li>Know these: 30° = ${fr(PI, 6)}, 45° = ${fr(PI, 4)}, 60° = ${fr(PI, 3)}, 90° = ${fr(PI, 2)}.</li></ul>`,
      examples: [['120°', fr('2' + PI, 3)], [fr('3' + PI, 4), '135°']]
    }
  },
  {
    id: 'pc.unit', name: 'The unit circle', short: 'Unit circle', color: '#feca57',
    gen(l) {
      const a = R.pick(l === 1 ? [0, 30, 45, 60, 90] : ANG), fn = R.pick(['sin', 'cos']), ok = fn === 'sin' ? sinStr(a) : cosStr(a), ang = l === 3 ? radStr(a, 180) : a + '°';
      const quad = a % 90 === 0 ? 'on an axis' : `in quadrant ${Math.floor(a / 90) + 1}`;
      return { q: small(`Find ${fn}(${ang})`), a: ok, choices: choices(ok, R.shuffle(ALLV.filter(v => v !== ok))), steps: [`${ang} is ${quad}${a % 90 ? `, with reference angle ${a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a}°` : ''}.`, `On the unit circle the point is (cos, sin) = (${cosStr(a)}, ${sinStr(a)}).`, `${fn}(${ang}) = <b>${ok}</b>`] };
    },
    lesson: {
      title: 'The Unit Circle', body: `<p>On a circle of radius 1, the point at angle ${th} is (cos ${th}, sin ${th}).</p><ul><li>30°: (${h3}, ${half}) · 45°: (${h2}, ${h2}) · 60°: (${half}, ${h3})</li><li>Use the <b>reference angle</b> (angle to the x-axis) for the size, then the quadrant for the sign.</li><li>Signs: Quadrant I all +, II sin +, III tan +, IV cos + ("All Students Take Calculus").</li></ul>`,
      examples: [['sin 150°', `ref 30°, QII → ${half}`], ['cos 225°', `ref 45°, QIII → −${h2}`]]
    }
  },
  {
    id: 'pc.ident', name: 'Trig identities', short: 'Identities', color: '#5f9bff',
    gen(l) {
      const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]], [a, b, c] = R.pick(T);
      if (l === 1) { const ok = '1'; const which = R.pick([[`sin²${th} + cos²${th}`, '1'], [`1 + tan²${th}`, `sec²${th}`], [`sin${th} ÷ cos${th}`, `tan${th}`]]); return { q: small(`Simplify ${which[0]}`), a: which[1], choices: choices(which[1], ['1', '0', `tan${th}`, `sec²${th}`, `cot${th}`, `2sin${th}`]), steps: [`This is one of the basic identities.`, `${which[0]} = <b>${which[1]}</b>`] }; }
      if (l === 2) { const ok = fr(b, c); return { q: small(`If sin ${th} = ${fr(a, c)} and ${th} is in quadrant I, what is cos ${th}?`), a: ok, choices: choices(ok, [fr(a, b), fr(c, b), fr(b, a), fr(c - a, c)]), steps: [`sin²${th} + cos²${th} = 1 → cos²${th} = 1 − ${fr(a * a, c * c)} = ${fr(b * b, c * c)}`, `Quadrant I → positive: cos ${th} = <b>${b}/${c}</b>`] }; }
      const ok = showFrac(2 * a * b, c * c); return { q: small(`If sin ${th} = ${fr(a, c)} and cos ${th} = ${fr(b, c)}, what is sin 2${th}?`), a: ok, choices: choices(ok, [showFrac(2 * a, c), showFrac(a * b, c * c), showFrac(b * b - a * a, c * c), showFrac(a + b, c)]), steps: [`Double angle: sin 2${th} = 2 sin ${th} cos ${th}`, `2 × ${fr(a, c)} × ${fr(b, c)} = <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Trig Identities', body: `<ul><li><b>Pythagorean</b>: sin²${th} + cos²${th} = 1, and 1 + tan²${th} = sec²${th}</li><li><b>Quotient</b>: tan${th} = ${fr(`sin${th}`, `cos${th}`)}</li><li><b>Double angle</b>: sin 2${th} = 2 sin${th} cos${th}; cos 2${th} = cos²${th} − sin²${th}</li></ul>`,
      examples: [[`sin${th} = ${fr(3, 5)}, QI`, `cos${th} = ${fr(4, 5)}`]]
    }
  },
  {
    id: 'pc.seq', name: 'Sequences', short: 'Sequences', color: '#1dd1a1',
    gen(l) {
      if (l === 1) { const a = R.int(-10, 20), d = R.nz(-6, 9), n = R.int(8, 30); return { q: small(`An arithmetic sequence starts ${a}, ${a + d}, ${a + 2 * d}, … What is term number ${n}?`), a: a + (n - 1) * d, steps: [`${sub('a', 'n')} = ${sub('a', 1)} + (n − 1)d, with d = ${M(d)}`, `${M(a)} + ${n - 1} × ${P(d)} = <b>${M(a + (n - 1) * d)}</b>`] }; }
      const a = R.int(1, 5), r = R.pick([2, 3, -2]), n = R.int(5, 8);
      if (l === 2) return { q: small(`A geometric sequence starts ${a}, ${a * r}, ${a * r * r}, … What is term number ${n}?`), a: a * r ** (n - 1), steps: [`${sub('a', 'n')} = ${sub('a', 1)} · ${sup('r', 'n − 1')}, with r = ${M(r)}`, `${a} × ${sup(P(r), n - 1)} = <b>${M(a * r ** (n - 1))}</b>`] };
      const a1 = R.int(1, 9), d = R.int(1, 6), N = R.int(10, 30), last = a1 + (N - 1) * d; return { q: small(`Find the sum of the first ${N} terms of ${a1}, ${a1 + d}, ${a1 + 2 * d}, …`), a: N * (a1 + last) / 2, steps: [`Last term: ${a1} + ${N - 1} × ${d} = ${last}`, `Sum = n(first + last) ÷ 2 = ${N}(${a1} + ${last}) ÷ 2 = <b>${N * (a1 + last) / 2}</b>`] };
    },
    lesson: {
      title: 'Sequences', body: `<ul><li><b>Arithmetic</b>: add the same difference d each time. ${sub('a', 'n')} = ${sub('a', 1)} + (n − 1)d.</li><li><b>Geometric</b>: multiply by the same ratio r. ${sub('a', 'n')} = ${sub('a', 1)} · ${sup('r', 'n − 1')}.</li><li>Arithmetic sum: ${sub('S', 'n')} = n(${sub('a', 1)} + ${sub('a', 'n')}) ÷ 2.</li></ul>`,
      examples: [['3, 7, 11, … term 10', '3 + 9 × 4 = 39'], ['2, 6, 18, … term 5', '2 × 81 = 162']]
    }
  },
  {
    id: 'pc.series', name: 'Geometric series', short: 'Series', color: '#ff6bcb',
    gen(l) {
      if (l === 3) { const a = R.int(2, 12) * 2, r = R.pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]]), S = a / (1 - r[0] / r[1]); if (!Number.isInteger(S)) return this.gen(l); return { q: small(`Find the sum of the infinite series ${a} + ${showFrac(a * r[0], r[1])} + ${showFrac(a * r[0] ** 2, r[1] ** 2)} + …`), a: S, steps: [`Ratio r = ${fr(r[0], r[1])}, which is between −1 and 1, so the sum exists.`, `S = ${fr(sub('a', 1), '1 − r')} = ${a} ÷ ${fr(r[1] - r[0], r[1])} = <b>${S}</b>`] }; }
      const a = R.int(1, 5), r = l === 1 ? 2 : R.pick([2, 3]), n = R.int(4, l === 1 ? 6 : 7), S = a * (r ** n - 1) / (r - 1);
      return { q: small(`Find the sum of the first ${n} terms: ${a} + ${a * r} + ${a * r * r} + …`), a: S, steps: [`S = ${sub('a', 1)} · ${fr(`${sup('r', 'n')} − 1`, 'r − 1')} = ${a} · ${fr(`${sup(r, n)} − 1`, r - 1)}`, `= ${a} × ${(r ** n - 1) / (r - 1)} = <b>${S}</b>`] };
    },
    lesson: {
      title: 'Geometric Series', body: `<ul><li>Sum of n terms: ${sub('S', 'n')} = ${sub('a', 1)} · ${fr(`${sup('r', 'n')} − 1`, 'r − 1')}</li><li>If −1 &lt; r &lt; 1, the terms shrink toward 0 and the <b>infinite</b> sum is ${fr(sub('a', 1), '1 − r')}.</li></ul>`,
      examples: [['1 + 2 + 4 + 8 + 16', '31'], [`8 + 4 + 2 + …`, '8 ÷ ½ = 16']]
    }
  },
  {
    id: 'pc.matrix', name: 'Matrices', short: 'Matrices', color: '#c58bff',
    gen(l) {
      const m = (a, b, c, d) => `<span class="mat">[<span class="mrows"><span>${M(a)} &nbsp; ${M(b)}</span><span>${M(c)} &nbsp; ${M(d)}</span></span>]</span>`;
      const a = R.int(-6, 9), b = R.int(-6, 9), c = R.int(-6, 9), d = R.int(-6, 9);
      if (l === 1) return { q: small(`Find the determinant of ${m(a, b, c, d)}`), a: a * d - b * c, steps: [`det = ad − bc`, `${M(a)} × ${P(d)} − ${P(b)} × ${P(c)} = ${M(a * d)} − ${P(b * c)} = <b>${M(a * d - b * c)}</b>`] };
      const e = R.int(-5, 5), f = R.int(-5, 5), g = R.int(-5, 5), h = R.int(-5, 5);
      if (l === 2) return { q: small(`In ${m(a, b, c, d)} × ${m(e, f, g, h)}, what is the top-left entry?`), a: a * e + b * g, steps: [`Top-left = (row 1 of the first) · (column 1 of the second)`, `${M(a)} × ${P(e)} + ${P(b)} × ${P(g)} = <b>${M(a * e + b * g)}</b>`] };
      const x = R.int(-5, 6), y = R.int(-5, 6), p = R.int(2, 5), q = R.nz(-4, 4), r = R.int(2, 5), s = R.nz(-4, 4); if (p * s - q * r === 0) return this.gen(l);
      return { q: small(`Use Cramer's rule to find <i>x</i>: ${p}<i>x</i> ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}<i>y</i> = ${M(p * x + q * y)}, ${r}<i>x</i> ${s < 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}<i>y</i> = ${M(r * x + s * y)}`), a: x, steps: [`D = ${p}(${M(s)}) − (${M(q)})(${r}) = ${M(p * s - q * r)}`, `${sub('D', 'x')}: swap the answers into the x column = ${M((p * x + q * y) * s - q * (r * x + s * y))}`, `x = ${sub('D', 'x')} ÷ D = <b>${M(x)}</b>`] };
    },
    lesson: {
      title: 'Matrices', body: `<ul><li>Determinant of [a b; c d] = ad − bc.</li><li>To multiply matrices, each entry is a <b>row</b> of the first times a <b>column</b> of the second (multiply matching entries and add).</li><li><b>Cramer's rule</b>: x = ${sub('D', 'x')} ÷ D, where ${sub('D', 'x')} replaces the x column with the answer column.</li></ul>`,
      examples: [['det [2 3; 1 4]', '8 − 3 = 5']]
    }
  },
  {
    id: 'pc.vec', name: 'Vectors', short: 'Vectors', color: '#ff5964',
    gen(l) {
      const v = (a, b) => `⟨${M(a)}, ${M(b)}⟩`;
      if (l === 1) { const [a, b, c] = R.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]), sa = R.coin() ? -1 : 1, sb = R.coin() ? -1 : 1; return { q: small(`Find the magnitude of ${v(sa * a, sb * b)}`), a: c, steps: [`|v| = ${sq('x² + y²')}`, `${sq(`${a * a} + ${b * b}`)} = ${sq(c * c)} = <b>${c}</b>`] }; }
      const a = R.int(-6, 6), b = R.int(-6, 6), c = R.int(-6, 6), d = R.int(-6, 6);
      if (l === 2) return { q: small(`Find the dot product ${v(a, b)} · ${v(c, d)}`), a: a * c + b * d, steps: [`Multiply matching parts and add: ${M(a)} × ${P(c)} + ${P(b)} × ${P(d)}`, `= ${M(a * c)} + ${P(b * d)} = <b>${M(a * c + b * d)}</b>`] };
      const k = R.int(2, 4), ok = v(k * a + c, k * b + d); return { q: small(`Find ${k}${v(a, b)} + ${v(c, d)}`), a: ok, choices: choices(ok, [v(a + c, b + d), v(k * a + k * c, k * b + k * d), v(k * a + c, k * b - d), v(k * a - c, k * b + d)], () => v(R.int(-20, 20), R.int(-20, 20))), steps: [`Scale first: ${k}${v(a, b)} = ${v(k * a, k * b)}`, `Add part by part: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Vectors', body: `<p>A <b>vector</b> has a size and a direction, written ⟨x, y⟩.</p><ul><li>Magnitude: |⟨x, y⟩| = ${sq('x² + y²')}</li><li>Add part by part; multiply by a number (scalar) part by part.</li><li>Dot product: ⟨a, b⟩ · ⟨c, d⟩ = ac + bd. If it's 0, the vectors are perpendicular.</li></ul>`,
      examples: [['|⟨3, −4⟩|', '5'], ['⟨1, 2⟩ · ⟨3, 4⟩', '3 + 8 = 11']]
    }
  },
];

export const chapters = [
  { name: 'Radian Ridge', topics: ['pc.rad'] },
  { name: 'Unit Circle Summit', topics: ['pc.unit'] },
  { name: 'Identity Icefield', topics: ['pc.ident'] },
  { name: 'Sequence Stairs', topics: ['pc.seq', 'pc.series'] },
  { name: 'Matrix Mines', topics: ['pc.matrix'] },
  { name: 'Vector Vale', topics: ['pc.vec'] },
];
