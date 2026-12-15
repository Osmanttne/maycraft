// Grade 1: addition and subtraction facts, missing numbers, place value, skip counting, coins, word problems
import { R, small, choices, things, EMOJI } from '../mathkit.js';

const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Lily', 'Ben'];
export const topics = [
  {
    id: 'g1.add', name: 'Addition facts', short: 'Addition', color: '#5fd3c6',
    gen(l) {
      if (l === 3) { const a = R.int(1, 9), b = R.int(1, 9), c = R.int(1, 9); return { q: `${a} + ${b} + ${c} = ?`, a: a + b + c, steps: [`Add two numbers first: ${a} + ${b} = ${a + b}`, `Then add the last one: ${a + b} + ${c} = <b>${a + b + c}</b>`] }; }
      const a = l === 1 ? R.int(0, 9) : R.int(4, 9), b = l === 1 ? R.int(0, 10 - a) : R.int(11 - a, 9);
      const tip = a + b > 10 ? `Make a ten: ${a} + ${10 - a} = 10, and ${b - (10 - a)} more is ${a + b}.` : `Start at the bigger number and count up the smaller one.`;
      return { q: `${a} + ${b} = ?`, a: a + b, steps: [tip, `${a} + ${b} = <b>${a + b}</b>`] };
    },
    lesson: {
      title: 'Addition Facts', body: `<p>Knowing your facts makes every bigger problem easy.</p><ul><li>Adding <b>0</b> changes nothing: 7 + 0 = 7.</li><li>Order doesn't matter: 3 + 5 = 5 + 3.</li><li><b>Doubles</b>: 6 + 6 = 12, so 6 + 7 is one more: 13.</li><li><b>Make a ten</b>: 8 + 5 → 8 + 2 = 10, then 3 more = 13.</li></ul>`,
      examples: [['9 + 4', '9 + 1 = 10, plus 3 = 13'], ['7 + 7', 'double 7 = 14']]
    }
  },
  {
    id: 'g1.sub', name: 'Subtraction facts', short: 'Subtraction', color: '#ff9ff3',
    gen(l) {
      const b = R.int(1, 9), d = l === 1 ? R.int(0, 9 - Math.min(b, 9)) : R.int(1, 9), a = b + d;
      if (l === 3) { const x = R.int(11, 18), y = R.int(x - 9, 9); return { q: `${x} − ${y} = ?`, a: x - y, steps: [`Think addition: ${y} + ? = ${x}`, `${y} + ${x - y} = ${x}, so ${x} − ${y} = <b>${x - y}</b>`] }; }
      return { q: `${a} − ${b} = ?`, a: d, steps: [`Think addition: ${b} + ? = ${a}`, `${b} + ${d} = ${a}, so ${a} − ${b} = <b>${d}</b>`] };
    },
    lesson: {
      title: 'Subtraction Facts', body: `<p>Subtraction is the opposite of addition. Every subtraction fact has an addition fact that goes with it.</p><ul><li>Since 6 + 3 = 9, we know 9 − 3 = 6 and 9 − 6 = 3.</li><li>Subtracting 0 changes nothing. A number minus itself is 0.</li></ul>`,
      examples: [['12 − 5', '5 + 7 = 12, so 7'], ['10 − 4', '6']]
    }
  },
  {
    id: 'g1.missing', name: 'Missing numbers', short: 'Missing number', color: '#feca57',
    gen(l) {
      const a = R.int(1, l === 1 ? 6 : 9), b = R.int(1, l === 1 ? 4 : 9);
      if (l === 3) return { q: `${small('What number goes in the box?')}${a + b} − ▢ = ${a}`, a: b, steps: [`What do you take away from ${a + b} to leave ${a}?`, `${a} + ${b} = ${a + b}, so the box is <b>${b}</b>`] };
      return { q: `${small('What number goes in the box?')}${a} + ▢ = ${a + b}`, a: b, steps: [`Count up from ${a} to ${a + b}.`, `That is ${b} steps, so the box is <b>${b}</b>`] };
    },
    lesson: {
      title: 'Missing Numbers', body: `<p>A box ▢ stands for a number we don't know yet.</p><ul><li>4 + ▢ = 9: count up from 4 to 9. That's 5 steps, so ▢ = 5.</li><li>Or subtract: 9 − 4 = 5.</li></ul>`,
      examples: [['3 + ▢ = 10', '7'], ['8 − ▢ = 2', '6']]
    }
  },
  {
    id: 'g1.place', name: 'Place value', short: 'Place value', color: '#54a0ff',
    gen(l) {
      const t = R.int(1, 9), o = R.int(0, 9), n = t * 10 + o;
      if (l === 1) return { q: small(`${t} tens and ${o} ones make what number?`), a: n, steps: [`${t} tens = ${t * 10}`, `${t * 10} + ${o} = <b>${n}</b>`] };
      if (l === 2) { const ones = R.coin(); return { q: small(`How many <b>${ones ? 'ones' : 'tens'}</b> are in ${n}?`), a: ones ? o : t, steps: [`In ${n}, the tens digit is ${t} and the ones digit is ${o}.`, `So there are <b>${ones ? o : t}</b> ${ones ? 'ones' : 'tens'}.`] }; }
      return { q: `${small('Fill in the box')}${n} = ${t * 10} + ▢`, a: o, steps: [`${n} is ${t} tens and ${o} ones.`, `${t * 10} + <b>${o}</b> = ${n}`] };
    },
    lesson: {
      title: 'Place Value', body: `<p>In a two-digit number, the <b>left digit</b> counts tens and the <b>right digit</b> counts ones.</p><ul><li>58 = 5 tens and 8 ones = 50 + 8.</li><li>A ten is a bundle of 10 ones.</li></ul>`,
      examples: [['How many tens in 73?', '7'], ['4 tens and 6 ones', '46']]
    }
  },
  {
    id: 'g1.skip', name: 'Skip counting', short: 'Skip counting', color: '#1dd1a1',
    gen(l) {
      const s = l === 1 ? 10 : l === 2 ? R.pick([2, 5]) : R.pick([2, 3, 5, 10]), st = s * R.int(1, 6);
      return { q: `${small(`Count by ${s}s. What comes next?`)}${st}, ${st + s}, ${st + 2 * s}, ?`, a: st + 3 * s, steps: [`Each number is ${s} more than the one before.`, `${st + 2 * s} + ${s} = <b>${st + 3 * s}</b>`] };
    },
    lesson: {
      title: 'Skip Counting', body: `<p>Skip counting means counting by jumps that are bigger than 1.</p><ul><li>By 2s: 2, 4, 6, 8, 10</li><li>By 5s: 5, 10, 15, 20, 25</li><li>By 10s: 10, 20, 30, 40, 50</li></ul>`,
      examples: [['5, 10, 15, ?', '20'], ['14, 16, 18, ?', '20']]
    }
  },
  {
    id: 'g1.tens', name: 'Adding tens', short: 'Adding tens', color: '#8e7dff',
    gen(l) {
      if (l === 1) { const a = R.int(1, 5) * 10, b = R.int(1, 4) * 10; return { q: `${a} + ${b} = ?`, a: a + b, steps: [`${a / 10} tens + ${b / 10} tens = ${(a + b) / 10} tens`, `= <b>${a + b}</b>`] }; }
      const a = R.int(1, l === 2 ? 8 : 5) * 10 + R.int(0, 4), b = l === 2 ? R.int(1, 5) : R.int(1, 3) * 10 + R.int(0, 5);
      return { q: `${a} + ${b} = ?`, a: a + b, steps: [`Add the ones: ${a % 10} + ${b % 10} = ${a % 10 + b % 10}`, `Add the tens: ${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10}`, `Together: <b>${a + b}</b>`] };
    },
    lesson: {
      title: 'Adding Tens', body: `<p>Add the <b>ones</b> to the ones and the <b>tens</b> to the tens.</p><ul><li>30 + 40: 3 tens + 4 tens = 7 tens = 70.</li><li>23 + 14: ones 3 + 4 = 7, tens 20 + 10 = 30, so 37.</li></ul>`,
      examples: [['50 + 20', '70'], ['42 + 35', '77']]
    }
  },
  {
    id: 'g1.coins', name: 'Counting coins', short: 'Coins', color: '#ffd166',
    gen(l) {
      const d = R.int(0, l === 1 ? 3 : 5), n = l === 1 ? 0 : R.int(0, 3), p = R.int(l === 1 ? 1 : 0, 6), v = d * 10 + n * 5 + p;
      const parts = [d && `${d} dime${d > 1 ? 's' : ''}`, n && `${n} nickel${n > 1 ? 's' : ''}`, p && `${p} penn${p > 1 ? 'ies' : 'y'}`].filter(Boolean);
      return { q: small(`How many cents is ${parts.join(', ')}?`), a: v, steps: [`A dime is 10¢, a nickel is 5¢ and a penny is 1¢.`, `Count the biggest coins first: ${[d && `${d * 10}¢`, n && `${n * 5}¢`, p && `${p}¢`].filter(Boolean).join(' + ')}`, `= <b>${v}¢</b>`] };
    },
    lesson: {
      title: 'Counting Coins', body: `<ul><li><b>Penny</b> = 1 cent (1¢)</li><li><b>Nickel</b> = 5¢</li><li><b>Dime</b> = 10¢ (small but worth the most!)</li></ul><p>Count the coins worth the most first, then skip count: 10, 20, 25, 26, 27…</p>`,
      examples: [['2 dimes, 1 nickel', '10, 20, 25 → 25¢'], ['3 nickels, 2 pennies', '5, 10, 15, 16, 17 → 17¢']]
    }
  },
  {
    id: 'g1.word', name: 'Story problems', short: 'Story problems', color: '#ff7a59',
    gen(l) {
      const n = R.pick(NAMES), e = R.pick(EMOJI), a = R.int(3, l === 1 ? 9 : 15), b = R.int(1, l === 1 ? 5 : 9);
      if (l === 3 || R.coin()) { const x = Math.max(a, b + 1), y = Math.min(b, x - 1); return { q: small(`${n} has ${x} ${e}. ${n} gives away ${y}. How many ${e} are left?`), a: x - y, steps: [`"Gives away" means take away: ${x} − ${y}`, `= <b>${x - y}</b>`] }; }
      return { q: small(`${n} has ${a} ${e} and finds ${b} more. How many ${e} now?`), a: a + b, steps: [`"Finds more" means add: ${a} + ${b}`, `= <b>${a + b}</b>`] };
    },
    lesson: {
      title: 'Story Problems', body: `<p>Read the story and ask: are things being <b>put together</b> or <b>taken away</b>?</p><ul><li>Words like <i>more, in all, altogether</i> usually mean <b>add</b>.</li><li>Words like <i>left, gave away, ate, fewer</i> usually mean <b>subtract</b>.</li></ul>`,
      examples: [['5 fish, 3 more swim in', '5 + 3 = 8'], ['9 cookies, ate 4', '9 − 4 = 5']]
    }
  },
];

export const chapters = [
  { name: 'Fact Fields', topics: ['g1.add'] },
  { name: 'Subtraction Springs', topics: ['g1.sub', 'g1.missing'] },
  { name: 'Ten Town', topics: ['g1.place', 'g1.skip'] },
  { name: 'Tens Tunnels', topics: ['g1.tens'] },
  { name: 'Coin Cavern', topics: ['g1.coins'] },
  { name: 'Story Summit', topics: ['g1.word'] },
];
