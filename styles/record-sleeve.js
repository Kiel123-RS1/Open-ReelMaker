// A record half out of its sleeve, turning at the right speed. The words are the cover art.
import { world } from './_world.js';
const SETS = [
  ['#e8542f', '#fbe9cf', '#2a1a3e'],
  ['#1f6f78', '#f6e7c1', '#f2a03d'],
  ['#f2c230', '#2b2118', '#c43a2b'],
  ['#463a86', '#f3dff0', '#ff9a5c'],
];
export default world({
  name: 'record-sleeve',
  title: 'Record sleeve',
  about: 'The words are the cover of an old record, with the disc turning beside it. Warm seventies colours.',
  goodFor: ['music', 'nostalgia', 'quotes', 'lifestyle', 'coffee', 'recommendations'],
  aka: ['vinyl', 'record', 'album cover', '70s', 'retro stripes'],
  voiceStyle: 'late-night',
  music: 'funk',
  sounds: { scene: 'scratch', number: 'thud', item: 'tick', total: 'bell', yes: 'bell' },
  each: true,
  back(q, { W, H, s, K }) {
    const [a, b, c] = SETS[s.i % 4];
    q.fillStyle = b;
    q.fillRect(0, 0, W, H);
    // stripes that bend round a corner
    for (const [i, col] of [a, c, a].entries()) {
      q.strokeStyle = col;
      q.lineWidth = 46;
      q.beginPath();
      q.moveTo(-60, 1700 + i * 70);
      q.lineTo(540, 1700 + i * 70);
      q.quadraticCurveTo(880 + i * 70, 1700 + i * 70, 880 + i * 70, 1350);
      q.lineTo(880 + i * 70, -60);
      q.stroke();
    }
    q.drawImage(K.noise(W, H, 'rs', { alpha: 16, scale: 2 }), 0, 0);
  },
  live({ x, t, s, art, beat, K }) {
    const disc = art('disc' + (s.i % 4), 800, 800, (q) => {
      q.translate(400, 400);
      const [a, b, c] = SETS[s.i % 4];
      q.fillStyle = '#141214';
      q.beginPath();
      q.arc(0, 0, 398, 0, 7);
      q.fill();
      for (let r = 150; r < 392; r += 7)
        ((q.strokeStyle = `rgba(255,255,255,${r % 49 < 7 ? 0.2 : 0.07})`),
          (q.lineWidth = 2),
          q.beginPath(),
          q.arc(0, 0, r, 0, 7),
          q.stroke());
      q.fillStyle = a;
      q.beginPath();
      q.arc(0, 0, 130, 0, 7);
      q.fill();
      q.fillStyle = b;
      q.fillRect(-130, -9, 260, 18);
      q.fillStyle = c;
      q.beginPath();
      q.arc(0, 0, 44, 0, 7);
      q.fill();
      q.fillStyle = b;
      q.beginPath();
      q.arc(0, 0, 12, 0, 7);
      q.fill();
    });
    x.save();
    x.translate(540, 1080 + beat([-240, -120, -40, 12, 0]) * (s.i ? 1 : 0));
    K.shadow(x, 'rgba(0,0,0,.4)', 30, 0, 14);
    x.beginPath();
    x.arc(0, 0, 396, 0, 7);
    x.fill();
    K.noShadow(x);
    x.save();
    x.rotate(t * 3.49); // 33 turns a minute
    x.drawImage(disc, -400, -400);
    x.restore();
    // the shine stays where the light is
    x.fillStyle = 'rgba(255,255,255,.09)';
    for (const a of [-0.9, 2.24]) (x.beginPath(), x.moveTo(0, 0), x.arc(0, 0, 394, a, a + 0.4), x.fill());
    x.restore();
  },
  box: { x: 110, y: 250, w: 860, h: 830, pad: 76 },
  move: 'left',
  panel(x, a, { K, s }) {
    const [c1] = SETS[s.i % 4];
    K.shadow(x, 'rgba(0,0,0,.45)', 34, 0, 16);
    x.fillStyle = c1;
    x.fillRect(a.x, a.y, a.w, a.h);
    K.noShadow(x);
    x.drawImage(
      s.keep('ringwear', () => {
        const c = K.make(860, 830),
          q = c.getContext('2d');
        q.strokeStyle = 'rgba(255,255,255,.12)';
        q.lineWidth = 26;
        q.beginPath();
        q.arc(430, 415, 370, 0, 7);
        q.stroke();
        q.drawImage(K.noise(860, 830, 'rw', { alpha: 22, scale: 3 }), 0, 0);
        return c;
      }),
      a.x,
      a.y,
    );
  },
  skin: ({ s }) => ({
    font: 'Chewy',
    ink: s.i % 4 === 2 ? '#2b2118' : '#fff6e4',
    hot: s.i % 4 === 2 ? '#a82a1d' : SETS[s.i % 4][2] === '#c43a2b' ? '#fff' : s.i % 4 === 0 ? '#ffd76a' : SETS[s.i % 4][2],
    enter: 'pop',
    align: 'left',
    max: 190,
    itemMax: 98,
    numberMax: 270,
  }),
  words: { font: 'Chewy', y: 1560, color: '#fff6e4', hot: '#ffd76a', max: 88, outline: '#2a1a1e', outlineWidth: 20 },
});
