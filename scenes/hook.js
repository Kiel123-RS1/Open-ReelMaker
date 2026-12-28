export default {
  name: 'hook',
  title: 'Hook',
  about: 'The first scene. One short, concrete line that makes people stop, with a picture of the thing it is about.',
  fields: {
    text: { about: 'the line on screen, 2 to 7 words', max: 46, need: true },
    picture: {
      about: 'one emoji of a real object, or the name of a drawing, that shows exactly what the line says',
      kind: 'emoji',
    },
  },
  example: {
    say: 'There is a tiny hole in every airplane window.',
    show: { text: 'Why is there a *hole* in the window?', picture: '✈️' },
  },
  blocks: (show) => [show.picture && { kind: 'picture', picture: show.picture, at: 0 }, { kind: 'big', text: show.text, at: 0 }],
};
