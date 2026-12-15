// Grade 5: fractions - pictures, equivalent, simplifying, comparing, adding, mixed numbers, multiplying, dividing
import { R, small, fr, choices, bar, showFrac, frac, gcd, lcm } from '../mathkit.js';

const F = (n, d) => showFrac(n, d), FM = (n, d) => showFrac(n, d, true);
// wrong answers students often give for a fraction result
const near = (n, d, fmt = F) => [fmt(n + 1, d), fmt(n, d + 1), fmt(Math.max(1, n - 1), d), fmt(d, n), fmt(n + d, d * 2), fmt(n * 2, d)];

export const topics = [
  {
    id: 'g5.pics', name: 'Fractions of a whole', short: 'Fraction pictures', color: '#ff6bcb',
    gen(l) {
      if (l === 3) { const d = R.pick([2, 3, 4, 5, 6, 8, 10]), n = R.int(1, d - 1), k = d * R.int(2, 6); return { q: small(`What is ${fr(n, d)} of ${k}?`), a: k / d * n, steps: [`Split ${k} into ${d} equal parts: ${k} ÷ ${d} = ${k / d}`, `Take ${n} of those parts: ${k / d} × ${n} = <b>${k / d * n}</b>`] }; }
      const d = R.int(2, l === 1 ? 6 : 10), n = R.int(1, d - 1), ok = fr(n, d);
      return { q: `${small('What fraction is shaded?')}${bar(d, n)}`, a: ok, choices: choices(ok, [fr(d - n, d), fr(n, d + 1), fr(d, n), fr(n + 1, d), fr(n, d - 1)]), steps: [`The bottom number (denominator) is how many equal parts: ${d}.`, `The top number (numerator) is how many are shaded: ${n}.`, `So it's <b>${n}/${d}</b>`] };
    },
    lesson: {
      title: 'Fractions of a Whole', body: `<p>A <b>fraction</b> names part of a whole that is split into <b>equal</b> parts.</p><ul><li>The <b>denominator</b> (bottom) says how many equal parts.</li><li>The <b>numerator</b> (top) says how many parts we have.</li><li>${fr(3, 4)} of 20: split 20 into 4 parts (5 each), take 3 parts → 15.</li></ul>`,
      examples: [['3 of 8 parts shaded', fr(3, 8)], [`${fr(2, 3)} of 12`, '12 ÷ 3 = 4, 4 × 2 = 8']]
    }
  },
  {
    id: 'g5.equiv', name: 'Equivalent fractions', short: 'Equivalent', color: '#c58bff',
    gen(l) {
      const d = R.int(2, l === 1 ? 5 : 9), n = R.int(1, d - 1), k = R.int(2, l === 3 ? 9 : 5);
      if (l === 3) return { q: `${small('Find the missing number')}${fr(n * k, '?')} = ${fr(n, d)}`, a: d * k, steps: [`The top went from ${n} to ${n * k}: that's × ${k}.`, `Do the same to the bottom: ${d} × ${k} = <b>${d * k}</b>`] };
      return { q: `${small('Find the missing number')}${fr(n, d)} = ${fr('?', d * k)}`, a: n * k, steps: [`The bottom went from ${d} to ${d * k}: that's × ${k}.`, `Do the same to the top: ${n} × ${k} = <b>${n * k}</b>`] };
    },
    lesson: {
      title: 'Equivalent Fractions', body: `<p>Fractions that look different can be the <b>same amount</b>: ${fr(1, 2)} = ${fr(2, 4)} = ${fr(4, 8)}.</p><ul><li>Multiply the top and bottom by the <b>same number</b> and the value doesn't change (it's like multiplying by ${fr(2, 2)} = 1).</li><li>${fr(2, 3)} = ${fr('?', 12)}: 3 × 4 = 12, so 2 × 4 = 8.</li></ul>`,
      examples: [[`${fr(3, 5)} = ${fr('?', 20)}`, '12'], [`${fr(1, 4)} = ${fr(3, '?')}`, '12']]
    }
  },
  {
    id: 'g5.simplify', name: 'Simplifying fractions', short: 'Simplify', color: '#5f9bff',
    gen(l) {
      let n, d; do { d = R.int(2, l === 1 ? 6 : 12); n = R.int(1, d - 1); } while (gcd(n, d) !== 1);
      const k = R.int(2, l === 3 ? 12 : 5), N = n * k, D = d * k, ok = F(n, d);
      if (l === 3 && R.coin()) { const w = R.int(1, 3), top = N + w * D, okm = FM(top, D); return { q: `${small('Write as a mixed number in simplest form')}${fr(top, D)}`, a: okm, choices: choices(okm, [`${w}${fr(N, D)}`, `${w + 1}${fr(n, d)}`, `${w}${fr(d, n)}`, F(top, D)].filter(x => x !== okm), () => `${R.int(1, 4)}${fr(R.int(1, 5), R.int(6, 9))}`), steps: [`${top} ÷ ${D} = ${w} with ${N} left over → ${w}${fr(N, D)}`, `Simplify ${fr(N, D)} by dividing top and bottom by ${k} → <b>${w}${fr(n, d)}</b>`] }; }
      return { q: `${small('Simplify')}${fr(N, D)}`, a: ok, choices: choices(ok, near(n, d).concat([fr(N / gcd(N, 2), D / gcd(N, 2))])), steps: [`Find the biggest number that divides both ${N} and ${D}: ${k}.`, `${N} ÷ ${k} = ${n} and ${D} ÷ ${k} = ${d} → <b>${n}/${d}</b>`] };
    },
    lesson: {
      title: 'Simplifying Fractions', body: `<p>A fraction is in <b>simplest form</b> when no number except 1 divides both the top and the bottom.</p><ul><li>Divide the top and bottom by their <b>greatest common factor</b>: ${fr(12, 18)} → both ÷ 6 → ${fr(2, 3)}.</li><li>Not sure of the biggest? Divide by any common factor and keep going.</li><li>An <b>improper</b> fraction (top bigger) can be a <b>mixed number</b>: ${fr(7, 3)} = 2${fr(1, 3)}.</li></ul>`,
      examples: [[fr(8, 12), fr(2, 3)], [fr(9, 4), '2' + fr(1, 4)]]
    }
  },
  {
    id: 'g5.compare', name: 'Comparing fractions', short: 'Comparing', color: '#1dd1a1',
    gen(l) {
      const fs = []; const seen = new Set();
      while (fs.length < (l === 1 ? 3 : 4)) { const d = l === 1 ? R.pick([2, 3, 4, 5, 6, 8]) : R.int(2, 12), n = R.int(1, d - 1); const v = n / d; if (![...seen].some(x => Math.abs(x - v) < 1e-9)) { seen.add(v); fs.push([n, d]); } }
      if (l === 1) { const d = R.pick([5, 6, 7, 8, 9, 10]), ns = R.shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3); fs.length = 0; ns.forEach(n => fs.push([n, d])); }
      const want = R.coin() ? 'largest' : 'smallest', best = fs.reduce((a, b) => (want === 'largest' ? b[0] / b[1] > a[0] / a[1] : b[0] / b[1] < a[0] / a[1]) ? b : a), ok = fr(...best);
      const L = fs.reduce((a, f) => lcm(a, f[1]), 1);
      return { q: small(`Which fraction is the <b>${want}</b>?`), a: ok, choices: R.shuffle(fs.map(f => fr(...f))), steps: [l === 1 ? `Same bottom numbers: just compare the tops.` : `Give them all the same denominator (${L}): ${fs.map(f => `${fr(...f)} = ${fr(f[0] * L / f[1], L)}`).join(', ')}`, `The ${want} is <b>${best[0]}/${best[1]}</b>`] };
    },
    lesson: {
      title: 'Comparing Fractions', body: `<ul><li>Same <b>denominator</b>? The bigger numerator is bigger: ${fr(5, 8)} &gt; ${fr(3, 8)}.</li><li>Same <b>numerator</b>? The smaller denominator is bigger (bigger pieces): ${fr(1, 3)} &gt; ${fr(1, 5)}.</li><li>Otherwise, rewrite them with a <b>common denominator</b> and compare the tops.</li></ul>`,
      examples: [[`${fr(2, 3)} or ${fr(3, 4)}`, `${fr(8, 12)} vs ${fr(9, 12)} → ${fr(3, 4)} is larger`]]
    }
  },
  {
    id: 'g5.add', name: 'Adding and subtracting fractions', short: 'Add & subtract', color: '#feca57',
    gen(l) {
      if (l === 1) { const d = R.int(3, 12), a = R.int(1, d - 2), b = R.int(1, d - a - 1), sub = R.coin() && a > b; const n = sub ? a - b : a + b, ok = F(n, d);
        return { q: ask(`${fr(a, d)} ${sub ? '−' : '+'} ${fr(b, d)}`), a: ok, choices: choices(ok, [fr(n, d * 2), F(n + 1, d), F(sub ? a + b : Math.abs(a - b) || 1, d), fr(n, d) === ok ? F(n, d + 1) : fr(n, d)]), steps: [`Same denominators: ${sub ? 'subtract' : 'add'} the tops and keep the bottom.`, `${a} ${sub ? '−' : '+'} ${b} = ${n} → ${fr(n, d)}${fr(n, d) !== ok ? ' = ' + ok : ''}`, `= <b>${ok}</b>`] }; }
      const d1 = R.int(2, l === 2 ? 6 : 10), d2 = R.pick([2, 3, 4, 5, 6, 8, 10].filter(x => x !== d1)), a = R.int(1, d1 - 1), b = R.int(1, d2 - 1), L = lcm(d1, d2);
      const sub = l === 3 && a / d1 > b / d2, n = sub ? a * L / d1 - b * L / d2 : a * L / d1 + b * L / d2, ok = FM(n, L);
      return { q: ask(`${fr(a, d1)} ${sub ? '−' : '+'} ${fr(b, d2)}`), a: ok, choices: choices(ok, [F(sub ? Math.abs(a - b) || 1 : a + b, d1 + d2), FM(n + 1, L), FM(sub ? n + 2 : Math.max(1, n - 1), L), F(a + b, d1 * d2), FM(n, L * 2)]), steps: [`Common denominator: ${L}. ${fr(a, d1)} = ${fr(a * L / d1, L)} and ${fr(b, d2)} = ${fr(b * L / d2, L)}`, `${a * L / d1} ${sub ? '−' : '+'} ${b * L / d2} = ${n} → ${fr(n, L)}`, `Simplify: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Adding and Subtracting Fractions', body: `<ul><li><b>Same denominator</b>: add or subtract the numerators and keep the denominator. ${fr(2, 7)} + ${fr(3, 7)} = ${fr(5, 7)}.</li><li><b>Different denominators</b>: first rewrite both with a <b>common denominator</b> (a multiple of both).<br>${fr(1, 3)} + ${fr(1, 4)} = ${fr(4, 12)} + ${fr(3, 12)} = ${fr(7, 12)}</li><li>Never add the bottoms!</li><li>Simplify at the end.</li></ul>`,
      examples: [[`${fr(1, 2)} + ${fr(1, 6)}`, `${fr(3, 6)} + ${fr(1, 6)} = ${fr(4, 6)} = ${fr(2, 3)}`]]
    }
  },
  {
    id: 'g5.mixed', name: 'Mixed numbers', short: 'Mixed numbers', color: '#ff9f43',
    gen(l) {
      const d = R.int(2, 8), n = R.int(1, d - 1), w = R.int(1, 5);
      if (l === 1) { const ok = fr(w * d + n, d); return { q: `${small('Write as an improper fraction')}${w}${fr(n, d)}`, a: ok, choices: choices(ok, [fr(w * n + d, d), fr(w + n, d), fr(w * d + n, w * d), fr(w * d - n, d)], () => fr(w * d + n + R.nz(-3, 3), d)), steps: [`Wholes to parts: ${w} × ${d} = ${w * d}`, `Add the ${n}: ${w * d} + ${n} = ${w * d + n} → <b>${w * d + n}/${d}</b>`] }; }
      const d2 = l === 2 ? d : R.int(2, 8), n2 = R.int(1, d2 - 1), w2 = R.int(1, 4), L = lcm(d, d2), tot = (w * d + n) * (L / d) + (w2 * d2 + n2) * (L / d2), ok = FM(tot, L);
      return { q: ask(`${w}${fr(n, d)} + ${w2}${fr(n2, d2)}`), a: ok, choices: choices(ok, [FM(tot + L, L), FM(tot - 1, L), `${w + w2}${fr(n + n2, d + d2)}`, FM(tot + 1, L)], () => FM(tot + R.nz(-5, 5), L)), steps: [`Add the wholes: ${w} + ${w2} = ${w + w2}`, `Add the fractions${d !== d2 ? ` (common denominator ${L})` : ''}: ${fr(n * L / d, L)} + ${fr(n2 * L / d2, L)} = ${fr(n * L / d + n2 * L / d2, L)}`, `Put together and simplify: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Mixed Numbers', body: `<p>A <b>mixed number</b> has a whole part and a fraction part: 2${fr(1, 3)} means 2 + ${fr(1, 3)}.</p><ul><li>To an improper fraction: whole × bottom + top, over the same bottom. 2${fr(1, 3)} = ${fr(7, 3)}.</li><li>To add mixed numbers, add the wholes and add the fractions. If the fraction part is 1 or more, carry a whole.</li></ul>`,
      examples: [[`3${fr(1, 4)}`, fr(13, 4)], [`1${fr(2, 3)} + 2${fr(2, 3)}`, `3${fr(4, 3)} = 4${fr(1, 3)}`]]
    }
  },
  {
    id: 'g5.mult', name: 'Multiplying fractions', short: 'Multiply', color: '#ff5964',
    gen(l) {
      if (l === 1) { const d = R.int(2, 9), n = R.int(1, d - 1), w = R.int(2, 6), ok = FM(n * w, d); return { q: ask(`${w} × ${fr(n, d)}`), a: ok, choices: choices(ok, [FM(n * w, d * w), FM(n + w, d), FM(n, d * w), FM(n * w + 1, d)]), steps: [`A whole number times a fraction multiplies the top: ${w} × ${n} = ${n * w}`, `${fr(n * w, d)} = <b>${ok}</b>`] }; }
      const a = R.int(1, 7), b = R.int(a + 1, 9), c = R.int(1, 7), d = R.int(c + 1, 10), ok = F(a * c, b * d);
      return { q: ask(`${fr(a, b)} × ${fr(c, d)}`), a: ok, choices: choices(ok, [F(a * d, b * c), F(a + c, b + d), F(a * c, b + d), fr(a * c, b * d) === ok ? F(a * c + 1, b * d) : fr(a * c, b * d)]), steps: [`Multiply the tops: ${a} × ${c} = ${a * c}. Multiply the bottoms: ${b} × ${d} = ${b * d}.`, `${fr(a * c, b * d)} simplified is <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Multiplying Fractions', body: `<p>Multiplying fractions is the easy one: <b>top × top</b> and <b>bottom × bottom</b>, then simplify.</p><ul><li>${fr(2, 3)} × ${fr(3, 5)} = ${fr(6, 15)} = ${fr(2, 5)}</li><li>"Of" means multiply: ${fr(1, 2)} of ${fr(3, 4)} = ${fr(3, 8)}.</li><li>A whole number is a fraction over 1: 4 × ${fr(2, 9)} = ${fr(8, 9)}.</li></ul>`,
      examples: [[`${fr(3, 4)} × ${fr(1, 2)}`, fr(3, 8)], [`3 × ${fr(2, 5)}`, `${fr(6, 5)} = 1${fr(1, 5)}`]]
    }
  },
  {
    id: 'g5.div', name: 'Dividing fractions', short: 'Divide', color: '#8e7dff',
    gen(l) {
      if (l === 1) { const n = R.int(2, 8), d = R.int(2, 5); return { q: small(`How many ${fr(1, d)}s are in ${n}?`) + `${n} ÷ ${fr(1, d)} = ?`, a: n * d, steps: [`Each whole has ${d} pieces of size ${fr(1, d)}.`, `${n} × ${d} = <b>${n * d}</b>`] }; }
      const a = R.int(1, 8), b = R.int(a + 1, 9), c = R.int(1, 8), d = R.int(c + 1, 9), ok = FM(a * d, b * c);
      return { q: ask(`${fr(a, b)} ÷ ${fr(c, d)}`), a: ok, choices: choices(ok, [FM(a * c, b * d), FM(b * c, a * d), FM(a * d + 1, b * c), FM(a + d, b + c)]), steps: [`Keep, change, flip: ${fr(a, b)} × ${fr(d, c)}`, `= ${fr(a * d, b * c)}`, `Simplify: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Dividing Fractions', body: `<p>To divide by a fraction, multiply by its <b>reciprocal</b> (flip it upside down).</p><p style="text-align:center"><b>Keep</b> the first · <b>Change</b> ÷ to × · <b>Flip</b> the second</p><ul><li>${fr(2, 3)} ÷ ${fr(4, 5)} = ${fr(2, 3)} × ${fr(5, 4)} = ${fr(10, 12)} = ${fr(5, 6)}</li><li>3 ÷ ${fr(1, 4)} asks "how many quarters in 3?" → 12.</li></ul>`,
      examples: [[`${fr(1, 2)} ÷ ${fr(1, 4)}`, `${fr(1, 2)} × 4 = 2`]]
    }
  },
];
const ask = q => q + ' = ?';

export const chapters = [
  { name: 'Slice Meadow', topics: ['g5.pics', 'g5.equiv'] },
  { name: 'Simple Springs', topics: ['g5.simplify', 'g5.compare'] },
  { name: 'Common Ground', topics: ['g5.add'] },
  { name: 'Mixed-Up Marsh', topics: ['g5.mixed'] },
  { name: 'Times Thicket', topics: ['g5.mult'] },
  { name: 'Flip Falls', topics: ['g5.div'] },
];
