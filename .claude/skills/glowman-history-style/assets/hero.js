/* Glow-man character rig.
 * Round head, muscular V torso, stick limbs, round hands/feet, white glowing body,
 * small dot eyes, one-line eyebrows, swappable expressive mouths.
 * makeHero(el, {sash, device}) fills el synchronously. Parts are addressable:
 *   .armL/.armR (shoulder) > .fore (elbow) ; .legL/.legR (hip) > .shin (knee)
 *   .head, .torso, .browL/.browR, .mouth-<name>, .body (whole figure)
 * Box is 300x600; scale the host element to resize. Mouths: smile grin open shock flat worry sad
 */
(function () {
  const MOUTHS = {
    smile: '<path d="M-16,0 Q0,14 16,0" fill="none" stroke="#0d1530" stroke-width="5" stroke-linecap="round"/>',
    grin: '<path d="M-20,-3 Q0,22 20,-3 Z" fill="#0d1530"/><path d="M-12,1 Q0,6 12,1" fill="none" stroke="#fff" stroke-width="3"/>',
    open: '<ellipse cx="0" cy="4" rx="9" ry="11" fill="#0d1530"/>',
    shock: '<ellipse cx="0" cy="6" rx="12" ry="16" fill="#0d1530"/><ellipse cx="0" cy="12" rx="7" ry="5" fill="#e0566b"/>',
    flat: '<path d="M-13,3 L13,3" fill="none" stroke="#0d1530" stroke-width="5" stroke-linecap="round"/>',
    worry: '<path d="M-16,6 Q-8,-2 0,5 Q8,-2 16,6" fill="none" stroke="#0d1530" stroke-width="5" stroke-linecap="round"/>',
    sad: '<path d="M-15,9 Q0,-5 15,9" fill="none" stroke="#0d1530" stroke-width="5" stroke-linecap="round"/>',
  };
  function seg(cls, len, w, child) {
    return `<div class="seg ${cls}" style="width:${w}px;height:${len + w}px;margin-left:${-w / 2}px;margin-top:${-w / 2}px;border-radius:${w / 2}px;transform-origin:${w / 2}px ${w / 2}px">${child || ''}</div>`;
  }
  window.makeHero = function (el, opts) {
    opts = opts || {};
    const mouths = Object.keys(MOUTHS)
      .map((k) => `<g class="mouth mouth-${k}" style="opacity:${k === (opts.mouth || 'smile') ? 1 : 0}">${MOUTHS[k]}</g>`)
      .join('');
    const hand = '<div class="hand"></div>';
    const device = opts.device ? '<div class="device"></div>' : '';
    const foot = '<div class="foot"></div>';
    el.classList.add('hero');
    el.innerHTML = `
    <div class="body">
      <div class="limb" style="left:115px;top:318px">${seg('legL', 125, 30, `<div class="joint" style="top:125px">${seg('shin', 125, 26, foot)}</div>`)}</div>
      <div class="limb" style="left:185px;top:318px">${seg('legR', 125, 30, `<div class="joint" style="top:125px">${seg('shin', 125, 26, foot)}</div>`)}</div>
      <div class="limb" style="left:58px;top:150px">${seg('armL', 112, 32, `<div class="joint" style="top:112px">${seg('fore', 108, 26, hand + device)}</div>`)}</div>
      <svg class="torso" width="300" height="360" viewBox="0 0 300 360" style="position:absolute;left:0;top:0">
        <rect x="132" y="108" width="36" height="34" rx="10" fill="#f7fbff"/>
        <path d="M48,138 Q150,112 252,138 Q282,150 266,190 L218,322 Q150,346 82,322 L34,190 Q18,150 48,138 Z" fill="#f7fbff"/>
        <g fill="none" stroke="#a9c9ea" stroke-width="4" stroke-linecap="round">
          <path d="M150,158 L150,236"/>
          <path d="M80,212 Q114,236 146,214"/><path d="M154,214 Q186,236 220,212"/>
          <path d="M126,252 L146,252"/><path d="M154,252 L174,252"/>
          <path d="M128,278 L146,278"/><path d="M154,278 L172,278"/>
          <path d="M60,170 Q70,190 84,196"/><path d="M240,170 Q230,190 216,196"/>
        </g>
        ${opts.sash ? `<path d="M70,145 L100,140 L230,320 L198,330 Z" fill="${opts.sash}" opacity="0.92"/>` : ''}
        ${opts.belt ? `<rect x="80" y="300" width="140" height="22" rx="8" fill="${opts.belt}"/>` : ''}
      </svg>
      <div class="limb" style="left:242px;top:150px">${seg('armR', 112, 32, `<div class="joint" style="top:112px">${seg('fore', 108, 26, hand)}</div>`)}</div>
      <div class="head">
        <svg width="140" height="140" viewBox="-70 -70 140 140">
          <circle r="64" fill="#f7fbff"/>
          <circle cx="-20" cy="-2" r="6.5" fill="#0d1530" class="eye"/>
          <circle cx="20" cy="-2" r="6.5" fill="#0d1530" class="eye"/>
          <g class="browL" style="transform-origin:-20px -22px"><path d="M-32,-22 L-8,-22" stroke="#0d1530" stroke-width="6" stroke-linecap="round"/></g>
          <g class="browR" style="transform-origin:20px -22px"><path d="M8,-22 L32,-22" stroke="#0d1530" stroke-width="6" stroke-linecap="round"/></g>
          <g transform="translate(0,26)">${mouths}</g>
        </svg>
      </div>
    </div>`;
  };
  // Set an expression instantly at time t on timeline tl.
  window.heroFace = function (tl, sel, mouth, t, brows) {
    tl.set(`${sel} .mouth`, { opacity: 0 }, t);
    tl.set(`${sel} .mouth-${mouth}`, { opacity: 1 }, t);
    if (brows) {
      tl.to(`${sel} .browL`, { rotation: brows[0], y: brows[2] || 0, duration: 0.18, ease: 'power2.out' }, t);
      tl.to(`${sel} .browR`, { rotation: brows[1], y: brows[2] || 0, duration: 0.18, ease: 'power2.out' }, t);
    }
  };
})();
