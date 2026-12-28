// A printed comic: panels, dots, speech balloons and sound words. Two characters argue about the topic.
const INK = '#15120f',
  RED = '#e8262a',
  PAPER = '#fbf3df';
export default {
  name: 'comic',
  title: 'Comic book',
  about: 'Panels, print dots, speech balloons and a POW when the number lands.',
  goodFor: ['comedy', 'storytelling', 'gaming', 'explainers'],
  aka: ['comic', 'comic book', 'manga'],
  voiceStyle: 'hyped',
  captionAt: { y: 1000, size: 0.5 },
  step: 12,
  music: 'funk',
  host: true,
  sounds: { scene: 'page', number: 'boing', yes: 'slap', item: 'pop', total: 'boing', cross: 'scratch', picture: 'pop' },
  draw(s, K) {
    const { x } = s,
      tone = ['#ffd21f', '#46b8e8', '#ff7f6b', '#8bd05a'][s.i % 4],
      flip = s.i % 2;
    x.fillStyle = PAPER;
    x.fillRect(0, 0, s.W, s.H);
    // two panels with a slanted gutter: words above, characters below
    const cut = flip ? [980, 900] : [900, 980],
      top = () => {
        x.beginPath();
        x.moveTo(40, 60);
        x.lineTo(1040, 60);
        x.lineTo(1040, cut[1]);
        x.lineTo(40, cut[0]);
        x.closePath();
      },
      low = () => {
        x.beginPath();
        x.moveTo(40, cut[0] + 34);
        x.lineTo(1040, cut[1] + 34);
        x.lineTo(1040, 1870);
        x.lineTo(40, 1870);
        x.closePath();
      };
    x.save();
    top();
    x.clip();
    x.fillStyle = '#fff';
    x.fillRect(0, 0, s.W, 1100);
    x.drawImage(
      s.keep('dotsA' + tone, () => dots(K, tone, 1080, 1100, 1)),
      0,
      0,
    );
    x.restore();
    x.save();
    low();
    x.clip();
    x.fillStyle = tone;
    x.fillRect(0, 850, s.W, 1100);
    x.drawImage(
      s.keep('dotsB' + flip, () => dots(K, 'rgba(0,0,0,.2)', 1080, 1100, 0)),
      0,
      850,
    );
    x.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283 + s.i;
      x.beginPath();
      x.moveTo(540 + Math.cos(a) * 380, 1500 + Math.sin(a) * 380);
      x.lineTo(540 + Math.cos(a - 0.05) * 1300, 1500 + Math.sin(a - 0.05) * 1300);
      x.lineTo(540 + Math.cos(a + 0.05) * 1300, 1500 + Math.sin(a + 0.05) * 1300);
      x.fill();
    }
    const land = s.blocks.filter((b) => s.t >= b.at).at(-1)?.kind,
      mood =
        land === 'number' || land === 'total' ? 'shock' : land === 'yes' || s.last ? 'happy' : land === 'no' ? 'doubt' : 'flat',
      kick = s.beat(0) === 0 ? 40 : 0;
    s.actor(s.cast[flip], {
      x: flip ? 720 : 360,
      y: 1640 + kick,
      size: 470,
      mood,
      look: [flip ? -0.6 : 0.6, -0.4],
      arm: mood === 'shock' ? 'up' : mood === 'happy' ? 'point' : 'rest',
      flip: !!flip,
      ink: INK,
      line: 14,
    });
    x.restore();
    x.strokeStyle = INK;
    x.lineWidth = 14;
    x.lineJoin = 'miter';
    top();
    x.stroke();
    low();
    x.stroke();
    K.drawBlocks(
      s,
      { x: 100, y: 200, w: 880, h: 660 },
      {
        name: 'comic',
        font: 'Bangers',
        room: { number: 4, small: 0.8 },
        numberMax: 300,
        paper: (q, b, box) => {
          if (b.kind !== 'number') return;
          const r = K.rng('pow');
          q.save();
          q.rotate(-0.05);
          q.beginPath();
          for (let i = 0; i < 30; i++) {
            const a = (i / 30) * 6.283,
              d = i % 2 ? 0.76 : 0.98 + r() * 0.1;
            q.lineTo(Math.cos(a) * 480 * d, Math.sin(a) * box.h * 0.56 * d);
          }
          q.closePath();
          q.fillStyle = '#ffe23f';
          q.fill();
          q.strokeStyle = INK;
          q.lineWidth = 13;
          q.lineJoin = 'miter';
          q.stroke();
          q.restore();
        },
        ink: INK,
        hot: RED,
        title: RED,
        small: INK,
        max: 200,
        itemMax: 120,
        wobble: 0.008,
        enter: 'pop',
        picture: (e, z) => K.sticker(e, z, '#fff', INK),
        strike: (q, a, y, w) => {
          q.strokeStyle = RED;
          q.lineWidth = 20;
          q.beginPath();
          q.moveTo(a - 10, y + 14);
          q.lineTo(a + w * 0.33, y - 12);
          q.lineTo(a + w * 0.66, y + 12);
          q.lineTo(a + w + 10, y - 14);
          q.stroke();
        },
      },
    );
    K.drawCaption(s, {
      font: 'Bangers',
      y: 1040,
      max: 84,
      w: 760,
      x: flip ? 420 : 660,
      color: INK,
      hot: RED,
      back: (q, w, h) => {
        q.fillStyle = '#fff';
        q.strokeStyle = INK;
        q.lineWidth = 10;
        const a = w / 2 + 60,
          b = h / 2 + 34;
        q.beginPath();
        q.ellipse(0, 0, a, b, 0, 0, 7);
        q.fill();
        q.stroke();
        const t = flip ? 1 : -1;
        q.beginPath();
        q.moveTo(t * a * 0.35, b * 0.8);
        q.lineTo(t * a * 0.4, b + 120);
        q.lineTo(t * a * 0.62, b * 0.62);
        q.fill();
        q.beginPath();
        q.moveTo(t * a * 0.35, b * 0.92);
        q.lineTo(t * a * 0.4, b + 120);
        q.lineTo(t * a * 0.63, b * 0.76);
        q.stroke();
      },
    });
    x.globalAlpha = 0.5;
    x.drawImage(
      s.keep('grain', () => K.noise(s.W, s.H, 'comic', { alpha: 36 })),
      0,
      0,
    );
    x.globalAlpha = 1;
  },
};
function dots(K, col, w, h, fade) {
  const c = K.make(w, h),
    x = c.getContext('2d');
  x.fillStyle = col;
  for (let j = 0; j < h; j += 17)
    for (let i = (j / 17) % 2 ? 0 : 9; i < w; i += 18) {
      const r = fade ? Math.max(0, (j / h) * 10 - 1) : 5.4;
      if (r > 0) {
        x.beginPath();
        x.arc(i, j, r, 0, 7);
        x.fill();
      }
    }
  return c;
}
