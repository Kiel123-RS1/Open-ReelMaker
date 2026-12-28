import { box } from './_parts.js';

export default {
  name: 'Steam',
  author: 'Kiel',
  about: 'A finger writes in the mist on a window. Drops run down from the letters.',
  fonts: ['GochiHand'],
  words: 4,
  colors: { mist: 'rgba(226,236,240,.78)', night: '#1f3a4d' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'GochiHand', size: 160, max: 760, leading: 1 }),
      W = Math.max(...l.rows.map((r) => r.width)) + 130,
      H = l.rows.length * l.leading + 120,
      done = card.words.map((w) => Math.floor(kit.ramp(t, w.start, Math.max(0.14, (w.end - w.start) * 0.8)) * 8)).join('');
    box(ctx, W, H, 14, colors.night);
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc((kit.rand(card.index, k) - 0.5) * W * 0.86, (kit.rand(card.index, k, 'y') - 0.5) * H * 0.7, 26 + kit.rand(k) * 26, 0, 7);
      ctx.fillStyle = ['rgba(255,190,90,.22)', 'rgba(255,90,80,.2)', 'rgba(255,240,200,.16)'][k % 3];
      ctx.fill();
    }
    const drip = Math.floor(t * 12);
    const mist = kit.layer(`mist${card.index}.${done}.${drip}`, W, H, (g) => {
      g.fillStyle = colors.mist;
      g.beginPath();
      g.roundRect(0, 0, W, H, 14);
      g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.font = `${l.size}px "GochiHand"`;
      g.lineJoin = g.lineCap = 'round';
      l.boxes.forEach((b, i) => {
        const k = +done[i] / 8;
        if (!k) return;
        g.save();
        g.beginPath();
        g.rect(b.x + W / 2 - 10, 0, (b.w + 20) * k, H);
        g.clip();
        g.lineWidth = 9;
        g.strokeText(b.text, b.x + W / 2, b.y + H / 2);
        g.fillText(b.text, b.x + W / 2, b.y + H / 2);
        g.restore();
        if (k === 1) {
          const x = b.x + W / 2 + b.w * (0.2 + 0.6 * kit.rand(b.word.n)),
            y = b.y + H / 2;
          g.lineWidth = 7;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, y + Math.min(150, Math.max(0, (drip / 12 - b.word.end) * 120)));
          g.stroke();
        }
      });
    });
    kit.put(mist, -W / 2, -H / 2);
    ctx.strokeStyle = '#eef2f3';
    ctx.lineWidth = 14;
    box(ctx, W, H, 14);
    ctx.stroke();
  },
};
