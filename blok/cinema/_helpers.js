// ---------------- helpers ----------------
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function canvasTex(w, h, draw, srgb = true){
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); if(srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function noise(g, w, h, n, cols, rmin, rmax, a = 0.15){
  for(let i=0;i<n;i++){ g.globalAlpha = a*rnd(); g.fillStyle = cols[(rnd()*cols.length)|0]; g.beginPath(); g.ellipse(rnd()*w, rnd()*h, rmin+rnd()*(rmax-rmin), rmin+rnd()*(rmax-rmin), rnd()*3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
const std = (o) => new THREE.MeshStandardMaterial(o);
function mesh(geo, mat, x=0, y=0, z=0, cast=true, recv=true){ const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.castShadow = cast; m.receiveShadow = recv; return m; }

// textures
const woodTex = canvasTex(1024, 512, (g,w,h) => {
  g.fillStyle = '#3a2113'; g.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){ const y = rnd()*h; g.strokeStyle = rnd()<.5 ? 'rgba(20,10,4,.35)' : 'rgba(110,62,32,.25)'; g.lineWidth = 1+rnd()*3;
    g.beginPath(); g.moveTo(0,y); for(let x=0;x<=w;x+=32) g.lineTo(x, y + Math.sin(x*0.01 + i)*4 + (rnd()-.5)*2); g.stroke(); }
  noise(g,w,h,300,['#1a0d05','#5a3420'],2,18,0.12);
});
woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(2,1);
const cheeseTex = canvasTex(512, 512, (g,w,h) => {
  const gr = g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2); gr.addColorStop(0,'#f6c04a'); gr.addColorStop(0.85,'#eaa232'); gr.addColorStop(1,'#b8621c');
  g.fillStyle = gr; g.fillRect(0,0,w,h);
  noise(g,w,h,500,['#fff0a8','#ffd760','#d88a22'],4,22,0.35);
  noise(g,w,h,90,['#8a4a12','#6b3409'],3,10,0.5);
  noise(g,w,h,60,['#3f7a2a'],3,6,0.6);  // basil bits
});
const pepTex = canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#9e2318'; g.fillRect(0,0,w,h); noise(g,w,h,80,['#5c0f08','#c8463a','#e0a08a'],2,7,0.5); });
const crustTex = canvasTex(256,64,(g,w,h)=>{ g.fillStyle='#c98a3e'; g.fillRect(0,0,w,h); noise(g,w,h,160,['#7a4316','#e8b46a','#5a2c0c'],2,8,0.4); });
const cardTex = canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#b98a52'; g.fillRect(0,0,w,h); noise(g,w,h,400,['#a0733f','#caa06a','#8d6233'],2,14,0.25); g.strokeStyle='rgba(80,50,20,.35)'; g.lineWidth=3; g.strokeRect(20,20,w-40,h-40); });
const coinTex = canvasTex(256,256,(g,w,h)=>{
  const gr = g.createRadialGradient(w*.4,h*.35,10,w/2,h/2,w/2); gr.addColorStop(0,'#ffe08a'); gr.addColorStop(.7,'#d9a521'); gr.addColorStop(1,'#8a6208');
  g.fillStyle = gr; g.beginPath(); g.arc(w/2,h/2,w/2,0,7); g.fill();
  g.strokeStyle = '#9b7010'; g.lineWidth = 10; g.beginPath(); g.arc(w/2,h/2,w/2-18,0,7); g.stroke();
  g.fillStyle = '#8a6208'; g.font = 'bold 150px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('B', w/2+4, h/2+8);
  g.fillRect(w/2-22,h/2-92,10,30); g.fillRect(w/2+6,h/2-92,10,30); g.fillRect(w/2-22,h/2+62,10,30); g.fillRect(w/2+6,h/2+62,10,30);
});
function tagTex(text, sub){
  return canvasTex(1024,512,(g,w,h)=>{
    g.fillStyle = '#f3e2b6'; g.fillRect(0,0,w,h); noise(g,w,h,300,['#d9c08a','#fff6d8'],3,20,0.25);
    g.fillStyle = '#1b1208'; g.font = `900 ${text.length > 6 ? 150 : 260}px Anton, Impact, Arial`; g.textAlign='center'; g.textBaseline='middle';
    g.fillText(text, w/2, h/2 - (sub?30:0));
    if(sub){ g.font = '700 60px Arial'; g.fillStyle = '#7a1d12'; g.fillText(sub, w/2, h*0.82); }
  });
}
function placeholderTex(w, h, title, lines, style = 'forum'){
  return canvasTex(w, h, (g) => {
    if(style === 'forum'){
      g.fillStyle = '#e9edf2'; g.fillRect(0,0,w,h); g.fillStyle = '#4a6a96'; g.fillRect(0,0,w,h*0.1);
      g.fillStyle = '#cfd8e3'; g.fillRect(0,h*0.1,w*0.24,h); g.fillStyle = '#9aa9bb'; g.fillRect(w*0.04,h*0.15,w*0.16,w*0.16);
      g.fillStyle = '#b6c0cc'; for(let i=0;i<14;i++) g.fillRect(w*0.28, h*0.2 + i*h*0.05, w*(0.5+rnd()*0.18), h*0.018);
    } else if(style === 'news'){
      g.fillStyle = '#ece6d6'; g.fillRect(0,0,w,h); noise(g,w,h,300,['#d8cfb8','#f6f1e3'],2,14,0.3);
      g.fillStyle = '#1a1a1a'; g.fillRect(w*0.05,h*0.06,w*0.9,h*0.012); g.fillRect(w*0.05,h*0.2,w*0.9,h*0.006);
      g.fillStyle = '#8f8a7c'; for(let c=0;c<3;c++) for(let i=0;i<22;i++) g.fillRect(w*(0.05+c*0.31), h*(0.52+i*0.02), w*0.28*(0.7+rnd()*0.3), h*0.008);
    } else { // photo
      g.fillStyle = '#2a2420'; g.fillRect(0,0,w,h); noise(g,w,h,120,['#4a3a2a','#6b5030','#c98a3e'],10,60,0.35);
    }
    g.setLineDash([28,18]); g.lineWidth = 10; g.strokeStyle = '#11b7d6'; g.strokeRect(w*0.08,h*(style==='news'?0.26:0.3),w*0.84,h*0.22);
    g.fillStyle = style === 'photo' ? '#7fe9ff' : '#0b6f86'; g.textAlign='center'; g.textBaseline='middle';
    g.font = `900 ${Math.round(w*0.06)}px Arial`; g.fillText(title, w/2, h*(style==='news'?0.34:0.38));
    g.font = `600 ${Math.round(w*0.032)}px Arial`; lines.forEach((l,i)=> g.fillText(l, w/2, h*(style==='news'?0.41:0.45) + i*w*0.04));
  });
}
const softTex = canvasTex(128,128,(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
const blindsTex = canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; for(let i=0;i<12;i++) g.fillRect(40, 30+i*38, w-80, 22); g.fillStyle='#000'; g.fillRect(w/2-6,0,12,h); });

// ---------------- props ----------------
function addBlok(scene, pose, x, y, z, ry = 0, s = 1){
  const b = buildBlok(pose); POSES[pose](b);
  b.root.position.set(x,y,z); b.root.rotation.y = ry; b.root.scale.setScalar(s);
  b.root.traverse(o => {
    if(o.material && o.material.isShaderMaterial){   // hair: output linear so tone mapping/grade apply
      o.material.fragmentShader = o.material.fragmentShader.replace('gl_FragColor = vec4(pow(c, vec3(1./2.2)), 1.);','gl_FragColor = vec4(c*1.15, 1.);');
      o.material.needsUpdate = true;
    }
    if(o.isMesh){ o.castShadow = true; o.receiveShadow = true; }
    if(o.isLineSegments && !o.material.isShaderMaterial) o.visible = false; // drop toon outlines for cinematic look
  });
  scene.add(b.root); return b;
}
function pizza(){
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(5.2,5.3,0.5,64), [std({map:crustTex,roughness:.8}), std({map:cheeseTex,roughness:.55}), std({color:'#a8682a',roughness:.9})], 0,0.25,0));
  g.add(mesh(new THREE.TorusGeometry(5.0,0.55,16,80), std({map:crustTex,roughness:.75}), 0,0.55,0)).rotation.x = Math.PI/2;
  const pg = new THREE.CylinderGeometry(0.85,0.85,0.14,32), pm = std({map:pepTex,roughness:.45});
  for(let i=0;i<11;i++){ const a = i*2.4+rnd(), r = 1+rnd()*3; const p = mesh(pg,pm,Math.cos(a)*r,0.58,Math.sin(a)*r); p.rotation.set((rnd()-.5)*.2,0,(rnd()-.5)*.2); g.add(p); }
  // slice cuts
  for(let i=0;i<4;i++){ const c = mesh(new THREE.BoxGeometry(10,0.06,0.06), std({color:'#6b3a12'}),0,0.53,0); c.rotation.y = i*Math.PI/4; g.add(c); }
  return g;
}
function pizzaBox(open = true){
  const g = new THREE.Group(), m = std({map:cardTex, roughness:.95});
  g.add(mesh(new THREE.BoxGeometry(12,0.25,12), m, 0,0.12,0));
  for(const [x,z,w,d] of [[0,5.9,12,0.2],[0,-5.9,12,0.2],[5.9,0,0.2,12],[-5.9,0,0.2,12]]) g.add(mesh(new THREE.BoxGeometry(w,1.4,d), m, x,0.7,z));
  const lid = new THREE.Group(); lid.position.set(0,1.4,-6); g.add(lid);
  lid.add(mesh(new THREE.BoxGeometry(12,0.25,12), m, 0,0,6)); lid.rotation.x = open ? -1.9 : 0;
  return g;
}
function priceFlag(text, sub, emissive = 0){
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.08,0.08,6,8), std({color:'#d8c39a'}), 0,3,0));
  const t = tagTex(text, sub);
  const flag = mesh(new THREE.BoxGeometry(text.length>6?6.4:3.6, 1.8, 0.05), [std({color:'#e8d6a6'}),std({color:'#e8d6a6'}),std({color:'#e8d6a6'}),std({color:'#e8d6a6'}), std({map:t,roughness:.9, emissive:new THREE.Color('#ffcc66'), emissiveMap:t, emissiveIntensity:emissive}), std({color:'#e8d6a6'})], 0, 5.0, 0);
  flag.position.x = (text.length>6?3.2:1.8); g.add(flag); return g;
}
function coinGeo(){ return new THREE.CylinderGeometry(1.2,1.2,0.22,40); }
function coinMats(dull = false){
  const side = std({color: dull ? '#7a6230' : '#d9a521', metalness:1, roughness: dull ? .6 : .28});
  const cap = std({map:coinTex, metalness:1, roughness: dull ? .55 : .25, bumpMap:coinTex, bumpScale:1.5, color: dull ? '#8a8070' : '#ffffff'});
  return [side, cap, cap];
}
function coinPile(n, R, Hh, dull = false){
  const im = new THREE.InstancedMesh(coinGeo(), coinMats(dull), n); im.castShadow = im.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1,1,1);
  for(let i=0;i<n;i++){
    const r = R*Math.sqrt(rnd()), a = rnd()*Math.PI*2, hmax = Hh*Math.pow(1 - r/R, 1.25);
    p.set(Math.cos(a)*r, rnd()*hmax + 0.11, Math.sin(a)*r);
    e.set((rnd()-.5)*1.4, rnd()*6, (rnd()-.5)*1.4); q.setFromEuler(e); m.compose(p,q,s); im.setMatrixAt(i,m);
  }
  return im;
}
function lightCone(x,y,z, radius, height, color, strength = 0.12){
  const geo = new THREE.ConeGeometry(radius, height, 64, 1, true); geo.translate(0,-height/2,0);
  const mat = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
    uniforms:{col:{value:new THREE.Color(color)}, s:{value:strength}},
    vertexShader:`varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 col; uniform float s; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN,vV)),2.0); gl_FragColor = vec4(col*s*edge*pow(vY,1.4), 1.); }`});
  const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); return m;
}
function dust(n, cx, cy, cz, rx, ry, rz, size = 0.25, color = '#ffe8c0'){
  const pos = new Float32Array(n*3); for(let i=0;i<n;i++){ pos[i*3]=cx+(rnd()-.5)*rx; pos[i*3+1]=cy+(rnd()-.5)*ry; pos[i*3+2]=cz+(rnd()-.5)*rz; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos,3));
  return new THREE.Points(g, new THREE.PointsMaterial({map:softTex, size, color, transparent:true, opacity:0.55, depthWrite:false, blending:THREE.AdditiveBlending}));
}
function steam(group, n, x, y, z){
  for(let i=0;i<n;i++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({map:softTex, color:'#ffffff', opacity:0.05+rnd()*0.05, transparent:true, depthWrite:false}));
    s.position.set(x+(rnd()-.5)*4, y+rnd()*8, z+(rnd()-.5)*4); s.scale.setScalar(3+rnd()*4); group.add(s); }
}
function spot(scene, color, intensity, pos, target, angle, penumbra = 0.6, shadow = true, map = null){
  const l = new THREE.SpotLight(color, intensity, 0, angle, penumbra, 1.2); l.position.copy(pos); l.target.position.copy(target);
  l.castShadow = shadow; l.shadow.mapSize.set(2048,2048); l.shadow.bias = -0.0004; l.shadow.radius = 4; if(map) l.map = map;
  scene.add(l, l.target); return l;
}
function baseScene(fogColor, fogDensity, envI = 0.25){
  const s = new THREE.Scene(); s.background = new THREE.Color(fogColor); s.fog = new THREE.FogExp2(fogColor, fogDensity);
  s.environment = ENV; s.environmentIntensity = envI; return s;
}
function floor(scene, color = '#121318', rough = 0.6){ const f = mesh(new THREE.PlaneGeometry(600,600), std({color, roughness:rough, metalness:0.1}), 0,0,0, false, true); f.rotation.x = -Math.PI/2; scene.add(f); return f; }
function table(scene, w = 70, d = 34, y = 12, z = 0){
  const t = mesh(new THREE.BoxGeometry(w,1.2,d), std({map:woodTex, roughness:.45, metalness:0}), 0, y-0.6, z); scene.add(t);
  for(const sx of [-1,1]) for(const sz of [-1,1]) scene.add(mesh(new THREE.BoxGeometry(1.4,y-1.2,1.4), std({color:'#1d120a',roughness:.6}), sx*(w/2-3),(y-1.2)/2, z+sz*(d/2-3)));
  return y;
}
function crt(scene, x, y, z, screenTex, ry = 0){
  const g = new THREE.Group(); g.position.set(x,y,z); g.rotation.y = ry;
  const body = std({color:'#cfc8b8', roughness:.55});
  g.add(mesh(new THREE.BoxGeometry(14,11,11), body, 0,5.5,-3));
  g.add(mesh(new THREE.BoxGeometry(15,12,1.6), body, 0,6,2.6));
  const scr = mesh(new THREE.PlaneGeometry(12.4,9.4), std({map:screenTex, emissive:'#ffffff', emissiveMap:screenTex, emissiveIntensity:1.25, roughness:.2}), 0,6.1,3.42, false, false);
  g.add(scr); g.add(mesh(new THREE.BoxGeometry(5,0.6,5), body, 0,-0.3,-1));
  const glow = new THREE.PointLight('#bfd8ff', 400, 80, 1.4); glow.position.set(0,6,9); g.add(glow);
  scene.add(g); return g;
}
function confetti(scene, n, cx, cy, cz, spread){
  const cols = ['#ffd400','#2de2ff','#ff4d5e','#3ddc84','#ffffff'];
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.6,0.35), new THREE.MeshStandardMaterial({side:THREE.DoubleSide, roughness:.4, metalness:.3}), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1,1,1);
  for(let i=0;i<n;i++){ p.set(cx+(rnd()-.5)*spread, cy+rnd()*spread*0.8, cz+(rnd()-.5)*spread*0.6); e.set(rnd()*6,rnd()*6,rnd()*6); q.setFromEuler(e); m.compose(p,q,s); im.setMatrixAt(i,m); im.setColorAt(i,new THREE.Color(cols[i%5])); }
  scene.add(im);
}

