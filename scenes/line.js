export default {
  name: 'line',
  title: 'One line',
  about: 'One point, said plainly. Put the words that matter most on screen, not the whole sentence.',
  fields: {
    text: { about: 'the point, 2 to 9 words', max: 60, need: true },
    picture: { about: 'one emoji of a real object, or the name of a drawing. It has to show what this line says', kind: 'emoji' },
    when: { about: 'the word in "say" the picture belongs to, so it appears on that word', max: 24 },
  },
  example: {
    say: 'The hole lets air through, so the outer pane takes the pressure.',
    show: { text: 'The outer pane takes the *pressure*' },
  },
  blocks: (show) => [
    { kind: 'big', text: show.text },
    show.picture && { kind: 'picture', picture: show.picture, cue: show.when },
  ],
};
