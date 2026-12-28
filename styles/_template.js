// Copy this file to styles/yourname.js, then run: node bin/open-reelmaker.js sheet yourname
// Files that start with _ are left out of the library.
export default {
  name: 'yourname', // the same as the file name
  title: 'Your look',
  about: 'One or two sentences. The AI reads this to decide when to use it.',
  goodFor: ['food', 'travel'],
  aka: ['your look'], // what people may call it. The first one becomes a command: /open-reelmaker:your-look
  voiceStyle: 'friend', // a file in voices/. People can pick another
  author: 'Your name',
  captionAt: { y: 1400, size: 0.7 }, // where a caption style goes when someone picks one
  step: 12, // drawings per second. 12 feels hand-made, 30 feels digital
  music: 'plucks',
  sounds: { scene: 'page', item: 'tick', number: 'stamp', picture: 'pop' }, // see src/sound/effects.js

  draw(s, K) {
    const { x } = s;
    K.camera(s);
    // 1. The place. Made once per scene, because textures are slow to draw.
    x.drawImage(
      s.keep('wall' + s.i, () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d');
        q.fillStyle = ['#2f5d50', '#8c3f2b', '#2c4a6e'][s.i % 3];
        q.fillRect(0, 0, s.W, s.H);
        q.drawImage(K.noise(s.W, s.H, 'wall', { alpha: 40 }), 0, 0);
        return c;
      }),
      0,
      0,
    );
    // 2. The words and pictures. They land by themselves when the voice says them.
    K.drawBlocks(
      s,
      { x: 110, y: 300, w: 860, h: 960 },
      {
        name: 'yourname',
        font: 'LilitaOne',
        ink: '#fff6e0',
        hot: '#ffd23f',
        picture: (emoji, size) => K.sticker(emoji, size),
      },
    );
    x.restore(); // the end of what K.camera(s) started
    // 3. The captions.
    K.drawCaption(s, { font: 'LilitaOne', y: 1420, color: '#fff', hot: '#ffd23f', outline: '#1c1c1c' });
  },
};
