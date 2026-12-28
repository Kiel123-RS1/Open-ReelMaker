// Draws any frame of a reel. A style gets a "stage" (s) with everything it may need.
import * as Kit from './kit.js';
import * as Blocks from './blocks.js';
import * as Story from './story.js';
import { timeBlocks, captionChunks, cutShots, whenSaid, norm } from '../timeline.js';
import { makeCards, makePlayer } from './salita.js';
import { scenes as sceneTypes, styles, characters, captions } from '../pieces.js';

const K = { ...Kit, ...Blocks, ...Story };

export function prepare(reel, timeline, media = {}) {
  K.loadFonts();
  const style = styles[reel.style] ?? Object.values(styles)[0];
  const cache = new Map();
  const keep = (key, fn) => {
    if (!cache.has(key)) cache.set(key, fn());
    return cache.get(key);
  };
  const all = timeline.scenes.map((sc) => {
    const blocks = timeBlocks(sceneTypes[sc.type].blocks(sc.show ?? {}).filter(Boolean), sc);
    for (const b of blocks)
      if (b.shot?.then) {
        const hit = b.shot.when && whenSaid(b.shot.when, sc.words); // people change on the spoken word
        b.shot.thenAt = hit ? Math.max(0, sc.words[hit.i].start - 0.12) : sc.d * 0.45;
      }
    const shown = new Set(blocks.flatMap((b) => `${b.text ?? ''} ${b.amount ?? ''}`.split(/\s+/).map(norm)).filter(Boolean));
    const said = sc.words.map((w) => norm(w.text)).filter(Boolean);
    // when the screen already says every word, a caption would only repeat it
    const repeats = said.length > 0 && said.filter((w) => shown.has(w)).length / said.length > 0.85;
    const out = { ...sc, blocks, chunks: captionChunks(sc), repeats, last: sc.i === timeline.scenes.length - 1 };
    out.shots = cutShots(out, K.stack(blocks, { x: 70, y: 270, w: 940, h: 1080 }));
    if (blocks[0]?.kind === 'shot') out.shots = [{ at: 0, z: 1, y: 960 }]; // story shots have their own camera
    return out;
  });
  const canvas = K.make(K.W, K.H);
  // A caption style can stand in for the look's own captions.
  const look = style.ownCaptions ? null : captions[reel.captionStyle];
  let salita = null;
  if (look && reel.captions !== false) {
    const cards = all
      .filter((sc) => !sc.repeats || style.alwaysCaption)
      .flatMap((sc) =>
        makeCards(
          sc.words.map((w, i) => ({
            text: w.text,
            start: sc.start + w.start,
            end: sc.start + w.end,
            stop: i === sc.words.length - 1,
          })),
          look.words,
        ).map((c, i) => ({ ...c, start: i ? c.start : Math.max(sc.start, c.start - 0.08), end: Math.min(c.end, sc.end - 0.03) })),
      );
    let n = 0;
    cards.forEach((c, i) => {
      c.index = i;
      c.prev = cards[i - 1] ?? null;
      c.words.forEach((w) => {
        w.n = n++;
      });
    });
    const player = makePlayer(canvas.getContext('2d'), look, K.make),
      place = { y: 1400, size: 0.72, ...style.captionAt };
    salita = (time) =>
      player(cards, time, { width: K.W, height: K.H, unit: K.W, size: place.size, y: place.y / K.H, keep: true });
  }
  return { reel, style, timeline: { ...timeline, scenes: all }, media, keep, canvas, salita };
}

export function drawFrame(p, frame) {
  const { timeline: tl, style, reel } = p,
    time = frame / tl.fps;
  let scene = tl.scenes.findLast((s) => time >= s.start - 1e-6) ?? tl.scenes[0];
  const real = time - scene.start,
    x = p.canvas.getContext('2d');
  // Styles are drawn "on twos" or slower, like stop motion: a new drawing every 1/step second, then held.
  const step = style.step ?? 30,
    t = Math.floor(real * step + 1e-6) / step;
  const s = {
    x,
    W: K.W,
    H: K.H,
    SAFE: K.SAFE,
    t,
    real,
    step,
    frame,
    d: scene.d,
    i: scene.i,
    scene,
    scenes: tl.scenes,
    reel,
    time,
    shot: scene.shots.findLast((q) => real >= q.at - 1e-6) ?? scene.shots[0],
    blocks: scene.blocks,
    last: scene.i === tl.scenes.length - 1,
    keep: p.keep,
    media: p.media,
    handle: reel.handle ?? '',
    seed: `${reel.id ?? reel.title}/${scene.i}`,
    since: (b) => t - b.at,
    // how many drawings ago something landed: 0 on the drawing it lands, 1 on the next...
    beat: (b) => Math.floor((t - (typeof b === 'number' ? b : b.at)) * step + 1e-6),
    caption:
      p.salita || reel.captions === false || (scene.repeats && !style.alwaysCaption)
        ? null
        : (scene.chunks.find((c, i) => real >= (i ? c.start - 0.05 : 0) && real < c.until - 0.05) ?? null),
    talking: !scene.repeats || Boolean(style.alwaysCaption), // the captions carry the words, so a close-up on a face is fine
    wordNow: scene.words.findLast((w) => real >= w.start - 0.05) ?? null,
    // the person's own photo or clip for this scene, if there is one
    footage: (() => {
      const own =
        scene.blocks.find((b) => b.kind === 'photo')?.file ??
        reel.scenes[scene.i]?.clip ??
        (reel.media?.length ? reel.media[scene.i % reel.media.length] : null);
      return own ? (p.media[own]?.(real) ?? null) : null;
    })(),
    // the drawn cast: s.actor('tala', { x, y, size, mood, arm, talk }) draws one with its mouth following the voice
    actor(name, o) {
      const c = characters[name] ?? Object.values(characters)[0],
        f = Math.floor((o.at ?? t) * tl.fps + 1e-6),
        seed = c.name.length * 0.7;
      const loud = o.talk === false ? 0 : (scene.loud[Math.min(f, scene.loud.length - 1)] ?? 0);
      x.save();
      x.translate(o.x, o.y);
      x.scale(((o.flip ? -1 : 1) * o.size) / 420, o.size / 420);
      c.draw(x, K, { mouth: loud, blink: (time + seed) % 3.1 < 0.1, look: [0, 0], mood: 'flat', arm: 'rest', ...o });
      x.restore();
    },
    cast: reel.cast?.length ? reel.cast : ['tala', 'ben', 'mingming'],
  };
  x.reset();
  K.noShadow(x);
  if (style.shots === 'full' && scene.type === 'shot') {
    K.drawStory(s, { pen: 'ink', step: Math.min(15, step), hold: step < 15 });
    K.drawCaption(s, {
      font: 'RubikBold',
      max: 78,
      y: 1500,
      w: 880,
      lines: 2,
      h: 190,
      color: '#fff7e8',
      hot: '#ffc95c',
      outline: '#3a1f30',
      outlineWidth: 20,
    });
  } else style.draw(s, K);
  if (p.salita) {
    x.save();
    K.noShadow(x);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.filter = 'none';
    p.salita(time);
    x.restore();
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  return p.canvas;
}
