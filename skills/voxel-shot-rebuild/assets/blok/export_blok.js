const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=process.argv[2]||__dirname, OUT=process.argv[3]||path.join(ROOT,'assets'); fs.mkdirSync(OUT,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8768,async()=>{
  const b=await chromium.launch(); const p=await b.newPage(); p.on('pageerror',e=>console.error('ERR',e.message));
  await p.goto('http://localhost:8768/export_blok.html'); await p.waitForFunction('window.ready===true');
  for(const pose of ['neutral','shocked','laughing','serious','curious','facepalm']){
    const d=await p.evaluate(n=>window.exportPose(n),pose); fs.writeFileSync(path.join(OUT,`blok_${pose}.glb`),Buffer.from(d,'base64')); console.log('saved',pose); }
  await b.close(); srv.close(); });
