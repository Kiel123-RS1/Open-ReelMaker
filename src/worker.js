// The part that keeps going while the app is open: makes reels one at a time, starts weekly runs,
// and posts approved reels when their time comes.
import path from 'node:path';
import { HOME, readJson, writeJson } from './home.js';
import { settings, channels, saveChannel, channel, reels, changeReel } from './store.js';
import { weeklyDue } from './times.js';
import { runWeek } from './week.js';
import { send, settle } from './post/sender.js';

const queue = [];
let now = null,
  seq = 0;
const log = [];
export const jobs = () => ({
  now: now && { id: now.id, what: now.what, step: now.step, at: now.at, of: now.of, title: now.title, for: now.for },
  next: queue.map((q) => ({ id: q.id, what: q.what, for: q.for })),
  log: log.slice(-20),
});
export function add(what, run, extra = {}) {
  const job = { id: ++seq, what, run, ...extra };
  const p = new Promise((ok, no) => Object.assign(job, { ok, no }));
  p.catch(() => {});
  queue.push(job);
  pump();
  return p;
}
async function pump() {
  if (now || !queue.length) return;
  now = queue.shift();
  try {
    const r = await now.run((step, at, of, title) => Object.assign(now, { step, at, of, title }));
    log.push({ what: now.what, ok: true, at: Date.now() });
    now.ok(r);
  } catch (e) {
    log.push({ what: now.what, ok: false, error: e.message, at: Date.now() });
    now.no(e);
  }
  now = null;
  setImmediate(pump);
}
export const startWeek = (id) => add(`week:${id}`, (step) => runWeek(id, step), { for: id });

let posting = false;
export async function tick(time = Date.now()) {
  if (settings().stopped) return;
  for (const c of channels())
    if (weeklyDue(c.weekly, time)) {
      saveChannel({ id: c.id, weekly: { ...c.weekly, last: time } });
      startWeek(c.id).then(
        (r) =>
          saveChannel({
            id: c.id,
            weekly: { ...channel(c.id).weekly, error: r.made < r.asked ? `Made ${r.made} of ${r.asked}.` : null },
          }),
        (e) => channel(c.id) && saveChannel({ id: c.id, weekly: { ...channel(c.id).weekly, error: e.message } }),
      );
    }
  if (posting) return;
  posting = true;
  try {
    for (const r of reels()) if (r.state === 'scheduled' && r.slot <= time && !settings().stopped) await send(r.id, time);
  } finally {
    posting = false;
  }
}

// Only one copy of the app may post, or a reel could go out twice. The file says where the running copy
// answers; if nothing answers there, that copy is gone.
export async function claim(port) {
  const f = path.join(HOME, 'running.json'),
    old = readJson(f);
  if (old && old.pid !== process.pid) {
    const up = await fetch(`http://127.0.0.1:${old.port}/api/hello`, { signal: AbortSignal.timeout(1500) })
      .then((r) => r.json())
      .catch(() => null);
    if (up?.app === 'open-reelmaker' && up.pid === old.pid) return { ok: false, port: old.port };
  }
  writeJson(f, { pid: process.pid, port });
  return { ok: true, port };
}
export async function startWorker() {
  for (const r of reels()) {
    if (r.state === 'posting' || r.state === 'unsure') await settle(r.id);
    if (r.state === 'making')
      changeReel(r.id, { state: 'draft', error: 'The app closed while this was being made. Make it again.' });
  }
  const go = () => tick().catch((e) => log.push({ what: 'tick', ok: false, error: e.message, at: Date.now() }));
  go();
  const t = setInterval(go, 15000);
  return () => clearInterval(t);
}
