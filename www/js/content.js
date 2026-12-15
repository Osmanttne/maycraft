// Story chapters, missions, recipes, shop, ranks
import { B } from './blocks.js';
import { setCourse, DEFAULT_COURSE } from './math.js';

export const SAGE_NAME = 'Professor Hoot';

// Mission types: talk, mine{block}, craft{item}, place{block?}, lesson{topic}, ore{key?}, correct, defeat, vault, boss, depth{y}, rank{n}
// The six chapters share their quests in every course; { type: 'lessons' } becomes one lesson quest per chapter topic.
const BOSSES = [
  { name: 'Gremlin Glitch', hp: 4, color: '#ff7a59', size: 2.2 },
  { name: 'Rock Golem', hp: 5, color: '#feca57', size: 2.6 },
  { name: 'The Scrambler', hp: 6, color: '#1dd1a1', size: 2.8 },
  { name: 'Glitch Hydra', hp: 6, color: '#5f9bff', size: 3 },
  { name: 'Shadow Wraith', hp: 7, color: '#c58bff', size: 3 },
  { name: 'The Glitch King', hp: 10, color: '#ff4fd8', size: 3.6, crown: true, mixed: true },
];
const STORIES = [
  T => `The Glitch has scrambled the numbers of Cubeland! Without numbers, nothing works: blocks won't stack, ores won't glow, and the Glitchlings run wild. Six <b>Number Crystals</b> keep this island in order. Will you help me win them back? We'll start with <b>${T}</b>.`,
  T => `You did it! The first crystal glows again. Next, the Glitch has scrambled <b>${T}</b>. Let's fix it!`,
  T => `Two crystals shine! But deep in the caves, the Glitch is mixing up <b>${T}</b>. Bring order back!`,
  T => `Half the crystals are home! Now the Glitch is hiding behind <b>${T}</b>. Let's crack it.`,
  T => `Four crystals! The fifth is buried near the bottom of the world, guarded by <b>${T}</b>. You'll need sharp thinking and a Gold Pickaxe.`,
  T => `One crystal left, and the Glitch King himself guards it! He'll throw <b>everything</b> you've learned at you, plus <b>${T}</b>. Let's get ready for the final battle.`,
];
const QUESTS = [
  [
    { type: 'talk', title: 'Meet Professor Hoot', text: 'Walk up to Professor Hoot outside the Academy and right-click him.', target: 'sage', reward: { xp: 10 } },
    { type: 'mine', block: B.LOG, count: 4, title: 'Timber!', text: 'Hold left-click on a tree trunk to collect 4 Logs.', reward: { xp: 20, shards: 5 } },
    { type: 'craft', item: 'planks', count: 1, title: 'Make planks', text: 'Press E to open your pack, then craft Planks.', reward: { xp: 15 } },
    { type: 'place', count: 15, title: 'Build a shelter', text: 'Right-click to place blocks. Place 15 blocks to build a little hut.', reward: { xp: 25, shards: 5 } },
    { type: 'lessons', first: true },
    { type: 'ore', key: 'copper', count: 3, title: 'The copper quarry', text: 'Copper Ore is locked by math! Solve 3 Copper puzzles in the quarry east of the Academy.', target: 'quarry', reward: { xp: 30, shards: 10 } },
    { type: 'craft', item: 'pick1', count: 1, title: 'A better pickaxe', text: 'Craft a Stone Pickaxe (needs Stone and 2 Copper). It digs faster and can mine Iron.', reward: { xp: 25 } },
    { type: 'craft', item: 'torch', count: 1, title: 'Light the way', text: 'Craft Torches. Glitchlings love the dark!', reward: { xp: 15, items: { [B.TORCH]: 4 } } },
    { type: 'defeat', count: 3, title: 'Glitch patrol', text: 'Glitchlings come out at night and lurk in dark caves. Left-click one and solve its problem to zap it. Zap 3!', reward: { xp: 40, shards: 15 } },
    { type: 'boss' },
  ],
  [
    { type: 'lessons' },
    { type: 'correct', count: 6, title: 'Puzzle practice', text: 'Get 6 correct answers anywhere: ores, Glitchlings or vaults.', reward: { xp: 30, shards: 10 } },
    { type: 'depth', y: 22, title: 'Into the deep', text: 'Dig down until your depth reads 22 or lower. Iron hides deep underground.', reward: { xp: 25 } },
    { type: 'ore', key: 'iron', count: 3, title: 'Iron will', text: 'Mine 3 Iron Ore (needs a Stone Pickaxe).', reward: { xp: 40, shards: 15 } },
    { type: 'craft', item: 'pick2', count: 1, title: 'Iron Pickaxe', text: 'Craft an Iron Pickaxe so you can mine Gold.', reward: { xp: 30 } },
    { type: 'vault', count: 1, title: 'Puzzle Vault', text: 'Follow your compass to a purple-and-gold Puzzle Vault and crack its 3-problem lock.', target: 'vault', reward: { xp: 40, shards: 20 } },
    { type: 'boss' },
  ],
  [
    { type: 'lessons' },
    { type: 'place', block: B.TORCH, count: 8, title: 'Cave lights', text: 'Place 8 Torches to light up the caves.', reward: { xp: 25, shards: 10 } },
    { type: 'defeat', count: 5, title: 'Glitch hunter', text: 'Zap 5 Glitchlings.', reward: { xp: 45, shards: 20 } },
    { type: 'streak', count: 5, title: 'On a roll', text: 'Get 5 correct answers in a row.', reward: { xp: 40, shards: 15 } },
    { type: 'craft', item: 'lantern', count: 1, title: 'Lantern maker', text: 'Craft Lanterns. They glow even brighter than torches.', reward: { xp: 25 } },
    { type: 'boss' },
  ],
  [
    { type: 'lessons' },
    { type: 'ore', key: 'gold', count: 3, title: 'Gold rush', text: 'Mine 3 Gold Ore (needs an Iron Pickaxe). Gold hides very deep.', reward: { xp: 50, shards: 20 } },
    { type: 'craft', item: 'pick3', count: 1, title: 'Gold Pickaxe', text: 'Craft a Gold Pickaxe, the fastest tool on the island.', reward: { xp: 30 } },
    { type: 'place', block: 'clay', count: 30, title: 'Colour the island', text: 'Craft some colored Clay and place 30 Clay blocks. Build something bright!', reward: { xp: 40, shards: 20 } },
    { type: 'vault', count: 2, title: 'Vault breaker', text: 'Open 2 more Puzzle Vaults.', target: 'vault', reward: { xp: 50, shards: 25 } },
    { type: 'boss' },
  ],
  [
    { type: 'lessons' },
    { type: 'depth', y: 10, title: 'Bottom of the world', text: 'Dig down to depth 10 or lower, where Prismite sparkles.', reward: { xp: 30 } },
    { type: 'ore', key: 'prismite', count: 1, title: 'Prismite!', text: 'Find and mine a glowing Prismite crystal (needs a Gold Pickaxe).', reward: { xp: 60, shards: 30 } },
    { type: 'craft', item: 'boots', count: 1, title: 'Spring Boots', text: 'Craft Spring Boots to jump super high.', reward: { xp: 40 } },
    { type: 'correct', count: 12, title: 'Puzzle master', text: 'Get 12 correct answers anywhere.', reward: { xp: 50, shards: 20 } },
    { type: 'boss' },
  ],
  [
    { type: 'lessons' },
    { type: 'correct', count: 10, title: 'Measure up', text: 'Get 10 correct answers anywhere.', reward: { xp: 40, shards: 15 } },
    { type: 'place', count: 80, title: 'Victory tower', text: 'Build something big: place 80 blocks.', reward: { xp: 50, shards: 20 } },
    { type: 'defeat', count: 8, title: 'Clear the island', text: 'Zap 8 Glitchlings.', reward: { xp: 60, shards: 25 } },
    { type: 'streak', count: 10, title: 'Unstoppable', text: 'Get 10 correct answers in a row.', reward: { xp: 60, shards: 30 } },
    { type: 'rank', n: 10, title: 'Rank 10', text: 'Reach Math Rank 10.', reward: { xp: 0, shards: 30 } },
    { type: 'boss' },
  ],
];
const BOSS_REWARDS = [[100, 40], [150, 50], [180, 60], [200, 70], [250, 80], [400, 150]];
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

export function buildChapters(course) {
  const T = Object.fromEntries(course.mod.topics.map(t => [t.id, t]));
  return course.mod.chapters.map((c, i) => {
    const names = c.topics.map(id => lower(T[id].name));
    const boss = Object.assign({}, BOSSES[i], c.boss || {});
    const missions = QUESTS[i].flatMap(q => {
      if (q.type === 'lessons') return c.topics.map((id, j) => ({
        type: 'lesson', topic: id, target: 'sage', reward: { xp: 30, shards: 10 }, title: 'Lesson: ' + lower(T[id].short || T[id].name),
        text: q.first && j === 0 ? `Talk to Professor Hoot to learn about ${lower(T[id].name)} and finish 3 practice problems.` : `Talk to Professor Hoot for the lesson on ${lower(T[id].name)}.`
      }));
      if (q.type === 'boss') return [{
        type: 'boss', target: 'sage', title: (i === QUESTS.length - 1 ? 'FINAL BOSS: ' : 'Boss: ') + boss.name,
        text: i === QUESTS.length - 1 ? 'Talk to Professor Hoot for the final battle!' : `Talk to Professor Hoot when you are ready to face ${boss.name}!`,
        reward: { xp: BOSS_REWARDS[i][0], shards: BOSS_REWARDS[i][1] }
      }];
      return [q];
    });
    return { name: c.name, topics: c.topics, color: c.color || T[c.topics[0]].color, review: i === QUESTS.length - 1, boss, story: c.story || STORIES[i](andList(names)), missions };
  });
}
export let CHAPTERS = [];
// Switch the active course: its topics (math.js) and its story chapters
export function useCourse(id) {
  const c = setCourse(id);
  CHAPTERS = buildChapters(c);
  return c;
}
useCourse(DEFAULT_COURSE);

export const RECIPES = [
  { k: 'planks', name: 'Planks ×4', cost: { [B.LOG]: 1 }, give: { [B.PLANKS]: 4 }, icon: B.PLANKS },
  { k: 'torch', name: 'Torch ×6', cost: { [B.LOG]: 1, copper: 1 }, give: { [B.TORCH]: 6 }, icon: B.TORCH },
  { k: 'glass', name: 'Glass ×2', cost: { [B.SAND]: 2 }, give: { [B.GLASS]: 2 }, icon: B.GLASS },
  { k: 'brick', name: 'Brick ×4', cost: { [B.DIRT]: 2, [B.STONE]: 2 }, give: { [B.BRICK]: 4 }, icon: B.BRICK },
  { k: 'stonebrick', name: 'Stone Brick ×4', cost: { [B.STONE]: 4 }, give: { [B.STONE_BRICK]: 4 }, icon: B.STONE_BRICK },
  { k: 'sandstone', name: 'Sandstone ×2', cost: { [B.SAND]: 4 }, give: { [B.SANDSTONE]: 2 }, icon: B.SANDSTONE },
  { k: 'bookshelf', name: 'Bookshelf', cost: { [B.PLANKS]: 4 }, give: { [B.BOOKSHELF]: 1 }, icon: B.BOOKSHELF },
  { k: 'clay_red', name: 'Red Clay ×8', cost: { [B.DIRT]: 4, copper: 1 }, give: { [B.CLAY_RED]: 8 }, icon: B.CLAY_RED, clay: true },
  { k: 'clay_blue', name: 'Blue Clay ×8', cost: { [B.DIRT]: 4, copper: 1 }, give: { [B.CLAY_BLUE]: 8 }, icon: B.CLAY_BLUE, clay: true },
  { k: 'clay_yellow', name: 'Yellow Clay ×8', cost: { [B.DIRT]: 4, copper: 1 }, give: { [B.CLAY_YELLOW]: 8 }, icon: B.CLAY_YELLOW, clay: true },
  { k: 'clay_green', name: 'Green Clay ×8', cost: { [B.DIRT]: 4, copper: 1 }, give: { [B.CLAY_GREEN]: 8 }, icon: B.CLAY_GREEN, clay: true },
  { k: 'clay_purple', name: 'Purple Clay ×8', cost: { [B.DIRT]: 4, copper: 1 }, give: { [B.CLAY_PURPLE]: 8 }, icon: B.CLAY_PURPLE, clay: true },
  { k: 'clay_white', name: 'White Clay ×8', cost: { [B.SAND]: 4, copper: 1 }, give: { [B.CLAY_WHITE]: 8 }, icon: B.CLAY_WHITE, clay: true },
  { k: 'lantern', name: 'Lantern ×4', cost: { [B.GLASS]: 1, iron: 1, copper: 1 }, give: { [B.LANTERN]: 4 }, icon: B.LANTERN },
  { k: 'goldblock', name: 'Gold Block', cost: { gold: 2 }, give: { [B.GOLD_BLOCK]: 1 }, icon: B.GOLD_BLOCK },
  { k: 'prismblock', name: 'Prism Block ×4', cost: { prismite: 1 }, give: { [B.PRISM_BLOCK]: 4 }, icon: B.PRISM_BLOCK },
  { k: 'door', name: 'Door', cost: { [B.PLANKS]: 6 }, give: { [B.DOOR]: 1 }, icon: B.DOOR, desc: 'Right-click to open and close.' },
  { k: 'bed', name: 'Bed', cost: { [B.PLANKS]: 3, [B.LEAVES]: 3 }, give: { [B.BED]: 1 }, icon: B.BED, desc: 'Sleep through the night. You wake up here.' },
  { k: 'ladder', name: 'Ladder ×4', cost: { [B.LOG]: 2 }, give: { [B.LADDER]: 4 }, icon: B.LADDER, desc: 'Put on a wall, then walk into it to climb.' },
  { k: 'pie', name: 'Berry Pie', cost: { berries: 4, apple: 1 }, food: { pie: 1 }, foodIcon: 'pie', desc: 'Fills 7 food points.' },
  { k: 'stew', name: 'Carrot Stew', cost: { carrot: 3, [B.PLANKS]: 1 }, food: { stew: 1 }, foodIcon: 'stew', desc: 'Fills your whole food bar!' },
  { k: 'pick1', name: 'Stone Pickaxe', cost: { [B.STONE]: 6, [B.LOG]: 1, copper: 2 }, tool: 1, desc: 'Digs faster. Can mine Iron Ore.' },
  { k: 'pick2', name: 'Iron Pickaxe', cost: { iron: 4, [B.LOG]: 1 }, tool: 2, desc: 'Even faster. Can mine Gold Ore.' },
  { k: 'pick3', name: 'Gold Pickaxe', cost: { gold: 4, iron: 2 }, tool: 3, desc: 'Fastest! Can mine Prismite.' },
  { k: 'boots', name: 'Spring Boots', cost: { gold: 3, prismite: 1 }, boots: true, desc: 'Jump much higher.' },
];

export const PETS = [
  { k: 'cat', name: 'Biscuit the Cat', price: 60, body: '#f2a65a', accent: '#ffffff', ear: true },
  { k: 'penguin', name: 'Pebble the Penguin', price: 90, body: '#22252e', accent: '#ffffff', beak: '#f7b731' },
  { k: 'robodog', name: 'Sprocket the Robo-Dog', price: 140, body: '#9aa5b8', accent: '#48dbfb', ear: true, antenna: true },
  { k: 'dragon', name: 'Nova the Baby Dragon', price: 220, body: '#9b5de5', accent: '#f7d23e', wings: true },
];
export const SHOP = [
  { k: 'heart', name: 'Extra Heart', price: 40, desc: '+1 max heart (up to 10).' },
  { k: 'lamp', name: 'Brighter Headlamp', price: 50, desc: 'See farther in dark caves.' },
  { k: 'rainbow', name: 'Rainbow Blocks ×16', price: 30, desc: 'The brightest building block.' },
  { k: 'torches', name: 'Torch Pack ×16', price: 15, desc: 'Never be in the dark.' },
  { k: 'lanterns', name: 'Lantern Pack ×8', price: 25, desc: 'Glow-in-the-dark décor.' },
  { k: 'snacks', name: 'Snack Basket', price: 12, desc: '4 Apples and 4 Berries.' },
  { k: 'seeds', name: 'Carrot Seeds ×6', price: 10, desc: 'Plant on grass or dirt to grow carrots.' },
];

export const RANK_TITLES = ['Pebble Picker', 'Dirt Digger', 'Tunnel Rookie', 'Ore Hunter', 'Number Miner', 'Sign Wrangler', 'Power Prospector',
  'Equation Explorer', 'Root Finder', 'Deep Delver', 'Algebra Architect', 'Prism Master', 'Crystal Keeper', 'Glitch Buster', 'Quarry Legend'];
export const xpForRank = r => 25 * (r - 1) * r;
export function rankOf(xp) { let r = 1; while (xp >= xpForRank(r + 1)) r++; return r; }
