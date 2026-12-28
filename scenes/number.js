export default {
  name: 'number',
  title: 'Number',
  about: 'One number that carries the point. Only use a number you can back up.',
  fields: {
    number: { about: 'the number as people write it, like ₱3,300 or 22x', max: 10, need: true },
    text: { about: 'what the number is, 1 to 5 words', max: 32, need: true },
  },
  example: { say: 'That is three thousand three hundred pesos a month.', show: { number: '₱3,300', text: 'every month' } },
  blocks: (show) => [
    { kind: 'number', text: show.number },
    { kind: 'small', text: show.text },
  ],
};
