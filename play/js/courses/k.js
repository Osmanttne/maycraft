// Kindergarten: counting, comparing, adding and taking away, shapes, tens and ones, clocks
import { R, small, choices, things, EMOJI, shape, clock, timeStr } from '../mathkit.js';

const E = () => R.pick(EMOJI);
const WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

export const topics = [
  {
    id: 'k.count', name: 'Counting', short: 'Counting', color: '#7bd389',
    gen(l) {
      const n = l === 1 ? R.int(1, 6) : l === 2 ? R.int(5, 12) : R.int(10, 20), e = E();
      return { q: `${small('How many?')}${things(n, e)}`, a: n, steps: [`Touch each one as you count: 1, 2, 3, …`, l > 1 ? `Count the full groups of 5 first, then the rest.` : `The last number you say is how many.`, `There are <b>${n}</b>.`] };
    },
    lesson: {
      title: 'Counting', body: `<p>To count, touch or point at each thing <b>one time</b> and say the next number.</p><ul><li>1, 2, 3, 4, 5, 6, 7, 8, 9, 10</li><li>The <b>last</b> number you say tells how many there are.</li><li>Pictures in groups of 5 are quick to count: 5, 10, then keep going.</li></ul>`,
      examples: [['⭐⭐⭐', '1, 2, 3 → 3 stars'], ['🍎🍎🍎🍎🍎 🍎🍎', '5, 6, 7 → 7 apples']]
    }
  },
  {
    id: 'k.next', name: 'Number order', short: 'Number order', color: '#9be15d',
    gen(l) {
      if (l === 1) { const n = R.int(1, 9); return { q: `${small('What number comes next?')}${n}, ${n + 1}, ?`, a: n + 2, steps: [`Count up: ${n}, ${n + 1}, …`, `After ${n + 1} comes <b>${n + 2}</b>.`] }; }
      if (l === 2) { const n = R.int(2, 20); return { q: `${small('What number comes just before?')}? , ${n}`, a: n - 1, steps: [`Count backward one step from ${n}.`, `Just before ${n} is <b>${n - 1}</b>.`] }; }
      const t = R.int(1, 6) * 10; return { q: `${small('Count by tens. What comes next?')}${t}, ${t + 10}, ${t + 20}, ?`, a: t + 30, steps: [`Counting by tens adds one more ten each time.`, `${t + 20} and ten more is <b>${t + 30}</b>.`] };
    },
    lesson: {
      title: 'Number Order', body: `<p>Numbers always go in the same order. Each number is <b>one more</b> than the number before it.</p><ul><li>Next: after 7 comes 8.</li><li>Before: just before 7 is 6.</li><li>Counting by tens: 10, 20, 30, 40, 50, …</li></ul>`,
      examples: [['4, 5, ?', '6'], ['10, 20, 30, ?', '40']]
    }
  },
  {
    id: 'k.more', name: 'More and less', short: 'More & less', color: '#ffd166',
    gen(l) {
      if (l === 1) {
        let a = R.int(1, 8), b = R.int(1, 8); while (b === a) b = R.int(1, 8); const e = E(), big = Math.max(a, b);
        return { q: `${small('Which group has more?')}<div class="pics">A: ${things(a, e)}</div><div class="pics">B: ${things(b, e)}</div>`, a: big === a ? 'A' : 'B', choices: ['A', 'B', 'Same'], steps: [`Count each group: A has ${a}, B has ${b}.`, `${big} is more, so <b>${big === a ? 'A' : 'B'}</b> has more.`] };
      }
      const want = l === 2 ? 'biggest' : 'smallest', ns = R.shuffle([...new Set(Array.from({ length: 6 }, () => R.int(0, l === 2 ? 20 : 30)))]).slice(0, 4);
      if (ns.length < 3) ns.push(31, 32);
      const ok = String(want === 'biggest' ? Math.max(...ns) : Math.min(...ns));
      return { q: small(`Which number is the <b>${want}</b>?`), a: ok, choices: R.shuffle(ns.map(String)), steps: [`Think of counting: numbers you say later are bigger.`, `The ${want} number is <b>${ok}</b>.`] };
    },
    lesson: {
      title: 'More and Less', body: `<p>To compare, count both groups. The group with the bigger number has <b>more</b>.</p><ul><li>Numbers you say <b>later</b> when counting are bigger: 9 is more than 6.</li><li>Numbers you say <b>earlier</b> are smaller: 3 is less than 5.</li></ul>`,
      examples: [['7 or 4?', '7 is more'], ['12, 5, 9', '5 is the smallest']]
    }
  },
  {
    id: 'k.add', name: 'Adding', short: 'Adding', color: '#48dbfb',
    gen(l) {
      const max = l === 1 ? 5 : 10, a = R.int(1, max - 1), b = R.int(1, max - a), e = E();
      if (l === 3) { const x = R.int(1, 9), y = R.int(1, 10 - x); return { q: `${x} + ${y} = ?`, a: x + y, steps: [`Start at ${x} and count up ${y} more.`, `${x} + ${y} = <b>${x + y}</b>`] }; }
      return { q: `<div class="pics">${things(a, e)} <b>+</b> ${things(b, e)}</div>${a} + ${b} = ?`, a: a + b, steps: [`Put the groups together and count them all.`, `${a} and ${b} more make <b>${a + b}</b>.`] };
    },
    lesson: {
      title: 'Adding', body: `<p><b>Adding</b> means putting groups together. The + sign means "and" or "plus".</p><ul><li>2 + 3: start at 2 and count up 3 more: 3, 4, 5.</li><li>The answer is called the <b>sum</b>.</li></ul>`,
      examples: [['🍎🍎 + 🍎', '2 + 1 = 3'], ['4 + 4', '8']]
    }
  },
  {
    id: 'k.sub', name: 'Taking away', short: 'Taking away', color: '#ff9ff3',
    gen(l) {
      const max = l === 1 ? 5 : 10, a = R.int(2, max), b = R.int(1, a - 1), e = E();
      if (l === 3) { const x = R.int(3, 10), y = R.int(1, x); return { q: `${x} − ${y} = ?`, a: x - y, steps: [`Start at ${x} and count back ${y}.`, `${x} − ${y} = <b>${x - y}</b>`] }; }
      return { q: `${small(`There are ${a}. ${b} go away. How many are left?`)}<div class="pics">${things(a, e)}</div>${a} − ${b} = ?`, a: a - b, steps: [`Cover up ${b} of them and count the rest.`, `${a} take away ${b} leaves <b>${a - b}</b>.`] };
    },
    lesson: {
      title: 'Taking Away', body: `<p><b>Subtracting</b> means taking some away. The − sign means "take away" or "minus".</p><ul><li>5 − 2: start at 5 and count back 2: 4, 3.</li><li>What is left is the answer.</li></ul>`,
      examples: [['5 − 1', '4'], ['8 − 3', '5']]
    }
  },
  {
    id: 'k.shapes', name: 'Shapes', short: 'Shapes', color: '#c58bff',
    gen(l) {
      const all = l === 1 ? ['circle', 'square', 'triangle', 'rectangle'] : ['circle', 'square', 'triangle', 'rectangle', 'hexagon', 'pentagon', 'oval', 'diamond'];
      if (l === 3) {
        const S = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, diamond: 4 }, k = R.pick(Object.keys(S));
        return { q: `${small('How many sides does this shape have?')}${shape(k)}`, a: S[k], steps: [`Count each straight side as you go around.`, `A ${k} has <b>${S[k]}</b> sides.`] };
      }
      const k = R.pick(all);
      return { q: `${small('What shape is this?')}${shape(k)}`, a: k, choices: choices(k, R.shuffle(all.filter(x => x !== k))), steps: [`Look at the sides and corners.`, `It is a <b>${k}</b>.`] };
    },
    lesson: {
      title: 'Shapes', body: `<ul><li>A <b>circle</b> is round with no corners.</li><li>A <b>triangle</b> has 3 sides.</li><li>A <b>square</b> has 4 sides that are all the same length.</li><li>A <b>rectangle</b> has 4 sides: 2 long and 2 short.</li><li>A <b>pentagon</b> has 5 sides and a <b>hexagon</b> has 6.</li></ul>`,
      examples: [['3 sides', 'triangle'], ['6 sides', 'hexagon']]
    }
  },
  {
    id: 'k.tens', name: 'Tens and ones', short: 'Tens & ones', color: '#ff7a59',
    gen(l) {
      if (l === 1) { const o = R.int(1, 9); return { q: small(`1 ten and ${WORD[o]} ones make what number?`), a: 10 + o, steps: [`1 ten is 10.`, `10 and ${o} more is <b>${10 + o}</b>.`] }; }
      const t = R.int(1, 9), o = R.int(0, 9);
      if (l === 2) return { q: small(`${t} tens and ${o} ones make what number?`), a: t * 10 + o, steps: [`${t} tens is ${t * 10}.`, `${t * 10} and ${o} ones is <b>${t * 10 + o}</b>.`] };
      const n = t * 10 + o; return { q: small(`How many <b>tens</b> are in ${n}?`), a: t, steps: [`In ${n}, the first digit tells the tens.`, `${n} is ${t} tens and ${o} ones, so <b>${t}</b> tens.`] };
    },
    lesson: {
      title: 'Tens and Ones', body: `<p>Ten ones can be bundled into <b>one ten</b>. Bigger numbers are made of tens and ones.</p><ul><li>14 is 1 ten and 4 ones.</li><li>35 is 3 tens and 5 ones.</li><li>The left digit counts tens, the right digit counts ones.</li></ul>`,
      examples: [['2 tens and 3 ones', '23'], ['How many tens in 47?', '4']]
    }
  },
  {
    id: 'k.time', name: 'Telling time', short: 'Telling time', color: '#54a0ff',
    gen(l) {
      const h = R.int(1, 12), m = l === 1 ? 0 : l === 2 ? R.pick([0, 30]) : R.pick([0, 15, 30, 45]);
      const ok = timeStr(h, m), alt = [timeStr(h % 12 + 1, m), timeStr(h, (m + 30) % 60), timeStr((h + 10) % 12 + 1, m), timeStr(Math.round(m / 5) || 12, h * 5 % 60)];
      return { q: `${small('What time is it?')}${clock(h, m)}`, a: ok, choices: choices(ok, alt, () => timeStr(R.int(1, 12), R.pick([0, 15, 30, 45]))), steps: [`The short hand shows the hour: ${h}.`, `The long hand shows the minutes: ${m === 0 ? "it points at 12, so it is o'clock" : m + ' minutes'}.`, `It is <b>${ok}</b>.`] };
    },
    lesson: {
      title: 'Telling Time', body: `<p>A clock has two hands.</p><ul><li>The <b>short</b> hand points to the <b>hour</b>.</li><li>The <b>long</b> hand shows the <b>minutes</b>. When it points at 12, it is "o'clock", like 3:00.</li><li>When the long hand points at 6, it is half past, like 3:30.</li></ul>`,
      examples: [['short hand on 4, long hand on 12', '4:00'], ['short hand past 7, long hand on 6', '7:30']]
    }
  },
];

export const chapters = [
  { name: 'Counting Meadow', topics: ['k.count'] },
  { name: 'Number Path', topics: ['k.next', 'k.more'] },
  { name: 'Adding Orchard', topics: ['k.add'] },
  { name: 'Take-Away Caves', topics: ['k.sub'] },
  { name: 'Shape Hollow', topics: ['k.shapes', 'k.tens'] },
  { name: 'Clock Tower', topics: ['k.time'] },
];
