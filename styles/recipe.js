// A stained recipe card on a tomato-red kitchen table, with ingredients dropped in around it.
const INK = '#3a2418',
  RED = '#d43a22',
  GREEN = '#3b7a3a';
// the only inks on the cheap stickers and packaging these pictures are meant to be
const PRINT = ['#3a2418', '#d43a22', '#f0b13c', '#5f9a4a', '#fff3d6', '#c9b79a', '#8a4a2a', '#33363d', '#a9cdd3'];
export default {
  name: 'recipe',
  title: 'Recipe card',
  about: 'An index card with sauce stains and ingredients landing around it. Made for food.',
  goodFor: ['food', 'recipes', 'restaurants', 'small business', 'lists'],
  aka: ['food', 'recipe', 'cooking'],
  voiceStyle: 'calm',
  captionAt: { y: 1460, size: 0.7 },
  step: 12,
  music: 'cafe',
  sounds: {
    scene: 'plate',
    item: 'plate',
    number: 'bell',
    picture: 'plate',
    total: 'bell',
    yes: 'plate',
    cross: 'scratch',
    big: 'none',
  },
  draw(s, K) {
    const { x } = s,
      bg = ['#e2583a', '#f0b13c', '#7fa65a', '#e98f7a'][s.i % 4],
      foods = s.keep('foods', () => {
        const own = s.scenes.flatMap((z) => z.blocks.map((b) => b.picture)).filter(Boolean);
        return own.length > 2 ? [...new Set(own)] : [...new Set([...own, '🧂', '🌿', '🧄', '🥄', '🧅', '🍽️'])];
      });
    K.camera(s);
    x.drawImage(
      s.keep('cloth' + bg, () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d');
        q.fillStyle = bg;
        q.fillRect(0, 0, s.W, s.H);
        q.fillStyle = 'rgba(255,255,255,.13)';
        for (let j = -1; j < 24; j++)
          for (let i = -1; i < 14; i++) {
            const a = i * 90 + (j % 2 ? 45 : 0),
              b = j * 84;
            q.beginPath();
            q.ellipse(a, b, 16, 26, (i + j) % 2 ? 0.7 : -0.7, 0, 7);
            q.fill();
          }
        q.drawImage(K.noise(s.W, s.H, 'cl', { alpha: 40 }), 0, 0);
        const g = q.createLinearGradient(0, 0, s.W, s.H);
        g.addColorStop(0, 'rgba(255,240,200,.28)');
        g.addColorStop(1, 'rgba(60,10,0,.35)');
        q.fillStyle = g;
        q.fillRect(0, 0, s.W, s.H);
        return c;
      }),
      0,
      0,
    );
    const spots = [
        [130, 170, 230, -0.3],
        [940, 190, 250, 0.4],
        [120, 1560, 270, 0.2],
        [930, 1590, 290, -0.25],
        [530, 1740, 230, 0.1],
      ],
      r = K.rng('food' + s.i);
    // Each ingredient is drawn once with its shadow, then only placed, because blurring a shadow on every frame is slow.
    spots.forEach(([a, b, z, rot], i) => {
      const turn = rot + (r() - 0.5) * 0.5,
        k = Math.floor((s.t - i * 0.08) * 12);
      if (k < 0) return;
      const e = foods[(i + s.i * 2) % foods.length],
        big = k === 0 ? 1.25 : 1,
        size = z * 1.7 * big;
      const p = s.keep(`food/${s.i}/${i}`, () => {
        const c = K.make(z * 1.7, z * 1.7),
          q = c.getContext('2d');
        q.translate(z * 0.85, z * 0.85);
        q.rotate(turn);
        K.shadow(q, 'rgba(60,15,0,.45)', 14, 8, 12);
        q.drawImage(K.sticker(e, 300, '#fff', null, PRINT), -z / 2, -z / 2, z, z);
        return c;
      });
      x.drawImage(p, a - size / 2, b - size / 2, size, size);
    });
    const tilt = s.i % 2 ? 0.016 : -0.018,
      k = s.beat(0);
    x.save();
    x.translate(540, 770 + (k === 0 ? 60 : 0));
    x.rotate(tilt);
    x.translate(-540, -770);
    x.drawImage(
      s.keep('card' + (s.i % 3), () => {
        const c = K.make(s.W, 1500),
          q = c.getContext('2d'),
          z = K.rng('rc' + (s.i % 3));
        K.shadow(q, 'rgba(60,15,0,.5)', 36, 10, 24);
        q.fillStyle = '#fffbef';
        q.beginPath();
        q.roundRect(90, 300, 900, 960, 18);
        q.fill();
        K.noShadow(q);
        q.save();
        q.clip();
        q.fillStyle = 'rgba(212,58,34,.8)';
        q.fillRect(90, 392, 900, 5);
        q.fillStyle = 'rgba(70,130,190,.28)';
        for (let y = 480; y < 1260; y += 82) q.fillRect(90, y, 900, 3);
        for (let i = 0; i < 3; i++) {
          const a = 150 + z() * 780,
            b = 420 + z() * 800,
            R = 40 + z() * 60;
          q.strokeStyle = `rgba(150,80,30,${0.14 + z() * 0.1})`;
          q.lineWidth = 9;
          q.beginPath();
          q.arc(a, b, R, z() * 3, 4 + z() * 3);
          q.stroke();
          q.fillStyle = 'rgba(205,70,20,.13)';
          for (let j = 0; j < 7; j++) {
            q.beginPath();
            q.arc(a + (z() - 0.5) * 240, b + (z() - 0.5) * 200, 4 + z() * 13, 0, 7);
            q.fill();
          }
        }
        q.drawImage(K.noise(s.W, 1500, 'rcn', { alpha: 26 }), 0, 0);
        q.restore();
        return c;
      }),
      0,
      0,
    );
    K.drawBlocks(
      s,
      { x: 140, y: 316, w: 800, h: 920 },
      {
        name: 'recipe',
        font: 'Chewy',
        ink: INK,
        hot: RED,
        title: RED,
        number: RED,
        small: GREEN,
        amount: GREEN,
        yes: GREEN,
        max: 190,
        itemMax: 112,
        minorMax: 78,
        room: { title: 0.55 },
        enter: 'pop',
        picture: (e, z) => K.sticker(e, z, '#fff', null, PRINT),
        bullet: (g, n, cx, cy, r) => {
          g.strokeStyle = INK;
          g.lineWidth = 6;
          g.strokeRect(cx - r * 0.7, cy - r * 0.7, r * 1.4, r * 1.4);
          g.strokeStyle = GREEN;
          g.lineWidth = 11;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(cx - r * 0.4, cy);
          g.lineTo(cx - r * 0.05, cy + r * 0.4);
          g.lineTo(cx + r * 0.8, cy - r * 0.8);
          g.stroke();
        },
      },
    );
    x.restore();
    x.restore();
    K.drawCaption(s, { font: 'Chewy', y: 1385, max: 88, color: '#fff', hot: '#ffe36b', outline: INK });
  },
};
