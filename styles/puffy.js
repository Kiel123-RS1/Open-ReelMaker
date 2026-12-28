// Shiny blow-up toys in candy colours. Everything looks as if it would squeak.
import { film, card } from './_film.js';
export default film({
  name: 'puffy',
  title: 'Blow-up toys',
  about: 'Shiny, inflated toy people in candy colours with hard highlights. Silly, loud and very clean. Write it in story shots.',
  goodFor: ['comedy', 'products', 'kids', 'food', 'trends', 'storytelling'],
  aka: ['inflated', 'balloon', 'puffy', 'bubble', '3d'],
  step: 24,
  music: 'bounce',
  voiceStyle: 'hyped',
  sounds: { scene: 'boing', number: 'boing', total: 'boing', yes: 'pop', picture: 'pop', item: 'pop', no: 'boing' },
  pen: { pen: 'puffy', step: 24, light: false },
  skin: {
    font: 'Chewy',
    ink: '#3b1d5c',
    hot: '#ff3f87',
    title: '#ff3f87',
    small: '#3b1d5c',
    amount: '#7a3cff',
    yes: '#0aa57b',
    card: card('#fff7fd', '#ff9ccb', 14, 70),
  },
  words: { font: 'Chewy', max: 96, color: '#ffffff', hot: '#ffe14a', outline: '#3b1d5c', outlineWidth: 24 },
});
