// Uji UI lewat Chrome DevTools Protocol (viewport iPhone).
// node tools/drive.mjs steps.json OUTDIR
// steps: [{nav}, {eval}, {wait}, {shot}, {reload:true}]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [stepsFile, outDir] = process.argv.slice(2);
const steps = JSON.parse(readFileSync(stepsFile, 'utf8'));
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'gerak-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let list;
for (let i = 0; i < 50; i++) {
  try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.length) break; } catch { /* tunggu */ }
  await sleep(200);
}
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled') console.log('[console]', m.params.type, m.params.args.map((a) => a.value ?? a.description).join(' '));
  if (m.method === 'Runtime.exceptionThrown') console.log('[EXCEPTION]', m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') console.log('[log]', m.params.entry.text, m.params.entry.url || '');
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
for (const s of steps) {
  if (s.dark !== undefined) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: s.dark ? 'dark' : 'light' }] });
  if (s.nav) { await send('Page.navigate', { url: s.nav }); await sleep(900); }
  if (s.reload) { await send('Page.reload', {}); await sleep(900); }
  if (s.eval) {
    const r = await send('Runtime.evaluate', { expression: s.eval, awaitPromise: true, returnByValue: true });
    const v = r.result?.result?.value;
    if (r.result?.exceptionDetails) console.log('[eval error]', r.result.exceptionDetails.exception?.description);
    else if (v !== undefined) console.log('[eval]', typeof v === 'string' ? v : JSON.stringify(v));
  }
  if (s.wait) await sleep(s.wait);
  if (s.shot) {
    const full = s.full ? { captureBeyondViewport: true } : {};
    if (s.full) {
      const m = await send('Page.getLayoutMetrics');
      const h = Math.ceil(m.result.cssContentSize.height);
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: h, deviceScaleFactor: 1, mobile: true });
      await sleep(300);
    }
    const r = await send('Page.captureScreenshot', { format: 'png', ...full });
    writeFileSync(join(outDir, s.shot), Buffer.from(r.result.data, 'base64'));
    if (s.full) await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    console.log('[shot]', s.shot);
  }
}
ws.close();
proc.kill();
process.exit(0);
