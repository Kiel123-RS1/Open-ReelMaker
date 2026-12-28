// An architect's drawing. Lines rule themselves in, with dimension arrows and a title block.
const W = '#eaf3ff',
  L = 'rgba(200,225,255,.75)',
  H = '#ffdf6e';
export default {
  name: 'blueprint',
  title: 'Blueprint',
  about: 'White lines on drafting blue with measurements and notes. For how things work, and for property.',
  goodFor: ['real estate', 'explainers', 'science', 'diy', 'design', 'coding'],
  aka: ['blueprint', 'diagram', 'technical drawing'],
  voiceStyle: 'newsreader',
  captionAt: { y: 1290, size: 0.62 },
  step: 24,
  music: 'hum',
  sounds: {
    scene: 'paper',
    big: 'pen',
    item: 'pen',
    number: 'pen',
    picture: 'pen',
    total: 'stamp',
    yes: 'pen',
    cross: 'scratch',
    row: 'pen',
  },
  draw(s, K) {
    const { x } = s;
    K.camera(s);
    x.drawImage(
      s.keep('bp', () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d'),
          r = K.rng('bp');
        q.fillStyle = '#1d4f91';
        q.fillRect(0, 0, s.W, s.H);
        q.filter = 'blur(40px)';
        for (let i = 0; i < 14; i++) {
          q.fillStyle = r() > 0.5 ? 'rgba(120,175,235,.16)' : 'rgba(5,25,70,.2)';
          q.beginPath();
          q.arc(r() * 1080, r() * 1920, 100 + r() * 260, 0, 7);
          q.fill();
        }
        q.filter = 'none';
        for (let i = 0; i < 1920; i += 27) {
          q.fillStyle = `rgba(200,225,255,${i % 135 ? 0.09 : 0.2})`;
          q.fillRect(0, i, s.W, 1.4);
          if (i < 1080) q.fillRect(i, 0, 1.4, s.H);
        }
        q.fillStyle = 'rgba(255,255,255,.1)';
        q.fillRect(0, 957, s.W, 4);
        q.fillRect(538, 0, 4, s.H);
        q.drawImage(K.noise(s.W, s.H, 'bpn', { alpha: 26 }), 0, 0);
        q.strokeStyle = W;
        q.lineWidth = 5;
        q.strokeRect(46, 180, 988, 1330);
        q.lineWidth = 2;
        q.strokeRect(58, 192, 964, 1306);
        q.fillStyle = W;
        q.fillRect(58, 1380, 964, 2);
        q.fillRect(700, 1380, 2, 118);
        q.fillRect(860, 1380, 2, 118);
        return c;
      }),
      0,
      0,
    );
    const p = Math.min(1, s.t / 0.35),
      y0 = 250,
      y1 = 1130;
    x.strokeStyle = L;
    x.lineWidth = 3; // dimension lines grow in first
    const arrow = (ax, ay, bx, by) => {
      const ex = ax + (bx - ax) * p,
        ey = ay + (by - ay) * p,
        a = Math.atan2(by - ay, bx - ax);
      x.beginPath();
      x.moveTo(ax, ay);
      x.lineTo(ex, ey);
      for (const [px, py, d] of [
        [ax, ay, 0],
        [ex, ey, Math.PI],
      ]) {
        x.moveTo(px + Math.cos(a + d + 0.4) * 22, py + Math.sin(a + d + 0.4) * 22);
        x.lineTo(px, py);
        x.lineTo(px + Math.cos(a + d - 0.4) * 22, py + Math.sin(a + d - 0.4) * 22);
      }
      x.stroke();
    };
    arrow(130, 1160, 950, 1160);
    arrow(985, y0, 985, y1);
    x.beginPath();
    for (const a of [130, 950]) {
      x.moveTo(a, 1130);
      x.lineTo(a, 1186);
    }
    for (const b of [y0, y1]) {
      x.moveTo(962, b);
      x.lineTo(1006, b);
    }
    x.stroke();
    x.setLineDash([16, 10]);
    x.strokeRect(130, y0, 820 * p, (y1 - y0) * p);
    x.setLineDash([]);
    x.fillStyle = L;
    x.font = '28px "JetBrainsMono"';
    x.fillText('A', 531, 1204);
    x.save();
    x.translate(1014, 690);
    x.rotate(-Math.PI / 2);
    x.fillText('B', -8, 0);
    x.restore();
    K.drawBlocks(
      s,
      { x: 170, y: 290, w: 740, h: 800 },
      {
        name: 'bp',
        font: 'Archivo',
        titleFont: 'JetBrainsMono',
        numberFont: 'ArchivoNarrow',
        upper: true,
        ink: W,
        hot: H,
        title: H,
        small: W,
        amount: H,
        yes: H,
        max: 132,
        itemMax: 74,
        minorMax: 46,
        enter: 'write',
        perBeat: 1,
        leading: 1,
        room: { picture: 4.2 },
        picture: (e, z) => outline(K, e, z),
        bullet: (g, n, cx, cy, r) => {
          g.strokeStyle = H;
          g.lineWidth = 4;
          g.beginPath();
          g.arc(cx, cy, r * 0.8, 0, 7);
          g.moveTo(cx + r * 0.8, cy);
          g.lineTo(cx + r * 1.4, cy);
          g.stroke();
          g.fillStyle = H;
          g.font = `${r * 0.95}px "JetBrainsMono"`;
          g.textAlign = 'center';
          g.fillText('ABCD'[n - 1], cx, cy + r * 0.34);
          g.textAlign = 'left';
        },
        strike: (g, a, y, w, z) => {
          g.strokeStyle = '#ff9a86';
          g.lineWidth = 5;
          g.beginPath();
          for (let i = 0; i < w + 20; i += 22) {
            g.moveTo(a - 10 + i, y + z * 0.36);
            g.lineTo(a + 16 + i, y - z * 0.36);
          }
          g.stroke();
        },
      },
    );
    x.fillStyle = W;
    x.font = '24px "JetBrainsMono"';
    x.fillText('SHEET', 716, 1414);
    x.fillText('SCALE', 876, 1414);
    x.font = '42px "JetBrainsMono"';
    x.fillText(`${s.i + 1}/${s.scenes.length}`, 716, 1470);
    x.fillText('1:1', 876, 1470);
    {
      const f = K.fit(s.reel.title ?? '', { font: 'JetBrainsMono', w: 580, h: 90, max: 40, maxLines: 2 });
      K.drawText(x, f, 88, 1440 - f.height / 2, { color: W });
    }
    x.restore();
    K.drawCaption(s, {
      font: 'JetBrainsMono',
      y: 1330,
      max: 66,
      color: W,
      hot: H,
      back: (q, w, h) => {
        q.fillStyle = '#143d73';
        q.fillRect(-w / 2 - 30, -h / 2 - 16, w + 60, h + 30);
      },
    });
  },
};
function outline(K, e, z) {
  z = Math.floor(z);
  const d = K.pictogram(e, z).getContext('2d').getImageData(0, 0, z, z).data,
    c = K.make(z, z),
    x = c.getContext('2d'),
    l = (a, b) => {
      const i = (Math.min(z - 1, Math.max(0, b)) * z + Math.min(z - 1, Math.max(0, a))) * 4;
      return d[i + 3] < 100 ? 2 : (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
    };
  x.fillStyle = W;
  for (let b = 0; b < z; b += 2)
    for (let a = 0; a < z; a += 2) {
      const v = l(a, b),
        g = Math.abs(v - l(a + 3, b)) + Math.abs(v - l(a, b + 3));
      if (g > 0.16) {
        x.globalAlpha = Math.min(1, g * 2);
        x.fillRect(a, b, 3, 3);
      } else if (v < 1.5 && v < 0.55 && (a + b) % 14 < 2) {
        x.globalAlpha = 0.5;
        x.fillRect(a, b, 2, 2);
      }
    }
  return c;
}
