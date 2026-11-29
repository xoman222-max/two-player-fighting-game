// Shared constants for NEON CLASH: Fists of the Rift.
// Canvas is 1280x720; the fight floor sits at y = 600.
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 600;
export const GRAVITY = 2600;
export const WALK_SPEED = 300;
export const JUMP_SPEED = 980;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;
export const STEP = 1 / 60;

// Player 1 keys (left side of the keyboard) and Player 2 keys (right side).
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  light: 'KeyJ', heavy: 'KeyK', special: 'KeyL',
};

// Attack tuning shared by every fighter: frames are in 1/60 s steps.
export const HITSTOP_LIGHT = 3;
export const HITSTOP_HEAVY = 6;
export const HITSTOP_SPECIAL = 9;
export const CHIP_DAMAGE = 2;

// Stage list: id, name shown on the select screen, palette key.
export const STAGES = [
  { id: 'dojo', name: 'NEON DOJO', sub: 'Rain on paper lanterns' },
  { id: 'temple', name: 'SKY TEMPLE', sub: 'Clouds above the old shrine' },
  { id: 'scrap', name: 'SCRAP YARD', sub: 'Sparks over the junk heap' },
];
