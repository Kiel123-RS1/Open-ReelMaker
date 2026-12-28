// Two inks, one drum at a time, on cheap paper. The second pass is always a little off.
import { film, card } from './_film.js';
import { twoInks } from '../src/draw/filters.js';
export default film({
  name: 'riso',
  title: 'Two-ink print',
  about:
    'Coral and blue ink dots printed slightly out of line, like a small-press poster. Artsy and friendly. Write it in story shots.',
  goodFor: ['art', 'music', 'events', 'coffee', 'culture', 'storytelling'],
  aka: ['riso', 'risograph', 'two colour', 'screen print'],
  step: 10,
  music: 'funk',
  voiceStyle: 'friend',
  sounds: { scene: 'print', number: 'press', total: 'press', yes: 'print', picture: 'print', item: 'print', no: 'print' },
  pen: { pen: 'ink', step: 10, hold: true },
  skin: {
    font: 'Archivo',
    ink: '#1f3f8f',
    hot: '#e2432f',
    title: '#e2432f',
    small: '#1f3f8f',
    amount: '#e2432f',
    yes: '#1f3f8f',
    enter: 'cut',
    card: card('#ffffff', '#1f3f8f', 8),
  },
  after: (s, K) => {
    const n = Math.floor(s.time * 10);
    twoInks(s.x, { a: '#ff6a55', b: '#2a56b8', cell: 8, off: 6 + (K.rng('pass' + s.i)() - 0.5) * 6 + (n % 2) });
  },
  words: { font: 'Archivo', max: 80, color: '#f7f1e3', hot: '#ffb3a3', outline: '#1f3f8f', outlineWidth: 26 },
});
