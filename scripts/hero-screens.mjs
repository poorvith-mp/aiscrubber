// Captures the real product screens shown in the landing page's laptop and phone, in light and dark.
// Re-run it whenever the Text Scrubber or Image Cleaner looks different:
//
//   npm run dev                                  (in another terminal)
//   node scripts/hero-screens.mjs [http://localhost:5173]
//
// Needs Chrome or Edge. Set BROWSER=/path/to/chrome if it isn't found. Writes public/hero/*.webp.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const piexif = require('piexifjs');

const ORIGIN = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '');
const OUT = new URL('../public/hero/', import.meta.url);
const BROWSERS = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

// Sized to the device screens in src/index.css: the laptop shows 728 x 425 px under its address
// bar, the phone 172 x 347 px under its status bar. Captured at about 2x so they stay sharp on high-density displays.
const SHOTS = [
  { name: 'laptop', width: 1280, height: 747, scale: 1.15, mobile: false, path: '/text-scrubber', click: ['Try a sample', 'Developer logs'] },
  { name: 'phone', width: 390, height: 787, scale: 2, mobile: true, path: '/image-cleaner', upload: true },
];

// Screens should look still and tidy: no scrollbars, caret or entrance animations.
const TIDY = `
  html { scrollbar-width: none !important; }
  ::-webkit-scrollbar { display: none !important; }
  *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connect() {
  const binary = BROWSERS.find((path) => existsSync(path));
  if (!binary) throw new Error('Chrome or Edge not found. Set BROWSER=/path/to/browser.');
  const profile = mkdtempSync(join(tmpdir(), 'hero-'));
  const port = 9300 + Math.floor(Math.random() * 600);
  const proc = spawn(binary, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 60 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); }
  }
  if (!targets) throw new Error('The browser did not start.');
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const close = () => { ws.close(); proc.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch { /* still locked */ } };
  return { send, evaluate, close };
}

/** A landscape photo with a location and camera details, the way a phone would save it. */
async function samplePhoto(evaluate) {
  const dataUrl = await evaluate(`(() => {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 800;
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 800); sky.addColorStop(0, '#9fb8e8'); sky.addColorStop(1, '#f3d8c4');
    g.fillStyle = sky; g.fillRect(0, 0, 1200, 800);
    g.fillStyle = '#6f7fa8'; g.beginPath(); g.moveTo(0, 560); g.quadraticCurveTo(300, 380, 640, 540); g.quadraticCurveTo(900, 420, 1200, 520); g.lineTo(1200, 800); g.lineTo(0, 800); g.fill();
    g.fillStyle = '#3f4a6b'; g.beginPath(); g.moveTo(0, 660); g.quadraticCurveTo(500, 560, 1200, 680); g.lineTo(1200, 800); g.lineTo(0, 800); g.fill();
    return c.toDataURL('image/jpeg', 0.9);
  })()`);
  const exif = {
    '0th': { [piexif.ImageIFD.Make]: 'Google', [piexif.ImageIFD.Model]: 'Pixel 8', [piexif.ImageIFD.Software]: 'HDR+ 1.0' },
    Exif: { [piexif.ExifIFD.DateTimeOriginal]: '2026:11:28 17:42:10' },
    GPS: {
      [piexif.GPSIFD.GPSLatitudeRef]: 'N', [piexif.GPSIFD.GPSLatitude]: [[12, 1], [58, 1], [1200, 100]],
      [piexif.GPSIFD.GPSLongitudeRef]: 'E', [piexif.GPSIFD.GPSLongitude]: [[77, 1], [35, 1], [2400, 100]],
    },
  };
  const jpeg = Buffer.from(piexif.insert(piexif.dump(exif), Buffer.from(dataUrl.split(',')[1], 'base64').toString('binary')), 'binary');
  const file = join(tmpdir(), 'IMG_20261128_174210.jpg');
  writeFileSync(file, jpeg);
  return file.replace(/\\/g, '/');
}

async function capture({ send, evaluate }, shot, theme, photo) {
  await send('Emulation.setDeviceMetricsOverride', { width: shot.width, height: shot.height, deviceScaleFactor: shot.scale, mobile: shot.mobile });
  await send('Page.navigate', { url: `${ORIGIN}/` });
  await sleep(800);
  await evaluate(`localStorage.setItem('theme', '${theme}')`);
  await send('Page.navigate', { url: `${ORIGIN}${shot.path}` });
  await sleep(2500);
  for (const label of shot.click || []) {
    const clicked = await evaluate(`(() => { const b = [...document.querySelectorAll('button, [role=radio]')].find((el) => el.textContent.trim() === ${JSON.stringify(label)}); b?.click(); return Boolean(b); })()`);
    if (!clicked) throw new Error(`Button "${label}" not found on ${shot.path}.`);
    await sleep(1500);
  }
  if (shot.upload) {
    const { root } = await send('DOM.getDocument');
    const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: "input[aria-label='Images to clean']" });
    if (!nodeId) throw new Error('Image Cleaner file input not found.');
    await send('DOM.setFileInputFiles', { nodeId, files: [photo] });
    await sleep(2000);
  }
  await evaluate(`(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(TIDY)}; document.head.append(s); window.scrollTo(0, 0); document.activeElement?.blur(); })()`);
  await sleep(400);
  const { data } = await send('Page.captureScreenshot', { format: 'webp', quality: 82 });
  const file = new URL(`${shot.name}-${theme}.webp`, OUT);
  writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(`saved public/hero/${shot.name}-${theme}.webp`);
}

mkdirSync(OUT, { recursive: true });
const browser = await connect();
try {
  await browser.send('Page.enable');
  await browser.send('DOM.enable');
  await browser.send('Page.navigate', { url: `${ORIGIN}/` });
  await sleep(1500);
  const photo = await samplePhoto(browser.evaluate);
  for (const theme of ['light', 'dark']) {
    for (const shot of SHOTS) await capture(browser, shot, theme, photo);
  }
} finally {
  browser.close();
}
