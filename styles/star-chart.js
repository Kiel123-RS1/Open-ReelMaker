// A sky chart. Each scene joins up a new constellation, one line per beat, while the rings turn very slowly.
import { world } from './_world.js';
const SHAPES = [
  [
    [190, 1120],
    [330, 1010],
    [470, 1090],
    [640, 1030],
    [800, 1140],
    [900, 1060],
  ],
  [
    [250, 1260],
    [400, 1180],
    [380, 1010],
    [560, 960],
    [700, 1080],
    [860, 1040],
  ],
  [
    [210, 1000],
    [340, 1130],
    [520, 1180],
    [690, 1130],
    [830, 1000],
    [520, 1180],
  ],
  [
    [300, 1230],
    [420, 1050],
    [560, 1220],
    [680, 1030],
    [820, 1210],
  ],
];
export default world({
  name: 'star-chart',
  title: 'Star chart',
  about: 'A night-sky chart in gold and navy. A new constellation joins up star by star in every scene. Quiet and curious.',
  goodFor: ['science', 'space', 'facts', 'history', 'zodiac', 'bedtime stories'],
  aka: ['star chart', 'constellation', 'astronomy', 'night sky'],
  voiceStyle: 'documentary',
  music: 'lantern',
  sounds: { scene: 'none', number: 'bell', item: 'tick', total: 'bell', yes: 'bell' },
  back(q, { W, H, r, dot, glow }) {
    q.fillStyle = '#0c1430';
    q.fillRect(0, 0, W, H);
    glow(q, 540, 900, 1000, '52,74,150', 0.5);
    for (let i = 0; i < 420; i++) dot(q, r() * W, r() * H, r() ** 3 * 4 + 0.8, `rgba(236,226,196,${0.2 + r() * 0.6})`);
  },
  live({ x, t, s, line, dot, star, art }) {
    const ring = art('ring', 1500, 1500, (q) => {
      q.translate(750, 750);
      q.strokeStyle = 'rgba(217,185,110,.5)';
      q.lineWidth = 3;
      for (const R of [560, 590, 730]) (q.beginPath(), q.arc(0, 0, R, 0, 7), q.stroke());
      for (let i = 0; i < 180; i++) {
        q.rotate(Math.PI / 90);
        q.beginPath();
        q.moveTo(0, -590);
        q.lineTo(0, -590 - (i % 15 ? 14 : 40));
        q.stroke();
      }
      q.fillStyle = 'rgba(217,185,110,.7)';
      q.font = '34px "OldStandardBold"';
      q.textAlign = 'center';
      for (let i = 0; i < 12; i++) (q.rotate(Math.PI / 6), q.fillText(`${(i + 1) * 30}°`, 0, -660));
    });
    x.save();
    x.translate(540, 900);
    x.rotate(t * 0.02);
    x.drawImage(ring, -750, -750);
    x.restore();
    const shape = SHAPES[s.i % 4],
      done = s.t * 3.2;
    x.lineCap = 'round';
    for (let i = 0; i < shape.length; i++) {
      if (i && done > i - 1) {
        const k = Math.min(1, done - i + 1),
          a = shape[i - 1],
          b = shape[i];
        line(x, [a, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]], '#d9b96e', 4);
      }
      if (done >= i) star(x, ...shape[i], 24, 8, 4, '#fff6da');
      else dot(x, ...shape[i], 5, '#fff6da');
    }
  },
  box: { x: 130, y: 270, w: 820, h: 620 },
  skin: {
    font: 'Yeseva',
    numberFont: 'Gloock',
    ink: '#f6ecd0',
    hot: '#f0c35c',
    enter: 'write',
    perBeat: 0.35,
    max: 140,
    numberMax: 250,
    itemMax: 76,
    paper: (x) => ((x.shadowColor = '#0c1430'), (x.shadowBlur = 30)),
  },
  words: { font: 'Yeseva', y: 1500, color: '#f6ecd0', hot: '#f0c35c', max: 72, glow: '#0c1430' },
});
