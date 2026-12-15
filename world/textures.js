// Procedural pixel-art textures: block atlas, crack stages, item icons
import * as THREE from './three.js';
import { mulberry32 } from './util.js';
import { BLOCKS, B, PICKS } from './blocks.js';

export const ATLAS_N = 8; // 8x8 tiles of 16px
const TS = 16;
const tileIndex = {};
const tileCanvas = {};

function tile(name, seed, paint) {
  const c = document.createElement('canvas'); c.width = c.height = TS;
  const g = c.getContext('2d');
  paint(g, mulberry32(seed));
  tileCanvas[name] = c;
}
const px = (g, x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
function speck(g, r, base, cols, n = 80) {
  g.fillStyle = base; g.fillRect(0, 0, 16, 16);
  for (let i = 0; i < n; i++) px(g, r() * 16 | 0, r() * 16 | 0, cols[r() * cols.length | 0]);
}
const dirt = (g, r) => speck(g, r, '#7b5434', ['#674529', '#8e6440', '#5a3b22', '#83593a']);
function stone(g, r, base = '#8b8c92', cols = ['#7a7b81', '#9a9ba1', '#6d6e74']) {
  speck(g, r, base, cols, 90);
  for (let k = 0; k < 4; k++) { const x = r() * 14 | 0, y = r() * 14 | 0; for (let i = 0; i < 3; i++) px(g, x + i, y + (r() * 2 | 0), '#62636c'); }
}
function ore(cols, base, bcols) {
  return (g, r) => {
    stone(g, r, base, bcols);
    for (let k = 0; k < 5; k++) {
      const cx = 1 + r() * 12 | 0, cy = 1 + r() * 12 | 0;
      px(g, cx, cy, cols[2]); px(g, cx + 1, cy, cols[0]); px(g, cx, cy + 1, cols[0]); px(g, cx + 1, cy + 1, cols[1]);
      px(g, cx + 2, cy + 1, cols[2]); px(g, cx + 1, cy + 2, cols[2]);
    }
  };
}

tile('dirt', 1, dirt);
tile('grass_top', 2, (g, r) => speck(g, r, '#5fae3c', ['#4c9330', '#6cbf45', '#79c84f', '#559f35'], 110));
tile('grass_side', 3, (g, r) => {
  dirt(g, r);
  for (let x = 0; x < 16; x++) { const h = 3 + (r() * 3 | 0); for (let y = 0; y < h; y++) px(g, x, y, y === 0 ? '#79c84f' : r() < .5 ? '#5fae3c' : '#4c9330'); }
});
tile('stone', 4, (g, r) => stone(g, r));
tile('deepstone', 5, (g, r) => stone(g, r, '#5a5a66', ['#4c4c58', '#666673', '#444450']));
tile('log_side', 6, (g, r) => { speck(g, r, '#7a5631', ['#6a4a29', '#86603a'], 40); for (let y = 0; y < 16; y++) for (const x of [1, 5, 10, 14]) if (r() < .8) px(g, x, y, '#563a1f'); });
tile('log_top', 7, (g) => {
  g.fillStyle = '#6a4a29'; g.fillRect(0, 0, 16, 16);
  const rings = ['#c39a63', '#b08654', '#c39a63', '#a87d4b', '#c39a63', '#9a7144'];
  for (let i = 0; i < 6; i++) { g.fillStyle = rings[i]; g.fillRect(1 + i, 1 + i, 14 - 2 * i, 14 - 2 * i); }
});
function leaves(base, cols) {
  return (g, r) => {
    speck(g, r, base, cols, 130);
    for (let i = 0; i < 14; i++) g.clearRect(r() * 16 | 0, r() * 16 | 0, 1, 1);
  };
}
tile('leaves', 8, leaves('#3d8a37', ['#2e6e2a', '#52a447', '#6bbf5a', '#2a5f26']));
tile('pine_leaves', 9, leaves('#2c6b45', ['#22583a', '#3b8457', '#1d4a31', '#4a9466']));
tile('sand', 10, (g, r) => speck(g, r, '#e2cf94', ['#d6c083', '#ecdcaa', '#cbb377']));
tile('sandstone', 11, (g, r) => { speck(g, r, '#d8c07f', ['#cbb070', '#e2cc90'], 40); g.fillStyle = '#bfa465'; g.fillRect(0, 4, 16, 1); g.fillRect(0, 11, 16, 1); });
tile('sandstone_top', 12, (g, r) => speck(g, r, '#e0ca8c', ['#d4bc7a', '#ead6a0'], 60));
tile('planks', 13, (g, r) => {
  speck(g, r, '#b98a52', ['#c99a60', '#ad7f49'], 40);
  for (let row = 0; row < 4; row++) {
    for (let x = 0; x < 16; x++) px(g, x, row * 4 + 3, '#8a6235');
    const sx = (row * 5 + 3) % 16; for (let y = 0; y < 3; y++) px(g, sx, row * 4 + y, '#8a6235');
  }
});
tile('glass', 14, (g) => {
  g.clearRect(0, 0, 16, 16);
  g.fillStyle = '#dff4ff'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { g.fillRect(3 + i, 7 - i, 1, 1); g.fillRect(9 + i, 12 - i, 1, 1); }
});
tile('brick', 15, (g, r) => {
  speck(g, r, '#a5463a', ['#8f3a30', '#b8554a'], 50);
  for (let row = 0; row < 4; row++) {
    for (let x = 0; x < 16; x++) px(g, x, row * 4 + 3, '#d9cfc2');
    const off = row % 2 ? 4 : 0; for (let y = 0; y < 3; y++) { px(g, off, row * 4 + y, '#d9cfc2'); px(g, off + 8, row * 4 + y, '#d9cfc2'); }
  }
});
tile('stone_brick', 16, (g, r) => {
  speck(g, r, '#8a8b93', ['#7d7e86', '#9798a0'], 50);
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < 16; x++) px(g, x, row * 8 + 7, '#5d5e66');
    const off = row % 2 ? 4 : 12; for (let y = 0; y < 7; y++) px(g, off, row * 8 + y, '#5d5e66');
  }
});
tile('torch', 17, (g) => {
  g.clearRect(0, 0, 16, 16);
  g.fillStyle = '#7a5631'; g.fillRect(7, 9, 2, 7);
  g.fillStyle = '#ff9a2e'; g.fillRect(7, 5, 2, 4);
  g.fillStyle = '#ffd84a'; g.fillRect(7, 6, 2, 2);
  g.fillStyle = '#fff6c0'; g.fillRect(7, 7, 1, 1);
});
tile('water', 18, (g, r) => { speck(g, r, '#2f6fd6', ['#3b7fe6', '#2a63c4', '#4a8cf0'], 60); for (let i = 0; i < 5; i++) { const y = r() * 16 | 0, x = r() * 12 | 0; g.fillStyle = '#6aa6ff'; g.fillRect(x, y, 4, 1); } });
tile('snow_top', 19, (g, r) => speck(g, r, '#f4f8ff', ['#e3ecf8', '#ffffff', '#dbe6f5'], 60));
tile('snow_side', 20, (g, r) => { dirt(g, r); for (let x = 0; x < 16; x++) { const h = 3 + (r() * 3 | 0); for (let y = 0; y < h; y++) px(g, x, y, r() < .5 ? '#f4f8ff' : '#dfe8f5'); } });
tile('copper_ore', 21, ore(['#e08a4c', '#f6b47c', '#a85a2c']));
tile('iron_ore', 22, ore(['#d9b9a0', '#f4e2d2', '#9f7f66']));
tile('gold_ore', 23, ore(['#f7d23e', '#fff3a0', '#c49a12']));
tile('prism_ore', 24, ore(['#7ff3ff', '#ffffff', '#c58bff'], '#3f3e52', ['#35344a', '#4b4a60', '#2e2d40']));
tile('core', 25, (g, r) => speck(g, r, '#2f2e36', ['#22212a', '#45444f', '#1a1920'], 140));
tile('gold_block', 26, (g, r) => {
  speck(g, r, '#f2c230', ['#e6b520', '#f8d34f'], 30);
  g.fillStyle = '#c99a12'; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16);
  g.fillStyle = '#fff0a0'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(3, 3, 3, 1); g.fillRect(3, 3, 1, 3);
});
tile('prism_block', 27, (g, r) => {
  for (let y = 0; y < 16; y++) { g.fillStyle = `hsl(${270 - y * 8},85%,${60 + y}%)`; g.fillRect(0, y, 16, 1); }
  g.fillStyle = '#e0f7ff'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16);
  for (let i = 0; i < 6; i++) px(g, 2 + r() * 12 | 0, 2 + r() * 12 | 0, '#ffffff');
});
tile('lantern', 28, (g) => {
  g.fillStyle = '#3b2c1c'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#ffcf5a'; g.fillRect(2, 2, 12, 12);
  g.fillStyle = '#fff2b8'; g.fillRect(4, 4, 8, 8);
  g.fillStyle = '#3b2c1c'; g.fillRect(7, 2, 2, 12); g.fillRect(2, 7, 12, 2);
});
[['clay_red', '#d9463e'], ['clay_blue', '#3c7be0'], ['clay_yellow', '#f4d35e'], ['clay_green', '#4fb35a'], ['clay_purple', '#9b5de5'], ['clay_white', '#eeeae2']].forEach(([n, c], i) =>
  tile(n, 30 + i, (g, r) => { speck(g, r, c, ['rgba(0,0,0,.10)', 'rgba(255,255,255,.14)'], 50); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 15, 16, 1); g.fillRect(15, 0, 1, 16); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); }));
tile('bookshelf', 40, (g, r) => {
  g.fillStyle = '#b98a52'; g.fillRect(0, 0, 16, 16);
  const cols = ['#c0392b', '#2e86de', '#27ae60', '#f1c40f', '#8e44ad', '#e67e22', '#16a085'];
  for (const y0 of [1, 9]) { let x = 1; while (x < 15) { const w = 1 + (r() * 2 | 0); g.fillStyle = cols[r() * cols.length | 0]; g.fillRect(x, y0 + (r() < .3 ? 1 : 0), w, 6); x += w; } }
  g.fillStyle = '#8a6235'; g.fillRect(0, 7, 16, 2); g.fillRect(0, 15, 16, 1);
});
tile('vault_side', 41, (g, r) => {
  speck(g, r, '#4b3a8f', ['#43337f', '#5544a0'], 40);
  g.fillStyle = '#f6c744'; g.fillRect(0, 0, 16, 2); g.fillRect(0, 14, 16, 2); g.fillRect(0, 0, 2, 16); g.fillRect(14, 0, 2, 16);
  g.fillStyle = '#8ff3ff'; g.fillRect(6, 5, 4, 6); g.fillStyle = '#ffffff'; g.fillRect(7, 6, 2, 2);
  g.fillStyle = '#f6c744'; g.fillRect(5, 11, 6, 1);
});
tile('vault_top', 42, (g, r) => {
  speck(g, r, '#4b3a8f', ['#43337f', '#5544a0'], 40);
  g.fillStyle = '#f6c744'; g.fillRect(0, 0, 16, 2); g.fillRect(0, 14, 16, 2); g.fillRect(0, 0, 2, 16); g.fillRect(14, 0, 2, 16); g.fillRect(7, 2, 2, 12); g.fillRect(2, 7, 12, 2);
});
tile('rainbow', 43, (g) => { const c = ['#ff5964', '#ff9f43', '#feca57', '#1dd1a1', '#48dbfb', '#5f27cd', '#ff6bcb', '#ff5964']; for (let i = 0; i < 8; i++) { g.fillStyle = c[i]; g.fillRect(0, i * 2, 16, 2); } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 16, 1); });

function doorTile(withWindow) {
  return (g, r) => {
    speck(g, r, '#a8763f', ['#b98a52', '#9a6a36'], 40);
    for (let y = 0; y < 16; y++) for (const x of [0, 5, 10, 15]) px(g, x, y, '#6e4a24');
    g.fillStyle = '#6e4a24'; g.fillRect(0, withWindow ? 0 : 15, 16, 1);
    if (withWindow) { g.clearRect(2, 3, 5, 5); g.clearRect(9, 3, 5, 5); g.fillStyle = '#6e4a24'; g.fillRect(1, 2, 14, 1); g.fillRect(1, 8, 14, 1); }
    else { g.fillStyle = '#f7d23e'; g.fillRect(12, 2, 2, 2); }
  };
}
tile('door_bottom', 50, doorTile(false));
tile('door_top', 51, doorTile(true));
tile('bed_foot', 52, (g, r) => { speck(g, r, '#d9463e', ['#c73a33', '#e25a52'], 50); g.fillStyle = '#f2ede4'; g.fillRect(0, 0, 16, 1); g.fillStyle = '#b03028'; g.fillRect(0, 15, 16, 1); });
tile('bed_head', 53, (g, r) => {
  speck(g, r, '#d9463e', ['#c73a33', '#e25a52'], 30);
  g.fillStyle = '#f2ede4'; g.fillRect(0, 0, 16, 7); g.fillStyle = '#ffffff'; g.fillRect(2, 1, 12, 5); g.fillStyle = '#dcd6ca'; g.fillRect(2, 5, 12, 1);
  g.fillStyle = '#f2ede4'; g.fillRect(0, 7, 16, 1);
});
tile('bed_side', 54, (g, r) => { g.fillStyle = '#8a6235'; g.fillRect(0, 0, 16, 16); speck(g, r, '#d9463e', ['#c73a33', '#e25a52'], 20); g.fillStyle = '#8a6235'; g.fillRect(0, 0, 16, 7); g.fillStyle = '#6e4a24'; g.fillRect(0, 0, 2, 7); g.fillRect(14, 0, 2, 7); });
tile('ladder', 55, (g) => {
  g.clearRect(0, 0, 16, 16); g.fillStyle = '#8a6235'; g.fillRect(2, 0, 2, 16); g.fillRect(12, 0, 2, 16);
  g.fillStyle = '#a8763f'; for (const y of [1, 5, 9, 13]) g.fillRect(2, y, 12, 2);
  g.fillStyle = '#6e4a24'; for (const y of [2, 6, 10, 14]) g.fillRect(4, y, 8, 1);
});
tile('bush', 56, leaves('#3f8f3a', ['#2f7a2c', '#55a84a', '#2a6326']));
tile('bush_berry', 57, (g, r) => { leaves('#3f8f3a', ['#2f7a2c', '#55a84a', '#2a6326'])(g, r); for (let i = 0; i < 9; i++) { const x = 1 + r() * 13 | 0, y = 1 + r() * 13 | 0; g.fillStyle = '#d6336c'; g.fillRect(x, y, 2, 2); px(g, x, y, '#ff8fb1'); } });
function crop(stage) {
  return (g, r) => {
    g.clearRect(0, 0, 16, 16);
    const h = [5, 9, 12][stage];
    for (const x of [2, 5, 8, 11, 13]) { const hh = h - (r() * 3 | 0); for (let y = 16 - hh; y < 16; y++) px(g, x + ((y % 3) === 0 ? 1 : 0), y, y < 16 - hh + 2 ? '#7ccf5a' : '#4f9a3a'); }
    if (stage === 2) for (const x of [3, 9]) { g.fillStyle = '#f08c00'; g.fillRect(x, 12, 3, 4); g.fillStyle = '#ffa94d'; g.fillRect(x, 12, 1, 3); }
  };
}
tile('crop0', 58, crop(0)); tile('crop1', 59, crop(1)); tile('crop2', 60, crop(2));

const names = Object.keys(tileCanvas);
const atlasCanvas = document.createElement('canvas');
atlasCanvas.width = atlasCanvas.height = ATLAS_N * TS;
const ag = atlasCanvas.getContext('2d');
names.forEach((n, i) => { tileIndex[n] = i; ag.drawImage(tileCanvas[n], (i % ATLAS_N) * TS, Math.floor(i / ATLAS_N) * TS); });

export const atlasTexture = new THREE.CanvasTexture(atlasCanvas);
atlasTexture.magFilter = THREE.NearestFilter;
atlasTexture.minFilter = THREE.NearestFilter;
atlasTexture.generateMipmaps = false;
atlasTexture.colorSpace = THREE.NoColorSpace;

// tile index per block face: [top, side, bottom]
export const FACE_TILES = BLOCKS.map(b => b && b.tex ? b.tex.map(t => tileIndex[t]) : null);
export function tileUV(t) { return [(t % ATLAS_N) / ATLAS_N, 1 - (Math.floor(t / ATLAS_N) + 1) / ATLAS_N]; }

// Crack overlay stages
export const crackTextures = [];
for (let s = 0; s < 6; s++) {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d'); const r = mulberry32(99);
  g.fillStyle = 'rgba(0,0,0,0.75)';
  const n = (s + 1) * 7;
  let x = 8, y = 8;
  for (let i = 0; i < n; i++) { g.fillRect(x, y, 1, 1); x = (x + (r() * 3 | 0) - 1 + 16) % 16; y = (y + (r() * 3 | 0) - 1 + 16) % 16; if (i % 6 === 5) { x = r() * 16 | 0; y = r() * 16 | 0; } }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  crackTextures.push(t);
}

// ---------- Icons ----------
const iconCache = {};
export function blockIcon(id) {
  if (iconCache[id]) return iconCache[id];
  const b = BLOCKS[id]; const c = document.createElement('canvas'); c.width = c.height = 48;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const [top, side] = b.tex;
  if (b.render === 'torch' || b.render === 'cross' || b.door || b.ladder) {
    if (b.door) { g.drawImage(tileCanvas.door_top, 0, 0, 16, 16, 12, 0, 24, 24); g.drawImage(tileCanvas.door_bottom, 0, 0, 16, 16, 12, 24, 24, 24); }
    else g.drawImage(tileCanvas[side], 0, 0, 16, 16, 4, 4, 40, 40);
  } else {
    // draw each face into its own layer for correct darkening
    const face = (t, m, dark) => {
      const l = document.createElement('canvas'); l.width = l.height = 48; const lg = l.getContext('2d'); lg.imageSmoothingEnabled = false;
      lg.setTransform(...m); lg.drawImage(tileCanvas[t], 0, 0);
      if (dark) { lg.globalCompositeOperation = 'source-atop'; lg.fillStyle = `rgba(0,0,0,${dark})`; lg.fillRect(0, 0, 16, 16); }
      g.drawImage(l, 0, 0);
    };
    face(top, [20 / 16, 10 / 16, -20 / 16, 10 / 16, 24, 2], 0);
    face(side, [20 / 16, 10 / 16, 0, 24 / 16, 4, 12], .22);
    face(side, [20 / 16, -10 / 16, 0, 24 / 16, 24, 22], .4);
  }
  return (iconCache[id] = c.toDataURL());
}

function pixelIcon(rows, palette) {
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (palette[ch]) px(g, x, y, palette[ch]); }));
  return c.toDataURL();
}
const PICK_ROWS = [
  '................',
  '....hhhhhhh.....',
  '..hhhhhhhhhhh...',
  '.hhh....s..hhh..',
  '.hh.....s...hh..',
  '.h......s....h..',
  '.......s........',
  '.......s........',
  '......s.........',
  '......s.........',
  '.....s..........',
  '.....s..........',
  '....s...........',
  '....s...........',
  '...s............',
  '................'];
export const pickIcon = (tier) => pixelIcon(PICK_ROWS, { h: PICKS[tier].color, s: '#7a5631' });
export const ICONS = {
  heart: pixelIcon(['................', '..rrr....rrr....', '.rrrrr..rrrrr...', 'rrwrrrrrrrrrrr..', 'rwrrrrrrrrrrrr..', 'rrrrrrrrrrrrrr..', 'rrrrrrrrrrrrrr..', '.rrrrrrrrrrrr...', '..rrrrrrrrrr....', '...rrrrrrrr.....', '....rrrrrr......', '.....rrrr.......', '......rr........'], { r: '#ff4d5e', w: '#ffd0d5' }),
  heartEmpty: pixelIcon(['................', '..ddd....ddd....', '.ddddd..ddddd...', 'dddddddddddddd..', 'dddddddddddddd..', 'dddddddddddddd..', 'dddddddddddddd..', '.dddddddddddd...', '..dddddddddd....', '...dddddddd.....', '....dddddd......', '.....dddd.......', '......dd........'], { d: '#3a2a35' }),
  shard: pixelIcon(['.......c........', '......ccc.......', '.....cwccc......', '....cwcccc......', '....wcccccc.....', '...cccccccbc....', '...ccccccbbc....', '..cccccccbbbc...', '..ccccccbbbbc...', '...cccccbbbc....', '....ccccbbc.....', '.....cccbc......', '......ccc.......', '.......c........'], { c: '#c58bff', w: '#ffffff', b: '#8e5be0' }),
  boots: pixelIcon(['................', '....bbbbb.......', '....bbbbb.......', '....bbbbb.......', '....bbbbb.......', '....bbbbb.......', '....bbbbbbbbb...', '....bbbbbbbbbb..', '....yyyyyyyyyy..', '.....c.....c....', '.....c.....c....', '....ccc...ccc...'], { b: '#3c7be0', y: '#f7d23e', c: '#7ff3ff' }),
  crystal: pixelIcon(['.......w........', '......wcc.......', '.....wcccp......', '....wccccpp.....', '...wcccccppp....', '...cccccpppp....', '...ccccppppp....', '....cccpppp.....', '.....ccppp......', '......cpp.......', '.......p........'], { c: '#7ff3ff', p: '#c58bff', w: '#ffffff' }),
  scroll: pixelIcon(['................', '..pppppppppppp..', '.pttttttttttttp.', '..p..........p..', '..p.llllllll.p..', '..p..........p..', '..p.lllllll..p..', '..p..........p..', '..p.llllllll.p..', '..p..........p..', '.pttttttttttttp.', '..pppppppppppp..'], { p: '#f0deb0', t: '#c29a5b', l: '#6b5638' }),
};
ICONS.pick = [0, 1, 2, 3].map(pickIcon);
const APPLE = ['................', '.......ss.......', '......s.ll......', '...rrrsrrlll....', '..rrrrrrrrr.....', '.rrwwrrrrrrr....', '.rwrrrrrrrrr....', '.rrrrrrrrrrr....', '.rrrrrrrrrrr....', '.rrrrrrrrrrd....', '..rrrrrrrrd.....', '...rrrrrdd......', '....rr..rr......'];
ICONS.food = pixelIcon(APPLE, { r: '#f2a23a', w: '#ffe2a8', s: '#6b4a2a', l: '#4fb35a', d: '#c47a1a' });
ICONS.foodHalf = pixelIcon(APPLE.map(r => '.......' + r.slice(7)), { r: '#f2a23a', w: '#ffe2a8', s: '#6b4a2a', l: '#4fb35a', d: '#c47a1a' });
ICONS.foodEmpty = pixelIcon(APPLE, { r: '#3a2f25', w: '#3a2f25', s: '#3a2f25', l: '#3a2f25', d: '#3a2f25' });
const FOOD_ART = {
  apple: [APPLE, { r: '#e03131', w: '#ffb3b3', s: '#6b4a2a', l: '#4fb35a', d: '#a61e1e' }],
  berries: [['................', '................', '......ll........', '.....l..l.......', '....rr..rr......', '...rwrr.rwrr....', '...rrrr.rrrr....', '....rr...rr.....', '.......rr.......', '......rwrr......', '......rrrr......', '.......rr.......'], { r: '#d6336c', w: '#ffc2d6', l: '#4fb35a' }],
  carrot: [['................', '..........l.l...', '.........lll....', '........olll....', '.......ooo......', '......oooo......', '.....oowo.......', '....oooo........', '...oooo.........', '..ooo...........', '.oo.............', '................'], { o: '#f08c00', w: '#ffc078', l: '#4fb35a' }],
  pie: [['................', '................', '................', '.....cccccc.....', '...cccccccccc...', '..cpcpcpcpcpcc..', '..ccpccpccpcc...', '.dddddddddddddd.', '.dccccccccccccd.', '..dddddddddddd..'], { c: '#e9b872', p: '#c2255c', d: '#a5733a' }],
  stew: [['................', '................', '.......s........', '.....s...s......', '................', '..bbbbbbbbbbbb..', '.boooooooooooob.', '.bowowooowoooob.', '..bbbbbbbbbbbb..', '...bbbbbbbbbb...', '.....bbbbbb.....'], { b: '#8a6235', o: '#e8590c', w: '#ffd8a8', s: '#d0d4dc' }],
};
const foodIcons = {};
export function foodIcon(k) { return foodIcons[k] || (foodIcons[k] = pixelIcon(...FOOD_ART[k])); }
export function itemIcon(item) { return typeof item === 'string' ? foodIcon(item) : blockIcon(item); }
const NUGGET = ['................', '................', '.....ddd........', '....dmmmd.......', '...dmllmmd......', '..dmlwlmmmdd....', '..dmllmmmmmmd...', '.dmmmmmmmmmmmd..', '.dmmmmmmmmsmmd..', '.dmmmmmmmsssmd..', '..dmmmmmmmmmd...', '...dsssmmmssd...', '....ddsssssd....', '......ddddd.....'];
const ORE_PAL = { copper: { m: '#e8853f', l: '#ffc08a', s: '#a85424', d: '#5e2a0e', w: '#fff' }, iron: { m: '#d4d6dd', l: '#ffffff', s: '#9a9ca8', d: '#4c4e58', w: '#fff' },
  gold: { m: '#f7cf2e', l: '#fff3a0', s: '#c49a12', d: '#6b4c00', w: '#fff' }, prismite: { m: '#7fe7ff', l: '#e6faff', s: '#b07bff', d: '#3a2a7a', w: '#fff' } };
const oreIcons = {};
export function oreIcon(key) { return oreIcons[key] || (oreIcons[key] = pixelIcon(key === 'prismite' ? ['.......w........', '......wcc.......', '.....wcccp......', '....wccccpp.....', '...wcccccppp....', '...cccccpppp....', '...ccccppppp....', '....cccpppp.....', '.....ccppp......', '......cpp.......', '.......p........'] : NUGGET, key === 'prismite' ? { c: '#7ff3ff', p: '#c58bff', w: '#ffffff' } : ORE_PAL[key])); }

// Average colour of a block's side texture (for particles)
const colorCache = {};
export function blockColor(id) {
  if (colorCache[id]) return colorCache[id];
  const b = BLOCKS[id]; if (!b || !b.tex) return '#888888';
  const c = tileCanvas[b.tex[1]], d = c.getContext('2d').getImageData(0, 0, 16, 16).data;
  let r = 0, g = 0, bl = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; g += d[i + 1]; bl += d[i + 2]; n++; }
  if (!n) return '#cccccc';
  return (colorCache[id] = `rgb(${r / n | 0},${g / n | 0},${bl / n | 0})`);
}
export function tileRect(id, face) { // face 0 top 1 side 2 bottom -> [u0,v0,u1,v1]
  const t = FACE_TILES[id][face]; const [u, v] = tileUV(t); return [u, v, u + 1 / ATLAS_N, v + 1 / ATLAS_N];
}
