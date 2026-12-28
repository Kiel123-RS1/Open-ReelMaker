// Thousands of small stone tiles, set by hand, and re-set for every drawing.
import { film, card } from './_film.js';
import { mosaic } from '../src/draw/filters.js';
export default film({
  name: 'mosaic',
  title: 'Mosaic floor',
  about:
    'The picture is made of small stone tiles with dark grout, like an old floor that moves. Ancient and bright. Write it in story shots.',
  goodFor: ['history', 'travel', 'legends', 'food', 'art', 'storytelling'],
  aka: ['mosaic', 'tiles', 'roman'],
  step: 6,
  music: 'plucks',
  voiceStyle: 'documentary',
  sounds: { scene: 'plate', number: 'plate', total: 'plate', yes: 'plate', picture: 'plate', item: 'tick', no: 'plate' },
  pen: { pen: 'gouache', step: 6, hold: true },
  skin: {
    font: 'Archivo',
    ink: '#2a1a14',
    hot: '#a8321f',
    title: '#1f5b63',
    small: '#1f5b63',
    amount: '#1f5b63',
    yes: '#1f5b63',
    max: 170,
    card: card('#f2e2bd', '#7a3a22', 40),
  },
  after: (s) => mosaic(s.x, { cell: 13, grout: '#5a4a40' }),
  crisp: true,
  words: { font: 'Archivo', max: 76, color: '#fdf1d3', hot: '#ffc35a', outline: '#2a1a14', outlineWidth: 24 },
});
