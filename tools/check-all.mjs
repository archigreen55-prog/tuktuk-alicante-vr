// Everything that must hold before the game goes to everybody: all tools/test-*.mjs and tools/check-*.mjs side by side, about a minute.
//   node tools/check-all.mjs                        starts its own server (wrangler dev, its data in a temporary folder) for the tests that need one
//   node tools/check-all.mjs http://localhost:8787  takes a server that runs already;   --no-server  leaves those tests out and says so
// WRANGLER=/path/to/wrangler when it is not to be fetched by npx. Shown is only what fails, with the end of its log; exit code 1 then.
// A test that needs the server is known by the address in its text (ws://localhost:8787 or http://localhost:8787); they run one after another: they share rooms and tables.
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';

const LIMIT = 150e3, given = process.argv.slice(2).find((a) => /^(ws|http)s?:/.test(a)), noServer = process.argv.includes('--no-server'), t0 = Date.now();
const files = readdirSync('tools').filter((f) => /^(test|check)-.+\.mjs$/.test(f) && f !== 'check-all.mjs').map((f) => `tools/${f}`);
const scheme = (f) => (/\b(ws|http):\/\/localhost:8787/.exec(readFileSync(f, 'utf8')) || [])[1], alone = files.filter((f) => !scheme(f)), served = files.filter(scheme);
const failed = [], sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

function run(file, args = []) {
  return new Promise((done) => {
    const p = spawn(process.execPath, [file, ...args]), out = []; let late = false;
    const timer = setTimeout(() => { late = true; p.kill('SIGKILL'); }, LIMIT); p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    p.on('close', (code) => { clearTimeout(timer); if (code !== 0) failed.push({ file, why: late ? `no end after ${LIMIT / 1e3} s` : `exit code ${code}`, log: Buffer.concat(out).toString() }); done(); });
  });
}
const freePort = () => new Promise((done) => { const s = createServer().listen(0, () => { const { port } = s.address(); s.close(() => done(port)); }); });
async function startServer() {
  const port = await freePort(), dir = mkdtempSync(path.join(tmpdir(), 'crazy-tuk-')), args = ['dev', '--port', String(port), '--persist-to', dir], own = process.env.WRANGLER;
  const p = spawn(own || 'npx', own ? args : ['--yes', 'wrangler', ...args], { detached: true, stdio: ['ignore', 'pipe', 'pipe'] }), out = []; let gone = false;
  p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d)); p.on('error', (e) => { gone = true; out.push(Buffer.from(String(e))); }); p.on('exit', () => { gone = true; });
  const stop = () => { try { process.kill(-p.pid); } catch { /* it has ended itself */ } rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); };
  for (const until = Date.now() + 90e3; Date.now() < until && !gone; await sleep(500)) if (await fetch(`http://localhost:${port}/version.json`).then((r) => r.ok, () => false)) return { base: `http://localhost:${port}`, stop };
  stop(); throw new Error(`the server did not start\n${Buffer.concat(out).toString().slice(-2000)}`);
}
async function withServer() {
  if (noServer || !served.length) return; let s = null;
  try { s = given ? { base: given.replace(/^ws/, 'http'), stop() {} } : await startServer(); } catch (e) { failed.push({ file: 'wrangler dev', why: 'not started', log: String(e.message) }); return; }
  try { for (const f of served) await run(f, [scheme(f) === 'ws' ? s.base.replace(/^http/, 'ws') : s.base]); } finally { s.stop(); }
}
// the tests with a server measure time (a race in a room), so one core stays free for them
const queue = [...alone], worker = async () => { while (queue.length) await run(queue.shift()); };
await Promise.all([withServer(), ...Array.from({ length: Math.max(1, availableParallelism() - 2) }, worker)]);
for (const f of failed) console.log(`\nFAIL ${f.file}: ${f.why}\n${f.log.trim().split('\n').slice(-25).join('\n')}`);
const n = files.length - (noServer ? served.length : 0);
console.log(`\n${failed.length ? `${failed.length} failed` : 'all passed'}: ${n} files in ${Math.round((Date.now() - t0) / 1e3)} s, version ${JSON.parse(readFileSync('version.json', 'utf8')).version}${noServer ? `; left out: ${served.join(', ')}` : ''}`);
process.exit(failed.length ? 1 : 0);
