// The same moment in two or three panes, each framed differently. Panes slide against each other on every phrase.
import { clip, bars } from './_clip.js';
export default clip({
  name: 'split-screen',
  title: 'Split screen',
  about: 'Your clip in two or three panes at once, each framed its own way, sliding on every phrase.',
  goodFor: ['fashion', 'reviews', 'comparisons', 'dance', 'sports', 'products'],
  aka: ['split screen', 'panes', 'multi view'],
  voiceStyle: 'friend',
  music: 'garage',
  captionAt: { y: 960, size: 0.8 },
  sounds: { scene: 'click', number: 'thud', item: 'click', total: 'click', yes: 'click' },
  words: {
    font: 'ArchivoNarrow',
    y: 960,
    w: 940,
    h: 150,
    max: 118,
    upper: true,
    color: '#111',
    hot: '#e4002b',
    back: (x, w, h) => ((x.fillStyle = '#fff'), x.fillRect(-w / 2 - 36, -h / 2 - 20, w + 72, h + 40)),
  },
  edit({ s, x, clip, grade, words, n, beat }) {
    x.fillStyle = '#fff';
    x.fillRect(0, 0, s.W, s.H);
    const kind = s.i % 3,
      slide = beat([150, 62, 14, -6, 0]),
      z = [1, 1.6, 1.25][n % 3];
    if (kind === 0) {
      clip(0, 0, s.W, 952, { zoom: z, px: slide });
      clip(0, 968, s.W, 952, { zoom: z * 1.7, px: -slide, py: 60 });
    } else if (kind === 1) {
      for (const i of [0, 1, 2])
        clip(i * 365, 0, 350, s.H, { zoom: [1.1, 1.5, 1.9][(i + n) % 3], py: (i % 2 ? -1 : 1) * slide * 2, px: [70, 0, -70][i] });
    } else {
      clip(0, 0, 700, 1140, { zoom: z, py: slide });
      clip(716, 0, 364, 560, { zoom: 2.3, py: -slide });
      clip(716, 576, 364, 564, { zoom: 1.7, px: slide });
      clip(0, 1156, s.W, 764, { zoom: 1.2, px: -slide });
    }
    grade([['soft-light', '#ffffff', 0.12]]);
    words(
      { x: 110, y: 250, w: 760, h: 560 },
      {
        font: 'Archivo',
        numberFont: 'ArchivoNarrow',
        ink: '#111',
        hot: '#e4002b',
        align: 'left',
        enter: 'cut',
        max: 110,
        itemMax: 70,
        numberMax: 280,
        gap: 18,
        ...bars('#fff', { pad: 24, round: 0 }),
      },
    );
  },
});
