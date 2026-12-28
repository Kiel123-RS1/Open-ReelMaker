// Hands and pans: a big step number, tags that point at things, and a strip of kitchen paper along the bottom.
import { clip } from './_clip.js';
export default clip({
  name: 'cook-along',
  title: 'Cook-along',
  about: 'Your cooking clips with big step numbers, ingredient tags and captions on a strip of baking paper.',
  goodFor: ['food', 'recipes', 'baking', 'drinks', 'home cooking', 'restaurants'],
  aka: ['cooking video', 'cook along', 'recipe video', 'food edit'],
  voiceStyle: 'friend',
  music: 'cafe',
  captionAt: { y: 1560, size: 0.7 },
  sounds: { scene: 'plate', number: 'plate', item: 'pop', total: 'bell', yes: 'bell' },
  words: { font: 'LilitaOne', y: 1570, w: 880, lines: 2, h: 170, max: 84, color: '#4a2a1a', hot: '#d1432a' },
  edit({ s, x, K, clip, grade, words, n, beat }) {
    clip(0, 0, s.W, 1500, { zoom: [1.02, 1.28, 1.12][n % 3] * beat([1.03, 1.01, 1]), py: 40 });
    grade(
      [
        ['soft-light', '#ffd9a0', 0.4],
        ['overlay', '#ffffff', 0.08],
      ],
      [0, 0, s.W, 1500],
    );
    const paper = s.keep('paper', () => {
      const c = K.make(s.W, 560),
        q = c.getContext('2d');
      K.shadow(q, 'rgba(50,25,10,.5)', 26, 0, -8);
      q.fillStyle = '#f6e6c8';
      K.sheet(q, -30, 46, s.W + 60, 560, K.rng('kp'), { rough: 6, torn: ['top'] });
      q.fill();
      K.noShadow(q);
      q.save();
      q.clip();
      q.drawImage(K.noise(s.W, 560, 'kp', { alpha: 26, lo: 90 }), 0, 0);
      q.restore();
      return c;
    });
    x.drawImage(paper, 0, 1390);
    const step = s.scenes.slice(0, s.i).filter((q) => q.type !== 'hook').length + 1;
    if (s.i && !s.last) {
      const k = [1.3, 0.94, 1.03, 1][Math.min(3, Math.floor(s.t * 30))];
      x.save();
      x.translate(170, 330);
      x.rotate(-0.08);
      x.scale(k, k);
      K.shadow(x, 'rgba(50,25,10,.4)', 18, 0, 8);
      x.fillStyle = '#d1432a';
      x.beginPath();
      x.arc(0, 0, 104, 0, 7);
      x.fill();
      K.noShadow(x);
      x.fillStyle = '#fff3dc';
      x.textAlign = 'center';
      x.font = '34px "LilitaOne"';
      x.fillText('STEP', 0, -42);
      x.font = '128px "LilitaOne"';
      x.fillText(step, 0, 66);
      x.textAlign = 'left';
      x.restore();
    }
    const skin = {
      font: 'LilitaOne',
      ink: '#4a2a1a',
      hot: '#d1432a',
      number: '#d1432a',
      align: 'left',
      enter: 'pop',
      max: 140,
      itemMax: 72,
      minorMax: 62,
      numberMax: 230,
      gap: 20,
      bullet: (q, i, cx, cy, r) => ((q.fillStyle = '#2f7d4f'), q.beginPath(), q.arc(cx, cy, r * 0.5, 0, 7), q.fill()),
      paper: (q, b, r) => (
        (q.fillStyle = '#fff8e8'),
        q.beginPath(),
        q.roundRect(-r.w / 2 - 24, -r.h / 2 + 2, r.w + 48, r.h - 4, 40),
        q.fill()
      ),
    };
    words(s.i && !s.last ? { x: 330, y: 240, w: 640, h: 480 } : { x: 110, y: 240, w: 860, h: 420 }, skin);
  },
});
