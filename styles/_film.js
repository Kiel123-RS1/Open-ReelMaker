// The shared half of the animated story looks: play the shot with one pen, treat the picture, add the captions.
// A file that starts with _ is never loaded as a look.
/* film({
     name, title, about, goodFor, aka, ...   the usual parts of a look
     pen: { pen, step, ... }                 how the story is drawn (see playShot in src/draw/story.js)
     skin                                    how words look when a scene isn't a story shot
     after(s, K)                             done to the whole picture once it's drawn
     crisp                                   true: words on a card are drawn again after `after`, so they stay sharp
     words                                   the caption: font, colours, outline
   }) */
export const film = ({ after, skin, words, crisp, ...look }) => ({
  story: true,
  captionAt: { y: 1500, size: 0.7 },
  alwaysCaption: true,
  sounds: { number: 'thud', total: 'bell', yes: 'bell', picture: 'paper', item: 'tick' },
  ...look,
  draw(s, K) {
    // Looks drawn a few times a second hold each drawing, so it only has to be made once.
    const hold = look.pen.hold && s.keep('film', () => ({ c: K.make(K.W, K.H), key: '' })),
      key = `${s.i}/${Math.floor(s.real * look.pen.step + 1e-6)}`;
    if (hold && hold.key === key) s.x.drawImage(hold.c, 0, 0);
    else {
      K.drawStory(s, look.pen, skin);
      s.x.setTransform(1, 0, 0, 1, 0, 0);
      after?.(s, K);
      if (hold) {
        hold.key = key;
        hold.c.getContext('2d').drawImage(s.x.canvas, 0, 0);
      }
    }
    if (crisp && !s.blocks.some((b) => b.kind === 'shot')) {
      const a = { x: 90, y: 215, w: 900, h: 570 };
      skin.card(s.x, a);
      K.drawBlocks(s, { x: 140, y: 259, w: 800, h: 482 }, { name: look.name, max: 150, itemMax: 84, minorMax: 70, ...skin });
    }
    K.drawCaption(s, { max: 80, y: 1500, w: 880, lines: 2, h: 190, outlineWidth: 20, ...words });
  },
});
// Paper grain or canvas laid over everything, a new piece of it a few times a second.
export const grain = (s, K, { alpha = 46, scale = 2, mode = 'soft-light', every = 3, of = 3 } = {}) => {
  const n = Math.floor(s.frame / every) % of;
  s.x.save();
  s.x.globalCompositeOperation = mode;
  s.x.drawImage(
    s.keep(`grain${alpha}/${n}`, () => K.noise(K.W, K.H, 'g' + n, { alpha, scale })),
    0,
    0,
  );
  s.x.restore();
};
// A plain card for the words.
export const card =
  (fill, edge, width = 10, round = 0) =>
  (q, a) => {
    q.beginPath();
    q.roundRect(a.x, a.y, a.w, a.h, round);
    q.fillStyle = fill;
    q.fill();
    q.strokeStyle = edge;
    q.lineWidth = width;
    q.stroke();
  };
