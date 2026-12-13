const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..');
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.end(fs.readFileSync(f));}).listen(8766,async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1800,height:1000},deviceScaleFactor:1});
 await p.goto('http://localhost:8766/storyboard/pizza.html');await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:path.join(__dirname,'pizza_storyboard.png'),fullPage:true});await b.close();srv.close();});
