// Grade 7: pre-algebra
import { R, M, P, X, Y, sup, sq, fr, small, expr, lin, choices, ask } from '../mathkit.js';
function addStep(a, b) {
  const s = a + b;
  if (a === 0 || b === 0) return `${M(a)} + ${P(b)} = <b>${M(s)}</b>`;
  if ((a < 0) === (b < 0)) return `Same signs: add the sizes ${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(s)} and keep the sign → <b>${M(s)}</b>`;
  return `Different signs: subtract the sizes ${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${Math.abs(s)}. Keep the sign of the bigger size → <b>${M(s)}</b>`;
}
export const topics = [
  {
    id: 'negAdd', name: 'Adding & subtracting negatives', short: 'Negatives + −', color: '#ff7a59',
    gen(l) {
      if (l === 1) { let a = R.nz(-12, 12), b = R.nz(-12, 12); if (a > 0 && b > 0) a = -a; return { q: ask(`${M(a)} + ${P(b)}`), a: a + b, steps: [addStep(a, b)] }; }
      if (l === 2) { const a = R.int(-15, 15), b = R.nz(-15, 15); return { q: ask(`${M(a)} − ${P(b)}`), a: a - b, steps: [`Subtracting is adding the opposite: ${M(a)} + ${P(-b)}`, addStep(a, -b)] }; }
      const a = R.nz(-12, 12), b = R.nz(-12, 12), c = R.nz(-12, 12);
      return { q: ask(`${M(a)} + ${P(b)} − ${P(c)}`), a: a + b - c, steps: [`Change subtraction to adding the opposite: ${M(a)} + ${P(b)} + ${P(-c)}`, `Work left to right: ${M(a)} + ${P(b)} = ${M(a + b)}`, `${M(a + b)} + ${P(-c)} = <b>${M(a + b - c)}</b>`] };
    },
    lesson: {
      title: 'Adding & Subtracting Negative Numbers',
      body: `<p>Negative numbers are less than zero. On a number line they sit to the <b>left</b> of 0. A positive and a negative of the same size make a <b>zero pair</b>: 3 + (−3) = 0.</p>
      <ul><li><b>Same signs?</b> Add the sizes and keep the sign. (−4) + (−5) = −9</li>
      <li><b>Different signs?</b> Subtract the sizes and keep the sign of the bigger one. (−9) + 4 = −5</li>
      <li><b>Subtracting?</b> Change it to adding the opposite. 6 − (−2) = 6 + 2 = 8</li></ul>`,
      examples: [['(−7) + 3', 'Different signs: 7 − 3 = 4. Bigger size is 7 (negative) → −4'], ['5 − (−6)', 'Add the opposite: 5 + 6 = 11']]
    }
  },
  {
    id: 'negMul', name: 'Multiplying & dividing negatives', short: 'Negatives × ÷', color: '#ff9f43',
    gen(l) {
      const rule = (x, y) => (x < 0) === (y < 0) ? 'Same signs → positive.' : 'Different signs → negative.';
      if (l === 1) { let a = R.nz(-9, 9), b = R.nz(-9, 9); if (a > 0 && b > 0) b = -b; return { q: ask(`${P(a)} × ${P(b)}`), a: a * b, steps: [`Multiply the sizes: ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}`, `${rule(a, b)} → <b>${M(a * b)}</b>`] }; }
      if (l === 2) { let b = R.nz(-9, 9), q = R.nz(-12, 12); if (b > 0 && q > 0) q = -q; const a = b * q; return { q: ask(`${M(a)} ÷ ${P(b)}`), a: q, steps: [`Divide the sizes: ${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)}`, `${rule(a, b)} → <b>${M(q)}</b>`] }; }
      const a = R.nz(-6, 6), b = R.nz(-6, 6), c = R.nz(-6, 6); const n = [a, b, c].filter(v => v < 0).length;
      return { q: ask(`${P(a)} × ${P(b)} × ${P(c)}`), a: a * b * c, steps: [`Multiply the sizes: ${Math.abs(a)} × ${Math.abs(b)} × ${Math.abs(c)} = ${Math.abs(a * b * c)}`, `Count the negatives: ${n}. ${n % 2 ? 'Odd number of negatives → negative' : 'Even number of negatives → positive'} → <b>${M(a * b * c)}</b>`] };
    },
    lesson: {
      title: 'Multiplying & Dividing Negative Numbers',
      body: `<p>First multiply or divide the sizes like normal. Then decide the sign:</p>
      <ul><li><b>Same signs</b> (+ and +, or − and −) → the answer is <b>positive</b>.</li>
      <li><b>Different signs</b> → the answer is <b>negative</b>.</li>
      <li>With lots of factors, count the negatives: <b>even</b> count → positive, <b>odd</b> count → negative.</li></ul>`,
      examples: [['(−6) × (−4)', 'Sizes: 6 × 4 = 24. Same signs → +24'], ['−35 ÷ 7', 'Sizes: 35 ÷ 7 = 5. Different signs → −5']]
    }
  },
  {
    id: 'exp', name: 'Exponents', short: 'Exponents', color: '#feca57',
    gen(l) {
      const rep = (b, e) => Array(e).fill(P(b)).join(' × ');
      if (l === 1) { const b = R.int(2, 6), e = b <= 3 ? R.int(2, 4) : R.int(2, 3); return { q: ask(sup(b, e)), a: b ** e, steps: [`The exponent tells how many times to use ${b} as a factor: ${rep(b, e)}`, `= <b>${b ** e}</b>`] }; }
      if (l === 2) {
        const k = R.int(0, 2);
        if (k === 0) { const b = -R.int(2, 5), e = R.int(2, 3); return { q: ask(sup(`(−${-b})`, e)), a: b ** e, steps: [`Use −${-b} as a factor ${e} times: ${rep(b, e)}`, `${e % 2 ? 'Odd' : 'Even'} number of negatives → <b>${M(b ** e)}</b>`] }; }
        if (k === 1) { const b = R.int(2, 9); return { q: ask(`−${sup(b, 2)}`), a: -(b * b), steps: [`No parentheses, so the exponent belongs only to ${b}: ${sup(b, 2)} = ${b * b}`, `Then put the minus sign in front → <b>−${b * b}</b>`] }; }
        const b = R.int(2, 99); return { q: ask(sup(b, 0)), a: 1, steps: ['Any number (except 0) to the zero power equals 1.', `${sup(b, 0)} = <b>1</b>`] };
      }
      if (Math.random() < .5) { const b = R.pick([2, 3]), e1 = R.int(1, b === 2 ? 4 : 2), e2 = R.int(1, b === 2 ? 3 : 2); return { q: ask(`${sup(b, e1)} × ${sup(b, e2)}`), a: b ** (e1 + e2), steps: [`Same base → add the exponents: ${sup(b, `${e1}+${e2}`)} = ${sup(b, e1 + e2)}`, `${sup(b, e1 + e2)} = <b>${b ** (e1 + e2)}</b>`] }; }
      const b = R.int(3, 9), c = R.int(2, 5); return { q: ask(`${sup(b, 2)} − ${sup(c, 3)}`), a: b * b - c ** 3, steps: [`${sup(b, 2)} = ${b * b} and ${sup(c, 3)} = ${c ** 3}`, `${b * b} − ${c ** 3} = <b>${M(b * b - c ** 3)}</b>`] };
    },
    lesson: {
      title: 'Exponents',
      body: `<p>An <b>exponent</b> is a small raised number that says how many times to use the <b>base</b> as a factor.</p>
      <ul><li>${sup(4, 3)} = 4 × 4 × 4 = 64 (not 4 × 3!)</li>
      <li>(−3)<sup>2</sup> = (−3) × (−3) = 9, but −3<sup>2</sup> = −9 because the exponent only touches the 3.</li>
      <li>Any number (except 0) to the <b>zero power</b> is 1.</li>
      <li>Same base multiplied? <b>Add</b> the exponents: ${sup(2, 3)} × ${sup(2, 2)} = ${sup(2, 5)}.</li></ul>`,
      examples: [[sup(5, 2), '5 × 5 = 25'], [`(−2)<sup>3</sup>`, '(−2)(−2)(−2) = −8 (three negatives → negative)']]
    }
  },
  {
    id: 'pow10', name: 'Place value & powers of 10', short: 'Powers of 10', color: '#48dbfb',
    gen(l) {
      if (l === 1) { const d = [R.int(1, 9), R.int(0, 9), R.int(0, 9)]; const v = d[0] * 100 + d[1] * 10 + d[2]; return { q: ask(`${d[0]} × ${sup(10, 2)} + ${d[1]} × ${sup(10, 1)} + ${d[2]} × ${sup(10, 0)}`), a: v, steps: [`${sup(10, 2)} = 100, ${sup(10, 1)} = 10, ${sup(10, 0)} = 1`, `${d[0] * 100} + ${d[1] * 10} + ${d[2]} = <b>${v}</b>`] }; }
      if (l === 2) {
        if (Math.random() < .5) { const d = R.int(2, 9), e = R.int(2, 6); return { q: `${small('What is the missing exponent?')}${(d * 10 ** e).toLocaleString('en-US')} = ${d} × ${sup(10, '?')}`, a: e, steps: [`Count the zeros after ${d}: there are ${e}.`, `So the exponent is <b>${e}</b>`] }; }
        const d = R.int(1, 9), e = R.int(2, 4), f = R.int(1, 9); const v = (d * 10 + f) * 10 ** (e - 1); return { q: ask(`${d}.${f} × ${sup(10, e)}`), a: v, steps: [`Multiplying by ${sup(10, e)} moves the decimal point ${e} places to the right.`, `${d}.${f} → <b>${v}</b>`] };
      }
      const a = R.int(1, 9), b = R.int(1, 9); const v = +(a / 10 + b / 100).toFixed(2);
      return { q: ask(`${a} × ${sup(10, '−1')} + ${b} × ${sup(10, '−2')}`), a: v, steps: [`${sup(10, '−1')} = 0.1 and ${sup(10, '−2')} = 0.01`, `${(a / 10).toFixed(1)} + ${(b / 100).toFixed(2)} = <b>${v}</b>`] };
    },
    lesson: {
      title: 'Place Value with Exponents',
      body: `<p>Each place in our number system is a <b>power of 10</b>.</p>
      <ul><li>${sup(10, 0)} = 1 (units), ${sup(10, 1)} = 10 (tens), ${sup(10, 2)} = 100 (hundreds), ${sup(10, 3)} = 1,000</li>
      <li>The exponent on 10 equals the number of zeros: ${sup(10, 5)} = 100,000.</li>
      <li>Negative exponents go to the right of the decimal: ${sup(10, '−1')} = 0.1, ${sup(10, '−2')} = 0.01.</li>
      <li>Expanded notation: 482 = 4 × ${sup(10, 2)} + 8 × ${sup(10, 1)} + 2 × ${sup(10, 0)}</li></ul>`,
      examples: [[`3 × ${sup(10, 2)} + 5 × ${sup(10, 0)}`, '300 + 5 = 305'], [`7.2 × ${sup(10, 3)}`, 'Move the decimal 3 places right → 7,200']]
    }
  },
  {
    id: 'ops', name: 'Order of operations', short: 'Order of ops', color: '#1dd1a1',
    gen(l) {
      if (l === 1) {
        const a = R.int(1, 20), b = R.int(2, 9), c = R.int(2, 9);
        if (Math.random() < .5) return { q: ask(`${a} + ${b} × ${c}`), a: a + b * c, steps: [`Multiply first: ${b} × ${c} = ${b * c}`, `Then add: ${a} + ${b * c} = <b>${a + b * c}</b>`] };
        return { q: ask(`${b} × ${c} − ${a}`), a: b * c - a, steps: [`Multiply first: ${b} × ${c} = ${b * c}`, `Then subtract: ${b * c} − ${a} = <b>${M(b * c - a)}</b>`] };
      }
      if (l === 2) {
        if (Math.random() < .5) { const a = R.int(1, 9), b = R.int(1, 9), c = R.int(2, 6), d = R.int(1, 20); const s = a + b, m = s * c; return { q: ask(`(${a} + ${b}) × ${c} − ${d}`), a: m - d, steps: [`Parentheses first: ${a} + ${b} = ${s}`, `Multiply: ${s} × ${c} = ${m}`, `Subtract: ${m} − ${d} = <b>${M(m - d)}</b>`] }; }
        const a = R.int(1, 15), b = R.int(2, 8), c = R.int(2, 8), f = R.int(2, 6), k = R.int(1, 9), e = f * k;
        return { q: ask(`${a} + ${b} × ${c} − ${e} ÷ ${f}`), a: a + b * c - k, steps: [`Multiply and divide left to right: ${b} × ${c} = ${b * c} and ${e} ÷ ${f} = ${k}`, `Now it's ${a} + ${b * c} − ${k}`, `Add and subtract left to right = <b>${M(a + b * c - k)}</b>`] };
      }
      const a = R.int(-10, 12), b = R.int(2, 5), c = R.int(2, 4), d = R.int(1, 15), e = R.int(1, 15); const g = d - e, s = b * b, m = s * c, ans = a + m - g;
      return { q: ask(`${M(a)} + ${sup(b, 2)} × ${c} − (${d} − ${e})`), a: ans, steps: [`Parentheses: ${d} − ${e} = ${M(g)}`, `Exponents: ${sup(b, 2)} = ${s}`, `Multiply: ${s} × ${c} = ${m}`, `Add and subtract left to right: ${M(a)} + ${m} − ${P(g)} = <b>${M(ans)}</b>`] };
    },
    lesson: {
      title: 'Order of Operations',
      body: `<p>When a problem has several operations, do them in this order. A handy memory trick is <b>"Please Excuse My Dear Aunt Sally"</b>:</p>
      <ol><li><b>P</b>arentheses</li><li><b>E</b>xponents</li><li><b>M</b>ultiply and <b>D</b>ivide, left to right</li><li><b>A</b>dd and <b>S</b>ubtract, left to right</li></ol>
      <p>Multiply and divide are a team. So are add and subtract. Do teammates from left to right.</p>`,
      examples: [['3 + 4 × 5', 'Multiply first: 4 × 5 = 20, then 3 + 20 = 23'], ['(2 + 6) ÷ 4 − 1', 'Parentheses: 8. Divide: 8 ÷ 4 = 2. Subtract: 2 − 1 = 1']]
    }
  },
  {
    id: 'solve', name: 'Solving for the unknown', short: 'Solve for x', color: '#5f9bff',
    gen(l) {
      const sb = b => b > 0 ? `Subtract ${b} from both sides` : `Add ${-b} to both sides`;
      if (l === 1) {
        const x = R.int(-10, 15);
        if (Math.random() < .5) { const b = R.nz(-12, 12), c = x + b; return { q: `${small('Solve for ' + X)}${lin(1, b)} = ${M(c)}`, a: x, steps: [`${sb(b)} to get ${X} by itself.`, `${X} = ${M(c)} ${b > 0 ? '−' : '+'} ${Math.abs(b)} = <b>${M(x)}</b>`] }; }
        let a = R.nz(-9, 9); if (Math.abs(a) === 1) a *= 3; const c = a * x; return { q: `${small('Solve for ' + X)}${lin(a, 0)} = ${M(c)}`, a: x, steps: [`${X} is multiplied by ${M(a)}, so divide both sides by ${M(a)}.`, `${X} = ${M(c)} ÷ ${P(a)} = <b>${M(x)}</b>`] };
      }
      if (l === 2) { const x = R.int(-9, 12); let a = R.nz(-6, 9); if (Math.abs(a) === 1) a *= 4; const b = R.nz(-15, 15), c = a * x + b; return { q: `${small('Solve for ' + X)}${lin(a, b)} = ${M(c)}`, a: x, steps: [`${sb(b)}: ${lin(a, 0)} = ${M(c - b)}`, `Divide both sides by ${M(a)}: ${X} = ${M(c - b)} ÷ ${P(a)}`, `${X} = <b>${M(x)}</b>`] }; }
      const x = R.int(-8, 10); let a = R.int(2, 9), c = R.int(1, 8); if (a === c) a++; const b = R.nz(-12, 12), d = a * x + b - c * x;
      return { q: `${small('Solve for ' + X)}${lin(a, b)} = ${lin(c, d)}`, a: x, steps: [`Subtract ${lin(c, 0)} from both sides: ${lin(a - c, b)} = ${M(d)}`, `${sb(b)}: ${lin(a - c, 0)} = ${M(d - b)}`, `Divide by ${M(a - c)}: ${X} = <b>${M(x)}</b>`] };
    },
    lesson: {
      title: 'Solving for the Unknown',
      body: `<p>An equation is like a <b>balance</b>. Whatever you do to one side, do to the other side so it stays balanced.</p>
      <ul><li>Undo adding by <b>subtracting</b>. Undo subtracting by <b>adding</b>.</li>
      <li>Undo multiplying by <b>dividing</b>.</li>
      <li>For two steps like 3${X} + 4 = 19, undo the + 4 first, then the × 3.</li>
      <li><b>Check</b> by putting your answer back in: 3(5) + 4 = 19 ✓</li></ul>`,
      examples: [[`${X} − 7 = 12`, `Add 7 to both sides: ${X} = 19`], [`4${X} + 2 = 30`, `Subtract 2: 4${X} = 28. Divide by 4: ${X} = 7`]]
    }
  },
  {
    id: 'dist', name: 'Distributive property', short: 'Distributive', color: '#c58bff',
    gen(l) {
      if (l === 1) { const a = R.int(2, 9), b = R.pick([10, 20, 30, 40, 100]), c = R.int(1, 9); return { q: `${small('Use the distributive property')}${a}(${b} + ${c}) = ?`, a: a * (b + c), steps: [`Multiply ${a} by each number inside: ${a} × ${b} + ${a} × ${c}`, `${a * b} + ${a * c} = <b>${a * (b + c)}</b>`] }; }
      if (l === 2) { const a = R.int(2, 9), b = R.nz(-9, 9); const ok = lin(a, a * b); return { q: `${small('Which is the same as')}${a}(${lin(1, b)})`, a: ok, choices: choices(ok, [lin(a, b), lin(1, a * b), lin(a, -a * b), lin(a, a + b), lin(a + 1, a * b)]), steps: [`Multiply ${a} by <i>each</i> term inside the parentheses.`, `${a} × ${X} = ${lin(a, 0)} and ${a} × ${P(b)} = ${M(a * b)}`, `So it's <b>${ok}</b>`] }; }
      const a = R.pick([2, 3, 4, 5, 6, -2, -3]), b = R.nz(-8, 8), x = R.int(-6, 10), c = a * (x + b);
      return { q: `${small('Solve for ' + X)}${M(a)}(${lin(1, b)}) = ${M(c)}`, a: x, steps: [`Distribute: ${lin(a, a * b)} = ${M(c)}`, `${a * b > 0 ? 'Subtract ' + (a * b) : 'Add ' + (-a * b)} on both sides: ${lin(a, 0)} = ${M(c - a * b)}`, `Divide by ${M(a)}: ${X} = <b>${M(x)}</b>`] };
    },
    lesson: {
      title: 'The Distributive Property',
      body: `<p>The number outside the parentheses gets <b>distributed</b> (shared) with every term inside, by multiplying.</p>
      <ul><li>3(4 + 5) = 3 × 4 + 3 × 5 = 12 + 15 = 27</li>
      <li>2(${X} + 7) = 2${X} + 14</li>
      <li>Watch signs: 4(${X} − 3) = 4${X} − 12, and −2(${X} + 5) = −2${X} − 10</li></ul>`,
      examples: [['6(20 + 3)', '6 × 20 + 6 × 3 = 120 + 18 = 138'], [`5(${X} − 2)`, `5${X} − 10`]]
    }
  },
  {
    id: 'like', name: 'Combining like terms', short: 'Like terms', color: '#ff6bcb',
    gen(l) {
      if (l === 1) { const a = R.int(1, 9), b = R.int(1, 9); const ok = lin(a + b, 0); return { q: `${small('Simplify')}${lin(a, 0)} + ${lin(b, 0)}`, a: ok, choices: choices(ok, [`${a + b}${X}<sup>2</sup>`, lin(a * b, 0), lin(Math.abs(a - b) || a + b + 1, 0), `${a + b}`]), steps: [`Both terms have ${X}, so they are like terms.`, `Add the numbers in front: ${a} + ${b} = ${a + b} → <b>${ok}</b>`] }; }
      if (l === 2) { const a = R.nz(-7, 9), b = R.nz(-9, 9), c = R.nz(-7, 9), d = R.nz(-9, 9); const ok = lin(a + c, b + d); return { q: `${small('Simplify')}${expr([[a, X], [b, ''], [c, X], [d, '']])}`, a: ok, choices: choices(ok, [lin(a + c, b - d), lin(a - c, b + d), lin(a + c + b + d, 0), lin(a + c, -(b + d)), lin(a + c + 1, b + d)]), steps: [`Group the ${X} terms: ${M(a)} + ${P(c)} = ${M(a + c)}, so ${lin(a + c, 0)}`, `Group the plain numbers: ${M(b)} + ${P(d)} = ${M(b + d)}`, `Together: <b>${ok}</b>`] }; }
      const a = R.nz(-6, 8), b = R.nz(-6, 8), c = R.nz(-6, 8), d = R.nz(-6, 8), e = R.nz(-9, 9); const ok = expr([[a + c, X], [b + d, Y], [e, '']]);
      return { q: `${small('Simplify')}${expr([[a, X], [b, Y], [c, X], [e, ''], [d, Y]])}`, a: ok, choices: choices(ok, [expr([[a + b, X], [c + d, Y], [e, '']]), expr([[a + c, X], [b - d, Y], [e, '']]), expr([[a + c + b + d, X], [e, '']]), expr([[a + c, X], [b + d, Y], [-e, '']]), expr([[a + c + 1, X], [b + d, Y], [e, '']])]), steps: [`${X} terms: ${M(a)} + ${P(c)} = ${M(a + c)}`, `${Y} terms: ${M(b)} + ${P(d)} = ${M(b + d)}`, `Plain number: ${M(e)}`, `Together: <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Combining Like Terms',
      body: `<p><b>Like terms</b> have exactly the same variable part. You can only add or subtract like terms, just like you can add apples to apples but not apples to bananas.</p>
      <ul><li>3${X} + 5${X} = 8${X}</li><li>4${X} + 2 + ${X} − 7 = 5${X} − 5 (${X} counts as 1${X})</li>
      <li>${X} and ${Y} are <b>not</b> like terms, so 2${X} + 3${Y} stays as it is.</li></ul>`,
      examples: [[`6${X} − 2${X} + 3`, `6${X} − 2${X} = 4${X}, so 4${X} + 3`], [`2${X} + 5${Y} − ${X} + ${Y}`, `${X} + 6${Y}`]]
    }
  },
  {
    id: 'abs', name: 'Absolute value', short: 'Absolute value', color: '#ff5964',
    gen(l) {
      if (l === 1) { const a = R.nz(-25, 25); return { q: ask(`|${M(a)}|`), a: Math.abs(a), steps: ['Absolute value is the distance from zero. Distance is never negative.', `${M(a)} is ${Math.abs(a)} steps from 0 → <b>${Math.abs(a)}</b>`] }; }
      if (l === 2) { const a = R.int(-10, 10), b = a + R.int(2, 15); return { q: ask(`|${M(a)} − ${P(b)}|`), a: b - a, steps: [`Work inside the bars first: ${M(a)} − ${P(b)} = ${M(a - b)}`, `|${M(a - b)}| = <b>${b - a}</b>`] }; }
      if (Math.random() < .5) { const a = R.nz(-15, 15); return { q: ask(`−|${M(a)}|`), a: -Math.abs(a), steps: [`Inside the bars: |${M(a)}| = ${Math.abs(a)}`, `The minus sign is outside the bars, so it stays → <b>−${Math.abs(a)}</b>`] }; }
      const a = R.nz(-12, 12), b = R.int(-10, 10), c = R.int(-10, 10); const ans = Math.abs(a) + Math.abs(b - c);
      return { q: ask(`|${M(a)}| + |${M(b)} − ${P(c)}|`), a: ans, steps: [`|${M(a)}| = ${Math.abs(a)}`, `Inside the second bars: ${M(b)} − ${P(c)} = ${M(b - c)}, so |${M(b - c)}| = ${Math.abs(b - c)}`, `${Math.abs(a)} + ${Math.abs(b - c)} = <b>${ans}</b>`] };
    },
    lesson: {
      title: 'Absolute Value',
      body: `<p>The <b>absolute value</b> of a number is how far it is from zero. The bars | | mean "absolute value of".</p>
      <ul><li>|7| = 7 and |−7| = 7 (both are 7 steps from zero)</li><li>Do the work <b>inside</b> the bars first: |3 − 10| = |−7| = 7</li>
      <li>A minus sign <b>outside</b> the bars stays: −|−4| = −4</li></ul>`,
      examples: [['|−12|', '12'], ['|2 − 9|', '|−7| = 7']]
    }
  },
  {
    id: 'sqrt', name: 'Square roots', short: 'Square roots', color: '#54a0ff',
    gen(l) {
      if (l === 1) { const n = R.int(2, 12); return { q: ask(sq(n * n)), a: n, steps: [`What number times itself makes ${n * n}?`, `${n} × ${n} = ${n * n}, so ${sq(n * n)} = <b>${n}</b>`] }; }
      if (l === 2) {
        const a = R.int(2, 10), b = R.int(2, 10);
        if (Math.random() < .5) return { q: ask(`${sq(a * a)} + ${sq(b * b)}`), a: a + b, steps: [`${sq(a * a)} = ${a} and ${sq(b * b)} = ${b}`, `${a} + ${b} = <b>${a + b}</b>`] };
        return { q: ask(`${sq(a * a)} × ${sq(b * b)}`), a: a * b, steps: [`${sq(a * a)} = ${a} and ${sq(b * b)} = ${b}`, `${a} × ${b} = <b>${a * b}</b>`] };
      }
      let n; do n = R.int(5, 150); while (Number.isInteger(Math.sqrt(n)));
      const lo = Math.floor(Math.sqrt(n)); const ok = `${lo} and ${lo + 1}`;
      return { q: `${small(sq(n) + ' is between which two whole numbers?')}`, a: ok, choices: choices(ok, [`${lo - 1} and ${lo}`, `${lo + 1} and ${lo + 2}`, `${lo + 2} and ${lo + 3}`, `${Math.floor(n / 2)} and ${Math.floor(n / 2) + 1}`].filter(s => !s.startsWith('0 ') && !s.startsWith('-'))), steps: [`Find perfect squares near ${n}: ${sup(lo, 2)} = ${lo * lo} and ${sup(lo + 1, 2)} = ${(lo + 1) ** 2}`, `${lo * lo} < ${n} < ${(lo + 1) ** 2}, so ${sq(n)} is between <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Square Roots',
      body: `<p>A <b>square root</b> undoes squaring. ${sq(49)} asks: "what number times itself makes 49?" The answer is 7.</p>
      <ul><li>Perfect squares to know: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144</li>
      <li>If a number isn't a perfect square, its root is <b>between</b> two whole numbers: ${sq(30)} is between 5 and 6 because 25 &lt; 30 &lt; 36.</li></ul>`,
      examples: [[sq(81), '9 × 9 = 81, so 9'], [`${sq(16)} + ${sq(9)}`, '4 + 3 = 7']]
    }
  },
  {
    id: 'pyth', name: 'Pythagorean theorem', short: 'Pythagorean', color: '#10ac84',
    gen(l) {
      const T = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [8, 15, 17], [7, 24, 25], [15, 20, 25], [10, 24, 26]];
      const [a, b, c] = R.pick(T);
      const tri = (la, lb, lc) => `<svg width="230" height="140" viewBox="0 0 230 140"><path d="M28 118 L208 118 L28 16 Z" fill="#1f2d4d" stroke="#9fd3ff" stroke-width="3"/><path d="M28 104 h14 v14" fill="none" stroke="#9fd3ff" stroke-width="2"/><g font-family="Nunito,sans-serif" font-weight="800" font-size="18" fill="#ffd166"><text x="118" y="137" text-anchor="middle">${lb}</text><text x="12" y="72" text-anchor="middle">${la}</text><text x="128" y="58">${lc}</text></g></svg>`;
      if (l === 1) return { q: `${small('Find the hypotenuse <i>c</i>')}${tri(a, b, 'c = ?')}`, a: c, steps: [`a² + b² = c² → ${sup(a, 2)} + ${sup(b, 2)} = c²`, `${a * a} + ${b * b} = ${c * c}`, `c = ${sq(c * c)} = <b>${c}</b>`] };
      if (l === 2) return { q: `${small('Find the missing leg')}${tri(a, '?', c)}`, a: b, steps: [`a² + b² = c² → ${sup(a, 2)} + b² = ${sup(c, 2)}`, `b² = ${c * c} − ${a * a} = ${b * b}`, `b = ${sq(b * b)} = <b>${b}</b>`] };
      if (Math.random() < .5) return { q: small(`A ${c} ft ladder leans against a wall. Its bottom is ${a} ft from the wall. How high up the wall does it reach (in ft)?`), a: b, steps: [`The ladder is the hypotenuse: ${sup(a, 2)} + h² = ${sup(c, 2)}`, `h² = ${c * c} − ${a * a} = ${b * b}`, `h = ${sq(b * b)} = <b>${b} ft</b>`] };
      return { q: small(`You walk ${a} blocks east, then ${b} blocks north. How many blocks is it in a straight line back to where you started?`), a: c, steps: [`The two walks are the legs of a right triangle: ${sup(a, 2)} + ${sup(b, 2)} = c²`, `${a * a} + ${b * b} = ${c * c}`, `c = ${sq(c * c)} = <b>${c}</b>`] };
    },
    lesson: {
      title: 'The Pythagorean Theorem',
      body: `<p>In a <b>right triangle</b> (one 90° corner), the two short sides are the <b>legs</b> (a and b) and the long side across from the square corner is the <b>hypotenuse</b> (c).</p>
      <p style="font-size:22px;text-align:center"><b>a² + b² = c²</b></p>
      <ul><li>Find c: square both legs, add, then take the square root.</li><li>Find a leg: c² minus the other leg², then take the square root.</li></ul>`,
      examples: [['legs 3 and 4', '9 + 16 = 25, √25 = 5'], ['hypotenuse 13, leg 5', '169 − 25 = 144, √144 = 12']]
    }
  },
  {
    id: 'units', name: 'Unit multipliers', short: 'Unit multipliers', color: '#ff9ff3',
    gen(l) {
      const U = [['ft', 'in', 12, 'feet', 'inches'], ['yd', 'ft', 3, 'yards', 'feet'], ['hr', 'min', 60, 'hours', 'minutes'], ['min', 'sec', 60, 'minutes', 'seconds'], ['day', 'hr', 24, 'days', 'hours'], ['gal', 'qt', 4, 'gallons', 'quarts'], ['lb', 'oz', 16, 'pounds', 'ounces'], ['wk', 'day', 7, 'weeks', 'days']];
      const [Bu, Su, f, bn, sn] = R.pick(U);
      if (l === 1) { const n = R.int(2, 12); return { q: `${small(`Convert ${n} ${bn} to ${sn}`)}${n} ${Bu} = ? ${Su}`, a: n * f, steps: [`Use the unit multiplier ${fr(f + ' ' + Su, '1 ' + Bu)} so the ${Bu} cancel.`, `${n} ${Bu} × ${fr(f + ' ' + Su, '1 ' + Bu)} = <b>${n * f} ${Su}</b>`] }; }
      if (l === 2) { const k = R.int(2, 10), n = k * f; return { q: `${small(`Convert ${n} ${sn} to ${bn}`)}${n} ${Su} = ? ${Bu}`, a: k, steps: [`Use the unit multiplier ${fr('1 ' + Bu, f + ' ' + Su)} so the ${Su} cancel.`, `${n} ${Su} × ${fr('1 ' + Bu, f + ' ' + Su)} = ${n} ÷ ${f} = <b>${k} ${Bu}</b>`] }; }
      const C = [['yd', 'ft', 'in', 3, 12, 'yards', 'inches'], ['hr', 'min', 'sec', 60, 60, 'hours', 'seconds'], ['day', 'hr', 'min', 24, 60, 'days', 'minutes'], ['gal', 'qt', 'pt', 4, 2, 'gallons', 'pints']];
      const [u1, u2, u3, f1, f2, n1, n3] = R.pick(C); const n = R.int(2, u1 === 'hr' ? 3 : 6);
      return { q: `${small(`Convert ${n} ${n1} to ${n3}`)}${n} ${u1} = ? ${u3}`, a: n * f1 * f2, steps: [`Chain two unit multipliers: ${n} ${u1} × ${fr(f1 + ' ' + u2, '1 ' + u1)} × ${fr(f2 + ' ' + u3, '1 ' + u2)}`, `${n} × ${f1} × ${f2} = <b>${n * f1 * f2} ${u3}</b>`] };
    },
    lesson: {
      title: 'Unit Multipliers',
      body: `<p>A <b>unit multiplier</b> is a fraction equal to 1, like ${fr('12 in', '1 ft')}. Multiplying by it changes the units without changing the amount.</p>
      <ul><li>Put the unit you want to <b>get rid of</b> on the bottom so it cancels.</li>
      <li>3 ft × ${fr('12 in', '1 ft')} = 36 in</li><li>Chain them for two steps: 2 hr × ${fr('60 min', '1 hr')} × ${fr('60 sec', '1 min')} = 7,200 sec</li></ul>`,
      examples: [['5 yd to ft', `5 yd × ${fr('3 ft', '1 yd')} = 15 ft`], ['48 in to ft', `48 in × ${fr('1 ft', '12 in')} = 4 ft`]]
    }
  }
];
export const chapters = [
  { name: 'Below Zero', topics: ['negAdd'], story: `The Glitch has scrambled the numbers of Cubeland! Without numbers, nothing works: blocks won't stack, ores won't glow, and the Glitchlings run wild. Six <b>Number Crystals</b> keep this island in order. Will you help me win them back?` },
  { name: 'Power Up', topics: ['exp', 'pow10'], story: `You did it! The first crystal glows again. Next, the Glitch has scrambled <b>exponents</b>, the tiny numbers that make big numbers. Let's power up!`, boss: { name: 'Power Golem' } },
  { name: 'Order in the Caves', topics: ['negMul', 'ops'], color: '#1dd1a1', story: `Two crystals shine! But deep in the caves, the Glitch is mixing up the <b>order of operations</b>, and multiplying negatives is causing chaos. Bring order back!` },
  { name: 'The Unknown', topics: ['solve', 'dist', 'like'], story: `Half the crystals are home! Now the Glitch is hiding numbers behind letters like <i>x</i>. To find what's unknown, we'll balance equations like a scale.`, boss: { name: 'Variable Hydra' } },
  { name: 'Roots & Right Triangles', topics: ['abs', 'sqrt', 'pyth'], color: '#c58bff', story: `Four crystals! The fifth is buried near the bottom of the world, guarded by <b>square roots</b> and <b>right triangles</b>. You'll need sharp thinking and a Gold Pickaxe.`, boss: { name: 'Root Wraith' } },
  { name: 'Measure the Realm', topics: ['units'], story: `One crystal left, and the Glitch King himself guards it! He'll throw <b>everything</b> you've learned at you, plus <b>unit multipliers</b>. Let's get ready for the final battle.` },
];
