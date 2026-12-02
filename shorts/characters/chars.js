// Character library for "The Exploding Whale". Every function draws with feet at (x, y).
(function () {
const INK = '#22182b';
let c;
const P = {
  hat: '#ffc93c', hatD: '#e8a317', vest: '#ff8a1f', vestS: '#fff3a8', shirtB: '#8ec5ff', pantsB: '#3b4a6b',
  green: '#4f9a5a', greenD: '#3a7a45', blush: 'rgba(255,110,120,.45)', mouth: '#8a1f33', tongue: '#ff7b9c', tear: '#7fd3ff',
};
function fs(fill, lw = 6) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function circ(x, y, r) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); }
function ell(x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); }
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function line(pts, w = 6, col = INK) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function limb(pts, color, w) { line(pts, w + 10, INK); line(pts, w, color); }
function hand(x, y, r, skin) { circ(x, y, r); fs(skin, 5); }
function shoe(x, y, w, col = INK, flip = 1) { ell(x + flip * w * .25, y - w * .22, w * .6, w * .3); fs(col, 5); }

// ---------- faces ----------
// expr: neutral | happy | shock | gross | sad | smug | scared
function face(x, y, r, expr, o = {}) {
  const skin = o.skin || '#f2c29b', look = o.look || 0, lookY = o.lookY || 0;
  const ex = r * (o.eyeGap || .36), ey = y - r * (o.eyeY || .02), er = r * (o.eye || .2);
  // blush
  if (expr !== 'gross') { ell(x - r * .55, y + r * .22, r * .16, r * .09); c.fillStyle = P.blush; c.fill(); ell(x + r * .55, y + r * .22, r * .16, r * .09); c.fill(); }
  if (expr === 'gross') { c.save(); circ(x, y, r * (o.headR || 1)); c.clip(); const g = c.createLinearGradient(0, y - r * .1, 0, y + r); g.addColorStop(0, 'rgba(126,217,87,0)'); g.addColorStop(1, 'rgba(126,217,87,.75)'); c.fillStyle = g; c.fillRect(x - r * 2, y - r, r * 4, r * 2.2); c.restore(); }
  const eye = (sx, big = 1, pup = 1, lids = 0) => {
    const cx = x + sx * ex;
    ell(cx, ey, er * big, er * 1.3 * big); fs('#fff', 5);
    circ(cx + look * er * .35, ey + er * .15 + lookY * er * .4, er * .58 * pup); c.fillStyle = INK; c.fill();
    circ(cx + look * er * .35 + er * .2, ey - er * .2 + lookY * er * .4, er * .2 * Math.max(.6, pup)); c.fillStyle = '#fff'; c.fill();
    if (lids) { c.save(); ell(cx, ey, er * big, er * 1.3 * big); c.clip(); c.fillStyle = skin; c.fillRect(cx - er * 2, ey - er * 2, er * 4, er * 2 * lids); c.restore(); line([[cx - er * 1.05, ey - er * 1.3 + er * 2.6 * lids * .5], [cx + er * 1.05, ey - er * 1.3 + er * 2.6 * lids * .5]], 5); }
  };
  const brow = (sx, dy, tilt) => { const cx = x + sx * ex; line([[cx - er * 1.1, ey - er * 2 + dy - sx * tilt], [cx + er * 1.1, ey - er * 2 + dy + sx * tilt]], r * .09); };
  c.lineCap = 'round';
  if (expr === 'neutral') { eye(-1); eye(1); brow(-1, 0, 0); brow(1, 0, 0);
    c.beginPath(); c.arc(x, y + r * .34, r * .2, .3, Math.PI - .3); c.lineWidth = r * .07; c.strokeStyle = INK; c.stroke(); }
  if (expr === 'happy') {
    [-1, 1].forEach(sx => { c.beginPath(); c.arc(x + sx * ex, ey + er * .4, er * .95, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = r * .09; c.strokeStyle = INK; c.stroke(); });
    brow(-1, -er * .4, -er * .2); brow(1, -er * .4, -er * .2);
    c.beginPath(); c.moveTo(x - r * .34, y + r * .26); c.quadraticCurveTo(x, y + r * .36, x + r * .34, y + r * .26); c.quadraticCurveTo(x, y + r * .9, x - r * .34, y + r * .26); fs(P.mouth, 5);
    c.save(); c.clip(); ell(x, y + r * .66, r * .18, r * .12); c.fillStyle = P.tongue; c.fill(); c.restore(); }
  if (expr === 'shock' || expr === 'scared') { eye(-1, 1.25, .45); eye(1, 1.25, .45); brow(-1, -er * 1.1, -er * .15); brow(1, -er * 1.1, -er * .15);
    ell(x, y + r * .5, r * .17, r * .25); fs(P.mouth, 5);
    if (expr === 'scared') { [[r * .95, -r * .4], [r * 1.05, -r * .1]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(x + dx, y + dy - r * .14); c.quadraticCurveTo(x + dx + r * .1, y + dy + r * .06, x + dx, y + dy + r * .08); c.quadraticCurveTo(x + dx - r * .1, y + dy + r * .06, x + dx, y + dy - r * .14); fs(P.tear, 3); }); } }
  if (expr === 'gross') {
    [-1, 1].forEach(sx => { const cx = x + sx * ex; line([[cx - sx * er, ey - er * .8], [cx + sx * er * .6, ey], [cx - sx * er, ey + er * .8]], r * .09); });
    c.beginPath(); c.moveTo(x - r * .32, y + r * .4); for (let i = 1; i <= 8; i++) c.lineTo(x - r * .32 + i * r * .08, y + r * .4 + (i % 2 ? -r * .06 : r * .06)); c.lineWidth = r * .07; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(x + r * .02, y + r * .44); c.quadraticCurveTo(x + r * .08, y + r * .78, x + r * .2, y + r * .44); fs(P.tongue, 4); }
  if (expr === 'sad') { eye(-1, 1.1, 1.25); eye(1, 1.1, 1.25); brow(-1, -er * .4, er * .45); brow(1, -er * .4, er * .45);
    c.beginPath(); c.moveTo(x - r * .22, y + r * .5); c.quadraticCurveTo(x, y + r * .28, x + r * .22, y + r * .5); c.lineWidth = r * .08; c.strokeStyle = INK; c.stroke();
    [-1, 1].forEach(sx => { c.beginPath(); c.moveTo(x + sx * ex - er * .2, ey + er * 1.2); c.lineTo(x + sx * ex - er * .35, y + r * .95); c.lineTo(x + sx * ex + er * .35, y + r * .95); c.lineTo(x + sx * ex + er * .2, ey + er * 1.2); c.closePath(); c.fillStyle = 'rgba(127,211,255,.85)'; c.fill(); }); }
  if (expr === 'smug') { eye(-1, 1, 1, .55); eye(1, 1, 1, .55); brow(-1, er * .2, er * .3); brow(1, -er * .7, -er * .3);
    c.beginPath(); c.moveTo(x - r * .25, y + r * .38); c.quadraticCurveTo(x + r * .05, y + r * .5, x + r * .3, y + r * .26); c.lineWidth = r * .08; c.strokeStyle = INK; c.stroke(); }
}

// ---------- 1. THE BOSS — overconfident highway chief, giant mustache, clipboard ----------
function boss(cx, x, y, s, expr = 'smug', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#f2c29b';
  shoe(-34, 0, 54, '#5a3a22', -1); shoe(34, 0, 54, '#5a3a22', 1);
  rr(-52, -96, 44, 90, 18); fs(P.pantsB, 6); rr(8, -96, 44, 90, 18); fs(P.pantsB, 6);
  // pear body
  c.beginPath(); c.moveTo(-60, -250); c.bezierCurveTo(-120, -200, -120, -70, -60, -70); c.lineTo(60, -70); c.bezierCurveTo(120, -70, 120, -200, 60, -250); c.closePath(); fs(P.shirtB, 7);
  c.save(); c.clip(); c.fillStyle = 'rgba(34,24,43,.12)'; c.fillRect(30, -260, 120, 200);
  c.fillStyle = P.vest; c.fillRect(-140, -260, 90, 200); c.fillRect(50, -260, 90, 200); c.fillStyle = P.vestS; c.fillRect(-140, -150, 90, 16); c.fillRect(50, -150, 90, 16); c.restore();
  c.beginPath(); c.moveTo(-60, -250); c.bezierCurveTo(-120, -200, -120, -70, -60, -70); c.lineTo(60, -70); c.bezierCurveTo(120, -70, 120, -200, 60, -250); c.closePath(); fs(null, 7);
  c.beginPath(); c.moveTo(0, -238); c.lineTo(-14, -210); c.lineTo(0, -120); c.lineTo(14, -210); c.closePath(); fs('#e8432f', 5); // tie
  line([[-40, -96], [40, -96]], 7); circ(0, -96, 10); fs('#ffc93c', 4); // belt
  // arms
  const pose = o.pose || 'clip';
  limb([[-88, -200], [-120, -150], [-100, -112]], P.shirtB, 26); hand(-100, -108, 18, skin);
  if (pose === 'clip') { limb([[88, -200], [118, -160], [70, -150]], P.shirtB, 26); rr(30, -215, 76, 96, 8); fs('#c48b4a', 6); rr(40, -200, 56, 74, 3); fs('#fff', 3); line([[48, -184], [86, -184]], 3); line([[48, -170], [80, -170]], 3); line([[48, -156], [84, -156]], 3); rr(56, -222, 24, 14, 4); fs('#cfd6dd', 4); hand(72, -150, 18, skin); }
  if (pose === 'point') { limb([[88, -200], [140, -250], [180, -300]], P.shirtB, 26); hand(184, -304, 18, skin); line([[188, -310], [204, -330]], 12); line([[188, -310], [204, -330]], 6, skin); }
  // head
  const hy = -340, r = 92;
  ell(0, hy, r * 1.08, r); fs(skin, 7);
  ell(-r * 1.05, hy + 8, 16, 24); fs(skin, 5); ell(r * 1.05, hy + 8, 16, 24); fs(skin, 5);
  face(0, hy, r, expr, { skin, eye: .19, eyeGap: .38 });
  // nose + walrus mustache
  ell(0, hy + 18, 22, 18); fs('#f0a88a', 5);
  if (expr !== 'shock' && expr !== 'scared') { c.beginPath(); c.moveTo(0, hy + 30); c.bezierCurveTo(-40, hy + 20, -95, hy + 40, -96, hy + 82); c.bezierCurveTo(-70, hy + 60, -40, hy + 62, 0, hy + 52);
    c.bezierCurveTo(40, hy + 62, 70, hy + 60, 96, hy + 82); c.bezierCurveTo(95, hy + 40, 40, hy + 20, 0, hy + 30); fs('#7a4a26', 6); }
  else { c.beginPath(); c.moveTo(0, hy + 30); c.bezierCurveTo(-50, hy + 10, -110, hy - 10, -120, hy - 30); c.bezierCurveTo(-90, hy + 20, -40, hy + 50, 0, hy + 46); c.bezierCurveTo(40, hy + 50, 90, hy + 20, 120, hy - 30); c.bezierCurveTo(110, hy - 10, 50, hy + 10, 0, hy + 30); fs('#7a4a26', 6); }
  // glasses
  rr(-r * .66, hy - 34, 62, 46, 14); fs(null, 6); rr(r * .66 - 62, hy - 34, 62, 46, 14); fs(null, 6); line([[-r * .66 + 62, hy - 14], [r * .66 - 62, hy - 14]], 6);
  // hard hat
  c.beginPath(); c.arc(0, hy - r * .55, r * .98, Math.PI, 0); c.closePath(); fs(P.hat, 7);
  c.save(); c.beginPath(); c.arc(0, hy - r * .55, r * .98, Math.PI, 0); c.closePath(); c.clip(); c.fillStyle = P.hatD; c.fillRect(-14, hy - r * 1.6, 28, r); c.restore();
  rr(-r * 1.25, hy - r * .62, r * 2.5, 22, 11); fs(P.hat, 6);
  c.restore();
}

// ---------- 2. DYNAMITE DAVE — tall, skinny, nervous, helmet too big ----------
function dave(cx, x, y, s, expr = 'scared', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#c68642', ov = '#4f9a5a';
  const tip = o.tiptoe ? -16 : 0;
  shoe(-22, tip, 46, '#3b2a1e', -1); shoe(22, tip, 46, '#3b2a1e', 1);
  limb([[-16, -170], [-26, -90], [-20, tip - 14]], ov, 20); limb([[16, -170], [26, -90], [20, tip - 14]], ov, 20);
  rr(-40, -320, 80, 170, 22); fs('#fff1c9', 6);
  c.beginPath(); c.moveTo(-40, -250); c.lineTo(40, -250); c.lineTo(40, -150); c.quadraticCurveTo(0, -140, -40, -150); c.closePath(); fs(ov, 6);
  line([[-30, -250], [-26, -318]], 10, INK); line([[-30, -250], [-26, -318]], 5, ov); line([[30, -250], [26, -318]], 10, INK); line([[30, -250], [26, -318]], 5, ov);
  // long neck + adam's apple
  rr(-14, -370, 28, 60, 10); fs(skin, 5); circ(4, -340, 7); fs(skin, 3);
  // arms (carrying dynamite overhead or nervous)
  if (o.carry) { limb([[-36, -300], [-74, -440], [-34, -612]], '#fff1c9', 16); limb([[36, -300], [74, -440], [34, -612]], '#fff1c9', 16);
    for (let i = -1; i <= 1; i++) { rr(i * 20 - 10, -712, 20, 90, 6); fs('#e8432f', 5); } c.fillStyle = INK; c.fillRect(-32, -677, 64, 10);
    c.beginPath(); c.moveTo(0, -712); c.quadraticCurveTo(14, -742, 4, -762); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); star(6, -766, 14);
    hand(-34, -614, 14, skin); hand(34, -614, 14, skin); }
  else { limb([[-36, -300], [-62, -230], [-40, -170]], '#fff1c9', 16); limb([[36, -300], [62, -230], [40, -170]], '#fff1c9', 16); hand(-40, -166, 14, skin); hand(40, -166, 14, skin); }
  // tall oval head
  const hy = -460, r = 70;
  ell(0, hy, r * .9, r * 1.15); fs(skin, 7);
  face(0, hy + 10, r, expr, { skin, eye: .24, eyeGap: .4 });
  ell(0, hy + 20, 9, 10); fs('#b0743a', 4);
  // sweat drops
  [[r * .95, -40], [-r * 1.0, -10], [r * 1.05, 20]].forEach(([dx, dy], i) => { const sy = hy + dy; c.beginPath(); c.moveTo(dx, sy - 18); c.quadraticCurveTo(dx + 12, sy + 6, dx, sy + 10); c.quadraticCurveTo(dx - 12, sy + 6, dx, sy - 18); fs(P.tear, 3.5); });
  // oversized helmet slipping down
  c.beginPath(); c.arc(0, hy - 42, r * 1.25, Math.PI * 1.02, -0.02); c.closePath(); fs(P.hat, 7);
  rr(-r * 1.5, hy - 50, r * 3, 22, 11); fs(P.hat, 6);
  c.restore();
}

// ---------- 3. CAR GUY — proud owner, pompadour, sideburns, plaid jacket ----------
function carGuy(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#e0ac69';
  shoe(-30, 0, 50, '#f4f4f4', -1); shoe(30, 0, 50, '#f4f4f4', 1);
  // bell bottoms
  c.beginPath(); c.moveTo(-40, -150); c.lineTo(-6, -150); c.lineTo(-8, -10); c.lineTo(-56, -10); c.closePath(); fs('#5c7cbf', 6);
  c.beginPath(); c.moveTo(6, -150); c.lineTo(40, -150); c.lineTo(56, -10); c.lineTo(8, -10); c.closePath(); fs('#5c7cbf', 6);
  // plaid jacket
  rr(-58, -310, 116, 170, 26); fs('#d9483b', 7);
  c.save(); rr(-58, -310, 116, 170, 26); c.clip(); c.strokeStyle = 'rgba(34,24,43,.35)'; c.lineWidth = 6;
  for (let i = -60; i < 60; i += 28) { c.beginPath(); c.moveTo(i, -320); c.lineTo(i, -130); c.stroke(); } for (let j = -300; j < -130; j += 28) { c.beginPath(); c.moveTo(-60, j); c.lineTo(60, j); c.stroke(); }
  c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(-14, -310); c.lineTo(0, -230); c.lineTo(14, -310); c.fill(); c.restore();
  // big 70s collar
  c.beginPath(); c.moveTo(-14, -306); c.lineTo(-54, -296); c.lineTo(-20, -262); c.closePath(); fs('#fff6e2', 5); c.beginPath(); c.moveTo(14, -306); c.lineTo(54, -296); c.lineTo(20, -262); c.closePath(); fs('#fff6e2', 5);
  limb([[-54, -290], [-80, -220], [-60, -170]], '#d9483b', 24); hand(-60, -166, 16, skin);
  if (o.rag) { limb([[54, -290], [100, -250], [130, -220]], '#d9483b', 24); hand(132, -218, 16, skin); ell(146, -210, 30, 18, .4); fs('#ffc93c', 5); }
  else { limb([[54, -290], [80, -220], [60, -170]], '#d9483b', 24); hand(60, -166, 16, skin); }
  // head + sideburns + pompadour
  const hy = -400, r = 84;
  circ(0, hy, r); fs(skin, 7);
  c.beginPath(); c.moveTo(-r * .95, hy - 20); c.lineTo(-r * .78, hy + 40); c.lineTo(-r * .62, hy + 30); c.lineTo(-r * .66, hy - 30); c.closePath(); fs('#1f1a24', 4);
  c.beginPath(); c.moveTo(r * .95, hy - 20); c.lineTo(r * .78, hy + 40); c.lineTo(r * .62, hy + 30); c.lineTo(r * .66, hy - 30); c.closePath(); fs('#1f1a24', 4);
  face(0, hy + 8, r, expr, { skin, eye: .2 });
  c.beginPath(); c.moveTo(-r * .98, hy - 10); c.bezierCurveTo(-r * 1.1, hy - r * 1.3, -r * .2, hy - r * 1.7, r * .9, hy - r * 1.35); c.bezierCurveTo(r * 1.4, hy - r * 1.2, r * 1.2, hy - r * .8, r * .9, hy - r * .9);
  c.bezierCurveTo(r * .5, hy - r * .55, -r * .5, hy - r * .7, -r * .98, hy - 10); c.closePath(); fs('#1f1a24', 7);
  c.beginPath(); c.moveTo(-r * .3, hy - r * 1.25); c.quadraticCurveTo(r * .3, hy - r * 1.5, r * .8, hy - r * 1.28); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
  ell(0, hy + 26, 14, 12); fs('#c98b53', 4);
  c.restore();
}

// ---------- 4. SUNNY — hippie spectator, giant afro with daisy, round shades ----------
function hippie(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#8d5524';
  shoe(-24, 0, 44, '#b5651d', -1); shoe(24, 0, 44, '#b5651d', 1);
  c.beginPath(); c.moveTo(-36, -140); c.lineTo(-4, -140); c.lineTo(-6, -8); c.lineTo(-50, -8); c.closePath(); fs('#f2d49b', 6);
  c.beginPath(); c.moveTo(4, -140); c.lineTo(36, -140); c.lineTo(50, -8); c.lineTo(6, -8); c.closePath(); fs('#f2d49b', 6);
  rr(-50, -290, 100, 160, 30); fs('#ff5fa2', 7);
  c.save(); rr(-50, -290, 100, 160, 30); c.clip(); ['#ffd34e', '#3fb8af', '#7b5cd6'].forEach((col, i) => { circ(-10 + i * 18, -210, 70 - i * 20); c.lineWidth = 14; c.strokeStyle = col; c.stroke(); }); c.restore();
  rr(-50, -290, 100, 160, 30); fs(null, 7);
  const up = o.cheer;
  if (up) { limb([[-46, -270], [-80, -340], [-70, -400]], '#ff5fa2', 18); hand(-70, -404, 15, skin); limb([[46, -270], [80, -340], [70, -400]], '#ff5fa2', 18); hand(70, -404, 15, skin); }
  else { limb([[-46, -270], [-70, -200], [-56, -150]], '#ff5fa2', 18); hand(-56, -146, 15, skin); limb([[46, -270], [70, -200], [56, -150]], '#ff5fa2', 18); hand(56, -146, 15, skin); }
  const hy = -370, r = 74;
  circ(0, hy - 20, r * 1.75); fs('#2b1d14', 7);
  const R = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 26; i++) { circ(Math.cos(i) * r * 1.2 * Math.abs(R(i)), hy - 20 + Math.sin(i * 1.7) * r * 1.2 * Math.abs(R(i + 3)), 16); c.fill(); }
  circ(0, hy, r); fs(skin, 7);
  face(0, hy + 6, r, expr, { skin, eye: .2 });
  if (expr === 'happy' || expr === 'neutral') { [-1, 1].forEach(sx => { circ(sx * r * .38, hy - 2, r * .27); fs('rgba(120,60,160,.55)', 6); }); line([[-r * .12, hy - 4], [r * .12, hy - 4]], 6); }
  // daisy
  const dx = r * 1.1, dy = hy - r * 1.05; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ell(dx + Math.cos(a) * 20, dy + Math.sin(a) * 20, 14, 9, a); fs('#fff', 4); } circ(dx, dy, 12); fs('#ffd34e', 4);
  c.restore();
}

// ---------- 5. LITTLE TIM — kid with dripping ice cream, missing tooth ----------
function kid(cx, x, y, s, expr = 'happy', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#ffdbac';
  shoe(-18, 0, 38, '#e8432f', -1); shoe(18, 0, 38, '#e8432f', 1);
  limb([[-14, -90], [-16, -14]], skin, 14); limb([[14, -90], [16, -14]], skin, 14);
  rr(-36, -110, 72, 36, 10); fs('#3b4a6b', 6);
  rr(-40, -200, 80, 100, 24); fs('#ffffff', 7);
  c.save(); rr(-40, -200, 80, 100, 24); c.clip(); c.fillStyle = '#3fb8af'; for (let j = -190; j < -100; j += 24) c.fillRect(-50, j, 100, 11); c.restore(); rr(-40, -200, 80, 100, 24); fs(null, 7);
  limb([[-36, -186], [-56, -140], [-46, -110]], skin, 13); hand(-46, -106, 13, skin);
  limb([[36, -186], [64, -200], [70, -240]], skin, 13);
  // ice cream
  c.beginPath(); c.moveTo(58, -250); c.lineTo(82, -250); c.lineTo(70, -205); c.closePath(); fs('#e0a05a', 5);
  circ(70, -268, 24); fs('#ffb3c7', 5); c.beginPath(); c.moveTo(56, -258); c.quadraticCurveTo(54, -236, 60, -230); c.quadraticCurveTo(64, -240, 64, -252); fs('#ffb3c7', 3);
  hand(70, -226, 13, skin);
  const hy = -290, r = 88;
  circ(0, hy, r); fs(skin, 7);
  c.beginPath(); c.moveTo(-r * .2, hy - r * .98); c.quadraticCurveTo(-r * .1, hy - r * 1.4, r * .25, hy - r * 1.35); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.arc(0, hy, r, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(r * .4, hy - r * .45, 0, hy - r * .55); c.quadraticCurveTo(-r * .4, hy - r * .45, -r * .93, hy - r * .35); fs('#e8b04b', 6);
  face(0, hy + 12, r, expr, { skin, eye: .23, eyeGap: .37 });
  if (expr === 'happy') { c.fillStyle = '#fff'; c.fillRect(-r * .2, hy + r * .38 + 12, r * .14, r * .1); c.fillRect(r * .06, hy + r * .38 + 12, r * .14, r * .1); }
  // freckles
  c.fillStyle = '#c98b53'; [[-.55, .16], [-.45, .26], [-.62, .3], [.55, .16], [.45, .26], [.62, .3]].forEach(([a, b]) => { circ(a * r, hy + 12 + b * r, 3.5); c.fill(); });
  c.restore();
}

// ---------- 6. GULLY — greedy seagull, unibrow, bib ----------
function gull(cx, x, y, s, expr = 'smug', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const body = expr === 'gross' ? '#c9ef9e' : '#ffffff';
  if (!o.fly) { limb([[-20, -60], [-22, -8]], '#ff9f1c', 8); limb([[20, -60], [22, -8]], '#ff9f1c', 8);
    [-22, 22].forEach(fx => { c.beginPath(); c.moveTo(fx - 22, 0); c.lineTo(fx, -12); c.lineTo(fx + 22, 0); c.closePath(); fs('#ff9f1c', 5); }); }
  c.beginPath(); c.moveTo(-90, -150); c.lineTo(-160, -170); c.lineTo(-150, -120); c.closePath(); fs('#9aa7b4', 6);
  ell(0, -130, 110, 80); fs(body, 7);
  ell(-30, -142, 80, 40, -.2); fs('#9aa7b4', 6); c.save(); ell(-30, -142, 80, 40, -.2); c.clip(); c.fillStyle = '#3b4250'; c.fillRect(-120, -190, 40, 100); c.restore();
  // head
  const hx = 60, hy = -240, r = 66;
  circ(hx, hy, r); fs(body, 7);
  face(hx - 4, hy - 6, r * .95, expr === 'smug' ? 'smug' : expr, { skin: body, eye: .26, eyeGap: .34, headR: 1 });
  // big beak
  c.beginPath(); c.moveTo(hx + 30, hy + 2); c.quadraticCurveTo(hx + 150, hy + 2, hx + 160, hy + 34); c.quadraticCurveTo(hx + 90, hy + 50, hx + 30, hy + 40); c.closePath(); fs('#ffc23a', 6);
  circ(hx + 138, hy + 30, 8); c.fillStyle = '#e8432f'; c.fill();
  line([[hx + 34, hy + 22], [hx + 130, hy + 24]], 4);
  // unibrow
  c.beginPath(); c.moveTo(hx - 52, hy - 46); c.quadraticCurveTo(hx - 6, hy - 30, hx + 40, hy - 52); c.lineWidth = 16; c.strokeStyle = '#3b4250'; c.stroke();
  if (o.bib !== false) { c.beginPath(); c.moveTo(hx - 40, hy + 50); c.lineTo(hx + 50, hy + 50); c.lineTo(hx + 5, hy + 130); c.closePath(); fs('#fff', 5);
    c.save(); c.clip(); c.fillStyle = '#e8432f'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(hx - 40 + i * 16, hy + 50 + j * 16, 16, 16); c.restore(); c.beginPath(); c.moveTo(hx - 40, hy + 50); c.lineTo(hx + 50, hy + 50); c.lineTo(hx + 5, hy + 130); c.closePath(); fs(null, 5); }
  if (o.fork) { line([[-100, -160], [-140, -270]], 14); line([[-100, -160], [-140, -270]], 7, '#cfd6dd'); [-8, 0, 8].forEach(d => line([[-140 + d, -270], [-146 + d, -300]], 5)); }
  c.restore();
}

// ---------- 7. BIG GUS — the whale (expressions: dead | ghost) ----------
function whale(cx, x, y, s, expr = 'dead', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s, s);
  const ghost = expr === 'ghost';
  if (ghost) c.globalAlpha = .85;
  const col = ghost ? '#e9f6ff' : '#7a8898', dark = ghost ? '#cfe7f7' : '#5f6c7b', belly = ghost ? '#ffffff' : '#c3ccd6';
  const body = () => { c.beginPath(); c.moveTo(-440, -60); c.bezierCurveTo(-455, -250, -425, -305, -300, -305); c.bezierCurveTo(-100, -312, 60, -275, 190, -205);
    c.bezierCurveTo(280, -155, 340, -115, 400, -98); c.lineTo(402, -58); c.bezierCurveTo(300, -18, 100, 0, -100, 0); c.bezierCurveTo(-300, 0, -432, -8, -440, -60); c.closePath(); };
  c.beginPath(); c.moveTo(385, -96); c.quadraticCurveTo(470, -175, 548, -196); c.quadraticCurveTo(505, -118, 470, -80); c.quadraticCurveTo(522, -30, 556, 2); c.quadraticCurveTo(462, -8, 385, -58); c.closePath(); fs(dark, 8);
  body(); fs(col, 8);
  c.save(); body(); c.clip(); ell(-60, 14, 430, 80); c.fillStyle = belly; c.fill();
  c.strokeStyle = 'rgba(34,24,43,.3)'; c.lineWidth = 6; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-320 + i * 32, -42); c.lineTo(-300 + i * 32, -10); c.stroke(); }
  ell(-240, -268, 150, 26, -.05); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
  c.fillStyle = 'rgba(34,24,43,.12)'; c.fillRect(100, -400, 400, 400);
  c.restore(); body(); fs(null, 8);
  c.beginPath(); c.moveTo(-436, -58); c.quadraticCurveTo(-330, -42, -190, -30); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.moveTo(-180, -60); c.quadraticCurveTo(-150, -10, -90, -6); c.quadraticCurveTo(-130, -40, -150, -70); c.closePath(); fs(dark, 6);
  if (ghost) { // happy ghost: halo + smile
    [[-300, -160]].forEach(([ex, ey]) => { c.beginPath(); c.arc(ex, ey, 20, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); });
    c.beginPath(); c.arc(-360, -80, 40, .2, Math.PI - .4); c.lineWidth = 8; c.stroke();
    ell(-260, -360, 110, 24); c.lineWidth = 12; c.strokeStyle = '#ffd34e'; c.stroke(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    ell(-330, -110, 30, 14); c.fillStyle = P.blush; c.fill();
  } else {
    c.beginPath(); c.moveTo(-430, -54); c.quadraticCurveTo(-480, -16, -458, 10); c.quadraticCurveTo(-434, 18, -412, -44); fs(P.tongue, 6);
    c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.moveTo(-316, -178); c.lineTo(-280, -142); c.moveTo(-280, -178); c.lineTo(-316, -142); c.stroke();
    // bandaid-ish barnacles
    [[-120, -250], [-60, -268], [-150, -220]].forEach(([bx, by]) => { circ(bx, by, 12); fs('#e7e0cf', 4); });
  }
  c.restore();
}

// ---------- 8. ROLLO — TV cameraman, bucket hat, beard, never stops filming ----------
function camGuy(cx, x, y, s, expr = 'neutral', o = {}) {
  c = cx; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#f1c27d';
  shoe(-28, 0, 50, '#3b2a1e', -1); shoe(28, 0, 50, '#3b2a1e', 1);
  rr(-46, -150, 40, 144, 16); fs('#6b5a3e', 6); rr(6, -150, 40, 144, 16); fs('#6b5a3e', 6);
  rr(-62, -310, 124, 176, 30); fs('#6f8f5e', 7);
  [[-30, -250], [30, -250], [-30, -195], [30, -195]].forEach(([px, py]) => { rr(px - 22, py - 16, 44, 34, 6); fs('#5d7b4e', 5); });
  // TV camera on shoulder
  limb([[54, -290], [100, -320], [110, -360]], '#6f8f5e', 24);
  rr(30, -460, 210, 110, 18); fs('#3b3b45', 7); rr(230, -440, 70, 70, 10); fs('#55555f', 6); circ(300, -405, 30); fs('#2a2a32', 6); circ(296, -410, 12); fs('#7fb8ff', 3);
  circ(70, -482, 30); fs('#3b3b45', 6); circ(150, -482, 30); fs('#3b3b45', 6); circ(70, -482, 10); fs('#777', 3); circ(150, -482, 10); fs('#777', 3);
  circ(60, -440, 9); c.fillStyle = '#ff3b3b'; c.fill();
  hand(110, -364, 17, skin);
  limb([[-54, -290], [-80, -220], [-56, -170]], '#6f8f5e', 24); hand(-56, -166, 17, skin);
  const hy = -390, hx = -40, r = 80;
  circ(hx, hy, r); fs(skin, 7);
  // beard
  c.beginPath(); c.moveTo(hx - r * .95, hy); c.quadraticCurveTo(hx - r * .9, hy + r * 1.35, hx, hy + r * 1.35); c.quadraticCurveTo(hx + r * .9, hy + r * 1.35, hx + r * .95, hy); c.quadraticCurveTo(hx + r * .5, hy + r * .55, hx, hy + r * .5); c.quadraticCurveTo(hx - r * .5, hy + r * .55, hx - r * .95, hy); fs('#8a5a2b', 6);
  face(hx, hy - 4, r, expr, { skin, eye: .2 });
  ell(hx, hy + 18, 13, 11); fs('#d9a066', 4);
  // bucket hat
  c.beginPath(); c.moveTo(hx - r * 1.25, hy - r * .45); c.lineTo(hx - r * .8, hy - r * 1.25); c.quadraticCurveTo(hx, hy - r * 1.45, hx + r * .8, hy - r * 1.25); c.lineTo(hx + r * 1.25, hy - r * .45); c.quadraticCurveTo(hx, hy - r * .6, hx - r * 1.25, hy - r * .45); fs('#e0c46c', 7);
  line([[hx - r * .86, hy - r * .78], [hx + r * .86, hy - r * .78]], 6);
  c.restore();
}

function star(x, y, r, fill = '#ffd34e') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); fs(fill, 4); }

window.CHARS = { boss, dave, carGuy, hippie, kid, gull, whale, camGuy, face, INK };
})();
