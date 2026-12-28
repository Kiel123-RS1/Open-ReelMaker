import { bare, loud, seq, put } from './_parts.js';

export default {
  name: 'Big Little',
  author: 'Kiel',
  about: 'The longest word is set huge and the others tuck in small around it.',
  fonts: ['Crimson Text', 'Anton'],
  words: 4,
  colors: { text: '#fff8e6', big: '#ffe14d', edge: '#15120c' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const key = [...card.words].sort((a, b) => bare(b).length - bare(a).length)[0].i,
      say = loud(card.words[key]),
      size = kit.fit(say, 'Anton', 840, 270),
      f = kit.frames(t, card.words[key].start);
    if (f >= 0) {
      const k = seq(f, [1.24, 1.07, 0.98, 1]);
      ctx.save();
      ctx.scale(k, k);
      kit.font('Anton', size);
      put(ctx, say, size * 1.18, { fill: colors.big, edge: colors.edge, width: 24 });
      ctx.restore();
    }
    const small = (list, y) => {
      if (!list.length) return;
      kit.font('Crimson Text', 98);
      const text = list.map((w) => w.text).join(' '),
        all = kit.width(text),
        done = kit.width(list.filter((w) => kit.said(w, t)).map((w) => w.text).join(' ')),
        z = Math.min(1, 860 / all);
      ctx.save();
      ctx.scale(z, z);
      ctx.beginPath();
      ctx.rect(-all / 2 - 20, y / z - 120, done ? done + 28 : 0, 200);
      ctx.clip();
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 16;
      ctx.strokeText(text, -all / 2, y / z);
      ctx.fillStyle = colors.text;
      ctx.fillText(text, -all / 2, y / z);
      ctx.restore();
    };
    small(card.words.slice(0, key), -size * 0.6);
    small(card.words.slice(key + 1), size * 0.6 + 84);
  },
};
