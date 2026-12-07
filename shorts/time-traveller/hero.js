// The Time Traveller: white glowing muscular hero with stick limbs. HERO(ctx, x, feetY, scale, opts)
(function () {
  const INK = '#1a1838', BODY = '#ffffff', SHADE = '#d9e2ff', LINE = 'rgba(120,140,220,.55)';
  const POSES = {
    stand:    { L: [.15, 0], R: [.15, 0] },
    present:  { L: [.2, 0], R: [.55, 1.35] },
    point:    { L: [.2, 0], R: [1.62, 0] },
    shock:    { L: [2.5, .45], R: [2.5, .45] },
    laugh:    { L: [.2, -1.55], R: [.35, .2], tilt: -.06 },
    flex:     { L: [1.57, 1.45], R: [1.57, 1.45] },
    facepalm: { L: [.15, 0], R: [2.73, -4.8], tilt: .05 },
    wave:     { L: [.15, 0], R: [2.3, .6] },
    shrug:    { L: [.9, 1.6], R: [.9, 1.6] },
    run:      { L: [.6, -1.2], R: [-.6, -1.2] },
  };
  function HERO(c, x, y, s, o = {}) {
    o = Object.assign({ pose: 'stand', mood: 'smile', t: 0, f: 1, talk: 0, walk: 0, look: 0, glow: 1, tilt: 0, L: null, R: null, dy: 0, alpha: 1 }, o);
    const P = POSES[o.pose] || POSES.stand, L = o.L || P.L, R = o.R || P.R;
    c.save(); c.globalAlpha = o.alpha; c.translate(x, y + o.dy); c.scale(s * o.f, s); c.rotate((P.tilt || 0) + o.tilt);
    // aura
    const au = c.createRadialGradient(0, -380, 20, 0, -380, 420); au.addColorStop(0, `rgba(170,195,255,${.38 * o.glow})`); au.addColorStop(1, 'rgba(170,195,255,0)'); c.fillStyle = au; c.fillRect(-420, -800, 840, 840);
    c.beginPath(); c.ellipse(0, 6, 90, 14, 0, 0, 7); c.fillStyle = 'rgba(150,180,255,.25)'; c.fill();
    c.shadowColor = `rgba(185,205,255,${.95 * o.glow})`; c.shadowBlur = 34;
    const stroke = (pts, w) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = w; c.strokeStyle = BODY; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
    // legs (stick)
    const wk = o.walk, l1 = Math.sin(wk) * .45, l2 = -l1;
    for (const [sx, a] of [[-30, l1], [30, l2]]) { const kx = sx + Math.sin(a) * 120, ky = -250 + Math.cos(a) * 120 * .98, bend = Math.max(0, -a) * .9 + .05; const fx = kx + Math.sin(a - bend) * 128, fy = ky + Math.cos(a - bend) * 128;
      stroke([sx, -262, kx, ky, fx, fy], 20); c.beginPath(); c.ellipse(fx + 14, fy - 2, 24, 11, 0, 0, 7); c.fillStyle = BODY; c.fill(); }
    // arms (stick with bicep bulge)
    const arm = (side, [a, e]) => { const sx = side * 108, sy = -455, ex = sx + side * Math.sin(a) * 130, ey = sy + Math.cos(a) * 130, hx = ex + side * Math.sin(a + e) * 130, hy = ey + Math.cos(a + e) * 130;
      c.beginPath(); c.ellipse((sx + ex) / 2, (sy + ey) / 2, 32, 66, -side * a, 0, 7); c.fillStyle = BODY; c.fill();
      stroke([sx, sy, ex, ey, hx, hy], 20); c.beginPath(); c.arc(hx, hy, 17, 0, 7); c.fillStyle = BODY; c.fill(); return [hx, hy]; };
    const back = o.f > 0 ? -1 : 1;
    // torso: broad V
    c.beginPath(); c.moveTo(-60, -520); c.bezierCurveTo(-150, -515, -150, -445, -120, -420); c.bezierCurveTo(-95, -360, -60, -300, -52, -262);
    c.lineTo(52, -262); c.quadraticCurveTo(64, -232, 30, -226); c.lineTo(-30, -226); c.quadraticCurveTo(-64, -232, -52, -262); c.lineTo(52, -262); c.bezierCurveTo(60, -300, 95, -360, 120, -420); c.bezierCurveTo(150, -445, 150, -515, 60, -520); c.closePath(); c.fillStyle = BODY; c.fill();
    // deltoids + neck
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 112, -462, 44, 0, 7); c.fill(); }
    c.beginPath(); c.roundRect(-30, -560, 60, 60, 20); c.fill();
    c.shadowBlur = 0;
    // muscle lines
    c.strokeStyle = LINE; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -500); c.lineTo(0, -280); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 8, -415); c.quadraticCurveTo(sd * 60, -395, sd * 95, -440); c.stroke(); }
    for (let r = 0; r < 3; r++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 10, -372 + r * 34); c.lineTo(sd * 36, -374 + r * 34); c.stroke(); }
    c.fillStyle = SHADE; c.globalAlpha = .5 * o.alpha; c.beginPath(); c.moveTo(back * 60, -520); c.bezierCurveTo(back * 150, -515, back * 150, -445, back * 120, -420); c.bezierCurveTo(back * 95, -360, back * 60, -300, back * 52, -262); c.lineTo(back * 30, -262); c.bezierCurveTo(back * 70, -350, back * 110, -440, back * 60, -520); c.fill(); c.globalAlpha = o.alpha;
    c.shadowBlur = 34;
    arm(-1, L); const front = o.pose === 'facepalm' || o.front; let hand = front ? null : arm(1, R);
    // head
    c.beginPath(); c.arc(0, -640, 88, 0, 7); c.fillStyle = BODY; c.fill(); c.shadowBlur = 0;
    c.beginPath(); c.arc(back * 30, -628, 70, Math.PI * .5, Math.PI * 1.5, back > 0); c.fillStyle = 'rgba(217,226,255,.5)';
    // face
    const lx = o.look * 8 + 8, ey = -655, m = o.mood;
    c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round';
    const eyes = (r) => { for (const ex of [-26, 30]) { c.beginPath(); c.arc(ex + lx, ey, r, 0, 7); c.fill(); } };
    if (m === 'laugh' || m === 'happy') { c.lineWidth = 7; for (const ex of [-26, 30]) { c.beginPath(); c.arc(ex + lx, ey + 6, 12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    else eyes(m === 'shock' ? 6 : 8);
    const brow = { smile: [0, -30], grin: [-.1, -32], shock: [.0, -44], laugh: [-.1, -34], smug: [.18, -28], sad: [-.35, -30], angry: [.4, -26], think: [.25, -32], happy: [-.1, -34] }[m] || [0, -30];
    c.lineWidth = 7; for (const [ex, sd] of [[-26, -1], [30, 1]]) { const a = -brow[0] * sd * (m === 'smug' && sd < 0 ? -.4 : 1); c.save(); c.translate(ex + lx, ey + brow[1]); c.rotate(a); c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.stroke(); c.restore(); }
    const mx = lx + 2, my = -598, tk = o.talk ? Math.abs(Math.sin(o.t * 15)) : 0;
    const openM = (w, h) => { c.beginPath(); c.moveTo(mx - w, my - 4); c.quadraticCurveTo(mx, my - 4 - h * .15, mx + w, my - 4); c.quadraticCurveTo(mx + w * .9, my + h, mx, my + h); c.quadraticCurveTo(mx - w * .9, my + h, mx - w, my - 4); c.fillStyle = INK; c.fill();
      c.save(); c.clip(); c.beginPath(); c.ellipse(mx, my + h, w * .55, h * .45, 0, 0, 7); c.fillStyle = '#ff7a9a'; c.fill(); c.restore(); };
    if (m === 'shock') { c.beginPath(); c.ellipse(mx, my + 10, 17, 25 + tk * 4, 0, 0, 7); c.fill(); }
    else if (m === 'laugh') openM(40, 46 + Math.sin(o.t * 22) * 6);
    else if (m === 'grin' || o.talk) openM(34, 14 + tk * 22 + (m === 'grin' ? 14 : 0));
    else if (m === 'smug') { c.lineWidth = 7; c.beginPath(); c.moveTo(mx - 24, my + 4); c.quadraticCurveTo(mx + 4, my + 14, mx + 28, my - 8); c.stroke(); }
    else if (m === 'sad') { c.lineWidth = 7; c.beginPath(); c.arc(mx, my + 22, 22, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (m === 'angry') { c.beginPath(); c.roundRect(mx - 26, my - 4, 52, 18, 6); c.fill(); }
    else if (m === 'think') { c.lineWidth = 7; c.beginPath(); c.moveTo(mx - 18, my + 6); c.lineTo(mx + 14, my + 2); c.stroke(); }
    else { c.lineWidth = 7; c.beginPath(); c.arc(mx, my - 14, 26, Math.PI * .2, Math.PI * .8); c.stroke(); }
    if (front) { c.shadowColor = 'rgba(185,205,255,.95)'; c.shadowBlur = 24; hand = arm(1, R); c.shadowBlur = 0; }
    c.restore();
    return hand;
  }
  window.HERO = HERO; window.HERO_POSES = POSES;
})();
