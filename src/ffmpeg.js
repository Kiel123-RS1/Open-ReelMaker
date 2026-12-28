// Finds ffmpeg: one you chose, one that came with the project, or one already on the computer.
import { spawn, spawnSync } from 'node:child_process';
let found;
export async function ffmpegPath() {
  if (found) return found;
  const tries = [process.env.FFMPEG, await import('ffmpeg-static').then((m) => m.default).catch(() => null), 'ffmpeg'];
  for (const t of tries) if (t && spawnSync(t, ['-version'], { stdio: 'ignore' }).status === 0) return (found = t);
  throw new Error('ffmpeg is missing. Run "npm install" again, or install ffmpeg.');
}
export async function ffmpeg(args, { input, feed, binary = false } = {}) {
  const p = spawn(
    await ffmpegPath(),
    ['-hide_banner', '-nostdin', '-loglevel', 'info', '-nostats', ...args].filter((a) => !(a === '-nostdin' && (input || feed))),
    { stdio: [input || feed ? 'pipe' : 'ignore', 'pipe', 'pipe'], windowsHide: true },
  );
  const out = [];
  let err = '';
  p.stdout.on('data', (d) => out.push(d));
  p.stderr.on('data', (d) => (err = (err + d).slice(-20000)));
  const done = new Promise((ok, no) => {
    p.on('error', no);
    p.on('close', (c) => (c === 0 ? ok() : no(new Error(`ffmpeg stopped: ${err.trim().split('\n').slice(-3).join(' ')}`))));
  });
  done.catch(() => {});
  if (input) {
    p.stdin.on('error', () => {});
    p.stdin.end(input);
  }
  if (feed) {
    let dead = false,
      wake = null;
    const go = () => {
      wake?.();
      wake = null;
    };
    p.stdin.on('error', () => {
      dead = true;
      go();
    });
    p.on('close', () => {
      dead = true;
      go();
    });
    p.stdin.on('drain', go);
    await feed((b) => {
      if (dead) return done;
      return p.stdin.write(b) ? null : new Promise((r) => (wake = r));
    });
    p.stdin.end();
  }
  await done;
  const b = Buffer.concat(out);
  return { out: binary ? b : b.toString('utf8'), err };
}
