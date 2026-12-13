// Renders Blok's 6 poses to transparent PNGs + a preview sheet.
// Usage: node render.js   (serves this folder on :8765 for ES-module loading)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname, OUT = path.join(ROOT, 'poses');
const POSES = ['neutral', 'shocked', 'laughing', 'serious', 'curious', 'facepalm'];
const types = { '.html': 'text/html', '.js': 'text/javascript' };

const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(8765, async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('http://localhost:8765/blok.html');
  await page.waitForFunction('window.ready === true');
  for (const [i, p] of POSES.entries()) {
    const data = await page.evaluate(n => window.renderPose(n), p);
    fs.writeFileSync(path.join(OUT, `${i + 1}_${p}.png`), Buffer.from(data.split(',')[1], 'base64'));
    console.log('saved', `${i + 1}_${p}.png`);
  }
  // preview sheet
  const imgs = POSES.map((p, i) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, `${i + 1}_${p}.png`)).toString('base64'));
  await page.setViewportSize({ width: 1500, height: 1080 });
  await page.setContent(`<body style="margin:0;background:#14161c;font-family:sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:0">
    ${imgs.map((s, i) => `<div style="text-align:center;color:#2de2ff;font-weight:700;font-size:26px"><img src="${s}" style="width:500px;height:500px;display:block;margin-bottom:-30px">${i + 1}. ${POSES[i].toUpperCase()}</div>`).join('')}</body>`);
  await page.screenshot({ path: path.join(ROOT, 'blok_pose_sheet.png') });
  await browser.close(); server.close();
});
