// Renders the 13 cinematic storyboard frames (1080x1920) + a contact sheet.
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'), OUT=path.join(__dirname,'frames');
const T={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
const SHOTS=[
 [[['WOULD YOU PAY ',0],['$500?',1]], 'क्या तुम 500 डॉलर दोगे?'],
 [[['$500 ',1],['MILLION',1]], 'और ये एक सच्ची घटना है'],
 [[['FLORIDA · ',0],['MAY 2010',1]], 'फ्लोरिडा · मई 2010'],
 [[['10,000 ',1],['BITCOIN',0]], '"दो पिज़्ज़ा के बदले 10,000 बिटकॉइन"'],
 [[['ONLY ',0],['$41',1]], 'सिर्फ़ 41 डॉलर'],
 [[['DEAL ',0],['ACCEPTED',1]], 'डील पक्की'],
 [[['DEAL ',0],['DONE',1]], 'डील डन'],
 [[['UP. UP. ',0],['UP!',1]], 'ऊपर… और ऊपर… और ऊपर!'],
 [[['$1 ',1],['BILLION',1]], '8,000 करोड़ रुपये से भी ज़्यादा'],
 [[['1 PIZZA = ',0],['$500M',1]], 'एक पिज़्ज़ा = 500 मिलियन डॉलर'],
 [[['BUT ',0],['WAIT…',1]], 'लेकिन रुको…'],
 [[['BITCOIN ',0],['PIZZA DAY',1]], '22 मई · बिटकॉइन पिज़्ज़ा डे'],
 [[['WOULD ',0],['YOU',1],[' TAKE IT?',0]], 'तो बताओ… लोगे?'],
];
const only = process.argv.slice(2).map(Number);
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8767,async()=>{
  fs.mkdirSync(OUT,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.error('PAGE ERROR',e.message)); p.on('console',m=>{ if(m.type()==='error') console.error('CONSOLE',m.text()); });
  await p.goto('http://localhost:8767/cinema/cinema.html'); await p.waitForFunction('window.ready===true',null,{timeout:120000});
  for(let i=1;i<=13;i++){ if(only.length && !only.includes(i)) continue;
    const t0=Date.now(); const d=await p.evaluate(([n,parts,sub])=>window.renderShot(n,parts,sub),[i,...SHOTS[i-1]]);
    fs.writeFileSync(path.join(OUT,String(i).padStart(2,'0')+'.png'),Buffer.from(d.split(',')[1],'base64')); console.log('shot',i,((Date.now()-t0)/1000).toFixed(1)+'s'); }
  await b.close(); srv.close();
});
