// The fighter roster: six original fighters, each with a silhouette, a colour
// identity, a movement feel and three moves (light / heavy / special).
// Numbers are tuned so no fighter dominates: fast ones hit light, slow ones hit hard.
export const FIGHTERS = [
  {
    id: 'kira', name: 'KIRA', title: 'Volt Striker',
    colour: '#ffd23f', dark: '#b8860b', accent: '#fff3a0', skin: '#f2c89b',
    height: 132, width: 46, speed: 1.18, jump: 1.05, weight: 0.9,
    build: 'swift', headgear: 'band',
    light:  { name: 'Volt Jab',    startup: 4,  active: 3, recovery: 7,  range: 62,  damage: 5,  knock: 90,  meter: 7 },
    heavy:  { name: 'Arc Kick',    startup: 10, active: 4, recovery: 14, range: 92,  damage: 10, knock: 240, meter: 11 },
    special:{ name: 'Thunder Rush',startup: 12, active: 8, recovery: 20, range: 150, damage: 18, knock: 420, meter: -50, dash: 900 },
    blurb: 'Fastest fists in the Rift. Thunder Rush closes the gap in a blink.',
  },
  {
    id: 'brutus', name: 'BRUTUS', title: 'Stone Grappler',
    colour: '#e2574c', dark: '#7a1f18', accent: '#ffb3ab', skin: '#d9a06b',
    height: 148, width: 62, speed: 0.78, jump: 0.85, weight: 1.35,
    build: 'brute', headgear: 'horns',
    light:  { name: 'Stone Chop',  startup: 7,  active: 3, recovery: 10, range: 66,  damage: 7,  knock: 130, meter: 8 },
    heavy:  { name: 'Quake Slam',  startup: 15, active: 5, recovery: 20, range: 84,  damage: 15, knock: 380, meter: 14 },
    special:{ name: 'Mountain Toss',startup: 9, active: 6, recovery: 24, range: 70, damage: 22, knock: 520, meter: -50, grab: true },
    blurb: 'Slow, huge, unstoppable. Mountain Toss throws you across the arena.',
  },
  {
    id: 'yuki', name: 'YUKI', title: 'Frost Archer',
    colour: '#7fd4ff', dark: '#1d6fa8', accent: '#dff4ff', skin: '#f7d7c4',
    height: 128, width: 44, speed: 1.0, jump: 1.0, weight: 0.95,
    build: 'slim', headgear: 'hood',
    light:  { name: 'Frost Tap',   startup: 5,  active: 3, recovery: 8,  range: 58,  damage: 5,  knock: 90,  meter: 7 },
    heavy:  { name: 'Glacier Kick',startup: 11, active: 4, recovery: 15, range: 88,  damage: 9,  knock: 230, meter: 11 },
    special:{ name: 'Ice Shard',   startup: 14, active: 4, recovery: 18, range: 420, damage: 12, knock: 200, meter: -50, projectile: true },
    blurb: 'Keeps you at arm\u2019s length. Ice Shard flies the whole screen.',
  },
  {
    id: 'rex', name: 'REX', title: 'Blaze Brawler',
    colour: '#ff8c2f', dark: '#9c4a00', accent: '#ffe1b8', skin: '#c98a5a',
    height: 138, width: 52, speed: 1.02, jump: 1.0, weight: 1.05,
    build: 'balanced', headgear: 'mohawk',
    light:  { name: 'Ember Jab',   startup: 5,  active: 3, recovery: 8,  range: 60,  damage: 6,  knock: 110, meter: 8 },
    heavy:  { name: 'Flame Kick',  startup: 12, active: 4, recovery: 16, range: 90,  damage: 11, knock: 260, meter: 12 },
    special:{ name: 'Dragon Upper',startup: 8,  active: 7, recovery: 22, range: 78,  damage: 20, knock: 480, meter: -50, launcher: true },
    blurb: 'The all-rounder. Dragon Upper launches you sky-high for a juggle.',
  },
  {
    id: 'mira', name: 'MIRA', title: 'Shade Ninja',
    colour: '#b78cff', dark: '#4b2a86', accent: '#e9dcff', skin: '#e8b98d',
    height: 124, width: 42, speed: 1.25, jump: 1.12, weight: 0.85,
    build: 'slim', headgear: 'mask',
    light:  { name: 'Shade Cut',   startup: 4,  active: 3, recovery: 6,  range: 58,  damage: 5,  knock: 80,  meter: 7 },
    heavy:  { name: 'Moon Kick',   startup: 9,  active: 4, recovery: 13, range: 86,  damage: 9,  knock: 220, meter: 11 },
    special:{ name: 'Blink Strike',startup: 6,  active: 5, recovery: 18, range: 200, damage: 16, knock: 360, meter: -50, teleport: true },
    blurb: 'Vanishes, then you are on the floor. Blink Strike teleports behind you.',
  },
  {
    id: 'bolt', name: 'BOLT', title: 'Clockwork Brawler',
    colour: '#8dff9e', dark: '#1f7a33', accent: '#d9ffe0', skin: '#c9c9c9',
    height: 142, width: 56, speed: 0.9, jump: 0.95, weight: 1.2,
    build: 'robot', headgear: 'antenna',
    light:  { name: 'Piston Jab',  startup: 6,  active: 3, recovery: 9,  range: 64,  damage: 6,  knock: 120, meter: 8 },
    heavy:  { name: 'Wrench Swing',startup: 13, active: 5, recovery: 18, range: 96,  damage: 13, knock: 300, meter: 13 },
    special:{ name: 'Overdrive Spin',startup: 10, active: 12, recovery: 22, range: 110, damage: 19, knock: 400, meter: -50, multi: 3 },
    blurb: 'A wind-up toy that hits like a truck. Overdrive Spin shreds up close.',
  },
];

/** Look a fighter up by id; falls back to the first fighter. */
export function fighterById(id) {
  return FIGHTERS.find((f) => f.id === id) ?? FIGHTERS[0];
}
