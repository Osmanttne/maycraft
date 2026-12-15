// Grade 12 / Calculus: limits, the power rule, slopes of tangent lines, the chain and product rules, trig derivatives, optimization, antiderivatives, definite integrals
import { R, M, P, X, sup, small, fr, poly, choices, showFrac } from '../mathkit.js';

const d = (s, v = X) => `${fr('d', 'd' + v)}[${s}]`;
const term = (c, e, v = X) => poly(e === 0 ? [c] : [c, ...Array(e).fill(0)], v);
const derivPoly = cs => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i)); // coefficients, highest power first
const evalPoly = (cs, x) => cs.reduce((acc, c) => acc * x + c, 0);
const INT = '∫';

export const topics = [
  {
    id: 'calc.lim', name: 'Limits', short: 'Limits', color: '#ff5964',
    gen(l) {
      const lim = (a, body) => `lim<sub>${X} → ${M(a)}</sub> ${body}`;
      if (l === 1) { const cs = [R.nz(-3, 3), R.int(-6, 6), R.int(-9, 9)], a = R.int(-4, 4); return { q: small('Evaluate') + lim(a, `(${poly(cs)})`), a: evalPoly(cs, a), steps: [`Polynomials are continuous: just plug in ${X} = ${M(a)}.`, `= <b>${M(evalPoly(cs, a))}</b>`] }; }
      if (l === 2) { const a = R.nz(-6, 6), b = R.int(-6, 6); return { q: small('Evaluate') + lim(a, fr(poly([1, b - a, -a * b]), `${X} ${a < 0 ? '+' : '−'} ${Math.abs(a)}`)), a: a + b, steps: [`Plugging in gives 0/0, so factor: ${poly([1, b - a, -a * b])} = (${X} ${a < 0 ? '+' : '−'} ${Math.abs(a)})(${poly([1, b])})`, `Cancel and plug in: ${M(a)} + ${P(b)} = <b>${M(a + b)}</b>`] }; }
      const a = R.int(1, 9), b = R.nz(-9, 9), c = R.int(1, 9), e = R.int(-9, 9), ok = showFrac(a, c);
      return { q: small('Evaluate') + `lim<sub>${X} → ∞</sub> ${fr(poly([a, b, 1]), poly([c, e, 2]))}`, a: ok, choices: choices(ok, ['0', '∞', showFrac(b, e || 1), showFrac(1, 2), showFrac(c, a)]), steps: [`For very large ${X}, only the highest powers matter: ${fr(`${a}${sup(X, 2)}`, `${c}${sup(X, 2)}`)}`, `Same degree → ratio of leading coefficients: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Limits', body: `<p>A <b>limit</b> asks what value f(${X}) approaches as ${X} gets close to a number.</p><ul><li>For polynomials, just plug in.</li><li>If you get ${fr(0, 0)}, factor and cancel, then plug in.</li><li>As ${X} → ∞ for a fraction of polynomials: same top and bottom degree → ratio of leading coefficients; bigger bottom → 0.</li></ul>`,
      examples: [[`lim<sub>x→3</sub> ${fr('x² − 9', 'x − 3')}`, 'x + 3 → 6']]
    }
  },
  {
    id: 'calc.power', name: 'The power rule', short: 'Power rule', color: '#ff9f43',
    gen(l) {
      if (l === 1) { const c = R.nz(-6, 9), n = R.int(2, 7), ok = term(c * n, n - 1); return { q: small('Find the derivative') + d(term(c, n)), a: ok, choices: choices(ok, [term(c * n, n), term(c, n - 1), term(c * (n - 1), n - 1), term(c * n, n + 1)]), steps: [`Power rule: bring the exponent down and subtract 1.`, `${M(c)} × ${n} = ${M(c * n)}, exponent ${n} − 1 = ${n - 1} → <b>${ok}</b>`] }; }
      const cs = l === 2 ? [R.nz(-6, 6), R.nz(-9, 9), R.int(-9, 9)] : [R.nz(-4, 5), R.int(-6, 6), R.int(-9, 9), R.int(-9, 9)]; const dc = derivPoly(cs), ok = poly(dc);
      return { q: small('Find the derivative') + d(poly(cs)), a: ok, choices: choices(ok, [poly(dc.map((v, i) => i === dc.length - 1 ? v + cs[cs.length - 1] : v)), poly(cs.slice(0, -1)), poly(dc.map((v, i) => i === 0 ? v + 1 : v)), poly(dc.map((v, i) => i === dc.length - 1 ? -v : v))], () => poly(dc.map(v => v + R.nz(-3, 3)))), steps: [`Take the derivative of each term with the power rule. The constant ${M(cs[cs.length - 1])} becomes 0.`, `<b>${ok}</b>`] };
    },
    lesson: {
      title: 'The Power Rule', body: `<p>The <b>derivative</b> gives the slope of a function at every point.</p><p style="text-align:center"><b>${d(sup(X, 'n'))} = n${sup(X, 'n − 1')}</b></p><ul><li>Constants multiply through: ${d(`5${sup(X, 3)}`)} = 15${sup(X, 2)}.</li><li>The derivative of a constant is 0. The derivative of ${X} is 1.</li><li>Take each term separately in a sum.</li></ul>`,
      examples: [[`${sup(X, 4)} − 3${X} + 7`, `4${sup(X, 3)} − 3`]]
    }
  },
  {
    id: 'calc.slope', name: 'Slope of a tangent line', short: 'Tangent slope', color: '#feca57',
    gen(l) {
      const cs = l === 1 ? [R.nz(-3, 4), R.int(-6, 6), R.int(-9, 9)] : [R.nz(-2, 3), R.int(-4, 4), R.int(-6, 6), R.int(-9, 9)], x = R.int(-3, 3), dc = derivPoly(cs), m = evalPoly(dc, x);
      if (l === 3) { const y = evalPoly(cs, x), b = y - m * x; return { q: small(`f(${X}) = ${poly(cs)}. What is the <i>y</i>-intercept of the tangent line at ${X} = ${M(x)}?`), a: b, steps: [`Point: f(${M(x)}) = ${M(y)}. Slope: f′(${X}) = ${poly(dc)}, f′(${M(x)}) = ${M(m)}`, `Tangent: y − ${P(y)} = ${M(m)}(${X} − ${P(x)})`, `At ${X} = 0: y = ${M(y)} − ${P(m)} × ${P(x)} = <b>${M(b)}</b>`] }; }
      return { q: small(`f(${X}) = ${poly(cs)}. What is the slope of the tangent line at ${X} = ${M(x)}?`), a: m, steps: [`f′(${X}) = ${poly(dc)}`, `f′(${M(x)}) = <b>${M(m)}</b>`] };
    },
    lesson: {
      title: 'Slope of a Tangent Line', body: `<p>The derivative f′(a) is the slope of the line that just touches the curve at ${X} = a.</p><ol><li>Find f′(${X}).</li><li>Plug in a to get the slope m.</li><li>For the line: point (a, f(a)), then y − f(a) = m(${X} − a).</li></ol>`,
      examples: [[`f = ${sup(X, 2)} at ${X} = 3`, 'f′ = 2x → slope 6']]
    }
  },
  {
    id: 'calc.chain', name: 'Chain and product rules', short: 'Chain rule', color: '#1dd1a1',
    gen(l) {
      const a = R.int(2, 5), b = R.nz(-6, 6), n = R.int(2, 5);
      if (l === 1 || (l === 3 && R.coin())) { const ok = `${n * a}(${poly([a, b])})${n - 1 > 1 ? `<sup>${n - 1}</sup>` : ''}`; return { q: small('Find the derivative') + d(`(${poly([a, b])})<sup>${n}</sup>`), a: ok, choices: choices(ok, [`${n}(${poly([a, b])})${n - 1 > 1 ? `<sup>${n - 1}</sup>` : ''}`, `${n * a}(${poly([a, b])})<sup>${n}</sup>`, `${a}(${poly([a, b])})${n - 1 > 1 ? `<sup>${n - 1}</sup>` : ''}`, `${n * a}${sup(X, n - 1)}`]), steps: [`Chain rule: derivative of the outside × derivative of the inside.`, `Outside: ${n}(…)${n - 1 > 1 ? `<sup>${n - 1}</sup>` : ''}. Inside: ${d(poly([a, b]))} = ${a}.`, `<b>${ok}</b>`] }; }
      const p = R.int(1, 3), c = R.nz(-5, 5), x = R.int(-2, 3), f = [1, ...Array(p).fill(0)], g = [1, c], fg = evalPoly(derivPoly(f), x) * evalPoly(g, x) + evalPoly(f, x) * 1;
      return { q: small(`h(${X}) = ${poly(f)} · (${poly(g)}). Find h′(${M(x)}).`), a: fg, steps: [`Product rule: h′ = f′g + fg′, with f = ${poly(f)}, g = ${poly(g)}`, `f′ = ${poly(derivPoly(f))}, g′ = 1 → h′(${M(x)}) = ${M(evalPoly(derivPoly(f), x))}·${P(evalPoly(g, x))} + ${P(evalPoly(f, x))}·1`, `= <b>${M(fg)}</b>`] };
    },
    lesson: {
      title: 'Chain and Product Rules', body: `<ul><li><b>Chain rule</b> (a function inside a function): ${d('f(g(x))')} = f′(g(${X})) · g′(${X}). "Outside derivative, keep the inside, times inside derivative."</li><li><b>Product rule</b>: (fg)′ = f′g + fg′.</li></ul>`,
      examples: [[`(3${X} + 1)<sup>4</sup>`, `4(3${X} + 1)³ · 3 = 12(3${X} + 1)³`]]
    }
  },
  {
    id: 'calc.trig', name: 'Derivatives of trig and e', short: 'Trig derivatives', color: '#48dbfb',
    gen(l) {
      const k = R.int(2, 6), F = l === 1 ? [['sin ' + X, 'cos ' + X], ['cos ' + X, '−sin ' + X], ['e<sup>x</sup>', 'e<sup>x</sup>'], ['ln ' + X, fr(1, X)]] : [[`sin ${k}${X}`, `${k} cos ${k}${X}`], [`cos ${k}${X}`, `−${k} sin ${k}${X}`], [`e<sup>${k}x</sup>`, `${k}e<sup>${k}x</sup>`], [`ln ${k}${X}`, fr(1, X)]];
      const [fx, ok] = R.pick(F), pool = F.map(p => p[1]).concat(l === 1 ? ['−cos ' + X, 'sin ' + X, X + 'e<sup>x−1</sup>'] : [`cos ${k}${X}`, `${k} sin ${k}${X}`, `e<sup>${k}x</sup>`, fr(k, X), `−sin ${k}${X}`]);
      return { q: small('Find the derivative') + d(fx), a: ok, choices: choices(ok, R.shuffle(pool.filter(p => p !== ok))), steps: [`Know these: (sin)′ = cos, (cos)′ = −sin, (eˣ)′ = eˣ, (ln ${X})′ = 1/${X}.`, l > 1 ? `Chain rule: multiply by the inside derivative, ${k}${fx.startsWith('ln') ? ' (ln ' + k + 'x = ln ' + k + ' + ln x, so it is just 1/x)' : ''}.` : 'Apply the rule directly.', `<b>${ok}</b>`] };
    },
    lesson: {
      title: 'Derivatives of Trig and e', body: `<ul><li>${d('sin ' + X)} = cos ${X} · ${d('cos ' + X)} = −sin ${X}</li><li>${d('e<sup>x</sup>')} = e<sup>x</sup> (its own derivative!)</li><li>${d('ln ' + X)} = ${fr(1, X)}</li><li>With an inside like 3${X}, multiply by its derivative: (sin 3${X})′ = 3 cos 3${X}.</li></ul>`,
      examples: [['e<sup>5x</sup>', '5e<sup>5x</sup>']]
    }
  },
  {
    id: 'calc.opt', name: 'Optimization', short: 'Optimization', color: '#c58bff',
    gen(l) {
      if (l < 3) { const a = R.nz(-3, 3), h = R.int(-5, 5), k = R.int(-9, 9), cs = [a, -2 * a * h, a * h * h + k]; return { q: small(l === 1 ? `f(${X}) = ${poly(cs)}. At what ${X} does f have a ${a > 0 ? 'minimum' : 'maximum'}?` : `f(${X}) = ${poly(cs)}. What is the ${a > 0 ? 'minimum' : 'maximum'} value of f?`), a: l === 1 ? h : k, steps: [`Set f′(${X}) = ${poly(derivPoly(cs))} = 0 → ${X} = ${M(h)}`, l === 1 ? `<b>${X} = ${M(h)}</b>` : `f(${M(h)}) = <b>${M(k)}</b>`] }; }
      const P_ = R.pick([20, 40, 60, 80, 100, 120]); return { q: small(`A rectangle has perimeter ${P_}. What is the largest possible area?`), a: (P_ / 4) ** 2, steps: [`Sides ${X} and ${P_ / 2} − ${X}: A = ${X}(${P_ / 2} − ${X}) = ${P_ / 2}${X} − ${sup(X, 2)}`, `A′ = ${P_ / 2} − 2${X} = 0 → ${X} = ${P_ / 4} (a square!)`, `A = ${P_ / 4} × ${P_ / 4} = <b>${(P_ / 4) ** 2}</b>`] };
    },
    lesson: {
      title: 'Optimization', body: `<p>Maximum and minimum points happen where the slope is 0.</p><ol><li>Write the thing to maximize or minimize as a function of one variable.</li><li>Take the derivative and set it equal to 0.</li><li>Solve, then check it really is a max or min.</li></ol>`,
      examples: [[`f = ${sup(X, 2)} − 6${X}`, `f′ = 2${X} − 6 = 0 → ${X} = 3`]]
    }
  },
  {
    id: 'calc.anti', name: 'Antiderivatives', short: 'Antiderivatives', color: '#ff6bcb',
    gen(l) {
      const n = R.int(1, 5), k = (n + 1) * R.nz(-4, 5), ok = term(k / (n + 1), n + 1) + ' + C';
      if (l < 3) return { q: small('Find') + `${INT} ${term(k, n)} d${X}`, a: ok, choices: choices(ok, [term(k * n, n - 1) + ' + C', term(k, n + 1) + ' + C', term(k / (n + 1), n + 1), term(k * (n + 1), n + 1) + ' + C']), steps: [`Reverse power rule: add 1 to the exponent, then divide by the new exponent.`, `${M(k)} ÷ ${n + 1} = ${M(k / (n + 1))} → <b>${ok}</b>`, `Don't forget + C!`] };
      const cs = [3 * R.nz(-2, 3), 2 * R.int(-4, 4), R.int(-6, 6)], okp = poly([cs[0] / 3, cs[1] / 2, cs[2], 0]) + ' + C';
      return { q: small('Find') + `${INT} (${poly(cs)}) d${X}`, a: okp, choices: choices(okp, [poly([cs[0] / 3, cs[1] / 2, cs[2], 0]), poly([cs[0], cs[1], cs[2], 0]) + ' + C', poly(derivPoly(cs)) + ' + C', poly([cs[0] / 3, cs[1], cs[2], 0]) + ' + C']), steps: [`Integrate each term: add 1 to each exponent and divide by it.`, `<b>${okp}</b>`] };
    },
    lesson: {
      title: 'Antiderivatives', body: `<p>An <b>antiderivative</b> undoes a derivative.</p><p style="text-align:center"><b>${INT} ${sup(X, 'n')} d${X} = ${fr(sup(X, 'n + 1'), 'n + 1')} + C</b></p><ul><li>+ C because any constant disappears when you take a derivative.</li><li>${INT} 6${sup(X, 2)} d${X} = 2${sup(X, 3)} + C</li></ul>`,
      examples: [[`${INT} 4${sup(X, 3)} d${X}`, `${sup(X, 4)} + C`]]
    }
  },
  {
    id: 'calc.def', name: 'Definite integrals', short: 'Definite integrals', color: '#8e7dff',
    gen(l) {
      const a = R.int(0, 2), b = a + R.int(1, 3);
      if (l === 1) { const c = R.int(1, 6); return { q: small('Evaluate') + `${INT}<sub>${a}</sub><sup>${b}</sup> ${2 * c}${X} d${X}`, a: c * (b * b - a * a), steps: [`Antiderivative: ${c}${sup(X, 2)}`, `${c}(${b})² − ${c}(${a})² = ${c * b * b} − ${c * a * a} = <b>${c * (b * b - a * a)}</b>`] }; }
      const p = 3 * R.int(1, 2), q = 2 * R.int(-2, 3), r = R.int(-4, 4), F = x => (p / 3) * x ** 3 + (q / 2) * x * x + r * x;
      if (l === 2) return { q: small('Evaluate') + `${INT}<sub>${a}</sub><sup>${b}</sup> (${poly([p, q, r])}) d${X}`, a: F(b) - F(a), steps: [`Antiderivative: F(${X}) = ${poly([p / 3, q / 2, r, 0])}`, `F(${b}) − F(${a}) = ${M(F(b))} − ${P(F(a))} = <b>${M(F(b) - F(a))}</b>`] };
      const k = R.int(1, 4), c = 3 * R.int(1, 3), A = c / 3 * k ** 3; return { q: small(`Find the area under y = ${term(c, 2)} from ${X} = 0 to ${X} = ${k}.`), a: A, steps: [`Area = ${INT}<sub>0</sub><sup>${k}</sup> ${term(c, 2)} d${X}. Antiderivative: ${term(c / 3, 3)}`, `${c / 3 === 1 ? '' : c / 3}(${k})³ − 0 = <b>${A}</b>`] };
    },
    lesson: {
      title: 'Definite Integrals', body: `<p>A <b>definite integral</b> ${INT}<sub>a</sub><sup>b</sup> f(${X}) d${X} adds up area under the curve from a to b.</p><p style="text-align:center"><b>Fundamental Theorem</b>: ${INT}<sub>a</sub><sup>b</sup> f(${X}) d${X} = F(b) − F(a)</p><p>where F is any antiderivative of f (no + C needed).</p>`,
      examples: [[`${INT}<sub>0</sub><sup>2</sup> 3${sup(X, 2)} d${X}`, `${sup(X, 3)} → 8 − 0 = 8`]]
    }
  },
];

export const chapters = [
  { name: 'Limit Lagoon', topics: ['calc.lim'] },
  { name: 'Derivative Dunes', topics: ['calc.power', 'calc.slope'] },
  { name: 'Chain Canyon', topics: ['calc.chain'] },
  { name: 'Peak Point', topics: ['calc.trig', 'calc.opt'] },
  { name: 'Antiderivative Abyss', topics: ['calc.anti'] },
  { name: 'Integral Infinity', topics: ['calc.def'] },
];
