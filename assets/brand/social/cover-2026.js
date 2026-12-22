// Instagram cover for the lab's 2026 year in review (1080x1350).
// Regenerate: node assets/brand/social/cover-2026.js [out.png]
const sharp = require('sharp');
const fs = require('fs');
const W = 1080, H = 1350, OUT = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : require('path').join(__dirname, 'cover-2026-1080x1350.png'), PROBE = !!process.env.PROBE, RDX = -13, RDY = -5, PCX = 540, PCY = 612, PR = 196;
const C = { ink: '#161616', cream: '#f6f1e4', yellow: '#ffc83d', blue: '#3c81f7', mint: '#5fd3b0', coral: '#ff6b4a', grey: '#9aa0a6' };
let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// wobbly hand-drawn polyline/polygon
function wob(pts, closed = false, j = 0.9) {
  const out = [];
  const seg = (a, b) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 18)); for (let i = 0; i < n; i++) { const t = i / n; out.push([a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * j, a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * j]); } };
  for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1]);
  if (closed) seg(pts[pts.length - 1], pts[0]); else out.push(pts[pts.length - 1]);
  return 'M' + out.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + (closed ? ' Z' : '');
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const line = (d, w = 7, col = C.ink, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const shape = (d, fill, w = 7) => `<path d="${d}" fill="${fill}" stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;

// 1. World models: maze tile with a planned path
function maze(x, y, s) {
  const c = s / 5; let g = '';
  g += shape(wob(rect(x, y, s, s), true), C.blue, 8);
  const walls = [[[1, 0], [1, 2]], [[1, 3], [1, 5]], [[2, 1], [4, 1]], [[3, 1], [3, 3]], [[2, 4], [4, 4]], [[2, 2], [2, 4]], [[4, 2], [4, 3]]];
  for (const [[a, b], [c2, d]] of walls) g += line(wob([[x + a * c, y + b * c], [x + c2 * c, y + d * c]]), 9, C.cream);
  const path = [[0.5, 4.5], [0.5, 2.5], [1.5, 2.5], [1.5, 0.5], [4.5, 0.5]].map(([a, b]) => [x + a * c, y + b * c]);
  g += line(wob(path, false, 1.5), 7, C.yellow, 'stroke-dasharray="2 16"');
  g += `<circle cx="${x + 0.5 * c}" cy="${y + 4.5 * c}" r="13" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/>`;
  g += star(x + 4.5 * c, y + 0.5 * c, 22);
  return g;
}
function star(cx, cy, r) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return shape(wob(p, true, 1), C.yellow, 5); }


// 1'. World model: the robot imagines the world (thought bubble holding a map and its planned path)
function worldModel(x, y, s) {
  let g = '';
  // robot mascot, bottom-left
  const rx = x + 6, ry = y + s * 0.58, rw = s * 0.42, rh = s * 0.36;
  g += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="${rw * 0.2}" fill="${C.blue}" stroke="${C.ink}" stroke-width="7"/>`;
  g += `<rect x="${rx + rw * 0.2}" y="${ry + rh}" width="${rw * 0.14}" height="${rh * 0.14}" rx="3" fill="${C.blue}" stroke="${C.ink}" stroke-width="5"/>`;
  g += `<rect x="${rx + rw * 0.64}" y="${ry + rh}" width="${rw * 0.14}" height="${rh * 0.14}" rx="3" fill="${C.blue}" stroke="${C.ink}" stroke-width="5"/>`;
  g += `<rect x="${rx + rw * 0.27}" y="${ry + rh * 0.25}" width="${rw * 0.1}" height="${rh * 0.32}" rx="${rw * 0.05}" fill="${C.ink}"/>`;
  g += `<rect x="${rx + rw * 0.6}" y="${ry + rh * 0.25}" width="${rw * 0.1}" height="${rh * 0.32}" rx="${rw * 0.05}" fill="${C.ink}"/>`;
  // trailing thought dots
  g += `<circle cx="${x + s * 0.5}" cy="${y + s * 0.56}" r="8" fill="${C.cream}" stroke="${C.ink}" stroke-width="5"/>`;
  g += `<circle cx="${x + s * 0.58}" cy="${y + s * 0.47}" r="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="5"/>`;
  // cloud bubble, top-right
  const cx = x + s * 0.66, cy = y + s * 0.24, R = s * 0.3, pts = [];
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; const k = 1 + 0.09 * Math.abs(Math.sin(a * 4.5)); pts.push([cx + R * 1.12 * k * Math.cos(a), cy + R * 0.92 * k * Math.sin(a)]); }
  g += shape(wob(pts, true, 0.6), C.cream, 6);
  // mini map inside the bubble: 4x4 maze with a dotted plan to a star
  const m = R * 1.1, mx = cx - m / 2, my = cy - m / 2, c = m / 4;
  g += `<rect x="${mx}" y="${my}" width="${m}" height="${m}" fill="none" stroke="${C.ink}" stroke-width="4"/>`;
  for (const [[a, b], [c2, d]] of [[[1, 0], [1, 3]], [[2, 1], [2, 4]], [[3, 0], [3, 2]]]) g += line(`M${mx + a * c} ${my + b * c} L${mx + c2 * c} ${my + d * c}`, 4, C.ink);
  g += line(`M${mx + 0.5 * c} ${my + 3.5 * c} L${mx + 1.5 * c} ${my + 3.5 * c} L${mx + 1.5 * c} ${my + 0.5 * c} L${mx + 2.5 * c} ${my + 0.5 * c} L${mx + 2.5 * c} ${my + 3.5 * c} L${mx + 3.5 * c} ${my + 3.5 * c}`, 4, C.blue, 'stroke-dasharray="1 8"');
  g += star(mx + 3.5 * c, my + 3.5 * c, 11);
  return g;
}


// World model: a map whose path is coloured by position, encoded into a latent curve with the same colours
const GRAD = ['#2f6fe8', '#6f9ff7', '#a9c4fb', '#ffc83d'];
function gradAt(t) { const k = Math.min(GRAD.length - 1.001, t * (GRAD.length - 1)), i = Math.floor(k), f = k - i; const h = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)); const a = h(GRAD[i]), b = h(GRAD[i + 1]); return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`; }
function worldModel2(x, y, s) {
  let g = '';
  const m = s * 0.5, mx = x, my = y + 6, c = m / 4;
  g += shape(wob(rect(mx, my, m, m), true, 0.6), C.cream, 7);
  for (const [[a, b], [c2, d]] of [[[1, 0], [1, 3]], [[2, 1], [2, 4]], [[3, 0], [3, 3]]]) g += line(`M${mx + a * c} ${my + b * c} L${mx + c2 * c} ${my + d * c}`, 6, C.ink);
  const snake = [[0.5, 0.5], [0.5, 3.5], [1.5, 3.5], [1.5, 0.5], [2.5, 0.5], [2.5, 3.5], [3.5, 3.5], [3.5, 0.5]];
  // sample points along snake, colour by progress
  const pts = []; for (let i = 0; i < snake.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6; pts.push([snake[i][0] + (snake[i + 1][0] - snake[i][0]) * t, snake[i][1] + (snake[i + 1][1] - snake[i][1]) * t]); }
  pts.forEach((p, i) => { g += `<circle cx="${mx + p[0] * c}" cy="${my + p[1] * c}" r="5.5" fill="${gradAt(i / (pts.length - 1))}"/>`; });
  // arrow map -> latent
  g += line(wob([[mx + m + 14, my + m * 0.55], [x + s * 0.66, y + s * 0.62]], false, 1), 6);
  g += line(`M${x + s * 0.66 - 22} ${y + s * 0.62 - 4} L${x + s * 0.66} ${y + s * 0.62} L${x + s * 0.66 - 8} ${y + s * 0.62 - 22}`, 6);
  // latent space: 3D-ish axes and a smooth curve with the same colour order
  const ox = x + s * 0.5, oy = y + s * 0.98;
  g += line(`M${ox} ${oy} L${ox} ${oy - s * 0.3}`, 5) + line(`M${ox} ${oy} L${ox + s * 0.5} ${oy}`, 5) + line(`M${ox} ${oy} L${ox + s * 0.2} ${oy - s * 0.16}`, 5, C.ink, 'stroke-dasharray="6 8"');
  const N = 42; for (let i = 0; i < N; i++) { const t = i / (N - 1); const px = ox + 18 + t * s * 0.44, py = oy - 18 - s * 0.24 * (0.5 - 0.5 * Math.cos(t * Math.PI * 1.6)) - 8 * Math.sin(t * 9); g += `<circle cx="${px}" cy="${py}" r="6" fill="${gradAt(t)}" stroke="${C.ink}" stroke-width="1.2"/>`; }
  return g;
}


// World model v3: the world's maze (floor) and the agent's latent map floating above it, same coloured path
function worldModel3(cx, top, a) {
  const iso = (u, v, y0) => [cx + (u - v) * a, y0 + (u + v) * a * 0.5];
  const yW = top + a * 1.15, yL = top;           // floor plane, latent plane
  let g = '';
  const plane = (y0, fill, extra) => `<path d="M${iso(0, 0, y0)} L${iso(1, 0, y0)} L${iso(1, 1, y0)} L${iso(0, 1, y0)} Z" fill="${fill}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round" ${extra}/>`;
  const snake = [[0, 0], [0, 2], [1, 2], [1, 0], [2, 0], [2, 2]].map(([i, j]) => [(i + 0.5) / 3, (j + 0.5) / 3]);
  const samp = []; for (let k = 0; k < snake.length - 1; k++) for (let t = 0; t < 8; t++) { const f = t / 8; samp.push([snake[k][0] + (snake[k + 1][0] - snake[k][0]) * f, snake[k][1] + (snake[k + 1][1] - snake[k][1]) * f]); }
  samp.push(snake[snake.length - 1]);
  // floor: world maze
  g += plane(yW, C.cream, '');
  for (const [u0, v0, u1, v1] of [[1 / 3, 0, 1 / 3, 2 / 3], [2 / 3, 1 / 3, 2 / 3, 1]]) g += line(`M${iso(u0, v0, yW)} L${iso(u1, v1, yW)}`, 6);
  samp.forEach((p, i) => { const q = iso(p[0], p[1], yW); g += `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${gradAt(i / (samp.length - 1))}"/>`; });
  // correspondence lines (drawn before the latent plane so it sits on top)
  const warp = ([u, v]) => [u + 0.05 * Math.sin(v * 5), v + 0.05 * Math.sin(u * 4 + 1)];
  for (const k of [0, 16, 32, samp.length - 1]) { const q = iso(samp[k][0], samp[k][1], yW), r = iso(...warp(samp[k]), yL); g += line(`M${q[0]} ${q[1]} L${r[0]} ${r[1]}`, 3, C.ink, 'stroke-dasharray="4 7"'); }
  // latent plane: translucent, dashed outline, smooth warped path
  g += plane(yL, 'rgba(60,129,247,0.16)', 'stroke-dasharray="14 9"');
  for (let i = 0; i < samp.length - 1; i++) { const q = iso(...warp(samp[i]), yL), r = iso(...warp(samp[i + 1]), yL); g += line(`M${q[0]} ${q[1]} L${r[0]} ${r[1]}`, 9, gradAt(i / (samp.length - 2))); }
  for (const k of [0, 16, 32, samp.length - 1]) { const r = iso(...warp(samp[k]), yL); g += `<circle cx="${r[0]}" cy="${r[1]}" r="7" fill="${gradAt(k / (samp.length - 1))}" stroke="${C.ink}" stroke-width="3"/>`; }
  return g;
}


function worldModel4(cx, top, a) {
  const iso = (u, v, y0) => [cx + (u - v) * a, y0 + (u + v) * a * 0.5];
  const yW = top + a * 1.2; let g = '';
  const snake = [[0, 0], [0, 2], [1, 2], [1, 0], [2, 0], [2, 2]].map(([i, j]) => [(i + 0.5) / 3, (j + 0.5) / 3]);
  const samp = []; for (let k = 0; k < snake.length - 1; k++) for (let t = 0; t < 8; t++) { const f = t / 8; samp.push([snake[k][0] + (snake[k + 1][0] - snake[k][0]) * f, snake[k][1] + (snake[k + 1][1] - snake[k][1]) * f]); }
  samp.push(snake[snake.length - 1]); const n = samp.length;
  g += `<path d="M${iso(0, 0, yW)} L${iso(1, 0, yW)} L${iso(1, 1, yW)} L${iso(0, 1, yW)} Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
  for (const [u0, v0, u1, v1] of [[1 / 3, 0, 1 / 3, 2 / 3], [2 / 3, 1 / 3, 2 / 3, 1]]) g += line(`M${iso(u0, v0, yW)} L${iso(u1, v1, yW)}`, 6);
  samp.forEach((p, i) => { const q = iso(p[0], p[1], yW); g += `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${gradAt(i / (n - 1))}"/>`; });
  // latent: a soft cloud of points; the trajectory becomes one smooth arc
  const lx = cx, ly = top + a * 0.32, rw = a * 1.05, rh = a * 0.5;
  g += `<ellipse cx="${lx}" cy="${ly}" rx="${rw}" ry="${rh}" fill="rgba(60,129,247,0.10)" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 9"/>`;
  for (let i = 0; i < 70; i++) { const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.88; g += `<circle cx="${lx + rw * r * Math.cos(t)}" cy="${ly + rh * r * Math.sin(t)}" r="2.6" fill="${C.ink}" opacity="0.22"/>`; }
  const arc = t => [lx - rw * 0.7 + t * rw * 1.4, ly + rh * 0.35 - Math.sin(t * Math.PI) * rh * 0.75];
  for (let i = 0; i < n - 1; i++) { const q = arc(i / (n - 1)), r = arc((i + 1) / (n - 1)); g += line(`M${q[0]} ${q[1]} L${r[0]} ${r[1]}`, 10, gradAt(i / (n - 2))); }
  for (const k of [0, 16, 32, n - 1]) { const q = iso(samp[k][0], samp[k][1], yW), r = arc(k / (n - 1)); g = line(`M${q[0]} ${q[1]} L${r[0]} ${r[1]}`, 2.5, C.ink, 'stroke-dasharray="3 7" opacity="0.7"') + g; g += `<circle cx="${r[0]}" cy="${r[1]}" r="7" fill="${gradAt(k / (n - 1))}" stroke="${C.ink}" stroke-width="3"/>`; }
  return g;
}


// World model, same flat mural style as the others: maze tile -> latent blob with a smooth path


function rrect(x, y, w, h, r) {   // rounded-rectangle outline as points, for wob()
  const p = [], n = 8, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(x + w - r, y + r, -Math.PI / 2); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, Math.PI / 2); arc(x + r, y + r, Math.PI);
  return p;
}
const AW = 5;   // topic-graphic stroke weight
function arrow(x0, y0, qx, qy, x1, y1, w = AW) {
  const tx = x1 - qx, ty = y1 - qy, tl = Math.hypot(tx, ty) || 1, ux = tx / tl, uy = ty / tl;
  const L = w * 3.6, Wd = w * 2.1, bx = x1 - ux * L, by = y1 - uy * L;
  return `<path d="M ${x0} ${y0} Q ${qx} ${qy} ${bx + ux * 3} ${by + uy * 3}" fill="none" stroke="${C.ink}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x1} ${y1} L ${bx - uy * Wd} ${by + ux * Wd} L ${bx + uy * Wd} ${by - ux * Wd} Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="${w * 0.6}" stroke-linejoin="round"/>`;
}
function worldModel5(x0, cy) {
  let g = '';
  const m = 82, mx = x0, my = cy - m / 2, c = m / 3;
  g += shape(wob(rect(mx, my, m, m), true, 0.6), C.cream, AW);
  g += line(`M${mx + c} ${my} L${mx + c} ${my + 2 * c}`, AW) + line(`M${mx + 2 * c} ${my + m} L${mx + 2 * c} ${my + c}`, AW);
  const snake = [[0.5, 0.5], [0.5, 2.5], [1.5, 2.5], [1.5, 0.5], [2.5, 0.5], [2.5, 2.5]].map(([a, b]) => [mx + a * c, my + b * c]);
  for (let i = 0; i < snake.length - 1; i++) g += line(`M${snake[i][0]} ${snake[i][1]} L${snake[i + 1][0]} ${snake[i + 1][1]}`, 8, gradAt(i / (snake.length - 2)));
  // arrow
  const ax0 = mx + m + 7, ax1 = ax0 + 32;
  g += arrow(ax0, cy, (ax0 + ax1) / 2, cy, ax1, cy);
  // latent blob
  const bx = ax1 + 12 + 50, br = 46, p = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = 1 + 0.12 * Math.sin(2 * a + 0.6) + 0.06 * Math.sin(5 * a); p.push([bx + br * 1.08 * k * Math.cos(a), cy + br * 0.95 * k * Math.sin(a)]); }
  g += shape(wob(p, true, 0.8), '#bcd4ff', AW);
  const arc = t => [bx - br * 0.5 + t * br * 1.0, cy + br * 0.26 - t * br * 0.52];
  for (let i = 0; i < 20; i++) { const q = arc(i / 20), r = arc((i + 1) / 20); g += line(`M${q[0]} ${q[1]} L${r[0]} ${r[1]}`, 9, gradAt(i / 19)); }
  g += `<circle cx="${arc(0)[0]}" cy="${arc(0)[1]}" r="8" fill="${GRAD[0]}" stroke="${C.ink}" stroke-width="3"/><circle cx="${arc(1)[0]}" cy="${arc(1)[1]}" r="8" fill="${GRAD[3]}" stroke="${C.ink}" stroke-width="3"/>`;
  return g;
}


// AdaJEPA: the latent-world block (jepa-agent mark, redrawn by hand) inside a closed adaptation loop
function adajepa(cx, cy, R) {
  let g = '';
  const m = R * 1.3, x = cx - m / 2, y = cy - m / 2, rr = m * 0.22;
  g += shape(wob(rrect(x, y, m, m, rr), true, 0.6), '#bcd4ff', AW);
  g += shape(wob(rrect(x + m * 0.25, y, m * 0.5, m, rr), true, 0.6), 'none', AW - 1.5);
  g += line(wob([[cx, y + 2], [cx, y + m - 2]], false, 0.7), AW - 1.5) + line(wob([[x + 2, cy], [x + m - 2, cy]], false, 0.7), AW - 1.5);
  // four arrows around the block: a full cycle in four steps
  const RR = R * 1.08, p = d => [cx + RR * Math.cos(d * Math.PI / 180), cy + RR * Math.sin(d * Math.PI / 180)];
  for (let q = 0; q < 4; q++) {
    const a0 = -135 + q * 90 + 12, a1 = a0 + 62, pts = [];
    for (let i = 0; i <= 12; i++) pts.push(p(a0 + (a1 - 10 - a0) * i / 12));
    g += line(wob(pts, false, 0.6), AW);
    const e0 = p(a1 - 12), e1 = p(a1);
    g += arrow(...e0, (e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2, ...e1);
  }
  return g;
}
// EgoLearn: the EgoLearn mark (robot with a visor and camera dot, play badge), redrawn by hand
function egolearn(cx, cy, w) {
  const k = w / 147, ox = cx - (24 + 147 / 2) * k, oy = cy - (26 + 121 / 2) * k, X = v => ox + v * k, Y = v => oy + v * k;
  const R = (x0, y0, w0, h0, r0 = 0) => wob(r0 ? rrect(X(x0), Y(y0), w0 * k, h0 * k, r0 * k) : rect(X(x0), Y(y0), w0 * k, h0 * k), true, 0.6);
  let g = '';
  g += shape(R(114, 26, 57, 57, 12.5), C.cream, AW);
  g += `<path d="M ${X(136)} ${Y(44)} L ${X(154)} ${Y(54.6)} L ${X(136)} ${Y(65)} Z" fill="${C.blue}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`;
  g += shape(R(39.8, 138, 10, 9, 2), '#bcd4ff', AW - 1) + shape(R(70, 138, 10, 9, 2), '#bcd4ff', AW - 1);
  g += shape(R(24, 76, 72, 63.5, 14.4), '#bcd4ff', AW);
  g += shape(R(30.75, 90.85, 58.5, 23.6, 7.9), C.cream, AW - 1.5);
  g += `<rect x="${X(42.18)}" y="${Y(94.5)}" width="${6.84 * k}" height="${16.5 * k}" rx="${3.42 * k}" fill="${C.ink}"/><rect x="${X(68.1)}" y="${Y(94.5)}" width="${6.84 * k}" height="${16.5 * k}" rx="${3.42 * k}" fill="${C.ink}"/>`;
  g += `<circle cx="${X(81.9)}" cy="${Y(99)}" r="${3.6 * k}" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2"/>`;
  return g;
}

// 2. Creativity: blob of existing concepts, a dot breaking out past the frontier
function blob(cx, cy, r) {
  const p = [], q = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = 1 + 0.18 * Math.sin(3 * a + 1) + 0.08 * Math.sin(5 * a); p.push([cx + r * k * Math.cos(a), cy + r * 0.8 * k * Math.sin(a)]); q.push([cx + (r + 34) * k * Math.cos(a), cy + (r * 0.8 + 34) * k * Math.sin(a)]); }
  let g = line(wob(q, true, 1), 6, C.ink, 'stroke-dasharray="18 14"');
  g += shape(wob(p, true, 1), '#bcd4ff', AW);
  for (const [dx, dy] of [[-0.45, -0.15], [0.1, -0.35], [0.4, 0.05], [-0.15, 0.3], [0.3, 0.38], [-0.5, 0.25]]) g += `<circle cx="${cx + dx * r}" cy="${cy + dy * r}" r="7.5" fill="${C.ink}"/>`;
  const sx = cx + 0.1 * r, sy = cy - 0.35 * r;                  // an existing concept (inner dot)
  const dx = cx + r * 1.4, dy = cy - r * 1.68;                    // the new idea, well outside the frontier
  const ex = dx - 28, ey = dy + 20;                               // arrow tip, just short of it
  g += arrow(sx, sy, cx + 0.3 * r, cy - 1.25 * r, ex, ey);
  g += `<circle cx="${dx}" cy="${dy}" r="21" fill="${C.yellow}" stroke="${C.ink}" stroke-width="${AW}"/>`;
  return g;
}

// 3. Deletion tuning: weight grid with a few weights switched off
function grid(x, y, s) {
  const n = 4, c = s / n; let g = '';
  const off = new Set(['0,3', '2,1', '3,2']);
  const tones = ['#d6e5ff', '#a9c4fb', '#7fa9f9', '#bcd4ff'];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const px = x + j * c + 6, py = y + i * c + 6, w = c - 12;
    if (off.has(i + ',' + j)) {
      g += shape(wob(rect(px, py, w, w), true, 1.5), C.cream, AW);
      const k = w * 0.24; g += line(wob([[px + k, py + k], [px + w - k, py + w - k]], false, 1), AW, C.ink);
      g += line(wob([[px + w - k, py + k], [px + k, py + w - k]], false, 1), AW, C.ink);
    } else g += shape(wob(rect(px, py, w, w), true, 1.5), tones[(i * 3 + j) % 4], AW);
  }
  return g;
}

const label = (x, y, txt, rot, size = 46, col = C.ink) => `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" font-family="Marker Felt" font-weight="700" font-size="${size}" fill="${col}" text-anchor="middle">${txt}</text>`;

const STYLE = 'D';
function script(x, y, txt, accent, rot, size = 64, tcol = C.ink) {
  const a = `font-family="SignPainter" font-weight="600" font-size="${size}" text-anchor="middle"`;
  let g = '';
  const LB = 'D', o = `stroke="${C.ink}" stroke-linejoin="round" paint-order="stroke" text-anchor="middle"`;
  if (LB === 'A') g += `<text x="${x}" y="${y}" font-family="Marker Felt" font-weight="700" font-size="${size * 0.78}" fill="${accent}" stroke-width="7" ${o}>${txt}</text>`;
  if (LB === 'B') { const T2 = `font-family="Futura" font-weight="800" font-stretch="condensed" font-size="${size * 0.56}" letter-spacing="1" text-anchor="middle"`; g += `<text x="${x + 5}" y="${y + 5}" ${T2} fill="${C.ink}">${txt.toUpperCase()}</text><text x="${x}" y="${y}" ${T2} fill="${accent}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${txt.toUpperCase()}</text>`; }
  if (LB === 'C') g += `<text x="${x}" y="${y}" font-family="Rockwell" font-weight="700" font-size="${size * 0.66}" fill="${accent}" stroke-width="6" ${o}>${txt}</text>`;
  if (LB === 'D') { const lines = txt.split('|'), w = lines.length === 1 ? 196 : 232, h = lines.length === 1 ? 58 : 80;
    const box = (dx, dy, f, st) => `<rect x="${x - w / 2 + dx}" y="${y - h / 2 + dy}" width="${w}" height="${h}" rx="16" fill="${f}" ${st}/>`;
    g += box(9, 9, C.yellow, '') + box(0, 0, C.ink, `stroke="${C.ink}" stroke-width="4"`);
    g += `<rect x="${x - w / 2 + 7}" y="${y - h / 2 + 7}" width="${w - 14}" height="${h - 14}" rx="11" fill="none" stroke="${C.cream}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
    g += lines.map((t, i) => `<text x="${x}" y="${y + (lines.length === 1 ? 10 : -5) + i * 31}" font-family="Marker Felt" font-weight="700" font-size="${lines.length === 1 ? 31 : 28}" text-anchor="middle" fill="${tcol}">${t}</text>`).join(''); }
  return `<g transform="rotate(${rot} ${x} ${y})">${g}</g>`;
}
function tag(x, y, lines, accent, rot) {
  const fam = 'font-family="Futura" font-weight="800" text-anchor="middle"';
  if (STYLE === 'A') { // uppercase sign letters over a rough highlighter stripe
    const fsz = 34, lh = 38; let g = '';
    lines.forEach((t, i) => { const yy = y + i * lh, w = t.length * fsz * 0.68 + 24;
      g += `<path d="${wob([[x - w / 2, yy - 18], [x + w / 2, yy - 22], [x + w / 2 + 4, yy + 8], [x - w / 2 - 2, yy + 10]], true, 2)}" fill="${accent}" opacity="0.9"/>`;
      g += `<text x="${x}" y="${yy + 4}" ${fam} font-size="${fsz}" letter-spacing="3" fill="${C.ink}">${t}</text>`; });
    return `<g transform="rotate(${rot} ${x} ${y})">${g}</g>`; }
  if (STYLE === 'B') { // sign-painter script with a swash
    const t = lines.join(' ');
    return `<g transform="rotate(${rot} ${x} ${y})"><text x="${x}" y="${y + 10}" font-family="SignPainter" font-weight="600" font-size="66" text-anchor="middle" fill="${accent}" stroke="${C.ink}" stroke-width="1.5">${t}</text>${line(wob([[x - 110, y + 28], [x + 20, y + 22], [x + 120, y + 30]], false, 1), 5, C.ink)}</g>`; }
  // C: black sticker tag with white caps
  const fsz = 30, lh = 34, w = Math.max(...lines.map(t => t.length)) * fsz * 0.7 + 40, h = lines.length * lh + 22;
  let g = `<path d="${wob([[x - w / 2, y - 30], [x + w / 2, y - 30], [x + w / 2, y - 30 + h], [x - w / 2, y - 30 + h]], true, 1)}" fill="${C.ink}"/>`;
  g += `<rect x="${x - w / 2 + 8}" y="${y - 22}" width="10" height="${h - 16}" fill="${accent}"/>`;
  lines.forEach((t, i) => { g += `<text x="${x + 6}" y="${y + 3 + i * lh}" ${fam} font-size="${fsz}" letter-spacing="3" fill="${C.cream}">${t}</text>`; });
  return `<g transform="rotate(${rot} ${x} ${y})">${g}</g>`;
}
const art = `
  <g>
    ${worldModel5(98, 950)}
    ${adajepa(195, 570, 78)}
    ${script(195, 722, 'AdaJEPA', C.ink, -3, 64, C.cream)}
    ${egolearn(896, 578, 176)}
    ${script(885, 722, 'EgoLearn', C.ink, -3, 64, C.cream)}
    ${STYLE === 'D' ? script(215, 1098, 'Temporal|Straightening', C.ink, -3, 64, C.cream) : tag(195, 1130, ['WORLD', 'MODELS'], C.blue, -3)}
    ${grid(450, 848, 182)}
    ${STYLE === 'D' ? script(540, 1098, 'Deletion|Tuning', C.ink, -3, 64, C.cream) : tag(545, 1130, ['DELETION', 'TUNING'], C.coral, 2)}
    ${blob(852, 960, 64)}
    ${STYLE === 'D' ? script(866, 1098, 'Creator–|Appraiser', C.ink, -3, 64, C.cream) : tag(890, 1130, ['CREATIVITY'], C.mint, -2)}
  </g>`;

// 2026, normal numerals, top
const T = `font-family="Futura" font-weight="800" font-size="310" text-anchor="middle" letter-spacing="4"`;
const BY = 366;
// central piece: circular stitched patch, robot inside, ring lettering
const CW = { ' ': 0.32, I: 0.3, M: 0.86, W: 0.95, A: 0.7, G: 0.78, N: 0.74, T: 0.6, H: 0.72, K: 0.68, E: 0.6, P: 0.64, L: 0.55, R: 0.66, S: 0.6, '•': 0.5, '★': 0.8 };
function ringText(cx, cy, r, txt, size, centerAngle, dir, fill) {
  // dir=+1: text runs clockwise along the top; -1: counter-clockwise along the bottom (upright)
  const ls = size * 0.14, widths = [...txt].map(ch => (CW[ch] || 0.66) * size + ls), total = widths.reduce((a, b) => a + b, 0);
  let ang = centerAngle - dir * (total / r) / 2, g = '';
  [...txt].forEach((ch, i) => {
    const mid = ang + dir * (widths[i] / 2) / r, x = cx + r * Math.cos(mid), y = cy + r * Math.sin(mid);
    const rot = mid * 180 / Math.PI + (dir > 0 ? 90 : -90);
    g += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" font-family="Futura" font-weight="800" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${fill}">${ch}</text>`;
    ang += dir * widths[i] / r;
  });
  return g;
}
function patch(cx, cy, R) {
  let g = '';
  g += `<circle cx="${cx + 10}" cy="${cy + 10}" r="${R}" fill="${C.yellow}"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.blue}" stroke="${C.ink}" stroke-width="8"/>`;
  g += `<circle cx="${cx}" cy="${cy}" r="${R - 12}" fill="none" stroke="${C.cream}" stroke-width="3" stroke-dasharray="9 7"/>`;
  const ri = R * 0.68;
  g += `<circle cx="${cx}" cy="${cy}" r="${ri}" fill="${C.cream}" stroke="${C.ink}" stroke-width="7"/>`;
  g += ringText(cx, cy, (R + ri) / 2 + 1, 'AGENTS THAT KEEP LEARNING', R * 0.14, -Math.PI / 2, 1, C.cream);
  // inside: the mascot (logo proportions) on top of a staircase, earlier selves dashed on the lower steps
  const bot = (bx, by, w, style) => { // bx = centre x, by = bottom of feet
    const k = w / 399.5, h = 352.3 * k, x = bx - w / 2, y = by - (352.3 + 39.9) * k;
    const st = style === 'ghost' ? `fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-dasharray="7 6" opacity="0.55"` : `fill="${C.blue}" stroke="${C.ink}" stroke-width="5"`;
    let r = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${79.9 * k}" ${st}/>`;
    r += `<rect x="${x + 87.9 * k}" y="${y + h}" width="${55.9 * k}" height="${39.9 * k}" rx="${8 * k}" ${st}/><rect x="${x + 255.7 * k}" y="${y + h}" width="${55.9 * k}" height="${39.9 * k}" rx="${8 * k}" ${st}/>`;
    if (style !== 'ghost') r += `<rect x="${x + 100.9 * k}" y="${y + 98.6 * k}" width="${37.9 * k}" height="${98.7 * k}" rx="${19 * k}" fill="${C.ink}"/><rect x="${x + 244.7 * k}" y="${y + 98.6 * k}" width="${37.9 * k}" height="${98.7 * k}" rx="${19 * k}" fill="${C.ink}"/>`;
    return r;
  };
  // growth trail: two earlier, smaller selves (dashed) behind the current agent
  // Joe Cool: big mascot, laid-back tilt, wayfarer shades instead of eyes
  const bw = ri * 1.24, k = bw / 399.5, bh = 352.3 * k, bx = cx - bw / 2, byy = cy - (352.3 + 39.9) * k / 2 + 6;
  let r = `<rect x="${bx}" y="${byy}" width="${bw}" height="${bh}" rx="${79.9 * k}" fill="${C.blue}" stroke="${C.ink}" stroke-width="6"/>`;
  r += `<rect x="${bx + 87.9 * k}" y="${byy + bh - 2}" width="${55.9 * k}" height="${42 * k}" rx="${8 * k}" fill="${C.blue}" stroke="${C.ink}" stroke-width="5"/><rect x="${bx + 255.7 * k}" y="${byy + bh - 2}" width="${55.9 * k}" height="${42 * k}" rx="${8 * k}" fill="${C.blue}" stroke="${C.ink}" stroke-width="5"/>`;
  // one-piece wayfarers: thick brow bar, two lenses, diagonal glints, arms to the edges
  const gy = byy + bh * 0.28, gl = bx + bw * 0.08, gw = bw * 0.84, lw = gw * 0.44, lh = bh * 0.24;
  const lensP = (x0) => `M ${x0} ${gy} L ${x0 + lw} ${gy} L ${x0 + lw * 0.94} ${gy + lh * 0.75} Q ${x0 + lw * 0.86} ${gy + lh * 1.05} ${x0 + lw * 0.55} ${gy + lh * 1.02} L ${x0 + lw * 0.3} ${gy + lh * 1.0} Q ${x0 + lw * 0.06} ${gy + lh * 0.95} ${x0 + lw * 0.04} ${gy + lh * 0.6} Z`;
  r += line(`M ${bx + 3} ${gy + lh * 0.25} L ${gl + 6} ${gy + lh * 0.2}`, 6) + line(`M ${gl + gw - 6} ${gy + lh * 0.2} L ${bx + bw - 3} ${gy + lh * 0.25}`, 6);
  r += `<path d="${lensP(gl)}" fill="${C.ink}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/><path d="${lensP(gl + gw - lw)}" fill="${C.ink}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`;
  r += `<rect x="${gl - 2}" y="${gy - 7}" width="${gw + 4}" height="14" rx="6" fill="${C.ink}"/>`;
  for (const x0 of [gl, gl + gw - lw]) r += line(`M ${x0 + lw * 0.22} ${gy + lh * 0.72} L ${x0 + lw * 0.42} ${gy + lh * 0.22}`, 5, C.cream) + line(`M ${x0 + lw * 0.5} ${gy + lh * 0.62} L ${x0 + lw * 0.58} ${gy + lh * 0.42}`, 4, C.cream);
  g += `<g transform="translate(${RDX} ${RDY}) rotate(18 ${cx} ${cy + 40})">${r}</g>`;
  g += ringText(cx, cy, (R + ri) / 2 - 1, '★ ★ ★', R * 0.15, Math.PI / 2, -1, C.yellow);
  return `<g transform="rotate(-6 ${cx} ${cy})">${g}</g>`;
}
// graffiti highlights: short white dashes inside the numerals + sparkles
const dash = (x1, y1, x2, y2) => `<path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="${C.cream}" stroke-width="9" stroke-linecap="round"/>`;
const sparkle = (x, y, r) => `<path d="M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`;
const arcDash = (x1, y1, x2, y2, qx, qy) => `<path d="M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}" fill="none" stroke="${C.cream}" stroke-width="9" stroke-linecap="round"/>`;
const hl = PROBE ? '' : [arcDash(160, 190, 215, 162, 180, 168), arcDash(232, 158, 244, 156, 238, 156), arcDash(620, 190, 675, 162, 640, 168), arcDash(692, 158, 704, 156, 698, 156), dash(358, 215, 358, 268), dash(358, 290, 358, 302), dash(818, 250, 818, 300), dash(818, 322, 818, 334)].join('');
const orbit = (() => { const rx = 352, ry = 345, a0 = 170, a1 = 10, pts = []; for (let i = 0; i <= 60; i++) { const d = (a0 + (360 + a1 - a0) * i / 60) * Math.PI / 180; pts.push([PCX + rx * Math.cos(d), PCY + ry * Math.sin(d)]); }
  // go the long way round through the bottom: angles 170 -> 370 pass 270? use bottom: 170 -> 10 via 90
  const p2 = []; for (let i = 0; i <= 60; i++) { const d = (170 - 160 * i / 60) * Math.PI / 180; p2.push([PCX + rx * Math.cos(d), PCY + ry * Math.sin(d)]); }
  return `<path d="${'M' + p2.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.45"/>`; })();
const rays = `<circle cx="${PCX}" cy="${PCY}" r="${PR + 24}" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`;
const BX = W / 2 - 8;   // centre the 2026 together with its yellow drop
const big = `
  <clipPath id="glyphs"><text x="${BX}" y="${BY}" ${T}>2026</text></clipPath>
  <g filter="url(#rough2)">
    <text x="${BX + 12}" y="${BY + 12}" ${T} fill="${C.yellow}">2026</text>
    <text x="${BX}" y="${BY}" ${T} fill="${C.ink}">2026</text>
    <g clip-path="url(#glyphs)">
      <text x="${BX}" y="${BY}" ${T} fill="none" stroke="${C.cream}" stroke-width="30" stroke-linejoin="round">2026</text>
      <text x="${BX}" y="${BY}" ${T} fill="none" stroke="${C.ink}" stroke-width="23" stroke-linejoin="round">2026</text>
    </g>
  </g>
  ${patch(W / 2, 612, 196)}`;

const M = 34, frame = `<path d="M0 0 H${W} V${H} H0 Z M${M + 18} ${M} H${W - M - 18} Q${W - M} ${M} ${W - M} ${M + 18} V${H - M - 18} Q${W - M} ${H - M} ${W - M - 18} ${H - M} H${M + 18} Q${M} ${H - M} ${M} ${H - M - 18} V${M + 18} Q${M} ${M} ${M + 18} ${M} Z" fill="#5f5a52" fill-rule="evenodd" opacity="0.85"/>
  <rect x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}" rx="18" fill="none" stroke="${C.ink}" stroke-width="5"/>
  <rect x="${M + 12}" y="${M + 12}" width="${W - 2 * M - 24}" height="${H - 2 * M - 24}" rx="12" fill="none" stroke="${C.ink}" stroke-width="2"/>
  ${[[M + 24, M + 24, 1, 1], [W - M - 24, M + 24, -1, 1], [M + 24, H - M - 24, 1, -1], [W - M - 24, H - M - 24, -1, -1]].map(([x, y, sx, sy]) => `<path d="M ${x} ${y + sy * 30} L ${x} ${y} L ${x + sx * 30} ${y}" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="square"/><circle cx="${x + sx * 14}" cy="${y + sy * 14}" r="4.5" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2"/>`).join('')}`;
const topline = `<text x="${W / 2}" y="90" font-family="Futura" font-weight="800" font-size="22" letter-spacing="12" text-anchor="middle" fill="${C.ink}">SPECIAL EDITION</text><line x1="292" y1="83" x2="336" y2="83" stroke="${C.ink}" stroke-width="3"/><line x1="743" y1="83" x2="787" y2="83" stroke="${C.ink}" stroke-width="3"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <filter id="rough2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
  </defs>
  ${frame}${topline}${big}${art}</svg>`;

async function noise(w, h, scale, blur) {
  const sw = Math.round(w / scale), sh = Math.round(h / scale); const b = Buffer.alloc(sw * sh);
  for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
  let s = sharp(b, { raw: { width: sw, height: sh, channels: 1 } }).resize(w, h, { kernel: 'cubic' }); if (blur >= 0.3) s = s.blur(blur);
  return s.extractChannel(0).raw().toBuffer();
}

// Options: --scale N (raster at N x 1080x1350, e.g. 4 for print), --vector (write a flat-wall SVG: OUT.svg)
const argScale = process.argv.indexOf('--scale'), S = argScale > 0 ? +process.argv[argScale + 1] : 1, VECTOR = process.argv.includes('--vector');
const logoSvg = fs.readFileSync(require('path').join(__dirname, '../../images/logos/logo.svg'), 'utf8');

(async () => {
  if (VECTOR) {
    // flat warm wall + vignette as vectors; the logo inlined as SVG
    const inner = logoSvg.replace(/<\?xml[^>]*>/, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const lh = 280 * 275 / 1159;
    const out = svg.replace('<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">', '')
      .replace(/^<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="rgb(236,232,223)"/>`)
      .replace(/<\/svg>$/, `<svg x="${(W - 280) / 2}" y="1206" width="280" height="${lh}" viewBox="0 0 1159 275">${inner}</svg>` +
        `<defs><radialGradient id="vig" r="80%"><stop offset="62%" stop-opacity="0"/><stop offset="100%" stop-color="#4a3c28" stop-opacity="0.18"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`);
    const f = OUT.replace(/\.png$/, '') + '.svg'; fs.writeFileSync(f, out); console.log('wrote', f); return;
  }
  const WS = Math.round(W * S), HS = Math.round(H * S);
  // wall: warm light concrete
  const n1 = await noise(WS, HS, 1, 0.5 * S), n2 = await noise(WS, HS, 140 * S, 40 * S);
  const px = Buffer.alloc(WS * HS * 3);
  for (let i = 0; i < WS * HS; i++) { const v = (n1[i] - 128) * 0.09 + (n2[i] - 128) * 0.08; px[i * 3] = Math.min(255, 238 + v); px[i * 3 + 1] = Math.min(255, 234 + v); px[i * 3 + 2] = Math.min(255, 225 + v); }
  const wall = await sharp(px, { raw: { width: WS, height: HS, channels: 3 } }).png().toBuffer();
  // paint layer: overspray halo + speckled core so the wall shows through
  const paint = await sharp(Buffer.from(svg), { density: 72 * S }).resize(WS, HS).png().toBuffer();
  const halo = await sharp(paint).blur(7 * S).linear([1, 1, 1, 0.25], [0, 0, 0, 0]).png().toBuffer();
  const r = await sharp(paint).raw().toBuffer({ resolveWithObject: true }); const sp = await noise(WS, HS, 1, 0.3 * S);
  for (let i = 0; i < WS * HS; i++) r.data[i * 4 + 3] = Math.round(r.data[i * 4 + 3] * (0.82 + 0.18 * sp[i] / 255));
  const core = await sharp(r.data, { raw: r.info }).png().toBuffer();
  // logo sign-off, bottom
  const signoff = await sharp(Buffer.from(logoSvg), { density: 300 * S }).resize({ width: Math.round(280 * S) }).png().toBuffer();
  const vig = Buffer.from(`<svg width="${WS}" height="${HS}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="v" r="80%"><stop offset="62%" stop-opacity="0"/><stop offset="100%" stop-color="#4a3c28" stop-opacity="0.25"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`);
  await sharp(wall).composite([{ input: halo, blend: 'multiply' }, { input: core }, { input: signoff, left: Math.round((W - 280) / 2 * S), top: Math.round(1206 * S) }, { input: vig, blend: 'multiply' }]).png().toFile(OUT);
  console.log('wrote', OUT, WS + 'x' + HS);
})();
