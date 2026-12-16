// Shared painter's kit for the evidence photographs. Every scene is drawn
// with flat shapes, soft gradients and a little grain so the two prints read
// as moody photographs rather than diagrams. Scene space is 592 x 444.

export const SW = 592;
export const SH = 444;

// Deterministic pseudo-random from a seed, so both prints share the same
// stars, rain streaks and cobblestones — only the planted clues may differ.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function vgrad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

export function circle(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fill();
}

export function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

export function poly(c, pts, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fill();
}

export function line(c, x1, y1, x2, y2, stroke, width = 2, dash = null) {
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.setLineDash(dash || []);
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.setLineDash([]);
}

// Warm lamp glow: a radial halo plus a bright core.
export function glow(c, x, y, r, color = '255,196,96', core = '#ffe9b0') {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color},0.85)`);
  g.addColorStop(0.35, `rgba(${color},0.32)`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  circle(c, x, y, Math.max(2.5, r * 0.09), core);
}

export function stars(c, seed, count, ymax = 300, alpha = 0.9) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * SW;
    const y = r() * ymax;
    const rad = 0.6 + r() * 1.5;
    c.fillStyle = `rgba(255,248,220,${(0.35 + r() * 0.65) * alpha})`;
    c.beginPath();
    c.arc(x, y, rad, 0, Math.PI * 2);
    c.fill();
  }
}

export function moon(c, x, y, r, crescent = false) {
  glow(c, x, y, r * 3.1, '220,228,255', '#f4f6ff');
  circle(c, x, y, r, '#eef1ff');
  circle(c, x - r * 0.32, y - r * 0.18, r * 0.16, 'rgba(190,198,225,0.8)');
  circle(c, x + r * 0.28, y + r * 0.34, r * 0.12, 'rgba(190,198,225,0.7)');
  if (crescent) circle(c, x + r * 0.55, y - r * 0.3, r * 0.88, 'rgba(24,30,58,0.92)');
}

// A little bird silhouette, wings up or down by phase.
export function bird(c, x, y, s, flap, color = 'rgba(20,22,38,0.9)') {
  const lift = Math.sin(flap) * 5 * s;
  c.strokeStyle = color;
  c.lineWidth = 2.2 * s;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 9 * s, y - lift);
  c.quadraticCurveTo(x - 3 * s, y + 2 * s, x, y);
  c.quadraticCurveTo(x + 3 * s, y + 2 * s, x + 9 * s, y - lift);
  c.stroke();
}

// Cat silhouette sitting, tail curled; eyeGlow adds two amber eyes.
export function cat(c, x, y, s, color = '#23202b', eyeGlow = false) {
  c.fillStyle = color;
  c.beginPath(); // haunch + back
  c.ellipse(x, y - 10 * s, 15 * s, 13 * s, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath(); // chest
  c.ellipse(x + 9 * s, y - 20 * s, 9 * s, 15 * s, -0.25, 0, Math.PI * 2);
  c.fill();
  circle(c, x + 13 * s, y - 36 * s, 8.5 * s, color); // head
  poly(c, [[x + 6 * s, y - 42 * s], [x + 8 * s, y - 51 * s], [x + 12 * s, y - 43 * s]], color);
  poly(c, [[x + 15 * s, y - 44 * s], [x + 19 * s, y - 52 * s], [x + 21 * s, y - 42 * s]], color);
  c.strokeStyle = color; // tail curling round the paws
  c.lineWidth = 4.5 * s;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 13 * s, y - 6 * s);
  c.quadraticCurveTo(x - 20 * s, y + 2 * s, x - 4 * s, y + 2 * s);
  c.quadraticCurveTo(x + 8 * s, y + 2 * s, x + 15 * s, y - 2 * s);
  c.stroke();
  rrect(c, x + 12 * s, y - 14 * s, 4.5 * s, 15 * s, 2 * s, color); // front leg
  if (eyeGlow) {
    circle(c, x + 10.5 * s, y - 37 * s, 1.5 * s, '#ffb84d');
    circle(c, x + 16 * s, y - 37 * s, 1.5 * s, '#ffb84d');
  }
}

// Paper grain + vignette over a finished print, identical for both panels.
export function photoFinish(c, seed) {
  const r = rng(seed);
  c.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 260; i++) c.fillRect(r() * SW, r() * SH, 1.4, 1.4);
  c.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 200; i++) c.fillRect(r() * SW, r() * SH, 1.4, 1.4);
  const g = c.createRadialGradient(SW / 2, SH / 2, SH * 0.42, SW / 2, SH / 2, SH * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,4,0.34)');
  c.fillStyle = g;
  c.fillRect(0, 0, SW, SH);
}

// Hand-lettered sign text with a slight wobble, like painted shop lettering.
export function signText(c, text, x, y, size, color, align = 'center', font = 'Georgia') {
  c.fillStyle = color;
  c.font = `bold ${size}px ${font}, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
