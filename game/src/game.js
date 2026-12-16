// Casefile: Vanishing Details — a spot-the-difference investigation.
// Two evidence photographs are pinned to the corkboard: Exhibit A, the
// original print, and Exhibit B, the doctored twin. Circle every planted
// change before the clock runs out, keep your credibility seals intact,
// and close all six cases.

import { SW, SH, rng, circle, ellipse, rrect, poly, line, glow, photoFinish } from './art.js';
import { SCENES_A } from './scenes-a.js';
import { SCENES_B } from './scenes-b.js';
import {
  setMuted, isMuted, sfxFound, sfxWrong, sfxHint, sfxPaper, sfxTick,
  sfxCaseClosed, sfxVictory, sfxGameOver, startRain, startWaltz,
} from './audio.js';

const CASES = [...SCENES_A, ...SCENES_B];
const W = 1280;
const H = 720;
const PANELS = [
  { x: 34, y: 122, label: 'EXHIBIT A — the original print' },
  { x: 658, y: 122, label: 'EXHIBIT B — the doctored twin' },
];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

// Offscreen prints: each scene is painted once per frame into these, then
// blitted to its panel (and sampled by the magnifier), so the animation on
// both prints is frame-identical and motion can never be a clue.
const prints = [0, 1].map(() => {
  const cv = document.createElement('canvas');
  cv.width = SW;
  cv.height = SH;
  return cv;
});

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const selfTest = params.has('selftest');

const G = {
  state: 'title', // title | brief | play | clear | over | victory
  paused: false,
  caseIndex: 0,
  found: new Set(),
  score: 0,
  best: Number(localStorage.getItem('casefile-best') || 0),
  streak: 0,
  bestStreak: 0,
  lives: 3,
  hints: 3,
  timeLeft: 0,
  timeTotal: 1,
  hintAt: null, // {x, y, until}
  wrongMarks: [], // {panel, x, y, at}
  floaters: [], // {x, y, text, at, color}
  particles: [],
  mouse: { x: -100, y: -100, down: false },
  cross: { panel: 0, x: SW / 2, y: SH / 2, active: false },
  stateAt: 0,
  lastTickSecond: -1,
  shake: 0,
  totalFound: 0,
  totalWrong: 0,
};

function scene() { return CASES[G.caseIndex]; }

function startCase(i) {
  G.caseIndex = i;
  G.found = new Set();
  G.lives = 3;
  G.streak = 0;
  G.timeTotal = scene().time;
  G.timeLeft = scene().time;
  G.hintAt = null;
  G.wrongMarks = [];
  G.lastTickSecond = -1;
  G.state = 'brief';
  G.stateAt = performance.now();
  sfxPaper();
}

function newGame() {
  G.score = 0;
  G.hints = 3;
  G.bestStreak = 0;
  G.totalFound = 0;
  G.totalWrong = 0;
  startCase(0);
}

function panelAt(mx, my) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (mx >= p.x && mx < p.x + SW && my >= p.y && my < p.y + SH) {
      return { panel: i, x: mx - p.x, y: my - p.y };
    }
  }
  return null;
}

function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 150;
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + Math.random() * 0.5, at: performance.now(), color,
      r: 2 + Math.random() * 3,
    });
  }
}

function floater(x, y, text, color = '#ffd98a') {
  G.floaters.push({ x, y, text, color, at: performance.now() });
}

function accuse(panel, x, y) {
  if (G.state !== 'play' || G.paused) return;
  const diffs = scene().diffs;
  let hit = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 8 && dist < bestDist) { hit = i; bestDist = dist; }
  });
  const px = PANELS[panel].x + x;
  const py = PANELS[panel].y + y;
  if (hit >= 0) {
    G.found.add(hit);
    G.totalFound++;
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gained = 100 + (G.streak - 1) * 25;
    G.score += gained;
    sfxFound(G.streak);
    burst(px, py, '#ffd98a');
    burst(PANELS[1 - panel].x + diffs[hit].x, PANELS[1 - panel].y + diffs[hit].y, '#9fe8b0', 10);
    floater(px, py - 34, `+${gained}${G.streak >= 3 ? `  streak x${G.streak}` : ''}`);
    if (G.hintAt && Math.hypot(G.hintAt.x - diffs[hit].x, G.hintAt.y - diffs[hit].y) < 4) G.hintAt = null;
    if (G.found.size === diffs.length) caseClosed();
  } else {
    G.totalWrong++;
    G.streak = 0;
    G.lives--;
    G.timeLeft = Math.max(0, G.timeLeft - 8);
    G.shake = performance.now();
    G.wrongMarks.push({ panel, x, y, at: performance.now() });
    sfxWrong();
    floater(px, py - 30, 'false accusation  −8s', '#ff9a8a');
    if (G.lives <= 0) gameOver('Your credibility is in tatters, detective.');
  }
}

function caseClosed() {
  const bonus = Math.round(G.timeLeft) * 5;
  G.score += bonus;
  G.hints++;
  G.state = 'clear';
  G.stateAt = performance.now();
  G.clearBonus = bonus;
  sfxCaseClosed();
  if (G.caseIndex === CASES.length - 1) {
    G.state = 'victory';
    sfxVictory();
    saveBest();
  }
}

function gameOver(reason) {
  G.state = 'over';
  G.overReason = reason;
  G.stateAt = performance.now();
  sfxGameOver();
  saveBest();
}

function saveBest() {
  if (G.score > G.best) {
    G.best = G.score;
    localStorage.setItem('casefile-best', String(G.best));
  }
}

function useHint() {
  if (G.state !== 'play' || G.paused || G.hints <= 0) return;
  const left = scene().diffs.filter((_, i) => !G.found.has(i));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  G.hints--;
  G.score = Math.max(0, G.score - 50);
  G.hintAt = { x: d.x, y: d.y, until: performance.now() + 2600 };
  sfxHint();
  floater(W / 2, 108, 'a colleague circles something for you  −50', '#a8dcff');
}

/* ---------------- drawing the board ---------------- */

function drawBoard(t) {
  // wood frame + cork
  const wood = ctx.createLinearGradient(0, 0, W, H);
  wood.addColorStop(0, '#4a3220');
  wood.addColorStop(0.5, '#5d4030');
  wood.addColorStop(1, '#3d2818');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(14, 14, W - 28, H - 28);
  const r = rng(7);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = r() > 0.5 ? 'rgba(60,40,22,0.16)' : 'rgba(210,175,125,0.14)';
    ctx.fillRect(14 + r() * (W - 28), 14 + r() * (H - 28), 2.4, 2.4);
  }
  // red string between corner pins
  const pins = [[52, 52], [W - 52, 52], [W - 52, H - 44], [52, H - 44]];
  ctx.strokeStyle = 'rgba(176,48,48,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pins.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.stroke();
  for (const [x, y] of pins) {
    circle(ctx, x, y, 7, '#b03030');
    circle(ctx, x - 2, y - 2, 2.4, '#ff9a8a');
  }
  void t;
}

function drawHeader() {
  ctx.textBaseline = 'middle';
  // case label plate, sized to its text
  const label = G.state === 'title' ? 'CASEFILE No. 6' : scene().title.toUpperCase();
  ctx.font = 'bold 19px Georgia, serif';
  const plateW = ctx.measureText(label).width + 44;
  rrect(ctx, 34, 26, plateW, 40, 4, '#f2e8d0');
  ctx.fillStyle = '#4a3220';
  ctx.textAlign = 'left';
  ctx.fillText(label, 48, 47);
  circle(ctx, 34 + plateW - 14, 36, 5, '#b03030');
  // score plate
  rrect(ctx, W - 334, 26, 300, 40, 4, '#2c2016');
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE  ${G.score}`, W - 120, 47);
  ctx.fillStyle = '#c9b48a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`best ${G.best}`, W - 48, 47);
  // centre counter
  if (G.state !== 'title') {
    const total = scene().diffs.length;
    const got = G.found.size;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillText(`${got} of ${total} clues found · ${total - got} to go`, W / 2, 40);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    // clue pips
    for (let i = 0; i < total; i++) {
      const x = W / 2 + (i - (total - 1) / 2) * 30;
      if (i < got) {
        circle(ctx, x, 72, 9, '#57b06b');
        ctx.strokeStyle = '#eaffea';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x - 4.5, 72);
        ctx.lineTo(x - 1, 76);
        ctx.lineTo(x + 5, 67);
        ctx.stroke();
      } else {
        circle(ctx, x, 72, 9, 'rgba(30,20,12,0.55)');
        ctx.fillStyle = '#e8dcc0';
        ctx.font = 'bold 12px Georgia, serif';
        ctx.fillText('?', x, 73);
      }
    }
  }
}

function drawHud() {
  if (G.state === 'title') return;
  const y = 92;
  // timer bar
  const frac = Math.max(0, G.timeLeft / G.timeTotal);
  rrect(ctx, 34, y, 520, 16, 8, 'rgba(30,20,12,0.6)');
  const barCol = frac > 0.35 ? '#7ac74f' : frac > 0.16 ? '#e8a13a' : '#d94f3d';
  if (frac > 0) rrect(ctx, 36, y + 2, 516 * frac, 12, 6, barCol);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.ceil(G.timeLeft)}s`, 566, y + 9);
  // credibility seals
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('credibility', 640, y + 9);
  for (let i = 0; i < 3; i++) {
    const x = 738 + i * 34;
    if (i < G.lives) {
      circle(ctx, x, y + 8, 12, '#b03030');
      ctx.strokeStyle = '#e8a0a0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y + 8, 8.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd9d0';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('§', x, y + 9);
      ctx.textAlign = 'left';
    } else {
      circle(ctx, x, y + 8, 12, 'rgba(30,20,12,0.5)');
      ctx.strokeStyle = 'rgba(232,220,192,0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 2);
      ctx.lineTo(x + 6, y + 14);
      ctx.moveTo(x + 6, y + 2);
      ctx.lineTo(x - 6, y + 14);
      ctx.stroke();
    }
  }
  // streak flame
  if (G.streak >= 2) {
    ctx.fillStyle = '#ffb84d';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`streak x${G.streak}`, 852, y + 9);
  }
  // hint / pause / mute buttons
  drawButton(1036, y - 6, 96, 28, `Hint (${G.hints})`, 'hint');
  drawButton(1142, y - 6, 44, 28, G.paused ? '▶' : '❚❚', 'pause');
  drawButton(1194, y - 6, 52, 28, isMuted() ? 'muted' : 'sound', 'mute');
}

const buttons = [];
function drawButton(x, y, w, h, label, id) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rrect(ctx, x, y, w, h, 6, hover ? '#f6ead2' : '#e8dcc0');
  ctx.strokeStyle = '#7a5c38';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  buttons.push({ x, y, w, h, id });
}

function renderPrints(t) {
  for (let v = 0; v < 2; v++) {
    const c = prints[v].getContext('2d');
    c.clearRect(0, 0, SW, SH);
    scene().draw(c, v, t);
    photoFinish(c, 1234);
  }
}

function drawPanels(now, t) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    ctx.save();
    ctx.translate(p.x + SW / 2, p.y + SH / 2);
    ctx.rotate(i === 0 ? -0.004 : 0.004);
    ctx.translate(-SW / 2, -SH / 2);
    // polaroid card
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    rrect(ctx, -8, -8, SW + 16, SH + 52, 4, '#f6f1e4');
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.drawImage(prints[i], 0, 0);
    ctx.strokeStyle = 'rgba(60,40,22,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, SW, SH);
    // caption
    ctx.fillStyle = '#5a4632';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, SW / 2, SH + 26);
    // tape strip
    ctx.save();
    ctx.translate(SW / 2, -12);
    ctx.rotate(i === 0 ? -0.06 : 0.05);
    ctx.fillStyle = 'rgba(240,224,170,0.75)';
    ctx.fillRect(-56, -10, 112, 22);
    ctx.restore();
    // found rings
    scene().diffs.forEach((d, di) => {
      if (!G.found.has(di)) return;
      const pulse = 1 + Math.sin(t * 3 + di) * 0.03;
      ctx.strokeStyle = '#e8a13a';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(d.x, d.y, (d.r + 4) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,246,224,0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(d.x, d.y, (d.r + 9) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      // wax-seal check badge
      const bx = d.x + (d.r + 4) * 0.72;
      const by = d.y - (d.r + 4) * 0.72;
      circle(ctx, bx, by, 11, '#57b06b');
      ctx.strokeStyle = '#eaffea';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.5, by + 4);
      ctx.lineTo(bx + 5.5, by - 4.5);
      ctx.stroke();
    });
    // hint ring
    if (G.hintAt && now < G.hintAt.until) {
      const a = 0.55 + Math.sin(t * 9) * 0.4;
      ctx.strokeStyle = `rgba(120,200,255,${a})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(G.hintAt.x, G.hintAt.y, 40 + Math.sin(t * 9) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // wrong marks
    for (const m of G.wrongMarks) {
      if (m.panel !== i) continue;
      const age = (now - m.at) / 900;
      if (age > 1) continue;
      ctx.strokeStyle = `rgba(217,79,61,${1 - age})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s);
      ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s);
      ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawMagnifier() {
  if (G.state !== 'play' || G.paused) return;
  const hit = panelAt(G.mouse.x, G.mouse.y);
  const useCross = !hit && G.cross.active;
  const src = hit || (useCross ? G.cross : null);
  if (!src) return;
  const cx = PANELS[src.panel].x + src.x;
  const cy = PANELS[src.panel].y + src.y;
  const R = 76;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#f6f1e4';
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.drawImage(
    prints[src.panel],
    src.x - R / zoom, src.y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    cx - R, cy - R, R * 2, R * 2,
  );
  // glass sheen
  const sheen = ctx.createLinearGradient(cx - R, cy - R, cx + R * 0.4, cy + R);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();
  // brass rim + handle
  ctx.strokeStyle = '#8a6a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#d9b45e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 6.5, 0, Math.PI * 2);
  ctx.stroke();
  const ha = Math.PI * 0.25;
  line(ctx, cx + Math.cos(ha) * (R + 4), cy + Math.sin(ha) * (R + 4),
    cx + Math.cos(ha) * (R + 52), cy + Math.sin(ha) * (R + 52), '#5a3a20', 13);
  line(ctx, cx + Math.cos(ha) * (R + 4), cy + Math.sin(ha) * (R + 4),
    cx + Math.cos(ha) * (R + 52), cy + Math.sin(ha) * (R + 52), '#7a4f2a', 7);
  // centre reticle
  ctx.strokeStyle = 'rgba(176,48,48,0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, cx, cy, 1.8, 'rgba(176,48,48,0.9)');
}

function drawClueChips() {
  if (G.state === 'title') return;
  const diffs = scene().diffs;
  const y = 636;
  ctx.font = '14px Georgia, serif';
  let x = 34;
  diffs.forEach((d, i) => {
    const found = G.found.has(i);
    const label = found ? `✓ ${d.label}` : `? clue ${i + 1}`;
    const w = ctx.measureText(label).width + 22;
    if (x + w > W - 34) return;
    rrect(ctx, x, y, w, 26, 13, found ? 'rgba(87,176,107,0.9)' : 'rgba(30,20,12,0.55)');
    ctx.fillStyle = found ? '#0f2c18' : '#c9b48a';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 11, y + 14);
    x += w + 9;
  });
  ctx.fillStyle = 'rgba(242,232,208,0.85)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('click either print to circle a change · arrows + Enter work too · H hint · P pause · M sound',
    W / 2, 692);
}

function drawParticles(now) {
  G.particles = G.particles.filter((p) => now - p.at < p.life * 1000);
  for (const p of G.particles) {
    const age = (now - p.at) / 1000;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 190 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    circle(ctx, x, y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  G.floaters = G.floaters.filter((f) => now - f.at < 1500);
  ctx.textAlign = 'center';
  for (const f of G.floaters) {
    const age = (now - f.at) / 1000;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.5);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 4;
    ctx.fillText(f.text, f.x, f.y - age * 42);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

function paperCard(w, h) {
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = 'rgba(16,10,6,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  rrect(ctx, x, y, w, h, 6, '#f6ead2');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 4);
  ctx.stroke();
  circle(ctx, x + w / 2, y + 4, 8, '#b03030');
  circle(ctx, x + w / 2 - 2.5, y + 1.5, 2.6, '#ff9a8a');
  return { x, y, w, h };
}

function drawTitle(t) {
  // a moody backdrop print behind the card
  G.caseIndex = 0;
  renderPrints(t);
  drawPanels(performance.now(), t);
  const { x, y, w } = paperCard(620, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8c3b34';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('THE  AGENCY  OF  SMALL  DISCREPANCIES  PRESENTS', W / 2, y + 52);
  ctx.fillStyle = '#33241a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('CASEFILE', W / 2, y + 112);
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillStyle = '#7a4a26';
  ctx.fillText('— Vanishing Details —', W / 2, y + 156);
  line(ctx, x + 90, y + 182, x + w - 90, y + 182, '#c9b48a', 2);
  ctx.fillStyle = '#4a3826';
  ctx.font = '18px Georgia, serif';
  const lines = [
    'Six photographs were doctored before they reached your desk.',
    'Pin Exhibit A beside Exhibit B and circle every planted change —',
    'a missing cat, a repainted stripe, a sign that lies.',
    '',
    'Wrong accusations cost credibility and time. Hints cost points.',
    'Streaks of sharp-eyed finds pay handsomely.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y + 216 + i * 27));
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  ctx.fillStyle = `rgba(140,59,52,${pulse})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Click to open Case 1', W / 2, y + 412);
  if (G.best > 0) {
    ctx.fillStyle = '#7a6a4e';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`best score on file: ${G.best}`, W / 2, y + 442);
  }
}

function drawBrief() {
  const { x, y, w } = paperCard(640, 330);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8c3b34';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`CASE ${G.caseIndex + 1} OF ${CASES.length} · ${scene().diffs.length} PLANTED CHANGES · ${scene().time} SECONDS`, W / 2, y + 56);
  ctx.fillStyle = '#33241a';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText(scene().title.replace(/^Case \d+ — /, ''), W / 2, y + 104);
  ctx.fillStyle = '#4a3826';
  ctx.font = 'italic 19px Georgia, serif';
  wrapText(scene().brief, W / 2, y + 150, w - 110, 28);
  ctx.fillStyle = '#8c3b34';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click to examine the prints', W / 2, y + 272);
}

function wrapText(text, cx, y, maxW, lh) {
  const words = text.split(' ');
  let lineText = '';
  let yy = y;
  for (const word of words) {
    const trial = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && lineText) {
      ctx.fillText(lineText, cx, yy);
      yy += lh;
      lineText = word;
    } else lineText = trial;
  }
  if (lineText) ctx.fillText(lineText, cx, yy);
}

function drawStamp(text, color, scale) {
  ctx.save();
  ctx.translate(W / 2, H / 2 - 30);
  ctx.rotate(-0.14);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.font = 'bold 72px Georgia, serif';
  const tw = ctx.measureText(text).width;
  ctx.beginPath();
  ctx.roundRect(-tw / 2 - 34, -58, tw + 68, 116, 10);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-tw / 2 - 24, -48, tw + 48, 96, 7);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, 4);
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawClear(now) {
  const age = (now - G.stateAt) / 1000;
  const scale = age < 0.22 ? 2.4 - (age / 0.22) * 1.4 : 1;
  drawStamp('CASE CLOSED', '#2e6b46', scale);
  if (age > 0.35) {
    const { y } = paperCard(520, 210);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#33241a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`${scene().title.split(' — ')[1]} — solved`, W / 2, y + 58);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#4a3826';
    ctx.fillText(`time bonus +${G.clearBonus} · a fresh hint pinned to the board`, W / 2, y + 94);
    ctx.fillText(`score ${G.score}`, W / 2, y + 126);
    ctx.fillStyle = '#8c3b34';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(G.caseIndex + 1 < CASES.length ? 'Click for the next case' : 'Click to file the report', W / 2, y + 168);
  }
}

function drawEnd(victory) {
  const { y } = paperCard(600, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = victory ? '#2e6b46' : '#8c3b34';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(victory ? 'ALL CASES CLOSED' : 'CASE GOES COLD', W / 2, y + 76);
  ctx.fillStyle = '#4a3826';
  ctx.font = 'italic 19px Georgia, serif';
  wrapText(victory
    ? 'Every doctored print exposed. The Agency of Small Discrepancies salutes your eyes, detective.'
    : (G.overReason || 'The trail went cold.'), W / 2, y + 122, 480, 27);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#33241a';
  const rows = [
    ['final score', G.score],
    ['clues found', `${G.totalFound} of ${CASES.reduce((a, s) => a + s.diffs.length, 0)}`],
    ['false accusations', G.totalWrong],
    ['best streak', `x${G.bestStreak}`],
    ['best score on file', G.best],
  ];
  rows.forEach(([k, val], i) => {
    ctx.textAlign = 'left';
    ctx.fillText(k, W / 2 - 190, y + 196 + i * 34);
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(String(val), W / 2 + 190, y + 196 + i * 34);
    ctx.font = '20px Georgia, serif';
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8c3b34';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click to take the next shift', W / 2, y + 392 - 26);
}

/* ---------------- main loop ---------------- */

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  const t = now / 1000;

  if (G.state === 'play' && !G.paused && !shotMode) {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec !== G.lastTickSecond && sec > 0) {
      G.lastTickSecond = sec;
      sfxTick();
    }
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      gameOver('The clock ran out and the prints were filed away unsolved.');
    }
  }

  buttons.length = 0;
  ctx.save();
  const shakeAge = (now - G.shake) / 1000;
  if (shakeAge < 0.3) {
    ctx.translate(Math.sin(now * 0.09) * 5 * (1 - shakeAge / 0.3), 0);
  }
  drawBoard(t);
  if (G.state === 'title') {
    drawTitle(t);
  } else {
    renderPrints(t);
    drawPanels(now, t);
    drawHeader();
    drawHud();
    drawClueChips();
    if (G.state === 'brief') drawBrief();
    if (G.state === 'clear') drawClear(now);
    if (G.state === 'over') drawEnd(false);
    if (G.state === 'victory') drawEnd(true);
    if (G.paused && G.state === 'play') {
      ctx.fillStyle = 'rgba(16,10,6,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f6ead2';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Investigation paused', W / 2, H / 2 - 16);
      ctx.font = '19px Georgia, serif';
      ctx.fillText('press P or click ❚❚ to resume', W / 2, H / 2 + 28);
    }
  }
  drawParticles(now);
  drawMagnifier();
  ctx.restore();
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width * W,
    y: (e.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  G.mouse.x = p.x;
  G.mouse.y = p.y;
  G.cross.active = false;
});

canvas.addEventListener('mousedown', (e) => {
  const p = toCanvas(e);
  G.mouse.x = p.x;
  G.mouse.y = p.y;
  startRain();
  startWaltz();
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === 'hint') useHint();
      if (b.id === 'pause' && G.state === 'play') G.paused = !G.paused;
      if (b.id === 'mute') setMuted(!isMuted());
      return;
    }
  }
  if (G.state === 'title') { newGame(); return; }
  if (G.state === 'brief') { G.state = 'play'; return; }
  if (G.state === 'clear') {
    if (performance.now() - G.stateAt < 500) return;
    startCase(G.caseIndex + 1);
    return;
  }
  if (G.state === 'over' || G.state === 'victory') {
    if (performance.now() - G.stateAt < 600) return;
    G.state = 'title';
    return;
  }
  if (G.state === 'play') {
    if (G.paused) { G.paused = false; return; }
    const hit = panelAt(p.x, p.y);
    if (hit) accuse(hit.panel, hit.x, hit.y);
  }
});

window.addEventListener('keydown', (e) => {
  startRain();
  startWaltz();
  const k = e.key;
  if (k === 'm' || k === 'M') { setMuted(!isMuted()); return; }
  if (k === 'p' || k === 'P' || k === 'Escape') {
    if (G.state === 'play') G.paused = !G.paused;
    return;
  }
  if (k === 'h' || k === 'H') { useHint(); return; }
  if (G.state === 'title' && (k === 'Enter' || k === ' ')) { newGame(); return; }
  if (G.state === 'brief' && (k === 'Enter' || k === ' ')) { G.state = 'play'; return; }
  if (G.state === 'clear' && (k === 'Enter' || k === ' ')) { startCase(G.caseIndex + 1); return; }
  if ((G.state === 'over' || G.state === 'victory') && (k === 'Enter' || k === ' ')) { G.state = 'title'; return; }
  if (G.state !== 'play' || G.paused) return;
  const step = e.shiftKey ? 26 : 11;
  G.cross.active = true;
  if (k === 'ArrowLeft') G.cross.x = Math.max(6, G.cross.x - step);
  else if (k === 'ArrowRight') G.cross.x = Math.min(SW - 6, G.cross.x + step);
  else if (k === 'ArrowUp') G.cross.y = Math.max(6, G.cross.y - step);
  else if (k === 'ArrowDown') G.cross.y = Math.min(SH - 6, G.cross.y + step);
  else if (k === 'Tab') { G.cross.panel = 1 - G.cross.panel; e.preventDefault(); }
  else if (k === 'Enter' || k === ' ') accuse(G.cross.panel, G.cross.x, G.cross.y);
  else return;
  e.preventDefault();
});

/* ---------------- screenshot poses + self-test ---------------- */

function poseShot() {
  if (!shotMode) return;
  if (shotMode === 'title') { G.state = 'title'; return; }
  newGame();
  if (shotMode === 'play') {
    G.state = 'play';
    G.found = new Set([0, 2]);
    G.score = 225;
    G.streak = 2;
    G.timeLeft = 96;
    G.mouse.x = PANELS[1].x + 524;
    G.mouse.y = PANELS[1].y + 182;
  } else if (shotMode === 'case4') {
    startCase(3);
    G.state = 'play';
    G.found = new Set([0, 2, 4]);
    G.score = 1480;
    G.streak = 3;
    G.timeLeft = 121;
    G.mouse.x = PANELS[0].x + 168;
    G.mouse.y = PANELS[0].y + 300;
  } else if (shotMode === 'clear') {
    startCase(2);
    G.state = 'play';
    G.found = new Set(scene().diffs.map((_, i) => i));
    G.score = 2310;
    G.timeLeft = 74;
    caseClosed();
    G.stateAt = performance.now() - 900;
  }
  G.mouse.x = G.mouse.x < 0 ? W / 2 : G.mouse.x;
}

function runSelfTest() {
  const log = [];
  try {
    newGame();
    log.push(`brief:${G.state}`);
    G.state = 'play';
    // a deliberate false accusation in an empty corner of case 1
    accuse(0, 20, 20);
    log.push(`wrong:lives=${G.lives}`);
    useHint();
    log.push(`hint:left=${G.hints}`);
    for (let ci = 0; ci < CASES.length; ci++) {
      if (ci > 0) { startCase(ci); G.state = 'play'; }
      const diffs = scene().diffs;
      diffs.forEach((d, i) => accuse(i % 2, d.x, d.y));
      log.push(`case${ci + 1}:state=${G.state},found=${G.found.size}/${diffs.length}`);
    }
    log.push(`final:${G.state},score=${G.score},totalFound=${G.totalFound}`);
    log.push('SELFTEST OK');
  } catch (err) {
    log.push(`SELFTEST FAIL ${err && err.message}`);
  }
  document.getElementById('testout').textContent = log.join('\n');
  window.__test = log.join('\n');
}

poseShot();
if (selfTest) runSelfTest();
requestAnimationFrame(frame);
