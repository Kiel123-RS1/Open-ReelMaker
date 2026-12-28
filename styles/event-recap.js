// Prints dropped on a table one after another. The newest one is still moving.
import { clip } from './_clip.js';
export default clip({
  name: 'event-recap',
  title: 'Event recap',
  about: 'Your clips land on a table as printed photos, one per phrase, with the newest still moving. For parties and trips.',
  goodFor: ['events', 'weddings', 'parties', 'school', 'travel', 'team'],
  aka: ['recap', 'event recap', 'photo pile', 'memories'],
  voiceStyle: 'friend',
  music: 'bounce',
  captionAt: { y: 1600, size: 0.7 },
  sounds: { scene: 'slap', number: 'slap', item: 'slap', total: 'slap', yes: 'slap' },
  words: {
    font: 'Chewy',
    y: 1610,
    w: 900,
    lines: 1,
    h: 120,
    max: 96,
    color: '#fff',
    hot: '#ffd35c',
    outline: '#3a1f2b',
    outlineWidth: 18,
  },
  edit({ s, x, K, clip, words, n, f }) {
    x.drawImage(
      s.keep('table', () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d'),
          r = K.rng('table');
        q.fillStyle = '#b5654a';
        q.fillRect(0, 0, s.W, s.H);
        for (let i = 0; i < 260; i++) {
          q.strokeStyle = `rgba(${r() > 0.5 ? '255,220,190' : '70,20,20'},${r() * 0.12})`;
          q.lineWidth = 1 + r() * 4;
          const y = r() * s.H;
          q.beginPath();
          q.moveTo(0, y);
          q.bezierCurveTo(300, y + r() * 30, 700, y - r() * 30, s.W, y + r() * 14);
          q.stroke();
        }
        return c;
      }),
      0,
      0,
    );
    // stills of the phrases before this one, then the live one on top
    const total = Math.min(4, n + 1);
    for (let i = n + 1 - total; i <= n; i++) {
      const r = K.rng(`p${s.i}/${i}`),
        live = i === n,
        k = live ? [1.35, 1.1, 0.97, 1][Math.min(3, f)] : 1,
        W = 800,
        H = 960;
      x.save();
      x.translate(540 + (r() - 0.5) * (live ? 50 : 170), 850 + (r() - 0.5) * (live ? 40 : 160));
      x.rotate((r() - 0.5) * (live ? 0.1 : 0.34));
      x.scale(k, k);
      K.shadow(x, 'rgba(40,12,10,.5)', live ? 34 : 16, 6, live ? 22 : 9);
      x.fillStyle = '#fdfaf3';
      x.fillRect(-W / 2, -H / 2, W, H);
      K.noShadow(x);
      if (live) clip(-W / 2 + 34, -H / 2 + 34, W - 68, H - 190, { zoom: 1.02 + (i % 3) * 0.16, px: ((i % 3) - 1) * 40 });
      else {
        const still = s.keep(`p${s.i}/${i}`, () => {
          const c = K.make(366, 385),
            q = c.getContext('2d');
          if (s.footage) K.cover(q, s.footage, 0, 0, 366, 385, 1.02 + (i % 3) * 0.16);
          else ((q.fillStyle = ['#5c7f77', '#c98a4b', '#7a5c8a'][i % 3]), q.fillRect(0, 0, 366, 385));
          return c;
        });
        x.drawImage(still, -W / 2 + 34, -H / 2 + 34, W - 68, H - 190);
      }
      x.restore();
    }
    words(
      { x: 110, y: 230, w: 860, h: 420 },
      {
        font: 'Chewy',
        ink: '#fff',
        hot: '#ffd35c',
        enter: 'pop',
        max: 150,
        itemMax: 96,
        minorMax: 70,
        numberMax: 290,
        gap: 6,
        paper: (q) => K.shadow(q, 'rgba(50,15,15,.95)', 18, 0, 5),
      },
    );
    K.noShadow(x);
  },
});
