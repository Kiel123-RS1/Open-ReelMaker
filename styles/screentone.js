// A black-and-white comic: solid blacks, grey dots, and lines that rush at whoever is talking.
import { film, card } from './_film.js';
import { screentone } from '../src/draw/filters.js';
export default film({
  name: 'screentone',
  title: 'Black-and-white comic',
  about: 'Solid black, white and grey dots, with speed lines on the big moments. Dramatic and fast. Write it in story shots.',
  goodFor: ['drama', 'action', 'sports', 'comedy', 'school', 'storytelling'],
  aka: ['manga', 'black and white', 'screentone', 'comic story'],
  step: 12,
  music: 'drums',
  voiceStyle: 'hyped',
  sounds: { scene: 'slap', number: 'thud', total: 'thud', yes: 'thud', picture: 'slap', item: 'pen', no: 'slap' },
  pen: { pen: 'ink', step: 12, hold: true, light: false },
  skin: {
    font: 'Bangers',
    ink: '#0f0f12',
    hot: '#0f0f12',
    title: '#0f0f12',
    small: '#0f0f12',
    enter: 'pop',
    card: card('#ffffff', '#0f0f12', 12),
  },
  after(s, K) {
    const { x } = s,
      shot = s.blocks.find((b) => b.kind === 'shot')?.shot,
      hit = shot?.then ? s.real - (shot.thenAt ?? s.d * 0.45) : -1;
    screentone(x, { cell: 11, dark: 0.33, mid: 0.66 });
    if (hit > 0 && hit < 0.6) {
      const r = K.rng('rush' + Math.floor(s.time * 12));
      x.fillStyle = '#0f0f12';
      for (let i = 0; i < 70; i++) {
        const a = r() * 6.28,
          far = 620 + r() * 260,
          w = 0.006 + r() * 0.018;
        x.beginPath();
        x.moveTo(540 + Math.cos(a) * far, 820 + Math.sin(a) * far);
        x.lineTo(540 + Math.cos(a - w) * 1500, 820 + Math.sin(a - w) * 1500);
        x.lineTo(540 + Math.cos(a + w) * 1500, 820 + Math.sin(a + w) * 1500);
        x.fill();
      }
    }
    x.strokeStyle = '#fff';
    x.lineWidth = 40;
    x.strokeRect(20, 20, s.W - 40, s.H - 40);
    x.strokeStyle = '#0f0f12';
    x.lineWidth = 10;
    x.strokeRect(42, 42, s.W - 84, s.H - 84);
  },
  words: { font: 'Bangers', max: 100, color: '#ffffff', hot: '#ffffff', outline: '#0f0f12', outlineWidth: 30 },
});
