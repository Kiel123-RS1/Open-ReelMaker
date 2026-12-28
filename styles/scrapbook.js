// A scrapbook spread on brown card: torn paper, washi tape, buttons and stickers, everything a bit crooked.
import { world } from './_world.js';
const TAPE = ['#f2a7a0', '#9fd0c4', '#f6d27a', '#b9b3e3'];
export default world({
  name: 'scrapbook',
  title: 'Scrapbook',
  about: 'Torn paper, tape, buttons and crooked labels on brown card, stuck down one after another. Personal and warm.',
  goodFor: ['memories', 'family', 'crafts', 'relationships', 'travel', 'gifts'],
  aka: ['scrapbook', 'journal', 'washi tape'],
  voiceStyle: 'friend',
  music: 'ukulele',
  sounds: { scene: 'paper', number: 'tape', item: 'paper', total: 'tape', yes: 'tape' },
  each: true,
  back(q, { W, H, K, r, s, dot, star }) {
    q.fillStyle = '#b98d5e';
    q.fillRect(0, 0, W, H);
    q.drawImage(K.noise(W, H, 'kraft', { alpha: 46, scale: 2 }), 0, 0);
    // scraps under everything
    for (const [a, y, w, h, c, turn] of [
      [60, 160, 460, 520, '#e8d6b3', -0.06],
      [560, 1100, 480, 460, '#dfe5d6', 0.07],
      [40, 1220, 400, 360, '#f1c9b8', 0.05],
    ]) {
      q.save();
      q.translate(a + w / 2, y + h / 2);
      q.rotate(turn + (r() - 0.5) * 0.1);
      K.shadow(q, 'rgba(60,30,10,.4)', 12, 0, 5);
      q.fillStyle = c;
      K.sheet(q, -w / 2, -h / 2, w, h, K.rng(`s${s.i}${a}`), { rough: 9, torn: ['top', 'bottom', 'left', 'right'] });
      q.fill();
      K.noShadow(q);
      q.clip();
      q.strokeStyle = 'rgba(80,60,60,.22)';
      q.lineWidth = 3;
      if (a === 560) for (let i = -w / 2; i < w / 2; i += 34) (q.beginPath(), q.moveTo(i, -h), q.lineTo(i, h), q.stroke());
      else
        for (let i = -w / 2; i < w / 2; i += 44) for (let j = -h / 2; j < h / 2; j += 44) dot(q, i, j, 5, 'rgba(180,80,70,.35)');
      q.restore();
    }
    for (const [a, y, c] of [
      [940, 1050, '#c9503f'],
      [140, 1640, '#3f7f8c'],
      [960, 1700, '#e0a52e'],
    ]) {
      K.shadow(q, 'rgba(60,30,10,.5)', 8, 2, 5);
      dot(q, a, y, 42, c);
      K.noShadow(q);
      q.strokeStyle = 'rgba(255,255,255,.35)';
      q.lineWidth = 5;
      q.beginPath();
      q.arc(a, y, 32, 0, 7);
      q.stroke();
      for (const [i, j] of [
        [-9, -9],
        [9, -9],
        [-9, 9],
        [9, 9],
      ])
        dot(q, a + i, y + j, 5, 'rgba(40,20,10,.7)');
    }
    star(q, 890, 1350, 66, 30, 5, '#f6d27a', r());
  },
  box: { x: 110, y: 300, w: 860, h: 780, pad: 80 },
  move: 'slap',
  panel(x, a, { K, s }) {
    x.translate(540, 690);
    x.rotate([-0.022, 0.018, -0.01][s.i % 3]);
    x.translate(-540, -690);
    K.shadow(x, 'rgba(60,30,10,.5)', 22, 2, 11);
    x.fillStyle = '#fbf5e6';
    K.sheet(x, a.x, a.y, a.w, a.h, K.rng('sb' + (s.i % 4)), { rough: 7, torn: ['bottom'] });
    x.fill();
    K.noShadow(x);
    for (const [px, py, turn, c] of [
      [a.x + 60, a.y + 14, -0.5, 0],
      [a.x + a.w - 60, a.y + 14, 0.5, 1],
    ]) {
      x.save();
      x.translate(px, py);
      x.rotate(turn);
      x.globalAlpha = 0.86;
      x.fillStyle = TAPE[(s.i + c) % 4];
      x.fillRect(-120, -34, 240, 68);
      x.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = -110; i < 110; i += 40) x.fillRect(i, -34, 16, 68);
      x.restore();
    }
  },
  skin: {
    font: 'GochiHand',
    bold: 0.02,
    numberFont: 'CabinSketch',
    ink: '#3a2a22',
    hot: '#c0452f',
    enter: 'pop',
    wobble: 0.01,
    max: 160,
    itemMax: 98,
    numberMax: 230,
  },
  words: {
    font: 'GochiHand',
    bold: 0.02,
    y: 1470,
    w: 900,
    max: 100,
    color: '#3a2a22',
    hot: '#c0452f',
    back: (x, w, h) => ((x.fillStyle = '#fbf5e6'), x.fillRect(-w / 2 - 34, -h / 2 - 14, w + 68, h + 28)),
  },
});
