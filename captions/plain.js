export default {
  name: 'Plain',
  author: 'Kiel',
  about: 'White words with a dark edge. The one being said is bright, the rest wait at half strength.',
  fonts: ['Epilogue'],
  words: 5,
  colors: { text: '#ffffff', edge: '#101010' },
  draw(s) {
    const { ctx, card, t, colors, kit } = s;
    const l = kit.lines(card.words, { family: 'Epilogue', size: 104, weight: 800, max: 860 });
    kit.font('Epilogue', l.size, 800);
    l.boxes.forEach((b) => {
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 20;
      ctx.strokeText(b.text, b.x, b.y);
    });
    l.boxes.forEach((b) => {
      ctx.globalAlpha = kit.said(b.word, t) ? 1 : 0.42;
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text, b.x, b.y);
    });
  },
};
