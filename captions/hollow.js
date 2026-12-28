import { loud } from './_parts.js';

export default {
  name: 'Hollow',
  author: 'Kiel',
  about: 'Outlined letters fill up from the bottom, like a glass, while each word is said.',
  fonts: ['Anton'],
  words: 3,
  colors: { text: '#ffffff', line: '#ffffff', edge: '#101418' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Anton', size: 176, max: 880, text: loud, leading: 1.14 });
    kit.font('Anton', l.size);
    l.boxes.forEach((b) => {
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = l.size * 0.14;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = colors.edge;
      ctx.fillText(b.text, b.x, b.y);
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = l.size * 0.034;
      ctx.strokeText(b.text, b.x, b.y);
      const k = kit.ramp(t, b.word.start, Math.max(0.16, (b.word.end - b.word.start) * 0.8)),
        top = b.y + 12 - (l.size * 0.98 + 12) * k;
      if (!k) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(b.x - 10, b.y + 40);
      for (let i = 0; i <= 12; i++) ctx.lineTo(b.x - 10 + ((b.w + 20) * i) / 12, top + (k < 1 ? Math.sin(i * 1.3 + t * 16) * 9 : -20));
      ctx.lineTo(b.x + b.w + 10, b.y + 40);
      ctx.clip();
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    });
  },
};
