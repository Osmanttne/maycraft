// Block definitions
export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, LOG: 4, LEAVES: 5, SAND: 6, PLANKS: 7, GLASS: 8, BRICK: 9,
  TORCH: 10, WATER: 11, SNOW: 12, COPPER: 13, IRON: 14, GOLD: 15, PRISMITE: 16, CORE: 17, GOLD_BLOCK: 18,
  PRISM_BLOCK: 19, LANTERN: 20, CLAY_RED: 21, CLAY_BLUE: 22, CLAY_YELLOW: 23, CLAY_GREEN: 24, CLAY_PURPLE: 25,
  CLAY_WHITE: 26, BOOKSHELF: 27, VAULT: 28, STONE_BRICK: 29, DEEPSTONE: 30, RAINBOW: 31, PINE_LEAVES: 32, SANDSTONE: 33,
  // multi-state blocks: the base id is also the inventory item
  DOOR: 40,    // 40..55 = DOOR + facing*4 + open*2 + top
  BED: 56,     // 56..63 = BED + facing*2 + head
  LADDER: 64,  // 64..67 = LADDER + facing
  BERRY_BUSH: 68, BUSH: 69, CROP0: 70, CROP1: 71, CROP2: 72
};
// facing index -> horizontal unit vector [dx, dz]
export const FACING = [[0, 1], [-1, 0], [0, -1], [1, 0]];
export function facingFromYaw(yaw) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  return Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 3 : 1) : (fz > 0 ? 0 : 2);
}
export const isDoor = id => id >= 40 && id <= 55;
export const isBed = id => id >= 56 && id <= 63;
export const isLadder = id => id >= 64 && id <= 67;
export const isCrop = id => id >= 70 && id <= 72;
export const doorInfo = id => { const k = id - 40; return { facing: k >> 2, open: (k >> 1) & 1, top: k & 1 }; };
export const doorId = (facing, open, top) => 40 + facing * 4 + open * 2 + top;
export const bedInfo = id => { const k = id - 56; return { facing: k >> 1, head: k & 1 }; };
export const bedId = (facing, head) => 56 + facing * 2 + head;
// thin slab hugging one side of a cell: side is a facing index
function slab(side, t) {
  const [dx, dz] = FACING[side];
  return [dx > 0 ? 1 - t : 0, 0, dz > 0 ? 1 - t : 0, dx < 0 ? t : 1, 1, dz < 0 ? t : 1];
}

// render: solid | cutout | water | torch | none
// tex: [top, side, bottom] tile names
const defs = [
  [B.AIR, 'Air', { render: 'none', solid: false, hard: 0, tex: null }],
  [B.GRASS, 'Grass', { tex: ['grass_top', 'grass_side', 'dirt'], hard: .6, drop: B.DIRT }],
  [B.DIRT, 'Dirt', { tex: 'dirt', hard: .5 }],
  [B.STONE, 'Stone', { tex: 'stone', hard: 1.5 }],
  [B.LOG, 'Log', { tex: ['log_top', 'log_side', 'log_top'], hard: 1.0 }],
  [B.LEAVES, 'Leaves', { tex: 'leaves', render: 'cutout', hard: .25, filter: 2 }],
  [B.SAND, 'Sand', { tex: 'sand', hard: .5 }],
  [B.PLANKS, 'Planks', { tex: 'planks', hard: .9 }],
  [B.GLASS, 'Glass', { tex: 'glass', render: 'cutout', hard: .4, filter: 1 }],
  [B.BRICK, 'Brick', { tex: 'brick', hard: 1.5 }],
  [B.TORCH, 'Torch', { tex: 'torch', render: 'torch', solid: false, hard: .05, light: 14, filter: 1 }],
  [B.WATER, 'Water', { tex: 'water', render: 'water', solid: false, hard: Infinity, filter: 2, noTarget: true }],
  [B.SNOW, 'Snowy Grass', { tex: ['snow_top', 'snow_side', 'dirt'], hard: .6, drop: B.DIRT }],
  [B.COPPER, 'Copper Ore', { tex: 'copper_ore', hard: 1.5, ore: { key: 'copper', tier: 0, level: 1 } }],
  [B.IRON, 'Iron Ore', { tex: 'iron_ore', hard: 1.5, ore: { key: 'iron', tier: 1, level: 2 } }],
  [B.GOLD, 'Gold Ore', { tex: 'gold_ore', hard: 1.5, ore: { key: 'gold', tier: 2, level: 3 } }],
  [B.PRISMITE, 'Prismite', { tex: 'prism_ore', hard: 1.5, light: 7, ore: { key: 'prismite', tier: 3, level: 3 } }],
  [B.CORE, 'Corestone', { tex: 'core', hard: Infinity }],
  [B.GOLD_BLOCK, 'Gold Block', { tex: 'gold_block', hard: 1.4 }],
  [B.PRISM_BLOCK, 'Prism Block', { tex: 'prism_block', hard: 1.0, light: 13 }],
  [B.LANTERN, 'Lantern', { tex: 'lantern', hard: .5, light: 15 }],
  [B.CLAY_RED, 'Red Clay', { tex: 'clay_red', hard: .7 }],
  [B.CLAY_BLUE, 'Blue Clay', { tex: 'clay_blue', hard: .7 }],
  [B.CLAY_YELLOW, 'Yellow Clay', { tex: 'clay_yellow', hard: .7 }],
  [B.CLAY_GREEN, 'Green Clay', { tex: 'clay_green', hard: .7 }],
  [B.CLAY_PURPLE, 'Purple Clay', { tex: 'clay_purple', hard: .7 }],
  [B.CLAY_WHITE, 'White Clay', { tex: 'clay_white', hard: .7 }],
  [B.BOOKSHELF, 'Bookshelf', { tex: ['planks', 'bookshelf', 'planks'], hard: .8 }],
  [B.VAULT, 'Puzzle Vault', { tex: ['vault_top', 'vault_side', 'vault_top'], hard: Infinity, vault: true }],
  [B.STONE_BRICK, 'Stone Brick', { tex: 'stone_brick', hard: 1.5 }],
  [B.DEEPSTONE, 'Deepstone', { tex: 'deepstone', hard: 2.0 }],
  [B.RAINBOW, 'Rainbow Block', { tex: 'rainbow', hard: .7 }],
  [B.PINE_LEAVES, 'Pine Needles', { tex: 'pine_leaves', render: 'cutout', hard: .25, filter: 2 }],
  [B.SANDSTONE, 'Sandstone', { tex: ['sandstone_top', 'sandstone', 'sandstone_top'], hard: 1.0 }],
  [B.BERRY_BUSH, 'Berry Bush', { tex: 'bush_berry', render: 'cutout', hard: .3, filter: 2, drop: B.BUSH }],
  [B.BUSH, 'Bush', { tex: 'bush', render: 'cutout', hard: .3, filter: 2 }],
  [B.CROP0, 'Carrot Seeds', { tex: 'crop0', render: 'cross', solid: false, hard: .05, filter: 1 }],
  [B.CROP1, 'Growing Carrots', { tex: 'crop1', render: 'cross', solid: false, hard: .05, filter: 1, drop: B.CROP0 }],
  [B.CROP2, 'Ripe Carrots', { tex: 'crop2', render: 'cross', solid: false, hard: .05, filter: 1, drop: B.CROP0 }],
];
// Doors: closed = slab on the side the player faced when placing; open = swung against the hinge side
for (let f = 0; f < 4; f++) for (let open = 0; open < 2; open++) for (let top = 0; top < 2; top++) {
  const side = open ? (f + 1) % 4 : f;
  defs.push([doorId(f, open, top), 'Door', { tex: top ? ['planks', 'door_top', 'planks'] : ['planks', 'door_bottom', 'planks'], render: 'shape', solid: !open, hard: .9, filter: 1, drop: B.DOOR,
    shape: slab(side, 3 / 16), door: true }]);
}
for (let f = 0; f < 4; f++) for (let head = 0; head < 2; head++)
  defs.push([bedId(f, head), 'Bed', { tex: [head ? 'bed_head' : 'bed_foot', 'bed_side', 'planks'], render: 'shape', hard: .4, filter: 1, drop: B.BED, shape: [0, 0, 0, 1, 9 / 16, 1], bed: true, rot: f }]);
for (let f = 0; f < 4; f++)
  defs.push([B.LADDER + f, 'Ladder', { tex: 'ladder', render: 'shape', solid: false, hard: .5, filter: 1, drop: B.LADDER, shape: slab((f + 2) % 4, 1 / 16), ladder: true }]);

export const BLOCKS = [];
for (const [id, name, o] of defs) {
  const d = Object.assign({ id, name, render: 'solid', solid: true, hard: 1, light: 0, drop: id, filter: 15 }, o);
  if (typeof d.tex === 'string') d.tex = [d.tex, d.tex, d.tex];
  // filter: how much light is lost passing through (15 = opaque)
  if (d.render === 'solid') d.filter = 15;
  if (d.render === 'none') d.filter = 1;
  if (!d.shape && d.render === 'cross') d.shape = [.2, 0, .2, .8, .7, .8]; // outline / ray box
  BLOCKS[id] = d;
}
export const isOpaque = (id) => BLOCKS[id].render === 'solid';

export const ORE_INFO = {
  copper: { id: B.COPPER, name: 'Copper', xp: 10, color: '#e88a4c' },
  iron: { id: B.IRON, name: 'Iron', xp: 20, color: '#e6c9b0' },
  gold: { id: B.GOLD, name: 'Gold', xp: 35, color: '#f7d23e' },
  prismite: { id: B.PRISMITE, name: 'Prismite', xp: 60, color: '#8ff3ff' }
};

export const PICKS = [
  { name: 'Wooden Pickaxe', speed: 1, color: '#a77b4a' },
  { name: 'Stone Pickaxe', speed: 1.8, color: '#8b8c92' },
  { name: 'Iron Pickaxe', speed: 2.7, color: '#e6d3c0' },
  { name: 'Gold Pickaxe', speed: 3.8, color: '#f7d23e' }
];

// Blocks the player can hold and place
export const PLACEABLE = [B.DIRT, B.STONE, B.LOG, B.PLANKS, B.SAND, B.GLASS, B.BRICK, B.STONE_BRICK, B.TORCH, B.LANTERN,
  B.LEAVES, B.PINE_LEAVES, B.SANDSTONE, B.DEEPSTONE, B.CLAY_RED, B.CLAY_BLUE, B.CLAY_YELLOW, B.CLAY_GREEN, B.CLAY_PURPLE, B.CLAY_WHITE,
  B.BOOKSHELF, B.GOLD_BLOCK, B.PRISM_BLOCK, B.RAINBOW, B.DOOR, B.BED, B.LADDER, B.BUSH, B.CROP0];

// Food: hunger points restored (the bar holds 10)
export const FOODS = {
  berries: { name: 'Berries', food: 2, color: '#d6336c' },
  apple: { name: 'Apple', food: 3, color: '#e03131' },
  carrot: { name: 'Carrot', food: 3, color: '#f08c00' },
  pie: { name: 'Berry Pie', food: 7, color: '#c2255c' },
  stew: { name: 'Carrot Stew', food: 10, color: '#e8590c' },
};
export const isFood = item => typeof item === 'string';
