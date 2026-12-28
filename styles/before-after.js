// The dull version and the good version share the screen. A line wipes across on the word that changes things.
import { clip, bars } from './_clip.js';
export default clip({
  name: 'before-after',
  title: 'Before and after',
  about: 'Your clip shown twice, dull and then graded, with a line wiping across it. Made for makeovers and results.',
  goodFor: ['makeovers', 'editing', 'cleaning', 'beauty', 'renovation', 'fitness'],
  aka: ['before after', 'before and after', 'transformation', 'wipe'],
  voiceStyle: 'hyped',
  music: 'plucks',
  captionAt: { y: 1420, size: 0.8 },
  sounds: { scene: 'none', number: 'wipe', item: 'wipe', total: 'wipe', yes: 'wipe', no: 'none' },
  words: {
    font: 'ArchivoWide',
    y: 1440,
    w: 920,
    lines: 2,
    h: 200,
    max: 84,
    color: '#fff',
    hot: '#ffd84a',
    outline: '#15171c',
    outlineWidth: 18,
  },
  edit({ s, x, K, clip, grade, fade, words, text }) {
    const good =
        s.blocks.find((b) => ['yes', 'number', 'total'].includes(b.kind)) ?? s.blocks.filter((b) => b.kind === 'item').at(-1),
      at = good?.at ?? s.d * 0.4,
      k = K.clamp((s.t - at) / 0.55),
      e = 1 - (1 - k) ** 3,
      idle = 0.16 + 0.05 * Math.sin(s.t * 1.8),
      line = s.W * K.mix(idle, 0.94, e);
    clip(0, 0, s.W, s.H, { zoom: 1.05 });
    grade([
      ['saturation', '#808080', 0.72],
      ['multiply', '#9aa0a2', 0.7],
    ]);
    x.save();
    x.beginPath();
    x.rect(0, 0, line, s.H);
    x.clip();
    clip(0, 0, s.W, s.H, { zoom: 1.05 });
    grade([
      ['overlay', '#ffcf9a', 0.3],
      ['soft-light', '#ffffff', 0.3],
    ]);
    x.restore();
    fade(0.4, 0.55);
    x.fillStyle = '#fff';
    x.fillRect(line - 5, 0, 10, s.H);
    x.beginPath();
    x.arc(line, 960, 46, 0, 7);
    x.fill();
    x.fillStyle = '#15171c';
    for (const d of [-1, 1]) {
      x.beginPath();
      x.moveTo(line + d * 30, 960);
      x.lineTo(line + d * 12, 942);
      x.lineTo(line + d * 12, 978);
      x.fill();
    }
    if (line < 700) text('BEFORE', 1000, 1250, '46px "ArchivoWide"', 'rgba(255,255,255,.9)', 'right');
    if (line > 420) text('AFTER', 80, 1250, '46px "ArchivoWide"', '#ffd84a');
    words(
      { x: 90, y: 250, w: 900, h: 560 },
      {
        font: 'ArchivoWide',
        ink: '#15171c',
        hot: '#d8361f',
        align: 'left',
        enter: 'pop',
        max: 110,
        itemMax: 62,
        minorMax: 54,
        numberMax: 210,
        gap: 16,
        ...bars((b) => (b.kind === 'yes' || b.kind === 'number' ? '#ffd84a' : '#fff'), { round: 8 }),
      },
    );
  },
});
