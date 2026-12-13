// ---------------- post: grade / grain / vignette / CA ----------------
const GradeShader = {
  uniforms:{ tDiffuse:{value:null}, seed:{value:1.0} },
  vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float seed; varying vec2 vUv;
    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898,78.233)) + seed) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float d = length(c * vec2(1.0, 1.25));
      vec2 off = c * 0.006 * d;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      float l = dot(col, vec3(0.299,0.587,0.114));
      col = mix(col, col * vec3(0.86, 1.0, 1.1), (1.0 - l) * 0.45);   // teal shadows
      col = mix(col, col * vec3(1.1, 1.0, 0.86), l * 0.4);            // warm highlights
      col = (col - 0.5) * 1.08 + 0.5;
      col *= 1.0 - smoothstep(0.38, 0.85, d) * 0.7;                   // vignette
      col += (rand(vUv * vec2(1080.0, 1920.0)) - 0.5) * 0.045;          // film grain
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`
};

// ---------------- caption ----------------
const anton = new FontFace('Anton', 'url(../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)');
const deva = new FontFace('Deva', 'url(../node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff2)', {weight:'700'});
await Promise.all([anton.load(), deva.load()]).then(fs => fs.forEach(f => document.fonts.add(f)));

function caption(ctx, parts, sub){
  // parts: [[text, highlight?], ...]
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  let size = 118; ctx.font = `${size}px Anton`;
  let total = parts.reduce((a,[t]) => a + ctx.measureText(t).width, 0);
  while(total > W*0.86){ size -= 6; ctx.font = `${size}px Anton`; total = parts.reduce((a,[t]) => a + ctx.measureText(t).width, 0); }
  let x = (W - total)/2, y = H*0.17;
  for(const [t, hl] of parts){
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 6;
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,.9)'; ctx.strokeText(t, x, y);
    ctx.fillStyle = hl ? '#ffd400' : '#ffffff'; if(hl){ ctx.shadowColor = 'rgba(255,190,0,.55)'; ctx.shadowBlur = 40; }
    ctx.fillText(t, x, y); ctx.restore(); x += ctx.measureText(t).width;
  }
  if(sub){ ctx.font = '700 46px Deva, Arial'; ctx.textAlign='center'; ctx.fillStyle='rgba(255,255,255,.92)';
    ctx.save(); ctx.shadowColor='rgba(0,0,0,.9)'; ctx.shadowBlur=18; ctx.fillText(sub, W/2, H*0.17 + 80); ctx.restore(); }
  // letterbox-style thin bars for cinema feel
  ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,26); ctx.fillRect(0,H-26,W,26);
}

window.renderShot = (n, parts, sub) => {
  seed = 7 + n*101;
  const {s, pos, look, fov, aperture, bloom = 0.45, dist = window.DIST ?? 1.9, focusAt, exposure = 1.0} = SHOTS[n]();
  renderer.toneMappingExposure = exposure;
  const L = new THREE.Vector3(...look), P = new THREE.Vector3(...pos).sub(L).multiplyScalar(dist).add(L);
  const cam = new THREE.PerspectiveCamera(fov, W/H, 0.5, 3000); cam.position.copy(P); cam.lookAt(L);
  const focus = P.distanceTo(focusAt ? new THREE.Vector3(...focusAt) : L);
  s.traverse(o => { if(o.isSpotLight || o.isPointLight) o.intensity *= (window.LK ?? 0.18); });
  const rt = new THREE.WebGLRenderTarget(W, H, {samples:4, type:THREE.HalfFloatType});
  const comp = new EffectComposer(renderer, rt);
  comp.addPass(new RenderPass(s, cam));
  comp.addPass(new BokehPass(s, cam, {focus, aperture: aperture * (window.AP ?? 0.35), maxblur:0.006}));
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W/2, H/2), bloom, 0.6, 0.72));
  comp.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); grade.uniforms.seed.value = n * 3.7; comp.addPass(grade);
  comp.render();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  ctx.drawImage(renderer.domElement, 0, 0); if(parts) caption(ctx, parts, sub);
  rt.dispose(); comp.dispose?.();
  s.traverse(o => { if(o.geometry) o.geometry.dispose(); });
  return cv.toDataURL('image/png');
};
window.ready = true;
</script></body></html>
