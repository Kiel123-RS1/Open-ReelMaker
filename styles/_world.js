// The shared half of the looks built around one real thing: a train map, a theatre, a jar on a shelf.
// The place is painted once, the thing holding the words arrives in a few hand-picked frames, then it stays put.
// A file that starts with _ is never loaded as a look.
// Each arrival is a list of frames: [x, y, turn, width, height]. Nothing eases, nothing floats.
const MOVES = {
  cut: [],
  slide: [
    [1000, 0],
    [430, 0],
    [120, 0],
    [-28, 0],
    [-10, 0],
  ],
  left: [
    [-1000, 0],
    [-430, 0],
    [-120, 0],
    [28, 0],
    [10, 0],
  ],
  drop: [
    [0, -1500],
    [0, -760],
    [0, -220],
    [0, 34],
    [0, 10],
    [0, -6],
  ],
  rise: [
    [0, 1500],
    [0, 700],
    [0, 190],
    [0, -30],
    [0, -10],
  ],
  flip: [
    [0, 0, 0, 0.03],
    [0, 0, 0, 0.3],
    [0, 0, 0, 0.74],
    [0, 0, 0, 1.03],
  ],
  fold: [
    [0, 0, 0, 1, 0.03],
    [0, 0, 0, 1, 0.4],
    [0, 0, 0, 1, 0.86],
    [0, 0, 0, 1, 1.03],
  ],
  slap: [
    [0, 0, 0.09, 1.4, 1.4],
    [0, 0, -0.03, 1.12, 1.12],
    [0, 0, 0.012, 0.97, 0.97],
    [0, 0, 0, 1.01, 1.01],
  ],
  zoom: [
    [0, 0, 0, 0.6, 0.6],
    [0, 0, 0, 0.88, 0.88],
    [0, 0, 0, 1.05, 1.05],
    [0, 0, 0, 0.985, 0.985],
  ],
  swing: [
    [0, 0, 0.34],
    [0, 0, 0.2],
    [0, 0, 0.02],
    [0, 0, -0.13],
    [0, 0, -0.18],
    [0, 0, -0.12],
    [0, 0, 0],
    [0, 0, 0.07],
    [0, 0, 0.08],
    [0, 0, 0.04],
    [0, 0, -0.02],
    [0, 0, -0.035],
    [0, 0, -0.02],
    [0, 0, 0.01],
  ],
  deal: [
    [760, 1300, 0.9],
    [380, 620, 0.5],
    [120, 180, 0.2],
    [-14, -20, -0.02],
    [-5, -6, -0.008],
  ],
};
/* world({
     name, title, about, goodFor, aka, ...   the usual parts of a look
     back(q, T)     paints the place, once. q is the canvas; T.r() gives the same random numbers every time
     each           true: paint it again for every scene (T.s.i is the scene)
     live(T)        whatever moves in the place, behind the words
     box            where the words go: {x, y, w, h}, or a function of T
     move           how the thing with the words arrives: one of the names above, or a function of T
     from           the point it turns or folds around, as a share of its box: [0.5, 0] is the middle of the top
     panel(x, a, T) the thing the words are on
     skin           how the words look (see src/draw/blocks.js)
     over(T)        in front of the words
     words          the caption, or a function of T
   }) */
export const world = ({ back, each, live, box, move = 'cut', from = [0.5, 0.5], panel, skin, over, words, ...look }) => ({
  captionAt: { y: 1490, size: 0.7 },
  step: 30,
  music: 'plucks',
  alwaysCaption: true,
  sounds: { scene: 'paper', number: 'thud', item: 'tick', total: 'bell', yes: 'bell' },
  ...look,
  draw(s, K) {
    const { x } = s,
      n = Math.max(
        0,
        s.scene.chunks.findLastIndex((c, i) => s.real >= (i ? c.start - 0.05 : 0)),
      ),
      since = s.real - (n ? s.scene.chunks[n].start - 0.05 : 0);
    const T = {
      s,
      K,
      x,
      n,
      since,
      W: s.W,
      H: s.H,
      t: s.time,
      f: Math.floor(s.t * 30 + 1e-6), // frames since this scene began
      p: Math.floor(since * 30 + 1e-6), // frames since this phrase began
      go: s.time / Math.max(1, s.scenes.at(-1).end ?? 1), // how far through the reel, 0 to 1
      loud: s.scene.loud?.[Math.floor(s.real * 30)] ?? (s.talking ? 0.6 : 0),
      r: K.rng(look.name + (each ? s.i : '')),
      beat: (list, f = T.f) => list[Math.min(list.length - 1, Math.max(0, f))],
      // something painted once and put down many times
      art: (key, w, h, fn) =>
        s.keep(`${look.name}/${key}`, () => {
          const c = K.make(w, h);
          fn(c.getContext('2d'), w, h);
          return c;
        }),
      text(str, px, py, font, colour, align = 'left', q = x) {
        q.font = font;
        q.textAlign = align;
        q.textBaseline = 'alphabetic';
        q.fillStyle = colour;
        q.fillText(str, px, py);
        q.textAlign = 'left';
      },
      line(q, points, colour, width, close) {
        q.beginPath();
        points.forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p)));
        if (close) q.closePath();
        q.strokeStyle = colour;
        q.lineWidth = width;
        q.stroke();
      },
      dot(q, px, py, r, colour) {
        q.beginPath();
        q.arc(px, py, Math.max(0, r), 0, 7);
        q.fillStyle = colour;
        q.fill();
      },
      star(q, px, py, R, r, points, colour, turn = -Math.PI / 2) {
        q.beginPath();
        for (let i = 0; i < points * 2; i++) {
          const a = turn + (i * Math.PI) / points,
            d = i % 2 ? r : R;
          q.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d);
        }
        q.closePath();
        q.fillStyle = colour;
        q.fill();
      },
      rays(q, px, py, R, count, colour, turn = 0) {
        q.fillStyle = colour;
        for (let i = 0; i < count; i++) {
          const a = turn + (i / count) * Math.PI * 2,
            b = a + Math.PI / count;
          q.beginPath();
          q.moveTo(px, py);
          q.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R);
          q.lineTo(px + Math.cos(b) * R, py + Math.sin(b) * R);
          q.fill();
        }
      },
      grad(q, x0, y0, x1, y1, ...stops) {
        const g = q.createLinearGradient(x0, y0, x1, y1);
        stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
        return g;
      },
      glow(q, px, py, R, colour, a = 1) {
        const g = q.createRadialGradient(px, py, 0, px, py, R);
        g.addColorStop(0, `rgba(${colour},${a})`);
        g.addColorStop(1, `rgba(${colour},0)`);
        q.fillStyle = g;
        q.fillRect(px - R, py - R, R * 2, R * 2);
      },
    };
    if (back)
      x.drawImage(
        s.keep(`back${each ? s.i : ''}`, () => {
          const c = K.make(s.W, s.H),
            q = c.getContext('2d');
          back(q, T);
          return c;
        }),
        0,
        0,
      );
    x.save();
    live?.(T);
    x.restore();
    const a = typeof box === 'function' ? box(T) : box,
      list = MOVES[typeof move === 'function' ? move(T) : move] ?? [],
      [dx = 0, dy = 0, turn = 0, kx = 1, ky = kx] = s.i && T.f < list.length ? list[T.f] : [], // the first frame of a reel is its cover, so nothing arrives there
      cx = a.x + a.w * from[0],
      cy = a.y + a.h * from[1];
    x.save();
    x.translate(cx + dx, cy + dy);
    x.rotate(turn);
    x.scale(kx, ky);
    x.translate(-cx, -cy);
    panel?.(x, a, T);
    K.noShadow(x);
    x.globalAlpha = 1;
    const pad = a.pad ?? 0,
      look2 = typeof skin === 'function' ? skin(T) : skin;
    K.drawBlocks(
      s,
      { x: a.x + pad, y: a.y + (a.top ?? pad), w: a.w - pad * 2, h: a.h - (a.top ?? pad) - (a.low ?? pad) },
      { name: look.name, max: 150, itemMax: 84, minorMax: 66, ...look2 },
    );
    x.restore();
    x.save();
    over?.(T);
    x.restore();
    if (words)
      K.drawCaption(s, { y: 1490, w: 880, lines: 2, h: 180, max: 80, ...(typeof words === 'function' ? words(T) : words) });
  },
});
