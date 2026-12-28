// A photocopied zine: two spot inks, torn strips, wonky type and heavy print dots.
const INK = '#16131a',
  PINK = '#ff4d8d',
  PAPERS = ['#f4efe4', '#ffe14a', '#bfe8d4', '#f4efe4'];
export default {
  name: 'zine',
  title: 'Photocopied zine',
  about: 'Torn strips, toner texture and one hot ink that never quite lines up. Opinionated.',
  goodFor: ['opinions', 'art', 'music', 'design', 'motivation', 'history'],
  shots: 'full', // story shots fill the page, because this look lays out its own words
  aka: ['zine', 'punk', 'collage'],
  voiceStyle: 'podcast',
  captionAt: { y: 1480, size: 0.74 },
  step: 8,
  music: 'garage',
  sounds: {
    scene: 'rip',
    item: 'slap',
    number: 'stamp',
    picture: 'slap',
    yes: 'slap',
    cross: 'scratch',
    big: 'slap',
    small: 'slap',
    total: 'stamp',
  },
  draw(s, K) {
    const { x } = s,
      jit = Math.floor(s.time * 8) % 3;
    x.fillStyle = PAPERS[s.i % 4];
    x.fillRect(0, 0, s.W, s.H);
    K.camera(s, null, 1.06);
    x.drawImage(
      s.keep('toner' + (s.i % 2), () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d'),
          r = K.rng('ton' + (s.i % 2));
        q.drawImage(K.noise(s.W, s.H, 'tn', { alpha: 60, lo: 0, hi: 90 }), 0, 0);
        for (let i = 0; i < 300; i++) {
          q.fillStyle = `rgba(22,19,26,${r() * 0.6})`;
          q.beginPath();
          q.arc(r() * 1080, r() * 1920, r() * 3.6, 0, 7);
          q.fill();
        }
        q.fillStyle = 'rgba(22,19,26,.9)';
        K.sheet(q, -40, 1610, 1160, 400, r, { torn: ['top'], rough: 5 });
        q.fill();
        q.fillStyle = 'rgba(22,19,26,.18)';
        q.fillRect(r() * 900, 0, 3, 1920);
        q.fillRect(r() * 900, 0, 7, 1920);
        return c;
      }),
      0,
      0,
    );
    const pic = s.blocks.find((b) => b.kind === 'picture'),
      rest = s.blocks.filter((b) => b !== pic && b.kind !== 'photo'),
      photo = s.blocks.find((b) => b.kind === 'photo');
    if (pic && s.t >= pic.at) {
      const z = 820,
        o = [
          [0, 0],
          [2, -1],
          [-1, 2],
        ][jit],
        a = s.keep('zp' + pic.picture, () =>
          K.halftone(K.pictogram(pic.picture, z), { dot: 12, ink: [255, 77, 141], gamma: 0.45, angle: 0.9 }),
        ),
        b = s.keep('zk' + pic.picture, () => K.halftone(K.pictogram(pic.picture, z), { dot: 9, ink: [22, 19, 26], gamma: 1.25 })),
        y = rest.length && s.blocks[0] === pic ? 200 : 760,
        tx = s.i % 2 ? 210 : 60;
      x.save();
      x.translate(tx + z / 2, y + z / 2);
      x.rotate((s.i % 2 ? 1 : -1) * 0.06);
      x.drawImage(a, -z / 2 + 16, -z / 2 + 12);
      x.drawImage(b, -z / 2 + o[0], -z / 2 + o[1]);
      x.restore();
    }
    if (photo) {
      const img = s.media[photo.file]?.(s.t),
        c = K.make(900, 900);
      if (img) {
        K.cover(c.getContext('2d'), img, 0, 0, 900, 900);
        x.save();
        x.translate(90, 250);
        x.rotate(-0.02);
        x.drawImage(K.halftone(c, { dot: 10 }), 0, 0);
        x.restore();
      }
    }
    const area = pic
      ? s.blocks[0] === pic
        ? { x: 70, y: 900, w: 940, h: 480 }
        : { x: 70, y: 260, w: 940, h: 540 }
      : photo
        ? { x: 70, y: 1180, w: 940, h: 160 }
        : { x: 70, y: 270, w: 940, h: 1080 };
    const boxes = K.stack(rest, area, 14, { big: 3, title: 0.8, small: 0.7, number: 3 }),
      faces = ['AlfaSlab', 'ArchivoWide', 'LeagueGothic', 'OldStandardBold'];
    rest.forEach((b, i) => {
      const k = s.beat(b);
      if (k < 0) return;
      const q = boxes[i],
        r = K.rng(s.seed + 'z' + i),
        face = b.kind === 'number' ? 'LeagueGothic' : faces[(i + s.i) % 4],
        txt = b.amount ? `${b.text} *${b.amount}*` : b.n ? `${b.n}. ${b.text}` : b.text,
        f = K.fit(txt, {
          font: face,
          w: q.w - 90,
          h: q.h - 40,
          max: b.kind === 'number' ? 560 : 230,
          leading: 1.12,
          upper: face !== 'OldStandardBold',
        });
      // each line is its own torn strip, stuck down a bit crooked
      f.lines.forEach((l, li) => {
        if (k < li * 0.5 && s.i) return;
        const dark = (i + li + s.i) % 3 === 1 || b.kind === 'total',
          w = l.width + 64,
          h = f.leading + 8,
          cx = q.x + (b.n || b.amount || b.kind === 'title' ? w / 2 + r() * 30 : q.w / 2 + (r() - 0.5) * (q.w - w) * 0.7),
          cy = q.y + (q.h - f.height) / 2 + (li + 0.5) * f.leading;
        x.save();
        x.translate(cx, cy);
        x.rotate((r() - 0.5) * 0.05 + (k === 0 ? 0.03 : 0));
        K.shadow(x, 'rgba(0,0,0,.35)', 5, 4, 6);
        x.fillStyle = dark ? INK : '#fff';
        K.sheet(x, -w / 2, -h / 2, w, h, K.rng('t' + s.seed + i + li), { torn: ['left', 'right'], rough: 3 });
        x.fill();
        K.noShadow(x);
        x.font = f.font;
        let px = -l.width / 2;
        for (const o of l) {
          if (o.hot) {
            x.fillStyle = PINK;
            x.fillRect(px - 8, -h * 0.38, o.w + 16, h * 0.76);
          }
          x.fillStyle = o.hot ? '#fff' : dark ? '#fff' : INK;
          K.glyphs(x, o.text, px, f.size * 0.3, f.size);
          px += o.w + f.space;
        }
        if (b.kind === 'no') {
          const y = s.blocks.find((z) => z.kind === 'yes');
          if (y && s.t >= y.at) {
            x.strokeStyle = PINK;
            x.lineWidth = 22;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(-w / 2, 14);
            x.lineTo(w / 2, -14);
            x.stroke();
          }
        }
        x.restore();
      });
    });
    x.restore();
    K.drawCaption(s, {
      font: 'SpecialElite',
      y: 1470,
      max: 74,
      color: '#fff',
      hot: PINK,
      back: (q, w, h) => {
        q.fillStyle = INK;
        K.sheet(q, -w / 2 - 34, -h / 2 - 22, w + 68, h + 38, K.rng('cap'), { rough: 2 });
        q.fill();
      },
    });
  },
};
