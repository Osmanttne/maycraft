// Math courses: 13 levels from kindergarten to calculus. Each course has its own topics (problem
// generators + lessons) and six story chapters. The active course follows the explorer's save.
import { M } from './mathkit.js';
import * as k from './courses/k.js';
import * as g1 from './courses/g1.js';
import * as g2 from './courses/g2.js';
import * as g3 from './courses/g3.js';
import * as g4 from './courses/g4.js';
import * as g5 from './courses/g5.js';
import * as g6 from './courses/g6.js';
import * as g7 from './courses/g7.js';
import * as a1 from './courses/a1.js';
import * as geo from './courses/geo.js';
import * as a2 from './courses/a2.js';
import * as pc from './courses/pc.js';
import * as calc from './courses/calc.js';
export { M };

export const COURSES = [
  { id: 'k', grade: 'Kindergarten', name: 'Number Sprouts', blurb: 'Counting, adding and taking away, shapes and clocks', color: '#7bd389', mod: k },
  { id: 'g1', grade: 'Grade 1', name: 'Adding Adventures', blurb: 'Addition and subtraction facts, tens and ones, coins', color: '#5fd3c6', mod: g1 },
  { id: 'g2', grade: 'Grade 2', name: 'Big Number Builders', blurb: 'Adding and subtracting with regrouping, money, time', color: '#54a0ff', mod: g2 },
  { id: 'g3', grade: 'Grade 3', name: 'Multiplication Mines', blurb: 'Times tables, multi-digit multiplying, area', color: '#8e7dff', mod: g3 },
  { id: 'g4', grade: 'Grade 4', name: 'Division Depths', blurb: 'Division facts, long division, remainders, primes', color: '#c58bff', mod: g4 },
  { id: 'g5', grade: 'Grade 5', name: 'Fraction Forest', blurb: 'Equivalent fractions, adding, multiplying and dividing them', color: '#ff6bcb', mod: g5 },
  { id: 'g6', grade: 'Grade 6', name: 'Decimal Dunes', blurb: 'Decimals, percents and circles', color: '#ff7a59', mod: g6 },
  { id: 'g7', grade: 'Grade 7', name: 'Pre-Algebra Peaks', blurb: 'Negative numbers, exponents, solving for x', color: '#feca57', mod: g7 },
  { id: 'a1', grade: 'Grade 8', name: 'Algebra Island', blurb: 'Equations, slope, systems, polynomials, factoring', color: '#1dd1a1', mod: a1 },
  { id: 'geo', grade: 'Grade 9', name: 'Geometry Grotto', blurb: 'Angles, area, volume, similar and right triangles', color: '#48dbfb', mod: geo },
  { id: 'a2', grade: 'Grade 10', name: 'Algebra II Caverns', blurb: 'Functions, quadratics, complex numbers, logarithms', color: '#5f9bff', mod: a2 },
  { id: 'pc', grade: 'Grade 11', name: 'Trig Summit', blurb: 'Radians, the unit circle, sequences, matrices, vectors', color: '#ff9f43', mod: pc },
  { id: 'calc', grade: 'Grade 12', name: 'Calculus Cosmos', blurb: 'Limits, derivatives and integrals', color: '#ff5964', mod: calc },
];
export const DEFAULT_COURSE = 'g7'; // saves from before courses existed were pre-algebra
export const COURSE_BY_ID = Object.fromEntries(COURSES.map(c => [c.id, c]));
export const ALL_TOPICS = Object.fromEntries(COURSES.flatMap(c => c.mod.topics.map(t => [t.id, t])));

// The active course (ES module bindings stay live for every importer)
export let COURSE = COURSE_BY_ID[DEFAULT_COURSE];
export let TOPICS = COURSE.mod.topics;
export let TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
export function setCourse(id) {
  COURSE = COURSE_BY_ID[id] || COURSE_BY_ID[DEFAULT_COURSE];
  TOPICS = COURSE.mod.topics;
  TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  return COURSE;
}

// Typed answers: whole numbers, decimals, negatives, fractions (3/4) and mixed numbers (1 3/4)
export function parseNum(val) {
  let s = String(val).trim().replace(/[−–—]/g, '-').replace(/,/g, '').replace(/^\$/, '').replace(/\s*[a-z%°¢]+\.?$/i, '').trim();
  let m;
  if ((m = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s))) return (m[1] ? -1 : 1) * (+m[2] + +m[3] / +m[4]);
  if ((m = /^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/.exec(s))) return +m[2] === 0 ? NaN : +m[1] / +m[2];
  s = s.replace(/\s/g, '');
  if (s === '' || isNaN(+s)) return NaN;
  return +s;
}
export function checkAnswer(p, val) {
  if (p.choices) return { ok: val === p.a };
  const v = parseNum(val);
  if (Number.isNaN(v)) return { invalid: true };
  return { ok: Math.abs(v - p.a) <= (p.tol ?? 1e-6) };
}
export const showAnswer = p => p.choices ? p.a : (p.show || M(p.a));
