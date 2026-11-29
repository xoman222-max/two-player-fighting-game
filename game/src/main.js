// Boot and the one loop: fixed 1/60 s steps, screens title → select → stage →
// fight → match end, keyboard + mouse menus, sounds, and the ?shot= scenes
// that stage a screenshot instead of running the loop.
import { STEP, P1_KEYS, P2_KEYS, STAGES } from './config.js';
import { FIGHTERS } from './fighters.js';
import { createAudio } from './audio.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_MUTE } from './input.js';
import { createMatch, stepMatch, nextRound, aiInput, EVENT_HIT, EVENT_BLOCK, EVENT_KO, EVENT_ROUND, EVENT_SPECIAL, EVENT_JUMP } from './world.js';
import { createRenderer, SCREEN_TITLE, SCREEN_SELECT, SCREEN_STAGE, SCREEN_FIGHT, SCREEN_PAUSED, SCREEN_MATCH_END } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const input = createInput(canvas);
const renderer = createRenderer(canvas);

const state = {
  screen: SCREEN_TITLE,
  time: 0,
  p1Index: 0,
  p2Index: 3,
  stageIndex: 0,
  vsCpu: true,
  difficulty: 2,
  match: null,
  p1Confirmed: false,
  p2Confirmed: false,
  brain1: { t: 0, move: 'hold', act: 'none' },
  brain2: { t: 0, move: 'hold', act: 'none' },
};
// Read-only handle for automated play-testing (screen, match, timer).
window.__gameState = state;

function announce(message) { status.textContent = message; }

/** Build a held+edge input object for one player from the keyboard. */
function playerInput(keys, cpu, brain, foe) {
  if (cpu) return aiInput(state.match, cpu === 1 ? state.match.p1 : state.match.p2, foe, state.difficulty, STEP, brain);
  return {
    left: input.isHeld(keys.left),
    right: input.isHeld(keys.right),
    jump: input.wasPressed(keys.jump),
    block: input.isHeld(keys.block),
    light: input.wasPressed(keys.light),
    heavy: input.wasPressed(keys.heavy),
    special: input.wasPressed(keys.special),
  };
}

function startMatch() {
  state.match = createMatch({
    p1Id: FIGHTERS[state.p1Index].id,
    p2Id: state.vsCpu ? FIGHTERS[(state.p1Index + 3) % FIGHTERS.length].id : FIGHTERS[state.p2Index].id,
    stageId: STAGES[state.stageIndex].id,
    vsCpu: state.vsCpu,
    difficulty: state.difficulty,
  });
  state.match.banner = 'ROUND 1';
  state.match.bannerSub = 'First to two rounds';
  state.brain1 = { t: 0, move: 'hold', act: 'none' };
  state.brain2 = { t: 0, move: 'hold', act: 'none' };
  state.screen = SCREEN_FIGHT;
  audio.startMusic();
  announce(`Round 1. ${state.match.p1.def.name} versus ${state.match.p2.def.name}.`);
}

function playEvents(events) {
  if (events & EVENT_KO) { audio.ko(); audio.stopMusic(); }
  else if (events & EVENT_SPECIAL) audio.special();
  else if (events & EVENT_HIT) audio.heavy();
  else if (events & EVENT_BLOCK) audio.block();
  if (events & EVENT_JUMP) audio.jump();
  if (events & EVENT_ROUND) audio.bell();
}

function runShot(name) {
  const help = document.getElementById('help');
  if (help) help.style.display = 'none';
  const scene = stageShot(name, state, seed);
  let painted = 0;
  function paint() {
    renderer.draw(scene);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function handleMenus(actions) {
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
    if (state.screen === SCREEN_TITLE) {
      if (actions & ACTION_CONFIRM) {
        audio.unlock();
        audio.select();
        state.screen = SCREEN_SELECT;
        state.p1Confirmed = false;
        state.p2Confirmed = false;
        announce('Choose your fighter.');
      }
      return;
    }
    if (state.screen === SCREEN_SELECT) {
      if (input.wasPressed('KeyC')) {
        state.vsCpu = !state.vsCpu;
        audio.click();
      }
      if (input.wasPressed('KeyV')) {
        state.difficulty = (state.difficulty % 3) + 1;
        audio.click();
      }
      if (input.wasPressed(P1_KEYS.left)) state.p1Index = (state.p1Index + FIGHTERS.length - 1) % FIGHTERS.length;
      if (input.wasPressed(P1_KEYS.right)) state.p1Index = (state.p1Index + 1) % FIGHTERS.length;
      if (!state.vsCpu) {
        if (input.wasPressed(P2_KEYS.left)) state.p2Index = (state.p2Index + FIGHTERS.length - 1) % FIGHTERS.length;
        if (input.wasPressed(P2_KEYS.right)) state.p2Index = (state.p2Index + 1) % FIGHTERS.length;
      }
      if (input.wasPressed(P1_KEYS.light)) {
        audio.select();
        state.p1Confirmed = true;
        state.screen = SCREEN_STAGE;
        announce('Choose your arena.');
      }
      return;
    }
    if (state.screen === SCREEN_STAGE) {
      if (input.wasPressed(P1_KEYS.jump) || input.wasPressed(P2_KEYS.jump)) state.stageIndex = (state.stageIndex + STAGES.length - 1) % STAGES.length;
      if (input.wasPressed(P1_KEYS.block) || input.wasPressed(P2_KEYS.block)) state.stageIndex = (state.stageIndex + 1) % STAGES.length;
      if (actions & ACTION_CONFIRM) {
        audio.select();
        startMatch();
      }
      return;
    }
    if (state.screen === SCREEN_FIGHT) {
      if (actions & ACTION_PAUSE) {
        state.screen = SCREEN_PAUSED;
        announce('Paused.');
      }
      return;
    }
    if (state.screen === SCREEN_PAUSED) {
      if (actions & ACTION_PAUSE) {
        state.screen = SCREEN_FIGHT;
        announce('Playing.');
      } else if (input.wasPressed('KeyR')) {
        state.screen = SCREEN_TITLE;
        state.match = null;
        announce('NEON CLASH. Press Enter or click to start.');
      }
      return;
    }
    if (state.screen === SCREEN_MATCH_END) {
      if (input.wasPressed('KeyR')) {
        audio.select();
        startMatch();
      } else if (actions & ACTION_CONFIRM) {
        state.screen = SCREEN_TITLE;
        state.match = null;
        announce('NEON CLASH. Press Enter or click to start.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    state.time += dt;
    const actions = input.takeActions();
    handleMenus(actions);

    if (state.screen === SCREEN_FIGHT && state.match) {
      const match = state.match;
      accumulator += dt;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        let p1In;
        let p2In;
        if (match.phase === 'fight') {
          p1In = playerInput(P1_KEYS, false, state.brain1, match.p2);
          p2In = state.vsCpu
            ? playerInput(P2_KEYS, 2, state.brain2, match.p1)
            : playerInput(P2_KEYS, false, state.brain2, match.p1);
        } else {
          p1In = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };
          p2In = { ...p1In };
        }
        stepMatch(match, { p1: p1In, p2: p2In }, STEP);
        playEvents(match.events);
        if (match.phase === 'roundEnd' && match.phaseT > 2.4) {
          audio.roundWin();
          nextRound(match);
        } else if (match.phase === 'matchEnd' && match.phaseT > 0.4 && state.screen === SCREEN_FIGHT) {
          state.screen = SCREEN_MATCH_END;
          announce(`${match.p1.roundsWon >= 2 ? match.p1.def.name : match.p2.def.name} wins the match.`);
        }
      }
    }
    renderer.draw(state);
    input.endFrame();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_FIGHT) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('NEON CLASH. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
