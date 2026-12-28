// Everyone and everything is bent glass tube on a dark wall. One tube is always about to give up.
import { film, card } from './_film.js';
export default film({
  name: 'neon-story',
  title: 'Neon tubes',
  about:
    'People and places drawn in glowing glass tubes on a dark wall. Late-night, electric, a little lonely. Write it in story shots.',
  goodFor: ['nightlife', 'music', 'city', 'romance', 'mystery', 'storytelling'],
  aka: ['neon', 'neon lights', 'glow'],
  step: 15,
  music: 'tape',
  voiceStyle: 'secret',
  sounds: { scene: 'click', number: 'beep', total: 'beep', yes: 'beep', picture: 'click', item: 'click', no: 'buzzer' },
  pen: { pen: 'neon', step: 15, light: false, ground: (x) => ((x.fillStyle = '#0a0716'), x.fillRect(0, 0, 1080, 1920)) },
  skin: {
    font: 'RubikBold',
    ink: '#ffeefc',
    hot: '#ff5fb0',
    title: '#5fe3ff',
    small: '#5fe3ff',
    amount: '#5fe3ff',
    yes: '#7dffa8',
    no: '#ffeefc',
    enter: 'cut',
    card: card('rgba(14,9,30,.92)', '#ff5fb0', 7, 30),
  },
  after(s, K) {
    const { x } = s,
      n = Math.floor(s.time * 15),
      dip = K.rng('dip' + n)() > 0.94;
    x.fillStyle = dip ? 'rgba(8,5,20,.34)' : 'rgba(8,5,20,.02)';
    x.fillRect(0, 0, s.W, s.H);
    const g = x.createRadialGradient(540, 860, 300, 540, 960, 1200);
    g.addColorStop(0, 'rgba(6,3,16,0)');
    g.addColorStop(1, 'rgba(6,3,16,.8)');
    x.fillStyle = g;
    x.fillRect(0, 0, s.W, s.H);
  },
  words: {
    font: 'RubikBold',
    max: 80,
    color: '#fff2fd',
    hot: '#5fe3ff',
    outline: '#0a0716',
    outlineWidth: 22,
    glow: 'rgba(255,95,176,.9)',
  },
});
