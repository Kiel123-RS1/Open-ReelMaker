// Neon cartolina signs with brush lettering, taped up at a market stall in hard sun.

const CARDS = ['#f2f53a', '#ff7fb6', '#8cf26a', '#ffa43a', '#f6f4ea', '#8fd9ff'];
const INK = '#17130f',
  RED = '#cf1020',
  BLUE = '#1431a0';

const wall = (kind, K) => {
  const c = K.make(K.W, K.H),
    x = c.getContext('2d'),
    r = K.rng('wall' + kind);
  if (kind === 0) {
    // painted plywood
    x.fillStyle = '#4f8f86';
    x.fillRect(0, 0, K.W, K.H);
    for (let i = 0; i < 5; i++) {
      const px = i * 236 - 40;
      x.fillStyle = `rgba(0,30,30,${0.05 + r() * 0.1})`;
      x.fillRect(px, 0, 236, K.H);
      x.fillStyle = 'rgba(0,18,18,.55)';
      x.fillRect(px, 0, 5, K.H);
      x.fillStyle = 'rgba(255,255,255,.12)';
      x.fillRect(px + 5, 0, 3, K.H);
    }
    for (let i = 0; i < 900; i++) {
      x.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,30,30'},${r() * 0.09})`;
      x.lineWidth = 1 + r() * 2;
      const a = r() * K.W,
        b = r() * K.H;
      x.beginPath();
      x.moveTo(a, b);
      x.bezierCurveTo(a + 4, b + 80, a - 4, b + 160, a + r() * 8, b + 200 + r() * 200);
      x.stroke();
    }
    for (let i = 0; i < 46; i++) {
      x.fillStyle = r() > 0.4 ? '#9c7d57' : '#7b5e3e';
      const a = r() * K.W,
        b = r() * K.H,
        w = 6 + r() * 34;
      K.sheet(x, a, b, w, w * (1 + r() * 3), r, { rough: 9, step: 7 });
      x.fill();
    }
  } else {
    // corrugated roofing sheet
    for (let i = 0; i < K.W; i++) {
      const k = Math.sin((i / 72) * Math.PI * 2),
        v = 150 + k * 52;
      x.fillStyle = `rgb(${v * 0.93},${v * 0.98},${v})`;
      x.fillRect(i, 0, 1, K.H);
    }
    for (let i = 0; i < 160; i++) {
      const a = r() * K.W,
        b = r() * K.H,
        g = x.createRadialGradient(a, b, 0, a, b, 30 + r() * 120);
      g.addColorStop(0, `rgba(150,72,28,${r() * 0.34})`);
      g.addColorStop(1, 'rgba(150,72,28,0)');
      x.fillStyle = g;
      x.fillRect(a - 150, b - 150, 300, 300);
    }
    x.fillStyle = 'rgba(20,20,24,.5)';
    x.fillRect(0, 960, K.W, 7);
    x.fillStyle = 'rgba(255,255,255,.3)';
    x.fillRect(0, 967, K.W, 4);
  }
  x.drawImage(K.noise(K.W, K.H, 'n' + kind, { alpha: 34 }), 0, 0);
  return c;
};
// late-afternoon sun through wires and leaves, laid over everything
const sun = (K, n) => {
  const c = K.make(K.W / 4, K.H / 4),
    x = c.getContext('2d'),
    r = K.rng('sun' + n);
  x.filter = 'blur(3px)';
  x.fillStyle = 'rgba(16,10,38,.36)';
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(270, 0);
  x.lineTo(270, 26 + r() * 30);
  x.lineTo(0, 120 + r() * 60);
  x.fill();
  x.lineWidth = 3;
  x.strokeStyle = 'rgba(16,10,38,.3)';
  for (let i = 0; i < 3; i++) {
    x.beginPath();
    x.moveTo(0, 200 + i * 34 + r() * 20);
    x.quadraticCurveTo(140, 190 + i * 30, 270, 70 + i * 34);
    x.stroke();
  }
  for (let i = 0; i < 16; i++) {
    x.save();
    x.translate(r() * 90 + (n % 2 ? 180 : 0), 330 + r() * 150);
    x.rotate(r() * 6);
    x.beginPath();
    x.ellipse(0, 0, 26, 8, 0, 0, 7);
    x.fill();
    x.restore();
  }
  return c;
};
const tape = (x, K, px, py, w, a, r) => {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  x.fillStyle = 'rgba(203,171,116,.86)';
  K.sheet(x, -w / 2, -24, w, 48, r, { rough: 2.5, step: 6 });
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.16)';
  x.fillRect(-w / 2, -20, w, 9);
  x.restore();
};

function card(s, K, key, w, h, color, paint) {
  // the sheet itself is painted once, then reused for every frame
  return s.keep(`${s.seed}/${key}`, () => {
    const p = 50,
      c = K.make(w + p * 2, h + p * 2),
      x = c.getContext('2d'),
      r = K.rng(s.seed + key);
    K.shadow(x, 'rgba(12,8,28,.55)', 26, 14, 22);
    x.fillStyle = color;
    K.sheet(x, p, p, w, h, r, { rough: 2.2 });
    x.fill();
    K.noShadow(x);
    x.save();
    x.clip();
    x.drawImage(K.noise(w + 100, h + 100, 'fibre', { alpha: 30, lo: 60, hi: 255 }), 0, 0);
    const g = x.createLinearGradient(p, p, p + w, p + h);
    g.addColorStop(0, 'rgba(255,255,255,.22)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(40,10,40,.16)');
    x.fillStyle = g;
    x.fillRect(p, p, w, h);
    const f = p + h * (0.42 + r() * 0.2);
    x.fillStyle = 'rgba(0,0,0,.09)';
    x.fillRect(p, f, w, 3);
    x.fillStyle = 'rgba(255,255,255,.35)';
    x.fillRect(p, f + 3, w, 3);
    x.restore();
    paint?.(x, p);
    return c;
  });
}
const brush = (K, text, w, h, o = {}) => K.fit(text, { font: 'Knewave', w, h, max: 300, leading: 1.02, ...o });

export default {
  name: 'cartolina',
  title: 'Palengke sign',
  about: 'Neon cartolina and brush lettering taped up at a market stall. Loud, funny, down to earth.',
  goodFor: ['small business', 'money', 'food', 'comedy', 'tips'],
  shots: 'full', // story shots fill the page, because this look lays out its own words
  aka: ['market sign', 'sari-sari sign', 'poster', 'cartolina'],
  voiceStyle: 'friend',
  captionAt: { y: 1480, size: 0.6 },
  step: 12,
  music: 'plucks',
  sounds: {
    scene: 'slap',
    item: 'marker',
    number: 'thud',
    yes: 'slap',
    no: 'marker',
    cross: 'scratch',
    picture: 'slap',
    total: 'thud',
  },

  draw(s, K) {
    const { x } = s,
      n = s.i;
    K.camera(s);
    x.drawImage(
      s.keep('wall' + (n % 2), () => wall(n % 2, K)),
      0,
      0,
    );
    // everything written on one sheet stays together: a list is one card, a number is its own
    const groups = [];
    for (const b of s.blocks) {
      const last = groups.at(-1),
        joins = ['title', 'item', 'row', 'total'].includes(b.kind) && last && ['title', 'item', 'row'].includes(last[0].kind);
      joins ? last.push(b) : groups.push([b]);
    }
    const boxes = K.stack(
      groups.map((g) => ({ kind: g.length > 1 ? 'photo' : g[0].kind })),
      { ...s.SAFE, y: 270, h: s.reel.captionStyle ? 1000 : 1130 }, // leave room when someone picks a caption style
      6,
      { photo: 5, small: 1.1 },
    );
    groups.forEach((g, gi) => this.sheet(s, K, g, boxes[gi], gi, groups.length));
    x.drawImage(
      s.keep('sun' + (n % 3), () => sun(K, n % 3)),
      0,
      0,
      K.W,
      K.H,
    );
    x.restore();
    if (s.caption) this.caption(s, K);
  },

  sheet(s, K, g, box, gi, many) {
    const b = g[0],
      beat = s.beat(b);
    if (beat < 0) return;
    const { x } = s,
      r = K.rng(s.seed + 'pose' + gi),
      color = CARDS[(s.i * 2 + gi * 3 + (b.kind === 'number' ? 1 : 0)) % CARDS.length];
    const tilt = (r() - 0.5) * 0.09,
      cx = box.x + box.w / 2 + (r() - 0.5) * 40,
      cy = box.y + box.h / 2;
    const drop = beat === 0 ? 1.13 : beat === 1 ? 0.985 : 1; // slapped on: big, too small, settled
    x.save();
    x.translate(cx, cy);
    x.rotate(tilt + (beat === 0 ? 0.05 : 0));
    x.scale(drop, drop);

    if (b.kind === 'picture') {
      const z = Math.min(box.w * 0.62, box.h * 0.96),
        c = card(s, K, 'pic' + b.picture, z, z * 0.92, '#fbf8ee', (c2, p) =>
          c2.drawImage(
            K.halftone(K.pictogram(b.picture, z * 0.86), { dot: 9, ink: [20, 40, 140], gamma: 0.85 }),
            p + z * 0.07,
            p + z * 0.03,
          ),
        );
      x.drawImage(c, -c.width / 2, -c.height / 2);
      tape(x, K, -z * 0.36, -z * 0.45, 130, -0.6, r);
      tape(x, K, z * 0.36, -z * 0.45, 130, 0.5, r);
    } else if (b.kind === 'photo') {
      const w = Math.min(box.w, box.h * 0.75),
        h = box.h * 0.96,
        img = s.media[b.file]?.(s.t);
      const c = card(s, K, 'photo', w, h, '#fbf8ee');
      x.drawImage(c, -c.width / 2, -c.height / 2);
      if (img) K.cover(x, img, -w / 2 + 26, -h / 2 + 26, w - 52, h - 52);
      tape(x, K, 0, -h / 2, 190, 0.03, r);
    } else if (b.kind === 'number') {
      // the price star
      const R = Math.min(box.w * 0.56, box.h * 0.62),
        c = s.keep(s.seed + 'star', () => {
          const c = K.make(R * 2.3, R * 2.3),
            q = c.getContext('2d'),
            k = K.rng('star' + s.seed),
            m = R * 1.15;
          K.shadow(q, 'rgba(12,8,28,.6)', 30, 16, 26);
          q.fillStyle = '#ff5a1f';
          q.beginPath();
          for (let i = 0; i < 44; i++) {
            const a = (i / 44) * Math.PI * 2,
              d = R * (i % 2 ? 0.84 : 1 + k() * 0.05);
            q.lineTo(m + Math.cos(a) * d * 1.08, m + Math.sin(a) * d * 0.92);
          }
          q.closePath();
          q.fill();
          K.noShadow(q);
          q.save();
          q.clip();
          q.drawImage(K.noise(R * 2.3, R * 2.3, 'fibre', { alpha: 34, lo: 40 }), 0, 0);
          q.restore();
          return c;
        });
      x.drawImage(c, -c.width / 2, -c.height / 2);
      const f = brush(K, b.text, R * 1.62, R * 0.95, { max: 420, maxLines: 1 });
      x.lineJoin = 'round';
      x.strokeStyle = '#fff';
      x.lineWidth = f.size * 0.13;
      x.font = f.font;
      f.lines.forEach((l) => {
        let px = -l.width / 2;
        for (const o of l) {
          x.strokeText(o.text.replace('₱', 'P'), px, f.size * 0.3);
          px += o.w;
        }
      });
      K.drawText(x, f, -R, -f.height / 2, { align: 'center', w: R * 2, color: RED });
    } else {
      const listy = g.length > 1,
        w = box.w * (listy ? 0.98 : b.kind === 'small' ? 0.8 : 0.96),
        h = box.h * (b.kind === 'small' ? 0.86 : 0.97),
        c = card(s, K, 'sheet' + gi, w, h, color);
      x.drawImage(c, -c.width / 2, -c.height / 2);
      if (listy) this.list(s, K, g, w, h, color);
      else {
        const f = brush(K, b.text, w * 0.86, h * 0.8),
          ink = b.kind === 'yes' ? BLUE : INK,
          jig = K.rng('j' + s.seed + gi);
        const lead = b.kind === 'big' && s.i === 0 ? 99 : beat * 2; // the hook is already written; the rest gets brushed on
        K.drawText(x, f, -w * 0.43, -f.height / 2, {
          align: 'center',
          w: w * 0.86,
          cb: (o, px, py) => {
            jig();
            return o.i > lead ? false : o.hot ? RED : ink;
          },
        });
        if (b.kind === 'no') {
          const yes = s.blocks.find((q) => q.kind === 'yes'),
            k = yes ? s.beat(yes) : -1;
          if (k >= 0) {
            x.strokeStyle = RED;
            x.lineCap = 'round';
            x.lineWidth = 30;
            x.beginPath();
            x.moveTo(-w * 0.44, -h * 0.34);
            x.quadraticCurveTo(0, 14, w * 0.44, h * 0.36);
            if (k > 0) {
              x.moveTo(w * 0.42, -h * 0.38);
              x.quadraticCurveTo(10, 0, -w * 0.42, h * 0.38);
            }
            x.stroke();
          }
        }
      }
      tape(x, K, -w * 0.36, -h / 2 + 2, 150, -0.35 + r() * 0.3, r);
      tape(x, K, w * 0.36, -h / 2 + 2, 150, 0.1 + r() * 0.3, r);
    }
    x.restore();
  },

  list(s, K, g, w, h, color) {
    const { x } = s,
      inner = { x: -w * 0.42, y: -h * 0.42, w: w * 0.84, h: h * 0.86 },
      boxes = K.stack(g, inner, 14, { title: 1.1, total: 1.3 });
    const size = Math.min(
      ...g
        .filter((b) => b.kind !== 'title')
        .map(
          (b, i) =>
            brush(K, b.text, inner.w * (b.amount ? 0.5 : 0.8), boxes[i].h * 0.92, { max: 150, maxLines: b.amount ? 1 : 2 }).size,
        ),
    );
    g.forEach((b, i) => {
      const beat = s.beat(b),
        q = boxes[i];
      if (beat < 0) return;
      if (b.kind === 'title') {
        const f = brush(K, b.text, q.w, q.h * 0.9, { max: 130, maxLines: 1 });
        K.drawText(x, f, q.x, q.y + (q.h - f.height) / 2, { align: 'center', w: q.w, color: RED });
        x.strokeStyle = RED;
        x.lineWidth = 9;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(q.x + q.w * 0.12, q.y + q.h - 4);
        x.quadraticCurveTo(0, q.y + q.h + 8, q.x + q.w * 0.88, q.y + q.h - 8);
        x.stroke();
        return;
      }
      const total = b.kind === 'total',
        f = brush(K, b.text, q.w * (b.amount ? 0.52 : 0.82), q.h, { max: size, maxLines: b.amount ? 1 : 2 }),
        lead = beat * 2,
        off = b.n ? size * 1.05 : 0;
      if (b.n) {
        x.font = f.font;
        x.fillStyle = RED;
        x.textAlign = 'left';
        x.fillText(b.n + '.', q.x, q.y + q.h / 2 + size * 0.3);
      }
      if (total) {
        x.fillStyle = INK;
        x.fillRect(q.x, q.y - 8, q.w, 8);
      }
      K.drawText(x, f, q.x + off, q.y + (q.h - f.height) / 2, { cb: (o) => (o.i > lead ? false : o.hot ? RED : BLUE) });
      if (b.amount && beat >= 1) {
        const a = brush(K, b.amount, q.w * 0.46, q.h, { max: total ? size * 1.45 : size * 1.1, maxLines: 1 });
        K.drawText(x, a, q.x + q.w * 0.5, q.y + (q.h - a.height) / 2, { align: 'right', w: q.w * 0.5, color: total ? RED : INK });
      }
    });
  },

  caption(s, K) {
    // strips of paper tape with marker, one phrase at a time
    const { x } = s,
      c = s.caption,
      f = K.fit(c.words.map((w) => w.text.replace(/[.,;:]$/, '')).join(' '), {
        font: 'PermanentMarker',
        w: 830,
        h: 76,
        max: 62,
        maxLines: 1,
      });
    const w = f.lines[0].width + 70;
    x.save();
    x.translate(K.W / 2 - 20, 1470);
    x.rotate(-0.012);
    K.shadow(x, 'rgba(12,8,28,.5)', 12, 5, 9);
    x.fillStyle = '#efe2bd';
    K.sheet(x, -w / 2, -52, w, 104, K.rng(c.words[0].text), { rough: 2.5, step: 8 });
    x.fill();
    K.noShadow(x);
    K.drawText(x, f, -w / 2 + 35, -f.size * 0.52, { cb: (o) => (c.words[o.i] === s.wordNow ? RED : INK) });
    x.restore();
  },
};
