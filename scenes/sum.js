export default {
  name: 'sum',
  title: 'Sum',
  about: 'Simple maths, one row at a time, with a result. Check that the numbers add up.',
  fields: {
    rows: { about: 'two to four rows, each [what, amount]', kind: 'pairs', min: 1, count: 4, max: 20, need: true },
    total: { about: 'the result as [what, amount]', kind: 'pair', max: 18, need: true },
  },
  example: {
    say: 'One coffee is 150. Times 22 work days. That is 3,300 a month.',
    show: {
      rows: [
        ['1 coffee', '₱150'],
        ['Work days', 'x 22'],
      ],
      total: ['A month', '₱3,300'],
    },
  },
  blocks: (show) => [
    ...show.rows.map(([text, amount]) => ({ kind: 'row', text, amount, cue: `${amount} ${text}` })),
    { kind: 'total', text: show.total[0], amount: show.total[1], cue: show.total[1] },
  ],
};
