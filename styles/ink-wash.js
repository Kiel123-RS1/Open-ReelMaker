// Black ink, water and rice paper. Most of the page is left alone, and the red is saved for what matters.
import { film, card } from './_film.js';
export default film({
  name: 'ink-wash',
  title: 'Ink and water',
  about: 'Brush lines and grey washes on rice paper, with one red. Still, slow and thoughtful. Write it in story shots.',
  goodFor: ['wisdom', 'legends', 'nature', 'poetry', 'meditation', 'storytelling'],
  aka: ['ink wash', 'brush painting', 'ink'],
  step: 8,
  music: 'hum',
  voiceStyle: 'calm',
  sounds: { scene: 'page', number: 'none', total: 'bell', yes: 'bell', picture: 'none', item: 'none', no: 'none' },
  pen: { pen: 'brush', step: 8, boil: 3, light: false, ground: (x) => ((x.fillStyle = '#f4efe2'), x.fillRect(0, 0, 1080, 1920)) },
  skin: {
    font: 'Knewave',
    ink: '#1b1a1f',
    hot: '#ba2e20',
    title: '#ba2e20',
    small: '#55525a',
    amount: '#ba2e20',
    yes: '#ba2e20',
    enter: 'write',
    max: 130,
    card: card('rgba(244,239,226,.94)', 'rgba(27,26,31,.12)', 3),
  },
  after(s, K) {
    const { x } = s;
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.drawImage(
      s.keep('rice', () => K.noise(K.W, K.H, 'rice', { alpha: 46, lo: 170, scale: 4 })),
      0,
      0,
    );
    x.restore();
    // the page fades out towards its edges, the way a wash does
    const g = x.createRadialGradient(540, 860, 420, 540, 900, 1120);
    g.addColorStop(0, 'rgba(244,239,226,0)');
    g.addColorStop(1, 'rgba(244,239,226,.92)');
    x.fillStyle = g;
    x.fillRect(0, 0, s.W, s.H);
    x.save();
    x.translate(930, 236);
    x.rotate(0.05);
    x.fillStyle = '#ba2e20';
    x.fillRect(-36, -36, 72, 72);
    x.strokeStyle = '#f4efe2';
    x.lineWidth = 6;
    x.strokeRect(-20, -20, 40, 40);
    x.fillStyle = '#f4efe2';
    x.fillRect(-4, -20, 8, 40);
    x.restore();
  },
  words: { font: 'Gloock', max: 84, color: '#1b1a1f', hot: '#ba2e20', outline: '#f4efe2', outlineWidth: 26 },
});
