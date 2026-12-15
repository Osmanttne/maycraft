// Grade 8 / Algebra 1: exponent rules, scientific notation, equations, slope, lines, systems, inequalities, polynomials, factoring, quadratics
import { R, M, P, X, Y, sup, sub, small, fr, expr, lin, poly, choices, showFrac, gcd } from '../mathkit.js';

const solveFor = (v = X) => small('Solve for ' + v);
const xp = e => e === 1 ? X : e === 0 ? '1' : sup(X, e);

export const topics = [
  {
    id: 'a1.exp', name: 'Exponent rules', short: 'Exponent rules', color: '#1dd1a1',
    gen(l) {
      const a = R.int(2, 9), b = R.int(2, 9);
      if (l === 1) return { q: `${small('Simplify. What is the exponent?')}${sup(X, a)} · ${sup(X, b)} = ${sup(X, '?')}`, a: a + b, steps: [`Same base multiplied: <b>add</b> the exponents.`, `${a} + ${b} = <b>${a + b}</b>`] };
      if (l === 2) { if (R.coin()) { const big = a + b; return { q: `${small('What is the exponent?')}${fr(sup(X, big), sup(X, b))} = ${sup(X, '?')}`, a: a, steps: [`Same base divided: <b>subtract</b> the exponents.`, `${big} − ${b} = <b>${a}</b>`] }; } return { q: `${small('What is the exponent?')}(${sup(X, a)})<sup>${b}</sup> = ${sup(X, '?')}`, a: a * b, steps: [`Power of a power: <b>multiply</b> the exponents.`, `${a} × ${b} = <b>${a * b}</b>`] }; }
      const k = R.int(2, 4), e = R.int(2, 3), n = R.int(2, 3); return { q: `${small('Evaluate')}(${k}${sup(X, n)})<sup>${e}</sup> when ${X} = 1`, a: k ** e, steps: [`(${k}${sup(X, n)})<sup>${e}</sup> = ${sup(k, e)}${sup(X, n * e)}`, `With ${X} = 1, ${sup(X, n * e)} = 1, so it's ${sup(k, e)} = <b>${k ** e}</b>`] };
    },
    lesson: {
      title: 'Exponent Rules', body: `<ul><li><b>Multiply</b>, same base → add exponents: ${sup(X, 3)} · ${sup(X, 4)} = ${sup(X, 7)}</li><li><b>Divide</b>, same base → subtract: ${sup(X, 9)} ÷ ${sup(X, 2)} = ${sup(X, 7)}</li><li><b>Power of a power</b> → multiply: (${sup(X, 3)})<sup>2</sup> = ${sup(X, 6)}</li><li>${sup(X, 0)} = 1 and ${sup(X, '−n')} = ${fr(1, sup(X, 'n'))}</li></ul>`,
      examples: [[`${sup(X, 5)} · ${X}`, sup(X, 6)], [`(2${sup(X, 2)})<sup>3</sup>`, `8${sup(X, 6)}`]]
    }
  },
  {
    id: 'a1.sci', name: 'Scientific notation', short: 'Sci notation', color: '#48dbfb',
    gen(l) {
      if (l === 1) { const d = R.int(1, 9), f = R.int(0, 9), e = R.int(3, 8), n = (d * 10 + f) * 10 ** (e - 1); return { q: `${small('Fill in the exponent')}${n.toLocaleString('en-US')} = ${d}.${f} × ${sup(10, '?')}`, a: e, steps: [`Move the decimal point left until one digit is in front: ${d}.${f}`, `It moved ${e} places, so the exponent is <b>${e}</b>`] }; }
      if (l === 2) { const d = R.int(1, 9), f = R.int(1, 9), e = R.int(2, 5); return { q: `${small('Fill in the exponent')}0.${'0'.repeat(e - 1)}${d}${f} = ${d}.${f} × ${sup(10, '?')}`, a: -e, steps: [`Move the point right until one nonzero digit is in front.`, `It moved ${e} places right, so the exponent is <b>−${e}</b>`] }; }
      const a = R.int(2, 4), b = R.int(2, 4), e1 = R.int(2, 6), e2 = R.int(2, 6); return { q: `${small('Fill in the exponent')}(${a} × ${sup(10, e1)}) × (${b} × ${sup(10, e2)}) = ${a * b >= 10 ? (a * b / 10) : a * b} × ${sup(10, '?')}`, a: e1 + e2 + (a * b >= 10 ? 1 : 0), steps: [`Multiply the numbers: ${a} × ${b} = ${a * b}. Add the exponents: ${e1} + ${e2} = ${e1 + e2}`, a * b >= 10 ? `${a * b} = ${a * b / 10} × 10, so one more: <b>${e1 + e2 + 1}</b>` : `<b>${e1 + e2}</b>`] };
    },
    lesson: {
      title: 'Scientific Notation', body: `<p>Very big and very small numbers are written as (a number from 1 to 10) × (a power of 10).</p><ul><li>45,000 = 4.5 × ${sup(10, 4)} (the point moved 4 places left)</li><li>0.0032 = 3.2 × ${sup(10, '−3')} (moved 3 places right → negative)</li><li>Multiplying: multiply the numbers, add the exponents.</li></ul>`,
      examples: [['6,200,000', `6.2 × ${sup(10, 6)}`], ['0.05', `5 × ${sup(10, '−2')}`]]
    }
  },
  {
    id: 'a1.solve', name: 'Multi-step equations', short: 'Equations', color: '#5f9bff',
    gen(l) {
      const x = R.int(-9, 12);
      if (l === 1) { const a = R.nz(-6, 9) || 2, b = R.nz(-12, 12), c = a * x + b; return { q: `${solveFor()}${lin(a, b)} = ${M(c)}`, a: x, steps: [`Undo the ${M(b)}: ${lin(a, 0)} = ${M(c - b)}`, `Divide by ${M(a)}: ${X} = <b>${M(x)}</b>`] }; }
      if (l === 2) { const a = R.int(2, 6), b = R.nz(-8, 8), c = R.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== a)), d = c * x - a * (x + b); return { q: `${solveFor()}${a}(${lin(1, b)}) = ${lin(c, -d)}`, a: x, steps: [`Distribute: ${lin(a, a * b)} = ${lin(c, -d)}`, `Get ${X} terms together: ${lin(a - c, 0)} = ${M(-d - a * b)}`, `${X} = <b>${M(x)}</b>`] }; }
      const k = R.pick([2, 3, 4, 5]), a = R.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter(v => gcd(v, k) === 1)), b = R.nz(-10, 10); const xx = k * R.int(-4, 6), c = a * xx / k + b;
      return { q: `${solveFor()}${fr(lin(a, 0), k)} + ${P(b)} = ${M(c)}`, a: xx, steps: [`Subtract ${M(b)}: ${fr(lin(a, 0), k)} = ${M(c - b)}`, `Multiply by ${k}: ${lin(a, 0)} = ${M((c - b) * k)}`, `Divide by ${M(a)}: ${X} = <b>${M(xx)}</b>`] };
    },
    lesson: {
      title: 'Multi-Step Equations', body: `<ol><li>Clear parentheses (distribute) and fractions (multiply everything by the bottom number).</li><li>Combine like terms on each side.</li><li>Move all ${X} terms to one side and numbers to the other.</li><li>Divide by the number in front of ${X}.</li><li>Check by plugging in.</li></ol>`,
      examples: [[`3(${X} − 2) = ${X} + 4`, `3${X} − 6 = ${X} + 4 → 2${X} = 10 → ${X} = 5`]]
    }
  },
  {
    id: 'a1.slope', name: 'Slope', short: 'Slope', color: '#ff9f43',
    gen(l) {
      const m = l === 1 ? R.nz(-5, 5) : R.pick([[1, 2], [2, 3], [-1, 2], [3, 4], [-2, 5], [3, 2], [-4, 3]]);
      const [num, den] = Array.isArray(m) ? m : [m, 1], k = R.int(1, 3), x1 = R.int(-6, 6), y1 = R.int(-6, 6), x2 = x1 + den * k, y2 = y1 + num * k, ok = showFrac(num, den);
      if (l === 3) { const b = R.int(-8, 8); return { q: small(`What is the slope of the line ${expr([[den, Y]])} = ${lin(num, b * den)}?`), a: ok, choices: choices(ok, [showFrac(den, num), showFrac(-num, den), String(b), showFrac(num + den, den)], () => showFrac(R.nz(-6, 6), R.int(1, 4))), steps: [`Get ${Y} alone by dividing everything by ${den}: ${Y} = ${fr(num, den)}${X} + …`, `The number in front of ${X} is the slope: <b>${ok}</b>`] }; }
      return { q: small(`What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`), a: ok, choices: choices(ok, [showFrac(den, num), showFrac(-num, den), showFrac(num + 1, den), showFrac(y2 + y1, x2 + x1 || 1)], () => showFrac(R.nz(-6, 6), R.int(1, 4))), steps: [`slope = rise ÷ run = (${y2} − ${P(y1)}) ÷ (${x2} − ${P(x1)})`, `= ${M(y2 - y1)} ÷ ${M(x2 - x1)} = <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Slope', body: `<p>The <b>slope</b> tells how steep a line is: <b>rise over run</b>.</p><p style="text-align:center">m = ${fr(`${sub('y', 2)} − ${sub('y', 1)}`, `${sub('x', 2)} − ${sub('x', 1)}`)}</p><ul><li>Positive slope goes up to the right, negative goes down.</li><li>In ${Y} = m${X} + b, m is the slope and b is where the line crosses the ${Y}-axis.</li></ul>`,
      examples: [['(1, 2) and (3, 8)', '6 ÷ 2 = 3'], [`${Y} = −2${X} + 5`, 'slope −2']]
    }
  },
  {
    id: 'a1.line', name: 'Graphing lines', short: 'Lines', color: '#feca57',
    gen(l) {
      const m = R.nz(-5, 5), b = R.int(-9, 9), x = R.int(-5, 6);
      if (l === 1) return { q: `${small(`If ${Y} = ${lin(m, b)}, what is ${Y} when ${X} = ${M(x)}?`)}`, a: m * x + b, steps: [`Plug in: ${Y} = ${M(m)}(${M(x)}) + ${P(b)}`, `= ${M(m * x)} + ${P(b)} = <b>${M(m * x + b)}</b>`] };
      if (l === 2) { const y = m * x + b; return { q: small(`A line has slope ${M(m)} and goes through (${x}, ${y}). What is its ${Y}-intercept?`), a: b, steps: [`Use ${Y} = m${X} + b: ${M(y)} = ${M(m)}(${M(x)}) + b`, `${M(y)} = ${M(m * x)} + b → b = <b>${M(b)}</b>`] }; }
      const ok = `${Y} = ${lin(m, b)}`, x1 = R.int(-3, 3), x2 = x1 + R.int(1, 3);
      return { q: small(`Which equation is the line through (${x1}, ${m * x1 + b}) and (${x2}, ${m * x2 + b})?`), a: ok, choices: choices(ok, [`${Y} = ${lin(-m, b)}`, `${Y} = ${lin(m, -b)}`, `${Y} = ${lin(b || 1, m)}`, `${Y} = ${lin(m, b + 1)}`]), steps: [`Slope: (${m * x2 + b} − ${P(m * x1 + b)}) ÷ (${x2} − ${P(x1)}) = ${M(m)}`, `Plug a point into ${Y} = ${M(m)}${X} + b to get b = ${M(b)}`, `<b>${ok}</b>`] };
    },
    lesson: {
      title: 'Graphing Lines', body: `<p><b>Slope-intercept form</b>: ${Y} = m${X} + b</p><ul><li>m = slope, b = ${Y}-intercept (where it crosses the ${Y}-axis, at ${X} = 0).</li><li>To find b from a point: plug the point and slope in and solve.</li><li>To graph: start at (0, b), then use rise/run to find more points.</li></ul>`,
      examples: [[`${Y} = 2${X} − 3 at ${X} = 4`, '8 − 3 = 5'], ['slope 3 through (1, 7)', '7 = 3 + b → b = 4']]
    }
  },
  {
    id: 'a1.sys', name: 'Systems of equations', short: 'Systems', color: '#c58bff',
    gen(l) {
      const x = R.int(-6, 8), y = R.int(-6, 8), want = R.coin() ? 'x' : 'y', ans = want === 'x' ? x : y;
      if (l === 1) { const a = R.int(1, 4); return { q: `${small(`Solve the system. What is <i>${want}</i>?`)}${X} + ${Y} = ${M(x + y)}<br>${X} − ${Y} = ${M(x - y)}`, a: ans, steps: [`Add the equations: 2${X} = ${M(2 * x)}, so ${X} = ${M(x)}`, `Then ${Y} = ${M(x + y)} − ${P(x)} = ${M(y)}`, `<i>${want}</i> = <b>${M(ans)}</b>`] }; }
      if (l === 2) { const m = R.pick([-3, -2, 1, 2, 3, 4]), b = y - m * x; return { q: `${small(`Solve the system. What is <i>${want}</i>?`)}${Y} = ${lin(m, b)}<br>${lin(1, 0)} + ${Y} = ${M(x + y)}`, a: ans, steps: [`Substitute: ${X} + (${lin(m, b)}) = ${M(x + y)}`, `${lin(1 + m, b)} = ${M(x + y)} → ${X} = ${M(x)}, ${Y} = ${M(y)}`, `<i>${want}</i> = <b>${M(ans)}</b>`] }; }
      let a = R.int(1, 5), b = R.nz(-4, 4), c = R.int(1, 5), d = R.nz(-4, 4); if (a * d - b * c === 0) d += 1;
      return { q: `${small(`Solve the system. What is <i>${want}</i>?`)}${expr([[a, X], [b, Y]])} = ${M(a * x + b * y)}<br>${expr([[c, X], [d, Y]])} = ${M(c * x + d * y)}`, a: ans, steps: [`Multiply the equations so one variable has opposite numbers in front, then add to eliminate it.`, `That gives ${X} = ${M(x)} and ${Y} = ${M(y)}. Check both equations ✓`, `<i>${want}</i> = <b>${M(ans)}</b>`] };
    },
    lesson: {
      title: 'Systems of Equations', body: `<p>A <b>system</b> is two equations that share the same ${X} and ${Y}. The solution is the point where both lines meet.</p><ul><li><b>Elimination</b>: add or subtract the equations (multiplying first if needed) so one variable cancels.</li><li><b>Substitution</b>: if one equation says ${Y} = …, put that into the other equation.</li></ul>`,
      examples: [[`${X} + ${Y} = 10, ${X} − ${Y} = 4`, `add: 2${X} = 14 → ${X} = 7, ${Y} = 3`]]
    }
  },
  {
    id: 'a1.ineq', name: 'Inequalities', short: 'Inequalities', color: '#ff6bcb',
    gen(l) {
      const x = R.int(-8, 10), sgn = R.pick(['<', '>', '≤', '≥']), flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
      let a = l === 1 ? 1 : l === 2 ? R.int(2, 6) : -R.int(2, 6); const b = R.nz(-10, 10), c = a * x + b, rs = a < 0 ? flip[sgn] : sgn, ok = `${X} ${rs} ${M(x)}`;
      return { q: `${solveFor()}${lin(a, b)} ${sgn} ${M(c)}`, a: ok, choices: choices(ok, [`${X} ${flip[rs]} ${M(x)}`, `${X} ${rs} ${M(-x)}`, `${X} ${rs} ${M(x + 1)}`, `${X} ${flip[rs]} ${M(-x)}`].filter((v, i, arr) => arr.indexOf(v) === i)), steps: [`Undo the ${M(b)}: ${lin(a, 0)} ${sgn} ${M(c - b)}`, a === 1 ? `That's it: <b>${ok}</b>` : `Divide by ${M(a)}${a < 0 ? ' — dividing by a negative <b>flips</b> the sign' : ''}: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Inequalities', body: `<p>Solve inequalities just like equations, with <b>one special rule</b>:</p><p style="text-align:center"><b>Multiplying or dividing by a negative number flips the sign.</b></p><ul><li>2${X} + 1 &lt; 9 → 2${X} &lt; 8 → ${X} &lt; 4</li><li>−3${X} ≤ 12 → ${X} ≥ −4 (flipped!)</li></ul>`,
      examples: [[`${X} − 5 > 2`, `${X} > 7`], [`−2${X} < 6`, `${X} > −3`]]
    }
  },
  {
    id: 'a1.poly', name: 'Adding and multiplying polynomials', short: 'Polynomials', color: '#ff7a59',
    gen(l) {
      if (l === 1) { const p = [R.nz(-5, 6), R.int(-9, 9), R.int(-9, 9)], q = [R.nz(-5, 6), R.int(-9, 9), R.int(-9, 9)], s = p.map((v, i) => v + q[i]); const ok = poly(s); return { q: `${small('Simplify')}(${poly(p)}) + (${poly(q)})`, a: ok, choices: choices(ok, [poly(p.map((v, i) => v - q[i])), poly([s[0], s[1], -s[2]]), poly([s[0], -s[1], s[2]]), poly([s[0] + 1, s[1], s[2]])]), steps: [`Combine like terms: ${sup(X, 2)} terms, then ${X} terms, then numbers.`, `<b>${ok}</b>`] }; }
      const a = l === 2 ? 1 : R.int(2, 3), b = R.nz(-9, 9), c = R.int(1, 3), d = R.nz(-9, 9), r = [a * c, a * d + b * c, b * d], ok = poly(r);
      return { q: `${small('Multiply')}(${lin(a, b)})(${lin(c, d)})`, a: ok, choices: choices(ok, [poly([a * c, 0, b * d]), poly([a * c, a * d - b * c, b * d]), poly([a * c, a * d + b * c, b + d]), poly([a * c, -(a * d + b * c), b * d])]), steps: [`FOIL: First ${lin(a, 0)} · ${lin(c, 0)} = ${poly([a * c, 0, 0])}, Outer ${lin(a, 0)} · ${M(d)} = ${lin(a * d, 0)}, Inner ${M(b)} · ${lin(c, 0)} = ${lin(b * c, 0)}, Last ${M(b)} · ${P(d)} = ${M(b * d)}`, `Combine the middle terms: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Polynomials', body: `<ul><li><b>Adding</b>: combine like terms (same variable and power).</li><li><b>Multiplying binomials</b> with <b>FOIL</b>: First, Outer, Inner, Last, then combine.</li><li>(${X} + 3)(${X} − 5) = ${sup(X, 2)} − 5${X} + 3${X} − 15 = ${sup(X, 2)} − 2${X} − 15</li></ul>`,
      examples: [[`(${X} + 2)(${X} + 4)`, `${sup(X, 2)} + 6${X} + 8`]]
    }
  },
  {
    id: 'a1.factor', name: 'Factoring', short: 'Factoring', color: '#8e7dff',
    gen(l) {
      if (l === 1) { const g = R.int(2, 9), a = R.int(1, 6), b = R.nz(-9, 9); if (gcd(a, b) !== 1) return this.gen(l); const ok = `${g}(${lin(a, b)})`; return { q: `${small('Factor out the GCF')}${lin(g * a, g * b)}`, a: ok, choices: choices(ok, [`${g}(${lin(a, g * b)})`, `${g * a}(${lin(1, b)})`, `${g}(${lin(a, -b)})`, `${X}(${lin(g * a, g * b)})`]), steps: [`The biggest number that divides ${g * a} and ${M(g * b)} is ${g}.`, `<b>${ok}</b>`] }; }
      const p = R.nz(-9, 9), q = R.nz(-9, 9), f = (u, v) => `(${lin(1, u)})(${lin(1, v)})`, ok = f(p, q);
      if (l === 3 && R.coin()) { const k = R.int(2, 9), okd = f(k, -k); return { q: `${small('Factor')}${poly([1, 0, -k * k])}`, a: okd, choices: choices(okd, [`(${lin(1, -k)})<sup>2</sup>`, `(${lin(1, k)})<sup>2</sup>`, f(k * k, -1), f(-k, -k)]), steps: [`Difference of squares: a² − b² = (a + b)(a − b)`, `${sup(X, 2)} − ${k * k} = <b>${okd}</b>`] }; }
      return { q: `${small('Factor')}${poly([1, p + q, p * q])}`, a: ok, choices: choices(ok, [f(-p, -q), f(p, -q), f(p + q, p * q === 0 ? 1 : 1), f(-p, q)].filter(s => s !== ok)), steps: [`Find two numbers that multiply to ${M(p * q)} and add to ${M(p + q)}: ${M(p)} and ${M(q)}.`, `<b>${ok}</b>`] };
    },
    lesson: {
      title: 'Factoring', body: `<p>Factoring is multiplying in reverse.</p><ul><li><b>GCF</b> first: 6${X} + 9 = 3(2${X} + 3).</li><li><b>Trinomials</b> ${sup(X, 2)} + b${X} + c: find two numbers that <b>multiply to c</b> and <b>add to b</b>. ${sup(X, 2)} + 5${X} + 6 = (${X} + 2)(${X} + 3).</li><li><b>Difference of squares</b>: ${sup(X, 2)} − 25 = (${X} + 5)(${X} − 5).</li></ul>`,
      examples: [[`${sup(X, 2)} − ${X} − 12`, `(${X} − 4)(${X} + 3)`]]
    }
  },
  {
    id: 'a1.quad', name: 'Solving quadratics', short: 'Quadratics', color: '#ff5964',
    gen(l) {
      if (l === 1) { const r = R.int(2, 12); return { q: `${small('Find the positive solution')}${sup(X, 2)} = ${r * r}`, a: r, steps: [`Take the square root of both sides: ${X} = ±${r}`, `Positive solution: <b>${r}</b>`] }; }
      let p = R.int(-9, 9), q = R.int(-9, 9); while (p === q) q = R.int(-9, 9); const big = Math.max(p, q);
      return { q: `${small('Solve. Give the larger solution.')}${poly([1, -(p + q), p * q])} = 0`, a: big, steps: [`Factor: (${lin(1, -p)})(${lin(1, -q)}) = 0`, `Zero product property: ${X} = ${M(p)} or ${X} = ${M(q)}`, `Larger: <b>${M(big)}</b>`] };
    },
    lesson: {
      title: 'Solving Quadratics', body: `<ul><li>${sup(X, 2)} = 49 → ${X} = ±7 (two answers!)</li><li>Set the equation equal to 0, factor, and use the <b>zero product property</b>: if A·B = 0, then A = 0 or B = 0.</li><li>${sup(X, 2)} − 5${X} + 6 = 0 → (${X} − 2)(${X} − 3) = 0 → ${X} = 2 or ${X} = 3</li></ul>`,
      examples: [[`${sup(X, 2)} + ${X} − 6 = 0`, `(${X} + 3)(${X} − 2) → ${X} = −3 or 2`]]
    }
  },
];

export const chapters = [
  { name: 'Power Plateau', topics: ['a1.exp', 'a1.sci'] },
  { name: 'Balance Bay', topics: ['a1.solve'] },
  { name: 'Slope Slopes', topics: ['a1.slope', 'a1.line'] },
  { name: 'Crossroads', topics: ['a1.sys', 'a1.ineq'] },
  { name: 'Polynomial Pools', topics: ['a1.poly'] },
  { name: 'Factor Fortress', topics: ['a1.factor', 'a1.quad'] },
];
