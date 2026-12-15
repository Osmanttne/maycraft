// Shared helpers for the problem generators of every course
export const R = {
  int: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
  nz(a, b) { let n; do n = R.int(a, b); while (n === 0); return n; },
  pick: a => a[Math.floor(Math.random() * a.length)],
  coin: () => Math.random() < 0.5,
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
};
export const fmtN = n => Number.isInteger(n) ? String(n) : String(+n.toFixed(6));
export const M = n => n < 0 ? `−${fmtN(-n)}` : fmtN(n); // number with a real minus sign
export const P = n => n < 0 ? `(−${fmtN(-n)})` : fmtN(n); // negative numbers in parentheses
export const C = n => n.toLocaleString('en-US'); // 12,345
export const X = '<i>x</i>', Y = '<i>y</i>';
export const sup = (b, e) => `${b}<sup>${e}</sup>`;
export const sub = (b, e) => `${b}<sub>${e}</sub>`;
export const sq = n => `√<span class="rad">${n}</span>`;
export const fr = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
export const small = t => `<span class="small">${t}</span>`;
export const ask = q => q + ' = ?';
export const askS = (prompt, q) => `${small(prompt)}${q}`;
export const PI = 'π';
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export const money = c => '$' + (c / 100).toFixed(2);

// expression from [coefficient, variable] pairs: [[3,'x'],[-2,'']] → 3x − 2
export function expr(terms) {
  let s = ''; const t = terms.filter(([c]) => c !== 0);
  if (!t.length) return '0';
  t.forEach(([c, v], i) => {
    const a = Math.abs(c); const body = v ? (a === 1 ? '' : fmtN(a)) + v : fmtN(a);
    s += i === 0 ? (c < 0 ? '−' : '') + body : (c < 0 ? ' − ' : ' + ') + body;
  });
  return s;
}
export const lin = (a, b, v = X) => expr([[a, v], [b, '']]);
// polynomial from coefficients, highest power first: [1,-3,2] → x² − 3x + 2
export function poly(cs, v = X) {
  const n = cs.length - 1;
  return expr(cs.map((c, i) => [c, n - i === 0 ? '' : n - i === 1 ? v : sup(v, n - i)]));
}

// Fractions. frac(n, d) is simplified; showFrac gives HTML (mixed numbers when asked).
export function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; }
export function showFrac(n, d, mixed = false) {
  [n, d] = frac(n, d);
  const neg = n < 0 ? '−' : ''; n = Math.abs(n);
  if (d === 1) return neg + n;
  if (mixed && n > d) return `${neg}${Math.floor(n / d)}${fr(n % d, d)}`;
  return neg + fr(n, d);
}

// Multiple choice: the right answer plus up to 3 different wrong ones (extra() makes more if needed)
export function choices(correct, wrongs, extra) {
  const set = [correct];
  for (const w of wrongs) { if (w != null && !set.includes(w)) set.push(w); if (set.length === 4) break; }
  for (let guard = 0; extra && set.length < 4 && guard < 60; guard++) { const w = extra(); if (w != null && !set.includes(w)) set.push(w); }
  return R.shuffle(set);
}
// Numeric multiple choice: near misses of a number
export const nearNums = (a, fmt = String, spread = [1, -1, 2, 10, -10, -2]) =>
  choices(fmt(a), spread.map(s => a + s).filter(v => v >= 0).map(fmt), () => fmt(Math.max(0, a + R.nz(-12, 12))));

// Pictures --------------------------------------------------------------
export function things(n, emoji) { // emoji groups of five so they are easy to count
  const out = []; for (let i = 0; i < n; i += 5) out.push(`<span class="grp">${emoji.repeat(Math.min(5, n - i))}</span>`);
  return `<div class="pics">${out.join('')}</div>`;
}
export const EMOJI = ['🍎', '⭐', '🐟', '🌸', '🍓', '🐞', '🎈', '🍪', '🐣', '💎'];
export function clock(h, m) {
  const a = (m / 60) * 2 * Math.PI, b = ((h % 12) / 12 + m / 720) * 2 * Math.PI;
  const ticks = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 2 * Math.PI; return `<text x="${70 + 50 * Math.sin(t)}" y="${76 - 50 * Math.cos(t)}" text-anchor="middle">${i || 12}</text>`; }).join('');
  return `<svg width="140" height="140" viewBox="0 0 140 140"><circle cx="70" cy="70" r="64" fill="#fff8e7" stroke="#9fd3ff" stroke-width="5"/><g font-family="Nunito,sans-serif" font-weight="800" font-size="15" fill="#22304f">${ticks}</g>
<line x1="70" y1="70" x2="${70 + 30 * Math.sin(b)}" y2="${70 - 30 * Math.cos(b)}" stroke="#22304f" stroke-width="7" stroke-linecap="round"/>
<line x1="70" y1="70" x2="${70 + 46 * Math.sin(a)}" y2="${70 - 46 * Math.cos(a)}" stroke="#ff7a59" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="70" r="5" fill="#22304f"/></svg>`;
}
export const timeStr = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const SVGT = 'font-family="Nunito,sans-serif" font-weight="800" font-size="17" fill="#ffd166"';
export function rect(wl, hl, w = 170, h = 100) {
  return `<svg width="${w + 70}" height="${h + 50}" viewBox="0 0 ${w + 70} ${h + 50}"><rect x="35" y="12" width="${w}" height="${h}" fill="#1f2d4d" stroke="#9fd3ff" stroke-width="3"/><g ${SVGT}><text x="${35 + w / 2}" y="${h + 40}" text-anchor="middle">${wl}</text><text x="28" y="${12 + h / 2 + 6}" text-anchor="end">${hl}</text></g></svg>`;
}
export function shape(kind) {
  const s = 'fill="#5f9bff" stroke="#9fd3ff" stroke-width="4"';
  const body = {
    circle: `<circle cx="60" cy="55" r="45" ${s}/>`, square: `<rect x="15" y="10" width="90" height="90" ${s}/>`,
    triangle: `<path d="M60 8 L110 100 L10 100 Z" ${s}/>`, rectangle: `<rect x="2" y="25" width="116" height="62" ${s}/>`,
    hexagon: `<path d="M35 10 L85 10 L112 55 L85 100 L35 100 L8 55 Z" ${s}/>`, pentagon: `<path d="M60 6 L112 44 L92 102 L28 102 L8 44 Z" ${s}/>`,
    oval: `<ellipse cx="60" cy="55" rx="56" ry="34" ${s}/>`, diamond: `<path d="M60 4 L108 55 L60 106 L12 55 Z" ${s}/>`
  }[kind];
  return `<svg width="120" height="110" viewBox="0 0 120 110">${body}</svg>`;
}
export function bar(parts, shaded) { // fraction strip
  const w = 240 / parts;
  return `<svg width="250" height="54" viewBox="0 0 250 54">${Array.from({ length: parts }, (_, i) => `<rect x="${5 + i * w}" y="5" width="${w}" height="44" fill="${i < shaded ? '#ffd166' : '#1f2d4d'}" stroke="#9fd3ff" stroke-width="3"/>`).join('')}</svg>`;
}
export function triangle(la, lb, lc, extra = '') {
  return `<svg width="230" height="140" viewBox="0 0 230 140"><path d="M28 118 L208 118 L28 16 Z" fill="#1f2d4d" stroke="#9fd3ff" stroke-width="3"/><path d="M28 104 h14 v14" fill="none" stroke="#9fd3ff" stroke-width="2"/><g ${SVGT}><text x="118" y="137" text-anchor="middle">${lb}</text><text x="12" y="72" text-anchor="middle">${la}</text><text x="128" y="58">${lc}</text>${extra}</g></svg>`;
}
