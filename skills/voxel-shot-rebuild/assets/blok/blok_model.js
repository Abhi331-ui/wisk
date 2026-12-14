import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = {
  skin:'#e9b48a', skinD:'#c98f68', hair:'#3a2418', hood:'#2b2f38', hoodD:'#1f222a',
  cyan:'#2de2ff', pants:'#24406b', shoe:'#8a8f99', sole:'#e8e8e8', white:'#ffffff',
  eye:'#16181d', mouth:'#5a1a1a', tongue:'#e0566a', brow:'#2a1810', string:'#e6e6e6'
};



// ---------- pixel textures ----------
function pixTex(w, h, draw){
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  draw((x,y,ww,hh,col)=>{ g.fillStyle = col; g.fillRect(x,y,ww,hh); }, g);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mat = (c) => new THREE.MeshStandardMaterial({color:c, roughness:0.85, metalness:0, flatShading:true});
const texMat = (t) => new THREE.MeshStandardMaterial({map:t, roughness:0.85, metalness:0});

// face: 20x20 grid. hair rows 0-4 (bangs)
const EXPR = {
  neutral(p){
    eyes(p,'open'); p(6,4,3,1,C.brow); p(11,4,3,1,C.brow);
    p(8,15,4,1,C.mouth); p(7,14,1,1,C.mouth); p(12,14,1,1,C.mouth);
  },
  shocked(p){
    // huge eyes, tiny pupils, raised brows, big O mouth
    p(5,6,4,5,C.white); p(11,6,4,5,C.white);
    p(6,8,2,2,C.eye); p(12,8,2,2,C.eye);
    p(5,3,4,1,C.brow); p(11,3,4,1,C.brow);
    p(8,13,4,5,C.mouth); p(9,14,2,3,'#2a0a0a'); p(9,16,2,1,C.tongue);
  },
  laughing(p){
    // ^ ^ closed eyes
    p(5,9,1,1,C.eye); p(6,8,1,1,C.eye); p(7,7,1,1,C.eye); p(8,8,1,1,C.eye); p(9,9,1,1,C.eye);
    p(10,9,1,1,C.eye); p(11,8,1,1,C.eye); p(12,7,1,1,C.eye); p(13,8,1,1,C.eye); p(14,9,1,1,C.eye);
    p(5,5,3,1,C.brow); p(12,5,3,1,C.brow);
    p(6,12,8,1,C.mouth); p(6,13,8,4,C.mouth); p(7,17,6,1,C.mouth);
    p(7,12,6,1,C.white); p(8,15,4,2,C.tongue);
    p(3,12,2,1,'#f08a8a'); p(15,12,2,1,'#f08a8a');
  },
  serious(p){
    eyes(p,'half');
    p(5,6,4,1,C.brow); p(8,7,1,1,C.brow); p(11,7,1,1,C.brow); p(11,6,4,1,C.brow);
    p(7,15,6,1,C.mouth); p(6,16,1,1,C.mouth); p(13,16,1,1,C.mouth);
  },
  curious(p){
    eyes(p,'look');
    p(5,3,4,1,C.brow); p(11,5,4,1,C.brow);
    p(9,14,2,2,C.mouth);
  },
  facepalm(p){
    // closed flat eyes, frown
    p(5,9,4,1,C.eye); p(11,9,4,1,C.eye);
    p(5,7,4,1,C.brow); p(11,7,4,1,C.brow);
    p(7,15,6,1,C.mouth); p(6,16,1,1,C.mouth); p(13,16,1,1,C.mouth);
  }
};
function eyes(p, mode){
  p(5,7,4,4,C.white); p(11,7,4,4,C.white);
  if(mode==='open'){ p(6,8,2,3,C.eye); p(12,8,2,3,C.eye); p(6,8,1,1,C.white); p(12,8,1,1,C.white); }
  if(mode==='half'){ p(5,7,4,1,C.skin); p(11,7,4,1,C.skin); p(6,8,2,3,C.eye); p(12,8,2,3,C.eye); }
  if(mode==='look'){ p(7,7,2,3,C.eye); p(13,7,2,3,C.eye); p(7,7,1,1,C.white); p(13,7,1,1,C.white); }
}
function faceTex(name){
  return pixTex(20,20,(p)=>{
    p(0,0,20,20,C.skin);
    p(0,0,20,3,C.hair); p(0,3,4,2,C.hair); p(16,3,4,2,C.hair); p(0,5,2,3,C.hair); p(18,5,2,3,C.hair);
    p(7,3,3,1,C.hair);
    EXPR[name](p);
  });
}
const sideHeadTex = pixTex(20,20,(p)=>{ p(0,0,20,20,C.skin); p(0,0,20,6,C.hair); p(12,6,8,6,C.hair); p(5,9,3,4,C.skinD); });
const backHeadTex = pixTex(20,20,(p)=>{ p(0,0,20,20,C.hair); p(0,15,20,5,C.skin); });
const topHeadTex  = pixTex(20,20,(p)=>{ p(0,0,20,20,C.hair); p(3,4,3,2,'#4a301f'); p(12,10,4,2,'#4a301f'); });
const bottomHeadTex = pixTex(4,4,(p)=>p(0,0,4,4,C.skinD));
const chestTex = pixTex(16,18,(p)=>{
  p(0,0,16,18,C.hood);
  p(0,15,16,3,C.hoodD);                       // waistband
  p(4,0,1,5,C.string); p(11,0,1,5,C.string);  // drawstrings
  // glowing news icon
  p(5,7,6,5,C.cyan); p(6,8,4,1,C.hood); p(6,10,2,1,C.hood); p(9,10,1,1,C.hood);
  p(3,13,10,1,C.hoodD);                       // pocket line
});


// ---------- Roblox-style smooth vector faces (512px decal) ----------
const INK = '#111111';
function smoothFace(name){
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = INK; g.strokeStyle = INK;
  const oval = (x,y,rx,ry) => { g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2); g.fill(); };
  const glint = (x,y,r) => { g.fillStyle='#fff'; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); g.fillStyle=INK; };
  const line = (pts,w) => { g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for(const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  const curve = (x0,y0,cx,cy,x1,y1,w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(cx,cy,x1,y1); g.stroke(); };
  const L = 190, R = 322, EY = 230;
  ({
    neutral(){ oval(L,EY,26,40); oval(R,EY,26,40); glint(L-8,EY-16,8); glint(R-8,EY-16,8);
      curve(180,330,256,392,332,330,16); },
    shocked(){ oval(L,EY,36,52); oval(R,EY,36,52); glint(L-10,EY-20,11); glint(R-10,EY-20,11);
      curve(150,150,L,118,230,150,14); curve(282,150,R,118,362,150,14);
      oval(256,360,34,44); g.fillStyle='#e0566a'; g.beginPath(); g.ellipse(256,384,20,12,0,0,Math.PI*2); g.fill(); g.fillStyle=INK; },
    laughing(){ curve(160,245,L,195,220,245,18); curve(292,245,R,195,352,245,18);
      g.beginPath(); g.moveTo(160,305); g.quadraticCurveTo(256,300,352,305); g.quadraticCurveTo(340,430,256,432); g.quadraticCurveTo(172,430,160,305); g.fill();
      g.fillStyle='#fff'; g.fillRect(186,306,140,22);
      g.fillStyle='#e0566a'; g.beginPath(); g.ellipse(256,404,48,22,0,0,Math.PI*2); g.fill();
      g.fillStyle='rgba(240,110,120,.45)'; oval(118,300,30,16); g.fillStyle='rgba(240,110,120,.45)'; oval(394,300,30,16); g.fillStyle=INK; },
    serious(){ oval(L,EY+8,24,30); oval(R,EY+8,24,30); glint(L-7,EY-4,7); glint(R-7,EY-4,7);
      line([[145,170],[232,192]],16); line([[367,170],[280,192]],16);
      line([[200,355],[312,355]],16); },
    curious(){ oval(L+8,EY,24,38); oval(R+8,EY,24,38); glint(L,EY-15,8); glint(R,EY-15,8);
      curve(150,160,L,130,228,165,14); line([[286,178],[360,178]],14);
      oval(268,352,16,18); },
    facepalm(){ curve(160,235,L,262,220,235,16); curve(292,235,R,262,352,235,16);
      curve(180,370,256,325,332,370,16); }
  })[name]();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const plastic = (c) => new THREE.MeshStandardMaterial({color:c, roughness:0.45, metalness:0});


function mulberry32(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function buildCurlyHair(head){
  const rnd = mulberry32(1337);
  const hairMat = new THREE.MeshPhysicalMaterial({color:0xffffff, roughness:0.55, metalness:0, sheen:1, sheenColor:new THREE.Color('#8a5a3a'), sheenRoughness:0.4, clearcoat:0.15});
  const baseMat = new THREE.MeshStandardMaterial({color:'#1e130c', roughness:0.9});
  // base volume so no scalp shows between curls
  const base = new THREE.Mesh(new RoundedBoxGeometry(10.2,3.6,10.2,5,1.8), baseMat); base.position.set(0,3.5,-0.3); head.add(base);
  const backB = new THREE.Mesh(new RoundedBoxGeometry(10.2,6.4,2.6,5,1.2), baseMat); backB.position.set(0,1.0,-4.0); head.add(backB);
  for(const sx of [-1,1]){ const sb = new THREE.Mesh(new RoundedBoxGeometry(1.4,4.6,7,4,0.6), baseMat); sb.position.set(sx*5.05,1.9,-1.4); head.add(sb); }

  const palette = ['#2a1a10','#3a2416','#4a2f1c','#24160d','#5a3a22','#33200f'].map(c=>new THREE.Color(c));
  const curlGeo = new THREE.TorusGeometry(0.62, 0.26, 8, 14);
  const clumpGeo = new THREE.SphereGeometry(0.72, 10, 8);
  const N = 1800, M = 650;
  const curls = new THREE.InstancedMesh(curlGeo, hairMat, N);
  const clumps = new THREE.InstancedMesh(clumpGeo, hairMat, M);
  curls.castShadow = clumps.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  // sample a point on the outside of the hair shell; reject the face area
  function sample(){
    for(;;){
      const u = rnd()*2-1, th = rnd()*Math.PI*2, r = Math.sqrt(1-u*u);
      const d = new THREE.Vector3(r*Math.cos(th), u, r*Math.sin(th));
      const pt = new THREE.Vector3(d.x*6.3, 1.8 + d.y*5.0, -0.4 + d.z*6.4);
      if(pt.y > 7.0) pt.y = 7.0 - rnd()*0.5;                  // flatten top a bit
      const front = pt.z > 2.2;
      if(front && pt.y < 3.2) continue;                         // keep forehead/face clear
      if(!front && Math.abs(pt.x) > 4.6 && pt.y < -0.6 && pt.z > -2.5) continue; // ears/cheek area
      if(pt.y < -3.8) continue;
      // push out a little at the fringe so curls hang over forehead
      if(front && pt.y < 4.2) pt.z += 0.5;
      return pt.add(d.multiplyScalar(rnd()*0.5));
    }
  }
  for(let i=0;i<N;i++){
    p.copy(sample()); e.set(rnd()*Math.PI*2, rnd()*Math.PI*2, rnd()*Math.PI*2); q.setFromEuler(e);
    const s = 0.75 + rnd()*0.6; sc.set(s, s*(0.8+rnd()*0.4), s);
    m.compose(p,q,sc); curls.setMatrixAt(i,m); curls.setColorAt(i, palette[(rnd()*palette.length)|0]);
  }
  for(let i=0;i<M;i++){
    p.copy(sample()).multiplyScalar(1).add(new THREE.Vector3(0,0,0)); p.lerp(new THREE.Vector3(0,1.6,-0.4), 0.06);
    const s = 0.8 + rnd()*0.7; sc.set(s,s*0.85,s); q.identity();
    m.compose(p,q,sc); clumps.setMatrixAt(i,m); clumps.setColorAt(i, palette[(rnd()*palette.length)|0]);
  }
  head.add(curls, clumps);
}


// ---------- realistic strand hair (Kajiya-Kay shaded line strands) ----------
function buildStrandHair(head){
  const rnd = mulberry32(4242);
  const baseMat = new THREE.MeshStandardMaterial({color:'#1a0f08', roughness:1});
  const base = new THREE.Mesh(new RoundedBoxGeometry(9.9,3.0,9.9,5,1.4), baseMat); base.position.set(0,3.75,-0.4); head.add(base);
  const backB = new THREE.Mesh(new RoundedBoxGeometry(9.9,5.8,2.0,5,0.9), baseMat); backB.position.set(0,1.3,-4.15); head.add(backB);
  for(const sx of [-1,1]){ const sb = new THREE.Mesh(new RoundedBoxGeometry(0.6,4.0,6.0,4,0.25), baseMat); sb.position.set(sx*4.85,2.3,-1.6); head.add(sb); }

  const C0 = new THREE.Vector3(0,1.6,-0.4);
  const tones = ['#2b1a10','#3b2416','#4d3020','#24150c','#5e3c25','#6b4529'].map(c=>new THREE.Color(c));
  function scalpPoint(){
    for(;;){
      const u = rnd()*2-1, th = rnd()*Math.PI*2, r = Math.sqrt(1-u*u);
      const n = new THREE.Vector3(r*Math.cos(th), u, r*Math.sin(th));
      const root = new THREE.Vector3(n.x*5.3, 1.9 + n.y*4.3, -0.4 + n.z*5.5);
      if(root.y > 5.9) root.y = 5.9;
      const front = root.z > 2.2;
      if(front && root.y < 3.6) continue;
      if(!front && Math.abs(root.x) > 4.2 && root.y < 0.2 && root.z > -2.8) continue;
      if(root.y < -2.4) continue;
      return {root, n};
    }
  }
  // 1) guide ringlets
  const GUIDES = 2200, GSEG = 18, guides = [];
  for(let i=0;i<GUIDES;i++){
    const {root, n} = scalpPoint(); const front = root.z > 2.2;
    const g = n.clone().add(new THREE.Vector3((rnd()-.5)*.35, front ? -0.55 : (root.y < 2 ? -0.6 : 0.05), front ? 0.25 : 0)).normalize();
    const up = Math.abs(g.y) > 0.9 ? new THREE.Vector3(1,0,0) : new THREE.Vector3(0,1,0);
    const A = new THREE.Vector3().crossVectors(g, up).normalize(), B = new THREE.Vector3().crossVectors(g, A).normalize();
    const L = 1.5 + rnd()*1.3, R = 0.32 + rnd()*0.16, turns = 1.7 + rnd()*1.0, ph = rnd()*Math.PI*2;
    const pts = [];
    for(let k=0;k<=GSEG;k++){
      const t = k/GSEG, ang = ph + t*turns*Math.PI*2, rr = R*Math.min(1, t*3);
      const p = root.clone().addScaledVector(g, L*t).addScaledVector(A, Math.cos(ang)*rr).addScaledVector(B, Math.sin(ang)*rr);
      p.y -= t*t*0.35; pts.push(p);
    }
    // per-point frame for strand offsets
    guides.push({pts, A, B, c: tones[(rnd()*tones.length)|0]});
  }
  // 2) strands clumped around guides (thick at root, tapering into the ringlet tip)
  const PER = 34, STRANDS = GUIDES*PER, SEG = GSEG;
  const pos = new Float32Array(STRANDS*SEG*2*3), tan = new Float32Array(pos.length), col = new Float32Array(pos.length), along = new Float32Array(STRANDS*SEG*2);
  let vi = 0; const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), T = new THREE.Vector3();
  for(const G of guides){
    for(let j=0;j<PER;j++){
      const oa = (rnd()-.5)*0.55, ob = (rnd()-.5)*0.55, lenK = 0.8 + rnd()*0.25;
      const c = G.c.clone().multiplyScalar(0.8 + rnd()*0.4);
      const P = (k) => { const t = k/SEG * lenK, f = t*(SEG); const i0 = Math.min(SEG-1, Math.floor(f)), fr = f - i0;
        const q = G.pts[i0].clone().lerp(G.pts[i0+1], fr);
        const spread = 1.0 - 0.75*t;            // clump tightens toward the tip
        return q.addScaledVector(G.A, oa*spread).addScaledVector(G.B, ob*spread); };
      let prev = P(0);
      for(let k=0;k<SEG;k++){
        const next = P(k+1); T.copy(next).sub(prev).normalize();
        for(const [p,t] of [[prev,k/SEG],[next,(k+1)/SEG]]){
          pos.set([p.x,p.y,p.z], vi*3); tan.set([T.x,T.y,T.z], vi*3);
          const tc = c.clone().lerp(new THREE.Color('#7a4c2c'), t*0.3);
          col.set([tc.r,tc.g,tc.b], vi*3); along[vi] = t; vi++;
        }
        prev = next;
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  geo.setAttribute('tangent3', new THREE.BufferAttribute(tan,3));
  geo.setAttribute('color', new THREE.BufferAttribute(col,3));
  geo.setAttribute('along', new THREE.BufferAttribute(along,1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec3 tangent3; attribute float along; attribute vec3 color;
      varying vec3 vT; varying vec3 vW; varying vec3 vC; varying float vA;
      void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vT = normalize(mat3(modelMatrix)*tangent3); vC = color; vA = along; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
      varying vec3 vT; varying vec3 vW; varying vec3 vC; varying float vA;
      float kkDiff(vec3 T, vec3 L){ float d = dot(T,L); return sqrt(max(0.,1.-d*d)); }
      float kkSpec(vec3 T, vec3 L, vec3 V, float e, float shift){ vec3 H = normalize(L+V); float d = dot(T,H)+shift; return pow(sqrt(max(0.,1.-d*d)), e); }
      void main(){
        vec3 T = normalize(vT), V = normalize(cameraPosition - vW);
        vec3 L1 = normalize(vec3(30.,50.,45.)), L2 = normalize(vec3(-40.,30.,-40.)), L3 = normalize(vec3(-30.,10.,30.));
        vec3 base = pow(vC, vec3(2.2));
        float ao = mix(0.12, 1.0, smoothstep(0.0, 0.9, vA));
        vec3 c = base * (0.22 + 1.05*kkDiff(T,L1) + 0.35*kkDiff(T,L3)) * ao;
        c += vec3(0.95,0.78,0.6) * 0.10 * kkSpec(T,L1,V,140.,0.08) * ao;
        c += base*2.6 * 0.45 * kkSpec(T,L1,V,22.,-0.12) * ao;
        c += vec3(1.0,0.85,0.7) * 0.08 * kkSpec(T,L2,V,40.,0.0) * vA;
        gl_FragColor = vec4(pow(c, vec3(1./2.2)), 1.);
      }`
  });
  head.add(new THREE.LineSegments(geo, mat));
}

// ---------- build character ----------
const box = (w,h,d,m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), m); me.castShadow = true; me.receiveShadow = true; return me; };
const at = (m,x,y,z) => { m.position.set(x,y,z); return m; };
const outline = (mesh) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), new THREE.LineBasicMaterial({color:0x0c0d10, transparent:true, opacity:0.55})); mesh.add(e); return mesh; };

function buildBlok(expr){
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 8; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);

  // legs
  const legs = [];
  for(const s of [-1,1]){
    const leg = new THREE.Group(); leg.position.set(s*2.1,0,0); hips.add(leg);
    leg.add(outline(at(box(3.8,6.2,4,mat(C.pants)),0,-3.1,0)));
    leg.add(outline(at(box(4,1.6,4.8,mat(C.shoe)),0,-7.0,0.35)));
    leg.add(at(box(4.05,0.45,4.85,mat(C.sole)),0,-7.65,0.35));
    legs.push(leg);
  }
  // body (hoodie)
  const bodyMats = [mat(C.hood),mat(C.hood),mat(C.hood),mat(C.hoodD),texMat(chestTex),mat(C.hood)];
  torso.add(outline(at(box(8.4,9,4.8,bodyMats),0,4.5,0)));
  // hood (down, behind neck)
  torso.add(outline(at(box(7.6,2.6,2.4,mat(C.hoodD)),0,8.6,-2.6)));

  // head
  const neck = new THREE.Group(); neck.position.y = 9; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 5.2; neck.add(head);
  const skull = new THREE.Mesh(new RoundedBoxGeometry(10,10,10,6,2.2), plastic(C.skin)); skull.castShadow = true; head.add(skull);
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(9.6,9.6), new THREE.MeshStandardMaterial({map:smoothFace(expr), transparent:true, roughness:0.45, polygonOffset:true, polygonOffsetFactor:-2}));
  decal.position.set(0,-1.0,5.01); head.add(decal);
  // curly hair: dark base volume + instanced curls (seeded so every pose matches)
  buildStrandHair(head);

  // arms: shoulder -> upper(4.5) -> elbow -> forearm sleeve(3) + hand(1.6)
  const arms = {};
  for(const s of [-1,1]){
    const sh = new THREE.Group(); sh.position.set(s*5.75,8.2,0); torso.add(sh);
    sh.add(outline(at(box(3,4.6,3.2,mat(C.hood)),0,-2.1,0)));
    const el = new THREE.Group(); el.position.y = -4.4; sh.add(el);
    el.add(outline(at(box(3,3,3.2,mat(C.hood)),0,-1.5,0)));
    el.add(outline(at(box(3.1,0.6,3.3,mat(C.hoodD)),0,-3.1,0)));
    el.add(outline(at(box(2.6,2,2.8,mat(C.skin)),0,-4.4,0)));
    arms[s>0?'L':'R'] = {sh, el};   // L = character's left = viewer's right (+x)
  }
  return {root, hips, torso, neck, head, arms, legs};
}

// ---------- poses ----------
const POSES = {
  neutral(b){
    b.arms.L.sh.rotation.set(0,0,0.18); b.arms.R.sh.rotation.set(0,0,-0.18);
    b.arms.L.el.rotation.set(-0.25,0,0); b.arms.R.el.rotation.set(-0.25,0,0);
    b.neck.rotation.set(0,0,0.05);
  },
  shocked(b){
    // hands on sides of head
    for(const [k,s] of [['L',1],['R',-1]]){
      b.arms[k].sh.rotation.set(0,0,s*2.55);
      b.arms[k].el.rotation.set(0,0,s*1.75);
    }
    b.torso.rotation.set(-0.08,0,0); b.neck.rotation.set(-0.08,0,0);
    b.legs[0].rotation.z=-0.08; b.legs[1].rotation.z=0.08;
  },
  laughing(b){
    for(const [k,s] of [['L',1],['R',-1]]){
      b.arms[k].sh.rotation.set(-0.35,0,s*0.15);
      b.arms[k].el.rotation.set(-1.25,0,0); b.arms[k].sh.rotation.y = -s*0.9;
    }
    b.torso.rotation.set(-0.16,0,0.06); b.neck.rotation.set(-0.22,0,0.12);
  },
  serious(b){
    // arms crossed
    b.arms.L.sh.rotation.set(-0.35,-1.05,0.05); b.arms.L.el.rotation.set(-1.55,0,0);
    b.arms.R.sh.rotation.set(-0.5,1.05,-0.05);  b.arms.R.el.rotation.set(-1.45,0,0);
    b.neck.rotation.set(0.06,0,0);
  },
  curious(b){
    // point up-right (viewer's right)
    b.arms.L.sh.rotation.set(0,0,2.35); b.arms.L.el.rotation.set(0,0,0.1);
    b.arms.R.sh.rotation.set(0,0,-0.15); b.arms.R.el.rotation.set(-0.3,0,0);
    b.torso.rotation.set(0,0,0.05); b.neck.rotation.set(-0.1,0.25,0.12);
  },
  facepalm(b){
    // character's right hand (viewer's left) to face
    b.arms.R.sh.rotation.set(-1.35,0.55,-0.05); b.arms.R.el.rotation.set(-1.75,0,0);
    b.arms.L.sh.rotation.set(0,0,0.12); b.arms.L.el.rotation.set(-0.2,0,0);
    b.neck.rotation.set(0.12,0.1,0.06); b.torso.rotation.set(0.08,0,0);
  }
};


export { buildBlok, POSES, C };
