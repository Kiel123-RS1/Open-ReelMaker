// Travel: a luggage-tag world of airmail edges, stamps and postmarks, on a layered paper landscape.
const INK = '#22324a',
  RED = '#d23b2f',
  CREAM = '#fbf4e2';
const PLACES = [
  ['#ffb35c', '#ff7a59', '#c9435a', '#63305c', '#2c2148'],
  ['#bfe6ee', '#6fc3cf', '#2f8f9d', '#1c6172', '#123f52'],
  ['#ffe1a6', '#f7b267', '#6fa86a', '#3a7a5c', '#1f4f47'],
  ['#cfd9f7', '#93a7e6', '#5a6cc0', '#36408c', '#1e2357'],
  ['#1a2350', '#2c3a78', '#24306a', '#182253', '#0d1536'], // night, for when the line is about the night
];
export default {
  name: 'travel',
  title: 'Travel post',
  about: 'Cut-paper landscapes, postcards, stamps and postmarks. A little plane tracks how far through the reel you are.',
  goodFor: ['travel', 'food trips', 'guides', 'lists', 'storytelling'],
  aka: ['travel', 'postcard'],
  voiceStyle: 'documentary',
  captionAt: { y: 1335, size: 0.74 },
  step: 12,
  music: 'ukulele',
  sounds: { scene: 'paper', item: 'stamp', number: 'stamp', picture: 'stamp', total: 'stamp', yes: 'stamp', cross: 'scratch' },
  draw(s, K) {
    const { x } = s,
      kind = /\b(night|midnight|dark|gabi)\b/i.test(s.scene.say) ? 4 : s.i % 4,
      pal = PLACES[kind];
    K.camera(s);
    const layers = s.keep('land' + kind, () =>
      [0, 1, 2, 3].map((n) => {
        const c = K.make(s.W + 200, s.H),
          q = c.getContext('2d'),
          r = K.rng('land' + kind + n);
        if (!n) {
          q.fillStyle = pal[0];
          q.fillRect(0, 0, 1280, s.H);
          if (kind === 4) {
            q.fillStyle = 'rgba(255,255,255,.8)';
            for (let i = 0; i < 90; i++) q.fillRect(r() * 1280, r() * 1000, 3 + r() * 5, 3 + r() * 5);
          }
          q.fillStyle = kind === 1 ? '#fff7d6' : '#fff1c9';
          q.beginPath();
          q.arc(840, 470, 130, 0, 7);
          q.fill();
          return c;
        }
        K.shadow(q, 'rgba(20,10,40,.4)', 26, 0, -8);
        q.fillStyle = pal[n + 0];
        q.beginPath();
        q.moveTo(-20, s.H);
        const base = 980 + n * 170;
        let a = -20;
        q.lineTo(-20, base);
        while (a < 1300) {
          const w = 90 + r() * 170,
            h = (kind === 0 || kind === 3 ? 150 : 70) * (1.1 - n * 0.22) * (0.5 + r());
          if (kind === 3 || kind === 0) {
            q.lineTo(a + w / 2, base - h);
            q.lineTo(a + w, base - h * 0.2 * r());
          } else q.quadraticCurveTo(a + w / 2, base - h, a + w, base);
          a += w;
        }
        q.lineTo(1300, s.H);
        q.fill();
        K.noShadow(q);
        if (n === 3 && kind !== 3)
          for (const px of [130, 1080]) {
            q.strokeStyle = pal[4];
            q.lineWidth = 26;
            q.lineCap = 'round';
            q.beginPath();
            q.moveTo(px, 1700);
            q.quadraticCurveTo(px + 40, 1450, px + 10, 1230);
            q.stroke();
            q.fillStyle = pal[4];
            for (let i = 0; i < 7; i++) {
              const an = -0.3 - i * 0.44;
              q.beginPath();
              q.moveTo(px + 10, 1230);
              q.quadraticCurveTo(
                px + 10 + Math.cos(an) * 130,
                1230 + Math.sin(an) * 170 - 20,
                px + 10 + Math.cos(an) * 230,
                1230 + Math.sin(an) * 110 + 70,
              );
              q.quadraticCurveTo(px + 10 + Math.cos(an) * 100, 1230 + Math.sin(an) * 90, px + 10, 1230);
              q.fill();
            }
          }
        q.globalCompositeOperation = 'source-atop';
        q.drawImage(K.noise(1280, s.H, 'pp' + n, { alpha: 34 }), 0, 0);
        return c;
      }),
    );
    layers.forEach((c, n) => x.drawImage(c, -100 + Math.round((s.t / s.d - 0.5) * n * 26), 0));
    // the postcard
    const box = { x: 70, y: 260, w: 940, h: 850 },
      k = s.beat(0),
      rot = s.i % 2 ? 0.018 : -0.02,
      dy = k === 0 ? 70 : k === 1 ? -12 : 0;
    x.save();
    x.translate(540, 685 + dy);
    x.rotate(rot);
    x.translate(-540, -685);
    x.drawImage(
      s.keep('card' + (s.i % 2), () => {
        const c = K.make(s.W, 1300),
          q = c.getContext('2d');
        K.shadow(q, 'rgba(20,10,40,.45)', 34, 8, 22);
        q.fillStyle = CREAM;
        K.sheet(q, box.x, box.y, box.w, box.h, K.rng('pc'), { rough: 1.4 });
        q.fill();
        K.noShadow(q);
        q.save();
        q.clip();
        for (let i = -20; i < 80; i++) {
          q.fillStyle = i % 2 ? RED : '#2f62b5';
          for (const y of [box.y, box.y + box.h - 24]) {
            q.beginPath();
            q.moveTo(i * 44, y);
            q.lineTo(i * 44 + 30, y);
            q.lineTo(i * 44 + 16, y + 24);
            q.lineTo(i * 44 - 14, y + 24);
            q.fill();
          }
        }
        q.drawImage(K.noise(s.W, 1300, 'card', { alpha: 30 }), 0, 0);
        q.restore();
        return c;
      }),
      0,
      0,
    );
    K.drawBlocks(
      s,
      { x: 130, y: 320, w: 820, h: 730 },
      {
        name: 'travel',
        font: 'Yeseva',
        ink: INK,
        hot: RED,
        title: '#2f62b5',
        number: RED,
        small: '#2f62b5',
        amount: '#2f62b5',
        max: 170,
        itemMax: 96,
        enter: 'pop',
        room: { picture: 3.6 },
        picture: (e, z) => stamp(K, e, z, pal),
        bullet: (g, n, cx, cy, r) => {
          g.fillStyle = RED;
          g.beginPath();
          g.arc(cx, cy - r * 0.25, r * 0.78, 2.5, 0.64);
          g.lineTo(cx, cy + r * 1.1);
          g.closePath();
          g.fill();
          g.fillStyle = CREAM;
          g.font = `${r}px "Yeseva"`;
          g.textAlign = 'center';
          g.fillText(n, cx, cy + r * 0.08);
          g.textAlign = 'left';
        },
      },
    );
    const num = s.blocks.find((b) => ['number', 'total', 'yes'].includes(b.kind) && s.t >= b.at);
    if (num) {
      x.save();
      x.translate(930, 1050);
      x.rotate(-0.24);
      x.globalAlpha = 0.75;
      x.strokeStyle = RED;
      x.lineWidth = 7;
      x.beginPath();
      x.arc(0, 0, 92, 0, 7);
      x.stroke();
      x.lineWidth = 3;
      x.beginPath();
      x.arc(0, 0, 70, 0, 7);
      x.stroke();
      for (let i = 0; i < 4; i++) {
        x.beginPath();
        for (let j = 0; j <= 20; j++) x.lineTo(-230 + j * 14, -36 + i * 24 + Math.sin(j * 0.9) * 6);
        x.stroke();
      }
      x.restore();
    }
    x.restore();
    x.restore();
    K.drawCaption(s, { font: 'Yeseva', y: 1290, max: 84, color: '#fff', hot: '#ffe08a', glow: 'rgba(20,10,40,.8)' });
    // flight path across the bottom, one hop per scene
    const p = (s.i + s.t / s.d) / s.scenes.length,
      X = (u) => 110 + u * 860,
      Y = (u) => 1480 - Math.sin(u * Math.PI) * 60;
    x.strokeStyle = 'rgba(255,255,255,.75)';
    x.lineWidth = 6;
    x.setLineDash([4, 18]);
    x.lineCap = 'round';
    x.beginPath();
    for (let u = 0; u <= p; u += 0.01) x.lineTo(X(u), Y(u));
    x.stroke();
    x.setLineDash([]);
    const a = Math.atan2(Y(p + 0.01) - Y(p), X(p + 0.01) - X(p));
    x.save();
    x.translate(X(p), Y(p));
    x.rotate(a);
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(44, 0);
    x.quadraticCurveTo(34, -9, 8, -9);
    x.lineTo(-14, -42);
    x.lineTo(-26, -42);
    x.lineTo(-14, -9);
    x.lineTo(-34, -8);
    x.lineTo(-44, -22);
    x.lineTo(-52, -22);
    x.lineTo(-46, 0);
    x.lineTo(-52, 22);
    x.lineTo(-44, 22);
    x.lineTo(-34, 8);
    x.lineTo(-14, 9);
    x.lineTo(-26, 42);
    x.lineTo(-14, 42);
    x.lineTo(8, 9);
    x.quadraticCurveTo(34, 9, 44, 0);
    x.fill();
    x.restore();
  },
};
function stamp(K, e, z, pal) {
  z = Math.floor(z);
  const w = z * 0.86,
    c = K.make(z, z),
    x = c.getContext('2d'),
    o = (z - w) / 2;
  K.shadow(x, 'rgba(0,0,0,.3)', 10, 2, 5);
  x.fillStyle = '#fff';
  x.fillRect(o, 6, w, z - 14);
  K.noShadow(x);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i <= w; i += w / 14)
    for (const y of [6, z - 8]) {
      x.beginPath();
      x.arc(o + i, y, w / 46, 0, 7);
      x.fill();
    }
  for (let i = 0; i <= z - 14; i += (z - 14) / 15)
    for (const u of [o, o + w]) {
      x.beginPath();
      x.arc(u, 6 + i, w / 46, 0, 7);
      x.fill();
    }
  x.globalCompositeOperation = 'source-over';
  const m = z * 0.08;
  x.fillStyle = pal[1];
  x.fillRect(o + m, 6 + m, w - m * 2, z - 14 - m * 2);
  x.drawImage(
    K.inks(K.pictogram(e, z * 0.66), [INK, RED, CREAM, '#f2b04a', '#4f8f86', '#8a93a3', '#ffffff']),
    z * 0.17,
    z * 0.16,
  );
  return c;
}
