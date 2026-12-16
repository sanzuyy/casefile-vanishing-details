// Evidence photographs, cases 1-3. Each scene paints itself twice: variant 0
// is the original print, variant 1 the doctored twin. The planted changes
// are listed in `diffs` (scene-space centre + radius + the clue's name).
// Animation (rain, steam, blinking lamps) runs identically on both prints,
// driven by the shared clock `t`, so motion itself is never a clue.

import { SW, SH, rng, vgrad, circle, ellipse, rrect, poly, line, glow, stars, moon, bird, cat, signText } from './art.js';

/* ---------------- Case 1: The Rainy Bookshop ---------------- */

function drawBookshop(c, v, t) {
  vgrad(c, 0, 0, SW, SH, [[0, '#2b3550'], [0.55, '#3d4666'], [1, '#232838']]);
  // neighbouring rooftops
  poly(c, [[0, 120], [70, 84], [150, 120], [150, 444], [0, 444]], '#1d2338');
  poly(c, [[452, 128], [524, 90], [592, 128], [592, 444], [452, 444]], '#1a2033');
  // shop facade
  rrect(c, 128, 96, 336, 348, 6, '#4a3226');
  rrect(c, 128, 96, 336, 348, 6, 'rgba(255,190,120,0.05)');
  poly(c, [[112, 100], [296, 40], [480, 100]], '#33221a');
  rrect(c, 150, 108, 292, 44, 5, '#2e1f16');
  signText(c, 'THE  DUSTY  PAGE', 296, 131, 27, '#f2c879');
  // big window with warm interior
  vgrad(c, 152, 168, 200, 196, [[0, '#ffdf9e'], [0.6, '#f7b96a'], [1, '#d98a44']]);
  c.strokeStyle = '#2e1f16';
  c.lineWidth = 7;
  c.strokeRect(152, 168, 200, 196);
  line(c, 252, 168, 252, 364, '#2e1f16', 5);
  line(c, 152, 266, 352, 266, '#2e1f16', 5);
  // bookshelves inside
  const r = rng(41);
  const bookCols = ['#8c3b34', '#33526b', '#5d7247', '#a9713a', '#6b4a7a', '#946b2d'];
  for (const shelfY of [206, 252, 344]) {
    for (let x = 160; x < 344; x += 13) {
      if (x > 240 && x < 262) continue;
      const h = 26 + r() * 12;
      rrect(c, x, shelfY - h + 30, 10, h, 1.5, bookCols[Math.floor(r() * bookCols.length)]);
    }
    line(c, 156, shelfY + 32, 348, shelfY + 32, '#7a4a26', 4);
  }
  // hanging lamp inside window
  line(c, 202, 168, 202, 196, '#5a3a20', 2.5);
  poly(c, [[184, 214], [220, 214], [208, 194], [196, 194]], '#7a3b2e');
  glow(c, 202, 220, 34, '255,205,110');
  // the shop cat asleep on the sill (missing in the twin)
  if (v === 0) cat(c, 306, 362, 0.92, '#2c2430');
  // door with glass pane + OPEN/CLOSED sign
  rrect(c, 372, 196, 76, 248, 4, '#3a281c');
  vgrad(c, 382, 208, 56, 96, [[0, '#ffe3a8'], [1, '#e8a558']]);
  c.strokeStyle = '#241811';
  c.lineWidth = 4;
  c.strokeRect(382, 208, 56, 96);
  const sway = Math.sin(t * 1.4) * 0.05;
  c.save();
  c.translate(410, 232);
  c.rotate(sway);
  rrect(c, -30, -13, 60, 26, 3, '#f6ead2');
  signText(c, v === 0 ? 'OPEN' : 'SHUT', 0, 1, 15, v === 0 ? '#2e6b46' : '#9c3830');
  c.restore();
  circle(c, 438, 330, 4.5, '#d9a84e');
  // wall lantern by the door (lit only in the original)
  line(c, 470, 168, 470, 184, '#191d2c', 3);
  rrect(c, 458, 184, 24, 32, 3, '#22283e');
  if (v === 0) glow(c, 470, 200, 52, '255,196,96');
  else rrect(c, 463, 189, 14, 22, 2, '#39415e');
  // street clock on the right building (hands move in the twin)
  line(c, 524, 128, 524, 156, '#12172a', 5);
  circle(c, 524, 182, 27, '#101426');
  circle(c, 524, 182, 23, '#f2e8d0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(c, 524 + Math.sin(a) * 18.5, 182 - Math.cos(a) * 18.5, 1.6, '#3a3226');
  }
  const hourA = (v === 0 ? 7.1 : 4.4) / 12 * Math.PI * 2;
  const minA = (v === 0 ? 6 : 52) / 60 * Math.PI * 2;
  line(c, 524, 182, 524 + Math.sin(hourA) * 12, 182 - Math.cos(hourA) * 12, '#2c2620', 3.4);
  line(c, 524, 182, 524 + Math.sin(minA) * 18, 182 - Math.cos(minA) * 18, '#2c2620', 2.4);
  circle(c, 524, 182, 2.6, '#8c3b34');
  // pavement + puddle reflections
  vgrad(c, 0, 392, SW, 52, [[0, '#2c3247'], [1, '#1c2130']]);
  ellipse(c, 250, 418, 120, 10, 'rgba(247,185,106,0.28)');
  ellipse(c, 470, 428, 70, 7, 'rgba(180,200,255,0.18)');
  // passer-by with umbrella (red in the original, teal in the twin)
  const ux = 96, uy = 330;
  poly(c, [[ux - 52, uy], [ux, uy - 40], [ux + 52, uy]], v === 0 ? '#b03a32' : '#2e7d7b');
  poly(c, [[ux - 52, uy], [ux - 26, uy - 22], [ux, uy]], 'rgba(0,0,0,0.16)');
  line(c, ux, uy - 40, ux, uy + 46, '#151a2c', 3.5);
  circle(c, ux + 2, uy + 16, 10, '#151a2c');
  poly(c, [[ux - 9, uy + 24], [ux + 13, uy + 24], [ux + 17, uy + 78], [ux - 13, uy + 78]], '#1b2136');
  line(c, ux - 4, uy + 78, ux - 10, uy + 102, '#12172a', 6);
  line(c, ux + 8, uy + 78, ux + 16, uy + 102, '#12172a', 6);
  // rain
  const rr = rng(97);
  c.strokeStyle = 'rgba(190,210,255,0.4)';
  c.lineWidth = 1.4;
  c.beginPath();
  for (let i = 0; i < 110; i++) {
    const x = (rr() * (SW + 60) + t * 130) % (SW + 60) - 30;
    const y = (rr() * SH + t * 520) % SH;
    c.moveTo(x, y);
    c.lineTo(x - 4, y + 13);
  }
  c.stroke();
}

/* ---------------- Case 2: The Night Train ---------------- */

function drawTrain(c, v, t) {
  vgrad(c, 0, 0, SW, SH, [[0, '#101736'], [0.5, '#1d2750'], [0.78, '#2c3358'], [1, '#1a1f3a']]);
  stars(c, 7, 130, 250);
  moon(c, 500, 74, 30, v === 1); // full moon doctored into a crescent
  // distant hills + signal gantry
  poly(c, [[0, 268], [140, 214], [300, 258], [450, 208], [592, 252], [592, 444], [0, 444]], '#161d3d');
  line(c, 66, 150, 66, 300, '#0d1226', 7);
  line(c, 66, 158, 210, 158, '#0d1226', 6);
  circle(c, 196, 176, 9, '#0d1226');
  const sigOn = Math.floor(t * 1.2) % 2 === 0;
  glow(c, 196, 172, 20, sigOn ? '255,90,80' : '120,40,40');
  circle(c, 196, 172, 4.5, sigOn ? '#ff6b5e' : '#7a2e28');
  circle(c, 196, 186, 4.5, sigOn ? '#2e5c3a' : '#57d977');
  // the train
  rrect(c, 118, 238, 474, 104, 14, '#27335c');
  rrect(c, 118, 238, 474, 26, 12, '#31406e');
  rrect(c, 118, 322, 474, 8, 3, '#c8a24e');
  for (let i = 0; i < 6; i++) {
    const wx = 140 + i * 74;
    vgrad(c, wx, 278, 54, 40, [[0, '#ffe9b0'], [1, '#f0b45e']]);
    c.strokeStyle = '#141b38';
    c.lineWidth = 3.5;
    c.strokeRect(wx, 278, 54, 40);
    if (i === 2) { // a passenger silhouette
      circle(c, wx + 27, 300, 9, 'rgba(40,30,40,0.85)');
      ellipse(c, wx + 27, 322, 13, 9, 'rgba(40,30,40,0.85)');
    }
    if (i === 4) { // reading lamp glow
      glow(c, wx + 16, 292, 18, '255,214,130');
    }
  }
  // locomotive nose + headlamp
  poly(c, [[118, 252], [66, 292], [66, 342], [118, 342]], '#1f2a4e');
  glow(c, 72, 318, 44, '255,226,150');
  circle(c, 70, 318, 7, '#fff3c4');
  // steam puffs drifting (same on both prints)
  for (let i = 0; i < 7; i++) {
    const ph = (t * 0.16 + i / 7) % 1;
    const sx = 150 + ph * 190;
    const sy = 226 - ph * 74;
    ellipse(c, sx, sy, 16 + ph * 34, 11 + ph * 20, `rgba(220,228,248,${0.34 * (1 - ph)})`);
  }
  // platform
  vgrad(c, 0, 342, SW, 102, [[0, '#3a3f58'], [1, '#23273e']]);
  line(c, 0, 356, SW, 356, '#c8a24e', 3, [16, 12]);
  const pr = rng(23);
  c.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 60; i++) c.fillRect(pr() * SW, 362 + pr() * 74, 22, 2.5);
  // platform sign (number altered in the twin)
  line(c, 300, 120, 300, 238, '#0d1226', 6);
  line(c, 392, 120, 392, 238, '#0d1226', 6);
  rrect(c, 246, 108, 200, 46, 6, '#f2e8d0');
  c.strokeStyle = '#27335c';
  c.lineWidth = 4;
  c.strokeRect(246, 108, 200, 46);
  signText(c, v === 0 ? 'PLATFORM 2' : 'PLATFORM 3', 346, 132, 26, '#27335c');
  // two platform lamps; the right one is dark in the twin
  for (const [lx, lit] of [[120, true], [512, v === 0]]) {
    line(c, lx, 196, lx, 352, '#0d1226', 5);
    poly(c, [[lx - 15, 196], [lx + 15, 196], [lx + 8, 178], [lx - 8, 178]], '#141b38');
    if (lit) glow(c, lx, 202, 56, '255,205,110');
    else circle(c, lx, 202, 7, '#2c3358');
  }
  // bench, suitcase (gone in the twin), pigeons
  rrect(c, 196, 380, 128, 9, 3, '#5a3d24');
  rrect(c, 196, 362, 128, 8, 3, '#6b4a2c');
  line(c, 206, 389, 206, 412, '#3a2818', 5);
  line(c, 314, 389, 314, 412, '#3a2818', 5);
  if (v === 0) {
    rrect(c, 338, 374, 46, 38, 6, '#8c5a30');
    rrect(c, 338, 388, 46, 6, 2, '#6b4222');
    c.strokeStyle = '#4a2e16';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(361, 374, 11, Math.PI, 0);
    c.stroke();
    rrect(c, 352, 398, 18, 10, 2, '#c8a24e');
  }
  const pigeons = v === 0 ? [[452, 404], [486, 416], [420, 420]] : [[452, 404], [420, 420]];
  for (const [px, py] of pigeons) {
    const bob = Math.sin(t * 6 + px) * 1.6;
    ellipse(c, px, py, 11, 7.5, '#7d86a8');
    circle(c, px + 10, py - 6 + bob, 4.6, '#5d6a92');
    poly(c, [[px - 10, py - 2], [px - 20, py - 7], [px - 18, py + 3]], '#5d6a92');
    circle(c, px + 11.5, py - 7 + bob, 1.1, '#14182c');
  }
  // travel poster on a board (star missing in the twin)
  rrect(c, 36, 356, 62, 80, 3, '#10162e');
  vgrad(c, 41, 361, 52, 70, [[0, '#31406e'], [1, '#7a4a6b']]);
  circle(c, 67, 386, 13, '#f2c879');
  poly(c, [[41, 431], [60, 402], [76, 420], [88, 406], [93, 431]], '#1d2750');
  if (v === 0) {
    c.fillStyle = '#ffe9b0';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 ? 3.4 : 8;
      const px = 82 + Math.cos(a) * rad;
      const py = 374 + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }
}

/* ---------------- Case 3: The Bakery at Dawn ---------------- */

function drawBakery(c, v, t) {
  vgrad(c, 0, 0, SW, SH, [[0, '#f7c98b'], [0.45, '#f9dcb0'], [0.75, '#e8b07e'], [1, '#c98d5e']]);
  // rising sun + birds
  glow(c, 84, 96, 120, '255,190,100');
  circle(c, 84, 96, 34, '#fff0c0');
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 137 + t * 22) % (SW + 80)) - 40;
    bird(c, bx, 52 + (i % 3) * 26, 0.9, t * 7 + i * 2, 'rgba(90,60,50,0.75)');
  }
  // rooftops behind
  poly(c, [[0, 210], [90, 150], [190, 210], [190, 444], [0, 444]], '#b97e56');
  poly(c, [[420, 216], [510, 156], [592, 216], [592, 444], [420, 444]], '#a96f4b');
  // chimney smoke (same on both prints)
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.13 + i / 6) % 1;
    ellipse(c, 512 + ph * 36, 150 - ph * 66, 9 + ph * 20, 7 + ph * 13, `rgba(255,244,226,${0.5 * (1 - ph)})`);
  }
  rrect(c, 498, 146, 26, 44, 2, '#8a5a3c');
  // bakery building
  rrect(c, 158, 176, 284, 268, 6, '#f3e2c4');
  poly(c, [[140, 182], [300, 108], [460, 182]], '#9c4a38');
  poly(c, [[140, 182], [300, 108], [460, 182], [442, 182], [300, 124], [158, 182]], 'rgba(0,0,0,0.14)');
  rrect(c, 196, 150, 208, 40, 6, '#7a3b2e');
  signText(c, 'GOLDEN  CRUST', 300, 171, 26, '#ffe9b0');
  // striped awning (stripe colour doctored)
  for (let i = 0; i < 8; i++) {
    const ax = 168 + i * 33;
    const colA = i % 2 === 0 ? '#b03a32' : '#f6ead2';
    const colB = i % 2 === 0 ? '#2e6b46' : '#f6ead2';
    poly(c, [[ax, 216], [ax + 33, 216], [ax + 38, 252], [ax - 5, 252]], v === 0 ? colA : colB);
    ellipse(c, ax + 16.5, 252, 16.5, 7, v === 0 ? colA : colB);
  }
  // display window with bread shelves
  vgrad(c, 176, 262, 180, 118, [[0, '#fff3d6'], [1, '#f3cf96']]);
  c.strokeStyle = '#7a4a26';
  c.lineWidth = 6;
  c.strokeRect(176, 262, 180, 118);
  const loaf = (x, y, s, col = '#d99a4e') => {
    ellipse(c, x, y, 17 * s, 10 * s, col);
    line(c, x - 8 * s, y - 6 * s, x - 3 * s, y - 1 * s, 'rgba(122,74,38,0.7)', 2);
    line(c, x - 1 * s, y - 7 * s, x + 4 * s, y - 2 * s, 'rgba(122,74,38,0.7)', 2);
  };
  loaf(208, 296, 1); loaf(248, 296, 1.1); loaf(292, 296, 0.95);
  if (v === 0) loaf(330, 296, 1.05); // this loaf is missing in the twin
  line(c, 182, 310, 350, 310, '#a9713a', 4);
  // croissant pile: five in the original, three in the twin
  const croissant = (x, y) => {
    c.strokeStyle = '#c47f36';
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y, 11, Math.PI * 0.15, Math.PI * 0.95);
    c.stroke();
    c.strokeStyle = '#e0a558';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y - 2, 11, Math.PI * 0.3, Math.PI * 0.8);
    c.stroke();
  };
  const pile = v === 0
    ? [[206, 352], [240, 356], [274, 352], [308, 356], [223, 336]]
    : [[206, 352], [274, 352], [308, 356]];
  for (const [x, y] of pile) croissant(x, y);
  line(c, 182, 368, 350, 368, '#a9713a', 4);
  // door + hanging sign (pretzel becomes a wheat sheaf)
  rrect(c, 372, 262, 58, 182, 4, '#7a4a26');
  vgrad(c, 380, 272, 42, 74, [[0, '#fff3d6'], [1, '#eebd84']]);
  c.strokeStyle = '#5a3a20';
  c.lineWidth = 3.5;
  c.strokeRect(380, 272, 42, 74);
  circle(c, 420, 368, 4, '#d9a84e');
  line(c, 452, 216, 452, 240, '#4a2e16', 3.5);
  line(c, 452, 240, 488, 240, '#4a2e16', 3.5);
  const swing = Math.sin(t * 1.1) * 0.045;
  c.save();
  c.translate(488, 240);
  c.rotate(swing);
  line(c, 0, 0, 0, 12, '#4a2e16', 2.5);
  circle(c, 0, 38, 27, '#f6ead2');
  c.strokeStyle = '#7a4a26';
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(0, 38, 27, 0, Math.PI * 2);
  c.stroke();
  if (v === 0) { // pretzel
    c.strokeStyle = '#b97a34';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, 40, 13, 0, Math.PI * 2);
    c.stroke();
    line(c, -10, 30, 10, 50, '#b97a34', 5.5);
    line(c, 10, 30, -10, 50, '#b97a34', 5.5);
    circle(c, -5, 33, 1.6, '#fff6e0');
    circle(c, 6, 44, 1.6, '#fff6e0');
  } else { // wheat sheaf
    line(c, 0, 58, 0, 24, '#c49a3a', 3.5);
    for (let i = 0; i < 4; i++) {
      const gy = 30 + i * 7;
      ellipse(c, -7, gy, 7, 3.6, '#e0b558', -0.6);
      ellipse(c, 7, gy, 7, 3.6, '#e0b558', 0.6);
    }
    ellipse(c, 0, 22, 4, 8, '#e8c268');
  }
  c.restore();
  // cobbled street
  vgrad(c, 0, 396, SW, 48, [[0, '#a97a52'], [1, '#7d5838']]);
  const cr = rng(53);
  c.strokeStyle = 'rgba(60,38,22,0.35)';
  c.lineWidth = 1.6;
  for (let i = 0; i < 42; i++) {
    c.beginPath();
    c.ellipse(cr() * SW, 404 + cr() * 34, 16 + cr() * 14, 5, 0, 0, Math.PI * 2);
    c.stroke();
  }
  // bicycle with flower basket (flowers change colour)
  const bx = 96, by = 404;
  c.strokeStyle = '#33302e';
  c.lineWidth = 3.2;
  for (const wx of [bx - 34, bx + 36]) {
    c.beginPath();
    c.arc(wx, by, 21, 0, Math.PI * 2);
    c.stroke();
    circle(c, wx, by, 3, '#33302e');
  }
  line(c, bx - 34, by, bx - 2, by - 30, '#8c3b34', 4);
  line(c, bx - 2, by - 30, bx + 30, by - 34, '#8c3b34', 4);
  line(c, bx + 30, by - 34, bx + 36, by, '#8c3b34', 4);
  line(c, bx - 2, by - 30, bx + 4, by - 2, '#8c3b34', 4);
  line(c, bx + 4, by - 2, bx - 34, by, '#8c3b34', 3.4);
  line(c, bx + 30, by - 34, bx + 36, by - 46, '#33302e', 3.4);
  line(c, bx + 28, by - 48, bx + 44, by - 44, '#33302e', 3.4);
  rrect(c, bx - 14, by - 40, 20, 7, 3, '#5a3a20');
  poly(c, [[bx + 38, by - 34], [bx + 66, by - 34], [bx + 61, by - 12], [bx + 43, by - 12]], '#a9713a');
  const flowerCol = v === 0 ? '#d95f7a' : '#7a6fd0';
  for (const [fx, fy] of [[44, -40], [54, -44], [62, -38], [50, -34]]) {
    circle(c, bx + fx, by + fy, 5.5, flowerCol);
    circle(c, bx + fx, by + fy, 2, '#ffe9b0');
  }
  ellipse(c, bx + 40, by - 32, 7, 3.4, '#5d7247', -0.5);
  ellipse(c, bx + 64, by - 30, 7, 3.4, '#5d7247', 0.5);
  // cat on the bakery step (gone in the twin)
  rrect(c, 364, 434, 74, 10, 2, '#8a5a3c');
  if (v === 0) cat(c, 398, 434, 0.78, '#4a3548');
  // flower boxes under the window
  rrect(c, 182, 384, 168, 14, 3, '#7a4a26');
  const fr = rng(71);
  for (let x = 192; x < 344; x += 16) {
    circle(c, x, 382 - fr() * 4, 5, ['#d95f7a', '#e8a13a', '#c45a8c'][Math.floor(fr() * 3)]);
    ellipse(c, x + 5, 386, 6, 3, '#5d7247', 0.4);
  }
}

export const SCENES_A = [
  {
    id: 'bookshop',
    title: 'Case 1 — The Rainy Bookshop',
    brief: 'Two prints of the Dusty Page, taken minutes apart. Someone has been at the second one with a scalpel and paste.',
    time: 150,
    diffs: [
      { x: 306, y: 336, r: 34, label: 'The shop cat has vanished from the sill' },
      { x: 96, y: 312, r: 40, label: 'The umbrella changed from red to teal' },
      { x: 410, y: 232, r: 34, label: 'The door sign now reads SHUT' },
      { x: 470, y: 200, r: 32, label: 'The wall lantern has gone dark' },
      { x: 524, y: 182, r: 32, label: 'The street clock tells a different hour' },
    ],
    draw: drawBookshop,
  },
  {
    id: 'train',
    title: 'Case 2 — The Night Train',
    brief: 'The 11:47 to the coast, photographed from the footbridge. The twin print disagrees about the details.',
    time: 165,
    diffs: [
      { x: 500, y: 74, r: 38, label: 'The full moon was pared to a crescent' },
      { x: 346, y: 131, r: 44, label: 'The sign now says Platform 3' },
      { x: 512, y: 202, r: 36, label: 'The far platform lamp is unlit' },
      { x: 361, y: 392, r: 34, label: 'A suitcase is missing by the bench' },
      { x: 486, y: 410, r: 30, label: 'One pigeon has flown the scene' },
      { x: 82, y: 374, r: 26, label: 'The star was scraped off the poster' },
    ],
    draw: drawTrain,
  },
  {
    id: 'bakery',
    title: 'Case 3 — The Bakery at Dawn',
    brief: 'First light on the Golden Crust. A warm scene, but the second print has been tampered with.',
    time: 165,
    diffs: [
      { x: 300, y: 234, r: 52, label: 'The awning stripes turned green' },
      { x: 240, y: 348, r: 38, label: 'Two croissants are missing from the pile' },
      { x: 488, y: 278, r: 34, label: 'The pretzel sign became a wheat sheaf' },
      { x: 148, y: 362, r: 34, label: 'The basket flowers changed colour' },
      { x: 398, y: 410, r: 32, label: 'The cat on the step is gone' },
      { x: 330, y: 296, r: 28, label: 'A loaf is missing from the top shelf' },
    ],
    draw: drawBakery,
  },
];
