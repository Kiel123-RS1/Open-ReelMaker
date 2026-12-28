// Nothing but huge type. The voice's own words fill the screen, a few at a time, and cut on the beat.
const SETS = [
  ['#ff4b1f', '#fff3df', '#1a0f0a'],
  ['#1a0f0a', '#ff4b1f', '#fff3df'],
  ['#fff3df', '#1a0f0a', '#ff4b1f'],
  ['#d7ff3e', '#1a0f0a', '#e1251b'],
];
const FACES = ['ArchivoNarrow', 'Archivo', 'ArchivoWide'];

// Each line is stretched to the full width with whichever cut of the typeface suits its length.
function poster(K, words, box) {
  const text = words.map((w) => ({ ...w, text: w.text.toLocaleUpperCase() }));
  let best = null;
  const cuts = (n) => {
    const all = [];
    for (let m = 0; m < 1 << (n - 1); m++) {
      const l = [[]];
      for (let i = 0; i < n; i++) {
        l.at(-1).push(i);
        if (i < n - 1 && (m >> i) & 1) l.push([]);
      }
      if (l.length <= 5) all.push(l);
    }
    return all;
  };
  for (const split of cuts(Math.min(text.length, 8))) {
    const lines = split.map((ids) => {
      const str = ids.map((i) => text[i].text).join(' ');
      let pick = null;
      for (const f of FACES) {
        const w = K.textWidth(str, `100px "${f}"`),
          size = (box.w / w) * 100,
          h = size * 0.74;
        if (!pick || Math.abs(h - box.h / split.length) < Math.abs(pick.h - box.h / split.length))
          pick = { f, size, h, str, ids };
      }
      return pick;
    });
    const gap = 22,
      tot = lines.reduce((a, l) => a + l.h, 0) + gap * (lines.length - 1),
      k = Math.min(1, box.h / tot),
      score = Math.abs(1 - tot / box.h) + (1 - k) * 2;
    if (!best || score < best.score) best = { lines, tot, k, gap, score };
  }
  return { ...best, text };
}

export default {
  name: 'loud',
  title: 'Loud type',
  about: 'Full-screen words that cut on the voice. Fast, blunt, no pictures needed.',
  goodFor: ['motivation', 'tips', 'opinions', 'fitness', 'marketing'],
  aka: ['big type', 'typography', 'kinetic text', 'motion graphics'],
  voiceStyle: 'hyped',
  ownCaptions: true, // the words are the picture
  step: 30,
  music: 'drums',
  alwaysCaption: true,
  sounds: { scene: 'click', number: 'thud', item: 'click', total: 'thud', yes: 'thud', cross: 'click' },

  draw(s, K) {
    const { x } = s,
      chunk = s.scene.chunks.findLast((c, i) => s.real >= (i ? c.start - 0.05 : 0));
    // a number, a list or your own photo takes over the screen when it lands; otherwise it's the spoken words
    const landed = s.blocks
      .filter((b) => ['number', 'item', 'row', 'total', 'no', 'yes', 'photo'].includes(b.kind) && s.t >= b.at)
      .at(-1);
    const n = s.i * 3 + (landed && landed.kind !== 'photo' ? s.blocks.indexOf(landed) : s.scene.chunks.indexOf(chunk)),
      [bg, fg, hot] = SETS[(n * 5 + s.i) % SETS.length];
    x.fillStyle = bg;
    x.fillRect(0, 0, s.W, s.H);
    const area = { x: 64, y: 300, w: 952, h: 1080 };
    if (landed?.kind === 'photo') {
      const img = s.media[landed.file]?.(s.t);
      if (img) K.cover(x, img, 0, 0, s.W, s.H);
      x.fillStyle = 'rgba(0,0,0,.35)';
      x.fillRect(0, 0, s.W, s.H);
      if (chunk)
        this.words(
          s,
          K,
          chunk.words.map((w) => ({ text: w.text })),
          { ...area, y: 900, h: 420 },
          '#fff',
          '#d7ff3e',
          chunk,
        );
      return;
    }
    if (landed && ['item', 'row', 'total'].includes(landed.kind)) {
      const all = s.blocks.filter((b) => ['item', 'row', 'total'].includes(b.kind)),
        at = all.indexOf(landed),
        k = s.beat(landed);
      if (k < 14 && landed.kind !== 'total') {
        const f = K.textWidth(String(at + 1), '100px "ArchivoWide"');
        x.font = `${landed.n ? 640 : 10}px "ArchivoWide"`;
        if (landed.n) {
          x.fillStyle = hot;
          x.fillText(String(landed.n), 50, 1330);
        }
        this.words(
          s,
          K,
          K.parseWords(landed.text + (landed.amount ? ' ' + landed.amount : '')),
          { ...area, h: landed.n ? 460 : 900 },
          fg,
          landed.n ? fg : hot,
        );
        return;
      }
      const rows = K.stack(all, { ...area, y: 330, h: 1000 }, 26); // then the whole list, so far
      all.forEach((b, i) => {
        if (i > at) return;
        const q = rows[i],
          sz = K.fit(b.text, {
            font: 'ArchivoNarrow',
            w: b.amount ? q.w * 0.54 : q.w - 130,
            h: q.h - 20,
            max: 170,
            maxLines: b.amount ? 1 : 2,
            upper: true,
            leading: 0.95,
          }),
          c = b.kind === 'total' ? hot : fg;
        x.fillStyle = fg;
        x.fillRect(q.x, q.y - 14, q.w, 7);
        if (b.n) {
          x.font = '110px "ArchivoNarrow"';
          x.fillStyle = hot;
          x.fillText(String(b.n), q.x, q.y + q.h / 2 + 38);
        }
        K.drawText(x, sz, q.x + (b.n ? 130 : 0), q.y + (q.h - sz.height) / 2 - 4, { color: c });
        if (b.amount) {
          const a = K.fit(b.amount, { font: 'ArchivoNarrow', w: q.w * 0.44, h: q.h - 20, max: 190, maxLines: 1 });
          K.drawText(x, a, q.x, q.y + (q.h - a.height) / 2 - 4, { align: 'right', w: q.w, color: c });
        }
      });
      return;
    }
    if (landed?.kind === 'number') {
      const cap = s.blocks.find((b) => b.kind === 'small');
      this.words(
        s,
        K,
        [{ text: landed.text.replace('₱', '₱'), hot: true }, ...(cap && s.t >= cap.at ? K.parseWords(cap.text) : [])],
        area,
        fg,
        hot,
      );
      return;
    }
    if (landed?.kind === 'no') {
      this.words(s, K, K.parseWords(landed.text), area, fg, fg);
      x.save();
      x.translate(540, 840);
      x.rotate(-0.32);
      x.fillStyle = hot;
      if (s.beat(landed) > 16) x.fillRect(-620, -46, 1240, 92);
      x.restore();
      return;
    }
    if (landed?.kind === 'yes') {
      this.words(s, K, K.parseWords(landed.text), area, fg, hot);
      return;
    }
    if (!chunk) return;
    const key = new Set(
      s.blocks.flatMap((b) =>
        K.parseWords(b.text)
          .filter((w) => w.hot)
          .map((w) => w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')),
      ),
    );
    this.words(
      s,
      K,
      chunk.words.map((w) => ({ text: w.text, hot: key.has(w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) })),
      area,
      fg,
      hot,
      chunk,
    );
  },

  words(s, K, words, box, fg, hot, chunk) {
    const { x } = s,
      p = poster(K, words.length > 8 ? words.slice(0, 8) : words, box);
    x.textBaseline = 'alphabetic';
    x.textAlign = 'left';
    let y = box.y + (box.h - p.tot * p.k - 0) / 2;
    for (const l of p.lines) {
      const size = l.size * p.k;
      x.font = `${size}px "${l.f}"`;
      let px = box.x;
      y += l.h * p.k;
      const sp = K.textWidth(' ', x.font);
      for (const i of l.ids) {
        const w = p.text[i];
        const said = !chunk || s.real >= chunk.words[i].start - 0.06;
        if (said) {
          x.fillStyle = w.hot ? hot : fg;
          K.glyphs(x, w.text, px, y, size);
        }
        px += x.measureText(w.text).width + sp;
      }
      y += p.gap * p.k;
    }
  },
};
