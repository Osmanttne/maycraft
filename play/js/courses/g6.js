// Grade 6: decimal place value, adding/multiplying/dividing decimals, fractions as decimals, percents, circles, money
import { R, small, fr, fmtN, money, choices } from '../mathkit.js';

const D = (n, places) => +(n / 10 ** places).toFixed(places); // integer → decimal without float noise
const S = n => fmtN(+n.toFixed(6));
const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Lily', 'Ben'];

export const topics = [
  {
    id: 'g6.place', name: 'Decimal place value', short: 'Decimal places', color: '#ff7a59',
    gen(l) {
      const n = R.int(1001, 99999), v = D(n, 3), s = v.toFixed(3);
      if (l === 1) { const pl = R.pick([['tenths', 1], ['hundredths', 2], ['thousandths', 3]]), dig = +s[s.indexOf('.') + pl[1]]; return { q: small(`In ${s}, what digit is in the <b>${pl[0]}</b> place?`), a: dig, steps: [`After the decimal point the places are tenths, hundredths, thousandths.`, `The ${pl[0]} digit is <b>${dig}</b>`] }; }
      if (l === 2) { const p = R.pick([1, 2]), r = Math.round(n / 10 ** (3 - p)) / 10 ** p; return { q: small(`Round ${s} to the nearest ${p === 1 ? 'tenth' : 'hundredth'}.`), a: r, show: r.toFixed(p), steps: [`Look at the digit just after the ${p === 1 ? 'tenths' : 'hundredths'} place: ${s[s.indexOf('.') + p + 1]}.`, `${+s[s.indexOf('.') + p + 1] >= 5 ? '5 or more: round up' : 'Less than 5: round down'} → <b>${r.toFixed(p)}</b>`] }; }
      const xs = R.shuffle([D(R.int(10, 99), 2), D(R.int(1, 9), 1), D(R.int(100, 999), 3), D(R.int(1, 99), 3)]).map(x => +x.toFixed(3)); const uniq = [...new Set(xs)];
      if (uniq.length < 3) return this.gen(1);
      const ok = String(Math.max(...uniq));
      return { q: small('Which decimal is the <b>largest</b>?'), a: ok, choices: R.shuffle(uniq.map(String)), steps: [`Line up the decimal points and add zeros so they have the same number of places: ${uniq.map(x => x.toFixed(3)).join(', ')}`, `Compare from the left: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Decimal Place Value', body: `<p>Places to the right of the decimal point are fractions of 10:</p><ul><li><b>tenths</b> (0.1 = ${fr(1, 10)}), <b>hundredths</b> (0.01 = ${fr(1, 100)}), <b>thousandths</b> (0.001)</li><li>In 4.372: 3 tenths, 7 hundredths, 2 thousandths.</li><li>To compare, line up the points and fill in zeros: 0.5 = 0.500 is bigger than 0.475.</li></ul>`,
      examples: [['round 3.468 to nearest tenth', '3.5'], ['0.3 or 0.25?', '0.30 > 0.25']]
    }
  },
  {
    id: 'g6.addsub', name: 'Adding and subtracting decimals', short: 'Decimals + −', color: '#feca57',
    gen(l) {
      const pa = l === 1 ? 1 : R.int(1, 2), pb = l === 3 ? R.int(1, 3) : pa, a = R.int(11, 999), b = R.int(11, 999), x = D(a, pa), y = D(b, pb), sub = l > 1 && R.coin();
      const [p, q] = sub && y > x ? [y, x] : [x, y], r = +(sub ? p - q : p + q).toFixed(3);
      return { q: `${S(p)} ${sub ? '−' : '+'} ${S(q)} = ?`, a: r, steps: [`Line up the decimal points (add zeros if needed): ${p.toFixed(3)} ${sub ? '−' : '+'} ${q.toFixed(3)}`, `${sub ? 'Subtract' : 'Add'} like whole numbers and keep the point in line → <b>${S(r)}</b>`] };
    },
    lesson: {
      title: 'Adding and Subtracting Decimals', body: `<p>The one big rule: <b>line up the decimal points</b>.</p><ul><li>Fill empty places with zeros: 4.5 + 2.37 → 4.50 + 2.37 = 6.87.</li><li>Then add or subtract like whole numbers, and bring the decimal point straight down.</li></ul>`,
      examples: [['3.6 + 1.25', '4.85'], ['7.2 − 2.45', '4.75']]
    }
  },
  {
    id: 'g6.mult', name: 'Multiplying decimals', short: 'Decimals ×', color: '#1dd1a1',
    gen(l) {
      if (l === 1) { const a = R.int(11, 999), p = R.int(1, 2), k = R.pick([10, 100, 1000]), x = D(a, p), r = +(x * k).toFixed(3); return { q: `${S(x)} × ${k} = ?`, a: r, steps: [`× ${k} moves the decimal point ${String(k).length - 1} place${k > 10 ? 's' : ''} to the right.`, `<b>${S(r)}</b>`] }; }
      const a = R.int(2, l === 2 ? 9 : 99), b = R.int(11, 99), pa = l === 2 ? 0 : 1, pb = R.int(1, 2), x = D(a, pa), y = D(b, pb), r = D(a * b, pa + pb);
      return { q: `${S(x)} × ${S(y)} = ?`, a: r, steps: [`Ignore the points: ${a} × ${b} = ${a * b}`, `Count decimal places in both numbers: ${pa} + ${pb} = ${pa + pb}`, `Put that many places in the answer: <b>${S(r)}</b>`] };
    },
    lesson: {
      title: 'Multiplying Decimals', body: `<ol><li>Multiply as if there were no decimal points.</li><li>Count the total digits after the decimal points in <b>both</b> numbers.</li><li>Put the point so the answer has that many decimal places.</li></ol><p>Times 10, 100, 1000: move the point 1, 2 or 3 places right.</p>`,
      examples: [['0.3 × 0.4', '3 × 4 = 12, 2 places → 0.12'], ['2.5 × 1.2', '25 × 12 = 300, 2 places → 3.00 = 3']]
    }
  },
  {
    id: 'g6.div', name: 'Dividing decimals', short: 'Decimals ÷', color: '#48dbfb',
    gen(l) {
      if (l === 1) { const b = R.int(2, 9), q = D(R.int(11, 199), 1); return { q: `${S(+(q * b).toFixed(2))} ÷ ${b} = ?`, a: q, steps: [`Divide like whole numbers and put the point in the answer right above the point in the problem.`, `${S(+(q * b).toFixed(2))} ÷ ${b} = <b>${S(q)}</b>`] }; }
      const q = l === 2 ? R.int(2, 40) : D(R.int(12, 99), 1), dv = D(R.int(2, 9), l === 2 ? 1 : 2), n = +(q * dv).toFixed(4), k = l === 2 ? 10 : 100;
      return { q: `${S(n)} ÷ ${S(dv)} = ?`, a: q, steps: [`Make the divisor a whole number: multiply both by ${k}.`, `${S(+(n * k).toFixed(3))} ÷ ${S(+(dv * k).toFixed(3))}`, `= <b>${S(q)}</b>`] };
    },
    lesson: {
      title: 'Dividing Decimals', body: `<ul><li>Dividing <b>by a whole number</b>: divide normally and put the point straight up into the answer. 8.4 ÷ 4 = 2.1</li><li>Dividing <b>by a decimal</b>: move the point in both numbers the same number of places until the divisor is whole. 1.2 ÷ 0.3 → 12 ÷ 3 = 4</li></ul>`,
      examples: [['9.6 ÷ 3', '3.2'], ['2.5 ÷ 0.5', '25 ÷ 5 = 5']]
    }
  },
  {
    id: 'g6.fracdec', name: 'Fractions as decimals', short: 'Fraction → decimal', color: '#ff6bcb',
    gen(l) {
      const P = l === 1 ? [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [7, 10], [9, 10]] : [[1, 8], [3, 8], [5, 8], [7, 8], [3, 20], [7, 20], [9, 25], [11, 50], [3, 16], [13, 20], [17, 25]];
      const [n, d] = R.pick(P);
      if (l === 3) { const v = n / d; return { q: small(`Write ${S(v)} as a fraction in simplest form.`), a: fr(n, d), choices: choices(fr(n, d), [fr(d, n), fr(n, d * 2), fr(Math.round(v * 100), 10), fr(n + 1, d), fr(n, d + 1)]), steps: [`${S(v)} = ${fr(Math.round(v * 1000), 1000)}`, `Simplify → <b>${n}/${d}</b>`] }; }
      return { q: small(`Write ${fr(n, d)} as a decimal.`), a: n / d, steps: [`A fraction bar means divide: ${n} ÷ ${d}`, `= <b>${S(n / d)}</b>`] };
    },
    lesson: {
      title: 'Fractions and Decimals', body: `<ul><li>A fraction is a division: ${fr(3, 4)} = 3 ÷ 4 = 0.75.</li><li>Or make the bottom 10, 100 or 1000: ${fr(2, 5)} = ${fr(4, 10)} = 0.4.</li><li>Decimal to fraction: read it! 0.35 is "35 hundredths" = ${fr(35, 100)} = ${fr(7, 20)}.</li></ul>`,
      examples: [[fr(1, 8), '0.125'], ['0.6', `${fr(6, 10)} = ${fr(3, 5)}`]]
    }
  },
  {
    id: 'g6.pct', name: 'Percents', short: 'Percents', color: '#c58bff',
    gen(l) {
      if (l === 1) { const p = R.pick([10, 20, 25, 50, 75, 5, 40]), n = R.int(1, 20) * 20; return { q: small(`What is ${p}% of ${n}?`), a: n * p / 100, steps: [`${p}% = ${S(p / 100)}`, `${S(p / 100)} × ${n} = <b>${S(n * p / 100)}</b>`] }; }
      if (l === 2) { const v = R.int(1, 99), k = R.pick(['dec', 'frac']); if (k === 'dec') return { q: small(`Write ${S(v / 100)} as a percent.`), a: v, show: v + '%', steps: [`Percent means "out of 100": multiply by 100.`, `${S(v / 100)} × 100 = <b>${v}%</b>`] }; const [n, d] = R.pick([[1, 2], [1, 4], [3, 4], [1, 5], [3, 5], [7, 10], [3, 20], [9, 25], [1, 8]]); return { q: small(`Write ${fr(n, d)} as a percent.`), a: n / d * 100, show: S(n / d * 100) + '%', steps: [`${n} ÷ ${d} = ${S(n / d)}`, `× 100 → <b>${S(n / d * 100)}%</b>`] }; }
      const price = R.int(4, 60) * 5, p = R.pick([10, 20, 25, 30, 40, 50]), off = price * p / 100;
      return { q: small(`A jacket costs ${money(price * 100)} and is ${p}% off. What is the sale price in dollars?`), a: price - off, show: money((price - off) * 100), steps: [`Discount: ${p}% of $${price} = $${S(off)}`, `$${price} − $${S(off)} = <b>${money((price - off) * 100)}</b>`] };
    },
    lesson: {
      title: 'Percents', body: `<p><b>Percent</b> means "out of 100". 35% = ${fr(35, 100)} = 0.35.</p><ul><li>To find a percent of a number, change the percent to a decimal and multiply: 20% of 80 = 0.2 × 80 = 16.</li><li>Decimal → percent: × 100. Percent → decimal: ÷ 100.</li><li>A sale: subtract the discount from the price.</li></ul>`,
      examples: [['25% of 60', '15'], [fr(3, 4), '75%']]
    }
  },
  {
    id: 'g6.circle', name: 'Circles', short: 'Circles', color: '#5f9bff',
    gen(l) {
      const r = R.int(1, 10);
      if (l === 1) { const dia = R.coin(); return { q: small(dia ? `A circle has a radius of ${r} cm. What is its diameter in cm?` : `A circle has a diameter of ${2 * r} cm. What is its radius in cm?`), a: dia ? 2 * r : r, steps: [`The diameter is twice the radius.`, dia ? `2 × ${r} = <b>${2 * r} cm</b>` : `${2 * r} ÷ 2 = <b>${r} cm</b>`] }; }
      if (l === 2) { const c = +(2 * 3.14 * r).toFixed(2); return { q: small(`Use π ≈ 3.14. What is the circumference of a circle with radius ${r}?`), a: c, steps: [`Circumference = 2 × π × r (or π × diameter)`, `2 × 3.14 × ${r} = <b>${S(c)}</b>`] }; }
      const a = +(3.14 * r * r).toFixed(2); return { q: small(`Use π ≈ 3.14. What is the area of a circle with radius ${r}?`), a, steps: [`Area = π × r × r`, `3.14 × ${r} × ${r} = 3.14 × ${r * r} = <b>${S(a)}</b>`] };
    },
    lesson: {
      title: 'Circles', body: `<ul><li>The <b>radius</b> goes from the center to the edge. The <b>diameter</b> goes all the way across: diameter = 2 × radius.</li><li><b>π</b> (pi) ≈ 3.14 is how many diameters fit around a circle.</li><li>Circumference (distance around) = π × diameter = 2 × π × r.</li><li>Area = π × r × r.</li></ul>`,
      examples: [['radius 5, circumference', '2 × 3.14 × 5 = 31.4'], ['radius 3, area', '3.14 × 9 = 28.26']]
    }
  },
  {
    id: 'g6.money', name: 'Money problems', short: 'Money', color: '#ff5964',
    gen(l) {
      const n = R.pick(NAMES);
      if (l === 1) { const a = R.int(105, 999), b = R.int(105, 999); return { q: small(`${n} buys a book for ${money(a)} and a pen for ${money(b)}. What is the total in dollars?`), a: (a + b) / 100, show: money(a + b), steps: [`Line up the points: ${money(a)} + ${money(b)}`, `= <b>${money(a + b)}</b>`] }; }
      if (l === 2) { const k = R.int(3, 8), c = R.int(105, 499); return { q: small(`Notebooks cost ${money(c)} each. How much do ${k} notebooks cost in dollars?`), a: k * c / 100, show: money(k * c), steps: [`${k} × ${money(c)}`, `= <b>${money(k * c)}</b>`] }; }
      const c = R.int(10, 80) * 100, t = R.pick([5, 6, 8, 10]), tax = c * t / 100;
      return { q: small(`A game costs ${money(c)} plus ${t}% sales tax. What is the total cost in dollars?`), a: (c + tax) / 100, show: money(c + tax), steps: [`Tax: ${t}% of ${money(c)} = ${money(tax)}`, `${money(c)} + ${money(tax)} = <b>${money(c + tax)}</b>`] };
    },
    lesson: {
      title: 'Money Problems', body: `<p>Money is decimals in real life: $3.75 is 3 dollars and 75 hundredths of a dollar.</p><ul><li>Line up the decimal points to add or subtract prices.</li><li><b>Sales tax</b> is a percent of the price that gets added on.</li></ul>`,
      examples: [['$2.50 × 4', '$10.00'], ['$20 + 5% tax', '$20 + $1 = $21.00']]
    }
  },
];

export const chapters = [
  { name: 'Point Plains', topics: ['g6.place', 'g6.addsub'] },
  { name: 'Times Tide', topics: ['g6.mult'] },
  { name: 'Divide Dunes', topics: ['g6.div'] },
  { name: 'Percent Pass', topics: ['g6.fracdec', 'g6.pct'] },
  { name: 'Circle Crater', topics: ['g6.circle'] },
  { name: 'Market Mesa', topics: ['g6.money'] },
];
