// Realistic-style cast for "The Exploding Whale". Feet at (x, y); adults ~1000 units tall.
(function () {
let c;
const OL = 'rgba(48,30,32,.92)';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function ol(w = 3, col = OL) { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(h, k, to = [0, 0, 0]) { const [r, g, b] = hex2rgb(h); return `rgb(${Math.round(r + (to[0] - r) * k)},${Math.round(g + (to[1] - g) * k)},${Math.round(b + (to[2] - b) * k)})`; }
const dark = (h, k) => mix(h, k, [20, 10, 20]), light = (h, k) => mix(h, k, [255, 250, 240]);
// Fill a path with a base colour, then shade it like a lit cylinder (light from the left) and add a soft bottom occlusion.
function shade(path, base, box, o = {}) {
  path(); c.fillStyle = base; c.fill();
  const [x0, y0, x1, y1] = box;
  c.save(); path(); c.clip();
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, `rgba(255,248,235,${o.hl ?? .22})`); g.addColorStop(.35, 'rgba(255,248,235,0)'); g.addColorStop(.62, 'rgba(20,10,25,0)'); g.addColorStop(1, `rgba(20,10,25,${o.sh ?? .42})`);
  c.fillStyle = g; c.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10);
  if (o.ao !== 0) { const v = c.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, `rgba(255,250,240,${o.top ?? .08})`); v.addColorStop(.6, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,10,25,${o.ao ?? .22})`); c.fillStyle = v; c.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10); }
  if (o.after) o.after();
  c.restore();
  if (o.lw !== 0) { path(); ol(o.lw || 3); }
}
function folds(lines, alpha = .22, w = 3) { c.save(); c.strokeStyle = `rgba(20,10,25,${alpha})`; c.lineWidth = w; c.lineCap = 'round'; lines.forEach(([a, b, d]) => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); c.stroke(); }); c.restore(); }
function E(x, y, rx, ry, rot = 0) { return () => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); }; }
function RR(x, y, w, h, r) { return () => { c.beginPath(); c.roundRect(x, y, w, h, r); }; }
function tubePath(p0, p1, p2, w0, w1) {
  return () => { const N = 18, L = [], R = []; let n0, n1;
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      let dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]); const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const nx = -dy, ny = dx, w = (w0 + (w1 - w0) * t) / 2; L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
      if (i === 0) n0 = Math.atan2(ny, nx); if (i === N) n1 = Math.atan2(ny, nx); }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); L.forEach(p => c.lineTo(p[0], p[1])); c.arc(p2[0], p2[1], w1 / 2, n1, n1 - Math.PI, true);
    for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.arc(p0[0], p0[1], w0 / 2, n0 + Math.PI, n0, true); c.closePath(); };
}
// Limb shaded as a cylinder across its width.
function limb(p0, p1, p2, w0, w1, base, o = {}) {
  const path = tubePath(p0, p1, p2, w0, w1);
  let nx = -(p2[1] - p0[1]), ny = p2[0] - p0[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; if (nx + ny * .3 > 0) { nx = -nx; ny = -ny; }
  const mx = (p0[0] + p2[0]) / 2, my = (p0[1] + p2[1]) / 2, w = Math.max(w0, w1) * .6;
  path(); c.fillStyle = base; c.fill();
  c.save(); path(); c.clip();
  const g = c.createLinearGradient(mx + nx * w, my + ny * w, mx - nx * w, my - ny * w);
  g.addColorStop(0, `rgba(255,248,235,${o.hl ?? .25})`); g.addColorStop(.35, 'rgba(255,248,235,0)'); g.addColorStop(.6, 'rgba(20,10,25,0)'); g.addColorStop(1, `rgba(20,10,25,${o.sh ?? .45})`);
  c.fillStyle = g; c.fillRect(Math.min(p0[0], p2[0], p1[0]) - 100, Math.min(p0[1], p2[1], p1[1]) - 100, Math.abs(p2[0] - p0[0]) + 300, Math.abs(p2[1] - p0[1]) + 300);
  if (o.folds) folds(o.folds, .2, 2.5);
  c.restore(); path(); ol(o.lw || 3);
}
// Realistic-ish hand. Wrist at origin, pointing along +y; ang rotates. type: relax | fist | grip | thumb | peace | point | open
function hand(x, y, L, ang, skin, type = 'relax', flip = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(flip, 1);
  const pw = L * .5, ph = L * .48, fl = L * .5, fw = L * .13;
  const fing = (fx, len, a, bend = 0) => { c.save(); c.translate(fx, ph * .9); c.rotate(a); limb([0, 0], [bend, len * .5], [bend * 1.6, len], fw * 1.08, fw * .92, skin, { hl: .15, sh: .3, lw: 2.2 }); c.restore(); };
  const thumb = (a, len = L * .42) => { c.save(); c.translate(-pw * .45, ph * .25); c.rotate(a); limb([0, 0], [-len * .05, len * .5], [0, len], fw * 1.3, fw * 1.05, skin, { hl: .15, sh: .3, lw: 2.2 }); c.restore(); };
  if (type === 'open') { thumb(.55); } if (type === 'relax') { thumb(.3, L * .4); }
  if (type === 'relax') { [-.3, -.1, .1, .3].forEach((k, i) => fing(k * pw * .95, fl * [0.82, .95, .9, .74][i], .02 * (i - 1.5), -fw * .6)); }
  if (type === 'open') { [-.33, -.11, .11, .33].forEach((k, i) => fing(k * pw * 1.2, fl * [0.85, 1, .95, .78][i], (i - 1.5) * .12, 0)); }
  if (type === 'peace') { fing(-.1 * pw, fl * 1.05, -.12); fing(.18 * pw, fl * 1.0, .14); }
  if (type === 'point') { fing(-.25 * pw, fl * 1.05, 0); }
  shade(RR(-pw / 2, 0, pw, ph * 1.05, pw * .3), skin, [-pw / 2, 0, pw / 2, ph], { hl: .2, sh: .35, lw: 2.4, ao: .15 });
  if (type === 'fist' || type === 'grip' || type === 'thumb' || type === 'peace' || type === 'point') {
    shade(RR(-pw * .52, ph * .72, pw * 1.04, ph * .52, pw * .26), skin, [-pw / 2, ph * .7, pw / 2, ph * 1.25], { hl: .2, sh: .35, lw: 2.4 });
    c.save(); c.strokeStyle = 'rgba(60,30,30,.35)'; c.lineWidth = 2; [-.25, 0, .25].forEach(k => { c.beginPath(); c.moveTo(k * pw, ph * .78); c.lineTo(k * pw, ph * 1.15); c.stroke(); }); c.restore();
  }
  if (type === 'thumb') { c.save(); c.translate(-pw * .2, ph * .1); c.rotate(Math.PI); limb([0, 0], [0, L * .2], [-L * .02, L * .4], fw * 1.35, fw * 1.1, skin, { hl: .15, sh: .3, lw: 2.2 }); c.restore(); }
  else if (type === 'fist' || type === 'grip' || type === 'peace' || type === 'point') thumb(.95, L * .36);
  c.restore();
}
function shoe(x, y, w, col, dir = 1, o = {}) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  const h = o.h || w * .42;
  const p = () => { c.beginPath(); c.moveTo(-w * .3, -h * .1); c.lineTo(-w * .32, -h * .85); c.quadraticCurveTo(-w * .3, -h * 1.05, -w * .05, -h * 1.02); c.quadraticCurveTo(w * .35, -h * .85, w * .6, -h * .45); c.quadraticCurveTo(w * .76, -h * .3, w * .72, -h * .08); c.closePath(); };
  shade(p, col, [-w * .35, -h, w * .75, 0], { hl: .3, sh: .4 });
  shade(RR(-w * .34, -h * .16, w * 1.08, h * .2, h * .08), o.sole || '#2c2328', [-w * .35, -h * .2, w * .75, 0], { hl: .1, sh: .3, ao: 0, lw: 2.5 });
  if (o.laces) { c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w * .05 + i * w * .1, -h * .95 + i * h * .12); c.lineTo(w * .08 + i * w * .1, -h * .85 + i * h * .12); c.stroke(); } c.restore(); }
  c.restore();
}

// ---------- head / face ----------
function headPath(cx, top, W, H, jaw = .72, chin = .3) {
  return () => { const y1 = top + H; c.beginPath(); c.moveTo(cx, top);
    c.bezierCurveTo(cx + W * .56, top, cx + W * .53, top + H * .42, cx + W * .5, top + H * .56);
    c.bezierCurveTo(cx + W * .48, top + H * .78, cx + W * jaw * .55, top + H * .94, cx + W * chin * .5, y1 - H * .01);
    c.quadraticCurveTo(cx, y1 + H * .02, cx - W * chin * .5, y1 - H * .01);
    c.bezierCurveTo(cx - W * jaw * .55, top + H * .94, cx - W * .48, top + H * .78, cx - W * .5, top + H * .56);
    c.bezierCurveTo(cx - W * .53, top + H * .42, cx - W * .56, top, cx, top); c.closePath(); };
}
function ear(x, y, h, skin, side) {
  const p = () => { c.beginPath(); c.moveTo(x, y - h * .5); c.bezierCurveTo(x + side * h * .42, y - h * .62, x + side * h * .45, y + h * .1, x + side * h * .18, y + h * .5); c.quadraticCurveTo(x + side * h * .05, y + h * .55, x, y + h * .35); c.closePath(); };
  shade(p, skin, [x - h * .5, y - h * .6, x + h * .5, y + h * .6], { hl: .1, sh: .3, lw: 2.5 });
  c.save(); c.strokeStyle = 'rgba(80,35,30,.45)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + side * h * .08, y - h * .32); c.bezierCurveTo(x + side * h * .3, y - h * .38, x + side * h * .3, y + h * .05, x + side * h * .12, y + h * .25); c.stroke(); c.restore();
}
const EXP = {
  neutral: { open: 1, lr: .08, bdy: 0, bin: 0, mouth: 'neutral' },
  happy: { open: .5, lr: .5, bdy: -.012, bin: 0, mouth: 'smile', cheek: 1 },
  shock: { open: 1.5, lr: 0, bdy: -.075, bin: 0, mouth: 'O', arch: 1 },
  gross: { open: .06, lr: .6, bdy: .03, bin: -.03, mouth: 'gross', wrinkle: 1 },
  sad: { open: .82, lr: .05, bdy: -.01, bin: .055, mouth: 'sad', tears: 1 },
  scared: { open: 1.35, lr: 0, bdy: -.05, bin: .055, mouth: 'grimace' },
  smug: { open: .55, lr: .12, bdy: 0, bin: 0, mouth: 'smirk', smug: 1 },
};
function eye(cx, cy, ew, eh, side, open, lr, f) {
  const inner = cx - side * ew * .5, outer = cx + side * ew * .5, peakX = cx - side * ew * .06;
  const upY = cy - eh * open * 1.05, loY = cy + eh * .85 * (1 - lr);
  const shape = () => { c.beginPath(); c.moveTo(inner, cy + eh * .08); c.quadraticCurveTo(peakX, upY, outer, cy - eh * .08); c.quadraticCurveTo(cx + side * ew * .05, loY, inner, cy + eh * .08); c.closePath(); };
  if (open < .15) { c.save(); c.beginPath(); c.moveTo(inner, cy); c.quadraticCurveTo(cx, cy - eh * .35, outer, cy + eh * .1); c.lineWidth = eh * .32; c.strokeStyle = '#2a1a1c'; c.lineCap = 'round'; c.stroke(); c.restore();
    c.save(); c.strokeStyle = 'rgba(70,35,35,.35)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(outer + side * eh * .1, cy - eh * .4 + i * eh * .45); c.lineTo(outer + side * eh * .7, cy - eh * .6 + i * eh * .6); c.stroke(); } c.restore(); return; }
  c.save(); shape(); c.fillStyle = '#f4efe9'; c.fill(); c.clip();
  const ir = eh * .62, ix = cx + (f.look || 0) * ew * .18, iy = cy + eh * .05 + (f.lookY || 0) * eh * .25;
  const ig = c.createRadialGradient(ix, iy, ir * .2, ix, iy, ir); ig.addColorStop(0, light(f.iris, .25)); ig.addColorStop(.75, f.iris); ig.addColorStop(1, dark(f.iris, .55));
  c.beginPath(); c.arc(ix, iy, ir * (open > 1.2 ? .82 : 1), 0, Math.PI * 2); c.fillStyle = ig; c.fill();
  c.beginPath(); c.arc(ix, iy, ir * (open > 1.2 ? .3 : .42), 0, Math.PI * 2); c.fillStyle = '#120b0e'; c.fill();
  c.beginPath(); c.arc(ix - ir * .35, iy - ir * .35, ir * .22, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
  const lg = c.createLinearGradient(0, upY, 0, cy + eh * .2); lg.addColorStop(0, 'rgba(60,25,25,.45)'); lg.addColorStop(1, 'rgba(60,25,25,0)'); c.fillStyle = lg; c.fillRect(cx - ew, upY - 5, ew * 2, eh * 1.5);
  c.restore();
  // upper lid / lashes
  c.beginPath(); c.moveTo(inner, cy + eh * .08); c.quadraticCurveTo(peakX, upY, outer, cy - eh * .08); c.lineWidth = eh * .26; c.strokeStyle = '#24161a'; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.moveTo(outer, cy - eh * .08); c.lineTo(outer + side * eh * .38, cy - eh * .38); c.lineWidth = eh * .14; c.stroke();
  // crease + lower lid
  c.save(); c.strokeStyle = 'rgba(90,45,40,.38)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(inner + side * ew * .08, cy - eh * .3); c.quadraticCurveTo(peakX, upY - eh * .75, outer - side * ew * .02, cy - eh * .45); c.stroke();
  c.beginPath(); c.moveTo(inner + side * ew * .1, cy + eh * .2); c.quadraticCurveTo(cx + side * ew * .05, loY + eh * .05, outer - side * ew * .05, cy + eh * .1); c.stroke();
  if (lr > .3) { c.beginPath(); c.moveTo(outer + side * eh * .2, cy + eh * .1); c.lineTo(outer + side * eh * .75, cy + eh * .35); c.moveTo(outer + side * eh * .2, cy - eh * .1); c.lineTo(outer + side * eh * .75, cy - eh * .1); c.stroke(); }
  c.restore();
}
function brow(cx, by, bw, side, dy, inUp, arch, col, th) {
  const inner = [cx - side * bw * .5, by + dy - inUp], mid = [cx + side * bw * .05, by + dy - bw * (.16 + arch * .12)], outer = [cx + side * bw * .55, by + dy + bw * .06];
  c.save(); c.lineCap = 'round'; c.strokeStyle = col;
  c.beginPath(); c.moveTo(inner[0], inner[1]); c.quadraticCurveTo(mid[0], mid[1], outer[0], outer[1]); c.lineWidth = th; c.stroke();
  c.beginPath(); c.moveTo(inner[0], inner[1]); c.quadraticCurveTo((inner[0] + mid[0]) / 2, (inner[1] + mid[1]) / 2 - 1, mid[0], mid[1] + th * .1); c.lineWidth = th * 1.35; c.stroke();
  c.restore();
}
function nose(cx, ny, nw, skin, f) {
  c.save();
  const g = c.createLinearGradient(cx - nw * .2, 0, cx + nw * .6, 0); g.addColorStop(0, 'rgba(90,40,30,0)'); g.addColorStop(1, 'rgba(90,40,30,.28)');
  c.beginPath(); c.moveTo(cx + nw * .06, ny - nw * 1.6); c.quadraticCurveTo(cx + nw * .34, ny - nw * .8, cx + nw * .42, ny - nw * .3); c.lineTo(cx + nw * .1, ny - nw * .25); c.quadraticCurveTo(cx + nw * .12, ny - nw * .9, cx - nw * .02, ny - nw * 1.6); c.closePath(); c.fillStyle = g; c.fill();
  c.beginPath(); c.ellipse(cx, ny + nw * .12, nw * .42, nw * .14, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(90,40,30,.2)'; c.fill();
  c.beginPath(); c.ellipse(cx - nw * .06, ny - nw * .28, nw * .18, nw * .14, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,245,235,.35)'; c.fill();
  c.strokeStyle = 'rgba(70,30,28,.7)'; c.lineWidth = 2.6; c.lineCap = 'round';
  [-1, 1].forEach(s => { c.beginPath(); c.moveTo(cx + s * nw * .48, ny - nw * .32); c.quadraticCurveTo(cx + s * nw * .55, ny + nw * .02, cx + s * nw * .22, ny + nw * .04); c.stroke();
    c.beginPath(); c.ellipse(cx + s * nw * .17, ny - nw * .02, nw * .1, nw * .055, s * .3, 0, Math.PI * 2); c.fillStyle = 'rgba(60,20,20,.75)'; c.fill(); });
  if (f.wrinkle) { c.strokeStyle = 'rgba(70,30,28,.45)'; c.lineWidth = 2; [-1, 1].forEach(s => { for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(cx + s * nw * .12, ny - nw * (1.1 - i * .25)); c.lineTo(cx + s * nw * .4, ny - nw * (1.0 - i * .25)); c.stroke(); } }); }
  c.restore();
}
function mouth(cx, my, mw, type, f) {
  const mh = mw * .2, lip = f.lip || '#c0705f', lipD = dark(lip, .25);
  const L = [cx - mw / 2, my], Rr = [cx + mw / 2, my];
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  const closed = (up, down, lowFull = 1) => { // corners offset: up (positive raises corners)
    const l = [L[0], my - up], r = [Rr[0], my - up];
    c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(cx - mw * .2, my - mh * .7, cx - mw * .08, my - mh * .62); c.quadraticCurveTo(cx, my - mh * .45, cx + mw * .08, my - mh * .62); c.quadraticCurveTo(cx + mw * .2, my - mh * .7, r[0], r[1]);
    c.quadraticCurveTo(cx, my + down, l[0], l[1]); c.closePath(); c.fillStyle = lipD; c.fill();
    c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(cx, my + down, r[0], r[1]); c.quadraticCurveTo(cx + mw * .1, my + down + mh * 1.1 * lowFull, cx, my + down + mh * 1.05 * lowFull); c.quadraticCurveTo(cx - mw * .1, my + down + mh * 1.1 * lowFull, l[0], l[1]); c.closePath(); c.fillStyle = lip; c.fill();
    c.beginPath(); c.ellipse(cx - mw * .05, my + down + mh * .5, mw * .12, mh * .2, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,240,235,.4)'; c.fill();
    c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(cx, my + down, r[0], r[1]); c.lineWidth = 2.8; c.strokeStyle = 'rgba(70,20,25,.85)'; c.stroke();
    c.beginPath(); c.ellipse(cx, my + down + mh * 1.9, mw * .16, mh * .35, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(90,40,30,.12)'; c.fill();
  };
  const open = (w, top, bot, cornerUp, teethTop = true, teethBot = false, tongue = true) => {
    const l = [cx - w / 2, my - cornerUp], r = [cx + w / 2, my - cornerUp];
    const hole = () => { c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(cx, my - top, r[0], r[1]); c.quadraticCurveTo(cx, my + bot, l[0], l[1]); c.closePath(); };
    hole(); c.fillStyle = '#3e1219'; c.fill(); c.save(); hole(); c.clip();
    if (tongue) { c.beginPath(); c.ellipse(cx, my + bot * .75, w * .3, bot * .35, 0, 0, Math.PI * 2); c.fillStyle = '#c4505e'; c.fill(); }
    if (teethTop) { c.beginPath(); c.moveTo(l[0], l[1] - 4); c.quadraticCurveTo(cx, my - top - 4, r[0], r[1] - 4); c.lineTo(r[0], r[1] + mh * .6); c.quadraticCurveTo(cx, my - top + mh * 1.3, l[0], l[1] + mh * .6); c.closePath(); c.fillStyle = '#f5f0e6'; c.fill(); c.strokeStyle = 'rgba(120,100,90,.35)'; c.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx + i * w * .11, my - top * .7); c.lineTo(cx + i * w * .11, my - top * .2 + mh * .6); c.stroke(); } }
    if (teethBot) { c.beginPath(); c.moveTo(l[0], l[1] + 4); c.quadraticCurveTo(cx, my + bot + 4, r[0], r[1] + 4); c.lineTo(r[0], r[1] - mh * .5); c.quadraticCurveTo(cx, my + bot - mh * 1.1, l[0], l[1] - mh * .5); c.closePath(); c.fillStyle = '#ece5d8'; c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(cx, my - top - mh * 1.2, r[0], r[1]); c.quadraticCurveTo(cx, my - top, l[0], l[1]); c.closePath(); c.fillStyle = lipD; c.fill();
    c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo(cx, my + bot, r[0], r[1]); c.quadraticCurveTo(cx, my + bot + mh * 1.3, l[0], l[1]); c.closePath(); c.fillStyle = lip; c.fill();
    c.beginPath(); c.ellipse(cx - w * .05, my + bot + mh * .5, w * .12, mh * .22, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,240,235,.4)'; c.fill();
    hole(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(60,15,20,.8)'; c.stroke();
  };
  if (type === 'neutral') closed(1, mh * .15);
  if (type === 'sad') closed(-mh * 1.1, -mh * .2, 1.15);
  if (type === 'smirk') { c.save(); c.translate(cx, my); c.rotate(-.12); c.translate(-cx, -my); closed(mh * .5, mh * .2); c.restore(); c.strokeStyle = 'rgba(80,35,30,.45)'; c.lineWidth = 2.2; c.beginPath(); c.arc(Rr[0] + 2, my - mh * 1.4, mh * .9, .3, 1.6); c.stroke(); }
  if (type === 'smile') { open(mw * 1.15, mh * .2, mh * 2.2, mh * 1.3, true, false, true);
    c.strokeStyle = 'rgba(80,35,30,.4)'; c.lineWidth = 2.4; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(cx + s * mw * .55, my - mh * 4); c.quadraticCurveTo(cx + s * mw * .75, my - mh * 1.5, cx + s * mw * .68, my + mh * .2); c.stroke(); }); }
  if (type === 'O') open(mw * .62, mh * 1.4, mh * 3.6, 0, true, false, true);
  if (type === 'grimace') open(mw * 1.1, mh * .8, mh * 1.6, -mh * .3, true, true, false);
  if (type === 'gross') { c.save(); c.translate(cx, my); c.rotate(.08); c.translate(-cx, -my); open(mw * .95, mh * .3, mh * 1.2, -mh * .8, true, false, false); c.restore();
    c.beginPath(); c.moveTo(cx - mw * .12, my + mh * .9); c.quadraticCurveTo(cx - mw * .02, my + mh * 4.2, cx + mw * .16, my + mh * .9); c.closePath(); c.fillStyle = '#d6606e'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(60,15,20,.8)'; c.stroke(); }
  c.restore();
}
// Draws a full face inside head (cx, top, W, H)
function face(cx, top, W, H, expr, f) {
  const x = EXP[expr] || EXP.neutral, ff = Object.assign({}, f, { wrinkle: x.wrinkle });
  const eyeY = top + H * (f.eyeY || .5), dx = W * (f.eyeDX || .2), ew = W * (f.ew || .19), eh = W * (f.eh || .085);
  const browY = eyeY - eh * 2.6, noseY = top + H * (f.noseY || .7), mY = top + H * (f.mouthY || .81), mw = W * (f.mw || .34);
  if (x.cheek) [-1, 1].forEach(s => { const g = c.createRadialGradient(cx + s * W * .27, eyeY + H * .17, 0, cx + s * W * .27, eyeY + H * .17, W * .17); g.addColorStop(0, 'rgba(230,90,90,.28)'); g.addColorStop(1, 'rgba(230,90,90,0)'); c.fillStyle = g; c.fillRect(cx - W, top, W * 2, H); });
  if (f.age) { c.save(); c.strokeStyle = `rgba(90,40,30,${.2 + f.age * .15})`; c.lineWidth = 2.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - W * .22, browY - H * (.07 + i * .04)); c.quadraticCurveTo(cx, browY - H * (.09 + i * .04) + (x.arch ? -4 : 0), cx + W * .22, browY - H * (.07 + i * .04)); c.stroke(); }
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(cx + s * W * .14, noseY - H * .02); c.quadraticCurveTo(cx + s * W * .24, mY - H * .02, cx + s * W * .2, mY + H * .05); c.stroke(); }); c.restore(); }
  [-1, 1].forEach(s => { const op = x.smug && s === -1 ? x.open * 1.05 : x.open; eye(cx + s * dx, eyeY, ew, eh, s, op, x.lr, f); });
  [-1, 1].forEach(s => { let dy = x.bdy * W, inUp = x.bin * W; if (x.smug) dy = s === 1 ? -.06 * W : .01 * W; brow(cx + s * dx, browY, ew * 1.35, s, dy, inUp, x.arch ? 1 : 0, f.browCol || '#3a2a22', W * (f.browTh || .04)); });
  nose(cx, noseY, W * (f.nw || .15), f.skin, ff);
  if (!f.noMouth) mouth(cx, mY, mw, x.mouth, f);
  if (x.tears) [-1, 1].forEach(s => { const tx = cx + s * dx + s * ew * .1; c.save(); const g = c.createLinearGradient(0, eyeY, 0, top + H); g.addColorStop(0, 'rgba(150,210,245,.85)'); g.addColorStop(1, 'rgba(150,210,245,.25)');
    c.beginPath(); c.moveTo(tx - 4, eyeY + eh * .7); c.quadraticCurveTo(tx - 8, eyeY + H * .2, tx - 3, top + H * .92); c.lineTo(tx + 6, top + H * .9); c.quadraticCurveTo(tx + 6, eyeY + H * .2, tx + 5, eyeY + eh * .7); c.closePath(); c.fillStyle = g; c.fill();
    c.beginPath(); c.arc(tx, top + H * .9, 6, 0, Math.PI * 2); c.fillStyle = 'rgba(170,225,250,.9)'; c.fill(); c.restore(); });
}
function drawHead(cx, top, W, H, skin, expr, f, extras = {}) {
  const hp = headPath(cx, top, W, H, f.jaw || .72, f.chin || .3);
  // neck shadow under jaw handled by body; ears
  ear(cx - W * .49, top + H * .55, H * .2, skin, -1); ear(cx + W * .49, top + H * .55, H * .2, skin, 1);
  shade(hp, skin, [cx - W * .55, top, cx + W * .55, top + H], { hl: .22, sh: .38, ao: .12, top: .1, lw: 3 });
  if (extras.under) { c.save(); hp(); c.clip(); extras.under(); c.restore(); }
  face(cx, top, W, H, expr, Object.assign({ skin }, f));
  if (expr === 'gross') { c.save(); hp(); c.clip(); const g = c.createLinearGradient(0, top + H * .35, 0, top + H); g.addColorStop(0, 'rgba(120,200,80,0)'); g.addColorStop(1, 'rgba(110,190,70,.55)'); c.fillStyle = g; c.fillRect(cx - W, top, W * 2, H * 1.1); c.restore(); }
  return hp;
}
function hairStrands(path, box, col, n = 40, seed = 1, len = 40, dir = [0, 1]) {
  c.save(); path(); c.clip(); let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; };
  for (let i = 0; i < n; i++) { const x = box[0] + rnd() * (box[2] - box[0]), y = box[1] + rnd() * (box[3] - box[1]);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dir[0] * len * .5 + (rnd() - .5) * 10, y + dir[1] * len * .5, x + dir[0] * len, y + dir[1] * len); c.lineWidth = 2 + rnd() * 2; c.strokeStyle = i % 3 ? col : 'rgba(255,240,220,.18)'; c.stroke(); }
  c.restore();
}
function neck(cx, y0, y1, w, skin) {
  shade(RR(cx - w / 2, y0, w, y1 - y0, w * .3), skin, [cx - w / 2, y0, cx + w / 2, y1], { hl: .15, sh: .4, ao: 0, lw: 3 });
  c.save(); c.beginPath(); c.ellipse(cx, y0 + 6, w * .55, 18, 0, 0, Math.PI * 2); c.clip(); c.restore();
  const g = c.createLinearGradient(0, y0, 0, y0 + 40); g.addColorStop(0, 'rgba(60,25,20,.4)'); g.addColorStop(1, 'rgba(60,25,20,0)'); c.fillStyle = g; c.fillRect(cx - w / 2 + 2, y0, w - 4, 40);
}

// ================= 1. THE BOSS =================
function boss(cx, x, y, s, expr = 'smug', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#e9b48f', shirt = '#a9cdee', vest = '#ff7a1a', pants = '#2f3a52';
  // legs
  limb([-44, -430], [-50, -230], [-50, -50], 86, 62, pants, { folds: [[[-60, -260], [-46, -250], [-30, -262]]] }); limb([44, -430], [52, -230], [56, -50], 86, 62, pants, { folds: [[[40, -270], [54, -258], [70, -270]]] });
  shoe(-56, 0, 120, '#6b4226', -1, { laces: true, sole: '#2a1d16' }); shoe(62, 0, 120, '#6b4226', 1, { laces: true, sole: '#2a1d16' });
  // torso with big belly
  const torso = () => { c.beginPath(); c.moveTo(-110, -720); c.bezierCurveTo(-140, -690, -162, -520, -136, -440); c.bezierCurveTo(-112, -384, -50, -372, 0, -372); c.bezierCurveTo(50, -372, 112, -384, 136, -440); c.bezierCurveTo(162, -520, 140, -690, 110, -720); c.quadraticCurveTo(0, -742, -110, -720); c.closePath(); };
  shade(torso, shirt, [-162, -740, 162, -370], { after: () => {
    folds([[[-120, -520], [-60, -500], [-20, -540]], [[60, -470], [110, -480], [130, -520]], [[-40, -430], [0, -420], [40, -432]]], .18, 3);
    // vest panels
    const vl = () => { c.beginPath(); c.moveTo(-200, -760); c.lineTo(-62, -735); c.quadraticCurveTo(-80, -560, -62, -360); c.lineTo(-200, -360); c.closePath(); };
    const vr = () => { c.beginPath(); c.moveTo(200, -760); c.lineTo(62, -735); c.quadraticCurveTo(80, -560, 62, -360); c.lineTo(200, -360); c.closePath(); };
    shade(vl, vest, [-200, -760, -60, -360], { hl: .25, sh: .3, lw: 3 }); shade(vr, vest, [60, -760, 200, -360], { hl: .15, sh: .45, lw: 3 });
    c.fillStyle = '#e9ecef'; c.fillRect(-200, -545, 140, 22); c.fillRect(62, -545, 140, 22); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-200, -545, 140, 6); c.fillRect(62, -545, 140, 6);
    c.strokeStyle = 'rgba(40,20,20,.3)'; c.lineWidth = 2; [-545, -523].forEach(yy => { c.beginPath(); c.moveTo(-200, yy); c.lineTo(-62, yy); c.moveTo(62, yy); c.lineTo(200, yy); c.stroke(); });
    shade(RR(90, -680, 50, 50, 6), dark(vest, .15), [90, -680, 140, -630], { lw: 2.5, ao: .1 }); c.fillStyle = '#d93b2b'; c.fillRect(104, -700, 7, 40); c.fillStyle = '#2b2b2b'; c.fillRect(116, -696, 6, 34);
  } });
  // buttons, tie, collar
  [-680, -620, -560, -500, -440].forEach(by => { c.beginPath(); c.arc(-2, by, 5, 0, Math.PI * 2); c.fillStyle = '#eef4fa'; c.fill(); ol(2); });
  const tie = () => { c.beginPath(); c.moveTo(-14, -716); c.lineTo(14, -716); c.lineTo(10, -696); c.lineTo(30, -520); c.lineTo(2, -480); c.lineTo(-26, -520); c.lineTo(-10, -696); c.closePath(); };
  shade(tie, '#b8231c', [-30, -720, 30, -480], { hl: .25, sh: .4 }); c.save(); tie(); c.clip(); c.strokeStyle = 'rgba(255,220,120,.35)'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-40, -700 + i * 30); c.lineTo(40, -660 + i * 30); c.stroke(); } c.restore();
  shade(RR(-17, -730, 34, 22, 6), '#a81f19', [-17, -730, 17, -708], { lw: 2.5 });
  [-1, 1].forEach(sd => shade(() => { c.beginPath(); c.moveTo(sd * 16, -732); c.lineTo(sd * 70, -738); c.lineTo(sd * 40, -690); c.closePath(); }, '#f4f7fa', [sd < 0 ? -70 : 16, -740, sd < 0 ? -16 : 70, -690], { lw: 2.5, ao: 0 }));
  shade(RR(-24, -388, 48, 28, 5), '#c9a03a', [-24, -388, 24, -360], { lw: 2.5 });
  // arms: left hangs relaxed, right holds the clipboard against the belly
  limb([-118, -700], [-162, -590], [-152, -470], 60, 46, shirt, { folds: [[[-160, -620], [-148, -606], [-160, -592]]] });
  hand(-152, -476, 84, .06, sk, 'relax', 1);
  limb([118, -700], [178, -600], [136, -520], 60, 46, shirt);
  c.save(); c.translate(36, -610); c.rotate(-.12);
  shade(RR(-20, -110, 120, 160, 10), '#a6713d', [-20, -110, 100, 50], { hl: .2, sh: .35 }); shade(RR(-6, -94, 92, 132, 3), '#fbfbf7', [-6, -94, 86, 38], { hl: 0, sh: .12, lw: 2 });
  c.strokeStyle = '#8c98a6'; c.lineWidth = 3; [-74, -58, -42, -26, -10].forEach((ly, i) => { c.beginPath(); c.moveTo(6, ly); c.lineTo(i === 4 ? 40 : 72, ly); c.stroke(); });
  c.strokeStyle = '#2a8a50'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, 6); c.lineTo(26, 20); c.lineTo(60, -16); c.stroke();
  shade(RR(16, -122, 48, 22, 5), '#c7ccd2', [16, -122, 64, -100], { lw: 2.5 }); c.restore();
  hand(140, -524, 82, 1.75, sk, 'grip', 1);
  // neck + head
  neck(0, -770, -720, 92, sk);
  const top = -930, W = 168, H = 200;
  const hp = drawHead(0, top, W, H, sk, expr, { iris: '#4d7091', browCol: '#8a7a6a', browTh: .05, jaw: .95, chin: .55, age: 1, eyeY: .5, noseY: .7, mouthY: .86, mw: .32, nw: .2, lip: '#b8705f' });
  // jowls
  c.save(); c.strokeStyle = 'rgba(90,40,30,.3)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-W * .38, top + H * .86); c.quadraticCurveTo(-W * .3, top + H * .98, -W * .12, top + H * 1.0); c.moveTo(W * .38, top + H * .86); c.quadraticCurveTo(W * .3, top + H * .98, W * .12, top + H * 1.0); c.stroke(); c.restore();
  // walrus mustache
  const up = expr === 'shock' || expr === 'scared';
  const mus = () => { c.beginPath(); const my = top + H * .755; c.moveTo(0, my - 8);
    if (!up) { c.bezierCurveTo(-30, my - 18, -78, my - 10, -84, my + 34); c.quadraticCurveTo(-50, my + 18, -24, my + 26); c.quadraticCurveTo(0, my + 16, 24, my + 26); c.quadraticCurveTo(50, my + 18, 84, my + 34); c.bezierCurveTo(78, my - 10, 30, my - 18, 0, my - 8); }
    else { c.bezierCurveTo(-34, my - 16, -80, my - 20, -96, my - 44); c.quadraticCurveTo(-70, my + 10, -24, my + 14); c.quadraticCurveTo(0, my + 6, 24, my + 14); c.quadraticCurveTo(70, my + 10, 96, my - 44); c.bezierCurveTo(80, my - 20, 34, my - 16, 0, my - 8); }
    c.closePath(); };
  shade(mus, '#8b7564', [-96, top + H * .7, 96, top + H * .9], { hl: .3, sh: .3, lw: 2.5 });
  hairStrands(mus, [-96, top + H * .7, 96, top + H * .92], 'rgba(60,40,30,.35)', 34, 3, 18, [0, 1]);
  // glasses
  const gy = top + H * .5; c.save();
  [-1, 1].forEach(sd => { const gp = RR(sd * W * .2 - 32, gy - 22, 64, 46, 14); gp(); c.fillStyle = 'rgba(200,225,250,.12)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#3b2a22'; c.stroke();
    c.beginPath(); c.moveTo(sd * W * .2 - 18, gy - 12); c.lineTo(sd * W * .2 - 4, gy + 2); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); });
  c.beginPath(); c.moveTo(-W * .2 + 32, gy - 6); c.quadraticCurveTo(0, gy - 14, W * .2 - 32, gy - 6); c.lineWidth = 4; c.strokeStyle = '#3b2a22'; c.stroke();
  c.beginPath(); c.moveTo(-W * .2 - 32, gy - 8); c.lineTo(-W * .48, gy - 12); c.moveTo(W * .2 + 32, gy - 8); c.lineTo(W * .48, gy - 12); c.stroke(); c.restore();
  // grey side hair under helmet
  [-1, 1].forEach(sd => { const hpth = () => { c.beginPath(); c.moveTo(sd * W * .44, top + H * .3); c.quadraticCurveTo(sd * W * .54, top + H * .45, sd * W * .5, top + H * .58); c.lineTo(sd * W * .44, top + H * .52); c.closePath(); }; shade(hpth, '#b5aca2', [-W, top, W, top + H], { lw: 2, hl: .2, sh: .2 }); });
  // hard hat
  const dome = () => { c.beginPath(); c.moveTo(-W * .6, top + H * .28); c.bezierCurveTo(-W * .62, top - H * .42, W * .62, top - H * .42, W * .6, top + H * .28); c.closePath(); };
  shade(dome, '#ffc81f', [-W * .62, top - H * .35, W * .62, top + H * .28], { hl: .45, sh: .35, top: .2 });
  c.save(); dome(); c.clip(); shade(() => { c.beginPath(); c.moveTo(-12, top + H * .28); c.lineTo(-9, top - H * .3); c.lineTo(9, top - H * .3); c.lineTo(12, top + H * .28); c.closePath(); }, '#e9a90c', [-12, top - H * .3, 12, top + H * .28], { lw: 2.5 }); c.restore(); dome(); ol(3);
  const brim = () => { c.beginPath(); c.moveTo(-W * .78, top + H * .3); c.quadraticCurveTo(-W * .76, top + H * .2, -W * .6, top + H * .2); c.lineTo(W * .6, top + H * .2); c.quadraticCurveTo(W * .76, top + H * .2, W * .78, top + H * .3); c.quadraticCurveTo(0, top + H * .38, -W * .78, top + H * .3); c.closePath(); };
  shade(brim, '#ffc81f', [-W * .78, top + H * .18, W * .78, top + H * .38], { hl: .3, sh: .3 });
  c.beginPath(); c.ellipse(-W * .3, top - H * .02, 16, 14, 0, 0, Math.PI * 2); c.fillStyle = '#2a8a50'; c.fill(); ol(2);
  c.restore();
}

// ================= 2. DYNAMITE DAVE =================
function dynamite(x, y, k = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(k, k);
  [-1, 0, 1].forEach(i => { shade(RR(i * 26 - 13, -110, 26, 110, 6), '#c8312a', [i * 26 - 13, -110, i * 26 + 13, 0], { hl: .35, sh: .45 }); c.beginPath(); c.ellipse(i * 26, -110, 13, 5, 0, 0, Math.PI * 2); c.fillStyle = '#e9dcc0'; c.fill(); ol(2); });
  shade(RR(-42, -76, 84, 16, 3), '#2b2422', [-42, -76, 42, -60], { lw: 2 }); shade(RR(-42, -38, 84, 16, 3), '#2b2422', [-42, -38, 42, -22], { lw: 2 });
  c.beginPath(); c.moveTo(0, -112); c.bezierCurveTo(12, -140, -16, -150, 6, -174); c.lineWidth = 4; c.strokeStyle = '#3a2a1a'; c.stroke();
  const g = c.createRadialGradient(6, -176, 0, 6, -176, 40); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(.3, 'rgba(255,190,60,.8)'); g.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(6, -176, 40, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 6; c.beginPath(); c.moveTo(6 + Math.cos(a) * 10, -176 + Math.sin(a) * 10); c.lineTo(6 + Math.cos(a) * 28, -176 + Math.sin(a) * 28); c.lineWidth = 3; c.strokeStyle = i % 2 ? '#ffe27a' : '#ff9a2a'; c.stroke(); }
  c.restore();
}
function dave(cx, x, y, s, expr = 'scared', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#b9784a', shirt = '#efe3c6', ov = '#3f7d4c';
  // back arm (behind body) holding the dynamite
  limb([-60, -800], [100, -790], [250, -700], 46, 36, dark(shirt, .12), { hl: .1 });
  // knock-kneed legs in overalls
  limb([-36, -500], [6, -270], [-48, -50], 64, 50, ov, { folds: [[[-20, -300], [0, -280], [16, -300]]] }); limb([36, -500], [-6, -270], [50, -50], 64, 50, ov, { folds: [[[-6, -320], [10, -300], [26, -318]]] });
  shoe(-60, 0, 108, '#5c3b22', -1, { laces: true }); shoe(62, 0, 108, '#5c3b22', 1, { laces: true });
  c.save(); c.translate(0, -480); c.rotate(-.1); c.translate(0, 480);
  // torso (shirt), bib
  const torso = () => { c.beginPath(); c.moveTo(-86, -812); c.quadraticCurveTo(-96, -660, -72, -480); c.lineTo(72, -480); c.quadraticCurveTo(96, -660, 86, -812); c.quadraticCurveTo(0, -830, -86, -812); c.closePath(); };
  shade(torso, shirt, [-96, -830, 96, -480], { after: () => folds([[[-70, -760], [-40, -740], [-20, -770]], [[40, -730], [60, -700], [74, -730]]], .16) });
  const bib = () => { c.beginPath(); c.moveTo(-64, -680); c.lineTo(64, -680); c.lineTo(76, -480); c.quadraticCurveTo(0, -468, -76, -480); c.closePath(); };
  shade(bib, ov, [-76, -680, 76, -470], { after: () => { shade(RR(-30, -660, 60, 50, 6), dark(ov, .1), [-30, -660, 30, -610], { lw: 2.5, ao: .1 }); c.fillStyle = '#d93b2b'; c.fillRect(-12, -676, 6, 36); c.fillStyle = '#2f5fb0'; c.fillRect(4, -672, 6, 30); } });
  [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * 52, -680); c.lineTo(sd * 60, -812); c.lineWidth = 18; c.strokeStyle = OL; c.stroke(); c.lineWidth = 13; c.strokeStyle = ov; c.stroke(); c.beginPath(); c.arc(sd * 52, -680, 9, 0, Math.PI * 2); c.fillStyle = '#d9b13a'; c.fill(); ol(2); });
  shade(RR(-80, -500, 160, 34, 8), dark(ov, .08), [-80, -500, 80, -466], { lw: 3 });
  // neck + bandana
  neck(0, -870, -808, 50, sk);
  c.beginPath(); c.arc(4, -846, 7, 0, Math.PI * 2); c.fillStyle = 'rgba(80,35,20,.25)'; c.fill();
  shade(() => { c.beginPath(); c.moveTo(-50, -822); c.quadraticCurveTo(0, -800, 50, -822); c.lineTo(6, -748); c.closePath(); }, '#c0302a', [-50, -825, 50, -748], { lw: 3 });
  c.fillStyle = 'rgba(255,255,255,.7)'; [[-20, -812], [16, -808], [0, -785], [-6, -800], [24, -818]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 3, 0, Math.PI * 2); c.fill(); });
  // front arm reaching out to dynamite
  if (!o.carry) {
    c.save(); c.translate(300, -640); c.rotate(.15); dynamite(0, 40, 1.15, o.t || 0); c.restore();
    limb([70, -800], [190, -830], [270, -700], 46, 36, shirt, { folds: [[[160, -820], [176, -800], [168, -786]]] });
    hand(256, -700, 72, -1.0, sk, 'grip', 1);
    hand(246, -704, 72, -.6, sk, 'grip', 1);
  }
  // head leaning back
  c.save(); c.translate(0, -860); c.rotate(-.1); c.translate(-10, 860);
  const top = -1010, W = 118, H = 168;
  const hp = drawHead(0, top, W, H, sk, expr, { iris: '#5a7a3a', browCol: '#2a1a14', jaw: .66, chin: .34, eyeY: .5, noseY: .72, mouthY: .84, mw: .34, nw: .15, lip: '#a8604c', look: o.carry ? 0 : .8 });
  // stubble short hair at sides
  [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * W * .46, top + H * .32); c.quadraticCurveTo(sd * W * .54, top + H * .45, sd * W * .48, top + H * .56); c.lineWidth = 10; c.strokeStyle = '#1e1410'; c.stroke(); });
  // sweat
  [[W * .42, top + H * .45, 8], [-W * .46, top + H * .52, 7], [W * .45, top + H * .66, 6]].forEach(([dx, dy, r]) => { c.beginPath(); c.moveTo(dx, dy - r * 1.8); c.bezierCurveTo(dx + r * .4, dy - r, dx + r, dy - r * .2, dx + r, dy + r * .3); c.arc(dx, dy + r * .3, r, 0, Math.PI); c.bezierCurveTo(dx - r, dy - r * .2, dx - r * .4, dy - r, dx, dy - r * 1.8); c.fillStyle = 'rgba(170,225,250,.9)'; c.fill(); ol(1.8, 'rgba(60,110,150,.8)'); c.beginPath(); c.arc(dx - r * .35, dy + r * .1, r * .25, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); });
  // oversized helmet, tilted and low
  c.save(); c.translate(0, top + H * .3); c.rotate(-.12); c.translate(0, -(top + H * .3));
  const dome = () => { c.beginPath(); c.moveTo(-W * .72, top + H * .36); c.bezierCurveTo(-W * .74, top - H * .4, W * .74, top - H * .4, W * .72, top + H * .36); c.closePath(); };
  shade(dome, '#ffc81f', [-W * .74, top - H * .35, W * .74, top + H * .36], { hl: .45, sh: .35, top: .2 });
  c.save(); dome(); c.clip(); shade(() => { c.beginPath(); c.moveTo(-11, top + H * .36); c.lineTo(-8, top - H * .3); c.lineTo(8, top - H * .3); c.lineTo(11, top + H * .36); c.closePath(); }, '#e9a90c', [-11, top - H * .3, 11, top + H * .36], { lw: 2.5 }); c.restore(); dome(); ol(3);
  const brim = () => { c.beginPath(); c.moveTo(-W * .92, top + H * .38); c.quadraticCurveTo(-W * .9, top + H * .28, -W * .72, top + H * .28); c.lineTo(W * .72, top + H * .28); c.quadraticCurveTo(W * .9, top + H * .28, W * .92, top + H * .38); c.quadraticCurveTo(0, top + H * .46, -W * .92, top + H * .38); c.closePath(); };
  shade(brim, '#ffc81f', [-W * .92, top + H * .26, W * .92, top + H * .46], { hl: .3, sh: .3 });
  c.restore(); c.restore();
  c.restore();
  c.restore();
}

// ================= 3. CARL =================
function carGuy(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#dca27a', jk = '#b7392f', pants = '#4f6fae';
  // flared trousers
  [-1, 1].forEach(sd => { const lg = () => { c.beginPath(); c.moveTo(sd * 80, -500); c.lineTo(sd * 6, -500); c.lineTo(sd * 14, -40); c.lineTo(sd * 112, -40); c.quadraticCurveTo(sd * 84, -260, sd * 80, -500); c.closePath(); };
    shade(lg, pants, sd < 0 ? [-112, -500, -6, -40] : [6, -500, 112, -40], { after: () => folds([[[sd * 30, -300], [sd * 50, -280], [sd * 70, -300]], [[sd * 40, -150], [sd * 60, -130], [sd * 90, -150]]], .18) }); });
  shoe(-60, 0, 120, '#efe9df', -1, { sole: '#3a2a20', h: 56 }); shoe(64, 0, 120, '#efe9df', 1, { sole: '#3a2a20', h: 56 });
  // back arm
  limb([-96, -790], [-130, -620], [-110, -470], 58, 46, jk); hand(-110, -470, 80, .1, sk, 'relax', 1);
  // jacket
  const torso = () => { c.beginPath(); c.moveTo(-104, -812); c.quadraticCurveTo(-118, -660, -96, -470); c.lineTo(96, -470); c.quadraticCurveTo(118, -660, 104, -812); c.quadraticCurveTo(0, -834, -104, -812); c.closePath(); };
  shade(torso, jk, [-118, -834, 118, -470], { after: () => {
    c.strokeStyle = 'rgba(30,10,10,.28)'; c.lineWidth = 9; for (let i = -120; i <= 120; i += 34) { c.beginPath(); c.moveTo(i, -840); c.lineTo(i, -460); c.stroke(); } for (let j = -820; j <= -460; j += 34) { c.beginPath(); c.moveTo(-130, j); c.lineTo(130, j); c.stroke(); }
    c.strokeStyle = 'rgba(255,215,120,.28)'; c.lineWidth = 3; for (let i = -103; i <= 120; i += 34) { c.beginPath(); c.moveTo(i, -840); c.lineTo(i, -460); c.stroke(); }
    c.beginPath(); c.moveTo(-34, -830); c.lineTo(0, -640); c.lineTo(34, -830); c.closePath(); c.fillStyle = '#f3ead6'; c.fill();
    c.beginPath(); c.moveTo(-16, -826); c.lineTo(0, -760); c.lineTo(16, -826); c.closePath(); c.fillStyle = sk; c.fill();
    folds([[[-80, -600], [-60, -580], [-40, -604]], [[50, -540], [70, -520], [90, -544]]], .2);
  } });
  c.beginPath(); c.moveTo(-14, -822); c.quadraticCurveTo(0, -776, 14, -822); c.lineWidth = 3; c.strokeStyle = '#d8b04a'; c.stroke(); c.beginPath(); c.arc(0, -778, 6, 0, Math.PI * 2); c.fillStyle = '#e9c25a'; c.fill(); ol(1.5);
  [-1, 1].forEach(sd => { shade(() => { c.beginPath(); c.moveTo(sd * 34, -830); c.lineTo(0, -640); c.lineTo(sd * 40, -690); c.lineTo(sd * 82, -790); c.closePath(); }, dark(jk, .2), [sd < 0 ? -82 : 0, -830, sd < 0 ? 0 : 82, -640], { lw: 2.5 });
    shade(() => { c.beginPath(); c.moveTo(sd * 28, -834); c.lineTo(sd * 112, -820); c.lineTo(sd * 54, -760); c.closePath(); }, '#f3ead6', [sd < 0 ? -112 : 28, -834, sd < 0 ? -28 : 112, -760], { lw: 2.5, ao: 0 }); });
  [-600, -540].forEach(by => { c.beginPath(); c.arc(0, by, 7, 0, Math.PI * 2); c.fillStyle = '#d8b04a'; c.fill(); ol(2); });
  neck(0, -868, -806, 58, sk);
  // front arm: thumbs up
  limb([98, -790], [190, -700], [190, -880], 58, 46, jk); hand(194, -884, 84, Math.PI + .15, sk, 'thumb', -1);
  // head
  const top = -1010, W = 132, H = 170;
  // sideburns under (drawn in head clip)
  drawHead(0, top, W, H, sk, expr, { iris: '#5a3a22', browCol: '#1c1418', browTh: .05, jaw: .82, chin: .42, eyeY: .52, noseY: .72, mouthY: .84, mw: .36, nw: .16, lip: '#b06a58' },
    { under: () => { [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * W * .55, top + H * .3); c.lineTo(sd * W * .55, top + H * .72); c.quadraticCurveTo(sd * W * .44, top + H * .74, sd * W * .4, top + H * .66); c.lineTo(sd * W * .4, top + H * .3); c.closePath(); c.fillStyle = '#1c1418'; c.fill(); }); } });
  // pompadour
  const hair = () => { c.beginPath(); c.moveTo(-W * .52, top + H * .42); c.bezierCurveTo(-W * .62, top - H * .2, -W * .1, top - H * .42, W * .45, top - H * .3); c.bezierCurveTo(W * .75, top - H * .22, W * .72, top + H * .05, W * .52, top + H * .08);
    c.lineTo(W * .52, top + H * .42); c.quadraticCurveTo(W * .44, top + H * .2, W * .2, top + H * .17); c.bezierCurveTo(W * .0, top + H * .1, -W * .3, top + H * .2, -W * .44, top + H * .3); c.closePath(); };
  shade(hair, '#1f1a22', [-W * .62, top - H * .42, W * .75, top + H * .42], { hl: .3, sh: .3, top: .15 });
  hairStrands(hair, [-W * .6, top - H * .4, W * .7, top + H * .2], 'rgba(255,255,255,.12)', 40, 7, 50, [1, -.2]);
  c.beginPath(); c.moveTo(-W * .35, top - H * .1); c.bezierCurveTo(-W * .1, top - H * .32, W * .2, top - H * .32, W * .48, top - H * .2); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
  c.restore();
}

// ================= 4. SUNNY =================
function hippie(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#7b4a2c', pants = '#d8bd8a';
  [-1, 1].forEach(sd => { const lg = () => { c.beginPath(); c.moveTo(sd * 76, -500); c.lineTo(sd * 6, -500); c.lineTo(sd * 12, -40); c.lineTo(sd * 108, -40); c.quadraticCurveTo(sd * 80, -260, sd * 76, -500); c.closePath(); };
    shade(lg, pants, sd < 0 ? [-108, -500, -6, -40] : [6, -500, 108, -40], { after: () => folds([[[sd * 30, -280], [sd * 50, -260], [sd * 70, -280]]], .16) }); });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.beginPath(); c.ellipse(-56 + Math.cos(a) * 14, -230 + Math.sin(a) * 14, 10, 7, a, 0, Math.PI * 2); c.fillStyle = '#e8579a'; c.fill(); ol(1.5); } c.beginPath(); c.arc(-56, -230, 8, 0, Math.PI * 2); c.fillStyle = '#f3c540'; c.fill(); ol(1.5);
  shoe(-56, 0, 104, '#9a5a2a', -1, { h: 48 }); shoe(60, 0, 104, '#9a5a2a', 1, { h: 48 });
  // afro back mass
  const top = -1000, W = 120, H = 162;
  const afro = () => { c.beginPath(); const N = 26, R = W * 1.25; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, a2 = (i + 1) / N * Math.PI * 2, rr = R * (1 + .05 * Math.sin(i * 2.3)); const cy0 = top + H * .25;
    if (!i) c.moveTo(Math.cos(a) * rr, cy0 + Math.sin(a) * rr * .95); c.quadraticCurveTo(Math.cos((a + a2) / 2) * rr * 1.1, cy0 + Math.sin((a + a2) / 2) * rr * 1.05, Math.cos(a2) * rr, cy0 + Math.sin(a2) * rr * .95); } c.closePath(); };
  shade(afro, '#2a1a12', [-W * 1.4, top - H, W * 1.4, top + H * 1.6], { hl: .25, sh: .4 });
  c.save(); afro(); c.clip(); for (let i = 0; i < 180; i++) { const a = i * 2.399, d = W * 1.3 * Math.sqrt((i + .5) / 180); const px = Math.cos(a) * d, py = top + H * .25 + Math.sin(a) * d; c.beginPath(); c.arc(px, py, 7, 0, Math.PI * 1.5); c.lineWidth = 2.5; c.strokeStyle = i % 4 ? 'rgba(0,0,0,.25)' : 'rgba(255,230,200,.14)'; c.stroke(); } c.restore();
  // back arm
  limb([-90, -790], [-120, -620], [-100, -470], 48, 38, '#e8579a'); hand(-100, -470, 72, .1, sk, 'relax', 1);
  // tie-dye top
  const torso = () => { c.beginPath(); c.moveTo(-92, -812); c.quadraticCurveTo(-104, -660, -84, -480); c.lineTo(84, -480); c.quadraticCurveTo(104, -660, 92, -812); c.quadraticCurveTo(0, -832, -92, -812); c.closePath(); };
  shade(torso, '#e8579a', [-104, -832, 104, -480], { after: () => { ['#f3c540', '#3fb3a8', '#7a5ad0', '#ff8a2a', '#e8579a', '#f3c540'].forEach((col, i) => { c.beginPath(); c.arc(14, -640, 150 - i * 26, 0, Math.PI * 2); c.lineWidth = 22; c.strokeStyle = col; c.globalAlpha = .75; c.stroke(); }); c.globalAlpha = 1; } });
  // fringe suede vest
  [-1, 1].forEach(sd => { const v = () => { c.beginPath(); c.moveTo(sd * 40, -826); c.lineTo(sd * 98, -810); c.quadraticCurveTo(sd * 112, -660, sd * 96, -540); c.lineTo(sd * 40, -540); c.closePath(); };
    shade(v, '#9c6a3a', sd < 0 ? [-112, -826, -40, -540] : [40, -826, 112, -540], { hl: .2, sh: .35 });
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(sd * (44 + i * 7), -542); c.lineTo(sd * (42 + i * 7), -500 + (i % 2) * 6); c.lineWidth = 3.5; c.strokeStyle = '#7d522a'; c.stroke(); } });
  neck(0, -866, -806, 50, sk);
  c.beginPath(); c.moveTo(-26, -822); c.quadraticCurveTo(0, -780, 26, -822); c.lineWidth = 3; c.strokeStyle = '#c99a3a'; c.stroke(); c.beginPath(); c.arc(0, -790, 9, 0, Math.PI * 2); c.lineWidth = 3; c.stroke();
  // front arm: peace sign
  limb([92, -790], [190, -760], [176, -930], 48, 38, '#e8579a'); hand(178, -930, 74, Math.PI - .05, sk, 'peace', 1);
  drawHead(0, top, W, H, sk, expr, { iris: '#3a2214', browCol: '#140c08', browTh: .045, jaw: .7, chin: .32, eyeY: .52, noseY: .71, mouthY: .83, mw: .36, nw: .18, lip: '#8e4a3c', ew: .19 });
  // headband
  shade(() => { c.beginPath(); c.moveTo(-W * .56, top + H * .27); c.quadraticCurveTo(0, top + H * .12, W * .56, top + H * .27); c.lineTo(W * .55, top + H * .35); c.quadraticCurveTo(0, top + H * .2, -W * .55, top + H * .35); c.closePath(); }, '#2fa79c', [-W * .56, top + H * .12, W * .56, top + H * .35], { lw: 2.5 });
  // round shades for chill moods
  if (expr === 'happy' || expr === 'neutral' || expr === 'smug') { const gy = top + H * .52; [-1, 1].forEach(sd => { c.beginPath(); c.arc(sd * W * .2, gy, W * .15, 0, Math.PI * 2); const g = c.createLinearGradient(0, gy - 20, 0, gy + 20); g.addColorStop(0, 'rgba(120,60,170,.85)'); g.addColorStop(1, 'rgba(200,120,230,.7)'); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c99a3a'; c.stroke();
    c.beginPath(); c.arc(sd * W * .2 - 6, gy - 6, W * .07, Math.PI * 1.1, Math.PI * 1.6); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); }); c.beginPath(); c.moveTo(-W * .05, gy - 3); c.quadraticCurveTo(0, gy - 8, W * .05, gy - 3); c.lineWidth = 3.5; c.strokeStyle = '#c99a3a'; c.stroke(); }
  // hoop earring + daisy
  c.beginPath(); c.arc(-W * .5, top + H * .78, 15, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = '#d8aa3a'; c.stroke();
  const dx = W * .7, dy = top - H * .05; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; shade(E(dx + Math.cos(a) * 24, dy + Math.sin(a) * 24, 18, 8, a), '#fbfbf5', [dx - 40, dy - 40, dx + 40, dy + 40], { lw: 1.8, hl: .1, sh: .2, ao: 0 }); } shade(E(dx, dy, 13, 13), '#f2c230', [dx - 13, dy - 13, dx + 13, dy + 13], { lw: 2 });
  c.restore();
}

// ================= 5. LITTLE TIM =================
function kid(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#f2c7a2';
  limb([-30, -300], [-32, -170], [-34, -50], 44, 34, sk); limb([30, -300], [32, -170], [36, -50], 44, 34, sk);
  c.save(); c.translate(30, -190); c.rotate(.4); shade(RR(-18, -8, 36, 16, 5), '#e6be8a', [-18, -8, 18, 8], { lw: 2 }); c.restore();
  [-1, 1].forEach(sd => shade(RR(sd * 34 - 20, -96, 40, 30, 6), '#f7f7f2', [sd * 34 - 20, -96, sd * 34 + 20, -66], { lw: 2.5 }));
  shoe(-38, 0, 84, '#d8382b', -1, { laces: true, sole: '#f4f1ea' }); shoe(40, 0, 84, '#d8382b', 1, { laces: true, sole: '#f4f1ea' });
  shade(() => { c.beginPath(); c.moveTo(-66, -380); c.lineTo(66, -380); c.lineTo(72, -280); c.lineTo(6, -280); c.lineTo(0, -320); c.lineTo(-6, -280); c.lineTo(-72, -280); c.closePath(); }, '#2f3e5e', [-72, -380, 72, -280]);
  limb([-62, -560], [-84, -460], [-74, -380], 40, 32, sk); hand(-74, -382, 58, .1, sk, 'relax', 1);
  const torso = () => { c.beginPath(); c.moveTo(-62, -580); c.quadraticCurveTo(-72, -480, -66, -370); c.lineTo(66, -370); c.quadraticCurveTo(72, -480, 62, -580); c.quadraticCurveTo(0, -596, -62, -580); c.closePath(); };
  shade(torso, '#f7f7f2', [-72, -596, 72, -370], { after: () => { for (let j = -580; j < -370; j += 34) { c.fillStyle = '#2fa79c'; c.fillRect(-80, j, 160, 16); } folds([[[-40, -460], [-20, -440], [0, -462]]], .18); } });
  // short sleeves
  shade(() => { c.beginPath(); c.moveTo(-48, -588); c.quadraticCurveTo(-84, -580, -94, -540); c.lineTo(-96, -506); c.quadraticCurveTo(-76, -498, -54, -506); c.closePath(); }, '#f7f7f2', [-96, -588, -48, -500], { lw: 2.5, after: () => { c.fillStyle = '#2fa79c'; c.fillRect(-100, -560, 60, 14); } });
  neck(0, -626, -580, 40, sk);
  // ice-cream arm
  limb([62, -560], [150, -560], [170, -680], 40, 32, sk);
  shade(() => { c.beginPath(); c.moveTo(46, -588); c.quadraticCurveTo(96, -590, 112, -578); c.lineTo(114, -538); c.quadraticCurveTo(88, -534, 56, -536); c.closePath(); }, '#f7f7f2', [46, -592, 114, -534], { lw: 2.5, after: () => { c.fillStyle = '#2fa79c'; c.fillRect(70, -600, 14, 70); } });
  c.save(); c.translate(176, -720);
  shade(() => { c.beginPath(); c.moveTo(-26, -20); c.lineTo(26, -20); c.lineTo(0, 70); c.closePath(); }, '#d8a056', [-26, -20, 26, 70], { hl: .3, sh: .3 });
  c.save(); c.beginPath(); c.moveTo(-26, -20); c.lineTo(26, -20); c.lineTo(0, 70); c.closePath(); c.clip(); c.strokeStyle = 'rgba(120,70,30,.45)'; c.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 14 - 30, -20); c.lineTo(i * 14 + 30, 70); c.moveTo(i * 14 + 30, -20); c.lineTo(i * 14 - 30, 70); c.stroke(); } c.restore();
  shade(E(0, -48, 36, 32), '#f6a6bd', [-36, -80, 36, -16], { hl: .35, sh: .3 }); shade(E(2, -98, 28, 26), '#a6dcc4', [-26, -124, 30, -72], { hl: .35, sh: .3 });
  shade(() => { c.beginPath(); c.moveTo(-30, -36); c.quadraticCurveTo(-38, -4, -28, 10); c.quadraticCurveTo(-18, -2, -18, -30); c.closePath(); }, '#f6a6bd', [-38, -36, -18, 10], { lw: 2 });
  shade(E(4, -128, 9, 9), '#c8232a', [-5, -137, 13, -119], { lw: 2 }); c.restore();
  hand(170, -684, 58, Math.PI, sk, 'grip', -1);
  // big kid head
  const top = -800, W = 140, H = 180;
  drawHead(0, top, W, H, sk, expr, { iris: '#3f7fc8', browCol: '#a8742a', browTh: .04, jaw: .8, chin: .45, eyeY: .56, noseY: .74, mouthY: .85, mw: .3, nw: .12, lip: '#d0837a', ew: .2, eh: .1 },
    { under: () => { c.fillStyle = 'rgba(170,100,60,.55)'; [[-.3, .66], [-.24, .7], [-.34, .71], [-.2, .66], [.3, .66], [.24, .7], [.34, .71], [.2, .66]].forEach(([a, b]) => { c.beginPath(); c.arc(a * W, top + b * H, 2.6, 0, Math.PI * 2); c.fill(); }); } });
  if (expr === 'happy') { c.fillStyle = '#3e1219'; c.fillRect(-7, top + H * .845, 12, 14); }
  const hair = () => { c.beginPath(); c.moveTo(-W * .55, top + H * .5); c.bezierCurveTo(-W * .62, top - H * .12, W * .62, top - H * .12, W * .55, top + H * .5); c.quadraticCurveTo(W * .5, top + H * .3, W * .3, top + H * .3);
    for (let i = 0; i <= 8; i++) c.lineTo(W * .3 - i * W * .075, top + H * (.3 + (i % 2 ? .06 : 0))); c.quadraticCurveTo(-W * .5, top + H * .3, -W * .55, top + H * .5); c.closePath(); };
  shade(hair, '#d9a03c', [-W * .62, top - H * .1, W * .62, top + H * .5], { hl: .35, sh: .3, top: .2 });
  hairStrands(hair, [-W * .6, top - H * .1, W * .6, top + H * .35], 'rgba(150,90,20,.45)', 50, 11, 34, [.1, 1]);
  c.beginPath(); c.moveTo(0, top - H * .02); c.bezierCurveTo(-8, top - H * .2, 30, top - H * .22, 24, top - H * .1); c.lineWidth = 6; c.strokeStyle = '#b8822a'; c.stroke();
  c.restore();
}

// ================= 6. ROLLO (TV cameraman) =================
function camGuy(cx, x, y, s, expr = 'neutral', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#e8b48a', jk = '#5d7650', pants = '#5a4a34';
  limb([-46, -500], [-52, -270], [-56, -50], 80, 60, pants, { folds: [[[-70, -300], [-50, -284], [-30, -300]]] }); limb([46, -500], [54, -270], [60, -50], 80, 60, pants, { folds: [[[36, -310], [56, -294], [76, -310]]] });
  shoe(-62, 0, 116, '#4a3424', -1, { laces: true }); shoe(66, 0, 116, '#4a3424', 1, { laces: true });
  limb([-100, -790], [-136, -620], [-114, -470], 62, 48, jk); hand(-114, -470, 82, .1, sk, 'relax', 1);
  const torso = () => { c.beginPath(); c.moveTo(-108, -812); c.quadraticCurveTo(-122, -660, -100, -470); c.lineTo(100, -470); c.quadraticCurveTo(122, -660, 108, -812); c.quadraticCurveTo(0, -834, -108, -812); c.closePath(); };
  shade(torso, jk, [-122, -834, 122, -470], { after: () => {
    [[-52, -690], [52, -690], [-52, -560], [52, -560]].forEach(([px, py]) => { shade(RR(px - 34, py - 34, 68, 64, 6), dark(jk, .06), [px - 34, py - 34, px + 34, py + 30], { lw: 2.5, ao: .1 }); c.beginPath(); c.moveTo(px - 34, py - 14); c.lineTo(px + 34, py - 14); ol(2.5); });
    c.beginPath(); c.moveTo(0, -830); c.lineTo(0, -470); ol(3); folds([[[-90, -520], [-70, -500], [-50, -520]]], .2);
  } });
  neck(-6, -868, -806, 60, sk);
  // headphones round the neck
  c.beginPath(); c.arc(-6, -830, 70, Math.PI * .08, Math.PI * .92); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#4a4a52'; c.stroke();
  shade(E(-74, -800, 22, 28), '#2e2e36', [-96, -828, -52, -772], { lw: 3 }); shade(E(62, -800, 22, 28), '#2e2e36', [40, -828, 84, -772], { lw: 3 });
  // head (centred on the neck, turned to the viewfinder)
  const top = -1062, W = 156, H = 200, hx = -16;
  drawHead(hx, top, W, H, sk, expr, { iris: '#4f7a3e', browCol: '#5a3a1e', browTh: .05, jaw: .8, chin: .4, eyeY: .5, noseY: .7, mouthY: .85, mw: .3, nw: .17, lip: '#b06a5a', look: .6, noMouth: expr === 'neutral' });
  // full beard
  const beard = () => { c.beginPath(); c.moveTo(hx - W * .5, top + H * .5); c.bezierCurveTo(hx - W * .56, top + H * 1.15, hx + W * .56, top + H * 1.15, hx + W * .5, top + H * .5);
    c.quadraticCurveTo(hx + W * .38, top + H * .72, hx + W * .18, top + H * .74); c.quadraticCurveTo(hx, top + H * .68, hx - W * .18, top + H * .74); c.quadraticCurveTo(hx - W * .38, top + H * .72, hx - W * .5, top + H * .5); c.closePath(); };
  shade(beard, '#7a4c26', [hx - W * .56, top + H * .5, hx + W * .56, top + H * 1.1], { hl: .25, sh: .35 });
  hairStrands(beard, [hx - W * .56, top + H * .5, hx + W * .56, top + H * 1.08], 'rgba(40,20,10,.35)', 60, 5, 22, [0, 1]);
  if (expr !== 'neutral') { c.save(); beard(); c.clip(); mouth(hx, top + H * .85, W * .3, EXP[expr].mouth, { lip: '#b06a5a' }); c.restore(); }
  // bucket hat
  const hat = () => { c.beginPath(); c.moveTo(hx - W * .78, top + H * .36); c.lineTo(hx - W * .5, top - H * .05); c.quadraticCurveTo(hx, top - H * .16, hx + W * .5, top - H * .05); c.lineTo(hx + W * .78, top + H * .36); c.quadraticCurveTo(hx, top + H * .24, hx - W * .78, top + H * .36); c.closePath(); };
  shade(hat, '#c9b071', [hx - W * .78, top - H * .16, hx + W * .78, top + H * .36], { hl: .3, sh: .35 });
  c.beginPath(); c.moveTo(hx - W * .55, top + H * .17); c.quadraticCurveTo(hx, top + H * .08, hx + W * .55, top + H * .17); ol(3);
  c.save(); hat(); c.clip(); c.strokeStyle = 'rgba(80,60,20,.35)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(hx - W * .7, top + H * (.26 + i * .025)); c.quadraticCurveTo(hx, top + H * (.14 + i * .025), hx + W * .7, top + H * (.26 + i * .025)); c.stroke(); } c.restore();
  // camera resting on the right shoulder, viewfinder at his eye
  limb([104, -790], [196, -800], [176, -880], 62, 48, jk);
  hand(176, -884, 80, Math.PI * .5 + .3, sk, 'grip', -1);
  c.save(); c.translate(76, -990);
  shade(RR(0, -40, 280, 130, 18), '#34343c', [0, -40, 280, 90], { hl: .3, sh: .4, top: .2 });
  shade(RR(270, -20, 80, 92, 10), '#4a4a54', [270, -20, 350, 72], { hl: .3, sh: .4 });
  shade(E(352, 26, 40, 48), '#1e1e24', [312, -22, 392, 74], { hl: .2, sh: .3 }); const lg = c.createRadialGradient(345, 16, 2, 352, 26, 32); lg.addColorStop(0, '#9ecbff'); lg.addColorStop(.5, '#2d5aa0'); lg.addColorStop(1, '#0d1a30'); c.beginPath(); c.ellipse(352, 26, 28, 34, 0, 0, Math.PI * 2); c.fillStyle = lg; c.fill(); ol(2);
  c.beginPath(); c.arc(342, 12, 7, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
  [[60, -80], [170, -80]].forEach(([rx, ry]) => { shade(E(rx, ry, 46, 46), '#34343c', [rx - 46, ry - 46, rx + 46, ry + 46], { hl: .3, sh: .4 }); c.beginPath(); c.arc(rx, ry, 14, 0, Math.PI * 2); c.fillStyle = '#9a9aa4'; c.fill(); ol(2); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; c.beginPath(); c.arc(rx + Math.cos(a) * 28, ry + Math.sin(a) * 28, 8, 0, Math.PI * 2); c.fillStyle = '#22222a'; c.fill(); } });
  shade(RR(-46, 6, 56, 40, 8), '#22222a', [-46, 6, 10, 46], { lw: 2.5 }); // eyepiece against his eye
  c.beginPath(); c.arc(30, 0, 9, 0, Math.PI * 2); c.fillStyle = '#ff3030'; c.fill(); ol(1.5); const rg = c.createRadialGradient(30, 0, 0, 30, 0, 24); rg.addColorStop(0, 'rgba(255,60,60,.5)'); rg.addColorStop(1, 'rgba(255,60,60,0)'); c.fillStyle = rg; c.beginPath(); c.arc(30, 0, 24, 0, Math.PI * 2); c.fill();
  shade(RR(150, 30, 100, 40, 6), '#26262e', [150, 30, 250, 70], { lw: 2 });
  c.fillStyle = '#e8e8ee'; c.font = 'bold 22px Arial'; c.fillText('TV', 180, 58);
  c.restore();
  c.restore();
}

// ================= 7. GULLY (herring gull) =================
function gull(cx, x, y, s, expr = 'smug', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const wh = '#f8f8f6', grey = '#a8b4c0';
  // legs (pink)
  [-34, 30].forEach(fx => { limb([fx, -130], [fx - 4, -70], [fx, -16], 18, 14, '#e9a6a0');
    c.beginPath(); c.moveTo(fx - 40, 0); c.lineTo(fx - 4, -16); c.lineTo(fx + 44, 0); c.quadraticCurveTo(fx + 20, -6, fx + 4, 2); c.quadraticCurveTo(fx - 16, -6, fx - 40, 0); c.closePath(); c.fillStyle = '#e09a94'; c.fill(); ol(2.5); });
  // tail + primaries (black with white spots)
  const prim = () => { c.beginPath(); c.moveTo(-60, -240); c.quadraticCurveTo(-200, -250, -290, -200); c.quadraticCurveTo(-210, -175, -70, -170); c.closePath(); };
  shade(prim, '#1e1e24', [-290, -250, -60, -170], { hl: .2, sh: .2 });
  [[-250, -204], [-210, -210]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a, b, 10, 5, -.1, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); });
  // body
  const body = () => { c.beginPath(); c.moveTo(-200, -210); c.bezierCurveTo(-170, -320, 40, -350, 120, -300); c.bezierCurveTo(190, -250, 170, -130, 60, -118); c.bezierCurveTo(-40, -108, -160, -140, -200, -210); c.closePath(); };
  shade(body, wh, [-200, -350, 180, -110], { hl: .1, sh: .3 });
  const wing = () => { c.beginPath(); c.moveTo(-170, -250); c.bezierCurveTo(-120, -320, 40, -320, 90, -270); c.bezierCurveTo(60, -210, -60, -190, -220, -205); c.closePath(); };
  shade(wing, grey, [-220, -320, 90, -190], { hl: .25, sh: .35 });
  c.save(); wing(); c.clip(); c.strokeStyle = 'rgba(60,70,90,.35)'; c.lineWidth = 2.5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-180 + i * 30, -205); c.quadraticCurveTo(-150 + i * 30, -235, -120 + i * 30, -210); c.stroke(); }
  c.fillStyle = '#fff'; c.fillRect(-220, -214, 300, 6); c.restore();
  // head
  const hx = 120, hy = -370, r = 70;
  const head = () => { c.beginPath(); c.ellipse(hx, hy, r * 1.08, r * .92, -.1, 0, Math.PI * 2); };
  c.beginPath(); c.moveTo(hx - 50, hy + 40); c.quadraticCurveTo(hx - 70, hy + 110, hx - 30, hy + 140); c.lineTo(hx + 50, hy + 120); c.quadraticCurveTo(hx + 60, hy + 70, hx + 40, hy + 40); c.closePath(); c.fillStyle = wh; c.fill();
  shade(head, wh, [hx - r * 1.1, hy - r, hx + r * 1.1, hy + r], { hl: .1, sh: .28 });
  // bill: yellow with red gonys spot; opens for happy/shock
  const open = expr === 'happy' || expr === 'shock';
  if (open) { shade(() => { c.beginPath(); c.moveTo(hx + 56, hy + 14); c.quadraticCurveTo(hx + 120, hy + 30, hx + 160, hy + 56); c.quadraticCurveTo(hx + 110, hy + 52, hx + 52, hy + 34); c.closePath(); }, '#f0c22a', [hx + 52, hy + 14, hx + 160, hy + 56], { lw: 2.5 }); }
  const bill = () => { c.beginPath(); c.moveTo(hx + 58, hy - 4); c.quadraticCurveTo(hx + 120, hy - 10, hx + 160, hy + 6); c.quadraticCurveTo(hx + 176, hy + 14, hx + 168, hy + 26); c.quadraticCurveTo(hx + 120, hy + 22, hx + 58, hy + 22); c.closePath(); };
  shade(bill, '#f3c832', [hx + 58, hy - 10, hx + 176, hy + 26], { hl: .35, sh: .3 });
  c.beginPath(); c.ellipse(hx + 150, hy + 22, 10, 6, 0, 0, Math.PI * 2); c.fillStyle = '#d8342a'; c.fill();
  // eye: pale yellow iris, red orbital ring
  const ex = hx + 34, ey = hy - 14;
  const ex2 = EXP[expr] || EXP.neutral;
  if (ex2.open < .15) { c.beginPath(); c.moveTo(ex - 14, ey); c.quadraticCurveTo(ex, ey - 6, ex + 14, ey + 2); c.lineWidth = 5; c.strokeStyle = '#222'; c.stroke(); }
  else { const er = 13 * Math.min(1.3, ex2.open + .2);
    c.beginPath(); c.arc(ex, ey, er + 3, 0, Math.PI * 2); c.fillStyle = '#e46a4a'; c.fill();
    c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fillStyle = '#f3e7a0'; c.fill(); ol(1.5);
    c.beginPath(); c.arc(ex + 2, ey, er * .35, 0, Math.PI * 2); c.fillStyle = '#111'; c.fill(); c.beginPath(); c.arc(ex - 2, ey - 3, 2.5, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    if (ex2.open < .9) { c.save(); c.beginPath(); c.arc(ex, ey, er + 4, 0, Math.PI * 2); c.clip(); c.fillStyle = wh; c.fillRect(ex - 20, ey - 20, 40, 20 * (1 - ex2.open) + 6); c.restore(); c.beginPath(); c.moveTo(ex - er - 2, ey - er * (ex2.open - .1)); c.lineTo(ex + er + 2, ey - er * (ex2.open - .1) - 2); c.lineWidth = 3; c.strokeStyle = '#555'; c.stroke(); } }
  // grumpy brow ridge
  const bdy = expr === 'shock' ? -12 : expr === 'sad' ? -4 : 4, tilt = expr === 'sad' ? -8 : expr === 'gross' || expr === 'smug' ? 8 : 0;
  c.beginPath(); c.moveTo(ex - 22, ey - 18 + bdy - tilt); c.quadraticCurveTo(ex, ey - 26 + bdy, ex + 20, ey - 18 + bdy + tilt); c.lineWidth = 6; c.strokeStyle = 'rgba(90,100,115,.85)'; c.lineCap = 'round'; c.stroke();
  if (expr === 'sad') { c.beginPath(); c.moveTo(ex + 2, ey + 14); c.quadraticCurveTo(ex - 2, ey + 40, ex + 4, ey + 60); c.lineWidth = 6; c.strokeStyle = 'rgba(150,210,245,.8)'; c.stroke(); }
  if (expr === 'gross') { c.save(); head(); c.clip(); const g = c.createLinearGradient(0, hy - r, 0, hy + r); g.addColorStop(0, 'rgba(120,200,80,.1)'); g.addColorStop(1, 'rgba(120,200,80,.55)'); c.fillStyle = g; c.fillRect(hx - r * 1.2, hy - r, r * 2.4, r * 2); c.restore(); }
  // napkin bib
  if (o.bib !== false) { const bib = () => { c.beginPath(); c.moveTo(hx - 50, hy + 54); c.quadraticCurveTo(hx + 10, hy + 72, hx + 60, hy + 50); c.lineTo(hx + 10, hy + 170); c.closePath(); };
    bib(); c.fillStyle = '#fff'; c.fill(); c.save(); bib(); c.clip(); c.fillStyle = '#c83a32'; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) c.fillRect(hx - 50 + i * 13, hy + 44 + j * 13, 13, 13);
    const g = c.createLinearGradient(hx - 50, 0, hx + 60, 0); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(hx - 60, hy + 40, 130, 140); c.restore(); bib(); ol(2.5); }
  c.restore();
}

// ================= 8. BIG GUS (sperm whale) =================
function whale(cx, x, y, s, expr = 'dead', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s, s);
  const ghost = expr === 'ghost';
  if (ghost) c.globalAlpha = .82;
  const skin = ghost ? '#e8f4fc' : '#5d6470', belly = ghost ? '#ffffff' : '#8d939c';
  const body = () => { c.beginPath(); c.moveTo(-460, -40); c.bezierCurveTo(-470, -260, -440, -320, -300, -322); c.bezierCurveTo(-120, -326, 20, -300, 120, -250);
    c.quadraticCurveTo(150, -262, 175, -240); c.quadraticCurveTo(210, -215, 240, -200); c.quadraticCurveTo(262, -206, 280, -188); c.bezierCurveTo(340, -150, 380, -120, 420, -104); c.lineTo(424, -62);
    c.bezierCurveTo(320, -20, 120, 0, -100, 0); c.bezierCurveTo(-320, 0, -452, -4, -460, -40); c.closePath(); };
  const fluke = () => { c.beginPath(); c.moveTo(405, -102); c.quadraticCurveTo(490, -180, 580, -206); c.quadraticCurveTo(536, -126, 498, -84); c.quadraticCurveTo(550, -34, 590, 0); c.quadraticCurveTo(480, -8, 405, -60); c.closePath(); };
  shade(fluke, skin, [405, -206, 590, 0], { hl: .2, sh: .4 });
  shade(body, skin, [-470, -326, 424, 0], { hl: .25, sh: .45, ao: .35, after: () => {
    c.beginPath(); c.moveTo(-460, -60); c.quadraticCurveTo(-200, -40, 400, -70); c.lineTo(400, 20); c.lineTo(-470, 20); c.closePath(); c.fillStyle = belly; c.fill();
    // wrinkled skin texture
    c.strokeStyle = ghost ? 'rgba(150,180,200,.3)' : 'rgba(30,30,40,.35)'; c.lineWidth = 2.5;
    for (let i = 0; i < 26; i++) { const wx = -420 + i * 30, wy = -200 + Math.sin(i * 1.7) * 60; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 14, wy - 8, wx + 28, wy + 2); c.stroke(); }
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-440, -270 + i * 36); c.quadraticCurveTo(-420, -262 + i * 36, -400, -270 + i * 36); c.stroke(); }
    c.strokeStyle = ghost ? 'rgba(150,180,200,.3)' : 'rgba(30,30,40,.3)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(-360 + i * 30, -50); c.lineTo(-340 + i * 30, -6); c.stroke(); }
    if (!ghost) { c.fillStyle = 'rgba(230,225,215,.75)'; [[-150, -280, 9], [-120, -292, 6], [-90, -276, 7], [40, -262, 8], [-180, -258, 5]].forEach(([a, b, r]) => { c.beginPath(); c.arc(a, b, r, 0, Math.PI * 2); c.fill(); });
      c.strokeStyle = 'rgba(230,225,215,.5)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-60 + i * 50, -230 + i * 8); c.lineTo(-20 + i * 50, -238 + i * 8); c.stroke(); } }
    const hl = c.createLinearGradient(0, -322, 0, -240); hl.addColorStop(0, 'rgba(255,255,255,.25)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hl; c.fillRect(-460, -330, 600, 90);
  } });
  // narrow lower jaw + teeth
  c.beginPath(); c.moveTo(-452, -56); c.quadraticCurveTo(-330, -40, -180, -34); ol(3.5);
  c.fillStyle = '#f1ead8'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-430 + i * 26, -52 + i * 1.5); c.lineTo(-424 + i * 26, -64 + i * 1.5); c.lineTo(-418 + i * 26, -51 + i * 1.5); c.closePath(); c.fill(); }
  shade(() => { c.beginPath(); c.moveTo(-200, -64); c.quadraticCurveTo(-160, -6, -80, 0); c.quadraticCurveTo(-130, -46, -164, -78); c.closePath(); }, skin, [-200, -78, -80, 0], { hl: .2, sh: .4 });
  // eye
  if (ghost) { c.beginPath(); c.arc(-300, -150, 16, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 6; c.strokeStyle = '#334'; c.stroke(); c.beginPath(); c.arc(-370, -82, 30, .3, Math.PI - .5); c.lineWidth = 5; c.stroke();
    c.beginPath(); c.ellipse(-250, -380, 120, 24, 0, 0, Math.PI * 2); c.lineWidth = 12; c.strokeStyle = 'rgba(255,215,90,.9)'; c.stroke(); const hg = c.createRadialGradient(-250, -380, 60, -250, -380, 160); hg.addColorStop(0, 'rgba(255,240,170,.35)'); hg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = hg; c.fillRect(-420, -480, 340, 200); }
  else { c.beginPath(); c.moveTo(-316, -150); c.quadraticCurveTo(-300, -142, -284, -150); c.lineWidth = 5; c.strokeStyle = '#1c1c22'; c.stroke(); c.beginPath(); c.moveTo(-318, -144); c.quadraticCurveTo(-300, -128, -282, -144); c.lineWidth = 2.5; c.strokeStyle = 'rgba(20,20,30,.5)'; c.stroke();
    c.beginPath(); c.moveTo(-448, -50); c.bezierCurveTo(-500, -40, -500, 6, -470, 12); c.bezierCurveTo(-448, 14, -440, -12, -432, -46); c.closePath(); c.fillStyle = '#c4707e'; c.fill(); ol(2.5);
    if (o.flies !== false) for (let i = 0; i < 5; i++) { const fx = -330 + Math.cos(i * 2.1) * (60 + i * 16), fy = -380 + Math.sin(i * 1.3) * 40 - i * 10; c.beginPath(); c.ellipse(fx - 5, fy - 5, 6, 3, -.5, 0, Math.PI * 2); c.ellipse(fx + 5, fy - 5, 6, 3, .5, 0, Math.PI * 2); c.fillStyle = 'rgba(220,235,255,.7)'; c.fill(); c.beginPath(); c.arc(fx, fy, 4, 0, Math.PI * 2); c.fillStyle = '#111'; c.fill(); } }
  c.restore();
}

window.REAL = { boss, dave, carGuy, hippie, kid, gull, whale, camGuy, dynamite };
})();
