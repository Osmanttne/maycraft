// Grade 10 / Algebra 2: functions, parabolas, the quadratic formula, complex numbers, radicals, exponentials, logarithms
import { R, M, P, X, sup, sub, small, fr, sq, lin, poly, choices, gcd } from '../mathkit.js';

const f = 'f', g = 'g';
const cx = (a, b) => b === 0 ? M(a) : a === 0 ? (b === 1 ? '<i>i</i>' : b === -1 ? '−<i>i</i>' : `${M(b)}<i>i</i>`) : `${M(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}<i>i</i>`;
function simpRoot(n) { let out = 1, inn = n; for (let k = 2; k * k <= inn; k++) while (inn % (k * k) === 0) { out *= k; inn /= k * k; } return [out, inn]; }
const rootStr = (o, i) => i === 1 ? String(o) : o === 1 ? sq(i) : `${o}${sq(i)}`;

export const topics = [
  {
    id: 'a2.func', name: 'Functions', short: 'Functions', color: '#5f9bff',
    gen(l) {
      const a = R.nz(-4, 5), b = R.int(-9, 9), c = R.nz(-3, 3), x = R.int(-4, 5);
      if (l === 1) { const p = [c, a, b], v = c * x * x + a * x + b; return { q: small(`If ${f}(${X}) = ${poly(p)}, what is ${f}(${M(x)})?`), a: v, steps: [`Replace every ${X} with ${P(x)}: ${M(c)}${P(x)}² + ${M(a)}${P(x)} + ${P(b)}`, `= ${M(c * x * x)} + ${P(a * x)} + ${P(b)} = <b>${M(v)}</b>`] }; }
      if (l === 2) { const m = R.nz(-4, 4), k = R.int(-6, 6), inner = a * x + b; return { q: small(`${f}(${X}) = ${lin(m, k)} and ${g}(${X}) = ${lin(a, b)}. What is ${f}(${g}(${M(x)}))?`), a: m * inner + k, steps: [`Inside first: ${g}(${M(x)}) = ${M(a)}${P(x)} + ${P(b)} = ${M(inner)}`, `Then ${f}(${M(inner)}) = ${M(m)}${P(inner)} + ${P(k)} = <b>${M(m * inner + k)}</b>`] }; }
      const m = R.pick([2, 3, 4, 5]), k = R.int(-9, 9), y = R.int(-5, 8), ans = m * y + k; return { q: small(`If ${f}(${X}) = ${lin(m, k)}, what is ${sup(f, '−1')}(${M(ans)})?`), a: y, steps: [`The inverse undoes ${f}: solve ${lin(m, k)} = ${M(ans)}`, `${lin(m, 0)} = ${M(ans - k)} → ${X} = <b>${M(y)}</b>`] };
    },
    lesson: {
      title: 'Functions', body: `<p>A <b>function</b> gives exactly one output for each input. ${f}(3) means "put 3 in for ${X}".</p><ul><li><b>Composition</b> ${f}(${g}(${X})): do ${g} first, then put that answer into ${f}.</li><li>The <b>inverse</b> ${sup(f, '−1')} undoes ${f}: if ${f}(2) = 7 then ${sup(f, '−1')}(7) = 2.</li></ul>`,
      examples: [[`${f}(${X}) = ${sup(X, 2)} + 1, ${f}(3)`, '10'], [`${f}(${X}) = 2${X} + 1, ${sup(f, '−1')}(9)`, '4']]
    }
  },
  {
    id: 'a2.vertex', name: 'Parabolas', short: 'Parabolas', color: '#1dd1a1',
    gen(l) {
      const a = R.nz(-3, 3), h = R.nz(-6, 6), k = R.nz(-9, 9), p = [a, -2 * a * h, a * h * h + k];
      if (l === 1) return { q: small(`What is the <i>x</i>-coordinate of the vertex of ${'y'} = ${poly(p)}?`), a: h, steps: [`Vertex: ${X} = −b ÷ 2a = −(${M(p[1])}) ÷ (2 × ${P(a)})`, `= <b>${M(h)}</b>`] };
      if (l === 2) return { q: small(`What is the ${a > 0 ? 'minimum' : 'maximum'} value of ${'y'} = ${poly(p)}?`), a: k, steps: [`Vertex ${X} = −b ÷ 2a = ${M(h)}`, `Plug in: y = ${M(a)}${P(h)}² ${p[1] < 0 ? '−' : '+'} ${Math.abs(p[1])}${P(h)} + ${P(p[2])} = <b>${M(k)}</b>`] };
      const ok = `(${M(h)}, ${M(k)})`; return { q: small(`What is the vertex of y = ${M(a) === '1' ? '' : M(a) === '−1' ? '−' : M(a)}(${lin(1, -h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}?`), a: ok, choices: choices(ok, [`(${M(-h)}, ${M(k)})`, `(${M(h)}, ${M(-k)})`, `(${M(-h)}, ${M(-k)})`, `(${M(k)}, ${M(h)})`]), steps: [`Vertex form y = a(${X} − h)² + k has vertex (h, k).`, `Watch the sign inside: ${X} ${-h < 0 ? '−' : '+'} ${Math.abs(h)} means h = ${M(h)} → <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Parabolas', body: `<p>The graph of y = a${sup(X, 2)} + b${X} + c is a <b>parabola</b>. It opens up if a &gt; 0 and down if a &lt; 0.</p><ul><li>The <b>vertex</b> (turning point) is at ${X} = ${fr('−b', '2a')}. Plug that in to get y.</li><li><b>Vertex form</b>: y = a(${X} − h)² + k has vertex (h, k).</li><li>The vertex's y is the minimum (opens up) or maximum (opens down).</li></ul>`,
      examples: [[`y = ${sup(X, 2)} − 6${X} + 2`, `${X} = 3, y = −7`]]
    }
  },
  {
    id: 'a2.qf', name: 'The quadratic formula', short: 'Quadratic formula', color: '#feca57',
    gen(l) {
      if (l === 1) { const a = R.nz(-3, 4), b = R.int(-9, 9), c = R.int(-9, 9), D = b * b - 4 * a * c; return { q: small(`What is the discriminant of ${poly([a, b, c])} = 0?`), a: D, steps: [`Discriminant = b² − 4ac`, `${P(b)}² − 4(${M(a)})(${M(c)}) = ${b * b} − ${P(4 * a * c)} = <b>${M(D)}</b>`] }; }
      if (l === 2) { const a = R.nz(-3, 4), b = R.int(-9, 9), c = R.int(-9, 9), D = b * b - 4 * a * c, n = D > 0 ? 2 : D === 0 ? 1 : 0; return { q: small(`How many real solutions does ${poly([a, b, c])} = 0 have?`), a: n, steps: [`Discriminant: ${P(b)}² − 4(${M(a)})(${M(c)}) = ${M(D)}`, `${D > 0 ? 'Positive → 2' : D === 0 ? 'Zero → 1' : 'Negative → 0'} real solutions: <b>${n}</b>`] }; }
      const r = R.int(-6, 6), s = R.int(-6, 6), a = R.int(2, 3), b = -a * (r + s), c = a * r * s, big = Math.max(r, s);
      return { q: small(`Use the quadratic formula. What is the larger solution of ${poly([a, b, c])} = 0?`), a: big, steps: [`${X} = ${fr(`−b ± ${sq('b² − 4ac')}`, '2a')} = ${fr(`${M(-b)} ± ${sq(b * b - 4 * a * c)}`, 2 * a)}`, `${sq(b * b - 4 * a * c)} = ${Math.sqrt(b * b - 4 * a * c)}, so ${X} = ${M(r)} or ${M(s)}`, `Larger: <b>${M(big)}</b>`] };
    },
    lesson: {
      title: 'The Quadratic Formula', body: `<p>For a${sup(X, 2)} + b${X} + c = 0:</p><p style="text-align:center;font-size:22px">${X} = ${fr(`−b ± ${sq('b² − 4ac')}`, '2a')}</p><ul><li>The <b>discriminant</b> b² − 4ac tells how many real solutions: positive → 2, zero → 1, negative → 0 (two complex ones).</li></ul>`,
      examples: [[`${sup(X, 2)} − 4${X} + 3`, 'D = 16 − 12 = 4 → x = (4 ± 2)/2 = 3 or 1']]
    }
  },
  {
    id: 'a2.complex', name: 'Complex numbers', short: 'Complex numbers', color: '#c58bff',
    gen(l) {
      if (l === 1) { const n = R.int(2, 40), ans = ['1', '<i>i</i>', '−1', '−<i>i</i>'][n % 4]; return { q: small(`Simplify ${sup('<i>i</i>', n)}`), a: ans, choices: R.shuffle(['1', '<i>i</i>', '−1', '−<i>i</i>']), steps: [`Powers of <i>i</i> repeat every 4: <i>i</i>, −1, −<i>i</i>, 1.`, `${n} ÷ 4 leaves remainder ${n % 4} → <b>${ans}</b>`] }; }
      const a = R.int(-6, 6), b = R.nz(-6, 6), c = R.int(-6, 6), d = R.nz(-6, 6);
      if (l === 2) { const ok = cx(a + c, b + d); return { q: small(`Simplify (${cx(a, b)}) + (${cx(c, d)})`), a: ok, choices: choices(ok, [cx(a + c, b - d), cx(a - c, b + d), cx(a + c + b + d, 0), cx(b + d, a + c)], () => cx(R.int(-9, 9), R.nz(-9, 9))), steps: [`Add the real parts: ${M(a)} + ${P(c)} = ${M(a + c)}`, `Add the imaginary parts: ${M(b)} + ${P(d)} = ${M(b + d)} → <b>${ok}</b>`] }; }
      const re = a * c - b * d, im = a * d + b * c, ok = cx(re, im);
      return { q: small(`Multiply (${cx(a, b)})(${cx(c, d)})`), a: ok, choices: choices(ok, [cx(a * c + b * d, im), cx(re, a * d - b * c), cx(a * c, b * d), cx(-re, im)], () => cx(R.int(-40, 40), R.nz(-40, 40))), steps: [`FOIL: ${M(a * c)} + ${M(a * d)}<i>i</i> + ${M(b * c)}<i>i</i> + ${M(b * d)}<i>i</i>²`, `<i>i</i>² = −1, so ${M(b * d)}<i>i</i>² = ${M(-b * d)}`, `Combine: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Complex Numbers', body: `<p><i>i</i> is the number whose square is −1: <i>i</i>² = −1. A <b>complex number</b> looks like a + b<i>i</i>.</p><ul><li>Powers of <i>i</i> cycle: <i>i</i>, −1, −<i>i</i>, 1, <i>i</i>, …</li><li>Add: real parts together, imaginary parts together.</li><li>Multiply with FOIL, then change <i>i</i>² to −1.</li></ul>`,
      examples: [['(2 + 3i)(1 − i)', '2 − 2i + 3i − 3i² = 5 + i']]
    }
  },
  {
    id: 'a2.rad', name: 'Radicals', short: 'Radicals', color: '#ff9f43',
    gen(l) {
      if (l === 1) { const o = R.int(2, 6), i = R.pick([2, 3, 5, 6, 7]), n = o * o * i, ok = rootStr(o, i); return { q: small(`Simplify ${sq(n)}`), a: ok, choices: choices(ok, [rootStr(i, o * o), rootStr(o * o, i), rootStr(o + 1, i), rootStr(o, i * 2), rootStr(2 * o, i)]), steps: [`Find the biggest perfect square factor: ${n} = ${o * o} × ${i}`, `${sq(o * o)} × ${sq(i)} = <b>${ok}</b>`] }; }
      if (l === 2) { const i = R.pick([2, 3, 5]), a = R.int(1, 5), b = R.int(2, 4), [o2] = [b], n2 = b * b * i, ok = rootStr(a + b, i); return { q: small(`Simplify ${rootStr(a, i)} + ${sq(n2)}`), a: ok, choices: choices(ok, [rootStr(a + n2, i), rootStr(a, i + n2), rootStr(a * b, i), rootStr(a + b + 1, i)]), steps: [`${sq(n2)} = ${rootStr(b, i)}`, `Like radicals add: ${a} + ${b} = ${a + b} → <b>${ok}</b>`] }; }
      const n = R.int(2, 9) ** 3, ok = Math.round(Math.cbrt(n)); return { q: small(`Evaluate ${sup('', 3)}${sq(n)} (cube root)`), a: ok, steps: [`What number times itself 3 times is ${n}?`, `${ok} × ${ok} × ${ok} = ${n} → <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Radicals', body: `<ul><li>Simplify by pulling out perfect squares: ${sq(50)} = ${sq(25)} × ${sq(2)} = 5${sq(2)}.</li><li>Only <b>like radicals</b> add: 2${sq(3)} + 5${sq(3)} = 7${sq(3)}.</li><li>Cube root: <sup>3</sup>${sq(64)} = 4 because 4 × 4 × 4 = 64.</li></ul>`,
      examples: [[sq(72), `6${sq(2)}`], [`${sq(8)} + ${sq(18)}`, `2${sq(2)} + 3${sq(2)} = 5${sq(2)}`]]
    }
  },
  {
    id: 'a2.expo', name: 'Exponential equations', short: 'Exponentials', color: '#ff6bcb',
    gen(l) {
      const b = R.pick([2, 3, 5]), e = R.int(2, b === 2 ? 7 : 4);
      if (l === 1) return { q: `${small('Solve for ' + X)}${sup(b, X)} = ${b ** e}`, a: e, steps: [`Write ${b ** e} as a power of ${b}: ${sup(b, e)}`, `Same base → same exponent: ${X} = <b>${e}</b>`] };
      if (l === 2) { const k = R.int(1, 4), x = e - k; return { q: `${small('Solve for ' + X)}${sup(b, `${X} + ${k}`)} = ${b ** e}`, a: x, steps: [`${b ** e} = ${sup(b, e)}, so ${X} + ${k} = ${e}`, `${X} = <b>${M(x)}</b>`] }; }
      const p = R.pick([100, 200, 500, 1000]), r = R.pick([2, 3]), t = R.int(2, 4); return { q: small(`A colony of ${p} bacteria ${r === 2 ? 'doubles' : 'triples'} every hour. How many are there after ${t} hours?`), a: p * r ** t, steps: [`Growth: P = ${p} × ${sup(r, 't')}`, `${p} × ${sup(r, t)} = ${p} × ${r ** t} = <b>${(p * r ** t).toLocaleString('en-US')}</b>`] };
    },
    lesson: {
      title: 'Exponential Equations', body: `<ul><li>If the bases are the same, the exponents must be equal: ${sup(2, X)} = ${sup(2, 5)} → ${X} = 5.</li><li>Rewrite numbers as powers: 81 = ${sup(3, 4)}, 32 = ${sup(2, 5)}.</li><li><b>Exponential growth</b>: amount = start × (growth factor)<sup>time</sup>.</li></ul>`,
      examples: [[`${sup(3, X)} = 27`, `${X} = 3`], ['50 doubling 3 times', '50 × 8 = 400']]
    }
  },
  {
    id: 'a2.log', name: 'Logarithms', short: 'Logarithms', color: '#ff5964',
    gen(l) {
      const b = R.pick([2, 3, 4, 5, 10]), e = R.int(b === 10 ? 1 : 2, b === 2 ? 6 : 4);
      if (l === 1) return { q: small(`Evaluate ${sub('log', b)} ${b ** e}`), a: e, steps: [`${sub('log', b)} ${b ** e} asks: ${b} to what power is ${b ** e}?`, `${sup(b, e)} = ${b ** e} → <b>${e}</b>`] };
      if (l === 2) { const x = b ** e; return { q: `${small('Solve for ' + X)}${sub('log', b)} ${X} = ${e}`, a: x, steps: [`Rewrite as an exponent: ${X} = ${sup(b, e)}`, `${X} = <b>${x}</b>`] }; }
      const k = R.pick(['prod', 'quot', 'pow']);
      if (k === 'pow') { const n = R.int(2, 5); return { q: small(`Evaluate ${sub('log', 2)} ${sup(8, n)}`), a: 3 * n, steps: [`Power rule: ${sub('log', 2)} ${sup(8, n)} = ${n} · ${sub('log', 2)} 8`, `${n} × 3 = <b>${3 * n}</b>`] }; }
      const u = 2 ** R.int(1, 4), v = 2 ** R.int(1, 4);
      if (k === 'prod') return { q: small(`Evaluate ${sub('log', 2)} ${u} + ${sub('log', 2)} ${v}`), a: Math.log2(u * v), steps: [`Product rule: = ${sub('log', 2)} (${u} × ${v}) = ${sub('log', 2)} ${u * v}`, `${sup(2, Math.log2(u * v))} = ${u * v} → <b>${Math.log2(u * v)}</b>`] };
      return { q: small(`Evaluate ${sub('log', 2)} ${u * v * 4} − ${sub('log', 2)} ${v}`), a: Math.log2(u * 4), steps: [`Quotient rule: = ${sub('log', 2)} (${u * v * 4} ÷ ${v}) = ${sub('log', 2)} ${u * 4}`, `= <b>${Math.log2(u * 4)}</b>`] };
    },
    lesson: {
      title: 'Logarithms', body: `<p>A <b>logarithm</b> is an exponent. ${sub('log', 'b')} y = x means ${sup('b', 'x')} = y.</p><ul><li>${sub('log', 2)} 8 = 3 because ${sup(2, 3)} = 8.</li><li>Product: log(MN) = log M + log N. Quotient: log(M/N) = log M − log N.</li><li>Power: log(${sup('M', 'k')}) = k · log M.</li><li>"log" with no base means base 10.</li></ul>`,
      examples: [[`${sub('log', 3)} 81`, '4'], ['log 1000', '3']]
    }
  },
];

export const chapters = [
  { name: 'Function Factory', topics: ['a2.func'] },
  { name: 'Parabola Peaks', topics: ['a2.vertex', 'a2.qf'] },
  { name: 'Imaginary Isles', topics: ['a2.complex'] },
  { name: 'Root Ravine', topics: ['a2.rad'] },
  { name: 'Growth Gardens', topics: ['a2.expo'] },
  { name: 'Logarithm Lighthouse', topics: ['a2.log'] },
];
