// Coloured paper, scissors and a lamp. Everything sits on the piece below it and throws a small shadow.
import { film, card, grain } from './_film.js';
export default film({
  name: 'paper-cut',
  title: 'Cut paper',
  about:
    'A little film made of cut coloured paper in layers, with real shadows and stiff, jointed arms. Write it in story shots.',
  goodFor: ['kids', 'storytelling', 'explainers', 'nature', 'animation', 'holidays'],
  aka: ['cut paper', 'paper', 'paper cutout', 'cutout'],
  step: 10,
  music: 'ukulele',
  voiceStyle: 'friend',
  sounds: { scene: 'paper', number: 'paper', total: 'bell', yes: 'paper', picture: 'paper', item: 'paper', no: 'rip' },
  pen: { pen: 'paper', step: 10, hold: true },
  skin: {
    font: 'LilitaOne',
    ink: '#3b2338',
    hot: '#d5432f',
    title: '#1d7a74',
    small: '#1d7a74',
    amount: '#1d7a74',
    yes: '#1d7a74',
    card: card('#fbf1da', 'rgba(60,30,50,.16)', 14),
  },
  after: (s, K) => grain(s, K, { alpha: 90, scale: 2, of: 1 }),
  words: { font: 'LilitaOne', max: 86, color: '#fff8ea', hot: '#ffd04f', outline: '#3b2338', outlineWidth: 22 },
});
