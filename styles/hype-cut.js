// A cut on every phrase: hard zooms, a white flash, a shake that dies in five frames, and one huge word.
import { clip, lift } from './_clip.js';
const HOT = ['#fff04a', '#ff3d5a', '#4affd4'];
export default clip({
  name: 'hype-cut',
  title: 'Hype cut',
  about: 'Your clips cut hard on every phrase, with zoom punches, flashes, shakes and giant words.',
  goodFor: ['sports', 'cars', 'gaming', 'fitness', 'events', 'trailers'],
  aka: ['hype', 'montage', 'hype edit', 'fast cuts'],
  voiceStyle: 'hyped',
  music: 'drums',
  captionAt: { y: 1130, size: 1 },
  sounds: { scene: 'slap', number: 'thud', item: 'thud', total: 'thud', yes: 'thud' },
  words: (T) => ({
    font: 'Anton',
    y: 1160,
    w: 980,
    h: 420,
    lines: 2,
    max: 210,
    upper: true,
    color: '#fff',
    hot: HOT[T.n % 3],
    reveal: true,
    outline: '#0b0b0d',
    outlineWidth: 22,
    rotate: [-0.035, 0.02, 0][T.n % 3],
  }),
  edit({ s, x, clip, grade, fade, words, n, f, beat }) {
    const turn = (n + s.i) % 5,
      shake = beat([26, -20, 13, -8, 4, 0]),
      punch = beat([1.42, 1.2, 1.08, 1.02, 1.0]);
    const at = {
      zoom: punch * [1.05, 1.5, 1.18, 1.85, 1.3][turn],
      px: shake + [0, 90, -60, 0, 130][turn],
      py: shake * 0.6 + [0, -60, 40, -170, 60][turn],
      turn: [0, 0.05, 0, -0.04, 0][turn],
    };
    clip(0, 0, s.W, s.H, at);
    if (f < 3) {
      // the red and the blue part of the picture arrive a frame apart
      x.save();
      x.globalCompositeOperation = 'screen';
      x.globalAlpha = 0.5;
      clip(0, 0, s.W, s.H, { ...at, px: at.px + 26 });
      x.restore();
    }
    grade([
      ['overlay', '#1a2a4a', 0.4],
      ['soft-light', '#ffffff', 0.15],
    ]);
    fade(0.6, 0.6);
    if (f < 2) grade([['source-over', '#ffffff', f ? 0.35 : 0.8]]);
    for (const y of [0, s.H - 118]) ((x.fillStyle = '#0b0b0d'), x.fillRect(0, y, s.W, 118));
    words(
      { x: 80, y: 270, w: 920, h: 480 },
      {
        font: 'Anton',
        ink: '#fff',
        hot: HOT[s.i % 3],
        number: HOT[s.i % 3],
        ...lift(),
        upper: true,
        enter: 'cut',
        align: 'left',
        itemMax: 110,
        max: 190,
        numberMax: 440,
      },
      (b) => b.kind !== 'big',
    );
  },
});
