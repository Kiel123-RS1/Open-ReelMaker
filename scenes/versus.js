export default {
  name: 'versus',
  title: 'Not this, this',
  about: 'A wrong way and a right way. The first gets crossed out when the voice reaches the second.',
  fields: {
    no: { about: 'the wrong way, 1 to 5 words', max: 32, need: true },
    yes: { about: 'the right way, 1 to 5 words', max: 32, need: true },
  },
  example: {
    say: 'Do not ask for the budget. Ask what happens if the video works.',
    show: { no: 'What is your budget?', yes: 'What if it *works*?' },
  },
  blocks: (show) => [
    { kind: 'no', text: show.no, at: 0 },
    { kind: 'yes', text: show.yes },
  ],
};
