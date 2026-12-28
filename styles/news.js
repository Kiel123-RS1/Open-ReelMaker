// A small-town newspaper front page. Headlines are set in ink, and the camera snaps to whatever was just printed.
const INK = '#1d1a17',
  RED = '#c22a1e';
export default {
  name: 'news',
  title: 'Front page',
  about: 'A newspaper that reports your topic as if it were breaking news. Works best with silly seriousness.',
  goodFor: ['news', 'explainers', 'comedy', 'history', 'business'],
  aka: ['newspaper', 'news'],
  voiceStyle: 'newsreader',
  captionAt: { y: 1420, size: 0.66 },
  step: 12,
  music: 'newsroom',
  sounds: {
    scene: 'press',
    number: 'stamp',
    item: 'typewriter',
    big: 'typewriter',
    yes: 'stamp',
    cross: 'scratch',
    total: 'stamp',
    picture: 'press',
  },
  draw(s, K) {
    const { x } = s,
      snap = s.beat(0) === 0 ? 1.1 : s.beat(0) === 1 ? 1.03 : 1,
      rot = [-0.022, 0.016, -0.01, 0.026][s.i % 4];
    K.camera(s, null, 1.06);
    x.fillStyle = '#3d2f28';
    x.fillRect(0, 0, s.W, s.H);
    x.save();
    x.translate(540, 800);
    x.rotate(rot);
    x.scale(snap, snap);
    x.translate(-540, -800);
    x.drawImage(
      s.keep('page' + (s.i % 2), () => {
        const c = K.make(1200, 2100),
          q = c.getContext('2d'),
          r = K.rng('page' + (s.i % 2));
        q.translate(60, 60);
        K.shadow(q, 'rgba(0,0,0,.6)', 40, 6, 14);
        q.fillStyle = '#ece4d0';
        q.fillRect(-20, -20, 1120, 2100);
        K.noShadow(q);
        q.drawImage(K.noise(1200, 2100, 'np', { alpha: 40, lo: 80 }), -60, -60);
        q.fillStyle = INK;
        q.textAlign = 'center';
        q.font = '96px "OldStandardBold"';
        q.fillText('The Daily Scroll', 540, 150);
        q.fillRect(50, 178, 980, 4);
        q.fillRect(50, 186, 980, 1.5);
        q.font = '25px "OldStandardBold"';
        q.fillText(`No. ${s.i + 1}     ALL THE NEWS YOU STOPPED FOR     Late edition`, 540, 214);
        q.fillRect(50, 230, 980, 2);
        q.textAlign = 'left';
        for (let col = 0; col < 4; col++)
          for (let y = 1370; y < 2000; y += 15) {
            let a = 50 + col * 248;
            const end = a + 228 - (r() > 0.88 ? 100 : 0);
            while (a < end) {
              const w = 8 + r() * 30;
              q.fillStyle = `rgba(29,26,23,${0.5 + r() * 0.3})`;
              q.fillRect(a, y, Math.min(w, end - a), 5.5);
              a += w + 6;
            }
          }
        q.fillStyle = INK;
        for (let i = 1; i < 4; i++) q.fillRect(40 + i * 248 - 2, 1360, 1.5, 660);
        return c;
      }),
      -60,
      -60,
    );
    K.drawBlocks(
      s,
      { x: 60, y: 260, w: 960, h: 950 },
      {
        name: 'news',
        font: 'OldStandardBold',
        numberFont: 'AlfaSlab',
        ink: INK,
        hot: RED,
        title: RED,
        number: INK,
        small: INK,
        amount: INK,
        max: 190,
        itemMax: 98,
        enter: 'write',
        perBeat: 2,
        leading: 0.98,
        room: { picture: 3.6 },
        picture: (e, z) => {
          z = Math.floor(z);
          const c = K.make(z * 1.5, z),
            q = c.getContext('2d');
          q.fillStyle = '#cfc6af';
          q.fillRect(0, 0, z * 1.5, z);
          q.drawImage(
            K.halftone(
              (() => {
                const t = K.make(z * 1.5, z),
                  a = t.getContext('2d');
                a.fillStyle = '#d8d8d8';
                a.fillRect(0, 0, z * 1.5, z);
                a.drawImage(K.pictogram(e, z * 0.96), z * 0.27, 0);
                return t;
              })(),
              { dot: 7, ink: [29, 26, 23] },
            ),
            0,
            0,
          );
          q.strokeStyle = INK;
          q.lineWidth = 3;
          q.strokeRect(2, 2, z * 1.5 - 4, z - 4);
          return c;
        },
        bullet: (g, n, cx, cy, r) => {
          g.fillStyle = INK;
          g.fillRect(cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6);
          g.fillStyle = '#ece4d0';
          g.font = `${r * 1.3}px "AlfaSlab"`;
          g.textAlign = 'center';
          g.fillText(n, cx, cy + r * 0.46);
          g.textAlign = 'left';
        },
        strike: (g, a, y, w) => {
          g.strokeStyle = RED;
          g.lineWidth = 12;
          g.beginPath();
          g.moveTo(a - 16, y + 12);
          g.quadraticCurveTo(a + w / 2, y - 14, a + w + 16, y + 4);
          g.stroke();
        },
      },
    );
    x.restore();
    const n = s.blocks.find((b) => ['number', 'total', 'yes'].includes(b.kind) && s.t >= b.at);
    if (n && n.kind !== 'number') {
      /* a red ring round the answer */
    }
    x.restore();
    K.drawCaption(s, {
      font: 'SpecialElite',
      y: 1330,
      max: 80,
      color: '#ece4d0',
      hot: '#ffcf6b',
      back: (q, w, h) => {
        q.fillStyle = INK;
        q.fillRect(-w / 2 - 34, -h / 2 - 20, w + 68, h + 36);
      },
    });
    x.drawImage(
      s.keep('lamp', () => {
        const c = K.make(s.W, s.H),
          a = c.getContext('2d'),
          v = a.createRadialGradient(420, 640, 300, 540, 900, 1350);
        v.addColorStop(0, 'rgba(255,220,150,.12)');
        v.addColorStop(1, 'rgba(25,12,5,.72)');
        a.fillStyle = v;
        a.fillRect(0, 0, s.W, s.H);
        return c;
      }),
      0,
      0,
    );
  },
};
