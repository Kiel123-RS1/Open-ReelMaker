export default {
  name: 'list',
  title: 'List',
  about: 'Two to four short things. Each one lands when the voice says it, so use words from the spoken line.',
  fields: {
    title: { about: 'what the list is, 1 to 4 words', max: 28 },
    items: { about: 'two to four items, 1 to 4 words each', kind: 'list', min: 2, count: 4, max: 26, need: true },
  },
  example: {
    say: 'Write down the deadline, the number of revisions, and the price.',
    show: { title: 'Before you start', items: ['Deadline', 'Revisions', 'Price'] },
  },
  blocks: (show) => [
    show.title && { kind: 'title', text: show.title, at: 0 },
    ...show.items.map((text, n) => ({ kind: 'item', text, n: n + 1 })),
  ],
};
