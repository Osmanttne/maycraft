// Grade 2: multi-digit adding and subtracting with regrouping, hundreds, rounding, money, time, measuring, groups
import { R, small, choices, money, clock, timeStr, C } from '../mathkit.js';

const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Lily', 'Ben'];
export const topics = [
  {
    id: 'g2.add', name: 'Adding with regrouping', short: 'Regroup +', color: '#54a0ff',
    gen(l) {
      let a, b;
      if (l === 1) { a = R.int(1, 7) * 10 + R.int(5, 9); b = R.int(1, 2) * 10 + R.int(10 - (a % 10), 9); }
      else if (l === 2) { a = R.int(25, 89); b = R.int(15, 99 - Math.min(a, 80)); }
      else { a = R.int(120, 680); b = R.int(110, 300); }
      const s = a + b, oc = (a % 10) + (b % 10);
      return { q: `${a} + ${b} = ?`, a: s, steps: [`Add the ones: ${a % 10} + ${b % 10} = ${oc}${oc >= 10 ? '. Write ' + (oc % 10) + ' and carry 1 ten.' : ''}`, `Add the tens${l === 3 ? ', then the hundreds' : ''}, plus anything you carried.`, `${a} + ${b} = <b>${s}</b>`] };
    },
    lesson: {
      title: 'Adding with Regrouping', body: `<p>Line the numbers up by place: ones under ones, tens under tens.</p><ul><li>Add the <b>ones</b> first. If you get 10 or more, trade 10 ones for 1 ten and <b>carry</b> it to the tens.</li><li>Then add the tens (and the carried ten). Do the same for hundreds.</li></ul>`,
      examples: [['47 + 38', 'ones 7 + 8 = 15 → write 5, carry 1. tens 4 + 3 + 1 = 8 → 85'], ['256 + 167', '423']]
    }
  },
  {
    id: 'g2.sub', name: 'Subtracting with regrouping', short: 'Regroup −', color: '#ff9ff3',
    gen(l) {
      let a, b;
      if (l === 1) { a = R.int(3, 9) * 10 + R.int(0, 4); b = R.int(1, Math.floor(a / 10) - 1) * 10 + R.int((a % 10) + 1, 9); }
      else if (l === 2) { a = R.int(40, 99); b = R.int(11, a - 5); }
      else { a = R.int(300, 900); b = R.int(105, a - 50); }
      return { q: `${a} − ${b} = ?`, a: a - b, steps: [`Start with the ones. If the top digit is smaller, <b>borrow</b> 1 ten from the tens place (it becomes 10 more ones).`, `Subtract each place: ones, then tens${l === 3 ? ', then hundreds' : ''}.`, `Check by adding: ${a - b} + ${b} = ${a} ✓ So the answer is <b>${a - b}</b>`] };
    },
    lesson: {
      title: 'Subtracting with Regrouping', body: `<p>Line the numbers up by place and start with the <b>ones</b>.</p><ul><li>If the top ones digit is too small, <b>borrow</b>: take 1 ten from the tens place and turn it into 10 ones.</li><li>52 − 27: 2 is less than 7, so borrow. 12 − 7 = 5 and 4 − 2 = 2 → 25.</li><li>Check by adding your answer to the number you subtracted.</li></ul>`,
      examples: [['63 − 28', '35 (35 + 28 = 63 ✓)'], ['400 − 156', '244']]
    }
  },
  {
    id: 'g2.place', name: 'Hundreds, tens and ones', short: 'Hundreds', color: '#8e7dff',
    gen(l) {
      const h = R.int(1, 9), t = R.int(0, 9), o = R.int(0, 9), n = h * 100 + t * 10 + o;
      if (l === 1) return { q: ask3(`${h} hundreds, ${t} tens and ${o} ones make what number?`), a: n, steps: [`${h} hundreds = ${h * 100}, ${t} tens = ${t * 10}`, `${h * 100} + ${t * 10} + ${o} = <b>${n}</b>`] };
      if (l === 2) { const p = R.pick([['hundreds', h * 100], ['tens', t * 10], ['ones', o]]); return { q: small(`In ${n}, what is the <b>value</b> of the digit in the ${p[0]} place?`), a: p[1], steps: [`${n} = ${h * 100} + ${t * 10} + ${o}`, `The ${p[0]} digit is worth <b>${p[1]}</b>`] }; }
      const k = R.pick([10, 100]); return { q: small(`What is ${k} more than ${n}?`), a: n + k, steps: [`Adding ${k} adds 1 to the ${k === 10 ? 'tens' : 'hundreds'} place.`, `${n} + ${k} = <b>${C(n + k)}</b>`] };
    },
    lesson: {
      title: 'Hundreds, Tens and Ones', body: `<p>In a three-digit number like 482:</p><ul><li>4 is in the <b>hundreds</b> place, worth 400.</li><li>8 is in the <b>tens</b> place, worth 80.</li><li>2 is in the <b>ones</b> place, worth 2.</li><li>Expanded form: 482 = 400 + 80 + 2.</li></ul>`,
      examples: [['3 hundreds, 0 tens, 7 ones', '307'], ['value of 6 in 562', '60']]
    }
  },
  {
    id: 'g2.round', name: 'Rounding', short: 'Rounding', color: '#1dd1a1',
    gen(l) {
      if (l < 3) { let n; do n = R.int(11, l === 1 ? 99 : 999); while (n % 10 === 5 && l === 1); const r = Math.round(n / 10) * 10; return { q: small(`Round ${n} to the nearest ten.`), a: r, steps: [`Look at the ones digit: ${n % 10}.`, `${n % 10 >= 5 ? '5 or more rounds up' : 'Less than 5 rounds down'} → <b>${r}</b>`] }; }
      const n = R.int(110, 989), r = Math.round(n / 100) * 100; const td = Math.floor(n / 10) % 10;
      return { q: small(`Round ${n} to the nearest hundred.`), a: r, steps: [`Look at the tens digit: ${td}.`, `${td >= 5 ? '5 or more rounds up' : 'Less than 5 rounds down'} → <b>${r}</b>`] };
    },
    lesson: {
      title: 'Rounding', body: `<p>Rounding finds a nearby "friendly" number.</p><ul><li>To round to the nearest <b>ten</b>, look at the <b>ones</b> digit.</li><li>To round to the nearest <b>hundred</b>, look at the <b>tens</b> digit.</li><li>0–4 rounds <b>down</b>. 5–9 rounds <b>up</b>.</li></ul>`,
      examples: [['47 to nearest ten', '50'], ['432 to nearest hundred', '400']]
    }
  },
  {
    id: 'g2.money', name: 'Money', short: 'Money', color: '#ffd166',
    gen(l) {
      if (l === 1) { const q = R.int(1, 3), d = R.int(0, 4), n = R.int(0, 3), p = R.int(0, 4), v = 25 * q + 10 * d + 5 * n + p; return { q: small(`How many cents: ${q} quarter${q > 1 ? 's' : ''}, ${d} dimes, ${n} nickels, ${p} pennies?`), a: v, steps: [`Quarters are 25¢, dimes 10¢, nickels 5¢, pennies 1¢.`, `${25 * q} + ${10 * d} + ${5 * n} + ${p} = <b>${v}¢</b>`] }; }
      const price = R.int(5, l === 2 ? 95 : 495), paid = l === 2 ? 100 : Math.ceil((price + 1) / 100) * 100;
      return { q: small(`A toy costs ${money(price)}. You pay with ${money(paid)}. How much change do you get? (in cents)`), a: paid - price, show: `${paid - price}¢`, steps: [`Change = what you paid − the price.`, `${paid}¢ − ${price}¢ = <b>${paid - price}¢</b> (${money(paid - price)})`] };
    },
    lesson: {
      title: 'Money', body: `<ul><li><b>Quarter</b> = 25¢, <b>dime</b> = 10¢, <b>nickel</b> = 5¢, <b>penny</b> = 1¢</li><li>A <b>dollar</b> is 100¢, written $1.00.</li><li><b>Change</b> is what you get back: money paid − price.</li></ul>`,
      examples: [['2 quarters and 1 dime', '60¢'], ['pay $1.00 for 65¢', '35¢ change']]
    }
  },
  {
    id: 'g2.time', name: 'Telling time', short: 'Time', color: '#5fd3c6',
    gen(l) {
      if (l === 3) { const h = R.int(1, 10), m = R.pick([0, 15, 30]), add = R.pick([30, 45, 60, 90]); const tm = h * 60 + m + add, h2 = Math.floor(tm / 60), m2 = tm % 60, ok = timeStr((h2 - 1) % 12 + 1, m2);
        return { q: small(`It is ${timeStr(h, m)}. What time will it be in ${add} minutes?`), a: ok, choices: choices(ok, [timeStr(h, (m + add) % 60), timeStr((h2) % 12 + 1, m2), timeStr((h2 - 1) % 12 + 1, (m2 + 15) % 60)], () => timeStr(R.int(1, 12), R.pick([0, 15, 30, 45]))), steps: [`${add} minutes is ${Math.floor(add / 60) ? Math.floor(add / 60) + ' hour' + (add % 60 ? ' and ' + add % 60 + ' minutes' : '') : add + ' minutes'}.`, `${timeStr(h, m)} + ${add} min = <b>${ok}</b>`] }; }
      const h = R.int(1, 12), m = l === 1 ? R.pick([0, 15, 30, 45]) : R.int(0, 11) * 5, ok = timeStr(h, m);
      return { q: `${small('What time does the clock show?')}${clock(h, m)}`, a: ok, choices: choices(ok, [timeStr(h % 12 + 1, m), timeStr(h, (m + 5) % 60), timeStr(m / 5 || 12, h * 5 % 60), timeStr(h, (m + 30) % 60)], () => timeStr(R.int(1, 12), R.int(0, 11) * 5)), steps: [`The short hand is on or just past ${h}, so the hour is ${h}.`, `The long hand counts by 5s for each number: ${m} minutes.`, `It's <b>${ok}</b>`] };
    },
    lesson: {
      title: 'Telling Time', body: `<ul><li>The <b>short</b> hand shows the hour.</li><li>The <b>long</b> hand shows minutes. Each number on the clock is 5 minutes, so count by 5s.</li><li>An hour has 60 minutes. Half an hour is 30 minutes and a quarter hour is 15.</li></ul>`,
      examples: [['long hand on 4', '20 minutes'], ['2:45 plus 30 minutes', '3:15']]
    }
  },
  {
    id: 'g2.measure', name: 'Measuring', short: 'Measuring', color: '#ff7a59',
    gen(l) {
      const U = l === 1 ? [['feet', 'inches', 12]] : l === 2 ? [['feet', 'inches', 12], ['yards', 'feet', 3], ['meters', 'centimeters', 100]] : [['yards', 'inches', 36], ['hours', 'minutes', 60], ['days', 'hours', 24], ['weeks', 'days', 7]];
      const [big, small_, f] = R.pick(U), n = R.int(2, l === 3 ? 4 : 6);
      return { q: small(`How many ${small_} are in ${n} ${big}?`), a: n * f, steps: [`1 ${big.replace(/s$/, '').replace('feet', 'foot')} = ${f} ${small_}`, `${n} × ${f} = <b>${n * f} ${small_}</b>`] };
    },
    lesson: {
      title: 'Measuring', body: `<ul><li>1 foot = 12 inches. 1 yard = 3 feet = 36 inches.</li><li>1 meter = 100 centimeters.</li><li>1 hour = 60 minutes. 1 day = 24 hours. 1 week = 7 days.</li></ul><p>To change big units to small ones, multiply by how many small ones fit in one big one.</p>`,
      examples: [['3 feet', '36 inches'], ['2 weeks', '14 days']]
    }
  },
  {
    id: 'g2.groups', name: 'Equal groups', short: 'Equal groups', color: '#c58bff',
    gen(l) {
      const g = R.int(2, l === 1 ? 4 : 6), n = R.int(2, l === 3 ? 10 : 5);
      if (l === 3) return { q: small(`${g} bags have ${n} marbles each. How many marbles in all?`), a: g * n, steps: [`Equal groups: add ${n}, ${g} times (or ${g} × ${n}).`, `${Array(g).fill(n).join(' + ')} = <b>${g * n}</b>`] };
      return { q: `${small(`${g} groups of ${n}`)}${Array(g).fill(n).join(' + ')} = ?`, a: g * n, steps: [`Skip count by ${n}: ${Array.from({ length: g }, (_, i) => n * (i + 1)).join(', ')}`, `= <b>${g * n}</b>`] };
    },
    lesson: {
      title: 'Equal Groups', body: `<p>When every group has the same number, you can <b>skip count</b> instead of counting one by one.</p><ul><li>3 groups of 4: 4, 8, 12.</li><li>This is the start of <b>multiplication</b>: 3 × 4 = 12.</li></ul>`,
      examples: [['5 + 5 + 5', '15'], ['4 groups of 2', '8']]
    }
  },
  {
    id: 'g2.word', name: 'Two-step story problems', short: 'Story problems', color: '#ff5964',
    gen(l) {
      const n = R.pick(NAMES), a = R.int(20, l === 1 ? 50 : 90), b = R.int(5, 25), c = R.int(3, Math.min(20, a + b - 1));
      if (l === 1) return { q: small(`${n} read ${a} pages on Monday and ${b} pages on Tuesday. How many pages in all?`), a: a + b, steps: [`"In all" means add.`, `${a} + ${b} = <b>${a + b}</b>`] };
      return { q: small(`${n} had ${a} stickers, got ${b} more, then gave ${c} to a friend. How many stickers now?`), a: a + b - c, steps: [`First add the ones ${n} got: ${a} + ${b} = ${a + b}`, `Then take away the ones given: ${a + b} − ${c} = <b>${a + b - c}</b>`] };
    },
    lesson: {
      title: 'Two-Step Story Problems', body: `<p>Some stories have <b>two</b> things happen. Solve one step at a time.</p><ol><li>Find what happens first and work it out.</li><li>Use that answer for the second step.</li></ol>`,
      examples: [['had 30, got 12, gave 5', '30 + 12 = 42, 42 − 5 = 37']]
    }
  },
];
function ask3(t) { return small(t); }

export const chapters = [
  { name: 'Carry Canyon', topics: ['g2.add'] },
  { name: 'Borrow Bridge', topics: ['g2.sub', 'g2.place'] },
  { name: 'Market Square', topics: ['g2.round', 'g2.money'] },
  { name: 'Clockwork Caves', topics: ['g2.time', 'g2.measure'] },
  { name: 'Group Grove', topics: ['g2.groups'] },
  { name: 'Story Spire', topics: ['g2.word'] },
];
