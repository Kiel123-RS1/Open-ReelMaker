// An 8-bit game. Every frame is drawn small and blown up, so the pixels are real.
const P = {
  sky: '#1b1140',
  sky2: '#3b1f6b',
  sun: '#ff7a5c',
  hill: '#2a5a5c',
  hill2: '#163a47',
  ground: '#7fc96b',
  dirt: '#9c5a34',
  ink: '#fff6d8',
  hot: '#ffd23f',
  red: '#ff4d5e',
  blue: '#58c7f0',
  green: '#7fd14f',
};
const Z = 5; // screen pixels per game pixel
export default {
  name: 'pixel',
  title: '8-bit game',
  about: 'A side-scrolling game with coins, lives and a dialogue box.',
  goodFor: ['gaming', 'tech', 'coding', 'money', 'motivation'],
  aka: ['8-bit', 'pixel', 'retro game', 'game'],
  voiceStyle: 'hyped',
  captionAt: { y: 1180, size: 0.76 },
  step: 15,
  music: 'chip',
  sounds: { scene: 'blip', item: 'coin', number: 'coin', total: 'coin', yes: 'coin', cross: 'hurt', picture: 'blip', no: 'blip' },
  draw(s, K) {
    const w = s.W / Z,
      h = s.H / Z,
      c = s.keep('px', () => K.make(w, h)),
      q = c.getContext('2d'),
      walk = Math.floor(s.time * 34);
    q.reset();
    q.imageSmoothingEnabled = false;
    q.drawImage(
      s.keep('sky', () => {
        const g = K.make(w, h),
          a = g.getContext('2d'),
          r = K.rng('stars');
        [P.sky, '#241552', '#2f1a60', P.sky2, '#5a2a78', '#8a3a76', '#c2526b'].forEach((col, i) => {
          a.fillStyle = col;
          a.fillRect(0, i * 34, w, 260);
        });
        for (let i = 0; i < 40; i++) {
          a.fillStyle = P.ink;
          a.fillRect(Math.floor(r() * w), Math.floor(r() * 110), 1, 1);
        }
        a.fillStyle = P.sun;
        for (let y = -26; y <= 26; y++) {
          const l = Math.floor(Math.sqrt(26 * 26 - y * y));
          if (y < 4 || y % 4) a.fillRect(150 - l, 196 + y, l * 2, 1);
        }
        return g;
      }),
      0,
      0,
    );
    for (const [col, base, amp, sp, f] of [
      [P.hill2, 226, 26, 0.12, 0.031],
      [P.hill, 248, 15, 0.3, 0.05],
    ]) {
      q.fillStyle = col;
      for (let i = 0; i < w; i += 2) {
        const v = Math.floor(((Math.sin((i + walk * sp) * f) + Math.sin((i + walk * sp) * f * 2.3) * 0.5) * amp) / 2) * 1;
        q.fillRect(i, base - amp + v, 2, h);
      }
    }
    const gy = 292;
    q.fillStyle = P.ground;
    q.fillRect(0, gy, w, h);
    q.fillStyle = P.dirt;
    q.fillRect(0, gy + 5, w, h);
    q.fillStyle = 'rgba(0,0,0,.2)'; // pebbles
    for (let i = 0; i < 30; i++) {
      const bx = ((((i * 16 - walk) % (w + 32)) + w + 32) % (w + 32)) - 16;
      for (let j = 0; j < 5; j++) q.fillRect(Math.floor(bx) + ((i * 7 + j * 11) % 13), gy + 10 + j * 12 + ((i * 5) % 7), 3, 2);
    }
    // the player: a tiny Tala, and a coin for each thing that lands
    const landed = s.blocks.filter((b) => s.t >= b.at),
      k = landed.length ? s.beat(landed.at(-1)) : 9,
      jump = [0, 9, 15, 18, 18, 15, 9, 0][k] ?? 0,
      hurt = landed.at(-1)?.kind === 'no' && s.frame % 4 < 2;
    if (!hurt) hero(q, 34, gy - 29 - jump, jump ? 1 : Math.floor(s.time * 8) % 2);
    if (k < 9 && !['no'].includes(landed.at(-1)?.kind)) {
      const cy = gy - 58 - Math.min(k, 6) * 3,
        cw = [7, 5, 2, 5][k % 4];
      q.fillStyle = '#b5700f';
      q.fillRect(48 - cw, cy, cw * 2, 11);
      q.fillStyle = P.hot;
      q.fillRect(48 - cw + 1, cy + 1, Math.max(1, cw * 2 - 2), 9);
    }
    q.fillStyle = 'rgba(10,6,30,.82)';
    q.fillRect(9, 45, w - 18, 158);
    q.fillStyle = P.ink;
    q.fillRect(11, 47, w - 22, 1);
    q.fillRect(11, 200, w - 22, 1);
    q.fillRect(11, 47, 1, 154);
    q.fillRect(w - 12, 47, 1, 154);
    q.font = '8px "PressStart"';
    q.textBaseline = 'alphabetic';
    q.fillStyle = P.ink;
    q.fillText(`STAGE ${s.i + 1}`, 12, 38);
    q.fillStyle = P.hot;
    q.fillText(
      'x' + String(s.scenes.slice(0, s.i).reduce((a, z) => a + z.blocks.length, 0) + landed.length).padStart(2, '0'),
      92,
      38,
    );
    q.fillStyle = P.red;
    for (let i = 0; i < 3; i++)
      if (!(s.blocks.some((b) => b.kind === 'no') && i === 2 && landed.some((b) => b.kind === 'yes'))) heart(q, 160 + i * 14, 30);
    const { x } = s,
      real = s.x;
    s.x = q; // same blocks as every other style, just on the small screen
    K.drawBlocks(
      s,
      { x: 18, y: 54, w: w - 36, h: 140 },
      {
        name: 'pixel',
        font: 'PressStart',
        ink: P.ink,
        hot: P.hot,
        number: P.hot,
        title: P.blue,
        small: P.blue,
        amount: P.green,
        yes: P.green,
        no: P.ink,
        max: 24,
        itemMax: 10,
        minorMax: 10,
        numberMax: 32,
        leading: 1.4,
        gap: 5,
        enter: 'type',
        perBeat: 3,
        picture: (e, z) => pix(K, e, z),
        bullet: (g, n, cx, cy, r) => {
          g.fillStyle = P.hot;
          g.fillRect(Math.round(cx) - 5, Math.round(cy) - 5, 11, 11);
          g.fillStyle = P.sky;
          g.font = '8px "PressStart"';
          g.textAlign = 'center';
          g.fillText(n, Math.round(cx) + 1, Math.round(cy) + 5);
          g.textAlign = 'left';
        },
        rule: (g, a, y, l) => {
          g.fillStyle = P.ink;
          for (let i = 0; i < l; i += 4) g.fillRect(a + i, y, 2, 1);
        },
        strike: (g, a, y, l) => {
          g.fillStyle = P.red;
          g.fillRect(a - 3, Math.round(y) - 4, l + 6, 3);
        },
      },
    );
    s.x = real;
    // hard pixels: snap every colour edge
    x.imageSmoothingEnabled = false;
    const d = q.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i++) d.data[i] = Math.min(255, Math.round(d.data[i] / 36) * 36);
    q.putImageData(d, 0, 0);
    x.drawImage(c, 0, 0, s.W, s.H);
    x.imageSmoothingEnabled = true;
    K.drawCaption(s, {
      font: 'PressStart',
      y: 1125,
      max: 46,
      h: 60,
      w: 960,
      color: P.ink,
      hot: P.hot,
      outline: '#0a061e',
      outlineWidth: 18,
      upper: true,
    });
    x.fillStyle = 'rgba(0,0,0,.13)';
    for (let i = 0; i < s.H; i += Z) x.fillRect(0, i, s.W, 1);
  },
};
// Tala, twelve pixels wide.
function hero(q, x, y, f) {
  const m = [
      '.oo......oo.',
      'opo......opo',
      'oooooooooooo',
      'oyyyooooyyyo',
      'oykkyooykkyo',
      'oykkyooykkyo',
      'ooyyo..oyyoo',
      '.ooo.kk.ooo.',
      '..occccccco.',
      '...uuuuuu...',
      '.ouuuuuuuuo.',
      '..uuuuuuuu..',
    ],
    c = { o: '#9a6a3f', p: '#f0b59a', y: '#ffc52e', k: '#1b1140', c: '#f2dcc0', u: P.blue };
  m.forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (c[v]) {
        q.fillStyle = c[v];
        q.fillRect(x + i * 2 - 1, y + 1 + j * 2, 2, 2);
      }
    }),
  );
  q.fillStyle = c.o;
  q.fillRect(x + (f ? 3 : 6), y + 25, 5, 4);
  q.fillRect(x + (f ? 15 : 12), y + 25, 5, 4);
}
function heart(q, x, y) {
  ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, j) =>
    [...r].forEach((v, i) => v === '#' && q.fillRect(x + i, y + j, 1, 1)),
  );
}
function pix(K, e, z) {
  z = Math.floor(z);
  const c = K.make(z, z),
    x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(K.pictogram(e, z * 4), 0, 0, z, z);
  const d = x.getImageData(0, 0, z, z);
  for (let i = 0; i < d.data.length; i += 4) {
    const a = d.data[i + 3];
    d.data[i + 3] = a > 110 ? 255 : 0;
  }
  x.putImageData(d, 0, 0);
  return c;
}
