// Turns a script plus its spoken lines into exact times: when each scene cuts,
// when each word is said, and when each thing on screen should land.
export const FPS = 30;
const LOUD = 0.012;
const onFrame = (t) => Math.round(t * FPS) / FPS;
export const norm = (w) =>
  w
    .toLowerCase()
    .replace(/[*’‘]/g, (c) => (c === '*' ? '' : "'"))
    .replace(/[^\p{L}\p{N}₱$€£%']/gu, '');

// Finds where the voice really starts and stops, whatever the word times say.
export function voiced(audio, rate) {
  const n = Math.round(rate * 0.01);
  let a = -1,
    b = 0;
  for (let i = 0; i + n <= audio.length; i += n) {
    let e = 0;
    for (let k = i; k < i + n; k++) e += audio[k] * audio[k];
    if (Math.sqrt(e / n) > LOUD) {
      if (a < 0) a = i;
      b = i + n;
    }
  }
  return a < 0 ? [0, 0] : [a / rate, b / rate];
}

// How loud the voice is at each frame, 0 to 1. Characters open their mouths with it.
function loudness(line, from, before, d) {
  const n = Math.ceil(d * FPS),
    out = new Array(n).fill(0),
    w = Math.round(line.rate / FPS);
  let top = 0.02;
  for (let f = 0; f < n; f++) {
    const a = Math.round((f / FPS - before + from) * line.rate);
    let e = 0;
    for (let k = Math.max(0, a); k < a + w && k < line.audio.length; k++) e += line.audio[k] ** 2;
    out[f] = Math.sqrt(e / w);
    top = Math.max(top, out[f]);
  }
  return out.map((v) => Math.min(1, v / top / 0.7));
}

// lines[i] = { audio, rate, words:[{text,start,end}] } or null for a silent scene
export function buildTimeline(scenes, lines) {
  let t = 0;
  const out = scenes.map((sc, i) => {
    const last = i === scenes.length - 1,
      line = lines[i],
      start = t;
    if (!line) {
      const d = onFrame(Number(sc.seconds) || 2.4);
      t += d;
      return { ...sc, i, start, end: t, d, words: [], loud: [], line: null };
    }
    const [a, b] = voiced(line.audio, line.rate);
    const from = Math.max(0, a - 0.04),
      to = Math.min(line.audio.length / line.rate, b + 0.14);
    const before = i ? 0.06 : 0.12,
      after = last ? 1.5 : 0.12 + (line.gap ?? 0);
    const d = onFrame(before + (to - from) + after);
    t = onFrame(t + d);
    const words = line.words.map((w) => ({
      text: w.text,
      start: Math.max(0, w.start - from + before),
      end: Math.min(b, w.end) - from + before,
    }));
    return {
      ...sc,
      i,
      start,
      end: t,
      d,
      words,
      loud: loudness(line, from, before, d),
      line: { ...line, from, to, at: start + before, spokenEnd: b - from + before },
    };
  });
  return { fps: FPS, scenes: out, duration: t, frames: Math.round(t * FPS) };
}

// When is this text said? Looks for the longest run of its words in what is spoken, from `after` on.
const SMALL = new Set('a an the to of in on at is are was and or it you your for with my i we'.split(' '));
export function whenSaid(text, words, after = 0) {
  const want = String(text).split(/\s+/).map(norm).filter(Boolean),
    said = words.map((w) => norm(w.text));
  let best = null;
  for (let i = after; i < said.length; i++)
    for (let j = 0; j < want.length; j++) {
      let n = 0,
        solid = 0;
      while (i + n < said.length && j + n < want.length && said[i + n] === want[j + n]) {
        if (!SMALL.has(said[i + n])) solid++;
        n++;
      }
      if (solid && (!best || solid > best.solid)) best = { i, n, solid, j };
    }
  return best;
}

// Gives every block on screen a time. Blocks the voice names land on their word;
// the others share out the gaps between them.
export function timeBlocks(blocks, scene) {
  let after = 0;
  const at = blocks.map((b) => {
    if (b.at != null) return b.at;
    if (b.cue) {
      const cue = whenSaid(b.cue, scene.words);
      if (cue) return Math.max(0, scene.words[cue.i].start - 0.07);
    }
    const hit = whenSaid(b.text ?? '', scene.words, after);
    if (!hit) return null;
    after = hit.i + 1;
    return Math.max(0, scene.words[hit.i].start - 0.07);
  });
  if (at.length) at[0] = 0; // the first thing is there from the first frame, so no scene ever opens empty
  const end = Math.max(0.5, (scene.line?.spokenEnd ?? scene.d) - 0.5);
  for (let i = 0; i < at.length; i++)
    if (at[i] == null) {
      let j = i;
      while (j < at.length && at[j] == null) j++;
      const a = at[i - 1],
        b = j < at.length ? at[j] : end;
      for (let k = i; k < j; k++) {
        const even = a + ((b - a) * (k - i + 1)) / (j - i + 1);
        at[k] = blocks[k].kind === 'picture' ? Math.min(even, at[k - 1] + 0.7) : even; // a picture nobody names comes in early, so the page isn't left half empty
      }
    }
  for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1]);
  return blocks.map((b, i) => ({ ...b, at: at[i], i }));
}

// A few words at a time, broken where a person would breathe, with no word left on its own.
export function captionChunks(scene, max = 20) {
  const phrases = [[]];
  for (const w of scene.words) {
    phrases.at(-1).push(w);
    if (/[.,!?;:…]["”)]?$/.test(w.text)) phrases.push([]);
  }
  const out = [],
    len = (ws) => ws.reduce((a, o) => a + o.text.length + 1, -1);
  for (const p of phrases.filter((p) => p.length)) {
    const n = Math.max(1, Math.ceil(len(p) / max)),
      aim = len(p) / n;
    let cur = [],
      left = n;
    for (const w of p) {
      if (cur.length && left > 1 && len(cur) + 1 + w.text.length / 2 > aim) {
        out.push(cur);
        cur = [];
        left--;
      }
      cur.push(w);
    }
    out.push(cur);
  }
  return out.map((words, i) => ({
    words,
    start: words[0].start,
    end: words.at(-1).end,
    until: out[i + 1]?.[0].start ?? scene.d,
  }));
}

// Where the camera cuts inside a scene. Editors punch in on whatever matters and come back out;
// there is no slow drifting. Each shot is held still. boxes[i] is roughly where block i sits.
export function cutShots(scene, boxes) {
  const wide = { z: 1, y: 960 },
    shots = [{ at: 0, ...wide }],
    MIN = 0.75,
    last = () => shots.at(-1).at,
    end = scene.d;
  const tight = (i) => ({ z: 1.14, y: boxes[i].y + boxes[i].h / 2, block: i }); // words nearly fill the width, so going closer would cut them off
  const beats = [
    ...scene.blocks.map((b, i) => ({ at: b.at, i, land: i > 0 })),
    ...scene.chunks.map((c) => ({ at: Math.max(0, c.start - 0.05), i: -1 })),
  ].sort((a, b) => a.at - b.at || b.i - a.i);
  let k = scene.i % 2; // every other scene opens close
  if (k && scene.blocks.length && end > 2) shots[0] = { at: 0, ...tight(0) };
  for (const b of beats) {
    if (b.at - last() < MIN || end - b.at < 0.6) {
      if (b.land && b.at - last() < MIN && b.at > 0 && shots.at(-1).block != null && shots.at(-1).block !== b.i)
        Object.assign(shots.at(-1), { z: 1, y: 960, block: null, talk: false });
      continue;
    }
    const seen = scene.blocks.filter((q) => q.at <= b.at + 0.01).length - 1;
    if (b.land && ['item', 'row', 'number', 'yes', 'total', 'picture', 'small'].includes(scene.blocks[b.i].kind))
      shots.push({ at: b.at, ...(shots.at(-1).block == null ? tight(b.i) : wide) });
    else if (b.at - last() > 1.05)
      shots.push({ at: b.at, ...(shots.at(-1).z > 1 ? wide : { ...tight(Math.max(0, seen)), talk: true }) });
  }
  // never hide something that has just appeared outside the frame
  for (const [i, sh] of shots.entries())
    if (sh.block != null) {
      const until = shots[i + 1]?.at ?? end;
      if (scene.blocks.some((q, j) => j !== sh.block && q.at > sh.at + 0.02 && q.at < until - 0.05))
        Object.assign(sh, wide, { block: null, talk: false });
    }
  // finish wide, so the whole picture is there when the scene ends
  if (scene.last && shots.at(-1).z > 1 && end - last() > 1.6) shots.push({ at: end - 1.5, ...wide });
  return shots;
}
