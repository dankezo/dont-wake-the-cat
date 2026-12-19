// Don't Wake the Cat - Node server
// Live mode: @smartspectra/node-sdk reads the local camera (needs PRESAGE_API_KEY).
// Simulation mode: no key, no camera - synthetic signals for judges/demo.
// Signals go to the browser over SSE. No frames are stored. Telemetry is OFF.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4173;
const API_KEY = process.env.PRESAGE_API_KEY || '';

const clients = new Set();
let mode = 'simulation';           // 'simulation' | 'live'
let simProfile = 'calm';           // 'calm' | 'restless'
let sdk = null;
let simTimer = null;
let lastSignal = null;

function broadcast(obj) {
  lastSignal = obj;
  const line = `data: ${JSON.stringify(obj)}\n\n`;
  for (const res of clients) res.write(line);
}

// ---------- simulation ----------
function startSimulation() {
  stopSimulation();
  let t = 0;
  simTimer = setInterval(() => {
    t += 0.5;
    const calm = simProfile === 'calm';
    const breathing = calm
      ? 11 + Math.sin(t / 6) * 1.2 + (Math.random() - 0.5) * 0.6
      : 21 + Math.sin(t / 2.2) * 4 + (Math.random() - 0.5) * 2.5;
    const pulse = calm
      ? 66 + Math.sin(t / 9) * 3 + (Math.random() - 0.5) * 2
      : 96 + Math.sin(t / 3) * 9 + (Math.random() - 0.5) * 6;
    broadcast({
      type: 'signal', source: 'simulation', profile: simProfile,
      breathingRate: +breathing.toFixed(1), pulseRate: Math.round(pulse),
      confidence: Math.round(78 + Math.random() * 18), ts: Date.now(),
    });
  }, 500);
}
function stopSimulation() { if (simTimer) { clearInterval(simTimer); simTimer = null; } }

// ---------- live SDK ----------
async function startLive() {
  if (!API_KEY) throw new Error('PRESAGE_API_KEY is not set');
  const { SmartSpectraSDK, CameraSelection, breathingMetrics, cardioMetrics, decodeMetrics } =
    await import('@smartspectra/node-sdk');
  sdk = new SmartSpectraSDK({
    apiKey: API_KEY,
    requestedMetrics: [...breathingMetrics, ...cardioMetrics],
    enableTelemetry: false, // no session reports leave this machine
  });
  sdk.on('metrics', (buf) => {
    try {
      const m = decodeMetrics(buf);
      const b = m?.breathing?.rate?.at(-1);
      const p = m?.cardio?.pulseRate?.at(-1);
      if (!b && !p) return;
      broadcast({
        type: 'signal', source: 'live',
        breathingRate: b ? +Number(b.value).toFixed(1) : null,
        pulseRate: p ? Math.round(Number(p.value)) : null,
        confidence: Math.round(Math.max(b?.confidence ?? 0, p?.confidence ?? 0)),
        ts: Date.now(),
      });
    } catch (e) { console.error('metrics decode failed:', e.message); }
  });
  sdk.on('error', (code, message) => {
    console.error('SmartSpectra error', code, message);
    broadcast({ type: 'error', message: String(message || code) });
  });
  sdk.on('validationStatus', (code, ts, hint) =>
    broadcast({ type: 'validation', code, hint: hint || '' }));
  sdk.useCamera(CameraSelection.default);
  sdk.start();
}
async function stopLive() {
  if (!sdk) return;
  try { await sdk.stopAsync(); await sdk.destroy(); } catch {}
  sdk = null;
}

// ---------- http ----------
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/plain' };
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve) => {
    let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => {
      try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/api/status') {
      return json(res, 200, { mode, simProfile, hasApiKey: !!API_KEY, lastSignal });
    }
    if (url.pathname === '/api/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify({ type: 'hello', mode, simProfile, hasApiKey: !!API_KEY })}\n\n`);
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (url.pathname === '/api/mode' && req.method === 'POST') {
      const { mode: next, profile } = await readBody(req);
      if (profile) simProfile = profile === 'restless' ? 'restless' : 'calm';
      if (next === 'live' && mode !== 'live') {
        stopSimulation();
        await startLive();           // throws if no key / no camera
        mode = 'live';
      } else if (next === 'simulation' && mode !== 'simulation') {
        await stopLive();
        mode = 'simulation';
        startSimulation();
      }
      broadcast({ type: 'mode', mode, simProfile });
      return json(res, 200, { ok: true, mode, simProfile });
    }
    if (url.pathname === '/api/sim-profile' && req.method === 'POST') {
      const { profile } = await readBody(req);
      simProfile = profile === 'restless' ? 'restless' : 'calm';
      broadcast({ type: 'mode', mode, simProfile });
      return json(res, 200, { ok: true, simProfile });
    }
    // static: only public/
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const file = path.join(ROOT, 'public', rel);
    if (!file.startsWith(path.join(ROOT, 'public'))) return json(res, 403, { error: 'forbidden' });
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch (e) {
    json(res, 500, { error: e.message });
  }
});

startSimulation();
server.listen(PORT, () => {
  console.log(`Don't Wake the Cat at http://localhost:${PORT}`);
  console.log(API_KEY ? 'PRESAGE_API_KEY found - live camera mode available from the consent screen.'
                      : 'No PRESAGE_API_KEY - simulation mode only (set the env var for live camera).');
});
process.on('SIGINT', async () => { await stopLive(); process.exit(0); });
