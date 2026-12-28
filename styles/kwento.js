// An animated short film: drawn people with thick plum ink, hard-edged shade, slow camera, warm lamps and weather.
export default {
  name: 'kwento',
  title: 'Animated story',
  about:
    'A little animated film. Drawn people act out a story in jeepneys, kitchens, rooftops and rain, with a storyteller over it. Write it in story shots.',
  goodFor: ['storytelling', 'drama', 'family', 'animation', 'love', 'history'],
  aka: ['animation', 'animated story', 'animated', 'story', 'kwento', 'drama', 'film'],
  story: true,
  captionAt: { y: 1500, size: 0.7 },
  step: 15,
  alwaysCaption: true,
  music: 'lantern',
  voiceStyle: 'storyteller',
  sounds: { number: 'thud', total: 'bell', yes: 'bell', picture: 'pop', item: 'tick' },
  pen: { pen: 'ink' },
  draw(s, K) {
    K.drawStory(s, this.pen);
    // paper grain, so flat colour never looks like plastic
    s.x.save();
    s.x.globalCompositeOperation = 'soft-light';
    s.x.drawImage(
      s.keep('grain' + (Math.floor(s.frame / 3) % 3), () =>
        K.noise(K.W, K.H, 'g' + (Math.floor(s.frame / 3) % 3), { alpha: 46, scale: 2 }),
      ),
      0,
      0,
    );
    s.x.restore();
    K.drawCaption(s, {
      font: 'RubikBold',
      max: 78,
      y: 1500,
      w: 880,
      lines: 2,
      h: 190,
      color: '#fff7e8',
      hot: '#ffc95c',
      outline: '#3a1f30',
      outlineWidth: 20,
    });
  },
};
