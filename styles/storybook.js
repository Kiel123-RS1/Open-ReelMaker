// Matt paint from a jar, a wide brush and no outlines, like the picture books people keep.
import { film, card, grain } from './_film.js';
export default film({
  name: 'storybook',
  title: 'Painted storybook',
  about: 'Soft matt paint without outlines, like a picture book read at bedtime. Gentle and warm. Write it in story shots.',
  goodFor: ['bedtime', 'kids', 'family', 'nature', 'storytelling', 'animals'],
  aka: ['storybook', 'picture book', 'gouache', 'painted'],
  step: 12,
  music: 'lantern',
  voiceStyle: 'elder',
  pen: { pen: 'gouache', step: 12 },
  skin: {
    font: 'Gloock',
    ink: '#40293a',
    hot: '#c2502f',
    title: '#3f7467',
    small: '#3f7467',
    amount: '#3f7467',
    yes: '#3f7467',
    card: card('#fbeed2', '#e6cfa2', 12, 40),
  },
  after: (s, K) => grain(s, K, { alpha: 110, scale: 3, of: 1 }),
  words: { font: 'Gloock', max: 84, color: '#fff6e4', hot: '#ffd27a', outline: '#40293a', outlineWidth: 18 },
});
