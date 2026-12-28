// Drawn on a dark wall in chalk. Rubbed out and drawn again eight times a second, so the lines never sit still.
import { film, card } from './_film.js';
export default film({
  name: 'chalk-story',
  title: 'Chalk on the wall',
  about: 'A story drawn in chalk on a dark wall, with smudges and dust. School-day, homemade, honest. Write it in story shots.',
  goodFor: ['school', 'childhood', 'teaching', 'storytelling', 'history', 'poetry'],
  aka: ['chalk drawing', 'chalk animation', 'chalk story'],
  step: 8,
  music: 'cafe',
  voiceStyle: 'teacher',
  sounds: { scene: 'wipe', number: 'chalk', total: 'chalk', yes: 'chalk', picture: 'chalk', item: 'chalk', no: 'chalk' },
  pen: {
    pen: 'chalkline',
    step: 8,
    hold: true,
    boil: 8,
    light: false,
    ground: (x) => ((x.fillStyle = '#24332f'), x.fillRect(0, 0, 1080, 1920)),
  },
  skin: {
    font: 'CabinSketch',
    ink: '#f6f4ea',
    hot: '#ffd86b',
    title: '#9fe0d0',
    small: '#9fe0d0',
    amount: '#9fe0d0',
    yes: '#9fe0d0',
    enter: 'write',
    card: card('rgba(28,42,38,.94)', 'rgba(246,244,234,.8)', 6),
  },
  after(s, K) {
    const { x } = s;
    x.save();
    x.globalCompositeOperation = 'screen';
    x.drawImage(
      s.keep('smudge', () => {
        const c = K.make(K.W / 4, K.H / 4),
          q = c.getContext('2d'),
          r = K.rng('smudge');
        q.filter = 'blur(9px)';
        for (let i = 0; i < 16; i++) {
          q.fillStyle = `rgba(200,215,205,${r() * 0.13})`;
          q.beginPath();
          q.ellipse(r() * 270, r() * 480, 30 + r() * 70, 9 + r() * 22, (r() - 0.5) * 1.4, 0, 7);
          q.fill();
        }
        return c;
      }),
      0,
      0,
      K.W,
      K.H,
    );
    x.restore();
    const r = K.rng('dust' + Math.floor(s.time * 8));
    x.fillStyle = 'rgba(246,244,234,.35)';
    for (let i = 0; i < 40; i++) x.fillRect(r() * 1080, r() * 1920, 2 + r() * 3, 2 + r() * 3);
  },
  words: { font: 'CabinSketch', max: 96, color: '#f9f7ee', hot: '#ffd86b', outline: '#1b2824', outlineWidth: 20 },
});
