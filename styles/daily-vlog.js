// Clips on a page of a diary: soft corners, a date in pen, an arrow or a heart scribbled where it matters.
import { clip } from './_clip.js';
const PAGE = ['#fbf3e4', '#f7e7e6', '#e9f0e6', '#e8edf5'];
export default clip({
  name: 'daily-vlog',
  title: 'Diary vlog',
  about: 'Your clips as pages of a diary, with handwriting, small doodles and soft colours. Cosy and personal.',
  goodFor: ['vlogs', 'daily life', 'study', 'cafes', 'couples', 'travel'],
  aka: ['daily vlog', 'diary', 'aesthetic vlog', 'day in my life'],
  voiceStyle: 'friend',
  music: 'ukulele',
  captionAt: { y: 1560, size: 0.66 },
  sounds: { scene: 'page', number: 'pen', item: 'pen', total: 'pen', yes: 'pen' },
  words: { font: 'GochiHand', y: 1560, w: 860, lines: 2, h: 170, max: 88, color: '#4a3f3b', hot: '#c65a4a', bold: 0.02 },
  edit({ s, x, K, clip, grade, words, text, n }) {
    x.fillStyle = PAGE[s.i % 4];
    x.fillRect(0, 0, s.W, s.H);
    x.fillStyle = 'rgba(90,70,60,.1)';
    for (let a = 40; a < s.W; a += 54) for (let b = 40; b < s.H; b += 54) x.fillRect(a, b, 5, 5);
    const lean = [-0.018, 0.014, -0.008][s.i % 3];
    x.save();
    x.translate(540, 850);
    x.rotate(lean + (s.t < 0.1 ? 0.02 : 0));
    x.translate(-540, -850);
    K.shadow(x, 'rgba(70,50,40,.35)', 26, 4, 14);
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(90, 230, 900, 1190, 46);
    x.fill();
    K.noShadow(x);
    clip(116, 256, 848, 1138, { round: 30, zoom: 1.03 + (n % 2) * 0.1, px: n % 2 ? 24 : 0 });
    grade(
      [
        ['soft-light', '#ffe3c9', 0.35],
        ['screen', '#3a2a28', 0.25],
      ],
      [116, 256, 848, 1138],
    );
    x.restore();
    const pen = '#4a3f3b';
    text((s.handle || s.reel.title || '').slice(0, 26), 96, 196, '62px "GochiHand"', pen);
    text(
      `${String(Math.floor(9 + s.i * 1.5) % 12 || 12)}:${['05', '40', '15', '30'][s.i % 4]}`,
      984,
      196,
      '62px "GochiHand"',
      '#c65a4a',
      'right',
    );
    // a doodle, drawn in three goes
    const k = Math.min(3, Math.floor(s.t * 8));
    x.strokeStyle = '#fff';
    x.lineWidth = 9;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    if (s.i % 3 === 0) {
      x.moveTo(830, 330);
      if (k > 0) x.bezierCurveTo(780, 270, 720, 340, 830, 420);
      if (k > 1) x.bezierCurveTo(940, 340, 880, 270, 830, 330);
    } else if (s.i % 3 === 1) for (let i = 0; i < k + 1; i++) (x.moveTo(840 + i * 34, 330), x.lineTo(820 + i * 44, 390));
    else {
      x.moveTo(180, 1220);
      if (k > 0) x.quadraticCurveTo(260, 1130, 340, 1210);
      if (k > 1) (x.lineTo(300, 1205), x.moveTo(340, 1210), x.lineTo(338, 1168));
    }
    x.stroke();

    words(
      { x: 170, y: 320, w: 740, h: 620 },
      {
        font: 'GochiHand',
        bold: 0.02,
        ink: '#fff',
        hot: '#ffe08a',
        title: '#ffe08a',
        align: 'left',
        enter: 'write',
        max: 150,
        itemMax: 100,
        numberMax: 260,
        gap: 12,
        paper: (q) => K.shadow(q, 'rgba(40,25,20,.75)', 16, 0, 4),
      },
    );
    K.noShadow(x);
  },
});
