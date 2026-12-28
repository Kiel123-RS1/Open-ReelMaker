// Slow pushes, faded colour, a name in the corner and room to breathe. Facts get a black page of their own.
import { clip, lift } from './_clip.js';
export default clip({
  name: 'documentary',
  title: 'Documentary cut',
  about: 'Your clips with slow pushes, faded colour, quiet serif captions and black title cards for facts.',
  goodFor: ['documentary', 'interviews', 'history', 'charity', 'people', 'storytelling'],
  aka: ['documentary', 'docu', 'doc style'],
  voiceStyle: 'documentary',
  music: 'hum',
  captionAt: { y: 1400, size: 0.72 },
  sounds: { scene: 'none', number: 'thud', item: 'none', total: 'none', yes: 'none' },
  words: {
    font: 'SerifItalic',
    y: 1430,
    w: 860,
    lines: 2,
    h: 170,
    max: 72,
    color: '#f4efe6',
    hot: '#f4efe6',
    glow: 'rgba(0,0,0,.9)',
  },
  edit({ s, x, K, clip, grade, fade, grain, words, text, go }) {
    const fact = s.blocks.find((b) => b.kind === 'number'),
      card = fact && s.t >= fact.at;
    if (card) {
      x.fillStyle = '#0d0c0b';
      x.fillRect(0, 0, s.W, s.H);
    } else {
      clip(0, 0, s.W, s.H, { zoom: 1.04 + go * 0.09, px: (s.i % 2 ? 1 : -1) * go * 26 });
      grade([
        ['saturation', '#808080', 0.42],
        ['soft-light', '#e8cfa0', 0.35],
        ['multiply', '#d9d2c8', 0.5],
      ]);
      fade(0.72, 0.8);
    }
    grain(34);
    words(
      { x: 110, y: card ? 560 : 300, w: 860, h: card ? 560 : 560 },
      {
        ...lift(),
        font: 'SerifItalic',
        numberFont: 'Gloock',
        titleFont: 'Inter',
        ink: '#f4efe6',
        hot: '#e7c27d',
        title: '#e7c27d',
        small: '#cfc7ba',
        align: 'left',
        enter: 'write',
        perBeat: 0.3,
        max: 120,
        itemMax: 72,
        minorMax: 46,
        numberMax: 300,
        strike: (q, a, y, w) => q.fillRect(a, y, w, 4),
      },
    );
    if (!card && s.i === 0 && s.handle) {
      const k = K.clamp((s.t - 0.5) / 0.35);
      x.fillStyle = '#e7c27d';
      x.fillRect(110, 1560, 6, 92 * k);
      if (k === 1) {
        text(s.handle, 138, 1600, '500 42px "Inter"', '#f4efe6');
        text(s.reel.title ?? '', 138, 1646, '32px "Inter"', '#cfc7ba');
      }
    }
  },
});
