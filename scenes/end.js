export default {
  name: 'end',
  title: 'Ending',
  about: 'The last scene. Finish the thought, then ask for one thing. It holds for a moment after the voice stops.',
  fields: {
    text: { about: 'the last line, 2 to 7 words', max: 46, need: true },
    ask: { about: 'one small ask, like "Save this for later"', max: 34 },
  },
  example: {
    say: 'So next time you fly, look for the hole. Then tell whoever is next to you.',
    show: { text: "Now you *can't unsee* it", ask: 'Send this to your seatmate' },
  },
  blocks: (show) => [{ kind: 'big', text: show.text, at: 0 }, show.ask && { kind: 'small', text: show.ask }],
};
