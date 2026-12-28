// The clip runs, then stops dead on the point being made: the still goes grey, gets a white cut edge and a label.
import { clip } from './_clip.js';
export default clip({
  name: 'freeze-frame',
  title: 'Freeze frame',
  about:
    'Your clip stops on the big moment, turns into a cut-out photo and gets a marker label. Good for jokes and introductions.',
  goodFor: ['comedy', 'introductions', 'storytelling', 'sports', 'reactions', 'food'],
  aka: ['freeze frame', 'freeze', 'record scratch'],
  voiceStyle: 'friend',
  music: 'funk',
  captionAt: { y: 1420, size: 0.8 },
  sounds: { scene: 'none', number: 'scratch', item: 'slap', total: 'slap', yes: 'slap', no: 'scratch', title: 'scratch' },
  words: {
    font: 'PermanentMarker',
    y: 1440,
    w: 920,
    lines: 2,
    h: 210,
    max: 92,
    color: '#fff',
    hot: '#ffd23f',
    outline: '#111',
    outlineWidth: 18,
  },
  edit({ s, x, K, clip, grade, fade, words }) {
    const key = s.blocks.filter((b) => !['photo', 'picture', 'shot'].includes(b.kind)).at(s.i ? 0 : -1),
      at = key ? Math.max(key.at, 0.45) : 99,
      f = Math.floor((s.t - at) * 30);
    if (f < 0) {
      clip(0, 0, s.W, s.H, { zoom: 1.04 + s.t * 0.03 });
      fade(0.2, 0.6);
      return;
    }
    const still = s.keep('still' + s.i, () => {
      clip(0, 0, s.W, s.H, { zoom: 1.04 + at * 0.03 });
      const c = K.make(s.W, s.H);
      c.getContext('2d').drawImage(x.canvas, 0, 0);
      return c;
    });
    x.fillStyle = ['#ffd23f', '#3fd0c9', '#ff6b57', '#b6a4ff'][s.i % 4];
    x.fillRect(0, 0, s.W, s.H);
    x.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 16; i += 2) {
      x.beginPath();
      x.moveTo(540, 880);
      x.arc(540, 880, 1400, (i / 16) * 6.283, ((i + 1) / 16) * 6.283);
      x.fill();
    }
    const k = [1.04, 0.86, 0.78, 0.8][Math.min(3, f)],
      turn = [0, -0.03, -0.055, -0.045][Math.min(3, f)] * (s.i % 2 ? -1 : 1);
    x.save();
    x.translate(540, 1010);
    x.rotate(turn);
    x.scale(k, k);
    K.shadow(x, 'rgba(0,0,0,.45)', 30, 10, 22);
    x.fillStyle = '#fff';
    x.fillRect(-480, -640, 960, 1280);
    K.noShadow(x);
    x.beginPath();
    x.rect(-450, -610, 900, 1220);
    x.clip();
    x.drawImage(still, -600, -1067, 1200, 2134);
    x.globalCompositeOperation = 'saturation';
    x.fillStyle = '#808080';
    x.fillRect(-460, -620, 920, 1240);
    x.restore();
    if (f === 0) grade([['source-over', '#ffffff', 0.7]]);
    words(
      { x: 110, y: 230, w: 860, h: 330 },
      {
        font: 'PermanentMarker',
        ink: '#111',
        hot: '#c8102e',
        enter: 'cut',
        wobble: 0.012,
        max: 130,
        itemMax: 82,
        numberMax: 270,
        gap: 10,
        paper: (q, b, r) => (
          (q.fillStyle = '#fff'),
          K.sheet(q, -r.w / 2 - 14, -r.h / 2 + 3, r.w + 28, r.h - 6, K.rng('l' + b.text), { rough: 5 }),
          q.fill()
        ),
      },
    );
  },
});
