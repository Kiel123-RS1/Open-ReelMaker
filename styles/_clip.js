// The shared half of the looks for real footage: finds the clip, frames it, grades it, and lays the words on top.
// A file that starts with _ is never loaded as a look.
const NONE = ['#2d4a3e', '#5a2e2e', '#2b3a5c', '#5a4420'];

export const tools = (s, K) => {
  const { x } = s,
    img = s.footage,
    // which phrase is being said, and how long ago it started: editors cut and push on phrases, not on a clock
    n = Math.max(
      0,
      s.scene.chunks.findLastIndex((c, i) => s.real >= (i ? c.start - 0.05 : 0)),
    ),
    since = s.real - (n ? (s.scene.chunks[n]?.start ?? 0) - 0.05 : 0),
    f = Math.floor(since * 30 + 1e-6);
  const T = {
    s,
    K,
    x,
    n,
    f,
    since,
    img,
    go: s.real / Math.max(1, s.d), // 0 at the start of the scene, 1 at its end
    beat: (list) => list[Math.min(list.length - 1, Math.max(0, f))],
    // the clip in a box. px and py move it, turn tilts it
    clip(bx, by, w, h, { zoom = 1, px = 0, py = 0, turn = 0, round = 0, path } = {}) {
      x.save();
      x.beginPath();
      if (path) path(x);
      else x.roundRect(bx, by, w, h, round);
      x.clip();
      x.translate(bx + w / 2 + px, by + h / 2 + py);
      if (turn) x.rotate(turn);
      if (img) {
        const k = Math.max(w / img.width, h / img.height) * zoom;
        x.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
      } else {
        // no footage yet: a plain colour and the scene's picture, so the edit can still be judged
        const pic =
            s.scenes
              .slice(0, s.i + 1)
              .flatMap((q) => q.blocks)
              .findLast((b) => b.kind === 'picture')?.picture ?? '🎬',
          z = Math.max(w, h) * 0.8 * zoom,
          p = s.keep('none' + pic, () => K.halftone(K.pictogram(pic, 1000), { dot: 13, ink: [255, 244, 220], gamma: 0.6 }));
        x.fillStyle = NONE[s.i % 4];
        x.fillRect(-w * 2, -h * 2, w * 4, h * 4);
        x.drawImage(p, -z / 2, -z / 2, z, z);
      }
      x.restore();
    },
    // colour laid over the picture: [mode, colour, how much]
    grade(list, box = [0, 0, s.W, s.H]) {
      for (const [mode, colour, a] of list) {
        x.save();
        x.globalCompositeOperation = mode;
        x.globalAlpha = a;
        x.fillStyle = colour;
        x.fillRect(...box);
        x.restore();
      }
    },
    // darkens the top and the bottom so words can be read on any picture
    fade(top = 0.55, low = 0.72, colour = '0,0,0') {
      x.drawImage(
        s.keep(`fade${top}/${low}/${colour}`, () => {
          const c = K.make(s.W, s.H),
            q = c.getContext('2d');
          for (const [y0, y1, v] of [
            [0, 640, top],
            [1920, 1020, low],
          ]) {
            if (!v) continue;
            const g = q.createLinearGradient(0, y0, 0, y1);
            g.addColorStop(0, `rgba(${colour},${v})`);
            g.addColorStop(1, `rgba(${colour},0)`);
            q.fillStyle = g;
            q.fillRect(0, Math.min(y0, y1), s.W, Math.abs(y1 - y0));
          }
          return c;
        }),
        0,
        0,
      );
    },
    grain(alpha = 40) {
      const k = Math.floor(s.frame / 2) % 4;
      x.save();
      x.globalCompositeOperation = 'overlay';
      x.drawImage(
        s.keep(`grain${alpha}/${k}`, () => K.noise(s.W, s.H, 'cg' + k, { alpha, scale: 1.5 })),
        0,
        0,
      );
      x.restore();
    },
    // the words that aren't the caption. `only` picks which kinds
    words(box, skin, only) {
      const list = s.blocks.filter((b) => !['photo', 'picture', 'shot'].includes(b.kind) && (!only || only(b)));
      if (list.length) K.drawBlocks(s, box, { name: 'clip', ...skin }, list);
    },
    text(str, px, py, font, colour, align = 'left') {
      x.font = font;
      x.textAlign = align;
      x.textBaseline = 'alphabetic';
      x.fillStyle = colour;
      x.fillText(str, px, py);
      x.textAlign = 'left';
    },
  };
  return T;
};
// A solid bar behind each line of a block, the way short-video apps do it.
export const bars = (fill, { pad = 20, round = 12 } = {}) => ({
  paper(x, b, q) {
    x.fillStyle = typeof fill === 'function' ? fill(b) : fill;
    x.beginPath();
    x.roundRect(-q.w / 2 - pad, -q.h / 2 + 4, q.w + pad * 2, q.h - 8, round);
    x.fill();
  },
});

// A soft dark edge for words that sit straight on the picture.
export const lift = (colour = 'rgba(0,0,0,.85)', blur = 26) => ({
  paper: (x, b, q, s) => {
    x.shadowColor = colour;
    x.shadowBlur = blur;
    x.shadowOffsetY = 4;
  },
});

/* clip({ name, title, about, goodFor, aka, ...the usual parts of a look, words: the caption, edit(T): draws everything but the caption }) */
export const clip = ({ edit, words, ...look }) => ({
  shots: 'full',
  captionAt: { y: 1360, size: 0.85 },
  step: 30,
  music: 'none',
  alwaysCaption: true,
  needsMedia: true,
  footage: true,
  sounds: { scene: 'none', number: 'thud', item: 'pop', total: 'pop', yes: 'pop' },
  ...look,
  draw(s, K) {
    const T = tools(s, K);
    edit(T);
    s.x.setTransform(1, 0, 0, 1, 0, 0);
    s.x.globalAlpha = 1;
    s.x.globalCompositeOperation = 'source-over';
    K.noShadow(s.x);
    if (words) K.drawCaption(s, typeof words === 'function' ? words(T) : words);
  },
});
