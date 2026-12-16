// Evidence photographs, cases 4-6: a lighthouse cove, an observatory hill
// and a carnival midway. Same contract as cases 1-3 — variant 0 is the
// original print, variant 1 the doctored twin, animation shared by both.

import { SW, SH, rng, vgrad, circle, ellipse, rrect, poly, line, glow, stars, moon, bird, cat, signText } from './art.js';

/* ---------------- Case 4: The Lighthouse Cove ---------------- */

function drawLighthouse(c, v, t) {
  vgrad(c, 0, 0, SW, SH, [[0, '#1c2a52'], [0.42, '#37507e'], [0.62, '#7a7fae'], [1, '#2c4a6e']]);
  stars(c, 19, 90, 190, 0.75);
  moon(c, 86, 66, 24);
  // sea with moon glitter
  vgrad(c, 0, 272, SW, 172, [[0, '#2e5a86'], [1, '#173a5e']]);
  const sr = rng(31);
  c.strokeStyle = 'rgba(200,225,255,0.35)';
  c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = 284 + sr() * 146;
    const x = (sr() * SW + Math.sin(t * 1.3 + y) * 7 + SW) % SW;
    const w = 12 + sr() * 30;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.stroke();
  }
  ellipse(c, 86, 330, 26, 60, 'rgba(230,238,255,0.13)');
  // rocky point
  poly(c, [[330, 444], [368, 316], [430, 282], [512, 300], [592, 356], [592, 444]], '#2a3049');
  poly(c, [[368, 316], [430, 282], [470, 320], [420, 360], [380, 352]], '#39415e');
  ellipse(c, 392, 398, 44, 12, 'rgba(220,235,255,0.2)');
  ellipse(c, 540, 420, 52, 12, 'rgba(220,235,255,0.16)');
  // lighthouse tower, striped (one stripe recoloured in the twin)
  const tx = 452;
  poly(c, [[tx - 34, 300], [tx - 24, 128], [tx + 24, 128], [tx + 34, 300]], '#e8e2d2');
  const stripeCols = v === 0
    ? ['#b03a32', '#b03a32', '#b03a32']
    : ['#b03a32', '#2e6b8c', '#b03a32'];
  const stripeYs = [[252, 282], [196, 226], [140, 168]];
  stripeYs.forEach(([y1, y2], i) => {
    const wAt = (y) => 24 + (y - 128) / 172 * 10;
    poly(c, [[tx - wAt(y1), y1], [tx + wAt(y1), y1], [tx + wAt(y2), y2], [tx - wAt(y2), y2]], stripeCols[i]);
  });
  rrect(c, tx - 30, 112, 60, 18, 3, '#232a44'); // gallery
  rrect(c, tx - 17, 82, 34, 32, 3, '#ffe9b0'); // lamp room
  c.strokeStyle = '#232a44';
  c.lineWidth = 3.5;
  c.strokeRect(tx - 17, 82, 34, 32);
  poly(c, [[tx - 24, 84], [tx, 56], [tx + 24, 84]], '#8c3b34');
  circle(c, tx, 52, 4.5, '#232a44');
  // rotating beam (identical on both prints)
  const beamA = Math.sin(t * 0.45) * 0.5 + 2.75;
  c.save();
  c.translate(tx, 98);
  c.rotate(beamA);
  const bg = c.createLinearGradient(0, 0, 340, 0);
  bg.addColorStop(0, 'rgba(255,238,180,0.5)');
  bg.addColorStop(1, 'rgba(255,238,180,0)');
  c.fillStyle = bg;
  poly(c, [[0, -7], [340, -46], [340, 46], [0, 7]], bg);
  c.restore();
  glow(c, tx, 98, 40, '255,226,150');
  // keeper's cottage; chimney smoke, window lit (dark in the twin)
  rrect(c, 506, 300, 72, 52, 3, '#d8cbb2');
  poly(c, [[498, 302], [542, 272], [586, 302]], '#6b4a3a');
  rrect(c, 556, 276, 12, 24, 2, '#8a6a52');
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.14 + i / 5) % 1;
    ellipse(c, 562 + ph * 22, 268 - ph * 44, 6 + ph * 13, 5 + ph * 9, `rgba(230,234,248,${0.42 * (1 - ph)})`);
  }
  if (v === 0) {
    vgrad(c, 518, 314, 22, 24, [[0, '#ffe9b0'], [1, '#f0b45e']]);
    glow(c, 529, 326, 26, '255,205,110');
  } else {
    rrect(c, 518, 314, 22, 24, 1, '#2c3350');
  }
  c.strokeStyle = '#6b5638';
  c.lineWidth = 3;
  c.strokeRect(518, 314, 22, 24);
  rrect(c, 550, 318, 18, 34, 2, '#5a4030');
  // fishing boat at anchor; lantern at the stern (gone in the twin),
  // sail furled differently — flag colour swapped
  const bobY = Math.sin(t * 1.6) * 3;
  const boatX = 168, boatY = 352 + bobY;
  poly(c, [[boatX - 74, boatY], [boatX + 78, boatY], [boatX + 52, boatY + 30], [boatX - 48, boatY + 30]], '#7a4a30');
  rrect(c, boatX - 74, boatY - 7, 152, 9, 3, '#96603c');
  line(c, boatX, boatY - 4, boatX, boatY - 118, '#4a3220', 5);
  poly(c, [[boatX + 4, boatY - 112], [boatX + 4, boatY - 14], [boatX + 58, boatY - 14]], '#e8e0cc');
  poly(c, [[boatX - 4, boatY - 100], [boatX - 4, boatY - 14], [boatX - 44, boatY - 14]], '#d8cdb2');
  const flagWave = Math.sin(t * 5) * 3;
  poly(c, [[boatX, boatY - 118], [boatX + 30, boatY - 110 + flagWave], [boatX, boatY - 100]], v === 0 ? '#d95f4a' : '#4a90d9');
  if (v === 0) {
    line(c, boatX - 66, boatY - 6, boatX - 66, boatY - 30, '#4a3220', 3);
    glow(c, boatX - 66, boatY - 36, 30, '255,205,110');
    rrect(c, boatX - 72, boatY - 44, 12, 16, 2, '#3a2c1c');
  }
  ellipse(c, boatX, boatY + 40, 84, 8, 'rgba(10,24,44,0.35)');
  // gulls wheeling (same on both prints); one perched gull differs
  for (let i = 0; i < 4; i++) {
    const gx = 120 + i * 90 + Math.sin(t * 0.7 + i * 2) * 26;
    bird(c, gx, 120 + (i % 2) * 34 + Math.cos(t * 0.9 + i) * 8, 1, t * 8 + i * 3, 'rgba(226,234,250,0.9)');
  }
  if (v === 0) { // gull perched on the mooring post
    line(c, 300, 392, 300, 430, '#3a2c1c', 7);
    ellipse(c, 300, 382, 13, 8, '#e8ecf4');
    circle(c, 311, 374, 5.5, '#e8ecf4');
    poly(c, [[315, 373], [324, 376], [315, 378]], '#e8a13a');
    poly(c, [[288, 380], [276, 374], [286, 388]], '#b9c2d4');
    circle(c, 312, 373, 1.2, '#1c2238');
  } else {
    line(c, 300, 392, 300, 430, '#3a2c1c', 7);
  }
  // buoy bobbing; its stripe is white in the original, black in the twin
  const buoyY = 402 + Math.sin(t * 2.1 + 2) * 4;
  poly(c, [[66, buoyY - 22], [84, buoyY + 12], [48, buoyY + 12]], '#c4453a');
  rrect(c, 55, buoyY - 6, 22, 8, 2, v === 0 ? '#f2ead8' : '#23202b');
  circle(c, 66, buoyY - 26, 4, '#e8a13a');
  ellipse(c, 66, buoyY + 18, 26, 5, 'rgba(10,24,44,0.3)');
}

/* ---------------- Case 5: The Observatory Hill ---------------- */

function drawObservatory(c, v, t) {
  vgrad(c, 0, 0, SW, SH, [[0, '#0c1230'], [0.55, '#1a2450'], [0.8, '#2c3560'], [1, '#1c2447']]);
  stars(c, 43, 210, 320);
  // milky way band
  c.save();
  c.translate(300, 120);
  c.rotate(-0.5);
  const mw = c.createLinearGradient(0, -60, 0, 60);
  mw.addColorStop(0, 'rgba(190,205,255,0)');
  mw.addColorStop(0.5, 'rgba(190,205,255,0.16)');
  mw.addColorStop(1, 'rgba(190,205,255,0)');
  c.fillStyle = mw;
  c.fillRect(-380, -60, 760, 120);
  c.restore();
  // shooting star every few seconds (same on both prints)
  const shotPh = (t % 7) / 7;
  if (shotPh < 0.09) {
    const sx = 120 + shotPh * 2600;
    const sy = 60 + shotPh * 900;
    line(c, sx, sy, sx - 54, sy - 20, 'rgba(255,250,230,0.9)', 2.4);
    glow(c, sx, sy, 16, '255,246,210');
  }
  moon(c, 528, 62, 22);
  // constellation; one star is missing in the twin
  const cons = [[92, 84], [138, 60], [186, 88], [226, 58], [268, 96], [312, 74]];
  c.strokeStyle = 'rgba(190,205,255,0.4)';
  c.lineWidth = 1.4;
  c.beginPath();
  cons.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
  c.stroke();
  cons.forEach(([x, y], i) => {
    if (v === 1 && i === 3) return;
    const tw = 0.75 + Math.sin(t * 3 + i * 1.7) * 0.25;
    glow(c, x, y, 13 * tw, '220,230,255');
    circle(c, x, y, 2.6, '#ffffff');
  });
  // hill
  poly(c, [[0, 444], [0, 356], [160, 302], [360, 288], [592, 340], [592, 444]], '#1a2138');
  poly(c, [[0, 444], [0, 392], [220, 344], [470, 352], [592, 392], [592, 444]], '#141a2e');
  // pine trees; one carries a lantern in the original only
  const pine = (x, y, s) => {
    line(c, x, y, x, y - 16 * s, '#0d1120', 4 * s);
    for (let i = 0; i < 3; i++) {
      const w = (30 - i * 7) * s;
      const ty = y - 14 * s - i * 20 * s;
      poly(c, [[x - w, ty], [x + w, ty], [x, ty - 34 * s]], i % 2 ? '#16283a' : '#1b3049');
    }
  };
  pine(58, 392, 1.15); pine(112, 372, 0.9); pine(516, 384, 1.05); pine(562, 404, 1.25); pine(468, 362, 0.8);
  if (v === 0) {
    line(c, 112, 330, 126, 338, '#0d1120', 2.5);
    glow(c, 128, 348, 26, '255,205,110');
    rrect(c, 122, 340, 12, 15, 2, '#3a2c1c');
  }
  // observatory: drum + dome with slit; telescope angle differs
  rrect(c, 238, 268, 150, 96, 5, '#39415e');
  rrect(c, 238, 268, 150, 14, 5, '#2c3350');
  for (let i = 0; i < 4; i++) {
    const wx = 256 + i * 34;
    if (i === 1 && v === 1) rrect(c, wx, 308, 20, 30, 3, '#1a2138');
    else vgrad(c, wx, 308, 20, 30, [[0, '#ffe9b0'], [1, '#e8a558']]);
    c.strokeStyle = '#1c2447';
    c.lineWidth = 2.5;
    c.strokeRect(wx, 308, 20, 30);
  }
  rrect(c, 296, 322, 34, 42, 3, '#232a44');
  circle(c, 323, 344, 3, '#c8a24e');
  c.fillStyle = '#4a5878';
  c.beginPath();
  c.arc(313, 268, 82, Math.PI, 0);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(20,26,48,0.55)';
  c.lineWidth = 2;
  for (const off of [-52, -26, 26, 52]) {
    c.beginPath();
    c.arc(313, 268, 82, Math.PI, 0);
    c.stroke();
    line(c, 313 + off, 268, 313 + off * 0.55, 268 - Math.sqrt(82 * 82 - off * off) + 4, 'rgba(20,26,48,0.4)', 2);
  }
  // dome slit + telescope poking out
  const slitA = v === 0 ? -0.62 : -0.18;
  c.save();
  c.translate(313, 268);
  c.rotate(slitA);
  rrect(c, -13, -86, 26, 88, 4, '#0c1230');
  c.restore();
  c.save();
  c.translate(313, 252);
  c.rotate(slitA + Math.PI / 2);
  rrect(c, -9, -96, 18, 74, 5, '#c8cfdd');
  rrect(c, -12, -104, 24, 14, 4, '#8c96ac');
  rrect(c, -6, -26, 12, 16, 3, '#5d6a86');
  c.restore();
  // astronomer with a chart by a red lamp (lamp colour doctored)
  const ax = 168, ay = 392;
  circle(c, ax, ay - 52, 10, '#10162e');
  poly(c, [[ax - 16, ay - 56], [ax + 16, ay - 56], [ax + 9, ay - 66], [ax - 9, ay - 66]], '#10162e');
  poly(c, [[ax - 11, ay - 42], [ax + 11, ay - 42], [ax + 14, ay + 8], [ax - 14, ay + 8]], '#141c36');
  rrect(c, ax + 12, ay - 40, 30, 22, 2, '#e8e0cc');
  const chr = rng(61);
  c.fillStyle = '#39415e';
  for (let i = 0; i < 9; i++) circle(c, ax + 16 + chr() * 22, ay - 36 + chr() * 14, 1.3, '#39415e');
  line(c, ax + 20, ay - 16, ax + 20, ay + 4, '#0d1120', 4);
  glow(c, ax + 20, ay + 10, 30, v === 0 ? '255,110,90' : '120,200,255');
  circle(c, ax + 20, ay + 10, 5, v === 0 ? '#ff8a76' : '#a8dcff');
  // path lanterns up the hill; count differs
  const lanterns = v === 0 ? [[428, 392], [470, 408], [512, 424]] : [[428, 392], [512, 424]];
  for (const [lx, ly] of lanterns) {
    line(c, lx, ly, lx, ly - 22, '#0d1120', 3.5);
    glow(c, lx, ly - 28, 24, '255,205,110');
    rrect(c, lx - 6, ly - 35, 12, 14, 2, '#3a2c1c');
  }
  // cat on the observatory step, eyes glowing (same both prints — a decoy)
  cat(c, 272, 366, 0.72, '#0e1226', true);
}

/* ---------------- Case 6: The Carnival Midway ---------------- */

function drawCarnival(c, v, t) {
  vgrad(c, 0, 0, SW, SH, [[0, '#241238'], [0.5, '#3d1e52'], [0.8, '#5c2a5e'], [1, '#33183f']]);
  stars(c, 83, 70, 160, 0.6);
  // ferris wheel, turning slowly (same on both prints);
  // one gondola is empty in the twin, its rider vanished
  const fx = 128, fy = 196, fr2 = 118;
  line(c, fx - 52, 400, fx, fy, '#1c0f2c', 8);
  line(c, fx + 52, 400, fx, fy, '#1c0f2c', 8);
  c.strokeStyle = '#e8b4d8';
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(fx, fy, fr2, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = 'rgba(232,180,216,0.55)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(fx, fy, fr2 - 22, 0, Math.PI * 2);
  c.stroke();
  const gondCols = ['#e85d75', '#f2a03d', '#4ac2b0', '#7a6fd0', '#e8d44d', '#5da8e8', '#e87ab0', '#8fd44d'];
  for (let i = 0; i < 8; i++) {
    const a = t * 0.12 + (i / 8) * Math.PI * 2;
    const gx = fx + Math.cos(a) * fr2;
    const gy = fy + Math.sin(a) * fr2;
    line(c, fx, fy, gx, gy, 'rgba(232,180,216,0.6)', 2);
    // rim bulbs
    const bulbOn = Math.floor(t * 2 + i) % 2 === 0;
    glow(c, gx, gy, 13, bulbOn ? '255,214,130' : '255,150,190');
    // gondola hangs below its pivot
    line(c, gx, gy, gx, gy + 12, '#1c0f2c', 3);
    rrect(c, gx - 15, gy + 12, 30, 19, 6, gondCols[i]);
    rrect(c, gx - 15, gy + 12, 30, 6, 3, 'rgba(255,255,255,0.35)');
    circle(c, gx - 6, gy + 10, 5, '#2c1a3a'); // rider heads
    circle(c, gx + 6, gy + 10, 5, '#3a2447');
  }
  glow(c, fx, fy, 34, '255,214,130');
  circle(c, fx, fy, 9, '#ffe9b0');
  if (v === 0) { // gold star bolted to the hub, gone in the twin
    c.fillStyle = '#e8a13a';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 ? 7 : 16;
      const px = fx + Math.cos(a) * rad;
      const py = fy + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }
  // big top tent; flag on the peak changes shape
  poly(c, [[330, 444], [386, 252], [442, 444]], '#7a2e4a');
  poly(c, [[386, 252], [442, 444], [414, 444], [386, 300]], '#93395a');
  poly(c, [[330, 444], [386, 252], [358, 444]], '#93395a');
  poly(c, [[386, 252], [404, 330], [368, 330]], '#e8dcc8');
  poly(c, [[368, 444], [386, 368], [404, 444]], '#2c1428');
  line(c, 386, 252, 386, 214, '#1c0f2c', 4);
  const fw = Math.sin(t * 4) * 3;
  if (v === 0) poly(c, [[386, 214], [420, 222 + fw], [386, 232]], '#e8d44d');
  else poly(c, [[386, 214], [418, 218 + fw], [404, 224], [418, 230 + fw], [386, 232]], '#4ac2b0');
  // string lights across the midway; one bulb dark in the twin
  const sag = (x) => 128 + Math.sin((x / SW) * Math.PI) * 44;
  c.strokeStyle = 'rgba(20,10,30,0.8)';
  c.lineWidth = 2.4;
  c.beginPath();
  for (let x = 0; x <= SW; x += 16) {
    const y = sag(x) + Math.sin(x * 0.02) * 6;
    if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  const bulbCols = ['255,190,90', '255,120,160', '120,220,200', '170,160,255'];
  for (let i = 0; i < 15; i++) {
    const x = 22 + i * 39;
    const y = sag(x) + Math.sin(x * 0.02) * 6;
    line(c, x, y, x, y + 9, '#1c0f2c', 2);
    if (v === 1 && i === 10) {
      circle(c, x, y + 14, 4.5, '#3a2a4a');
    } else {
      const tw = 0.8 + Math.sin(t * 3 + i * 1.3) * 0.2;
      glow(c, x, y + 14, 17 * tw, bulbCols[i % 4]);
      circle(c, x, y + 14, 4.2, '#fff6e0');
    }
  }
  // prize booth with plush prizes; the big bear is missing in the twin
  rrect(c, 452, 300, 128, 144, 4, '#4a2456');
  for (let i = 0; i < 5; i++) {
    poly(c, [[446 + i * 28, 302], [474 + i * 28, 302], [468 + i * 28, 272], [452 + i * 28, 272]],
      i % 2 ? '#e8dcc8' : '#b03a5e');
  }
  rrect(c, 462, 312, 108, 74, 3, '#2c1838');
  signText(c, 'PRIZES', 516, 292, 17, '#ffd98a');
  const plush = (x, y, s, col) => {
    circle(c, x - 8 * s, y - 12 * s, 5 * s, col);
    circle(c, x + 8 * s, y - 12 * s, 5 * s, col);
    circle(c, x, y - 6 * s, 9 * s, col);
    ellipse(c, x, y + 8 * s, 10 * s, 9 * s, col);
    circle(c, x - 3 * s, y - 7 * s, 1.4 * s, '#241238');
    circle(c, x + 3 * s, y - 7 * s, 1.4 * s, '#241238');
    ellipse(c, x, y - 2 * s, 3.6 * s, 2.6 * s, 'rgba(255,240,220,0.85)');
  };
  plush(484, 344, 0.95, '#c48ac2');
  plush(548, 346, 0.85, '#7ab8d9');
  if (v === 0) plush(516, 340, 1.3, '#d99a6b');
  rrect(c, 456, 388, 120, 12, 3, '#6b3560');
  // balloon seller's bunch; one balloon changed colour
  const balloons = [
    [292, 300, '#e85d75'], [318, 282, '#f2a03d'], [344, 298, '#4ac2b0'],
    [304, 268, '#7a6fd0'], [332, 262, v === 0 ? '#e8d44d' : '#e85d75'],
  ];
  for (const [x, y, col] of balloons) {
    c.strokeStyle = 'rgba(240,230,255,0.55)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(318, 392);
    c.quadraticCurveTo(x + 6, (y + 392) / 2, x, y + 20);
    c.stroke();
    ellipse(c, x, y, 17, 21, col);
    ellipse(c, x - 6, y - 8, 5, 8, 'rgba(255,255,255,0.45)', -0.4);
    poly(c, [[x - 4, y + 20], [x + 4, y + 20], [x, y + 27]], col);
  }
  circle(c, 318, 398, 10, '#1c0f2c');
  poly(c, [[306, 406], [330, 406], [334, 444], [302, 444]], '#241238');
  poly(c, [[304, 390], [332, 390], [324, 378], [312, 378]], '#b03a5e'); // flat cap
  // midway ground + confetti
  vgrad(c, 0, 404, SW, 40, [[0, '#3d2050'], [1, '#28143a']]);
  const cr = rng(97);
  const confCols = ['#e85d75', '#f2a03d', '#4ac2b0', '#e8d44d', '#7a6fd0'];
  for (let i = 0; i < 70; i++) {
    c.save();
    c.translate(cr() * SW, 408 + cr() * 32);
    c.rotate(cr() * 3);
    c.fillStyle = confCols[Math.floor(cr() * confCols.length)];
    c.globalAlpha = 0.75;
    c.fillRect(-3, -1.2, 6, 2.4);
    c.restore();
  }
  c.globalAlpha = 1;
  // popcorn cart; its sign loses a letter in the twin
  rrect(c, 196, 356, 76, 52, 4, '#8c2e4a');
  rrect(c, 202, 322, 64, 36, 3, 'rgba(255,240,214,0.92)');
  const pr = rng(113);
  for (let i = 0; i < 26; i++) circle(c, 208 + pr() * 52, 328 + pr() * 24, 4.5, '#fff3d0');
  c.strokeStyle = '#5c1e32';
  c.lineWidth = 3.5;
  c.strokeRect(202, 322, 64, 36);
  poly(c, [[190, 324], [278, 324], [262, 302], [206, 302]], '#b03a5e');
  signText(c, v === 0 ? 'POPCORN' : 'POPCON', 234, 384, 16, '#ffe9b0');
  circle(c, 212, 416, 11, '#1c0f2c');
  circle(c, 258, 416, 11, '#1c0f2c');
  circle(c, 212, 416, 4, '#c8a24e');
  circle(c, 258, 416, 4, '#c8a24e');
}

export const SCENES_B = [
  {
    id: 'lighthouse',
    title: 'Case 4 — The Lighthouse Cove',
    brief: 'The keeper swears nothing changed that night. The second print tells a different story.',
    time: 180,
    diffs: [
      { x: 452, y: 211, r: 34, label: 'A lighthouse stripe was repainted blue' },
      { x: 529, y: 326, r: 28, label: 'The cottage window has gone dark' },
      { x: 102, y: 316, r: 32, label: 'The boat lantern is missing from the stern' },
      { x: 183, y: 244, r: 32, label: 'The boat flag changed from red to blue' },
      { x: 300, y: 382, r: 30, label: 'The gull on the mooring post is gone' },
      { x: 66, y: 396, r: 28, label: 'The buoy stripe turned black' },
    ],
    draw: drawLighthouse,
  },
  {
    id: 'observatory',
    title: 'Case 5 — The Observatory Hill',
    brief: 'Dr. Vane photographed her hilltop observatory at midnight. Someone edited the heavens.',
    time: 195,
    diffs: [
      { x: 226, y: 58, r: 30, label: 'A star was erased from the constellation' },
      { x: 313, y: 216, r: 52, label: 'The telescope points at a different sky' },
      { x: 290, y: 323, r: 28, label: 'One observatory window is dark' },
      { x: 128, y: 348, r: 28, label: 'The lantern in the pine tree is missing' },
      { x: 188, y: 402, r: 30, label: 'The chart lamp burns blue, not red' },
      { x: 470, y: 380, r: 28, label: 'A path lantern has vanished' },
    ],
    draw: drawObservatory,
  },
  {
    id: 'carnival',
    title: 'Case 6 — The Carnival Midway',
    brief: 'Closing night at the fair. The final print is riddled with quiet little lies.',
    time: 210,
    diffs: [
      { x: 386, y: 223, r: 34, label: 'The big-top flag changed shape and colour' },
      { x: 412, y: 168, r: 30, label: 'One string-light bulb is dark' },
      { x: 516, y: 340, r: 36, label: 'The big prize bear is missing' },
      { x: 332, y: 262, r: 32, label: 'A balloon changed from yellow to pink' },
      { x: 234, y: 384, r: 36, label: 'The popcorn sign lost a letter' },
      { x: 128, y: 196, r: 30, label: 'The gold star at the wheel hub is missing' },
    ],
    draw: drawCarnival,
  },
];
