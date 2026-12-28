// The whole reel is one long till receipt, printing upwards out of a real little printer.
// The captions are on the printer's own display.
const PAPER = 800,
  LEFT = 140,
  SLOT = 1330,
  INK = '#26262c';

const thermal = (x, K, f, px, py, o) => K.drawText(x, f, px, py, o);
const mono = (K, t, w, h, o = {}) => K.fit(t, { font: 'CousineBold', w, h, leading: 1.12, ...o });
const dashes = (x, y, w) => {
  x.fillStyle = INK;
  for (let i = 0; i < w; i += 22) x.fillRect(LEFT - 90 + i, y, 12, 5);
};

export default {
  name: 'receipt',
  title: 'Till receipt',
  about: 'A receipt that prints as the voice talks. Dry and a little guilty.',
  goodFor: ['money', 'food', 'shopping', 'lists', 'comedy'],
  shots: 'full', // story shots fill the page, because this look lays out its own words
  aka: ['receipt', 'money', 'budget'],
  voiceStyle: 'friend',
  captionAt: { y: 1475, size: 0.52 },
  step: 15,
  music: 'ticks',
  sounds: {
    scene: 'print',
    item: 'print',
    number: 'print',
    big: 'print',
    row: 'print',
    total: 'bell',
    picture: 'print',
    yes: 'print',
    no: 'print',
    cross: 'scratch',
    small: 'print',
  },

  // One printed strip per scene. rows: [{ y, h, block }], so we know what has come out so far.
  strip(s, K, sc) {
    return s.keep(`${s.reel.id}/strip${sc.i}`, () => {
      const parts = [];
      let y = 26;
      const w = PAPER - 110,
        X = 55;
      const put = (b, h, paint) => {
        parts.push({ b, y, h, paint });
        y += h;
      };
      if (sc.i === 0)
        put(sc.blocks[0], 128, (x, yy) => {
          const f = mono(K, s.reel.handle || 'OPEN 24 HOURS', w, 46, { max: 40, maxLines: 1 });
          thermal(x, K, f, X, yy + 20, { align: 'center', w, color: INK });
          x.fillStyle = INK;
          for (let i = 0; i < w; i += 22) x.fillRect(X + i, yy + 92, 12, 5);
        });
      for (const b of sc.blocks.filter((q) => q.kind !== 'shot')) {
        if (b.kind === 'picture')
          put(b, 400, (x, yy) =>
            x.drawImage(K.dither(K.pictogram(b.picture, 380), { cell: 6, light: 0.98 }), X + (w - 380) / 2, yy + 5),
          );
        else if (b.kind === 'photo')
          put(b, 640, (x, yy) => {
            const img = s.media[b.file]?.(0);
            const c = K.make(w, 620);
            if (img) K.cover(c.getContext('2d'), img, 0, 0, w, 620);
            x.drawImage(K.dither(c, { cell: 5 }), X, yy + 5);
          });
        else if (b.kind === 'number') {
          const f = mono(K, b.text, w, 210, { max: 300, maxLines: 1 });
          put(b, f.height + 56, (x, yy) => {
            x.fillStyle = INK;
            x.fillRect(X, yy + 8, w, f.height + 34);
            thermal(x, K, { ...f }, X, yy + 26, { align: 'center', w, color: '#f4f2ea' });
          });
        } else if (b.kind === 'item' || b.kind === 'row' || b.kind === 'total') {
          const amt = b.amount ?? '',
            big = b.kind === 'total',
            lab = b.n ? `1 x ${b.text}` : b.text;
          const f = mono(K, lab, amt ? w * 0.56 : w, 150, { max: big ? 76 : 60, maxLines: amt ? 1 : 2 }),
            a = amt && mono(K, amt, w * 0.42, 100, { max: big ? 88 : 60, maxLines: 1 });
          put(b, Math.max(f.height, a ? a.height : 0) + (big ? 62 : 26), (x, yy) => {
            const o = big ? 38 : 8;
            if (big) {
              x.fillStyle = INK;
              for (let i = 0; i < w; i += 14) {
                x.fillRect(X + i, yy + 8, 8, 5);
                x.fillRect(X + i, yy + 18, 8, 5);
              }
            }
            thermal(x, K, f, X, yy + o + (a ? Math.max(0, a.height - f.height) * 0.8 : 0), { color: INK });
            if (a) thermal(x, K, a, X, yy + o, { align: 'right', w, color: INK });
          });
        } else {
          const small = b.kind === 'small' || b.kind === 'title',
            up = b.kind === 'title',
            f = mono(K, b.text, w, small ? 130 : 430, { max: small ? 58 : 108, maxLines: small ? 2 : 4, upper: up });
          put(b, f.height + 44, (x, yy) => {
            thermal(x, K, f, X, yy + 20, {
              align: 'center',
              w,
              cb: (o, px, py) => {
                if (o.hot) {
                  x.fillStyle = INK;
                  x.fillRect(px - 10, py - f.size * 0.8, o.w + 20, f.size * 1.04);
                  return '#f4f2ea';
                }
                return INK;
              },
            });
          });
        }
      }
      y += 30;
      const h = y,
        c = K.make(PAPER, h),
        x = c.getContext('2d');
      for (const p of parts) p.paint(x, p.y);
      // printing isn't perfect: faint head lines and a dead dot or two
      const r = K.rng('head' + sc.i);
      x.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 5; i++) {
        x.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.5})`;
        x.fillRect(r() * PAPER, 0, 1.5, h);
      }
      for (let i = 0; i < h; i += 6) {
        x.fillStyle = `rgba(0,0,0,${r() * 0.12})`;
        x.fillRect(0, i, PAPER, 2);
      }
      return { c, h, parts };
    });
  },

  // How much of this scene's strip has come out by time t. It feeds in jerks, a line at a time.
  out(s, sc, st, t) {
    let y = 0;
    st.parts.forEach((p, k) => {
      const at = sc.blocks.indexOf(p.b) < 0 ? 0 : p.b.at;
      if (t >= at) y = Math.max(y, p.y + p.h * Math.min(1, ((t - at) * 1500) / p.h + (sc.i === 0 && k < 3 ? 1 : 0)));
    });
    if (t > (st.parts.at(-1).b.at ?? 0) + 0.5) y = st.h;
    return Math.min(st.h, Math.ceil(y / 34) * 34);
  },

  draw(s, K) {
    const { x } = s;
    x.drawImage(
      s.keep('table', () => {
        const c = K.make(K.W, K.H),
          q = c.getContext('2d'),
          r = K.rng('table');
        q.fillStyle = '#c8402f';
        q.fillRect(0, 0, K.W, K.H);
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 16; j++) {
            const a = (i % 2) + (j % 2);
            q.fillStyle = a === 2 ? '#c5321f' : a === 1 ? '#e08a78' : '#f3ede0';
            q.fillRect(i * 120, j * 120, 120, 120);
          } // checked oilcloth
        q.globalAlpha = 0.5;
        q.drawImage(K.noise(K.W, K.H, 'cloth', { alpha: 60 }), 0, 0);
        q.globalAlpha = 1;
        const g = q.createRadialGradient(300, 260, 100, 500, 800, 1500);
        g.addColorStop(0, 'rgba(255,236,190,.35)');
        g.addColorStop(0.5, 'rgba(60,10,0,.12)');
        g.addColorStop(1, 'rgba(30,4,10,.75)');
        q.fillStyle = g;
        q.fillRect(0, 0, K.W, K.H);
        return c;
      }),
      0,
      0,
    );

    const now = this.strip(s, K, s.scene),
      done = this.out(s, s.scene, now, s.t),
      feeding = this.out(s, s.scene, now, s.t + 0.08) !== done;
    // the paper, from the slot upwards: what this scene has printed, then everything before it
    const shake = feeding ? (s.frame % 2 ? 2 : -2) : 0,
      px = LEFT + shake;
    let top = SLOT - done;
    const pieces = [[now.c, 0, done, top]];
    for (let i = s.i - 1; i >= 0 && top > -200; i--) {
      const st = this.strip(s, K, s.scenes[i]);
      top -= st.h;
      pieces.push([st.c, 0, st.h, top]);
    }
    const start = top;
    const y0 = Math.max(-40, start - 40);
    K.shadow(x, 'rgba(20,0,0,.6)', 40, 18, 20);
    x.fillStyle = '#f6f4ec';
    x.beginPath();
    x.moveTo(px, SLOT);
    x.lineTo(px, y0);
    for (let i = 0; i <= PAPER; i += 20) x.lineTo(px + i, y0 + (start > 0 && (i / 20) % 2 ? 14 : 0));
    x.lineTo(px + PAPER, SLOT);
    x.closePath();
    x.fill();
    K.noShadow(x);
    x.save();
    x.clip();
    const g = x.createLinearGradient(px, 0, px + PAPER, 0);
    g.addColorStop(0, 'rgba(90,70,60,.28)');
    g.addColorStop(0.09, 'rgba(255,255,255,.5)');
    g.addColorStop(0.55, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(90,70,60,.25)');
    x.fillStyle = g;
    x.fillRect(px, 0, PAPER, SLOT);
    for (const [c, sy, h, y] of pieces) if (h > 0) x.drawImage(c, 0, sy, PAPER, h, px, y, PAPER, h);
    x.restore();
    for (const b of s.blocks)
      if (b.kind === 'no') {
        const yes = s.blocks.find((q) => q.kind === 'yes'),
          k = yes ? s.beat(yes) : -1,
          p = now.parts.find((q) => q.b === b);
        if (k >= 0) {
          const y = SLOT - done + p.y;
          x.strokeStyle = '#1d3bb5';
          x.lineWidth = 13;
          x.lineCap = 'round';
          x.beginPath();
          x.moveTo(px + 60, y + p.h * 0.62);
          x.bezierCurveTo(px + 260, y + p.h * 0.36, px + 520, y + p.h * 0.72, px + PAPER - 50, y + p.h * 0.4);
          if (k > 1) {
            x.moveTo(px + PAPER - 60, y + p.h * 0.62);
            x.bezierCurveTo(px + 520, y + p.h * 0.5, px + 260, y + p.h * 0.7, px + 70, y + p.h * 0.42);
          }
          x.stroke();
        }
      }

    x.drawImage(
      s.keep('printer', () => {
        const c = K.make(K.W, K.H - SLOT + 60),
          q = c.getContext('2d');
        q.translate(0, 60);
        q.fillStyle = 'rgba(0,0,0,.55)';
        q.fillRect(LEFT - 4, -26, PAPER + 8, 26);
        const g = q.createLinearGradient(0, -20, 0, 600);
        g.addColorStop(0, '#4a4b52');
        g.addColorStop(0.06, '#303138');
        g.addColorStop(1, '#17171c');
        q.fillStyle = g;
        q.beginPath();
        q.roundRect(38, -16, K.W - 76, 800, 46);
        q.fill();
        q.fillStyle = '#0b0b0e';
        q.beginPath();
        q.roundRect(LEFT - 34, -4, PAPER + 68, 24, 12);
        q.fill();
        q.fillStyle = 'rgba(255,255,255,.18)';
        q.fillRect(80, -14, K.W - 160, 3);
        q.fillStyle = '#08130c';
        q.beginPath();
        q.roundRect(110, 62, 860, 150, 16);
        q.fill();
        q.strokeStyle = 'rgba(255,255,255,.12)';
        q.lineWidth = 3;
        q.stroke();
        for (let i = 0; i < 3; i++) {
          q.fillStyle = ['#d9412e', '#3a3b43', '#3a3b43'][i];
          q.beginPath();
          q.roundRect(110 + i * 150, 262, 120, 66, 14);
          q.fill();
          q.fillStyle = 'rgba(255,255,255,.15)';
          q.fillRect(122 + i * 150, 266, 96, 4);
        }
        q.fillStyle = 'rgba(255,255,255,.3)';
        q.font = '26px "CousineBold"';
        q.fillText('OPEN-REELMAKER 80mm', 640, 304);
        return c;
      }),
      0,
      SLOT - 60,
    );
    x.fillStyle = feeding ? '#7dff9c' : '#2c5a38';
    x.beginPath();
    x.arc(935, SLOT + 240 + 56, 9, 0, 7);
    x.fill();
    if (s.caption) this.caption(s, K);
  },

  caption(s, K) {
    // the shop display: glowing green, one phrase at a time
    const { x } = s,
      c = s.caption,
      f = K.fit(c.words.map((w) => w.text).join(' '), { font: 'CousineBold', w: 800, h: 96, max: 76, maxLines: 1, upper: true });
    x.save();
    x.beginPath();
    x.rect(112, SLOT + 64, 856, 146);
    x.clip();
    K.shadow(x, 'rgba(90,255,150,.75)', 16, 0, 0);
    K.drawText(x, f, 140, SLOT + 137 - f.size * 0.5, {
      align: 'center',
      w: 800,
      base: 0.86,
      cb: (o) => (s.real >= c.words[o.i].start - 0.05 ? '#8dffb0' : '#2f7d4a'),
    });
    K.noShadow(x);
    x.fillStyle = 'rgba(8,19,12,.45)';
    for (let i = 0; i < 146; i += 5) x.fillRect(112, SLOT + 64 + i, 856, 1.6);
    x.restore();
  },
};
