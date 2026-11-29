// All drawing: three animated stages, six procedurally-drawn fighters, the
// HUD (health, timer, round pips, meter, combos), hit effects and every menu.
import { VIEW, FLOOR_Y, MAX_HP, MAX_METER, STAGES } from './config.js';
import { FIGHTERS } from './fighters.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_SELECT = 'select';
export const SCREEN_STAGE = 'stage';
export const SCREEN_FIGHT = 'fight';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_MATCH_END = 'matchEnd';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lerp(a, b, t) { return a + (b - a) * t; }

// ---------- stages ----------

function drawStage(ctx, stageId, time) {
  const W = VIEW.width;
  const H = VIEW.height;
  if (stageId === 'temple') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a2b5e');
    g.addColorStop(0.55, '#7a5aa8');
    g.addColorStop(0.8, '#e8907c');
    g.addColorStop(1, '#3a2a4a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(1060, 130, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd9a0';
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(1060, 130, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // drifting clouds
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((time * 12 + i * 320) % (W + 300)) - 150;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 90, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // shrine silhouette
    ctx.fillStyle = '#241a33';
    ctx.fillRect(90, 300, 220, 300);
    ctx.beginPath();
    ctx.moveTo(60, 310);
    ctx.lineTo(340, 310);
    ctx.lineTo(300, 250);
    ctx.lineTo(100, 250);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(150, 360, 100, 130);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(185, 400, 30, 50);
    // mountains
    ctx.fillStyle = '#2c2140';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(260, 330);
    ctx.lineTo(520, 520);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(760, 520);
    ctx.lineTo(1010, 300);
    ctx.lineTo(1280, 520);
    ctx.closePath();
    ctx.fill();
    // floor: stone tiles
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    fg.addColorStop(0, '#6b5a7a');
    fg.addColorStop(1, '#33273f');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 160, FLOOR_Y);
      ctx.lineTo(i * 160 - 60, H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 50);
    ctx.lineTo(W, FLOOR_Y + 50);
    ctx.stroke();
  } else if (stageId === 'scrap') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f2027');
    g.addColorStop(0.6, '#3a2b1a');
    g.addColorStop(1, '#1c130a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // junk piles and pipes
    ctx.fillStyle = '#241a12';
    for (const [x, w, h] of [[60, 260, 220], [980, 240, 260], [420, 180, 140], [760, 140, 110]]) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x + w / 2, FLOOR_Y - h);
      ctx.lineTo(x + w, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#3d2f22';
    ctx.fillRect(520, 180, 240, 420);
    ctx.fillStyle = '#ffb347';
    for (let i = 0; i < 6; i += 1) {
      const px = 540 + i * 36;
      ctx.fillRect(px, 200 + (i % 2) * 60, 10, 10);
    }
    // rising sparks
    for (let i = 0; i < 24; i += 1) {
      const sx = (i * 137 + 40) % W;
      const sy = FLOOR_Y - ((time * 60 + i * 97) % 480);
      ctx.fillStyle = i % 3 === 0 ? '#ffb347' : '#ff7b2f';
      ctx.globalAlpha = 0.9 - (FLOOR_Y - sy) / 600;
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.globalAlpha = 1;
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    fg.addColorStop(0, '#4a3823');
    fg.addColorStop(1, '#241a10');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y + 18 + i * 14);
      ctx.lineTo(W, FLOOR_Y + 18 + i * 14);
      ctx.stroke();
    }
  } else {
    // dojo (default)
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#120e2a');
    g.addColorStop(0.55, '#3b1d5e');
    g.addColorStop(0.85, '#8c2f6b');
    g.addColorStop(1, '#2a1030');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // neon sign
    ctx.fillStyle = '#ff2e88';
    ctx.globalAlpha = 0.9;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEON DOJO', 640, 110);
    ctx.globalAlpha = 0.25;
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('NEON DOJO', 640, 114);
    ctx.globalAlpha = 1;
    // paper lanterns
    for (let i = 0; i < 5; i += 1) {
      const lx = 120 + i * 260;
      const sway = Math.sin(time * 1.2 + i) * 8;
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx + sway, 0);
      ctx.lineTo(lx + sway, 150);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? '#ff5a5a' : '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(lx + sway, 190, 34, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(lx + sway - 10, 176, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // rain
    ctx.strokeStyle = 'rgba(180,200,255,0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i += 1) {
      const rx = (i * 211 + 30) % W;
      const ry = ((time * 700 + i * 89) % 560);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
      ctx.stroke();
    }
    // floor: wooden boards
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
    fg.addColorStop(0, '#7a4a2b');
    fg.addColorStop(1, '#3d2415');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y + i * 13);
      ctx.lineTo(W, FLOOR_Y + i * 13);
      ctx.stroke();
    }
  }
}

// ---------- fighters ----------

function drawLimb(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Draw one fighter at its position, posed by its state. */
export function drawFighter(ctx, f, time) {
  const d = f.def;
  const h = d.height;
  const w = d.width;
  const dir = f.facing;
  const bob = f.state === 'idle' ? Math.sin(time * 3 + f.x) * 2 : 0;
  const flash = f.flash > 0;
  ctx.save();
  ctx.translate(f.x, f.y - bob);
  if (f.state === 'ko') {
    // lying on the floor
    ctx.rotate(dir * 0.12);
    ctx.translate(0, -h * 0.12);
  }
  const body = flash ? '#ffffff' : d.colour;
  const dark = flash ? '#eeeeee' : d.dark;
  const skin = flash ? '#ffffff' : d.skin;
  const hipY = -h * 0.42;
  const shoulderY = -h * 0.78;
  const headY = -h * 0.9;
  const headR = h * 0.11;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 4, w * 0.75, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.state === 'ko') {
    // fallen body: horizontal torso
    ctx.fillStyle = body;
    rr(ctx, -h * 0.42, -h * 0.22, h * 0.84, h * 0.24, 10);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(h * 0.48, -h * 0.1, headR, 0, Math.PI * 2);
    ctx.fill();
    drawLimb(ctx, -h * 0.3, -h * 0.1, -h * 0.55, -h * 0.02, dark, 9);
    drawLimb(ctx, -h * 0.25, -h * 0.05, -h * 0.5, h * 0.08, dark, 9);
    ctx.restore();
    return;
  }

  // legs
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 0;
  const jumpTuck = f.state === 'jump' ? 18 : 0;
  const crouchDrop = (f.state === 'crouch' || f.state === 'block') ? h * 0.1 : 0;
  const legTop = hipY + crouchDrop;
  drawLimb(ctx, 0, legTop, -w * 0.28 + walkSwing, -jumpTuck, dark, 11);
  drawLimb(ctx, 0, legTop, w * 0.3 - walkSwing, -jumpTuck, dark, 11);
  // feet
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(-w * 0.28 + walkSwing, -jumpTuck, 12, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.3 - walkSwing, -jumpTuck, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // torso
  ctx.fillStyle = body;
  const torsoW = d.build === 'brute' ? w * 1.15 : d.build === 'robot' ? w : w * 0.9;
  const torsoH = h * 0.42 - crouchDrop;
  rr(ctx, -torsoW / 2, shoulderY + crouchDrop, torsoW, torsoH, 10);
  ctx.fill();
  // belt / chest detail
  ctx.fillStyle = d.accent;
  ctx.fillRect(-torsoW / 2, hipY - 6 + crouchDrop, torsoW, 6);
  if (d.build === 'robot') {
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(0, shoulderY + torsoH * 0.45, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(dir * 2, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  // headgear
  ctx.fillStyle = body;
  if (d.headgear === 'band') {
    ctx.fillRect(-headR, headY - headR - 2, headR * 2, 6);
    ctx.fillRect(dir * headR * 0.6, headY - headR + 2, 4, 18);
  } else if (d.headgear === 'horns') {
    ctx.beginPath();
    ctx.moveTo(-headR * 0.7, headY - headR * 0.5);
    ctx.lineTo(-headR * 1.3, headY - headR * 1.4);
    ctx.lineTo(-headR * 0.2, headY - headR * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(headR * 0.7, headY - headR * 0.5);
    ctx.lineTo(headR * 1.3, headY - headR * 1.4);
    ctx.lineTo(headR * 0.2, headY - headR * 0.9);
    ctx.closePath();
    ctx.fill();
  } else if (d.headgear === 'hood') {
    ctx.beginPath();
    ctx.arc(dir * 2, headY - 2, headR + 5, Math.PI, 0);
    ctx.fill();
  } else if (d.headgear === 'mohawk') {
    ctx.fillRect(-4, headY - headR - 12, 8, 14);
  } else if (d.headgear === 'mask') {
    ctx.fillRect(-headR, headY - 4, headR * 2, 7);
  } else if (d.headgear === 'antenna') {
    ctx.strokeStyle = body;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, headY - headR);
    ctx.lineTo(0, headY - headR - 14);
    ctx.stroke();
    ctx.fillStyle = '#ff5a5a';
    ctx.beginPath();
    ctx.arc(0, headY - headR - 16, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // eye
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(dir * headR * 0.45, headY - 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // arms, posed by state
  const shoulderX = 0;
  const armLen = h * 0.3;
  let frontArm = { x: dir * armLen * 0.7, y: shoulderY + armLen * 0.5 };
  let backArm = { x: -dir * armLen * 0.4, y: shoulderY + armLen * 0.6 };
  if (f.state === 'attack' && f.attack) {
    const a = f.attack;
    const t = f.stateT * 60;
    const ext = t < a.startup ? 0.3 : t < a.startup + a.active ? 1 : 0.5;
    if (f.attackKind === 'heavy') {
      frontArm = { x: dir * (armLen + 26) * ext, y: shoulderY + 6 };
      backArm = { x: -dir * 8, y: shoulderY + armLen * 0.7 };
    } else {
      frontArm = { x: dir * (armLen + 18) * ext, y: shoulderY + 10 };
      backArm = { x: -dir * 6, y: shoulderY + armLen * 0.6 };
    }
    if (f.attackKind === 'special') {
      // both arms forward, glowing
      frontArm = { x: dir * (armLen + 22) * ext, y: shoulderY + 4 };
      backArm = { x: dir * (armLen + 14) * ext, y: shoulderY + 22 };
    }
  } else if (f.state === 'block' || f.state === 'blockstun') {
    frontArm = { x: dir * armLen * 0.55, y: shoulderY - 6 };
    backArm = { x: dir * armLen * 0.4, y: shoulderY + 14 };
  } else if (f.state === 'hit') {
    frontArm = { x: -dir * armLen * 0.6, y: shoulderY - 8 };
    backArm = { x: -dir * armLen * 0.5, y: shoulderY + 18 };
  } else if (f.state === 'win') {
    frontArm = { x: dir * 6, y: shoulderY - armLen };
    backArm = { x: -dir * 6, y: shoulderY - armLen * 0.8 };
  } else {
    // guard pose, slight bob
    const sway = Math.sin(time * 3 + f.x) * 3;
    frontArm = { x: dir * armLen * 0.62, y: shoulderY + armLen * 0.42 + sway };
    backArm = { x: -dir * armLen * 0.35, y: shoulderY + armLen * 0.55 - sway };
  }
  drawLimb(ctx, shoulderX, shoulderY, backArm.x, backArm.y, skin, 9);
  drawLimb(ctx, shoulderX, shoulderY, frontArm.x, frontArm.y, skin, 9);
  // fists
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(frontArm.x, frontArm.y, 7, 0, Math.PI * 2);
  ctx.arc(backArm.x, backArm.y, 7, 0, Math.PI * 2);
  ctx.fill();
  // special glow
  if (f.state === 'attack' && f.attackKind === 'special') {
    ctx.fillStyle = d.accent;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(frontArm.x + dir * 10, frontArm.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------- effects ----------

function drawFx(ctx, match, time) {
  for (const fx of match.fx) {
    if (fx.kind === 'spark') {
      const a = 1 - fx.t / 0.45;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(fx.x, fx.y);
      ctx.fillStyle = fx.big ? '#ffe066' : '#fff3a0';
      for (let i = 0; i < 8; i += 1) {
        const ang = (i / 8) * Math.PI * 2 + fx.t * 4;
        const len = (fx.big ? 42 : 26) * (1 - fx.t * 1.6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        ctx.lineTo(Math.cos(ang + 0.3) * len * 0.3, Math.sin(ang + 0.3) * len * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (fx.kind === 'block') {
      const a = 1 - fx.t / 0.4;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#9fd8ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 26 + fx.t * 40, -0.9, 0.9);
      ctx.stroke();
      ctx.restore();
    } else if (fx.kind === 'damage') {
      const a = 1 - fx.t / 0.9;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `bold ${fx.big ? 34 : 24}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = fx.big ? '#ff5a3c' : '#ffffff';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 4;
      const y = fx.y - fx.t * 60;
      ctx.strokeText(fx.text, fx.x, y);
      ctx.fillText(fx.text, fx.x, y);
      ctx.restore();
    } else if (fx.kind === 'teleport') {
      const a = 1 - fx.t / 0.45;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#b78cff';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 12 + i * 14 + fx.t * 50, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  for (const p of match.projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.def.accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.def.colour;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---------- HUD ----------

function healthBar(ctx, x, y, w, hp, colour, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 3, y - 3, w + 6, 26, 6);
  ctx.fill();
  const frac = Math.max(0, hp / MAX_HP);
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, 20);
  ctx.fillStyle = frac > 0.5 ? colour : frac > 0.25 ? '#ffae00' : '#ff3b30';
  const bw = w * frac;
  if (flip) ctx.fillRect(x + w - bw, y, bw, 20);
  else ctx.fillRect(x, y, bw, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, w, 6);
}

function meterBar(ctx, x, y, w, meter, colour, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 2, y - 2, w + 4, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#12203a';
  ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = meter >= 50 ? '#ffe066' : colour;
  const bw = w * Math.min(1, meter / MAX_METER);
  if (flip) ctx.fillRect(x + w - bw, y, bw, 8);
  else ctx.fillRect(x, y, bw, 8);
}

export function drawHud(ctx, match) {
  const { p1, p2 } = match;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(p1.def.name, 40, 28);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name, 1240, 28);
  healthBar(ctx, 40, 36, 480, p1.hp, p1.def.colour, false);
  healthBar(ctx, 760, 36, 480, p2.hp, p2.def.colour, true);
  // timer
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(640, 52, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(match.timer))), 640, 62);
  // round pips
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(56 + i * 24, 82, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1224 - i * 24, 82, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // meter bars
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('SUPER', 40, 108);
  ctx.textAlign = 'right';
  ctx.fillText('SUPER', 1240, 108);
  meterBar(ctx, 40, 112, 300, p1.meter, p1.def.colour, false);
  meterBar(ctx, 940, 112, 300, p2.meter, p2.def.colour, true);
  if (p1.meter >= 50) {
    ctx.fillStyle = '#ffe066';
    ctx.textAlign = 'left';
    ctx.fillText('SPECIAL READY — H', 350, 122);
  }
  if (p2.meter >= 50) {
    ctx.fillStyle = '#ffe066';
    ctx.textAlign = 'right';
    ctx.fillText('SPECIAL READY — L', 930, 122);
  }
  // combo counters
  if (p1.combo >= 2) {
    ctx.textAlign = 'left';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 5;
    ctx.strokeText(`${p1.combo} HITS!`, 60, 190);
    ctx.fillText(`${p1.combo} HITS!`, 60, 190);
  }
  if (p2.combo >= 2) {
    ctx.textAlign = 'right';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 5;
    ctx.strokeText(`${p2.combo} HITS!`, 1220, 190);
    ctx.fillText(`${p2.combo} HITS!`, 1220, 190);
  }
}

function drawBanner(ctx, text, sub, time) {
  ctx.save();
  ctx.textAlign = 'center';
  const scale = 1 + Math.sin(Math.min(1, time * 4)) * 0.04;
  ctx.translate(640, 330);
  ctx.scale(scale, scale);
  ctx.font = 'bold 92px sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#111';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = 'bold 26px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 0, 48);
    ctx.fillStyle = '#fff';
    ctx.fillText(sub, 0, 48);
  }
  ctx.restore();
}

// ---------- screens ----------

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function drawTitle(time) {
    drawStage(ctx, 'dojo', time);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.font = 'bold 84px sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#111';
    ctx.strokeText('NEON CLASH', 640, 210);
    const grad = ctx.createLinearGradient(0, 140, 0, 220);
    grad.addColorStop(0, '#ffe066');
    grad.addColorStop(1, '#ff5a3c');
    ctx.fillStyle = grad;
    ctx.fillText('NEON CLASH', 640, 210);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#7fd4ff';
    ctx.fillText('FISTS OF THE RIFT', 640, 262);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Six fighters. Three arenas. One keyboard, two players — or take on the CPU.', 640, 320);
    ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H special', 640, 360);
    ctx.fillText('P2: Arrows move · J punch · K kick · L special', 640, 392);
    const pulse = 0.6 + Math.sin(time * 4) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 470);
    ctx.globalAlpha = 1;
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText('Best of 3 rounds · 60 second timer · M mute · Esc pause', 640, 520);
    // fighter cameos
    const cameos = [FIGHTERS[0], FIGHTERS[3], FIGHTERS[4]];
    cameos.forEach((def, i) => {
      const ghost = {
        def, x: 440 + i * 200, y: FLOOR_Y + 80, facing: 1, state: 'idle',
        stateT: 0, attack: null, flash: 0, walkPhase: 0,
      };
      drawFighter(ctx, ghost, time + i);
    });
  }

  function drawSelect(state, time) {
    drawStage(ctx, 'dojo', time);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('CHOOSE YOUR FIGHTER', 640, 90);
    const cardW = 180;
    const gap = 20;
    const total = FIGHTERS.length * cardW + (FIGHTERS.length - 1) * gap;
    const x0 = (VIEW.width - total) / 2;
    FIGHTERS.forEach((def, i) => {
      const x = x0 + i * (cardW + gap);
      const y = 140;
      const sel1 = state.p1Index === i;
      const sel2 = state.p2Index === i && !state.vsCpu;
      ctx.fillStyle = sel1 || sel2 ? def.colour : 'rgba(20,20,40,0.85)';
      rr(ctx, x - 4, y - 4, cardW + 8, 300, 12);
      ctx.fill();
      ctx.fillStyle = '#141428';
      rr(ctx, x, y, cardW, 292, 10);
      ctx.fill();
      const ghost = {
        def, x: x + cardW / 2, y: y + 210, facing: 1, state: 'idle',
        stateT: 0, attack: null, flash: 0, walkPhase: 0,
      };
      drawFighter(ctx, ghost, time + i * 0.7);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(def.name, x + cardW / 2, y + 240);
      ctx.font = '16px sans-serif';
      ctx.fillStyle = def.colour;
      ctx.fillText(def.title, x + cardW / 2, y + 266);
      if (sel1) {
        ctx.fillStyle = '#ffd23f';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('▼ P1', x + cardW / 2, y - 16);
      }
      if (sel2) {
        ctx.fillStyle = '#7fd4ff';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('▼ P2', x + cardW / 2, y - 16);
      }
    });
    const sel = FIGHTERS[state.p1Index];
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`P1: ${sel.name} — ${sel.blurb}`, 640, 500);
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText(state.vsCpu ? 'Mode: VS CPU — press C for 2 players' : 'Mode: 2 PLAYERS — press C for vs CPU', 640, 536);
    ctx.fillText('P1: A/D pick · F confirm   ·   P2: ←/→ pick · K confirm', 640, 572);
    ctx.fillText(`Difficulty: ${['EASY', 'NORMAL', 'HARD'][state.difficulty - 1]} — press V to change`, 640, 606);
  }

  function drawStageSelect(state, time) {
    drawStage(ctx, STAGES[state.stageIndex].id, time);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('CHOOSE YOUR ARENA', 640, 100);
    STAGES.forEach((s, i) => {
      const y = 170 + i * 130;
      const sel = state.stageIndex === i;
      ctx.fillStyle = sel ? '#ffd23f' : 'rgba(20,20,40,0.85)';
      rr(ctx, 340, y - 34, 600, 96, 12);
      ctx.fill();
      ctx.fillStyle = '#141428';
      rr(ctx, 344, y - 30, 592, 88, 10);
      ctx.fill();
      ctx.fillStyle = sel ? '#141428' : '#fff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(s.name, 640, y + 2);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = sel ? '#5a4a00' : '#cfe8ff';
      ctx.fillText(s.sub, 640, y + 34);
    });
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('W/S or ↑/↓ to pick · Enter to fight', 640, 620);
  }

  function drawFight(match, time) {
    ctx.save();
    if (match.shake > 0) {
      ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
    }
    drawStage(ctx, match.stageId, time);
    drawFighter(ctx, match.p1, time);
    drawFighter(ctx, match.p2, time);
    drawFx(ctx, match, time);
    ctx.restore();
    drawHud(ctx, match);
    if (match.phase === 'intro') drawBanner(ctx, match.banner || `ROUND ${match.round}`, match.bannerSub, match.phaseT);
    else if (match.phase === 'fight' && (match.fightT ?? 0) < 0.8 && match.banner === 'FIGHT!') drawBanner(ctx, 'FIGHT!', '', match.fightT ?? 0);
    else if (match.phase === 'roundEnd' || match.phase === 'matchEnd') {
      if (match.phase === 'roundEnd') drawBanner(ctx, match.banner, match.bannerSub, match.phaseT);
    }
    // controls hint
    ctx.textAlign = 'center';
    ctx.font = '15px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('P1: A D W S · F G H      P2: ← → ↑ ↓ · J K L      Esc pause · M mute', 640, 700);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('PAUSED', 640, 330);
    ctx.font = '22px sans-serif';
    ctx.fillText('Esc to resume · R to quit to title', 640, 380);
  }

  function drawMatchEnd(match, time) {
    drawStage(ctx, match.stageId, time);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const winner = match.p1.roundsWon >= 2 ? match.p1 : match.p2;
    ctx.textAlign = 'center';
    ctx.font = 'bold 80px sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#111';
    ctx.strokeText(`${winner.def.name} WINS!`, 640, 260);
    ctx.fillStyle = winner.def.colour;
    ctx.fillText(`${winner.def.name} WINS!`, 640, 260);
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${match.p1.roundsWon} — ${match.p2.roundsWon}  ·  ${match.p1.def.name} vs ${match.p2.def.name}`, 640, 320);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#cfe8ff';
    ctx.fillText('Press R for a rematch · Enter for the title screen', 640, 380);
    const ghost = {
      def: winner.def, x: 640, y: FLOOR_Y + 40, facing: 1, state: 'win',
      stateT: 0, attack: null, flash: 0, walkPhase: 0,
    };
    drawFighter(ctx, ghost, time);
  }

  return {
    draw(state) {
      const { screen, time } = state;
      if (screen === SCREEN_TITLE) drawTitle(time);
      else if (screen === SCREEN_SELECT) drawSelect(state, time);
      else if (screen === SCREEN_STAGE) drawStageSelect(state, time);
      else if (screen === SCREEN_FIGHT) drawFight(state.match, time);
      else if (screen === SCREEN_PAUSED) { drawFight(state.match, time); drawPaused(); }
      else if (screen === SCREEN_MATCH_END) drawMatchEnd(state.match, time);
    },
  };
}
