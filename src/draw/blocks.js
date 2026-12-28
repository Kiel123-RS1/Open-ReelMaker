// Lays out and draws a scene's blocks in one look (a "skin"). Most styles only need a backdrop,
// a skin and a caption; a style that wants more can draw blocks itself.
import * as K from './kit.js';
import { playShot } from './story.js';

/* skin:
   font, titleFont, numberFont   names of files in fonts/
   ink, hot, title, number, small, amount, no, yes   colours (all fall back to ink / hot)
   bold                          thickens thin fonts (0.03 is a little)
   max, upper, leading, align ('center' | 'left')
   enter: 'pop' | 'write' | 'type' | 'cut'   how a block arrives
   room: { big: 3, ... }         how much space each kind gets
   picture(emoji, size)          returns a canvas; default is the plain picture
   bullet(x, n, cx, cy, r)       draws a list marker; default is the number
   strike(x, line, y, size)      crosses out one line of the wrong way
   rule(x, x0, y, w)             the line above a total
   paper(x, block, box)          something behind a block
*/
export function drawBlocks(s, box, skin, blocks = s.blocks) {
  const { x } = s,
    c = { ...skin, hot: skin.hot ?? skin.ink },
    pop = skin.enter ?? 'pop';
  const story = blocks.find((b) => b.kind === 'shot');
  if (story) {
    // looks without their own way of telling a story show it as a picture on the page
    skin.frame?.(x, box);
    x.fillStyle = c.ink;
    x.fillRect(box.x - 8, box.y - 8, box.w + 16, box.h + 16);
    playShot(s, story.shot, {
      pen: skin.pen ?? 'ink',
      step: s.step,
      hold: s.step < 24,
      area: box,
      light: skin.pen ? false : undefined,
    });
    skin.frameOver?.(x, box);
    return;
  }
  const g = blocks.filter((b) => b.kind !== 'photo'),
    photo = blocks.find((b) => b.kind === 'photo');
  if (photo) {
    const img = s.media[photo.file]?.(s.t),
      h = g.length ? box.h * 0.8 : box.h,
      b = { ...box, h };
    skin.frame?.(x, b);
    if (img) K.cover(x, img, b.x, b.y, b.w, b.h);
    skin.frameOver?.(x, b);
    if (!g.length) return;
    box = { ...box, y: box.y + h + 10, h: box.h - h - 10 };
  }
  const F = (t, w, h, o = {}) =>
    K.fit(t, { font: skin.font, w, h, max: skin.max ?? 220, leading: skin.leading ?? 1.04, upper: skin.upper, ...o });
  const boxes = K.stack(g, box, skin.gap ?? 22, { picture: 3.2, big: 2.6, ...skin.room }),
    left = skin.align === 'left',
    rowSize = Math.min(
      ...g.map((b, i) =>
        ['item', 'row'].includes(b.kind)
          ? F(b.text, box.w * (b.amount ? 0.56 : 0.84), boxes[i].h * 0.9, {
              maxLines: b.amount ? 1 : 2,
              max: skin.itemMax ?? 118,
            }).size
          : 999,
      ),
    );
  g.forEach((b, i) => {
    const k = s.beat(b),
      q = boxes[i];
    if (k < 0) return;
    const scale = pop === 'pop' ? (k === 0 ? 1.16 : k === 1 ? 0.96 : 1) : 1,
      per = skin.perBeat ?? 2,
      lead = pop === 'write' && !(s.i === 0 && b.kind === 'big') ? k * per : 99;
    let budget = pop === 'type' && !(s.i === 0 && b.kind === 'big') ? (k + 1) * per : Infinity; // letters typed so far
    const words = (f, bx, by, o) =>
      K.drawText(x, f, bx, by, {
        bold: skin.bold,
        ...o,
        cb: (w, px, py, li) => {
          if (w.i > lead || budget <= 0) return false;
          const r = o.cb ? o.cb(w, px, py, li) : o.color;
          if (budget < w.text.length) {
            const part = [...w.text].slice(0, budget).join('');
            budget = 0;
            x.fillStyle = r || c.ink;
            K.glyphs(x, part, px, py, f.size);
            return false;
          }
          budget -= w.text.length + 1;
          return r;
        },
      });
    x.save();
    x.translate(q.x + q.w / 2, q.y + q.h / 2);
    x.scale(scale, scale);
    if (skin.wobble) x.rotate((((i * 7 + s.i * 3) % 5) - 2) * skin.wobble);
    skin.paper?.(x, b, q, s);
    const X = -q.w / 2,
      mid = (f) => -f.height / 2;
    if (b.kind === 'picture') {
      const z = Math.floor(Math.min(q.h, q.w)),
        p = s.keep(`pic/${skin.name}/${b.picture}/${z}`, () =>
          skin.picture ? skin.picture(b.picture, z) : K.pictogram(b.picture, z),
        );
      x.drawImage(p, left ? X : -p.width / 2, -p.height / 2);
    } else if (b.amount) {
      const tot = b.kind === 'total',
        f = F(b.text, q.w * 0.55, q.h, { max: rowSize * (tot ? 1.1 : 1), maxLines: 1 }),
        a = F(b.amount, q.w * 0.43, q.h, { font: skin.numberFont ?? skin.font, max: rowSize * (tot ? 1.5 : 1.1), maxLines: 1 });
      if (tot)
        (
          skin.rule ??
          ((xx, x0, y, w) => {
            xx.fillStyle = c.ink;
            xx.fillRect(x0, y, w, 8);
          })
        )(x, X, -q.h / 2 - 6, q.w);
      words(f, X, mid(f), { color: tot ? c.hot : c.ink });
      if (k > 0 || pop === 'cut') words(a, X, mid(a), { align: 'right', w: q.w, color: tot ? c.hot : (c.amount ?? c.ink) });
    } else if (b.n) {
      const f = F(b.text, q.w * 0.83, q.h * 0.94, { max: rowSize, maxLines: 2 }),
        R = Math.min(50, q.h * 0.42, rowSize * 0.62);
      if (skin.bullet) skin.bullet(x, b.n, X + R, 0, R, s);
      else {
        x.fillStyle = c.hot;
        x.font = f.font;
        x.textAlign = 'left';
        x.fillText(b.n + '.', X, f.size * 0.3);
      }
      words(f, X + R * 2 + 30, mid(f), { cb: (o) => (o.hot ? c.hot : c.ink) });
    } else {
      const kind = b.kind,
        minor = kind === 'small' || kind === 'title',
        f = F(
          b.text,
          q.w,
          q.h,
          kind === 'number'
            ? { font: skin.numberFont ?? skin.font, max: skin.numberMax ?? 400, maxLines: 1 }
            : minor
              ? { font: skin.titleFont ?? skin.font, max: skin.minorMax ?? 92, maxLines: 2 }
              : {},
        );
      const col =
        kind === 'number'
          ? (c.number ?? c.hot)
          : kind === 'title'
            ? (c.title ?? c.hot)
            : kind === 'small'
              ? (c.small ?? c.ink)
              : kind === 'yes'
                ? (c.yes ?? c.hot)
                : kind === 'no'
                  ? (c.no ?? c.ink)
                  : c.ink;
      words(f, X, mid(f), { align: left ? 'left' : 'center', w: q.w, cb: (o) => (o.hot ? c.hot : col) });
      if (kind === 'title' && skin.underline)
        skin.underline(x, left ? X : -f.lines[0].width / 2, mid(f) + f.height + 6, f.lines[0].width);
      if (kind === 'no') {
        const y = blocks.find((z) => z.kind === 'yes'),
          kk = y ? s.beat(y) : -1;
        if (kk >= 0)
          f.lines.forEach((l, li) => {
            if (kk < li) return;
            const yy = mid(f) + (li + 0.52) * f.leading,
              x0 = left ? X : -l.width / 2;
            (
              skin.strike ??
              ((xx, a, y0, w) => {
                xx.fillStyle = c.hot;
                xx.fillRect(a - 14, y0 - 8, w + 28, 16);
              })
            )(x, x0, yy, l.width, f.size);
          });
      }
    }
    x.restore();
  });
}

// True while the camera is right on someone's face. Styles leave other things out of these shots.
export const closeUp = (s, face = 1) => Boolean(face && s.shot.talk && s.talking);

// Points the camera for this moment. Draw the world after this, call x.restore(), then draw captions,
// which stay put while the picture cuts in and out.
export function camera(s, face = null, most = 1.14) {
  // `most`: how far to go in on words, less for styles that use the full width
  const { x, shot } = s,
    close = closeUp(s, face),
    z = close ? 1.38 : shot.z > 1.2 ? shot.z : Math.min(shot.z, most),
    cy = close ? face : shot.y;
  x.save();
  if (z > 1) {
    const ty = z < 1.2 ? 780 * (1 - z) : Math.min(0, Math.max(K.H - K.H * z, 800 - cy * z));
    x.translate(540 - 540 * z, ty);
    x.scale(z, z);
  }
}

// The usual caption: a few words, the current one in another colour. Styles pass colours and a backing.
export function drawCaption(s, o = {}) {
  const c = s.caption;
  if (!c) return;
  const { x } = s,
    w = o.w ?? 900,
    y = o.y ?? 1440;
  const f = K.fit(c.words.map((q) => (o.strip ? q.text.replace(/[.,;:]$/, '') : q.text)).join(' '), {
    font: o.font,
    w,
    h: o.h ?? 110,
    max: o.max ?? 82,
    maxLines: o.lines ?? 1,
    upper: o.upper,
    leading: 1.08,
  });
  const wide = Math.max(...f.lines.map((l) => l.width)),
    hidden = (q) => o.reveal && s.real < c.words[q.i].start - 0.06; // not said yet
  x.save();
  x.translate(o.x ?? 540, y);
  if (o.rotate) x.rotate(o.rotate);
  o.back?.(x, wide, f.height, f);
  if (o.outline) {
    x.font = f.font;
    x.lineJoin = 'round';
    x.strokeStyle = o.outline;
    x.lineWidth = o.outlineWidth ?? f.size * 0.24;
    f.lines.forEach((l, li) => {
      let px = -l.width / 2;
      for (const q of l) {
        if (!hidden(q)) x.strokeText(q.text, px, -f.height / 2 + li * f.leading + f.size * 0.8);
        px += q.w + f.space;
      }
    });
  }
  if (o.glow) K.shadow(x, o.glow, 24, 0, 4);
  K.drawText(x, f, -wide / 2, -f.height / 2, {
    align: 'center',
    w: wide,
    bold: o.bold,
    cb: (q) => (hidden(q) ? false : c.words[q.i] === s.wordNow ? (o.hot ?? o.color) : o.color),
  });
  K.noShadow(x);
  x.restore();
}
// A picture with a white edge and an ink outline, like a die-cut sticker.
export function sticker(emoji, z, edge = '#fff', ink = '#20140f', colors = null) {
  z = Math.floor(z - 50);
  const p = colors ? K.inks(K.pictogram(emoji, z), colors) : K.pictogram(emoji, z),
    c = K.make(z + 50, z + 50),
    q = c.getContext('2d'),
    tint = (col) => {
      const t = K.make(z, z),
        w = t.getContext('2d');
      w.drawImage(p, 0, 0);
      w.globalCompositeOperation = 'source-in';
      w.fillStyle = col;
      w.fillRect(0, 0, z, z);
      return t;
    };
  for (const [col, d] of [
    [ink, 20],
    [edge, 12],
  ])
    if (col) {
      const t = tint(col);
      for (let a = 0; a < 6.28; a += 0.26) q.drawImage(t, 25 + Math.cos(a) * d, 25 + Math.sin(a) * d);
    }
  q.drawImage(p, 25, 25);
  return c;
}
