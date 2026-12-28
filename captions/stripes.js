export default {
  name: 'Stripes',
  author: 'Kiel',
  about: 'Four flat bands of colour slide through the letters while they are being said.',
  fonts: ['Shrikhand'],
  words: 3,
  colors: { a: '#ff5d3b', b: '#ffb52e', c: '#fff1c9', d: '#1b9e8a', edge: '#251a14' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Shrikhand', size: 160, max: 830, leading: 1.2 }),
      bands = [colors.a, colors.b, colors.c, colors.d];
    kit.font('Shrikhand', l.size);
    l.boxes.forEach((b) => {
      const f = kit.frames(t, b.word.start);
      if (f < 0) return;
      const move = Math.max(0, 1 - (t - b.word.start) / 0.5) * 170 + b.word.n * 22;
      const g = kit.layer(`st${card.index}.${b.word.i}.${Math.round(move)}${bands}`, b.w + 90, l.size * 1.5, (q) => {
        q.font = `${l.size}px "Shrikhand"`;
        q.fillText(b.text, 40, l.size * 1.1);
        q.globalCompositeOperation = 'source-atop';
        const h = l.size * 0.27;
        for (let k = -8; k < 14; k++) {
          q.fillStyle = bands[(k + 40) % 4];
          q.beginPath();
          const y = k * h + (move % (h * 4));
          q.moveTo(0, y + 26);
          q.lineTo(b.w + 90, y - 26);
          q.lineTo(b.w + 90, y - 26 + h + 1);
          q.lineTo(0, y + 26 + h + 1);
          q.fill();
        }
      });
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 26;
      ctx.strokeText(b.text, b.x, b.y);
      kit.put(g, b.x - 40, b.y - l.size * 1.1);
    });
  },
};
