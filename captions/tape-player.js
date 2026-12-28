import { loud, box } from './_parts.js';

export default {
  name: 'Tape Player',
  author: 'Kiel',
  about: 'Video-recorder letters with colour bleeding sideways and a band of noise rolling through.',
  fonts: ['VT323'],
  words: 5,
  colors: { text: '#f3f6ff', back: 'rgba(16,24,120,.8)' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'VT323', size: 156, max: 800, text: loud, align: 'left', leading: 0.92 }),
      W = 890,
      H = l.rows.length * l.leading + 130,
      jump = Math.floor(t * 15);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-W / 2, -H / 2, W, H);
    ctx.clip();
    box(ctx, W, H, 0, colors.back);
    kit.font('VT323', 70);
    ctx.fillStyle = colors.text;
    ctx.fillText('PLAY', -W / 2 + 40, -H / 2 + 66);
    ctx.beginPath();
    [[178, -58], [178, -20], [212, -39]].forEach(([x, y]) => ctx.lineTo(-W / 2 + x, -H / 2 + 84 + y));
    ctx.fill();
    const clock = `0:${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    ctx.fillText(clock, W / 2 - 40 - kit.width(clock), -H / 2 + 66);
    kit.font('VT323', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      const slip = f < 3 ? (kit.rand(b.word.n, jump) - 0.5) * 60 : (kit.rand(b.line, jump) - 0.5) * 3;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,40,70,.6)';
      ctx.fillText(b.text, b.x + slip - 6, b.y + 34);
      ctx.fillStyle = 'rgba(30,200,255,.6)';
      ctx.fillText(b.text, b.x + slip + 7, b.y + 34);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text, b.x + slip, b.y + 34);
    });
    const y = -H / 2 + ((t * 190 + card.index * 80) % (H + 80)) - 40;
    for (let k = 0; k < 26; k++) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + kit.rand(jump, k) * 0.5})`;
      ctx.fillRect(-W / 2 + kit.rand(jump, k, 'x') * W, y + kit.rand(jump, k, 'y') * 34, 20 + kit.rand(jump, k, 'w') * 110, 4);
    }
    for (let q = -H / 2; q < H / 2; q += 9) box(ctx, W, 3, 0, 'rgba(0,0,0,.16)', -W / 2, q);
    ctx.restore();
  },
};
