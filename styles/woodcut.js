// Carved, inked and pressed by hand: black, paper and one red.
import { film, card, grain } from './_film.js';
export default film({
  name: 'woodcut',
  title: 'Woodcut print',
  about:
    'Black ink carved in wood with one red on top. Hard, old and serious. Good for history and legends. Write it in story shots.',
  goodFor: ['history', 'legends', 'horror', 'politics', 'storytelling', 'work'],
  aka: ['woodcut', 'linocut', 'block print', 'woodblock'],
  step: 8,
  music: 'garage',
  voiceStyle: 'documentary',
  sounds: { scene: 'press', number: 'press', total: 'press', yes: 'press', picture: 'press', item: 'stamp', no: 'press' },
  pen: {
    pen: 'woodcut',
    step: 8,
    hold: true,
    light: false,
    ground: (x) => ((x.fillStyle = '#efe3c8'), x.fillRect(0, 0, 1080, 1920)),
  },
  skin: {
    font: 'AlfaSlab',
    ink: '#171310',
    hot: '#b9301f',
    title: '#b9301f',
    small: '#171310',
    amount: '#b9301f',
    yes: '#b9301f',
    enter: 'cut',
    picture: undefined,
    card: card('#efe3c8', '#171310', 18),
  },
  after(s, K) {
    // ink that missed a few spots
    grain(s, K, { alpha: 120, scale: 3, mode: 'screen', every: 4, of: 3 });
  },
  words: { font: 'AlfaSlab', max: 74, color: '#efe3c8', hot: '#ff6a4d', outline: '#171310', outlineWidth: 24 },
});
