// The fight simulation: two fighters, fixed 1/60 s steps, hitboxes, blocking,
// combos, meter, projectiles, rounds, timer and a CPU opponent. No rendering here.
import {
  FLOOR_Y, GRAVITY, WALK_SPEED, JUMP_SPEED, ROUND_TIME, ROUNDS_TO_WIN,
  MAX_HP, MAX_METER, CHIP_DAMAGE, HITSTOP_LIGHT, HITSTOP_HEAVY, HITSTOP_SPECIAL,
  VIEW,
} from './config.js';
import { fighterById } from './fighters.js';

export const EVENT_HIT = 1;
export const EVENT_BLOCK = 2;
export const EVENT_KO = 4;
export const EVENT_ROUND = 8;
export const EVENT_SPECIAL = 16;
export const EVENT_JUMP = 32;

/** One fighter's live state. x is the centre, y is the feet. */
export function createFighter(def, x, facing) {
  return {
    def, x, y: FLOOR_Y, vx: 0, vy: 0, facing,
    hp: MAX_HP, meter: 0, roundsWon: 0,
    state: 'idle', stateT: 0, attack: null, attackKind: null,
    attackHasHit: false, attackHits: 0, combo: 0, comboTimer: 0,
    blocking: false, onGround: true, ko: false, winner: false,
    walkPhase: 0, flash: 0,
  };
}

/** A whole match: fighters, stage, projectiles, effects, phase and timer. */
export function createMatch({ p1Id, p2Id, stageId, vsCpu, difficulty }) {
  const p1 = createFighter(fighterById(p1Id), 380, 1);
  const p2 = createFighter(fighterById(p2Id), 900, -1);
  return {
    p1, p2, stageId, vsCpu, difficulty: difficulty ?? 2,
    round: 1, timer: ROUND_TIME, phase: 'intro', phaseT: 0,
    projectiles: [], fx: [], hitstop: 0, shake: 0, slowmo: 0,
    banner: '', bannerSub: '', events: 0, time: 0,
  };
}

function attackRect(f) {
  const a = f.attack;
  const reach = a.range + f.def.width / 2;
  const x0 = f.facing === 1 ? f.x : f.x - reach;
  const top = f.y - f.def.height * 0.82;
  return { x: x0, y: top, w: reach, h: f.def.height * 0.62 };
}

function bodyRect(f) {
  const crouch = f.state === 'crouch' || f.state === 'block';
  const h = crouch ? f.def.height * 0.72 : f.def.height;
  return { x: f.x - f.def.width / 2, y: f.y - h, w: f.def.width, h };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function startAttack(f, kind) {
  const def = f.def[kind];
  if (!def) return false;
  if (kind === 'special' && f.meter < 50) return false;
  if (kind === 'special') f.meter -= 50;
  f.attack = def;
  f.attackKind = kind;
  f.state = 'attack';
  f.stateT = 0;
  f.attackHasHit = false;
  f.attackHits = 0;
  f.vx = 0;
  if (def.dash) f.vx = f.facing * def.dash;
  if (def.teleport) return true; // resolved in stepAttack
  return true;
}

function applyHit(match, attacker, defender, attack, opts) {
  const blocked = defender.blocking && defender.onGround && defender.facing === -attacker.facing;
  const dmg = blocked ? CHIP_DAMAGE : attack.damage;
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.meter = Math.min(MAX_METER, defender.meter + 6);
  attacker.meter = Math.min(MAX_METER, attacker.meter + attack.meter);
  const dir = attacker.facing;
  if (blocked) {
    defender.state = 'blockstun';
    defender.stateT = 0;
    defender.vx = dir * 140;
    match.events |= EVENT_BLOCK;
    match.fx.push({ kind: 'block', x: defender.x - dir * defender.def.width / 2, y: defender.y - defender.def.height * 0.6, t: 0 });
  } else {
    defender.state = 'hit';
    defender.stateT = 0;
    defender.vx = dir * attack.knock * defender.def.weight;
    defender.vy = attack.launcher ? -780 : 0;
    if (attack.launcher) defender.onGround = false;
    defender.flash = 0.12;
    attacker.combo += 1;
    attacker.comboTimer = 2.5;
    match.events |= EVENT_HIT;
    match.hitstop = attack.damage >= 15 ? HITSTOP_SPECIAL : attack.damage >= 9 ? HITSTOP_HEAVY : HITSTOP_LIGHT;
    match.shake = Math.max(match.shake, attack.damage >= 15 ? 10 : 5);
    match.fx.push({ kind: 'spark', x: defender.x - dir * defender.def.width / 2, y: defender.y - defender.def.height * 0.62, t: 0, big: attack.damage >= 12 });
    match.fx.push({ kind: 'damage', x: defender.x, y: defender.y - defender.def.height - 14, t: 0, text: String(dmg), big: attack.damage >= 12 });
    if (opts?.special) match.events |= EVENT_SPECIAL;
    if (defender.hp <= 0) {
      defender.ko = true;
      defender.state = 'ko';
      defender.stateT = 0;
      defender.vy = -420;
      defender.onGround = false;
      match.events |= EVENT_KO;
      match.slowmo = 0.45;
      match.shake = 16;
    }
  }
}

function stepAttack(match, f, foe, dt) {
  const a = f.attack;
  f.stateT += dt;
  const t = f.stateT * 60; // frames
  if (a.teleport && t >= a.startup && !f.attackHasHit) {
    f.attackHasHit = true;
    f.x = foe.x - foe.facing * (foe.def.width / 2 + f.def.width / 2 + 6);
    f.facing = foe.facing;
    match.fx.push({ kind: 'teleport', x: f.x, y: f.y - f.def.height / 2, t: 0 });
  }
  if (a.projectile && t >= a.startup && !f.attackHasHit) {
    f.attackHasHit = true;
    match.projectiles.push({
      x: f.x + f.facing * (f.def.width / 2 + 10), y: f.y - f.def.height * 0.6,
      vx: f.facing * 720, owner: f, damage: a.damage, knock: a.knock, life: 1.2, def: f.def,
    });
    match.events |= EVENT_SPECIAL;
  }
  if (a.dash) f.vx = f.facing * a.dash * Math.max(0, 1 - t / (a.startup + a.active));
  const inActive = t >= a.startup && t < a.startup + a.active;
  const multiHits = a.multi ?? 1;
  if (inActive && !a.projectile && f.attackHits < multiHits) {
    if (rectsOverlap(attackRect(f), bodyRect(foe)) && foe.state !== 'ko') {
      f.attackHits += 1;
      applyHit(match, f, foe, a, { special: f.attackKind === 'special' });
      if (a.multi) f.attackHasHit = true;
    }
  }
  if (t >= a.startup + a.active + a.recovery) {
    f.state = 'idle';
    f.stateT = 0;
    f.attack = null;
    f.vx = 0;
  }
}

function stepFighter(match, f, foe, input, dt) {
  if (f.flash > 0) f.flash -= dt;
  if (f.comboTimer > 0) {
    f.comboTimer -= dt;
    if (f.comboTimer <= 0) f.combo = 0;
  }
  if (f.state === 'win') {
    f.stateT += dt;
    return;
  }
  if (f.state === 'ko') {
    f.stateT += dt;
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    f.x += f.vx * dt;
    f.vx *= 0.92;
    if (f.y >= FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; f.onGround = true; }
    return;
  }
  if (f.state === 'hit' || f.state === 'blockstun') {
    f.stateT += dt;
    const dur = f.state === 'hit' ? 0.38 : 0.22;
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    f.x += f.vx * dt;
    f.vx *= 0.86;
    if (f.y >= FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; f.onGround = true; }
    if (f.stateT >= dur && f.onGround) { f.state = 'idle'; f.stateT = 0; f.vx = 0; }
    return;
  }
  if (f.state === 'attack') {
    stepAttack(match, f, foe, dt);
    f.vy += GRAVITY * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.y >= FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; f.onGround = true; }
    f.x = Math.max(50, Math.min(VIEW.width - 50, f.x));
    return;
  }

  // Grounded / airborne control.
  f.stateT += dt;
  f.blocking = false;
  const wantBlock = input.block && f.onGround;
  if (wantBlock) {
    f.state = 'block';
    f.vx = 0;
    f.blocking = true;
  } else if (!f.onGround) {
    f.state = 'jump';
  } else if (input.left || input.right) {
    f.state = 'walk';
    const dir = input.left ? -1 : 1;
    f.vx = dir * WALK_SPEED * f.def.speed;
    f.walkPhase += dt * 10;
  } else {
    f.state = 'idle';
    f.vx = 0;
  }
  if (input.jump && f.onGround && !wantBlock) {
    f.vy = -JUMP_SPEED * f.def.jump;
    f.onGround = false;
    f.state = 'jump';
    match.events |= EVENT_JUMP;
  }
  if (input.light) startAttack(f, 'light');
  else if (input.heavy) startAttack(f, 'heavy');
  else if (input.special) startAttack(f, 'special');

  f.vy += GRAVITY * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.y >= FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; f.onGround = true; }
  f.x = Math.max(50, Math.min(VIEW.width - 50, f.x));
}

function stepProjectiles(match, dt) {
  for (const p of match.projectiles) {
    p.x += p.vx * dt;
    p.life -= dt;
    const foe = p.owner === match.p1 ? match.p2 : match.p1;
    if (foe.state !== 'ko' && rectsOverlap(
      { x: p.x - 14, y: p.y - 14, w: 28, h: 28 }, bodyRect(foe))) {
      applyHit(match, p.owner, foe, { damage: p.damage, knock: p.knock, meter: 8 }, { special: true });
      p.life = 0;
    }
  }
  match.projectiles = match.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < VIEW.width + 40);
}

/** A simple CPU brain: approach, attack in range, block sometimes, jump-in rarely. */
export function aiInput(match, me, foe, difficulty, dt, brain) {
  brain.t -= dt;
  const dist = Math.abs(foe.x - me.x);
  const inRange = dist < 110;
  const out = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };
  if (brain.t <= 0) {
    brain.t = 0.16 + Math.random() * (difficulty === 1 ? 0.35 : difficulty === 3 ? 0.08 : 0.2);
    const roll = Math.random();
    const aggro = difficulty === 1 ? 0.45 : difficulty === 3 ? 0.85 : 0.55;
    brain.move = roll < aggro ? 'in' : roll < aggro + 0.12 ? 'back' : 'hold';
    brain.act = 'none';
    if (inRange && roll < 0.75) brain.act = Math.random() < 0.6 ? 'light' : 'heavy';
    if (me.meter >= 50 && roll < 0.3) brain.act = 'special';
    if (!inRange && roll > 0.92) brain.act = 'jump';
    if (foe.state === 'attack' && dist < 160 && roll < 0.4) brain.act = 'block';
  }
  const toward = foe.x > me.x ? 'right' : 'left';
  const away = toward === 'right' ? 'left' : 'right';
  if (brain.move === 'in') out[toward] = true;
  if (brain.move === 'back') out[away] = true;
  if (brain.act === 'jump') { out[toward] = true; out.jump = true; }
  if (brain.act === 'light') out.light = true;
  if (brain.act === 'heavy') out.heavy = true;
  if (brain.act === 'special') out.special = true;
  if (brain.act === 'block') out.block = true;
  return out;
}

/** Advance the match one fixed step. `inputs` holds {p1, p2} edge+held input. */
export function stepMatch(match, inputs, dt) {
  match.events = 0;
  match.time += dt;
  if (match.hitstop > 0) {
    match.hitstop -= 1;
    return;
  }
  const scale = match.slowmo > 0 ? 0.35 : 1;
  match.slowmo = Math.max(0, match.slowmo - dt);
  const sdt = dt * scale;

  if (match.shake > 0) match.shake = Math.max(0, match.shake - dt * 30);
  for (const fx of match.fx) fx.t += dt;
  match.fx = match.fx.filter((fx) => fx.t < (fx.kind === 'damage' ? 0.9 : 0.45));

  if (match.phase === 'intro') {
    match.phaseT += dt;
    if (match.phaseT >= 1.4) {
      match.phase = 'fight';
      match.phaseT = 0;
      match.fightT = 0;
      match.banner = 'FIGHT!';
      match.bannerSub = '';
      match.events |= EVENT_ROUND;
    }
    return;
  }
  if (match.phase === 'roundEnd' || match.phase === 'matchEnd') {
    match.phaseT += dt;
    // Let the loser finish falling and the hit flash fade during the banner.
    const empty = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };
    stepFighter(match, match.p1, match.p2, empty, dt);
    stepFighter(match, match.p2, match.p1, empty, dt);
    return;
  }

  // Fight phase.
  match.timer -= sdt;
  match.fightT = (match.fightT ?? 0) + sdt;
  const p1 = match.p1;
  const p2 = match.p2;
  p1.facing = p2.x >= p1.x ? 1 : -1;
  p2.facing = p1.x >= p2.x ? 1 : -1;
  stepFighter(match, p1, p2, inputs.p1, sdt);
  stepFighter(match, p2, p1, inputs.p2, sdt);

  // Push bodies apart so fighters never overlap.
  const overlap = (p1.def.width / 2 + p2.def.width / 2 + 4) - Math.abs(p2.x - p1.x);
  if (overlap > 0 && Math.abs(p1.y - p2.y) < 120) {
    const push = overlap / 2;
    const dir = p2.x >= p1.x ? 1 : -1;
    p1.x = Math.max(50, p1.x - push * dir);
    p2.x = Math.min(VIEW.width - 50, p2.x + push * dir);
  }

  stepProjectiles(match, sdt);

  const ko = p1.ko || p2.ko;
  const timeout = match.timer <= 0;
  if (ko || timeout) {
    let winner = null;
    if (p1.ko && p2.ko) winner = p1.hp === p2.hp ? null : p1.hp > p2.hp ? p1 : p2;
    else if (p1.ko) winner = p2;
    else if (p2.ko) winner = p1;
    else winner = p1.hp === p2.hp ? null : p1.hp > p2.hp ? p1 : p2;
    endRound(match, winner);
  }
}

function endRound(match, winner) {
  if (winner) {
    winner.roundsWon += 1;
    winner.winner = true;
    winner.state = 'win';
    winner.stateT = 0;
  }
  const decided = match.p1.roundsWon >= ROUNDS_TO_WIN || match.p2.roundsWon >= ROUNDS_TO_WIN;
  match.phase = decided ? 'matchEnd' : 'roundEnd';
  match.phaseT = 0;
  match.banner = winner ? 'K.O.!' : 'DRAW';
  match.bannerSub = winner ? `${winner.def.name} takes round ${match.round}` : 'Evenly matched';
  match.events |= EVENT_KO;
}

/** Start the next round after a round end, or reset the whole match. */
export function nextRound(match) {
  match.round += 1;
  match.timer = ROUND_TIME;
  match.phase = 'intro';
  match.phaseT = 0;
  match.projectiles = [];
  match.fx = [];
  match.hitstop = 0;
  match.slowmo = 0;
  match.banner = `ROUND ${match.round}`;
  match.bannerSub = 'First to two rounds';
  for (const f of [match.p1, match.p2]) {
    f.hp = MAX_HP;
    f.meter = 0;
    f.state = 'idle';
    f.stateT = 0;
    f.attack = null;
    f.ko = false;
    f.winner = false;
    f.combo = 0;
    f.vx = 0;
    f.vy = 0;
    f.y = FLOOR_Y;
    f.onGround = true;
  }
  match.p1.x = 380;
  match.p2.x = 900;
  match.p1.facing = 1;
  match.p2.facing = -1;
}
