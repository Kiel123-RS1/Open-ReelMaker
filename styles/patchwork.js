// A quilt sewn out of patterned squares. A few patches turn over on every phrase to show their other side.
import { world } from './_world.js';
const C = ['#c8483e', '#e8b04a', '#4f8a7c', '#5b6fa8', '#d98a9e', '#f1e2c4'];
export default world({
  name: 'patchwork',
  title: 'Patchwork quilt',
  about: 'A quilt of patterned squares with stitches, where a few patches flip over on every phrase. Cosy and handmade.',
  goodFor: ['family', 'home', 'crafts', 'memories', 'kids', 'bedtime stories'],
  aka: ['quilt', 'patchwork', 'fabric', 'sewing', 'grandma'],
  voiceStyle: 'elder',
  music: 'ukulele',
  sounds: { scene: 'paper', number: 'paper', item: 'paper', total: 'bell', yes: 'paper' },
  back(q, { W, H }) {
    q.fillStyle = '#6b3b33';
    q.fillRect(0, 0, W, H);
  },
  live({ x, s, n, p, K, art, beat }) {
    const Z = 180;
    const patch = (k) =>
      art('q' + k, Z, Z, (q) => {
        const c = C[k % 6],
          d = C[(k * 5 + 2) % 6] === c ? C[(k + 1) % 6] : C[(k * 5 + 2) % 6],
          kind = k % 7;
        q.fillStyle = c;
        q.fillRect(0, 0, Z, Z);
        q.fillStyle = d;
        if (kind === 0)
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 5; j++) (q.beginPath(), q.arc(18 + i * 36 + (j % 2) * 18, 18 + j * 36, 9, 0, 7), q.fill());
        else if (kind === 1) for (let i = 0; i < 9; i += 2) q.fillRect(i * 20, 0, 20, Z);
        else if (kind === 2)
          for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) (i + j) % 2 && q.fillRect(i * 30, j * 30, 30, 30);
        else if (kind === 3) (q.beginPath(), q.moveTo(0, 0), q.lineTo(Z, 0), q.lineTo(0, Z), q.fill());
        else if (kind === 4)
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 6.283;
            q.beginPath();
            q.ellipse(90 + Math.cos(a) * 34, 90 + Math.sin(a) * 34, 30, 15, a, 0, 7);
            q.fill();
          }
        else if (kind === 5) (q.beginPath(), q.moveTo(90, 10), q.lineTo(170, 90), q.lineTo(90, 170), q.lineTo(10, 90), q.fill());
        else
          for (let i = -4; i < 9; i++)
            (q.beginPath(),
              q.moveTo(i * 40, 0),
              q.lineTo(i * 40 + 14, 0),
              q.lineTo(i * 40 + 194, Z),
              q.lineTo(i * 40 + 180, Z),
              q.fill());
        q.drawImage(K.noise(Z, Z, 'cloth', { alpha: 30, scale: 2 }), 0, 0);
        q.fillStyle = 'rgba(0,0,0,.14)';
        q.fillRect(0, Z - 10, Z, 10);
        q.fillRect(Z - 10, 0, 10, Z);
        q.strokeStyle = 'rgba(255,250,235,.85)';
        q.lineWidth = 4;
        q.setLineDash([13, 9]);
        q.strokeRect(13, 13, Z - 26, Z - 26);
      });
    const step = s.scenes.slice(0, s.i).reduce((a, q) => a + q.chunks.length, 0) + n;
    for (let i = 0; i < 66; i++) {
      const r = K.rng('pq' + i),
        first = Math.floor(r() * 42),
        when = Math.floor(r() * 5),
        turns = Math.floor((step + when) / 5),
        now = (step + when) % 5 === 0 && step > 0,
        k = now ? beat([0.6, 0.15, 0.3, 0.8, 1], p) : 1,
        old = now && p < 1,
        a = (i % 6) * Z,
        y = Math.floor(i / 6) * Z - 30;
      const pic = patch((first + (turns - (old ? 1 : 0)) * 11 + 42) % 42);
      x.drawImage(pic, a + (Z * (1 - k)) / 2, y, Z * k, Z);
    }
  },
  box: { x: 100, y: 290, w: 880, h: 760, pad: 80 },
  move: 'fold',
  panel(x, a, { K, s }) {
    K.shadow(x, 'rgba(50,20,15,.6)', 26, 0, 12);
    x.fillStyle = '#fbf2de';
    x.fillRect(a.x, a.y, a.w, a.h);
    K.noShadow(x);
    x.drawImage(
      s.keep('linen', () => K.noise(880, 760, 'linen', { alpha: 22, scale: 2 })),
      a.x,
      a.y,
    );
    x.strokeStyle = C[s.i % 4];
    x.lineWidth = 9;
    x.lineCap = 'round';
    x.setLineDash([26, 20]);
    x.strokeRect(a.x + 32, a.y + 32, a.w - 64, a.h - 64);
    x.setLineDash([]);
  },
  skin: ({ s }) => ({
    font: 'LilitaOne',
    ink: '#4a2822',
    hot: ['#c8483e', '#a8741a', '#3b7466', '#47598f'][s.i % 4],
    enter: 'pop',
    max: 150,
    itemMax: 82,
    numberMax: 230,
  }),
  words: {
    font: 'LilitaOne',
    y: 1450,
    w: 940,
    lines: 1,
    h: 110,
    max: 88,
    color: '#4a2822',
    hot: '#c8483e',
    back: (x, w, h) => (
      (x.fillStyle = '#fbf2de'),
      x.beginPath(),
      x.roundRect(-w / 2 - 44, -h / 2 - 22, w + 88, h + 44, 20),
      x.fill(),
      (x.strokeStyle = '#c8483e'),
      (x.lineWidth = 6),
      x.setLineDash([18, 14]),
      x.beginPath(),
      x.roundRect(-w / 2 - 30, -h / 2 - 9, w + 60, h + 18, 12),
      x.stroke(),
      x.setLineDash([])
    ),
  },
});
