// ================= VOXEL WORLD KIT (matches the reference edit) =================
// ---- 5x7 pixel font ----
const GL = {
 'A':['.###.','#...#','#...#','#####','#...#','#...#','#...#'], 'B':['####.','#...#','#...#','####.','#...#','#...#','####.'],
 'C':['.####','#....','#....','#....','#....','#....','.####'], 'D':['####.','#...#','#...#','#...#','#...#','#...#','####.'],
 'E':['#####','#....','#....','####.','#....','#....','#####'], 'F':['#####','#....','#....','####.','#....','#....','#....'],
 'G':['.####','#....','#....','#..##','#...#','#...#','.###.'], 'H':['#...#','#...#','#...#','#####','#...#','#...#','#...#'],
 'I':['#####','..#..','..#..','..#..','..#..','..#..','#####'], 'K':['#...#','#..#.','#.#..','##...','#.#..','#..#.','#...#'],
 'L':['#....','#....','#....','#....','#....','#....','#####'], 'M':['#...#','##.##','#.#.#','#.#.#','#...#','#...#','#...#'],
 'N':['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'], 'O':['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],
 'P':['####.','#...#','#...#','####.','#....','#....','#....'], 'R':['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],
 'S':['.####','#....','#....','.###.','....#','....#','####.'], 'T':['#####','..#..','..#..','..#..','..#..','..#..','..#..'],
 'U':['#...#','#...#','#...#','#...#','#...#','#...#','.###.'], 'W':['#...#','#...#','#...#','#.#.#','#.#.#','##.##','#...#'],
 'Y':['#...#','#...#','.#.#.','..#..','..#..','..#..','..#..'], 'Z':['#####','....#','...#.','..#..','.#...','#....','#####'],
 '0':['.###.','#...#','#..##','#.#.#','##..#','#...#','.###.'], '1':['..#..','.##..','..#..','..#..','..#..','..#..','.###.'],
 '2':['.###.','#...#','....#','...#.','..#..','.#...','#####'], '4':['...#.','..##.','.#.#.','#..#.','#####','...#.','...#.'],
 '5':['#####','#....','####.','....#','....#','#...#','.###.'], '$':['..#..','.####','#.#..','.###.','..#.#','####.','..#..'],
 '?':['.###.','#...#','....#','...#.','..#..','.....','..#..'], ',':['...','...','...','...','...','.#.','#..'],
 '.':['.','.','.','.','.','.','#'], '=':['.....','.....','#####','.....','#####','.....','.....'],
 '!':['#','#','#','#','#','.','#'], ' ':['...','...','...','...','...','...','...'],
};
function glyphCells(text){           // -> {cells:[[x,y]], w, h}; y down, multi-line centred
  const lines = text.split('\n'), out = []; let maxW = 0; const widths = [];
  for(const ln of lines){ let w = 0; for(const ch of ln){ w += (GL[ch]||GL[' '])[0].length + 1; } widths.push(w-1); maxW = Math.max(maxW, w-1); }
  lines.forEach((ln, li) => { let x = Math.floor((maxW - widths[li])/2); for(const ch of ln){ const g = GL[ch]||GL[' ']; g.forEach((row,ry)=>{ for(let rx=0;rx<row.length;rx++) if(row[rx]==='#') out.push([x+rx, li*9+ry]); }); x += g[0].length + 1; } });
  return {cells: out, w: maxW, h: lines.length*9-2};
}
// 3D block letters (instanced cubes), facing +z, centred at origin, baseline at y=0
function blockText(text, cell, mat, depth = 1, geo = null){
  const {cells, w, h} = glyphCells(text);
  const g = geo || new THREE.BoxGeometry(cell*0.96, cell*0.96, cell*depth);
  const im = new THREE.InstancedMesh(g, mat, cells.length); im.castShadow = true; im.receiveShadow = true;
  const m = new THREE.Matrix4();
  cells.forEach(([x,y],i) => { m.makeTranslation((x - w/2 + 0.5)*cell, (h - y - 0.5)*cell, 0); im.setMatrixAt(i, m); });
  const grp = new THREE.Group(); grp.add(im); grp.userData.size = [w*cell, h*cell]; return grp;
}
const glow = (c, k = 3) => std({color:c, emissive:c, emissiveIntensity:k, roughness:.4});
// ---- pixel textures (nearest filtered, voxel look) ----
function pix(n, base, cols, amt = 0.5){
  const t = canvasTex(n, n, (g,w,h)=>{ g.fillStyle = base; g.fillRect(0,0,w,h); for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(rnd()<amt){ g.fillStyle = cols[(rnd()*cols.length)|0]; g.fillRect(x,y,1,1); } });
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function rep(t, x, y){ const c = t.clone(); c.repeat.set(x,y); c.needsUpdate = true; return c; }
// facade with windows; lit text drawn in the window grid
function facade(cols, rows, {wall='#2a2d36', lit=['#ffe2a6','#ffd27a','#fff4d6'], dark='#1a2030', litP=0.35, text=null, textCol='#ffffff', day=false} = {}){
  const S = 8, t = canvasTex(cols*S, rows*S, (g)=>{
    g.fillStyle = wall; g.fillRect(0,0,cols*S,rows*S);
    let tc = null; if(text){ const gc = glyphCells(text); tc = new Set(gc.cells.map(([x,y]) => `${x + Math.floor((cols-gc.w)/2)},${y + Math.floor((rows-gc.h)/2)}`)); }
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
      const isT = tc && tc.has(`${x},${y}`);
      g.fillStyle = isT ? textCol : (day ? (rnd()<.15 ? '#cfe6ff' : '#5e86b8') : (rnd()<litP ? lit[(rnd()*lit.length)|0] : dark));
      g.fillRect(x*S+1, y*S+1, S-2, S-2);
    }
  });
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
function building(w, h, d, opts = {}){
  const cols = opts.cols || Math.max(2, Math.round(w/2.6)), rows = opts.rows || Math.max(3, Math.round(h/3));
  const ft = facade(cols, rows, opts), st = facade(Math.max(2,Math.round(d/2)), rows, {...opts, text:null});
  const e = opts.day ? 0.0 : (opts.e ?? 0.75);
  const fm = std({map:ft, emissive:'#ffffff', emissiveMap:ft, emissiveIntensity:e, roughness:.6});
  const sm = std({map:st, emissive:'#ffffff', emissiveMap:st, emissiveIntensity:e, roughness:.6});
  const top = std({color: opts.roof || '#3a3d44', roughness:.8});
  const b = mesh(new THREE.BoxGeometry(w,h,d), [sm, sm, top, top, fm, sm], 0, h/2, 0);
  return b;
}
const NIGHT = {lit:['#ffe2a6','#ffd27a','#fff4d6','#ff9fd0','#9fe8ff'], litP:0.3};
function city(scene, {n = 9, spacing = 22, day = false, minH = 10, maxH = 70, skip = () => false, cx = 0, cz = 0, walls = ['#2a2d36','#3a2a28','#33363f','#5a3a30']} = {}){
  for(let i=-n;i<=n;i++) for(let j=-n;j<=n;j++){
    const x = cx + i*spacing, z = cz + j*spacing; if(skip(x,z)) continue;
    const w = 10 + rnd()*8, d = 10 + rnd()*8, center = 1 - Math.min(1, Math.hypot(i,j)/n);
    const h = minH + rnd()*(maxH-minH)*(0.35 + center*0.8);
    const b = building(w, h, d, {...(day ? {day:true, wall: ['#8a8378','#7a4a3a','#9a958c','#4d5460','#5a6270'][(rnd()*5)|0]} : {...NIGHT, wall: walls[(rnd()*walls.length)|0]})});
    b.position.x = x; b.position.z = z; scene.add(b);
  }
}
function sky(scene, top, mid, hor, bottom = null){
  const m = new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, fog:false, uniforms:{a:{value:new THREE.Color(top)}, b:{value:new THREE.Color(mid)}, c:{value:new THREE.Color(hor)}, d:{value:new THREE.Color(bottom||hor)}},
    vertexShader:`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform vec3 a,b,c,d; varying vec3 vP; void main(){ float y = vP.y; vec3 col = y > 0.25 ? mix(b,a,smoothstep(.25,.8,y)) : (y > 0.0 ? mix(c,b,smoothstep(0.,.25,y)) : mix(c,d,smoothstep(0.,-.2,y))); gl_FragColor = vec4(col,1.); }`});
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), m));
}
function voxelClouds(scene, y, n, area, size = 10, col = '#ffffff', op = 1){
  const geo = new THREE.BoxGeometry(size, size*0.35, size), mat = std({color:col, roughness:1, transparent: op<1, opacity: op, emissive:col, emissiveIntensity:0.25});
  const im = new THREE.InstancedMesh(geo, mat, n); const m = new THREE.Matrix4();
  let k = 0; while(k < n){ const cx = (rnd()-.5)*area, cz = (rnd()-.5)*area; const blob = 4 + (rnd()*14|0);
    for(let b=0;b<blob && k<n;b++){ m.makeTranslation(cx + ((rnd()*6|0)-3)*size, y, cz + ((rnd()*6|0)-3)*size); im.setMatrixAt(k++, m); } }
  scene.add(im);
}
function mountains(scene, z, col, n = 26, hmax = 60){
  for(let i=0;i<n;i++){ const w = 60 + rnd()*90, h = 15 + rnd()*hmax; scene.add(mesh(new THREE.BoxGeometry(w, h, 30), std({color:col, roughness:1}), -900 + i*75 + rnd()*30, h/2 - 5, z, false, false)); }
}
function stars(scene, n = 2500){
  const p = new Float32Array(n*3); for(let i=0;i<n;i++){ const u = rnd()*2-1, t = rnd()*6.283, r = Math.sqrt(1-u*u); p.set([r*Math.cos(t)*900, u*900, r*Math.sin(t)*900], i*3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p,3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({color:'#ffffff', size:2.2, sizeAttenuation:false, fog:false})));
}
function water(scene, y = 0, col = '#10253f', size = 3000){ const w = mesh(new THREE.PlaneGeometry(size,size), std({color:col, roughness:.08, metalness:.6}), 0,y,0,false,true); w.rotation.x = -Math.PI/2; scene.add(w); return w; }
function ground(scene, tex, size = 400, y = 0, r = 1){ const g = mesh(new THREE.PlaneGeometry(size,size), std({map:tex, roughness:r}), 0,y,0,false,true); g.rotation.x = -Math.PI/2; scene.add(g); return g; }
function car(col){ const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(5,2.4,9), std({color:col, roughness:.4, metalness:.3}),0,1.6,0));
  g.add(mesh(new THREE.BoxGeometry(4.6,1.8,5), std({color:'#1a2030', roughness:.1, metalness:.5}),0,3.6,-0.5));
  for(const sx of [-1.6,1.6]){ g.add(mesh(new THREE.BoxGeometry(1,0.6,0.2), glow('#fff2c8',6), sx,1.9,4.55,false,false)); g.add(mesh(new THREE.BoxGeometry(1,0.5,0.2), glow('#ff2a2a',5), sx,1.9,-4.55,false,false)); }
  return g; }
function palm(h = 18){ const g = new THREE.Group(); let y = 0; for(let i=0;i<6;i++){ g.add(mesh(new THREE.BoxGeometry(1.4,h/6,1.4), std({color:'#7a5a36'}), i*0.25, y + h/12, 0)); y += h/6; }
  for(let i=0;i<6;i++){ const l = mesh(new THREE.BoxGeometry(9,0.5,1.8), std({color:'#3c8a2e', roughness:.8}), 0, y, 0); l.rotation.y = i*Math.PI/3; l.rotation.z = -0.35; l.geometry.translate(4.5,0,0); g.add(l); }
  return g; }
function secondChar(scene, pose, x, y, z, ry, hood = '#c0392b', s = 1){
  const b = addBlok(scene, pose, x, y, z, ry, s);
  b.root.traverse(o => { if(o.isMesh && o.material && !Array.isArray(o.material) && o.material.color && o.material.color.getHexString() === '2b2f38'){ o.material = o.material.clone(); o.material.color.set(hood); } });
  return b;
}
function bubble(text, cell = 0.5){ const g = new THREE.Group(); const t = blockText(text, cell, std({color:'#222'}), 0.6); const [w,h] = t.children[0] ? [glyphCells(text).w*cell, glyphCells(text).h*cell] : [4,2];
  g.add(mesh(new THREE.BoxGeometry(w+2.4, h+2, 0.6), std({color:'#ffffff', roughness:.6}), 0, h/2, -0.5)); t.position.z = 0.1; g.add(t);
  g.add(mesh(new THREE.BoxGeometry(1,1,0.6), std({color:'#ffffff'}), 0, -1.6, -0.5)); return g; }
function hanging(scene, a, b, n, sag, col = '#ffd890'){ // string lights catenary
  for(let i=0;i<=n;i++){ const t = i/n; const p = a.clone().lerp(b, t); p.y -= Math.sin(t*Math.PI)*sag; scene.add(mesh(new THREE.SphereGeometry(0.28,8,8), glow(col,6), p.x,p.y,p.z,false,false)); }
}
function placeholderFlat(w,h,title,lines,style){ return std({map:placeholderTex(w,h,title,lines,style), roughness:.6}); }

// ================= THE 13 MATCHED SHOTS =================
const SHOTS = {
  // 01 ← ref 0:00 aerial dusk city over the river. "OH" in windows  →  "WOULD YOU PAY $500?"
  1(o = {}){
    const s = baseScene('#2a2a50', 0.0011, 0.45); sky(s, '#0b1640', '#3b2f6e', '#ff8a3c', '#0a1020');
    water(s, 0, '#1c3556'); mountains(s, -700, '#0a0d1c', 26, 50);
    const land = std({color:'#1b1e26', roughness:1});
    const left = mesh(new THREE.BoxGeometry(900,2,700), land, 0,1,-420); s.add(left);
    city(s, {n:10, spacing:24, cz:-330, skip:(x,z)=> Math.abs(x)<26 && z>-160, walls:['#4a5068','#5a4a58','#3e4458','#6a5a60']});
    const words = blockText(o.text || 'WOULD YOU\nPAY', 4.2, std({color:'#f2f4f8', emissive:'#ffffff', emissiveIntensity:0.35, roughness:.5}), 1); words.position.set(-8,70,-260); s.add(words);
    const neon = blockText(o.neon || '$500?', 4.2, glow('#ffc21a', 3), 1); neon.position.set(0,24,-260); s.add(neon);
    // bridge + boats
    s.add(mesh(new THREE.BoxGeometry(14,3,700), std({color:'#2a2d36'}), 70,14,0));
    for(const z of [-120,120]) s.add(mesh(new THREE.BoxGeometry(10,60,10), std({color:'#3a3d46'}), 70,30,z));
    for(let i=0;i<40;i++) s.add(mesh(new THREE.SphereGeometry(0.8,6,6), glow('#ffe0a0',8), 64 + (i%2)*12, 16, -340 + i*17, false, false));
    for(let i=0;i<6;i++){ const b = mesh(new THREE.BoxGeometry(6,3,16), std({color:'#d8d8d8'}), -60 + rnd()*120, 1.5, -60 + rnd()*200); s.add(b); s.add(mesh(new THREE.BoxGeometry(5,1,2), glow('#ff5040',4), b.position.x, 3.5, b.position.z+8)); }
    s.add(new THREE.HemisphereLight('#7a7ac8','#100a10',1.3));
    spot(s, '#ff9a5a', 6000, new THREE.Vector3(0,200,-900), new THREE.Vector3(0,0,-200), 0.6, 0.8, false);
    return {s, pos:[0,200,330], look:[0,40,-320], fov:44, aperture:0.0001, bloom:0.45, dist:1};
  },
  // 02 ← ref 0:02.5 burning street, LED wall "BURNING PAIN", hero walking at camera  →  LED wall "$500 MILLION"
  2(){
    const s = baseScene('#1a0f08', 0.0015, 0.2); sky(s, '#05060c', '#120c10', '#3a1c0a');
    const road = ground(s, pix(16,'#24262c',['#2a2c33','#1e2026'],0.4), 600); road.material.map.repeat.set(30,30);
    for(const sx of [-1,1]) s.add(mesh(new THREE.BoxGeometry(1,0.1,600), glow('#ff9a2a',1.2), sx*3, 0.06, 0, false, true));
    for(const sx of [-1,1]) for(let i=0;i<9;i++){ const b = building(24, 50 + rnd()*50, 24, {...NIGHT, wall:'#3a2a24', e:0.55}); b.position.set(sx*30, 0, 10 - i*26); s.add(b); }
    const led = building(110, 64, 10, {wall:'#120a06', text:'$500\nMILLION', textCol:'#ff8a2a', lit:['#2a1406'], litP:1, dark:'#1c0d05', cols:48, rows:26, e:1.4});
    led.position.set(0,24,-120); s.add(led); s.add(mesh(new THREE.BoxGeometry(110,24,10), std({color:'#2a1a12'}), 0,12,-120));
    for(const [x,z,c] of [[-10,-40,'#e8e2d0'],[12,-60,'#b02020'],[-12,-95,'#e0c040'],[10,-120,'#f0f0f0'],[-8,-150,'#c03030']]){ const k = car(c); k.position.set(x,0,z); k.rotation.y = x<0 ? 0 : Math.PI; s.add(k); }
    const hero = addBlok(s, 'neutral', 0, 0, -10, 0, 0.42);
    const bx = pizzaBox(false); bx.scale.setScalar(0.38); bx.position.set(0, 5.5, -7.6); s.add(bx);
    s.add(dust(900, 0, 15, -40, 80, 40, 160, 0.6, '#ffb050'));       // golden embers
    const pl = new THREE.PointLight('#ff7a20', 900, 200, 1.4); pl.position.set(0,20,-80); s.add(pl);
    spot(s, '#ffb070', 1500, new THREE.Vector3(10,40,60), new THREE.Vector3(0,8,18), 0.25, 0.8);
    s.add(new THREE.HemisphereLight('#6a3a20','#100805',0.6));
    return {s, pos:[0,12,66], look:[0,56,-120], fov:54, aperture:0.0003, bloom:0.5, dist:1, focusAt:[0,8,-10]};
  },
  // 03 ← ref 0:13.5 day skyline with giant white block letters between towers  →  "MAY 2010"
  3(){
    const s = baseScene('#bfe0ff', 0.0005, 0.5); sky(s, '#1f63d8', '#4b8ff0', '#cfe8ff');
    ground(s, pix(16,'#8a8e94',['#7a7e84','#9a9ea4'],0.5), 2000).material.map.repeat.set(200,200);
    city(s, {n:9, spacing:24, day:true, minH:14, maxH:130, cz:-100, skip:(x,z)=> Math.abs(x)<52 && z>10});
    voxelClouds(s, 260, 700, 2400, 16);
    const t = blockText('MAY\n2010', 3.4, std({color:'#ffffff', emissive:'#ffffff', emissiveIntensity:0.25, roughness:.4}), 1); t.position.set(0,8,40); s.add(t);
    for(const [x,z] of [[-30,40],[34,30],[-60,10]]){ const p = palm(22); p.position.set(x,30,z); s.add(p); s.add(mesh(new THREE.BoxGeometry(20,30,20), std({color:'#c9b89a'}), x,15,z)); }
    const sun = new THREE.DirectionalLight('#fff4e0', 3.2); sun.position.set(120,200,180); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-200,right:200,top:200,bottom:-200,far:800}); s.add(sun);
    s.add(new THREE.HemisphereLight('#bfe0ff','#6a6050',1.1));
    return {s, pos:[0,95,240], look:[0,45,-60], fov:50, aperture:0.0001, bloom:0.2, dist:1, exposure:0.7};
  },
  // 04 ← ref 0:16.5 peach bedroom, wall pixel text "WAKE UP ONE DAY", framed portrait  →  "10,000 BITCOIN" + REAL forum post in the frame
  4(){
    const s = baseScene('#e8b9a0', 0.001, 0.5);
    const wallT = pix(16,'#e6b4a2',['#dca896','#efc0ae'],0.35);
    const back = mesh(new THREE.PlaneGeometry(120,70), std({map:rep(wallT,12,7), roughness:.9}), 0,35,-20); s.add(back);
    const side = mesh(new THREE.PlaneGeometry(80,70), std({map:rep(wallT,8,7), roughness:.9}), -60,35,20); side.rotation.y = Math.PI/2; s.add(side);
    ground(s, rep(pix(16,'#a8743e',['#94642f','#b8844a','#7e5428'],0.45),20,20), 200);
    const t1 = blockText('10,000', 1.25, std({color:'#f2b46a', roughness:.6}), 0.8); t1.position.set(-10,46,-19.3); s.add(t1);
    const t2 = blockText('BITCOIN', 1.25, std({color:'#6cc7c0', roughness:.6}), 0.8); t2.position.set(-10,34,-19.3); s.add(t2);
    const frame = mesh(new THREE.BoxGeometry(17,13,1), std({color:'#e0a020', roughness:.5}), 25,38,-19.4); s.add(frame);
    s.add(mesh(new THREE.PlaneGeometry(15,11), placeholderFlat(1024,768,'REAL SCREENSHOT',['bitcointalk.org forum post'],'forum'), 25,38,-18.85,false,false));
    // bed, side table + lamp, bookshelf
    s.add(mesh(new THREE.BoxGeometry(30,4,16), std({color:'#a06a34'}), -2,3,-8)); s.add(mesh(new THREE.BoxGeometry(30,2.5,16), std({color:'#f0e6e6'}), -2,6.2,-8));
    s.add(mesh(new THREE.BoxGeometry(14,3,16.4), std({color:'#c41e1e', roughness:.8}), 6,7,-8)); s.add(mesh(new THREE.BoxGeometry(2,10,16), std({color:'#a06a34'}), -17,5,-8));
    s.add(mesh(new THREE.BoxGeometry(7,7,7), std({color:'#a06a34'}), -24,3.5,-14)); s.add(mesh(new THREE.BoxGeometry(3.4,3.4,3.4), glow('#fff2d0',3), -24,8.7,-14,false,false));
    const shelf = mesh(new THREE.BoxGeometry(18,10,6), std({map:rep(pix(16,'#6a4422',['#c03030','#3050c0','#30a040','#d0c040'],0.6),3,2)}), 22,5,-16); s.add(shelf);
    addBlok(s, 'curious', -2, 7.4, -6, 0.25, 0.62);
    const lamp = new THREE.PointLight('#ffd8a0', 250, 90, 1.5); lamp.position.set(-24,12,-10); lamp.castShadow = true; s.add(lamp);
    spot(s, '#fff0e0', 1800, new THREE.Vector3(30,70,80), new THREE.Vector3(0,25,-15), 0.4, 0.8);
    s.add(new THREE.HemisphereLight('#ffe0d0','#6a4030',0.8));
    return {s, pos:[4,30,72], look:[2,30,-15], fov:48, aperture:0.0002, bloom:0.4, dist:1, focusAt:[0,30,-19]};
  },
  // 05 ← ref 0:22.5 top-down meadow, white block letters "AT LEAST JUST LET ME ♥ SAY", pond  →  "ONLY $41"
  5(){
    const s = baseScene('#7fbf5a', 0.0005, 0.6);
    ground(s, rep(pix(16,'#5f9e3a',['#6aab44','#548e33','#78b84e'],0.55),40,40), 600);
    const white = std({color:'#e9edf0', roughness:.5});
    const a = blockText('ONLY', 2.0, white, 1); a.rotation.x = -Math.PI/2; a.position.set(-10,0.8,-26); s.add(a);
    const b = blockText('$41', 2.0, white, 1); b.rotation.x = -Math.PI/2; b.position.set(-16,0.8,-2); s.add(b);
    const coin = mesh(coinGeo(), coinMats(true), 9, 1, -12); coin.scale.set(3.2,3.2,3.2); s.add(coin);
    for(let i=0;i<14;i++){ s.add(mesh(new THREE.BoxGeometry(1.4,0.8,1.4), white, (i%2)*1.6-0.8, 0.4, 12 + i*2.2)); }
    const pond = mesh(new THREE.CylinderGeometry(16,16,0.6,12), std({color:'#3a7fd8', roughness:.1, metalness:.2}), 34,0.3,-52); s.add(pond);
    s.add(mesh(new THREE.CylinderGeometry(18,18,0.5,12), std({color:'#e0d6a0'}), 34,0.2,-52));
    for(let i=0;i<160;i++) s.add(mesh(new THREE.BoxGeometry(0.8,0.8,0.8), std({color:['#ff4a4a','#ffe04a','#4a7aff','#ffffff'][i%4]}), (rnd()-.5)*160, 0.4, (rnd()-.5)*160, false));
    const sun = new THREE.DirectionalLight('#fff6e0', 3); sun.position.set(60,200,40); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-100,right:100,top:100,bottom:-100}); s.add(sun);
    s.add(new THREE.HemisphereLight('#d0f0ff','#3a5a20',1.0));
    return {s, pos:[0,120,0], look:[0,0,-14], fov:46, aperture:0.00005, bloom:0.2, dist:1};
  },
  // 06 ← ref 0:25.6 top-down dirt biome "TALK", two characters lying + pumpkins  →  "DEAL" + pizza boxes
  6(){
    const s = baseScene('#6a4a2a', 0.0005, 0.5);
    ground(s, rep(pix(16,'#6e4a2a',['#5a3a1e','#7e5a36','#4a3018'],0.6),40,40), 600);
    const t = blockText('DEAL', 1.7, std({color:'#e9edf0', roughness:.5}), 1); t.rotation.x = -Math.PI/2; t.position.set(0,0.8,-20); s.add(t);
    const a = addBlok(s, 'neutral', -6, 2.4, 4, 0, 0.5); a.root.rotation.x = -Math.PI/2;
    const b = secondChar(s, 'laughing', 6, 2.4, 4, 0, '#2a7fd0', 0.5); b.root.rotation.x = -Math.PI/2;
    for(const [x,z] of [[-22,12],[24,-2],[18,20],[-28,-30],[30,-36]]){ const p = pizzaBox(false); p.scale.setScalar(0.5); p.position.set(x,0,z); p.rotation.y = rnd()*2; s.add(p); }
    for(let i=0;i<30;i++) s.add(mesh(new THREE.BoxGeometry(2,2+rnd()*3,2), std({color:'#2e5a22'}), (rnd()-.5)*140, 1.5, (rnd()-.5)*140));
    const sun = new THREE.DirectionalLight('#fff0d8', 3); sun.position.set(50,200,60); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-100,right:100,top:100,bottom:-100}); s.add(sun);
    s.add(new THREE.HemisphereLight('#e0e8ff','#4a3018',0.9));
    return {s, pos:[0,95,8], look:[0,0,-4], fov:42, aperture:0.00005, bloom:0.2, dist:1};
  },
  // 07 ← ref 0:29 beach, sea + islands, big block letters "THROUGH" in front of characters  →  "DEAL DONE" + REAL photo billboard
  7(){
    const s = baseScene('#bfe0ff', 0.0015, 0.6); sky(s, '#1f63d8', '#4b8ff0', '#d8ecff');
    water(s, -0.5, '#2a78c8'); voxelClouds(s, 180, 900, 2400, 14);
    ground(s, rep(pix(16,'#e8dcb4',['#f0e6c4','#dccfa4'],0.4),12,6), 200).position.z = 40;
    for(const [x,z,h] of [[-200,-380,70],[160,-420,55],[-40,-500,40],[300,-300,90]]){ s.add(mesh(new THREE.BoxGeometry(160,h,90), std({color:'#3a6a2e', roughness:1}), x,h/2-10,z)); s.add(mesh(new THREE.BoxGeometry(50,40,40), std({color:'#8a8e94'}), x+40,h-5,z)); }
    s.add(mesh(new THREE.BoxGeometry(8,1.5,80), std({color:'#9a6a3a'}), 46,1,-10));
    const t = blockText('DEAL DONE', 1.25, std({color:'#f4f6f8', roughness:.45}), 1.3); t.position.set(-4,0.6,34); s.add(t);
    const bb = new THREE.Group(); bb.position.set(26,0,-8); s.add(bb);
    bb.add(mesh(new THREE.BoxGeometry(1.2,30,1.2), std({color:'#6a4a2a'}), -9,15,0)); bb.add(mesh(new THREE.BoxGeometry(1.2,30,1.2), std({color:'#6a4a2a'}), 9,15,0));
    bb.add(mesh(new THREE.BoxGeometry(22,24,1), std({color:'#f2efe6'}), 0,22,0.4)); bb.add(mesh(new THREE.PlaneGeometry(19,18), placeholderFlat(800,800,'REAL PHOTO',["Laszlo's pizza photos"],'photo'), 0,23.5,0.95,false,false));
    addBlok(s, 'laughing', -18, 0, -4, 0.3, 0.6); secondChar(s, 'neutral', 2, 0, -10, -0.2, '#2a7fd0', 0.6);
    const sun = new THREE.DirectionalLight('#fff6e0', 3.4); sun.position.set(80,160,120); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80}); s.add(sun);
    s.add(new THREE.HemisphereLight('#cfe8ff','#c8b890',1.1));
    return {s, pos:[0,16,92], look:[0,16,-20], fov:46, aperture:0.0002, bloom:0.15, dist:1, focusAt:[-6,10,22], exposure:0.55};
  },
  // 08 ← ref 0:36.6 music-staff lines racing over the red heart toward Earth  →  green chart rails "UP UP UP"
  8(){
    const s = baseScene('#020308', 0.0004, 0.2); s.background = new THREE.Color('#020308'); stars(s);
    const earth = mesh(new THREE.SphereGeometry(160,48,32), std({map:pix(32,'#1e5ab8',['#2f8a3a','#3a9a44','#e8e8e8'],0.3), roughness:.7}), 260, 220, -620, false, false); s.add(earth);
    for(let r=0;r<5;r++){
      const pts = []; for(let i=0;i<=40;i++){ const t = i/40; pts.push(new THREE.Vector3(-120 + t*400, -40 + r*7 + Math.pow(t,2.6)*260, 60 - t*620)); }
      s.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.9, 8), glow(r===2 ? '#3dff9a' : '#e8fff2', r===2 ? 4 : 1.6), 0,0,0,false,false));
    }
    for(const [x,y,z] of [[-30,-10,-80],[40,10,-170],[110,50,-260]]){ const u = blockText('UP', 2.6, std({color:'#ffffff', roughness:.4}), 1); u.position.set(x,y,z); u.rotation.y = -0.4; s.add(u); }
    const big = blockText('UP!', 4, glow('#ffd400',2.5), 1); big.position.set(190,120,-380); big.rotation.y = -0.5; s.add(big);
    const coin = mesh(coinGeo(), coinMats(), -20, -14, -40); coin.scale.setScalar(4); coin.rotation.set(1.3,0,0.3); s.add(coin);
    const sun = new THREE.DirectionalLight('#ffffff', 3); sun.position.set(-200,200,200); s.add(sun);
    s.add(new THREE.HemisphereLight('#3a4a80','#000000',0.4));
    return {s, pos:[-110,-8,120], look:[60,40,-200], fov:55, aperture:0.0001, bloom:0.35, dist:1, exposure:0.6};
  },
  // 09 ← ref 0:33.5 giant voxel heart in space, arrow through it, "AN ARROW / MY HEART / THROUGH"  →  giant coin + pizza-slice arrow, "$1 BILLION"
  9(){
    const s = baseScene('#020308', 0.0003, 0.8); s.background = new THREE.Color('#020308'); stars(s);
    const coin = new THREE.Group(); s.add(coin); coin.rotation.set(0.35, -0.5, 0.15);
    coin.add(mesh(new THREE.CylinderGeometry(40,40,10,48), coinMats(), 0,0,0)); coin.children[0].rotation.x = Math.PI/2;
    const label = blockText('$1\nBILLION', 2.4, std({color:'#fff6dc', roughness:.4}), 1); label.position.set(0,-14,5.5); coin.add(label);
    // pizza-slice arrow through the coin
    const shaft = mesh(new THREE.BoxGeometry(3,3,150), std({color:'#d8a24a'}), 0,0,0); shaft.rotation.set(0.2,0.9,0); s.add(shaft);
    const tip = mesh(new THREE.ConeGeometry(12,26,3), [std({map:cheeseTex}), std({map:crustTex})], 0,0,0); tip.position.set(58,-13,46); tip.rotation.set(Math.PI/2,0,-0.9); tip.rotateX(0); s.add(tip);
    const fl = blockText('PIZZA', 1.3, std({color:'#ffffff'}), 1); fl.position.set(-62,22,-10); fl.rotation.y = 0.6; s.add(fl);
    const sun = new THREE.DirectionalLight('#fff0d0', 4); sun.position.set(100,140,200); s.add(sun);
    s.add(new THREE.HemisphereLight('#4a4a80','#000000',0.4));
    return {s, pos:[0,30,190], look:[0,-4,0], fov:44, aperture:0.0001, bloom:0.3, dist:1, exposure:0.6};
  },
  // 10 ← ref 0:35.8 standing on the heart's surface in space, characters + "AND"  →  on the coin: scale, "1 PIZZA = $500M"
  10(){
    const s = baseScene('#020308', 0.0004, 0.9); s.background = new THREE.Color('#020308'); stars(s);
    const top = mesh(new THREE.CylinderGeometry(120,120,10,64), coinMats(), 0,-5,0); s.add(top);
    const brass = std({color:'#c9a24a', metalness:1, roughness:.25});
    s.add(mesh(new THREE.CylinderGeometry(0.5,0.5,22,16), brass, 0,11,-10)); s.add(mesh(new THREE.BoxGeometry(30,0.7,0.7), brass, 0,22,-10));
    for(const sx of [-1,1]) s.add(mesh(new THREE.CylinderGeometry(5,4.6,0.5,32), brass, sx*15, 13, -10));
    const pz = pizza(); pz.scale.setScalar(0.85); pz.position.set(-15,13.3,-10); s.add(pz);
    const pile = coinPile(900, 4.6, 6); pile.position.set(15,13.3,-10); s.add(pile);
    const t1 = blockText('1 PIZZA', 1.3, std({color:'#ffffff', roughness:.4}), 1); t1.position.set(0,44,-24); s.add(t1);
    const t2 = blockText('= $500M', 1.3, glow('#ffd400',1.2), 1); t2.position.set(0,31,-24); s.add(t2);
    addBlok(s, 'facepalm', 6, 0, 10, -0.3, 0.6);
    const sun = new THREE.DirectionalLight('#fff0d0', 3.5); sun.position.set(80,120,140); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60}); s.add(sun);
    s.add(new THREE.HemisphereLight('#4a4a80','#201000',0.5));
    return {s, pos:[0,16,70], look:[0,24,-8], fov:52, aperture:0.0003, bloom:0.3, dist:1, focusAt:[0,14,-10], exposure:0.55};
  },
  // 11 ← ref 0:39 white cloud world, colour letters "DON'T", a winged creature flying away, contrails  →  "BUT WAIT..." + flying pizza box
  11(){
    const s = baseScene('#dfe8f2', 0.0012, 0.6); sky(s, '#5f9cf0', '#bcd6f6', '#eef3f8');
    voxelClouds(s, -20, 1200, 900, 12, '#ffffff');
    const w1 = blockText('BUT', 3, std({color:'#2a4fb0', roughness:.5}), 1); w1.position.set(-30,70,-160); s.add(w1);
    const w2 = blockText('WAIT...', 4.2, std({color:'#ff8a1a', roughness:.5}), 1); w2.position.set(10,36,-170); s.add(w2);
    const box = pizzaBox(false); box.scale.setScalar(0.9); box.position.set(4,8,-40); box.rotation.set(0.15,0,0); s.add(box);
    for(const sx of [-1,1]){ const wing = mesh(new THREE.BoxGeometry(14,0.5,5), std({color:'#f0f0f0'}), sx*12, 9, -40); wing.rotation.z = sx*0.25; s.add(wing); }
    for(const sx of [-3,-1,1,3]){ const tr = mesh(new THREE.BoxGeometry(0.5,0.2,120), new THREE.MeshBasicMaterial({color:'#ffffff', transparent:true, opacity:0.6}), sx*1.2, 6, 30, false, false); s.add(tr); }
    const sun = new THREE.DirectionalLight('#ffffff', 2.8); sun.position.set(40,120,80); s.add(sun);
    s.add(new THREE.HemisphereLight('#ffffff','#c0d0e0',1.2));
    return {s, pos:[0,22,60], look:[0,24,-120], fov:52, aperture:0.0001, bloom:0.15, dist:1, exposure:0.6};
  },
  // 12 ← ref 0:45 dusk rooftop, string lights, fairy-light letters "THE START", couple, benches  →  "PIZZA DAY" + REAL headline billboard
  12(){
    const s = baseScene('#3a2a4a', 0.0022, 0.3); sky(s, '#141a4a', '#5a3a7a', '#ff8a4a', '#1a1020');
    const stone = rep(pix(16,'#9a9a9e',['#8a8a8e','#aaaab0','#7a7a80'],0.5),20,20);
    ground(s, stone, 400).position.y = 0;
    city(s, {n:7, spacing:26, cz:-260, minH:20, maxH:110});
    s.add(mesh(new THREE.BoxGeometry(80,3,2), std({map:rep(stone,8,1)}), 0,1.5,40));
    for(const sx of [-1,1]) s.add(mesh(new THREE.BoxGeometry(0.8,26,0.8), std({color:'#2a2a2a'}), sx*30,13,-30));
    hanging(s, new THREE.Vector3(-30,25,-30), new THREE.Vector3(30,25,-30), 40, 4);
    const lights = std({color:'#fff0c8', emissive:'#ffcf7a', emissiveIntensity:2.2});
    const sg = new THREE.SphereGeometry(0.42, 8, 8);
    const t1 = blockText('BITCOIN', 1.05, lights, 1, sg); t1.position.set(0,40,-32); s.add(t1);
    const t2 = blockText('PIZZA DAY', 1.05, lights, 1, sg); t2.position.set(0,28,-32); s.add(t2);
    const bill = new THREE.Group(); bill.position.set(-48,0,-60); bill.rotation.y = 0.5; s.add(bill);
    bill.add(mesh(new THREE.BoxGeometry(34,24,1), std({color:'#222'}), 0,34,0)); bill.add(mesh(new THREE.PlaneGeometry(31,21), placeholderFlat(900,1200,'REAL HEADLINE',['"Bitcoin Pizza Day"'],'news'), 0,34,0.6,false,false));
    for(let i=0;i<5;i++) s.add(mesh(new THREE.BoxGeometry(6,1.6,2), std({color:'#6a4422'}), -24 + i*12, 0.8, -26));
    for(let i=0;i<5;i++) for(let k=0;k<4;k++) s.add(mesh(new THREE.BoxGeometry(1,1,1), std({color:['#ff4a6a','#ffe04a','#ff8a2a'][k%3]}), -26 + i*12 + k*1.3, 2.1, -26));
    s.add(mesh(new THREE.BoxGeometry(10,1,3), std({color:'#8a5a2a'}), -16,3,-8)); s.add(mesh(new THREE.BoxGeometry(10,3,0.6), std({color:'#8a5a2a'}), -16,5,-9.5));
    addBlok(s, 'laughing', 1, 0, -18, 0.2, 0.45); secondChar(s, 'neutral', 7, 0, -20, -0.4, '#2a7fd0', 0.45);
    const pz = pizza(); pz.scale.setScalar(0.32); pz.position.set(4,6.3,-16.5); s.add(pz);
    confetti(s, 400, 0, 10, -10, 50);
    spot(s, '#ff9a5a', 20000, new THREE.Vector3(0,40,-300), new THREE.Vector3(0,5,-10), 0.3, 0.8, false);
    const pl = new THREE.PointLight('#ffcf7a', 2500, 80, 1.6); pl.position.set(0,22,-20); s.add(pl);
    s.add(new THREE.HemisphereLight('#6a5aa0','#20151a',0.7));
    return {s, pos:[0,16,58], look:[0,24,-30], fov:54, aperture:0.0002, bloom:0.35, dist:1, focusAt:[4,6,-18], exposure:0.7};
  },
  // 13 ← ref 0:48.5 crane-out to the aerial dusk city = frame 1 (loop)  →  "WOULD YOU TAKE IT?"
  13(){ const r = SHOTS[1]({text:'WOULD\nYOU', neon:'TAKE IT?'}); r.pos = [-30,165,360]; return r; },
};
