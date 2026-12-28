export default {
  name: 'photo',
  title: 'Your photo or clip',
  about: 'A picture or video clip of your own, full screen. Only use this when the person gave you a file.',
  fields: {
    file: { about: 'the file name in the media folder', kind: 'file', need: true },
    text: { about: 'a few words over it', max: 40 },
  },
  example: { say: 'This is the first video I ever sold.', show: { file: 'first-video.jpg', text: 'My first sale' } },
  blocks: (show) => [{ kind: 'photo', file: show.file, at: 0 }, show.text && { kind: 'small', text: show.text }],
};
