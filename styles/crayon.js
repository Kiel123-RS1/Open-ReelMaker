// A kid's drawing: wax crayon on lined pad paper. Lines wobble a little on every drawing, like real hand-made animation.
const C = ['#d7362b', '#2458c5', '#2c8f4a', '#e08a12', '#7b3fb0'];
export default {
  name: 'crayon',
  title: 'Crayon drawing',
  about: 'Wax crayon on pad paper with a wobbling hand-drawn line. Sweet, or sarcastic if the words are.',
  goodFor: ['travel', 'kids', 'family', 'comedy', 'storytelling'],
  aka: ['crayon', 'kids drawing', 'kids'],
  voiceStyle: 'friend',
  captionAt: { y: 1285, size: 0.6 },
  step: 6,
  music: 'toybox',
  sounds: { scene: 'paper', big: 'marker', item: 'marker', number: 'marker', picture: 'marker', cross: 'scratch', yes: 'marker' },
  draw(s, K) {
    const { x } = s,
      wob = Math.floor(s.time * 6) % 3; // three hand-drawn versions, cycled
    K.camera(s);
    x.drawImage(
      s.keep('pad', () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d');
        q.fillStyle = '#f7f1df';
        q.fillRect(0, 0, s.W, s.H);
        q.fillStyle = 'rgba(70,120,190,.32)';
        for (let y = 250; y < s.H; y += 84) q.fillRect(0, y, s.W, 3);
        q.fillStyle = 'rgba(210,60,60,.4)';
        q.fillRect(96, 0, 4, s.H);
        q.drawImage(K.noise(s.W, s.H, 'pad', { alpha: 44 }), 0, 0);
        const g = q.createLinearGradient(0, 0, s.W, s.H);
        g.addColorStop(0, 'rgba(255,255,255,.25)');
        g.addColorStop(1, 'rgba(90,60,20,.16)');
        q.fillStyle = g;
        q.fillRect(0, 0, s.W, s.H);
        return c;
      }),
      0,
      0,
    );
    // everything is drawn on its own sheet, roughened like wax on tooth, then laid down
    const lay = s.keep('lay', () => K.make(s.W, s.H)),
      q = lay.getContext('2d');
    q.reset();
    const keepX = s.x;
    s.x = q;
    this.scenery(s, K, q, wob);
    K.drawBlocks(
      s,
      { x: 130, y: 330, w: 850, h: 800 },
      {
        name: 'crayon',
        font: 'GochiHand',
        bold: 0.035,
        ink: '#2a2a33',
        hot: C[0],
        title: C[1],
        number: C[0],
        small: C[1],
        amount: C[2],
        yes: C[2],
        max: 210,
        itemMax: 130,
        enter: 'write',
        perBeat: 1.5,
        wobble: 0.006,
        picture: (e, z) => scribble(K, e, z),
        bullet: (g, n, cx, cy, r) => {
          g.strokeStyle = C[n];
          g.lineWidth = 11;
          g.beginPath();
          for (let a = 0; a < 7; a += 0.3) g.lineTo(cx + Math.cos(a) * (r + a), cy + Math.sin(a) * r);
          g.stroke();
          g.fillStyle = '#2a2a33';
          g.font = `${r * 1.5}px "GochiHand"`;
          g.textAlign = 'center';
          g.fillText(n, cx, cy + r * 0.5);
          g.textAlign = 'left';
        },
        strike: (g, a, y, w) => {
          g.strokeStyle = C[0];
          g.lineWidth = 12;
          g.beginPath();
          for (let i = 0; i <= 14; i++) g.lineTo(a - 10 + ((w + 20) * i) / 14, y + (i % 2 ? 26 : -26));
          g.stroke();
        },
        rule: (g, a, y, w) => {
          g.strokeStyle = '#2a2a33';
          g.lineWidth = 9;
          g.beginPath();
          g.moveTo(a, y + 4);
          g.quadraticCurveTo(a + w / 2, y - 6, a + w, y + 3);
          g.stroke();
        },
      },
    );
    s.x = keepX;
    q.globalCompositeOperation = 'destination-out';
    q.drawImage(
      s.keep('wax' + wob, () => wax(K, s.W, s.H, wob)),
      0,
      0,
    );
    q.globalCompositeOperation = 'source-over';
    x.save();
    x.translate((wob - 1) * 1.6, (wob % 2) * 1.6);
    x.drawImage(lay, 0, 0);
    x.restore();
    x.restore();
    K.drawCaption(s, {
      font: 'GochiHand',
      bold: 0.03,
      y: 1250,
      max: 86,
      color: '#2a2a33',
      hot: C[0],
      back: (g, w, h) => {
        K.shadow(g, 'rgba(60,40,10,.35)', 10, 3, 6);
        g.fillStyle = '#fff8a8';
        K.sheet(g, -w / 2 - 36, -h / 2 - 20, w + 72, h + 40, K.rng('note'), { rough: 2 });
        g.fill();
        K.noShadow(g);
      },
    });
  },
  scenery(s, K, q, wob) {
    // sun, hills and stick people along the bottom, coloured in with strokes
    const r = K.rng('sc' + s.i + wob),
      line = (pts, col, w = 12) => {
        q.strokeStyle = col;
        q.lineWidth = w;
        q.lineCap = q.lineJoin = 'round';
        q.beginPath();
        pts.forEach(([a, b]) => q.lineTo(a + (r() - 0.5) * 6, b + (r() - 0.5) * 6));
        q.stroke();
      };
    const fill = (x0, y0, w, h, col) => {
      q.save();
      q.globalAlpha = 0.75;
      q.strokeStyle = col;
      q.lineWidth = 15;
      q.beginPath();
      for (let i = 0; i < w; i += 13) {
        q.lineTo(x0 + i + (r() - 0.5) * 8, y0 + ((i / 13) % 2) * h + (r() - 0.5) * 22);
      }
      q.stroke();
      q.restore();
    };
    fill(0, 1640, 1080, 260, C[2]);
    line(
      [
        [0, 1640],
        [200, 1600],
        [420, 1650],
        [700, 1590],
        [1080, 1640],
      ],
      C[2],
    );
    const sx = 930;
    q.strokeStyle = C[3];
    q.lineWidth = 12;
    q.beginPath();
    for (let a = 0; a < 13; a += 0.25) q.lineTo(sx + Math.cos(a) * (12 + a * 3), 150 + Math.sin(a) * (12 + a * 3));
    q.stroke();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28 + 0.2;
      line(
        [
          [sx + Math.cos(a) * 66, 150 + Math.sin(a) * 66],
          [sx + Math.cos(a) * 100, 150 + Math.sin(a) * 100],
        ],
        C[3],
      );
    }
    [0, 1, 2].slice(0, 1 + (s.i % 3)).forEach((_, i) => {
      const px = 220 + i * 240 + (s.i % 2) * 90,
        py = 1480,
        up = (s.beat(0) + i) % 4 < 2 ? -46 : 20,
        col = C[(i + s.i) % 5];
      q.strokeStyle = '#2a2a33';
      q.lineWidth = 11;
      q.beginPath();
      q.ellipse(px, py - 92 + (r() - 0.5) * 4, 42, 46, 0, 0, 7);
      q.stroke();
      q.fillStyle = '#2a2a33';
      for (const d of [-14, 14]) {
        q.beginPath();
        q.arc(px + d, py - 100, 5, 0, 7);
        q.fill();
      }
      q.lineWidth = 7;
      q.beginPath();
      q.arc(px, py - 86, 18, 0.3, 2.8);
      q.stroke();
      fill(px - 34, py - 38, 70, 96, col);
      line(
        [
          [px, py - 46],
          [px, py + 66],
        ],
        '#2a2a33',
        11,
      );
      line(
        [
          [px - 74, py + up],
          [px, py - 16],
          [px + 74, py - up * 0.6],
        ],
        '#2a2a33',
        11,
      );
      line(
        [
          [px - 44, py + 160],
          [px, py + 66],
          [px + 44, py + 160],
        ],
        '#2a2a33',
        11,
      );
    });
  },
};
const wax = (K, w, h, n) => {
  const c = K.make(w, h),
    x = c.getContext('2d'),
    r = K.rng('wax' + n),
    d = x.createImageData(w / 2, h / 2);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = r() > 0.8 ? 190 * r() : 0;
  const t = K.make(w / 2, h / 2);
  t.getContext('2d').putImageData(d, 0, 0);
  x.drawImage(t, 0, 0, w, h);
  return c;
};
// the picture word, coloured in with slanted crayon strokes and given a dark outline
function scribble(K, e, z) {
  const p = K.pictogram(e, z),
    d = p.getContext('2d').getImageData(0, 0, z, z).data,
    c = K.make(z, z),
    x = c.getContext('2d'),
    r = K.rng('sc' + e),
    at = (a, b) => (Math.floor(b) * z + Math.floor(a)) * 4;
  x.lineCap = 'round';
  x.lineWidth = 9;
  for (let k = -z; k < z; k += 7)
    for (let t = 0; t < z; t += 13) {
      const a = t,
        b = t * 0.8 + k + r() * 5;
      if (b < 0 || b >= z) continue;
      const i = at(a, b);
      if (d[i + 3] < 120) continue;
      x.strokeStyle = `rgba(${d[i]},${d[i + 1]},${d[i + 2]},.9)`;
      x.beginPath();
      x.moveTo(a - 7 + r() * 4, b - 6 + r() * 4);
      x.lineTo(a + 8, b + 7);
      x.stroke();
    }
  x.fillStyle = '#2a2a33';
  for (let b = 0; b < z; b += 3)
    for (let a = 0; a < z; a += 3) {
      const i = d[at(a, b) + 3] > 120;
      const j =
        a + 6 < z &&
        b + 6 < z &&
        a > 5 &&
        b > 5 &&
        [
          [6, 0],
          [-6, 0],
          [0, 6],
          [0, -6],
        ].some(([u, v]) => d[at(a + u, b + v) + 3] > 120 !== i);
      if (i && j) {
        x.beginPath();
        x.arc(a + r() * 3, b + r() * 3, 4.2, 0, 7);
        x.fill();
      }
    }
  return c;
}
