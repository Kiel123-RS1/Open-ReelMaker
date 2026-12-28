import { seq } from './_parts.js';

export default {
  name: 'Comic Bubble',
  author: 'Kiel',
  about: 'A speech bubble grows a little fatter with every word it has to hold.',
  fonts: ['Bangers'],
  words: 5,
  colors: { paper: '#ffffff', ink: '#141414' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const said = card.words.filter((w) => kit.said(w, t));
    if (!said.length) return;
    const l = kit.lines(said, { family: 'Bangers', size: 146, max: 610, text: (w) => w.text.toUpperCase(), leading: 1.02 }),
      f = kit.frames(t, said.at(-1).start),
      k = seq(f, [0.93, 1.05, 0.99, 1]),
      W = Math.max(...l.rows.map((r) => r.width)) * 0.62 + 104,
      H = (l.rows.length * l.leading) / 2 + 78;
    ctx.scale(k, k);
    const blob = (g, fill) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, W + g, H + g, 0, 0, 7);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-90 - g, H - 40);
      ctx.quadraticCurveTo(-100 - g, H + 60 + g, -190 - g, H + 96 + g);
      ctx.quadraticCurveTo(-20 + g, H + 80 + g, 20 + g, H - 40);
      ctx.fill();
    };
    blob(11, colors.ink);
    blob(0, colors.paper);
    kit.font('Bangers', l.size);
    l.boxes.forEach((b) => {
      ctx.fillStyle = colors.ink;
      ctx.fillText(b.text, b.x, b.y);
    });
  },
};
