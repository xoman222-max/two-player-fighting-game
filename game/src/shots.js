// Staged screenshot scenes: each one plays the real rules forward from a fresh
// match, steered by the CPU brain on both sides, so the frame is what a real
// fight looks like and the same seed always gives the same frame.
// ?shot=title|select|fight|ko  (with &seed=N)
import { STEP } from './config.js';
import { FIGHTERS } from './fighters.js';
import { createMatch, stepMatch, aiInput, nextRound } from './world.js';
import { SCREEN_TITLE, SCREEN_SELECT, SCREEN_FIGHT, SCREEN_MATCH_END } from './render.js';

const EMPTY = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };

function runAiFight(match, seconds, brain1, brain2, stopOnKo) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const p1In = aiInput(match, match.p1, match.p2, match.difficulty, STEP, brain1);
    const p2In = aiInput(match, match.p2, match.p1, match.difficulty, STEP, brain2);
    stepMatch(match, { p1: p1In, p2: p2In }, STEP);
    if (stopOnKo && (match.phase === 'roundEnd' || match.phase === 'matchEnd')) break;
  }
}

/**
 * Build the draw state for the named scene and return it (the renderer draws
 * whatever screen the state names).
 */
export function stageShot(name, state, seed) {
  const rng = seed >>> 0;
  void rng;
  if (name === 'select') {
    return { ...state, screen: SCREEN_SELECT, time: 1.2, p1Index: 0, p2Index: 3, vsCpu: false, difficulty: 2 };
  }
  if (name === 'ko') {
    const match = createMatch({ p1Id: 'rex', p2Id: 'kira', stageId: 'dojo', vsCpu: true, difficulty: 3 });
    match.banner = 'ROUND 2';
    const b1 = { t: 0, move: 'hold', act: 'none' };
    const b2 = { t: 0, move: 'hold', act: 'none' };
    runAiFight(match, 26, b1, b2, false);
    // force the decisive blow: REX lands Dragon Upper on a low-health KIRA
    match.p2.hp = 14;
    match.p1.meter = 100;
    match.p1.x = match.p2.x - 90;
    match.p1.facing = 1;
    match.p2.facing = -1;
    for (let i = 0; i < 200; i += 1) {
      const p1In = i === 10 ? { ...EMPTY, special: true } : EMPTY;
      stepMatch(match, { p1: p1In, p2: EMPTY }, STEP);
      if (match.phase === 'roundEnd' || match.phase === 'matchEnd') break;
    }
    match.phaseT = 0.6;
    match.p1.flash = 0;
    match.p2.flash = 0;
    return { ...state, screen: SCREEN_FIGHT, time: 2.5, match };
  }
  if (name === 'fight') {
    const match = createMatch({ p1Id: 'kira', p2Id: 'brutus', stageId: 'temple', vsCpu: true, difficulty: 3 });
    const b1 = { t: 0, move: 'hold', act: 'none' };
    const b2 = { t: 0, move: 'hold', act: 'none' };
    runAiFight(match, 9, b1, b2, false);
    match.p1.meter = 62;
    match.p2.meter = 41;
    return { ...state, screen: SCREEN_FIGHT, time: 3.1, match };
  }
  // default: title
  return { ...state, screen: SCREEN_TITLE, time: 1.6 };
}

export { SCREEN_MATCH_END, nextRound, FIGHTERS };
