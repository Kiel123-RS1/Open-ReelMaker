// A stadium LED board at night. Everything is made of lamps, and it wipes and flips like the real thing.
const Y = '#ffc23d',
  R = '#ff4a3a',
  W = '#fff3d6',
  G = '#5dff8f';
export default {
  name: 'scoreboard',
  title: 'Stadium board',
  about: 'Big LED lamps on a stadium screen with a running clock. For sport, gyms and competition.',
  goodFor: ['sports', 'fitness', 'motivation', 'gaming', 'lists'],
  aka: ['sports', 'scoreboard'],
  voiceStyle: 'hyped',
  captionAt: { y: 1560, size: 0.6 },
  step: 20,
  music: 'drums',
  sounds: {
    scene: 'buzzer',
    item: 'beep',
    number: 'crowd',
    total: 'crowd',
    yes: 'crowd',
    cross: 'buzzer',
    big: 'beep',
    row: 'beep',
  },
  draw(s, K) {
    const { x } = s,
      cell = 7,
      gw = 134,
      gh = 160,
      sm = s.keep('leds', () => K.make(gw, gh)),
      q = sm.getContext('2d');
    q.reset();
    // draw small, then light one lamp per pixel
    const big = s.keep('mid', () => K.make(gw * 3, gh * 3)),
      b = big.getContext('2d');
    b.reset();
    const real = s.x;
    s.x = b;
    K.drawBlocks(
      s,
      { x: 10, y: 14, w: gw * 3 - 20, h: gh * 3 - 28 },
      {
        name: 'score',
        font: 'ArchivoNarrow',
        upper: true,
        ink: W,
        hot: Y,
        number: Y,
        title: R,
        small: G,
        amount: Y,
        yes: G,
        no: W,
        max: 132,
        itemMax: 62,
        minorMax: 46,
        numberMax: 190,
        gap: 8,
        leading: 0.98,
        enter: 'cut',
        picture: (e, z) => K.pictogram(e, z),
        strike: (g, a, y, w) => {
          g.fillStyle = R;
          g.fillRect(a - 6, y - 6, w + 12, 12);
        },
        rule: (g, a, y, w) => {
          g.fillStyle = R;
          g.fillRect(a, y, w, 6);
        },
      },
    );
    s.x = real;
    q.imageSmoothingEnabled = true;
    q.imageSmoothingQuality = 'high';
    q.drawImage(big, 0, 0, gw, gh);
    const d = q.getImageData(0, 0, gw, gh).data,
      wipe = s.real < 0.22 ? (s.real / 0.22) * (gw + gh) : 1e9;
    x.drawImage(
      s.keep('stadium', () => {
        const c = K.make(s.W, s.H),
          a = c.getContext('2d'),
          r = K.rng('st'),
          g = a.createLinearGradient(0, 0, 0, s.H);
        g.addColorStop(0, '#0a1330');
        g.addColorStop(0.6, '#15224a');
        g.addColorStop(1, '#060a18');
        a.fillStyle = g;
        a.fillRect(0, 0, s.W, s.H);
        for (const px of [130, 950]) {
          const l = a.createRadialGradient(px, 60, 0, px, 60, 620);
          l.addColorStop(0, 'rgba(235,245,255,.9)');
          l.addColorStop(0.1, 'rgba(200,220,255,.4)');
          l.addColorStop(1, 'rgba(200,220,255,0)');
          a.fillStyle = l;
          a.fillRect(0, 0, s.W, 900);
          a.fillStyle = '#fff';
          for (let i = 0; i < 12; i++) {
            a.beginPath();
            a.arc(px - 66 + (i % 4) * 44, 28 + Math.floor(i / 4) * 34, 13, 0, 7);
            a.fill();
          }
        }
        for (let j = 0; j < 26; j++)
          for (let i = 0; i < 74; i++) {
            const v = r();
            a.fillStyle = v > 0.985 ? '#fff' : ['#1b2850', '#24345f', '#3a2c55', '#5a2f3d', '#1a3b4a'][Math.floor(r() * 5)];
            a.beginPath();
            a.arc(i * 15 + (j % 2 ? 7 : 0) + r() * 4, 1560 + j * 15 + r() * 4, 6.5, 0, 7);
            a.fill();
          }
        a.fillStyle = '#0b0c10';
        a.beginPath();
        a.roundRect(34, 210, 1012, 1230, 20);
        a.fill();
        a.strokeStyle = '#363c4d';
        a.lineWidth = 12;
        a.stroke();
        a.fillStyle = '#23283a';
        a.fillRect(180, 1440, 46, 200);
        a.fillRect(854, 1440, 46, 200);
        return c;
      }),
      0,
      0,
    );
    const ox = 72,
      oy = 256,
      glow = s.keep('glowc', () => K.make(s.W / 8, s.H / 8)),
      g = glow.getContext('2d');
    g.reset();
    g.drawImage(big, ox / 8, oy / 8, (gw * cell) / 8, (gh * cell) / 8);
    x.drawImage(
      s.keep('off', () => {
        const c = K.make(gw * cell, gh * cell),
          a = c.getContext('2d');
        a.fillStyle = '#17181f';
        for (let j = 0; j < gh; j++)
          for (let i = 0; i < gw; i++) {
            a.beginPath();
            a.arc(i * cell + cell / 2, j * cell + cell / 2, 2.3, 0, 7);
            a.fill();
          }
        return c;
      }),
      ox,
      oy,
    );
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++) {
        const k = (j * gw + i) * 4,
          a = d[k + 3];
        if (a < 70) continue;
        if (i + j > wipe) continue;
        x.fillStyle = `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`;
        x.globalAlpha = Math.min(1, a / 200);
        x.fillRect(ox + i * cell + 0.8, oy + j * cell + 0.8, cell - 1.6, cell - 1.6);
      }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.6;
    x.filter = 'blur(14px)';
    x.drawImage(glow, 0, 0, s.W, s.H);
    x.filter = 'none';
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    const left = Math.max(0, s.scenes.at(-1).end - s.time);
    x.font = '56px "Doto"';
    x.fillStyle = R;
    x.fillText(`0:${String(Math.ceil(left)).padStart(2, '0')}`, 90, 1425);
    x.textAlign = 'right';
    x.fillStyle = Y;
    x.fillText(`Q${Math.min(4, 1 + Math.floor((s.i / s.scenes.length) * 4))}`, 990, 1425);
    x.textAlign = 'left';
    K.drawCaption(s, {
      font: 'BarlowItalic',
      y: 1505,
      max: 98,
      upper: true,
      color: '#fff',
      hot: Y,
      glow: 'rgba(0,0,0,.9)',
      outline: '#0a1330',
      outlineWidth: 14,
    });
  },
};
