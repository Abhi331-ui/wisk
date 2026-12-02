// Character library v2 for "The Exploding Whale". Every function draws with feet at (x, y).
(function () {
const INK = '#2a1d33';
let c;
const LIGHT = [-1, -1]; // light from top-left
// ---------- primitives ----------
function stroke(lw = 7) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
// Fill a shape with a base colour and a cel-shadow on the side away from the light, then outline it.
function vol(path, base, shade, k = 12, lw = 7, hi = null) {
  c.save(); path(); c.fillStyle = shade || base; c.fill(); c.clip();
  c.save(); c.translate(-k, -k * .85); path(); c.fillStyle = base; c.fill(); c.restore();
  if (hi) { c.save(); c.translate(-k * 2.6, -k * 2.4); c.scale(1, 1); path(); c.restore(); c.save(); c.translate(-k * 1.9, -k * 1.7); path(); c.fillStyle = hi; c.fill(); c.restore(); c.save(); c.translate(-k * 1.2, -k * 1.0); path(); c.fillStyle = base; c.fill(); c.restore(); }
  c.restore(); path(); if (lw) stroke(lw);
}
function E(x, y, rx, ry, rot = 0) { return () => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); }; }
function RR(x, y, w, h, r) { return () => { c.beginPath(); c.roundRect(x, y, w, h, r); }; }
function fillPath(path, col, lw = 7) { path(); if (col) { c.fillStyle = col; c.fill(); } if (lw) stroke(lw); }
function line(pts, w = 6, col = INK) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function curve(a, b, cc, w = 6, col = INK) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], cc[0], cc[1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
// Tapered limb along a quadratic curve p0 -> p1 (control) -> p2, with rounded ends.
function tubePath(p0, p1, p2, w0, w1) {
  return () => {
    const N = 18, L = [], R = [];
    let n0, n1;
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      let dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const nx = -dy, ny = dx, w = (w0 + (w1 - w0) * t) / 2;
      L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
      if (i === 0) n0 = Math.atan2(ny, nx); if (i === N) n1 = Math.atan2(ny, nx);
    }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); L.forEach(p => c.lineTo(p[0], p[1]));
    c.arc(p2[0], p2[1], w1 / 2, n1, n1 - Math.PI, true);
    for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
    c.arc(p0[0], p0[1], w0 / 2, n0 + Math.PI, n0, true); c.closePath();
  };
}
function tube(p0, p1, p2, w0, w1, base, shade, lw = 7) { vol(tubePath(p0, p1, p2, w0, w1), base, shade, Math.max(4, w1 * .18), lw); }
// Mitten hand. type: open | fist | grip | point | peace | thumb
function hand(x, y, r, ang, skin, shade, type = 'open', flip = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(flip, 1);
  if (type === 'point') { vol(RR(r * .3, -r * .32, r * 1.5, r * .55, r * .27), skin, shade, 3, 6); }
  if (type === 'peace') { c.save(); c.rotate(-.3); vol(RR(r * .2, -r * .6, r * 1.9, r * .52, r * .26), skin, shade, 3, 6); c.restore(); c.save(); c.rotate(.2); vol(RR(r * .2, -r * .05, r * 1.95, r * .52, r * .26), skin, shade, 3, 6); c.restore(); }
  if (type === 'thumb') { vol(RR(-r * .3, -r * 1.75, r * .58, r * 1.2, r * .29), skin, shade, 3, 6); }
  vol(E(0, 0, r, r * .88), skin, shade, r * .2, 6);
  if (type === 'open' || type === 'grip') { vol(E(-r * .55, -r * .55, r * .34, r * .5, -.6), skin, shade, 3, 5); }
  if (type === 'fist' || type === 'grip' || type === 'point' || type === 'peace' || type === 'thumb') { [-.35, 0, .35].forEach(k => curve([r * .55, r * k - r * .12], [r * .8, r * k], [r * .55, r * k + r * .12], 3.5)); }
  if (type === 'open') { [-.25, .1, .42].forEach(k => curve([r * .62, r * k - r * .15], [r * .9, r * k], [r * .62, r * k + r * .2], 3.5)); }
  c.restore();
}
function shoe(x, y, w, col, shade, dir = 1, sole = '#f4efe6') {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  const p = () => { c.beginPath(); c.moveTo(-w * .42, 0); c.lineTo(-w * .45, -w * .38); c.quadraticCurveTo(-w * .44, -w * .62, -w * .1, -w * .6); c.quadraticCurveTo(w * .25, -w * .56, w * .5, -w * .34); c.quadraticCurveTo(w * .72, -w * .2, w * .7, 0); c.closePath(); };
  vol(p, col, shade, w * .08, 6);
  fillPath(RR(-w * .48, -w * .12, w * 1.22, w * .14, w * .06), sole, 5);
  c.restore();
}
function blush(x, y, r) { c.save(); c.beginPath(); c.ellipse(x, y, r, r * .55, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,105,120,.38)'; c.fill(); c.restore(); }
function drop(x, y, r, col = '#8fdcff') { c.beginPath(); c.moveTo(x, y - r * 1.6); c.bezierCurveTo(x + r * .3, y - r * .9, x + r, y - r * .3, x + r, y + r * .2); c.arc(x, y + r * .2, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .3, x - r * .3, y - r * .9, x, y - r * 1.6); c.closePath(); c.fillStyle = col; c.fill(); stroke(4); c.beginPath(); c.arc(x - r * .35, y + r * .05, r * .25, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
function star(x, y, r, fill = '#ffd34e') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = fill; c.fill(); stroke(4); }

// ---------- faces ----------
// expr: neutral | happy | shock | gross | sad | smug | scared
function face(x, y, r, expr, o = {}) {
  const ex = r * (o.eyeGap || .34), ey = y + r * (o.eyeY || 0), er = r * (o.eye || .17), iris = o.iris || '#6b4a2e', bc = o.brow || '#3a2a20';
  const my = y + r * (o.mouthY || .45), mw = r * (o.mouthW || .3), lwF = Math.max(4, r * .05);
  if (o.blush !== false && expr !== 'gross') { blush(x - r * .6, y + r * .3, r * .17); blush(x + r * .6, y + r * .3, r * .17); }
  if (expr === 'gross') { c.save(); if (o.headPath) o.headPath(); else { c.beginPath(); c.ellipse(x, y + r * .12, r * 1.02, r * .98, 0, 0, Math.PI * 2); } c.clip(); const g = c.createLinearGradient(0, y - r * .1, 0, y + r); g.addColorStop(0, 'rgba(126,217,87,0)'); g.addColorStop(1, 'rgba(110,200,70,.7)'); c.fillStyle = g; c.fillRect(x - r * 2, y - r, r * 4, r * 2.4); c.restore(); }
  const eye = (sx, k = {}) => {
    const cx = x + sx * ex, sz = k.size || 1, ry = er * 1.3 * sz, rx = er * sz, ps = k.pupil || 1, lx = (o.look || 0) * rx * .3, ly = (o.lookY || 0) * ry * .3;
    c.save(); c.beginPath(); c.ellipse(cx, ey, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.clip();
    c.beginPath(); c.arc(cx + lx, ey + ry * .18 + ly, rx * .72 * ps, 0, Math.PI * 2); c.fillStyle = iris; c.fill();
    c.beginPath(); c.arc(cx + lx, ey + ry * .18 + ly, rx * .42 * ps, 0, Math.PI * 2); c.fillStyle = '#140d18'; c.fill();
    c.beginPath(); c.arc(cx + lx + rx * .28, ey - ry * .1 + ly, rx * .22, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(cx + lx - rx * .2, ey + ry * .45 + ly, rx * .1, 0, Math.PI * 2); c.fill();
    if (k.lid) { c.fillStyle = o.skin || '#f5c7a1'; c.fillRect(cx - rx * 2, ey - ry * 2, rx * 4, ry * 2 * k.lid); }
    c.restore();
    c.beginPath(); c.ellipse(cx, ey, rx, ry, 0, 0, Math.PI * 2); stroke(lwF);
    if (k.lid) line([[cx - rx * 1.05, ey - ry + ry * 2 * k.lid], [cx + rx * 1.05, ey - ry + ry * 2 * k.lid]], lwF * 1.4);
    else { c.beginPath(); c.ellipse(cx, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); stroke(lwF * 1.7); }
  };
  const brow = (sx, dy, tilt, thick = 1) => { if (o.noBrow) return; const cx = x + sx * ex, by = ey - er * 1.3 * (o.browUp || 1.9) + dy;
    c.beginPath(); c.moveTo(cx - sx * er * 1.15, by + tilt); c.quadraticCurveTo(cx, by - er * .35, cx + sx * er * 1.15, by - tilt); c.lineWidth = r * .09 * thick * (o.browW || 1); c.strokeStyle = bc; c.lineCap = 'round'; c.stroke(); };
  const mouthOpen = (w, h, teeth = true, tongue = true, yy = my) => {
    const p = () => { c.beginPath(); c.moveTo(x - w, yy); c.quadraticCurveTo(x, yy + h * .15, x + w, yy); c.quadraticCurveTo(x + w * .9, yy + h * 1.15, x, yy + h * 1.15); c.quadraticCurveTo(x - w * .9, yy + h * 1.15, x - w, yy); c.closePath(); };
    p(); c.fillStyle = '#6e1830'; c.fill(); c.save(); p(); c.clip();
    if (teeth) { c.fillStyle = '#fff'; c.fillRect(x - w, yy - h, w * 2, h * 1.28); }
    if (tongue) { c.beginPath(); c.ellipse(x, yy + h * 1.05, w * .62, h * .42, 0, 0, Math.PI * 2); c.fillStyle = '#ff7b9c'; c.fill(); }
    c.restore(); p(); stroke(lwF);
  };
  if (expr === 'neutral') { eye(-1); eye(1); brow(-1, 0, 0); brow(1, 0, 0); curve([x - mw * .7, my + r * .04], [x, my + r * .12], [x + mw * .7, my + r * .02], lwF); }
  if (expr === 'happy') {
    [-1, 1].forEach(sx => { c.beginPath(); c.arc(x + sx * ex, ey + er * .5, er * 1.05, Math.PI * 1.12, Math.PI * 1.88); stroke(lwF * 1.7); });
    brow(-1, -er * .5, 0); brow(1, -er * .5, 0); mouthOpen(mw * 1.15, r * .26);
  }
  if (expr === 'shock') { eye(-1, { size: 1.25, pupil: .5 }); eye(1, { size: 1.25, pupil: .5 }); brow(-1, -er * 1.2, -er * .2); brow(1, -er * 1.2, -er * .2);
    const p = () => { c.beginPath(); c.ellipse(x, my + r * .1, mw * .55, r * .2, 0, 0, Math.PI * 2); }; p(); c.fillStyle = '#6e1830'; c.fill(); c.save(); p(); c.clip(); c.beginPath(); c.ellipse(x, my + r * .27, mw * .4, r * .1, 0, 0, Math.PI * 2); c.fillStyle = '#ff7b9c'; c.fill(); c.fillStyle = '#fff'; c.fillRect(x - mw, my - r * .12, mw * 2, r * .07); c.restore(); p(); stroke(lwF); }
  if (expr === 'scared') { eye(-1, { size: 1.2, pupil: .42 }); eye(1, { size: 1.2, pupil: .42 }); brow(-1, -er * .8, -er * .55); brow(1, -er * .8, -er * .55);
    const p = () => { c.beginPath(); c.roundRect(x - mw, my, mw * 2, r * .2, r * .08); }; p(); c.fillStyle = '#fff'; c.fill(); stroke(lwF); line([[x - mw, my + r * .1], [x + mw, my + r * .1]], lwF * .7); [-.5, 0, .5].forEach(k => line([[x + mw * k, my], [x + mw * k, my + r * .2]], lwF * .7)); }
  if (expr === 'gross') {
    [-1, 1].forEach(sx => { const cx = x + sx * ex; line([[cx - sx * er, ey - er * .9], [cx + sx * er * .7, ey], [cx - sx * er, ey + er * .9]], lwF * 1.6); });
    brow(-1, er * .3, er * .5); brow(1, er * .3, er * .5);
    c.beginPath(); c.moveTo(x - mw, my + r * .06); for (let i = 1; i <= 8; i++) c.lineTo(x - mw + i * mw / 4, my + r * .06 + (i % 2 ? -r * .05 : r * .05)); stroke(lwF);
    c.beginPath(); c.moveTo(x + mw * .05, my + r * .07); c.quadraticCurveTo(x + mw * .25, my + r * .42, x + mw * .55, my + r * .05); c.fillStyle = '#ff7b9c'; c.fill(); stroke(lwF * .9); line([[x + mw * .3, my + r * .1], [x + mw * .32, my + r * .25]], 3); }
  if (expr === 'sad') { eye(-1, { size: 1.12, pupil: 1.3 }); eye(1, { size: 1.12, pupil: 1.3 }); brow(-1, -er * .4, -er * .65); brow(1, -er * .4, -er * .65);
    c.beginPath(); c.moveTo(x - mw * .8, my + r * .16); c.quadraticCurveTo(x - mw * .4, my - r * .02, x, my + r * .02); c.quadraticCurveTo(x + mw * .4, my - r * .02, x + mw * .8, my + r * .16); stroke(lwF);
    [-1, 1].forEach(sx => { const tx = x + sx * ex; c.beginPath(); c.moveTo(tx - er * .45, ey + er * 1.1); c.quadraticCurveTo(tx - er * .7, y + r * .7, tx - er * .55, y + r * .95); c.lineTo(tx + er * .25, y + r * .95); c.quadraticCurveTo(tx + er * .2, y + r * .7, tx + er * .1, ey + er * 1.2); c.closePath(); c.fillStyle = 'rgba(143,220,255,.9)'; c.fill(); }); }
  if (expr === 'smug') { eye(-1, { lid: .5 }); eye(1, { lid: .42 }); brow(-1, er * .35, er * .2); brow(1, -er * .8, -er * .35);
    c.beginPath(); c.moveTo(x - mw * .75, my + r * .08); c.quadraticCurveTo(x + mw * .1, my + r * .2, x + mw * .85, my - r * .04); stroke(lwF * 1.1); curve([x + mw * .75, my - r * .08], [x + mw * .95, my - r * .02], [x + mw * .85, my + r * .06], lwF * .8); }
}

// ---------- 1. THE BOSS ----------
function boss(cx, x, y, s, expr = 'smug', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#f6c9a3', skS = '#e0a07c', sh = '#a6d2f7', shS = '#7aaedb', ves = '#ff8a1f', vesS = '#d8650a', pa = '#34456b', paS = '#25304e';
  // legs + boots
  tube([-42, -178], [-46, -100], [-50, -34], 62, 54, pa, paS); tube([42, -178], [50, -100], [60, -34], 62, 54, pa, paS);
  shoe(-56, 0, 92, '#7a4a26', '#5a3418', -1, '#3a2a20'); shoe(64, 0, 92, '#7a4a26', '#5a3418', 1, '#3a2a20');
  // torso (big belly)
  const torso = () => { c.beginPath(); c.moveTo(-84, -340); c.bezierCurveTo(-130, -312, -158, -212, -126, -152); c.bezierCurveTo(-102, -108, -44, -96, 0, -96); c.bezierCurveTo(44, -96, 102, -108, 126, -152); c.bezierCurveTo(158, -212, 130, -312, 84, -340); c.quadraticCurveTo(0, -362, -84, -340); c.closePath(); };
  vol(torso, sh, shS, 16, 8);
  c.save(); torso(); c.clip();
  const vestL = () => { c.beginPath(); c.moveTo(-170, -380); c.lineTo(-40, -360); c.quadraticCurveTo(-58, -230, -46, -80); c.lineTo(-170, -80); c.closePath(); };
  const vestR = () => { c.beginPath(); c.moveTo(170, -380); c.lineTo(40, -360); c.quadraticCurveTo(58, -230, 46, -80); c.lineTo(170, -80); c.closePath(); };
  vol(vestL, ves, vesS, 14, 6); vol(vestR, ves, vesS, 14, 6);
  c.fillStyle = '#fff4b0'; c.fillRect(-170, -222, 125, 20); c.fillRect(45, -222, 125, 20); line([[-170, -222], [-48, -222]], 4); line([[-170, -202], [-48, -202]], 4); line([[48, -222], [170, -222]], 4); line([[48, -202], [170, -202]], 4);
  // pocket + pen
  fillPath(RR(70, -300, 44, 40, 6), vesS, 4); line([[84, -312], [86, -292]], 7, '#e8432f');
  c.restore(); torso(); stroke(8);
  // belly button hint + shirt buttons
  [-290, -250, -210, -170].forEach(by => { c.beginPath(); c.arc(-2, by, 4.5, 0, Math.PI * 2); c.fillStyle = '#e9f4ff'; c.fill(); stroke(3); });
  // tie
  const tie = () => { c.beginPath(); c.moveTo(-14, -330); c.lineTo(14, -330); c.lineTo(10, -312); c.lineTo(26, -200); c.lineTo(2, -172); c.lineTo(-22, -200); c.lineTo(-10, -312); c.closePath(); };
  vol(tie, '#e8432f', '#b52a1c', 6, 6); fillPath(RR(-16, -340, 32, 20, 6), '#e8432f', 6);
  // collar
  fillPath(() => { c.beginPath(); c.moveTo(-16, -340); c.lineTo(-62, -346); c.lineTo(-34, -306); c.closePath(); }, '#ffffff', 6);
  fillPath(() => { c.beginPath(); c.moveTo(16, -340); c.lineTo(62, -346); c.lineTo(34, -306); c.closePath(); }, '#ffffff', 6);
  // belt buckle peeking under the belly
  fillPath(RR(-20, -108, 40, 22, 5), '#ffd34e', 5);
  // hand on hip (akimbo)
  tube([-92, -316], [-196, -268], [-128, -196], 52, 46, sh, shS); hand(-122, -192, 27, .3, sk, skS, 'fist', -1);
  // front arm holding clipboard
  const pose = o.pose || 'clip';
  if (pose === 'clip') {
    tube([86, -318], [150, -262], [96, -222], 52, 46, sh, shS);
    c.save(); c.translate(64, -240); c.rotate(-.18);
    vol(RR(-10, -110, 96, 124, 10), '#c48b4a', '#9b6a32', 6, 6); fillPath(RR(2, -94, 72, 98, 4), '#ffffff', 4);
    [-74, -56, -38, -20].forEach((ly, i) => line([[12, ly], [i === 3 ? 44 : 62, ly]], 4, '#9aa7b4')); line([[12, -20], [30, -6], [64, -40]], 5, '#2f9a5a');
    fillPath(RR(20, -122, 36, 18, 5), '#cfd6dd', 5); c.restore();
    hand(92, -222, 27, -.3, sk, skS, 'grip', 1);
  } else if (pose === 'point') { tube([86, -318], [170, -360], [210, -430], 52, 46, sh, shS); hand(222, -444, 27, -1.1, sk, skS, 'point', 1); }
  // head
  const hy = -470, r = 118;
  vol(E(-r * 1.04, hy + 6, 22, 30), sk, skS, 4, 6); vol(E(r * 1.04, hy + 6, 22, 30), sk, skS, 4, 6);
  curve([-r * 1.06, hy - 6], [-r * 1.1, hy + 8], [-r * 1.04, hy + 22], 4); curve([r * 1.06, hy - 6], [r * 1.1, hy + 8], [r * 1.04, hy + 22], 4);
  const head = () => { c.beginPath(); c.moveTo(-r * 1.02, hy - 10); c.bezierCurveTo(-r * 1.1, hy + r * .85, -r * .56, hy + r * 1.1, 0, hy + r * 1.1); c.bezierCurveTo(r * .56, hy + r * 1.1, r * 1.1, hy + r * .85, r * 1.02, hy - 10); c.bezierCurveTo(r * 1.02, hy - r * 1.25, -r * 1.02, hy - r * 1.25, -r * 1.02, hy - 10); c.closePath(); };
  vol(head, sk, skS, 14, 8);
  curve([-r * .35, hy + r * .98], [0, hy + r * 1.08], [r * .35, hy + r * .98], 4, 'rgba(42,29,51,.45)'); // double chin
  face(0, hy - r * .06, r, expr, { headPath: head, skin: sk, iris: '#4f7da8', eye: .15, eyeGap: .36, brow: '#7a5a3a', browW: 1.5, mouthY: .7, mouthW: .26 });
  // nose
  vol(E(0, hy + r * .2, r * .2, r * .16), '#f3a98a', '#d98468', 5, 6); c.beginPath(); c.arc(-r * .06, hy + r * .14, r * .045, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
  // walrus mustache
  const up = expr === 'shock' || expr === 'scared';
  const mus = () => { c.beginPath(); c.moveTo(0, hy + r * .3);
    if (!up) { c.bezierCurveTo(-r * .3, hy + r * .2, -r * .72, hy + r * .3, -r * .78, hy + r * .66); for (let i = 0; i <= 8; i++) c.lineTo(-r * .78 + i * r * .195, hy + r * (.66 + (i % 2 ? -.08 : 0)) - Math.sin(i / 8 * Math.PI) * r * .1);
      c.bezierCurveTo(r * .72, hy + r * .3, r * .3, hy + r * .2, 0, hy + r * .3); }
    else { c.bezierCurveTo(-r * .4, hy + r * .22, -r * .85, hy + r * .22, -r * .98, hy + r * .08); c.bezierCurveTo(-r * .8, hy + r * .42, -r * .35, hy + r * .46, 0, hy + r * .44); c.bezierCurveTo(r * .35, hy + r * .46, r * .8, hy + r * .42, r * .98, hy + r * .08); c.bezierCurveTo(r * .85, hy + r * .22, r * .4, hy + r * .22, 0, hy + r * .3); }
    c.closePath(); };
  vol(mus, '#8f5d34', '#6b4223', 6, 7);
  for (let i = -3; i <= 3; i++) if (i) curve([i * r * .1, hy + r * .36], [i * r * .14, hy + r * .46], [i * r * .17, hy + r * .56], 3, 'rgba(42,29,51,.45)');
  vol(E(0, hy + r * .21, r * .2, r * .16), '#f3a98a', '#d98468', 5, 6); c.beginPath(); c.arc(-r * .06, hy + r * .14, r * .045, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
  // glasses
  const gy = hy - r * .06; [-1, 1].forEach(sx => { const gp = RR(sx * r * .36 - r * .27, gy - r * .23, r * .54, r * .44, r * .15); gp(); c.fillStyle = 'rgba(200,230,255,.22)'; c.fill(); stroke(9); line([[sx * r * .36 - r * .12, gy - r * .14], [sx * r * .36 - r * .02, gy - r * .04]], 5, 'rgba(255,255,255,.8)'); });
  line([[-r * .09, gy - r * .03], [r * .09, gy - r * .03]], 8); line([[-r * .63, gy - r * .06], [-r * .98, gy - r * .12]], 8); line([[r * .63, gy - r * .06], [r * .98, gy - r * .12]], 8);
  // hard hat
  const dome = () => { c.beginPath(); c.moveTo(-r * 1.0, hy - r * .46); c.bezierCurveTo(-r * 1.0, hy - r * 1.62, r * 1.0, hy - r * 1.62, r * 1.0, hy - r * .46); c.closePath(); };
  vol(dome, '#ffcf3d', '#e6a414', 14, 8, '#fff09a');
  fillPath(() => { c.beginPath(); c.moveTo(-r * .14, hy - r * .48); c.lineTo(-r * .1, hy - r * 1.32); c.quadraticCurveTo(0, hy - r * 1.36, r * .1, hy - r * 1.32); c.lineTo(r * .14, hy - r * .48); c.closePath(); }, '#e6a414', 6);
  const brim = () => { c.beginPath(); c.moveTo(-r * 1.3, hy - r * .4); c.quadraticCurveTo(-r * 1.3, hy - r * .58, -r * 1.0, hy - r * .56); c.lineTo(r * 1.0, hy - r * .56); c.quadraticCurveTo(r * 1.3, hy - r * .58, r * 1.3, hy - r * .4); c.quadraticCurveTo(0, hy - r * .3, -r * 1.3, hy - r * .4); c.closePath(); };
  vol(brim, '#ffcf3d', '#e6a414', 5, 8);
  // badge
  vol(E(-r * .5, hy - r * .85, r * .17, r * .15), '#2f9a5a', '#227446', 3, 5); star(-r * .5, hy - r * .86, r * .09, '#ffffff');
  c.restore();
}

// ---------- 2. DYNAMITE DAVE ----------
function dynamite(x, y, k = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(k, k);
  [-1, 0, 1].forEach(i => { vol(RR(i * 24 - 12, -100, 24, 100, 7), '#ef4b3a', '#bf2f22', 4, 5); fillPath(E(i * 24, -100, 12, 5), '#f6e6c8', 4); });
  vol(RR(-40, -66, 80, 16, 4), '#2a1d33', '#2a1d33', 0, 4); vol(RR(-40, -36, 80, 16, 4), '#2a1d33', '#2a1d33', 0, 4);
  c.beginPath(); c.moveTo(0, -102); c.bezierCurveTo(10, -126, -14, -136, 6, -158); stroke(5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * 5; line([[6 + Math.cos(a) * 10, -160 + Math.sin(a) * 10], [6 + Math.cos(a) * 24, -160 + Math.sin(a) * 24]], 5, i % 2 ? '#ffd34e' : '#ff8a1f'); }
  c.beginPath(); c.arc(6, -160, 9, 0, Math.PI * 2); c.fillStyle = '#fff7c2'; c.fill();
  c.restore();
}
function dave(cx, x, y, s, expr = 'scared', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#c98a52', skS = '#a86c3a', ov = '#4f9a5a', ovS = '#387a44', sh = '#fff1c9', shS = '#e7d29e';
  const carry = o.carry;
  // knock-kneed legs
  tube([-24, -250], [2, -140], [-40, -36], 36, 30, ov, ovS); tube([24, -250], [-2, -140], [42, -36], 36, 30, ov, ovS);
  shoe(-48, 0, 76, '#6b4a2e', '#4d321c', -1, '#2a1d33'); shoe(50, 0, 76, '#6b4a2e', '#4d321c', 1, '#2a1d33');
  c.save(); c.translate(0, -240); c.rotate(carry ? 0 : -.12); c.translate(0, 240); // lean away from the dynamite
  // neck
  vol(RR(-19, -470, 38, 80, 14), sk, skS, 5, 6);
  if (!carry) { tube([-30, -386], [90, -390], [196, -326], 30, 26, shS, '#cdb47e'); hand(198, -322, 20, .2, sk, skS, 'grip', 1); }
  // torso: shirt + bib overalls
  const torso = () => { c.beginPath(); c.moveTo(-50, -400); c.quadraticCurveTo(-62, -300, -46, -236); c.lineTo(46, -236); c.quadraticCurveTo(62, -300, 50, -400); c.quadraticCurveTo(0, -414, -50, -400); c.closePath(); };
  vol(torso, sh, shS, 10, 7);
  const bib = () => { c.beginPath(); c.moveTo(-40, -330); c.lineTo(40, -330); c.lineTo(46, -236); c.quadraticCurveTo(0, -226, -46, -236); c.closePath(); };
  vol(bib, ov, ovS, 9, 6); fillPath(RR(-18, -316, 36, 28, 5), ovS, 4); line([[-4, -312], [-4, -292]], 6, '#e8432f'); line([[8, -312], [8, -296]], 6, '#3d6fd6');
  line([[-34, -330], [-36, -402]], 13, INK); line([[-34, -330], [-36, -402]], 7, ov); line([[34, -330], [36, -402]], 13, INK); line([[34, -330], [36, -402]], 7, ov);
  fillPath(E(-34, -330, 7, 7), '#ffd34e', 4); fillPath(E(34, -330, 7, 7), '#ffd34e', 4);
  vol(RR(-52, -250, 104, 26, 10), ov, ovS, 5, 6);
  // red bandana
  fillPath(() => { c.beginPath(); c.moveTo(-34, -412); c.quadraticCurveTo(0, -400, 34, -412); c.lineTo(4, -362); c.closePath(); }, '#e8432f', 6);
  fillPath(E(0, -410, 10, 8), '#b52a1c', 4);
  // arms
  if (carry) {
    tube([-44, -390], [-110, -500], [-46, -640], 30, 26, sh, shS); tube([44, -390], [110, -500], [46, -640], 30, 26, sh, shS);
    dynamite(0, -640, 1, o.t || 0);
    hand(-44, -650, 20, -1.2, sk, skS, 'grip', -1); hand(44, -650, 20, -1.9, sk, skS, 'grip', 1);
  } else {
    // holding the dynamite as far away as humanly possible
    c.save(); c.translate(240, -292); c.rotate(.1); dynamite(0, 36, 1.1, o.t || 0); c.restore();
    tube([44, -392], [150, -420], [214, -372], 30, 26, sh, shS);
    hand(218, -366, 20, .3, sk, skS, 'grip', 1);
  }
  // head: tall bean, leaning further back
  const hy = -560, r = 88;
  c.save(); c.translate(0, hy + r); c.rotate(carry ? 0 : -.1); c.translate(-8, -(hy + r));
  vol(E(-r * .86, hy + 10, 24, 34, -.2), sk, skS, 4, 6); vol(E(r * .86, hy + 10, 24, 34, .2), sk, skS, 4, 6);
  const head = () => { c.beginPath(); c.ellipse(0, hy, r * .82, r * 1.12, 0, 0, Math.PI * 2); };
  vol(head, sk, skS, 12, 8);
  face(0, hy + r * .12, r, expr, { headPath: head, skin: sk, iris: '#3e6b3e', eye: .22, eyeGap: .36, mouthY: .52, mouthW: .3, brow: '#2a1d33', browUp: 1.5, look: carry ? 0 : .9, lookY: carry ? -1 : 0 });
  vol(E(0, hy + r * .38, r * .1, r * .1), '#b8763f', '#9b5e2c', 3, 5);
  drop(r * .92, hy - r * .25, 11); drop(-r * .95, hy, 9); drop(r * .98, hy + r * .35, 8);
  // oversized helmet slipping down over the forehead
  c.save(); c.translate(0, hy - r * .3); c.rotate(-.1); c.translate(0, -(hy - r * .3));
  const dome = () => { c.beginPath(); c.moveTo(-r * 1.22, hy - r * .3); c.bezierCurveTo(-r * 1.22, hy - r * 1.75, r * 1.22, hy - r * 1.75, r * 1.22, hy - r * .3); c.closePath(); };
  vol(dome, '#ffcf3d', '#e6a414', 14, 8, '#fff09a');
  fillPath(() => { c.beginPath(); c.moveTo(-r * .14, hy - r * .32); c.lineTo(-r * .1, hy - r * 1.36); c.quadraticCurveTo(0, hy - r * 1.4, r * .1, hy - r * 1.36); c.lineTo(r * .14, hy - r * .32); c.closePath(); }, '#e6a414', 6);
  const brim = () => { c.beginPath(); c.moveTo(-r * 1.5, hy - r * .22); c.quadraticCurveTo(-r * 1.5, hy - r * .4, -r * 1.2, hy - r * .38); c.lineTo(r * 1.2, hy - r * .38); c.quadraticCurveTo(r * 1.5, hy - r * .4, r * 1.5, hy - r * .22); c.quadraticCurveTo(0, hy - r * .1, -r * 1.5, hy - r * .22); c.closePath(); };
  vol(brim, '#ffcf3d', '#e6a414', 5, 8);
  c.restore(); c.restore();
  c.restore();
  c.restore();
}

// ---------- 3. CARL ----------
function carGuy(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#e3ad74', skS = '#c48b54', jk = '#d64a3c', jkS = '#a8342a', pa = '#5c7cbf', paS = '#41609e';
  // bell-bottoms
  const legL = () => { c.beginPath(); c.moveTo(-52, -230); c.lineTo(-4, -230); c.lineTo(-10, -30); c.lineTo(-76, -30); c.quadraticCurveTo(-64, -120, -52, -230); c.closePath(); };
  const legR = () => { c.beginPath(); c.moveTo(52, -230); c.lineTo(4, -230); c.lineTo(10, -30); c.lineTo(76, -30); c.quadraticCurveTo(64, -120, 52, -230); c.closePath(); };
  vol(legL, pa, paS, 8, 7); vol(legR, pa, paS, 8, 7);
  shoe(-44, 0, 82, '#f4f4f4', '#cfcfd6', -1, '#2a1d33'); shoe(46, 0, 82, '#f4f4f4', '#cfcfd6', 1, '#2a1d33');
  // back arm
  tube([-66, -400], [-110, -310], [-82, -250], 42, 36, jk, jkS); hand(-80, -244, 24, 1.3, sk, skS, 'fist', -1);
  // torso: shirt + jacket
  const torso = () => { c.beginPath(); c.moveTo(-70, -418); c.quadraticCurveTo(-82, -320, -66, -220); c.lineTo(66, -220); c.quadraticCurveTo(82, -320, 70, -418); c.quadraticCurveTo(0, -436, -70, -418); c.closePath(); };
  vol(torso, jk, jkS, 12, 8);
  c.save(); torso(); c.clip(); c.strokeStyle = 'rgba(42,29,51,.28)'; c.lineWidth = 7;
  for (let i = -80; i <= 80; i += 30) { c.beginPath(); c.moveTo(i, -440); c.lineTo(i, -210); c.stroke(); } for (let j = -420; j <= -220; j += 30) { c.beginPath(); c.moveTo(-90, j); c.lineTo(90, j); c.stroke(); }
  c.strokeStyle = 'rgba(255,230,120,.35)'; c.lineWidth = 3; for (let i = -65; i <= 80; i += 30) { c.beginPath(); c.moveTo(i, -440); c.lineTo(i, -210); c.stroke(); }
  // open shirt V + gold chain
  c.beginPath(); c.moveTo(-26, -430); c.lineTo(0, -330); c.lineTo(26, -430); c.closePath(); c.fillStyle = '#fff6e2'; c.fill();
  c.beginPath(); c.moveTo(-12, -428); c.lineTo(0, -380); c.lineTo(12, -428); c.closePath(); c.fillStyle = sk; c.fill();
  c.restore(); torso(); stroke(8);
  curve([-14, -420], [0, -392], [14, -420], 4, '#ffcf3d'); fillPath(E(0, -390, 6, 6), '#ffcf3d', 3);
  // lapels + giant collar
  fillPath(() => { c.beginPath(); c.moveTo(-26, -430); c.lineTo(0, -330); c.lineTo(-30, -360); c.lineTo(-60, -410); c.closePath(); }, jkS, 6);
  fillPath(() => { c.beginPath(); c.moveTo(26, -430); c.lineTo(0, -330); c.lineTo(30, -360); c.lineTo(60, -410); c.closePath(); }, jkS, 6);
  fillPath(() => { c.beginPath(); c.moveTo(-22, -432); c.lineTo(-84, -420); c.lineTo(-40, -380); c.closePath(); }, '#fff6e2', 6);
  fillPath(() => { c.beginPath(); c.moveTo(22, -432); c.lineTo(84, -420); c.lineTo(40, -380); c.closePath(); }, '#fff6e2', 6);
  [-300, -260].forEach(by => { c.beginPath(); c.arc(0, by, 6, 0, Math.PI * 2); c.fillStyle = '#ffcf3d'; c.fill(); stroke(3); });
  // front arm
  if (o.rag) { tube([68, -400], [130, -350], [160, -300], 42, 36, jk, jkS); hand(168, -292, 24, -.3, sk, skS, 'grip', 1);
    vol(() => { c.beginPath(); c.moveTo(150, -270); c.quadraticCurveTo(200, -300, 226, -260); c.quadraticCurveTo(210, -220, 170, -232); c.quadraticCurveTo(140, -240, 150, -270); c.closePath(); }, '#ffcf3d', '#e6a414', 5, 6); }
  else { tube([68, -400], [128, -440], [140, -500], 42, 36, jk, jkS); hand(146, -520, 26, -.2, sk, skS, 'thumb', 1); }
  // head
  const hy = -540, r = 104;
  vol(E(-r * .98, hy + 10, 20, 28), sk, skS, 4, 6); vol(E(r * .98, hy + 10, 20, 28), sk, skS, 4, 6);
  const head = () => { c.beginPath(); c.moveTo(-r * .98, hy - 20); c.bezierCurveTo(-r, hy + r * .7, -r * .55, hy + r * 1.08, 0, hy + r * 1.08); c.bezierCurveTo(r * .55, hy + r * 1.08, r, hy + r * .7, r * .98, hy - 20); c.bezierCurveTo(r * .98, hy - r * 1.2, -r * .98, hy - r * 1.2, -r * .98, hy - 20); c.closePath(); };
  vol(head, sk, skS, 12, 8);
  // chin dimple + sideburns
  [-1, 1].forEach(sx => fillPath(() => { c.beginPath(); c.moveTo(sx * r * .98, hy - r * .4); c.lineTo(sx * r * .97, hy + r * .12); c.quadraticCurveTo(sx * r * .92, hy + r * .22, sx * r * .84, hy + r * .12); c.lineTo(sx * r * .82, hy - r * .4); c.closePath(); }, '#231c2a', 5));
  face(0, hy + r * .02, r, expr, { headPath: head, skin: sk, iris: '#6b4a2e', eye: .17, eyeGap: .35, mouthY: .5, mouthW: .34, brow: '#231c2a', browW: 1.3 });
  vol(E(0, hy + r * .28, r * .11, r * .1), '#d29560', '#b37a47', 3, 5);
  // pompadour
  const hair = () => { c.beginPath(); c.moveTo(-r * 1.0, hy - r * .2); c.bezierCurveTo(-r * 1.15, hy - r * 1.3, -r * .3, hy - r * 1.75, r * .7, hy - r * 1.5);
    c.bezierCurveTo(r * 1.3, hy - r * 1.4, r * 1.35, hy - r * .95, r * 1.0, hy - r * .95); c.bezierCurveTo(r * 1.05, hy - r * .6, r * 1.02, hy - r * .4, r * 1.0, hy - r * .2);
    c.bezierCurveTo(r * .8, hy - r * .7, r * .2, hy - r * .62, -r * .2, hy - r * .78); c.bezierCurveTo(-r * .5, hy - r * .55, -r * .8, hy - r * .55, -r * 1.0, hy - r * .2); c.closePath(); };
  vol(hair, '#2b2233', '#17121c', 10, 8);
  curve([-r * .55, hy - r * 1.2], [r * .1, hy - r * 1.55], [r * .75, hy - r * 1.36], 9, 'rgba(255,255,255,.55)');
  curve([-r * .4, hy - r * 1.0], [r * .1, hy - r * 1.25], [r * .6, hy - r * 1.15], 4, 'rgba(255,255,255,.35)');
  if (expr === 'happy') star(r * .5, hy + r * .52, 12, '#ffffff');
  c.restore();
}

// ---------- 4. SUNNY ----------
function hippie(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#8d5524', skS = '#6e3f17', pa = '#e9c98f', paS = '#ceaa6c';
  const legL = () => { c.beginPath(); c.moveTo(-48, -230); c.lineTo(-4, -230); c.lineTo(-8, -26); c.lineTo(-72, -26); c.quadraticCurveTo(-60, -120, -48, -230); c.closePath(); };
  const legR = () => { c.beginPath(); c.moveTo(48, -230); c.lineTo(4, -230); c.lineTo(8, -26); c.lineTo(72, -26); c.quadraticCurveTo(60, -120, 48, -230); c.closePath(); };
  vol(legL, pa, paS, 8, 7); vol(legR, pa, paS, 8, 7);
  // flower patch on knee
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; fillPath(E(-38 + Math.cos(a) * 11, -110 + Math.sin(a) * 11, 8, 8), '#ff5fa2', 3); } fillPath(E(-38, -110, 7, 7), '#ffd34e', 3);
  shoe(-42, 0, 74, '#b5651d', '#8c4a12', -1, '#5a3418'); shoe(44, 0, 74, '#b5651d', '#8c4a12', 1, '#5a3418');
  // arms behind body
  if (o.cheer) { tube([-56, -400], [-110, -480], [-96, -560], 34, 30, '#ff5fa2', '#d93f86'); hand(-96, -576, 22, -1.6, sk, skS, 'peace', 1); }
  else { tube([-56, -400], [-96, -320], [-70, -258], 34, 30, '#ff5fa2', '#d93f86'); hand(-68, -250, 22, 1.4, sk, skS, 'open', -1); }
  // tie-dye top
  const torso = () => { c.beginPath(); c.moveTo(-60, -414); c.quadraticCurveTo(-74, -320, -56, -222); c.lineTo(56, -222); c.quadraticCurveTo(74, -320, 60, -414); c.quadraticCurveTo(0, -430, -60, -414); c.closePath(); };
  vol(torso, '#ff5fa2', '#d93f86', 10, 8);
  c.save(); torso(); c.clip(); ['#ffd34e', '#3fb8af', '#7b5cd6', '#ff8a1f'].forEach((col, i) => { c.beginPath(); c.arc(12, -310, 90 - i * 22, 0, Math.PI * 2); c.lineWidth = 13; c.strokeStyle = col; c.globalAlpha = .9; c.stroke(); }); c.globalAlpha = 1;
  c.restore(); torso(); stroke(8);
  // fringe vest
  [-1, 1].forEach(sx => { const v = () => { c.beginPath(); c.moveTo(sx * 30, -420); c.lineTo(sx * 66, -410); c.quadraticCurveTo(sx * 76, -320, sx * 62, -250); c.lineTo(sx * 30, -250); c.closePath(); }; vol(v, '#b5773c', '#8c5726', 6, 6);
    for (let i = 0; i < 5; i++) line([[sx * (34 + i * 7), -252], [sx * (32 + i * 7), -226]], 4, '#8c5726'); });
  if (o.cheer) { tube([56, -400], [110, -480], [96, -560], 34, 30, '#ff5fa2', '#d93f86'); hand(96, -576, 22, -1.5, sk, skS, 'peace', -1); }
  else { tube([56, -400], [112, -360], [128, -420], 34, 30, '#ff5fa2', '#d93f86'); hand(132, -446, 22, -1.5, sk, skS, 'peace', 1); }
  // afro (behind head)
  const hy = -540, r = 96;
  const afro = () => { c.beginPath(); const N = 22; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, rr = r * 1.7 + (i % 2 ? 0 : r * .09); const px = Math.cos(a) * rr, py = hy - r * .3 + Math.sin(a) * rr * .92; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
  // smooth bumpy afro using arcs
  const afro2 = () => { c.beginPath(); const N = 20; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, a2 = (i + 1) / N * Math.PI * 2, R = r * 1.62; const mx = Math.cos((a + a2) / 2) * R * 1.12, my = hy - r * .25 + Math.sin((a + a2) / 2) * R * 1.04; if (!i) c.moveTo(Math.cos(a) * R, hy - r * .25 + Math.sin(a) * R * .94); c.quadraticCurveTo(mx, my, Math.cos(a2) * R, hy - r * .25 + Math.sin(a2) * R * .94); } c.closePath(); };
  vol(afro2, '#3a2416', '#24150c', 18, 8);
  c.save(); afro2(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 6; for (let i = 0; i < 40; i++) { const a = i * 2.39, d = r * 1.4 * Math.sqrt((i + .5) / 40); c.beginPath(); c.arc(Math.cos(a) * d, hy - r * .25 + Math.sin(a) * d, 12, 0, Math.PI * 1.2); c.stroke(); } c.restore();
  const sHead = E(0, hy, r * .9, r); vol(sHead, sk, skS, 12, 8);
  // headband
  fillPath(() => { c.beginPath(); c.moveTo(-r * .92, hy - r * .48); c.quadraticCurveTo(0, hy - r * .82, r * .92, hy - r * .48); c.lineTo(r * .88, hy - r * .32); c.quadraticCurveTo(0, hy - r * .64, -r * .88, hy - r * .32); c.closePath(); }, '#3fb8af', 6);
  face(0, hy + r * .06, r, expr, { headPath: sHead, skin: sk, iris: '#4a2a12', eye: .18, eyeGap: .36, mouthY: .48, mouthW: .3, brow: '#1d120b' });
  vol(E(0, hy + r * .3, r * .12, r * .1), '#7a461b', '#5e3410', 3, 5);
  // round shades for chill moods
  if (expr === 'happy' || expr === 'neutral' || expr === 'smug') { [-1, 1].forEach(sx => { fillPath(E(sx * r * .36, hy + r * .04, r * .27, r * .25), 'rgba(140,70,190,.75)', 8); curve([sx * r * .36 - r * .14, hy - r * .06], [sx * r * .36 - r * .05, hy - r * .12], [sx * r * .36 + r * .06, hy - r * .1], 5, 'rgba(255,255,255,.75)'); }); line([[-r * .09, hy], [r * .09, hy]], 6); }
  // big hoop earrings + daisy
  c.beginPath(); c.arc(-r * .92, hy + r * .45, 18, 0, Math.PI * 2); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffcf3d'; c.stroke();
  const dx = r * 1.05, dy = hy - r * 1.0; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; fillPath(E(dx + Math.cos(a) * 24, dy + Math.sin(a) * 24, 17, 10, a), '#ffffff', 4); } vol(E(dx, dy, 14, 14), '#ffd34e', '#e6a414', 3, 4);
  c.restore();
}

// ---------- 5. LITTLE TIM ----------
function kid(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#ffd9b0', skS = '#eab48a';
  tube([-22, -150], [-24, -90], [-26, -36], 30, 26, sk, skS); tube([22, -150], [24, -90], [28, -36], 30, 26, sk, skS);
  fillPath(RR(-40, -74, 30, 16, 3), '#ffffff', 4); fillPath(RR(12, -74, 30, 16, 3), '#ffffff', 4); // socks
  // band-aid on knee
  c.save(); c.translate(24, -104); c.rotate(.5); fillPath(RR(-14, -6, 28, 12, 5), '#f2c48a', 3); c.restore();
  shoe(-30, 0, 62, '#e8432f', '#b52a1c', -1); shoe(32, 0, 62, '#e8432f', '#b52a1c', 1);
  vol(RR(-50, -184, 100, 50, 14), '#3b4a6b', '#2a3550', 8, 7); // shorts
  line([[0, -168], [0, -140]], 4);
  // back arm
  tube([-42, -290], [-70, -230], [-56, -190], 26, 22, sk, skS); hand(-54, -184, 18, 1.4, sk, skS, 'open', -1);
  const torso = () => { c.beginPath(); c.moveTo(-46, -300); c.quadraticCurveTo(-58, -230, -50, -176); c.lineTo(50, -176); c.quadraticCurveTo(58, -230, 46, -300); c.quadraticCurveTo(0, -312, -46, -300); c.closePath(); };
  vol(torso, '#ffffff', '#dfe6ee', 8, 7);
  c.save(); torso(); c.clip(); for (let j = -294; j < -176; j += 28) { c.fillStyle = '#3fb8af'; c.fillRect(-70, j, 140, 13); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(30, j, 40, 13); } c.restore(); torso(); stroke(7);
  // ice cream arm
  tube([42, -290], [120, -280], [150, -350], 26, 22, sk, skS);
  c.save(); c.translate(160, -380);
  fillPath(() => { c.beginPath(); c.moveTo(-20, -18); c.lineTo(20, -18); c.lineTo(0, 46); c.closePath(); }, '#e0a05a', 5);
  c.strokeStyle = 'rgba(42,29,51,.35)'; c.lineWidth = 3; [-6, 8].forEach(k => { c.beginPath(); c.moveTo(-16 + k, -16); c.lineTo(4 + k, 30); c.stroke(); });
  vol(E(0, -42, 30, 28), '#ffb3c7', '#f08aa6', 6, 6); vol(E(0, -76, 22, 20), '#a8e6cf', '#7cc7ab', 5, 6);
  fillPath(() => { c.beginPath(); c.moveTo(-24, -32); c.quadraticCurveTo(-30, -6, -22, 4); c.quadraticCurveTo(-14, -6, -14, -26); c.closePath(); }, '#ffb3c7', 4);
  circ0(0, -100, 7, '#e8432f'); c.restore();
  hand(152, -360, 18, -1.6, sk, skS, 'grip', 1);
  // big head
  const hy = -410, r = 104;
  vol(E(-r * .96, hy + 12, 20, 26), sk, skS, 4, 6); vol(E(r * .96, hy + 12, 20, 26), sk, skS, 4, 6);
  const kHead = E(0, hy, r, r * .96); vol(kHead, sk, skS, 12, 8);
  // hair: bowl cut + cowlick
  const hair = () => { c.beginPath(); c.moveTo(-r * 1.0, hy - r * .02); c.bezierCurveTo(-r * 1.05, hy - r * 1.25, r * 1.05, hy - r * 1.25, r * 1.0, hy - r * .02); c.quadraticCurveTo(r * .9, hy - r * .4, r * .55, hy - r * .42);
    for (let i = 0; i <= 6; i++) c.lineTo(r * .55 - i * r * .183, hy - r * (.42 + (i % 2 ? .1 : 0))); c.quadraticCurveTo(-r * .9, hy - r * .4, -r * 1.0, hy - r * .02); c.closePath(); };
  vol(hair, '#f0b84a', '#cf922a', 10, 8);
  c.beginPath(); c.moveTo(0, hy - r * .92); c.bezierCurveTo(-10, hy - r * 1.35, 40, hy - r * 1.4, 30, hy - r * 1.2); stroke(8); c.beginPath(); c.moveTo(0, hy - r * .92); c.bezierCurveTo(-10, hy - r * 1.35, 40, hy - r * 1.4, 30, hy - r * 1.2); c.lineWidth = 4; c.strokeStyle = '#f0b84a'; c.stroke();
  face(0, hy + r * .1, r, expr, { headPath: kHead, skin: sk, iris: '#3f7fd1', eye: .21, eyeGap: .36, mouthY: .5, mouthW: .3, brow: '#b47a22', browUp: 1.25 });
  vol(E(0, hy + r * .34, r * .09, r * .07), '#f2a58a', '#d98468', 2, 4);
  c.fillStyle = '#c98b53'; [[-.6, .28], [-.5, .38], [-.68, .4], [.6, .28], [.5, .38], [.68, .4]].forEach(([a, b]) => { c.beginPath(); c.arc(a * r, hy + b * r, 4, 0, Math.PI * 2); c.fill(); });
  if (expr === 'happy') { c.fillStyle = '#6e1830'; c.fillRect(-6, hy + r * .58, 12, r * .2); } // missing tooth
  c.restore();
}
function circ0(x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); stroke(4); }

// ---------- 6. GULLY ----------
function gull(cx, x, y, s, expr = 'smug', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const wh = expr === 'gross' ? '#c9ef9e' : '#ffffff', whS = expr === 'gross' ? '#a6d67a' : '#d6e0ea';
  if (!o.fly) { [-28, 26].forEach((fx, i) => { tube([fx, -86], [fx - 2, -50], [fx, -14], 18, 15, '#ff9f1c', '#e07d00', 6);
    fillPath(() => { c.beginPath(); c.moveTo(fx - 30, 0); c.quadraticCurveTo(fx - 20, -14, fx, -16); c.quadraticCurveTo(fx + 20, -14, fx + 34, 0); c.quadraticCurveTo(fx + 18, -6, fx + 10, 2); c.quadraticCurveTo(fx, -6, fx - 10, 2); c.quadraticCurveTo(fx - 20, -6, fx - 30, 0); c.closePath(); }, '#ff9f1c', 5); }); }
  // tail
  fillPath(() => { c.beginPath(); c.moveTo(-110, -150); c.lineTo(-196, -168); c.lineTo(-186, -140); c.lineTo(-198, -114); c.lineTo(-110, -120); c.closePath(); }, '#2a1d33', 6);
  // body
  const body = () => { c.beginPath(); c.moveTo(-130, -150); c.bezierCurveTo(-120, -230, 20, -250, 90, -210); c.bezierCurveTo(140, -170, 120, -80, 40, -76); c.bezierCurveTo(-40, -70, -120, -90, -130, -150); c.closePath(); };
  vol(body, wh, whS, 16, 8);
  // wing with layered feathers + black tips
  const wing = () => { c.beginPath(); c.moveTo(-60, -200); c.bezierCurveTo(10, -218, 70, -190, 60, -150); c.bezierCurveTo(30, -112, -60, -110, -150, -132); c.bezierCurveTo(-120, -160, -100, -192, -60, -200); c.closePath(); };
  vol(wing, '#9fb0c2', '#7d8fa3', 8, 7);
  c.save(); wing(); c.clip(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-150 + i * 22, -134); c.quadraticCurveTo(-120 + i * 22, -150, -100 + i * 22, -126); c.lineTo(-150 + i * 22, -110); c.closePath(); c.fillStyle = '#2a1d33'; c.fill(); }
  c.strokeStyle = 'rgba(42,29,51,.35)'; c.lineWidth = 4; [[-40, -190, 30, -160], [-60, -170, 20, -140]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, b + 6, d, e); c.stroke(); }); c.restore(); wing(); stroke(7);
  // head
  const hx = 62, hy = -246, r = 78;
  const gHead = E(hx, hy, r, r * .92); vol(gHead, wh, whS, 10, 8);
  c.save(); gHead(); c.clip(); face(hx - 6, hy - 8, r, expr, { headPath: gHead, skin: wh, iris: '#ffcf3d', eye: .24, eyeGap: .32, mouthY: 9, blush: expr === 'happy', noBrow: true }); c.restore(); gHead(); stroke(8);
  // unibrow (angry-ish, part of personality)
  const by = expr === 'shock' ? hy - 62 : expr === 'sad' ? hy - 48 : hy - 44;
  c.beginPath(); c.moveTo(hx - 64, by + (expr === 'sad' ? 10 : -6)); c.quadraticCurveTo(hx - 8, by + (expr === 'sad' ? -12 : 16), hx + 50, by + (expr === 'sad' ? 10 : -8)); c.lineWidth = 18; c.strokeStyle = '#4a5462'; c.lineCap = 'round'; c.stroke();
  // beak (open for happy/shock)
  const open = expr === 'happy' || expr === 'shock';
  const upper = () => { c.beginPath(); c.moveTo(hx + 34, hy + 6); c.quadraticCurveTo(hx + 120, hy - 4, hx + 172, hy + 26); c.quadraticCurveTo(hx + 178, hy + 44, hx + 160, hy + 42); c.quadraticCurveTo(hx + 100, hy + 32, hx + 34, hy + 38); c.closePath(); };
  if (open) { fillPath(() => { c.beginPath(); c.moveTo(hx + 34, hy + 36); c.quadraticCurveTo(hx + 100, hy + 46, hx + 150, hy + 76); c.quadraticCurveTo(hx + 90, hy + 80, hx + 30, hy + 56); c.closePath(); }, '#ffcf3d', 6); fillPath(E(hx + 80, hy + 50, 24, 8, .2), '#ff7b9c', 0); }
  vol(upper, '#ffcf3d', '#e6a414', 5, 6);
  fillPath(E(hx + 152, hy + 32, 9, 7), '#e8432f', 3); fillPath(E(hx + 66, hy + 14, 5, 3), '#2a1d33', 0);
  if (o.bib !== false) { const bib = () => { c.beginPath(); c.moveTo(hx - 50, hy + 64); c.quadraticCurveTo(hx + 10, hy + 76, hx + 56, hy + 60); c.lineTo(hx + 6, hy + 160); c.closePath(); };
    bib(); c.fillStyle = '#fff'; c.fill(); c.save(); bib(); c.clip(); c.fillStyle = '#e8432f'; for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) c.fillRect(hx - 50 + i * 15, hy + 56 + j * 15, 15, 15); c.restore(); bib(); stroke(6); }
  if (o.fork) { c.save(); c.translate(-120, -150); c.rotate(-.35); vol(RR(-7, -150, 14, 150, 6), '#d5dce3', '#aab3bd', 3, 6); [-12, 0, 12].forEach(d => vol(RR(d - 4, -196, 8, 50, 4), '#d5dce3', '#aab3bd', 2, 5)); c.restore(); }
  c.restore();
}

// ---------- 7. BIG GUS ----------
function whale(cx, x, y, s, expr = 'dead', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s, s);
  const ghost = expr === 'ghost';
  if (ghost) c.globalAlpha = .9;
  const col = ghost ? '#eef8ff' : '#7f8da0', sh = ghost ? '#cfe5f5' : '#5f6d80', belly = ghost ? '#ffffff' : '#c7d0db', bellyS = ghost ? '#e3f1fb' : '#a9b5c3';
  const body = () => { c.beginPath(); c.moveTo(-440, -60); c.bezierCurveTo(-455, -250, -425, -305, -300, -305); c.bezierCurveTo(-100, -312, 60, -275, 190, -205);
    c.bezierCurveTo(280, -155, 340, -115, 400, -98); c.lineTo(402, -58); c.bezierCurveTo(300, -18, 100, 0, -100, 0); c.bezierCurveTo(-300, 0, -432, -8, -440, -60); c.closePath(); };
  const fluke = () => { c.beginPath(); c.moveTo(385, -96); c.quadraticCurveTo(470, -175, 548, -196); c.quadraticCurveTo(505, -118, 470, -80); c.quadraticCurveTo(522, -30, 556, 2); c.quadraticCurveTo(462, -8, 385, -58); c.closePath(); };
  vol(fluke, col, sh, 12, 9);
  vol(body, col, sh, 26, 9, ghost ? null : '#9fb0c3');
  c.save(); body(); c.clip();
  const bel = () => { c.beginPath(); c.moveTo(-440, -70); c.quadraticCurveTo(-200, -40, 380, -70); c.lineTo(380, 20); c.lineTo(-440, 20); c.closePath(); };
  vol(bel, belly, bellyS, 10, 0); line([[-440, -70], [-200, -55], [380, -70]], 0);
  c.beginPath(); c.moveTo(-440, -66); c.quadraticCurveTo(-200, -40, 380, -70); stroke(6);
  c.strokeStyle = 'rgba(42,29,51,.25)'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-340 + i * 34, -50); c.lineTo(-322 + i * 34, -4); c.stroke(); }
  // skin wrinkles on head
  c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-420, -250 + i * 34); c.quadraticCurveTo(-400, -240 + i * 34, -380, -250 + i * 34); c.stroke(); }
  c.restore(); body(); stroke(9);
  c.beginPath(); c.moveTo(-436, -62); c.quadraticCurveTo(-330, -46, -190, -36); stroke(7);
  const fin = () => { c.beginPath(); c.moveTo(-190, -64); c.quadraticCurveTo(-140, -4, -70, 2); c.quadraticCurveTo(-120, -46, -150, -76); c.closePath(); };
  vol(fin, col, sh, 6, 7);
  if (ghost) {
    c.beginPath(); c.arc(-300, -158, 22, Math.PI * 1.1, Math.PI * 1.9); stroke(10);
    c.beginPath(); c.arc(-372, -92, 34, .25, Math.PI - .5); stroke(8);
    c.save(); c.globalAlpha = .9; c.beginPath(); c.ellipse(-250, -370, 120, 26, 0, 0, Math.PI * 2); c.lineWidth = 18; c.strokeStyle = INK; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#ffd34e'; c.stroke(); c.restore();
    blush(-330, -118, 30);
    // wavy ghost tail fading
    c.save(); c.globalAlpha = .5; for (let i = 0; i < 3; i++) curve([200 + i * 60, 30], [230 + i * 60, 60], [260 + i * 60, 30], 6, '#a9cfe8'); c.restore();
  } else {
    fillPath(() => { c.beginPath(); c.moveTo(-430, -56); c.bezierCurveTo(-494, -40, -488, 14, -456, 16); c.bezierCurveTo(-430, 18, -418, -10, -412, -46); c.closePath(); }, '#ff7b9c', 7);
    line([[-452, -20], [-440, 4]], 4, '#d85a7c');
    line([[-318, -182], [-278, -142]], 13); line([[-278, -182], [-318, -142]], 13);
    [[-120, -262, 14], [-82, -278, 10], [-150, -236, 9], [40, -246, 12]].forEach(([bx, by, br]) => { vol(E(bx, by, br, br * .8), '#efe7d6', '#cfc4ad', 3, 5); c.beginPath(); c.arc(bx, by - 1, br * .35, 0, Math.PI * 2); c.fillStyle = '#8a7f6a'; c.fill(); });
  }
  c.restore();
}

// ---------- 8. ROLLO ----------
function camGuy(cx, x, y, s, expr = 'neutral', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const sk = '#f1c27d', skS = '#d6a05c', jk = '#6f8f5e', jkS = '#56734a', pa = '#6b5a3e', paS = '#51432c';
  tube([-36, -230], [-40, -130], [-44, -36], 50, 44, pa, paS); tube([36, -230], [42, -130], [50, -36], 50, 44, pa, paS);
  shoe(-50, 0, 82, '#4a3626', '#33241a', -1, '#2a1d33'); shoe(54, 0, 82, '#4a3626', '#33241a', 1, '#2a1d33');
  tube([-70, -400], [-110, -320], [-78, -262], 44, 38, jk, jkS); hand(-74, -254, 25, 1.4, sk, skS, 'open', -1);
  const torso = () => { c.beginPath(); c.moveTo(-74, -420); c.quadraticCurveTo(-90, -320, -72, -214); c.lineTo(72, -214); c.quadraticCurveTo(90, -320, 74, -420); c.quadraticCurveTo(0, -440, -74, -420); c.closePath(); };
  vol(torso, jk, jkS, 12, 8);
  [[-34, -350], [34, -350], [-34, -276], [34, -276]].forEach(([px, py]) => { vol(RR(px - 24, py - 22, 48, 44, 7), jk, jkS, 4, 5); line([[px - 24, py - 8], [px + 24, py - 8]], 4); });
  line([[0, -428], [0, -216]], 5);
  // headphones around neck
  c.beginPath(); c.arc(0, -420, 52, Math.PI * .1, Math.PI * .9); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#555'; c.stroke();
  vol(E(-50, -396, 18, 22), '#3b3b45', '#24242c', 3, 6); vol(E(50, -396, 18, 22), '#3b3b45', '#24242c', 3, 6);
  // head + beard
  const hx = -62, hy = -540, r = 96;
  vol(E(hx - r * .97, hy, 20, 28), sk, skS, 4, 6);
  const rHead = E(hx, hy, r * .95, r); vol(rHead, sk, skS, 12, 8);
  const beard = () => { c.beginPath(); c.moveTo(hx - r * .95, hy - r * .05); c.bezierCurveTo(hx - r * 1.05, hy + r * 1.4, hx + r * 1.05, hy + r * 1.4, hx + r * .95, hy - r * .05);
    c.quadraticCurveTo(hx + r * .7, hy + r * .3, hx + r * .3, hy + r * .32); c.quadraticCurveTo(hx, hy + r * .2, hx - r * .3, hy + r * .32); c.quadraticCurveTo(hx - r * .7, hy + r * .3, hx - r * .95, hy - r * .05); c.closePath(); };
  vol(beard, '#94602e', '#714620', 12, 8);
  c.save(); beard(); c.clip(); c.strokeStyle = 'rgba(42,29,51,.3)'; c.lineWidth = 4; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(hx + i * 22, hy + r * .55); c.quadraticCurveTo(hx + i * 26, hy + r * .8, hx + i * 20, hy + r * 1.0); c.stroke(); } c.restore(); beard(); stroke(8);
  face(hx, hy - r * .1, r, expr, { headPath: rHead, skin: sk, iris: '#5c8a4a', eye: .17, eyeGap: .36, mouthY: .55, mouthW: .26, brow: '#5c3a1a', browW: 1.4 });
  vol(E(hx, hy + r * .16, r * .13, r * .11), '#e0a060', '#c48446', 3, 5);
  // bucket hat
  const hat = () => { c.beginPath(); c.moveTo(hx - r * 1.3, hy - r * .4); c.lineTo(hx - r * .85, hy - r * 1.2); c.quadraticCurveTo(hx, hy - r * 1.42, hx + r * .85, hy - r * 1.2); c.lineTo(hx + r * 1.3, hy - r * .4); c.quadraticCurveTo(hx, hy - r * .58, hx - r * 1.3, hy - r * .4); c.closePath(); };
  vol(hat, '#e3c873', '#c4a852', 10, 8); curve([hx - r * .92, hy - r * .74], [hx, hy - r * .86], [hx + r * .92, hy - r * .74], 6);
  // camera on shoulder (drawn in front)
  tube([70, -400], [132, -430], [150, -470], 44, 38, jk, jkS);
  c.save(); c.translate(60, -540);
  vol(RR(0, -60, 230, 120, 20), '#3b3b45', '#24242c', 10, 8);
  vol(RR(222, -40, 70, 84, 12), '#55555f', '#3b3b45', 6, 7); vol(E(300, 2, 36, 40), '#2a2a32', '#1a1a20', 5, 7); c.beginPath(); c.ellipse(300, 2, 20, 24, 0, 0, Math.PI * 2); c.fillStyle = '#5aa2ff'; c.fill(); stroke(4); c.beginPath(); c.arc(292, -8, 7, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
  [[50, -92], [140, -92]].forEach(([rx, ry]) => { vol(E(rx, ry, 38, 38), '#3b3b45', '#24242c', 5, 7); fillPath(E(rx, ry, 12, 12), '#8a8a94', 4); });
  fillPath(E(30, -32, 10, 10), '#ff3b3b', 4); c.beginPath(); c.arc(30, -32, 18, 0, Math.PI * 2); c.fillStyle = 'rgba(255,59,59,.25)'; c.fill();
  fillPath(RR(120, -20, 80, 40, 6), '#2a2a32', 5);
  c.restore();
  hand(150, -478, 25, -1.2, sk, skS, 'grip', 1);
  c.restore();
}

window.CHARS = { boss, dave, carGuy, hippie, kid, gull, whale, camGuy, face, dynamite, INK };
})();
