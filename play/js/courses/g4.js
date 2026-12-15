// Grade 4: division facts, remainders, long division, averages, factors, primes, multi-digit multiplication
import { R, small, choices, C } from '../mathkit.js';

const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Lily', 'Ben'];
const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const factors = n => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0);
const remStr = (q, r) => r ? `${q} R ${r}` : String(q);

export const topics = [
  {
    id: 'g4.facts', name: 'Division facts', short: 'Division facts', color: '#c58bff',
    gen(l) {
      const b = R.int(l === 1 ? 2 : 3, l === 3 ? 12 : 9), q = R.int(l === 1 ? 1 : 2, l === 1 ? 5 : l === 2 ? 9 : 12);
      return { q: `${b * q} ÷ ${b} = ?`, a: q, steps: [`Think multiplication: ${b} × ? = ${b * q}`, `${b} × ${q} = ${b * q}, so ${b * q} ÷ ${b} = <b>${q}</b>`] };
    },
    lesson: {
      title: 'Division Facts', body: `<p><b>Dividing</b> splits a number into equal groups. 12 ÷ 3 asks "12 shared into 3 groups is how many in each?"</p><ul><li>Division undoes multiplication: 3 × 4 = 12, so 12 ÷ 3 = 4 and 12 ÷ 4 = 3.</li><li>Any number ÷ 1 is itself. A number ÷ itself is 1.</li></ul>`,
      examples: [['56 ÷ 8', '8 × 7 = 56 → 7'], ['45 ÷ 5', '9']]
    }
  },
  {
    id: 'g4.rem', name: 'Remainders', short: 'Remainders', color: '#ff9ff3',
    gen(l) {
      const b = R.int(2, l === 1 ? 5 : 9), q = R.int(2, l === 3 ? 30 : 9), r = R.int(1, b - 1), n = b * q + r, ok = remStr(q, r);
      if (l === 3) return { q: small(`${n} students ride in vans that hold ${b} each. How many vans are needed?`), a: q + 1, steps: [`${n} ÷ ${b} = ${q} R ${r}`, `${q} full vans still leave ${r} students, so one more van: <b>${q + 1}</b>`] };
      return { q: `${n} ÷ ${b} = ?`, a: ok, choices: choices(ok, [remStr(q, r + 1 < b ? r + 1 : r - 1), remStr(q + 1, r), remStr(q - 1, r + b > 9 ? r : r + b), remStr(q, 0)]), steps: [`How many ${b}s fit in ${n}? ${b} × ${q} = ${b * q}`, `Left over: ${n} − ${b * q} = ${r}`, `So it's <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Remainders', body: `<p>Sometimes a number doesn't split evenly. What is left over is the <b>remainder</b> (R).</p><ul><li>17 ÷ 5: 5 × 3 = 15, and 17 − 15 = 2 left, so 17 ÷ 5 = 3 R 2.</li><li>The remainder must be <b>smaller</b> than the number you divide by.</li><li>In stories, think about what the remainder means: leftover people still need a seat!</li></ul>`,
      examples: [['23 ÷ 4', '5 R 3'], ['30 ÷ 7', '4 R 2']]
    }
  },
  {
    id: 'g4.long', name: 'Long division', short: 'Long division', color: '#5f9bff',
    gen(l) {
      const b = l === 3 ? R.int(11, 25) : R.int(2, 9), q = l === 1 ? R.int(12, 49) : l === 2 ? R.int(102, 999) : R.int(12, 89), n = b * q;
      return { q: `${C(n)} ÷ ${b} = ?`, a: q, steps: [`<b>Divide</b> the first digits by ${b}, <b>multiply</b>, <b>subtract</b>, then <b>bring down</b> the next digit. Repeat.`, `Check: ${b} × ${q} = ${C(n)} ✓`, `${C(n)} ÷ ${b} = <b>${q}</b>`] };
    },
    lesson: {
      title: 'Long Division', body: `<p>Long division repeats four steps: <b>Divide, Multiply, Subtract, Bring down</b>.</p><ol><li>Divide: how many times does the divisor go into the first part?</li><li>Multiply that digit by the divisor.</li><li>Subtract.</li><li>Bring down the next digit and repeat.</li></ol><p>Always check by multiplying your answer by the divisor.</p>`,
      examples: [['84 ÷ 4', '8 ÷ 4 = 2, 4 ÷ 4 = 1 → 21'], ['636 ÷ 6', '106']]
    }
  },
  {
    id: 'g4.avg', name: 'Averages', short: 'Average', color: '#1dd1a1',
    gen(l) {
      const k = l === 1 ? 2 : l === 2 ? 3 : R.int(4, 5), avg = R.int(5, l === 3 ? 90 : 40);
      const xs = Array.from({ length: k - 1 }, () => avg + R.int(-avg + 1, 10)); xs.push(avg * k - xs.reduce((a, b) => a + b, 0));
      if (xs[k - 1] < 0) return this.gen(l);
      return { q: small(`What is the average of ${xs.join(', ')}?`), a: avg, steps: [`Add them: ${xs.join(' + ')} = ${avg * k}`, `Divide by how many numbers (${k}): ${avg * k} ÷ ${k} = <b>${avg}</b>`] };
    },
    lesson: {
      title: 'Averages', body: `<p>The <b>average</b> (or mean) evens everything out so each number is the same.</p><ol><li>Add all the numbers.</li><li>Divide by how many numbers there are.</li></ol>`,
      examples: [['4, 8, 9', '21 ÷ 3 = 7'], ['10, 20', '15']]
    }
  },
  {
    id: 'g4.mult', name: 'Multiplying by 2-digit numbers', short: '2-digit ×', color: '#8e7dff',
    gen(l) {
      const a = l === 1 ? R.int(2, 9) * 10 : R.int(102, l === 2 ? 399 : 999), b = l === 1 ? R.int(2, 9) * 10 : R.int(12, l === 2 ? 39 : 99);
      if (l === 1) return { q: `${a} × ${b} = ?`, a: a * b, steps: [`Multiply the front digits: ${a / 10} × ${b / 10} = ${a * b / 100}`, `Add the two zeros: <b>${C(a * b)}</b>`] };
      return { q: `${a} × ${b} = ?`, a: a * b, steps: [`Split ${b} = ${b - b % 10} + ${b % 10}`, `${a} × ${b - b % 10} = ${C(a * (b - b % 10))} and ${a} × ${b % 10} = ${C(a * (b % 10))}`, `Add: <b>${C(a * b)}</b>`] };
    },
    lesson: {
      title: 'Multiplying by 2-Digit Numbers', body: `<p>Multiply by the ones digit, then by the tens digit (remember the zero!), then add.</p><ul><li>124 × 23 = 124 × 20 + 124 × 3 = 2,480 + 372 = 2,852</li><li>Tens times tens: 40 × 60 → 4 × 6 = 24, add two zeros → 2,400.</li></ul>`,
      examples: [['30 × 70', '2,100'], ['215 × 12', '2,150 + 430 = 2,580']]
    }
  },
  {
    id: 'g4.factors', name: 'Factors and multiples', short: 'Factors', color: '#feca57',
    gen(l) {
      if (l === 1) { const n = R.pick([12, 16, 18, 20, 24, 30, 36, 40, 42, 48]), f = factors(n), ok = String(R.pick(f.filter(d => d > 1 && d < n))); const non = Array.from({ length: 12 }, (_, i) => i + 2).filter(d => n % d).map(String); return { q: small(`Which number is a <b>factor</b> of ${n}?`), a: ok, choices: choices(ok, R.shuffle(non)), steps: [`A factor divides in evenly with no remainder.`, `${n} ÷ ${ok} = ${n / ok}, so <b>${ok}</b> is a factor.`] }; }
      if (l === 2) { const n = R.pick([12, 18, 20, 24, 28, 30, 32, 36, 40, 45, 48]), f = factors(n); return { q: small(`How many factors does ${n} have?`), a: f.length, steps: [`List factor pairs: ${f.filter(d => d * d <= n).map(d => `${d} × ${n / d}`).join(', ')}`, `Factors: ${f.join(', ')} → <b>${f.length}</b>`] }; }
      const a = R.pick([4, 6, 8, 9, 10, 12]), b = R.pick([6, 8, 9, 12, 15, 16, 18].filter(x => x !== a)), g = factors(a).filter(d => b % d === 0).pop();
      return { q: small(`What is the greatest common factor of ${a} and ${b}?`), a: g, steps: [`Factors of ${a}: ${factors(a).join(', ')}`, `Factors of ${b}: ${factors(b).join(', ')}`, `Biggest one in both lists: <b>${g}</b>`] };
    },
    lesson: {
      title: 'Factors and Multiples', body: `<ul><li>A <b>factor</b> divides a number evenly. Factors of 12: 1, 2, 3, 4, 6, 12.</li><li>Find them in <b>pairs</b>: 1 × 12, 2 × 6, 3 × 4.</li><li>A <b>multiple</b> is what you get when you skip count: multiples of 4 are 4, 8, 12, 16…</li><li>The <b>greatest common factor</b> (GCF) is the biggest factor two numbers share.</li></ul>`,
      examples: [['factors of 18', '1, 2, 3, 6, 9, 18'], ['GCF of 12 and 18', '6']]
    }
  },
  {
    id: 'g4.prime', name: 'Prime numbers', short: 'Primes', color: '#ff7a59',
    gen(l) {
      const lim = l === 1 ? 20 : l === 2 ? 50 : 100, nums = Array.from({ length: lim - 1 }, (_, i) => i + 2);
      if (l === 3) { const n = R.pick(nums.filter(x => !isPrime(x) && x > 20)); const pf = []; let m = n; for (let d = 2; m > 1; d++) while (m % d === 0) { pf.push(d); m /= d; } const big = pf[pf.length - 1]; return { q: small(`What is the largest prime factor of ${n}?`), a: big, steps: [`Break ${n} into primes with a factor tree.`, `${n} = ${pf.join(' × ')}`, `The largest is <b>${big}</b>`] }; }
      const ok = String(R.pick(nums.filter(isPrime))); const comp = R.shuffle(nums.filter(x => !isPrime(x) && x % 2 === 1)).concat(R.shuffle(nums.filter(x => !isPrime(x))));
      return { q: small(`Which number is <b>prime</b>?`), a: ok, choices: choices(ok, comp.map(String)), steps: [`A prime number has exactly two factors: 1 and itself.`, `The others can be divided by something else (try 2, 3, 5, 7).`, `<b>${ok}</b> is prime.`] };
    },
    lesson: {
      title: 'Prime Numbers', body: `<ul><li>A <b>prime</b> number has exactly two factors: 1 and itself. 2, 3, 5, 7, 11, 13, 17, 19, 23…</li><li>A <b>composite</b> number has more factors: 9 = 3 × 3.</li><li>1 is neither prime nor composite.</li><li>Every composite number can be written as primes multiplied together: 60 = 2 × 2 × 3 × 5.</li></ul>`,
      examples: [['Is 21 prime?', 'No, 21 = 3 × 7'], ['prime factors of 18', '2 × 3 × 3']]
    }
  },
  {
    id: 'g4.word', name: 'Division story problems', short: 'Story problems', color: '#ff5964',
    gen(l) {
      const n = R.pick(NAMES), b = R.int(3, 9), q = R.int(4, l === 1 ? 9 : 40);
      if (l === 3) { const price = R.int(3, 12), k = R.int(2, 6); return { q: small(`${q * k} movie tickets cost $${price} each. ${k} friends split the bill evenly. How much does each friend pay?`), a: q * price, steps: [`Total: ${q * k} × $${price} = $${q * k * price}`, `Split ${k} ways: $${q * k * price} ÷ ${k} = <b>$${q * price}</b>`] }; }
      return { q: small(`${n} has ${b * q} stickers and puts them equally on ${b} pages. How many stickers on each page?`), a: q, steps: [`Sharing equally means divide.`, `${b * q} ÷ ${b} = <b>${q}</b>`] };
    },
    lesson: {
      title: 'Division Story Problems', body: `<p>Look for <b>sharing equally</b> or <b>splitting into groups</b>: "each", "per", "equally", "split".</p><ul><li>total ÷ number of groups = amount in each group.</li><li>Some problems need a multiply step first.</li></ul>`,
      examples: [['48 cookies on 6 plates', '8 per plate']]
    }
  },
];

export const chapters = [
  { name: 'Sharing Shore', topics: ['g4.facts'] },
  { name: 'Leftover Lagoon', topics: ['g4.rem'] },
  { name: 'Long Division Ladder', topics: ['g4.long'] },
  { name: 'Average Acres', topics: ['g4.avg', 'g4.mult'] },
  { name: 'Prime Pits', topics: ['g4.factors', 'g4.prime'] },
  { name: 'Story Spire', topics: ['g4.word'] },
];
