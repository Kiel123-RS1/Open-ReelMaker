// A wide clip made tall: the talk in a card in the middle, its own blur behind, the title above and big words below.
import { clip } from './_clip.js';
export default clip({
  name: 'podcast-clip',
  title: 'Podcast clip',
  about: 'A wide clip made tall: the video in a card, a blurred copy behind it, a title on top and big captions underneath.',
  goodFor: ['podcast', 'interviews', 'streams', 'webinars', 'opinions', 'news'],
  aka: ['podcast clip', 'clip channel', 'stream clip'],
  voiceStyle: 'podcast',
  captionAt: { y: 1420, size: 0.9 },
  words: {
    font: 'Archivo',
    y: 1430,
    w: 940,
    lines: 2,
    h: 270,
    max: 116,
    upper: true,
    color: '#fff',
    hot: '#8dff4f',
    reveal: true,
    outline: '#000',
    outlineWidth: 18,
  },
  edit({ s, x, K, clip, words, n, beat }) {
    // the blur is made from a tiny copy, which costs almost nothing
    const small = s.keep('tiny', () => K.make(54, 96)),
      q = small.getContext('2d');
    clip(0, 0, s.W, s.H, { zoom: 1.3 });
    q.drawImage(x.canvas, 0, 0, 54, 96);
    x.imageSmoothingQuality = 'high';
    x.drawImage(small, 0, 0, s.W, s.H);
    x.fillStyle = 'rgba(8,10,14,.62)';
    x.fillRect(0, 0, s.W, s.H);
    const y = 610 + beat([10, 0]);
    K.shadow(x, 'rgba(0,0,0,.6)', 50, 0, 24);
    x.fillStyle = '#000';
    x.beginPath();
    x.roundRect(50, y, 980, 640, 36);
    x.fill();
    K.noShadow(x);
    clip(50, y, 980, 640, { round: 36, zoom: [1, 1.22, 1.1][n % 3], py: 80 });
    // a level meter that follows the voice
    const loud = s.scene.loud ?? [];
    for (let i = 0; i < 27; i++) {
      const v = loud[Math.max(0, Math.floor(s.t * 30) - (26 - i))] ?? 0,
        h = 8 + v * 70;
      x.fillStyle = i > 23 ? '#8dff4f' : 'rgba(255,255,255,.6)';
      x.fillRect(540 - 27 * 9 + i * 18, 1610 - h / 2, 9, h);
    }
    words(
      { x: 80, y: 230, w: 920, h: 340 },
      { font: 'Archivo', ink: '#fff', hot: '#8dff4f', enter: 'pop', max: 112, itemMax: 74, minorMax: 60, numberMax: 300, gap: 8 },
    );
  },
});
