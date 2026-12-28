// A cafe chalkboard. Words are chalked on as they're said and smudged where an old menu was wiped off.
const W = '#f3f0e6',
  Y = '#ffd46b',
  R = '#ff9d8a',
  B = '#a7d8ff';
export default {
  name: 'chalk',
  title: 'Cafe chalkboard',
  about: 'Hand-chalked lettering on a menu board. Warm and local.',
  goodFor: ['food', 'recipes', 'cafe', 'education', 'small business'],
  aka: ['chalkboard', 'blackboard', 'classroom'],
  voiceStyle: 'teacher',
  captionAt: { y: 1360, size: 0.62 },
  step: 12,
  music: 'cafe',
  sounds: {
    scene: 'wipe',
    big: 'chalk',
    item: 'chalk',
    number: 'chalk',
    total: 'chalk',
    row: 'chalk',
    yes: 'chalk',
    cross: 'scratch',
    picture: 'chalk',
  },
  draw(s, K) {
    const { x } = s;
    K.camera(s);
    x.drawImage(
      s.keep('board' + (s.i % 3), () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d'),
          r = K.rng('b' + (s.i % 3));
        q.fillStyle = '#6d4527';
        q.fillRect(0, 0, s.W, s.H);
        for (let i = 0; i < 260; i++) {
          q.strokeStyle = `rgba(${r() > 0.5 ? '40,20,8' : '190,130,80'},${r() * 0.25})`;
          q.lineWidth = 1 + r() * 3;
          const a = r() * s.W;
          q.beginPath();
          q.moveTo(a, 0);
          q.bezierCurveTo(a + 8, 600, a - 8, 1200, a + 4, s.H);
          q.stroke();
        }
        q.fillStyle = 'rgba(0,0,0,.5)';
        q.fillRect(46, 146, 988, 1400);
        q.fillStyle = '#25302c';
        q.fillRect(56, 156, 968, 1380);
        q.save();
        q.beginPath();
        q.rect(56, 156, 968, 1380);
        q.clip();
        q.filter = 'blur(26px)';
        for (let i = 0; i < 26; i++) {
          q.strokeStyle = `rgba(225,232,225,${0.03 + r() * 0.05})`;
          q.lineWidth = 60 + r() * 120;
          q.lineCap = 'round';
          const a = r() * 1080,
            b = 150 + r() * 1400;
          q.beginPath();
          q.moveTo(a, b);
          q.quadraticCurveTo(a + 200, b - 90, a + 420 * (r() - 0.3), b + 60);
          q.stroke();
        }
        q.filter = 'none';
        q.globalAlpha = 0.6;
        q.drawImage(K.noise(s.W, s.H, 'chalk', { alpha: 30 }), 0, 0);
        q.restore();
        q.strokeStyle = 'rgba(243,240,230,.6)';
        q.lineWidth = 5;
        q.strokeRect(84, 184, 912, 1324);
        q.lineWidth = 2;
        q.strokeRect(98, 198, 884, 1296);
        for (const [cx, cy, a, b] of [
          [84, 184, 1, 1],
          [996, 184, -1, 1],
          [84, 1508, 1, -1],
          [996, 1508, -1, -1],
        ]) {
          q.lineWidth = 4;
          q.beginPath();
          q.arc(cx + a * 52, cy + b * 52, 28, 0, 7);
          q.moveTo(cx + a * 20, cy + b * 100);
          q.quadraticCurveTo(cx + a * 90, cy + b * 90, cx + a * 100, cy + b * 20);
          q.stroke();
        }
        q.fillStyle = '#8a5a35';
        q.fillRect(30, 1552, 1020, 44);
        q.fillStyle = 'rgba(0,0,0,.35)';
        q.fillRect(30, 1596, 1020, 18);
        for (const [a, w, col] of [
          [160, 120, W],
          [330, 80, Y],
          [450, 60, R],
        ]) {
          q.fillStyle = col;
          q.beginPath();
          q.roundRect(a, 1536, w, 20, 9);
          q.fill();
        }
        q.fillStyle = '#c9c4b4';
        q.fillRect(760, 1516, 170, 38);
        q.fillStyle = '#5b6a78';
        q.fillRect(760, 1500, 170, 22);
        return c;
      }),
      0,
      0,
    );
    const lay = s.keep('lay', () => K.make(s.W, s.H)),
      q = lay.getContext('2d'),
      real = s.x;
    q.reset();
    s.x = q;
    K.drawBlocks(
      s,
      { x: 140, y: 250, w: 800, h: 960 },
      {
        name: 'chalk',
        font: 'CabinSketch',
        ink: W,
        hot: Y,
        title: R,
        number: Y,
        small: B,
        amount: B,
        yes: Y,
        max: 200,
        itemMax: 118,
        enter: 'write',
        perBeat: 2,
        picture: (e, z) => K.halftone(K.pictogram(e, z), { dot: 6, ink: [243, 240, 230], gamma: 0.8, angle: 0.8 }),
        underline: (g, a, y, w) => {
          g.strokeStyle = R;
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(a - 20, y);
          g.bezierCurveTo(a + w * 0.3, y + 16, a + w * 0.6, y - 12, a + w + 20, y + 4);
          g.stroke();
        },
        strike: (g, a, y, w) => {
          g.strokeStyle = R;
          g.lineWidth = 13;
          g.beginPath();
          g.moveTo(a - 16, y + 10);
          g.lineTo(a + w + 16, y - 10);
          g.stroke();
        },
        rule: (g, a, y, w) => {
          g.strokeStyle = W;
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(a, y);
          g.lineTo(a + w, y + 3);
          g.stroke();
        },
        bullet: (g, n, cx, cy, r) => {
          g.strokeStyle = Y;
          g.lineWidth = 6;
          g.beginPath();
          g.arc(cx, cy, r, 0.2, 6.6);
          g.stroke();
          g.fillStyle = Y;
          g.font = `${r * 1.3}px "CabinSketch"`;
          g.textAlign = 'center';
          g.fillText(n, cx, cy + r * 0.45);
          g.textAlign = 'left';
        },
      },
    );
    s.x = real;
    q.globalCompositeOperation = 'destination-out';
    q.drawImage(
      s.keep('dust', () => {
        const c = K.make(s.W / 2, s.H / 2),
          a = c.getContext('2d'),
          d = a.createImageData(c.width, c.height),
          r = K.rng('dust');
        for (let i = 3; i < d.data.length; i += 4) d.data[i] = r() > 0.62 ? 210 * r() : 20;
        a.putImageData(d, 0, 0);
        const o = K.make(s.W, s.H);
        o.getContext('2d').drawImage(c, 0, 0, s.W, s.H);
        return o;
      }),
      0,
      0,
    );
    x.globalAlpha = 0.16;
    x.filter = 'blur(5px)';
    x.drawImage(lay, 3, 5);
    x.filter = 'none';
    x.globalAlpha = 1;
    x.drawImage(lay, 0, 0);
    x.restore();
    K.drawCaption(s, { font: 'CabinSketch', y: 1370, max: 92, w: 860, color: W, hot: Y, bold: 0.03, glow: 'rgba(10,20,16,.9)' });
  },
};
