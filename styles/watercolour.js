// Pale washes on rough paper. The colour pools at the edges and the white of the paper does half the work.
import { film, card } from './_film.js';
export default film({
  name: 'watercolour',
  title: 'Watercolour',
  about: 'Pale washes and a thin pencil line on rough paper. Quiet, tender, a bit unfinished. Write it in story shots.',
  goodFor: ['love', 'travel', 'memories', 'nature', 'poetry', 'storytelling'],
  aka: ['watercolour', 'watercolor', 'aquarelle'],
  step: 8,
  music: 'piano',
  voiceStyle: 'calm',
  sounds: { scene: 'page', number: 'none', total: 'bell', yes: 'bell', picture: 'none', item: 'tick' },
  pen: {
    pen: 'watercolour',
    step: 8,
    light: false,
    boil: 3,
    ground: (x) => ((x.fillStyle = '#fffdf6'), x.fillRect(0, 0, 1080, 1920)),
  },
  skin: {
    font: 'SerifItalic',
    bold: 0.02,
    ink: '#3f3440',
    hot: '#b8433a',
    title: '#4a7a86',
    small: '#4a7a86',
    amount: '#4a7a86',
    yes: '#4a7a86',
    enter: 'write',
    card: card('rgba(255,253,246,.93)', 'rgba(110,90,100,.35)', 4, 6),
  },
  after(s, K) {
    const { x } = s;
    // rough paper, and a white border where the tape was
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.drawImage(
      s.keep('tooth', () => K.noise(K.W, K.H, 'cold', { alpha: 60, lo: 150, scale: 3 })),
      0,
      0,
    );
    x.restore();
    x.drawImage(
      s.keep('edge', () => {
        const c = K.make(K.W, K.H),
          q = c.getContext('2d');
        q.fillStyle = '#fffdf6';
        q.fillRect(0, 0, K.W, K.H);
        q.globalCompositeOperation = 'destination-out';
        K.sheet(q, 46, 46, K.W - 92, K.H - 92, K.rng('tape'), { rough: 11, step: 34 });
        q.fill();
        return c;
      }),
      0,
      0,
    );
  },
  words: { font: 'Gloock', max: 80, color: '#fffdf6', hot: '#ffe0a3', outline: '#4a3f4a', outlineWidth: 17 },
});
