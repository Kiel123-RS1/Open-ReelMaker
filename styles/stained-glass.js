// Coloured glass held together with lead, and the sun moving slowly behind it.
import { film, card } from './_film.js';
export default film({
  name: 'stained-glass',
  title: 'Stained glass',
  about:
    'Every shape is a piece of coloured glass in black lead, with sunlight moving behind it. Grand and solemn. Write it in story shots.',
  goodFor: ['faith', 'history', 'legends', 'holidays', 'storytelling', 'family'],
  aka: ['stained glass', 'church window', 'glass'],
  step: 12,
  music: 'lantern',
  voiceStyle: 'elder',
  sounds: { scene: 'bell', number: 'bell', total: 'bell', yes: 'bell', picture: 'tick', item: 'tick' },
  pen: { pen: 'glass', step: 12, light: false },
  skin: {
    font: 'Yeseva',
    ink: '#1c1522',
    hot: '#a3202c',
    title: '#1f4f8f',
    small: '#1f4f8f',
    amount: '#1f4f8f',
    yes: '#1b6b4a',
    card: card('#f7e7b8', '#141017', 18),
  },
  after(s) {
    const { x } = s,
      a = 260 + ((s.time * 38) % 700);
    // rays coming through
    x.save();
    x.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const g = x.createLinearGradient(a, -100, a - 500, 1700);
      g.addColorStop(0, 'rgba(255,240,190,.2)');
      g.addColorStop(1, 'rgba(255,240,190,0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(a + i * 110 - 220, -100);
      x.lineTo(a + i * 110 - 160, -100);
      x.lineTo(a + i * 170 - 740, 1800);
      x.lineTo(a + i * 170 - 900, 1800);
      x.fill();
    }
    x.restore();
    x.strokeStyle = '#141017';
    x.lineWidth = 46;
    x.strokeRect(12, 12, s.W - 24, s.H - 24);
  },
  words: { font: 'Yeseva', max: 80, color: '#fff3c9', hot: '#ffb84a', outline: '#141017', outlineWidth: 22 },
});
