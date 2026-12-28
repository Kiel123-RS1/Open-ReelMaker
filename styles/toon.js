// A cartoon host on a flat, bright set. Their mouth follows the voice and they react to what is said.
const SETS = [
  ['#ffcf33', '#ff7a3d'],
  ['#4fc3b0', '#ffe08a'],
  ['#ff8fa3', '#ffd9c2'],
  ['#7aa7ff', '#cfe0ff'],
  ['#b58cff', '#ffd36b'],
];
const LINE = '#20140f',
  HOT = '#e4312b';

export default {
  name: 'toon',
  title: 'Cartoon host',
  about: 'An original animal character talks to camera and reacts. Friendly and silly.',
  goodFor: ['comedy', 'storytelling', 'explainers', 'kids', 'tips', 'tech'],
  aka: ['cartoon', 'cartoon host', 'mascot'],
  voiceStyle: 'friend',
  captionAt: { y: 1560, size: 0.68 },
  step: 15,
  music: 'bounce',
  host: true,
  sounds: { scene: 'pop', item: 'pop', number: 'boing', total: 'boing', yes: 'pop', cross: 'scratch', picture: 'pop', no: 'pop' },

  draw(s, K) {
    const { x } = s,
      [bg, fg] = SETS[(s.i * 2) % SETS.length],
      shot = ['mid', 'close', 'side', 'mid', 'side2'][s.i % 5];
    K.camera(s, 1130, 1.08);
    x.fillStyle = bg;
    x.fillRect(0, 0, s.W, s.H);
    x.drawImage(
      s.keep('dots' + bg, () => {
        // a chunky sunburst or spots, with a little print texture
        const c = K.make(s.W, s.H),
          q = c.getContext('2d');
        q.fillStyle = fg;
        q.globalAlpha = 0.55;
        if (s.i % 2)
          for (let i = 0; i < 18; i += 2) {
            q.beginPath();
            q.moveTo(540, 1250);
            q.arc(540, 1250, 2200, (i / 18) * 6.283, ((i + 1) / 18) * 6.283);
            q.fill();
          }
        else
          for (let a = 0; a < 9; a++)
            for (let b = 0; b < 15; b++) {
              q.beginPath();
              q.arc(a * 140 + (b % 2 ? 70 : 0), b * 140, 34, 0, 7);
              q.fill();
            }
        q.globalAlpha = 0.5;
        q.drawImage(K.noise(s.W, s.H, 'print', { alpha: 40 }), 0, 0);
        return c;
      }),
      0,
      0,
    );
    const main = s.blocks.filter((b) => s.t >= b.at).at(-1) ?? s.blocks[0],
      has = (k) => s.blocks.some((b) => b.kind === k && s.t >= b.at);
    const mood =
      has('number') || (s.i === 0 && s.t < 1.2)
        ? 'shock'
        : has('yes') || s.last
          ? 'happy'
          : has('no')
            ? 'doubt'
            : main.i % 2
              ? 'happy'
              : 'flat';
    const arm = has('number')
      ? 'up'
      : has('no') && !has('yes')
        ? 'shrug'
        : ['item', 'yes', 'row', 'total', 'picture'].includes(main.kind)
          ? 'point'
          : s.i % 3 === 1
            ? 'shrug'
            : 'rest';
    const who = s.cast[0],
      bob = (s.scene.loud[Math.floor(s.t * 30)] ?? 0) * 10;
    const pose = {
      mid: { x: 540, y: 1370, size: 430 },
      close: { x: 540, y: 1390, size: 540 },
      side: { x: 380, y: 1380, size: 430 },
      side2: { x: 700, y: 1380, size: 430, flip: true },
    }[shot];
    if (!K.closeUp(s)) this.board(s, K, shot === 'close' ? { x: 90, y: 220, w: 900, h: 590 } : { x: 80, y: 220, w: 920, h: 680 });
    const jump = s.beat(0) === 0 ? 60 : s.beat(0) === 1 ? -26 : 0;
    s.actor(who, {
      ...pose,
      y: pose.y + jump - bob,
      mood,
      arm,
      look: [shot === 'side' ? 0.5 : 0, arm === 'point' ? -0.7 : -0.1],
      tilt: ((s.i % 3) - 1) * 0.05 + (main.i % 2 ? 0.03 : -0.02),
      line: 13,
    });
    x.restore();
    K.drawCaption(s, { font: 'LilitaOne', max: 88, y: 1560, color: '#fff', hot: '#ffe14d', outline: LINE });
  },

  // the thing they're presenting: a big wobbly board with a thick outline
  board(s, K, box) {
    const { x } = s,
      drop = s.beat(0) === 0 ? -50 : s.beat(0) === 1 ? 14 : 0;
    x.save();
    x.translate(0, drop);
    x.fillStyle = LINE;
    x.beginPath();
    x.roundRect(box.x + 14, box.y + 18, box.w, box.h, 54);
    x.fill();
    x.fillStyle = '#fffaf0';
    x.strokeStyle = LINE;
    x.lineWidth = 13;
    x.beginPath();
    x.roundRect(box.x, box.y, box.w, box.h, 54);
    x.fill();
    x.stroke();
    K.drawBlocks(
      s,
      { x: box.x + 54, y: box.y + 40, w: box.w - 108, h: box.h - 80 },
      {
        name: 'toon',
        font: 'LilitaOne',
        ink: LINE,
        hot: HOT,
        title: '#2f6fd0',
        small: '#2f6fd0',
        amount: '#2f6fd0',
        wobble: 0.004,
        picture: (e, z) => K.sticker(e, z),
        bullet: (q, n, cx, cy, r) => {
          q.fillStyle = ['#ff7a3d', '#2f9e6e', '#2f6fd0', '#b14bd6'][n - 1];
          q.strokeStyle = LINE;
          q.lineWidth = 9;
          q.beginPath();
          q.arc(cx, cy, r, 0, 7);
          q.fill();
          q.stroke();
          q.fillStyle = '#fff';
          q.font = `${r * 1.35}px "LilitaOne"`;
          q.textAlign = 'center';
          q.fillText(n, cx, cy + r * 0.46);
          q.textAlign = 'left';
        },
      },
    );
    x.restore();
  },
};
