// Grade 3: multiplication facts, missing factors, multi-digit multiplication, area, perimeter, estimating
import { R, small, rect, C } from '../mathkit.js';

const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Lily', 'Ben'];
export const topics = [
  {
    id: 'g3.facts', name: 'Multiplication facts', short: 'Times tables', color: '#8e7dff',
    gen(l) {
      const a = l === 1 ? R.pick([0, 1, 2, 5, 10]) : l === 2 ? R.int(2, 9) : R.int(6, 12), b = R.int(l === 3 ? 6 : 1, l === 1 ? 10 : 12);
      const tip = a === 0 || b === 0 ? 'Anything times 0 is 0.' : a === 1 ? `1 group of ${b} is just ${b}.` : a === 10 ? `Times 10: put a zero on the end.` : `Skip count by ${a}, ${b} times.`;
      return { q: `${a} × ${b} = ?`, a: a * b, steps: [tip, `${a} × ${b} = <b>${a * b}</b>`] };
    },
    lesson: {
      title: 'Multiplication Facts', body: `<p><b>Multiplying</b> is a fast way to add equal groups: 4 × 3 means 4 groups of 3 = 3 + 3 + 3 + 3 = 12.</p><ul><li>× 0 is always 0. × 1 keeps the number the same.</li><li>× 2 is doubling. × 10 adds a zero: 7 × 10 = 70.</li><li>× 5 ends in 0 or 5. × 9 trick: the digits of the answer add to 9 (9 × 6 = 54).</li><li>Order doesn't matter: 3 × 8 = 8 × 3.</li></ul>`,
      examples: [['6 × 7', '42'], ['9 × 4', '36 (3 + 6 = 9)']]
    }
  },
  {
    id: 'g3.missing', name: 'Missing factors', short: 'Missing factor', color: '#c58bff',
    gen(l) {
      const a = R.int(2, l === 1 ? 5 : 12), b = R.int(2, l === 3 ? 12 : 9);
      if (l === 3) return { q: `${small('What number goes in the box?')}▢ × ${a} = ${a * b}`, a: b, steps: [`What times ${a} makes ${a * b}?`, `${b} × ${a} = ${a * b}, so ▢ = <b>${b}</b>`] };
      return { q: `${small('What number goes in the box?')}${a} × ▢ = ${a * b}`, a: b, steps: [`Count by ${a}s until you reach ${a * b}.`, `That takes ${b} jumps, so ▢ = <b>${b}</b>`] };
    },
    lesson: {
      title: 'Missing Factors', body: `<p>The numbers you multiply are called <b>factors</b>. The answer is the <b>product</b>.</p><ul><li>6 × ▢ = 42: think "six times what is 42?" → 7.</li><li>Skip count by 6 until you reach 42, and count the jumps.</li></ul>`,
      examples: [['4 × ▢ = 28', '7'], ['▢ × 9 = 81', '9']]
    }
  },
  {
    id: 'g3.multi', name: 'Multiplying bigger numbers', short: 'Multi-digit ×', color: '#5f9bff',
    gen(l) {
      if (l === 1) { const a = R.int(11, 49), b = R.int(2, 5); return { q: `${a} × ${b} = ?`, a: a * b, steps: [`Split ${a} into ${Math.floor(a / 10) * 10} + ${a % 10}.`, `${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b} and ${a % 10} × ${b} = ${(a % 10) * b}`, `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = <b>${a * b}</b>`] }; }
      if (l === 2) { const a = R.int(102, 489), b = R.int(3, 9); return { q: `${a} × ${b} = ?`, a: a * b, steps: [`Multiply each place by ${b}: ones, then tens, then hundreds, carrying as you go.`, `${Math.floor(a / 100) * 100} × ${b} + ${a % 100} × ${b} = ${Math.floor(a / 100) * 100 * b} + ${(a % 100) * b}`, `= <b>${C(a * b)}</b>`] }; }
      const a = R.int(12, 48), b = R.int(12, 39); return { q: `${a} × ${b} = ?`, a: a * b, steps: [`Split ${b} into ${Math.floor(b / 10) * 10} + ${b % 10}.`, `${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10} and ${a} × ${b % 10} = ${a * (b % 10)}`, `${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = <b>${C(a * b)}</b>`] };
    },
    lesson: {
      title: 'Multiplying Bigger Numbers', body: `<p>Break the big number into places, multiply each part, then add the parts.</p><ul><li>34 × 6 = (30 × 6) + (4 × 6) = 180 + 24 = 204.</li><li>For two 2-digit numbers: 23 × 15 = 23 × 10 + 23 × 5 = 230 + 115 = 345.</li></ul>`,
      examples: [['42 × 3', '120 + 6 = 126'], ['21 × 13', '210 + 63 = 273']]
    }
  },
  {
    id: 'g3.area', name: 'Area', short: 'Area', color: '#1dd1a1',
    gen(l) {
      const w = R.int(2, l === 1 ? 6 : 12), h = R.int(2, l === 1 ? 6 : 10);
      if (l === 3) { const W = R.int(4, 10), H = R.int(4, 9), cw = R.int(1, W - 2), ch = R.int(1, H - 2); return { q: small(`A ${W} ft by ${H} ft garden has a ${cw} ft by ${ch} ft pond in it. How many square feet of garden are left?`), a: W * H - cw * ch, steps: [`Whole garden: ${W} × ${H} = ${W * H} sq ft`, `Pond: ${cw} × ${ch} = ${cw * ch} sq ft`, `${W * H} − ${cw * ch} = <b>${W * H - cw * ch} sq ft</b>`] }; }
      return { q: `${small('Find the area (square units)')}${rect(w + ' units', h + ' units')}`, a: w * h, steps: [`Area of a rectangle = length × width.`, `${w} × ${h} = <b>${w * h} square units</b>`] };
    },
    lesson: {
      title: 'Area', body: `<p><b>Area</b> is how many unit squares cover a flat shape.</p><ul><li>Rectangle area = <b>length × width</b>.</li><li>Area is measured in <b>square units</b>, like square feet.</li><li>To find what's left, subtract the part that is taken away.</li></ul>`,
      examples: [['5 by 4 rectangle', '20 square units'], ['8 by 3', '24']]
    }
  },
  {
    id: 'g3.perim', name: 'Perimeter', short: 'Perimeter', color: '#feca57',
    gen(l) {
      const w = R.int(2, 15), h = R.int(2, 12);
      if (l === 1) return { q: `${small('Find the perimeter (units)')}${rect(w, h)}`, a: 2 * (w + h), steps: [`Perimeter is the distance all the way around: ${w} + ${h} + ${w} + ${h}`, `= <b>${2 * (w + h)}</b>`] };
      if (l === 2) { const s = R.int(3, 12); return { q: small(`A square has sides of ${s} cm. What is its perimeter in cm?`), a: 4 * s, steps: [`A square has 4 equal sides.`, `4 × ${s} = <b>${4 * s} cm</b>`] }; }
      const P = 2 * (w + h); return { q: small(`A rectangle has a perimeter of ${P} m. One side is ${w} m. How long is the other side?`), a: h, steps: [`Two of each side: ${w} + ${w} = ${2 * w}`, `${P} − ${2 * w} = ${2 * h} for the other two sides`, `${2 * h} ÷ 2 = <b>${h} m</b>`] };
    },
    lesson: {
      title: 'Perimeter', body: `<p><b>Perimeter</b> is the distance around the outside of a shape. Add up all the sides.</p><ul><li>Rectangle: length + width + length + width = 2 × (length + width).</li><li>Square: 4 × side.</li></ul>`,
      examples: [['6 by 4 rectangle', '6 + 4 + 6 + 4 = 20'], ['square, side 7', '28']]
    }
  },
  {
    id: 'g3.big', name: 'Thousands', short: 'Thousands', color: '#ff7a59',
    gen(l) {
      const n = R.int(1000, 9999), d = String(n);
      if (l === 1) { const i = R.int(0, 3), names = ['thousands', 'hundreds', 'tens', 'ones'], v = +d[i] * 10 ** (3 - i); return { q: small(`What is the value of the ${names[i]} digit in ${C(n)}?`), a: v, steps: [`${C(n)} = ${d.split('').map((c, j) => +c * 10 ** (3 - j)).join(' + ')}`, `The ${names[i]} digit is worth <b>${C(v)}</b>`] }; }
      if (l === 2) { const r = Math.round(n / 1000) * 1000; return { q: small(`Round ${C(n)} to the nearest thousand.`), a: r, steps: [`Look at the hundreds digit: ${d[1]}.`, `${+d[1] >= 5 ? 'Round up' : 'Round down'} → <b>${C(r)}</b>`] }; }
      const a = R.int(1200, 4999), b = R.int(1100, 4999); return { q: `${C(a)} + ${C(b)} = ?`, a: a + b, steps: [`Add place by place from the ones, carrying when a place reaches 10.`, `= <b>${C(a + b)}</b>`] };
    },
    lesson: {
      title: 'Thousands', body: `<p>Four-digit numbers have a <b>thousands</b> place. In 5,284: 5 thousands, 2 hundreds, 8 tens, 4 ones.</p><ul><li>5,284 = 5,000 + 200 + 80 + 4.</li><li>To round to the nearest thousand, look at the hundreds digit.</li></ul>`,
      examples: [['value of 3 in 3,415', '3,000'], ['6,732 to nearest thousand', '7,000']]
    }
  },
  {
    id: 'g3.word', name: 'Multiplication story problems', short: 'Story problems', color: '#ff5964',
    gen(l) {
      const n = R.pick(NAMES), a = R.int(3, l === 1 ? 6 : 12), b = R.int(3, l === 3 ? 25 : 9);
      if (l === 3) { const c = R.int(5, 30); return { q: small(`${n} buys ${a} packs of cards with ${b} cards in each pack, then gives away ${c}. How many cards are left?`), a: a * b - c, steps: [`Cards bought: ${a} × ${b} = ${a * b}`, `${a * b} − ${c} = <b>${a * b - c}</b>`] }; }
      return { q: small(`There are ${a} rows of chairs with ${b} chairs in each row. How many chairs in all?`), a: a * b, steps: [`Equal rows means multiply.`, `${a} × ${b} = <b>${a * b}</b>`] };
    },
    lesson: {
      title: 'Multiplication Story Problems', body: `<p>Look for <b>equal groups</b>: "each", "every", "per", "rows of".</p><ul><li>number of groups × amount in each group = total.</li><li>If something is taken away after, subtract at the end.</li></ul>`,
      examples: [['5 boxes, 6 crayons each', '30 crayons']]
    }
  },
];

export const chapters = [
  { name: 'Times Table Trail', topics: ['g3.facts'] },
  { name: 'Factor Falls', topics: ['g3.missing'] },
  { name: 'Big Multiply Mine', topics: ['g3.multi'] },
  { name: 'Builder\'s Plot', topics: ['g3.area', 'g3.perim'] },
  { name: 'Thousand Peaks', topics: ['g3.big'] },
  { name: 'Story Spire', topics: ['g3.word'] },
];
