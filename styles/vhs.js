// A home video from a tape: soft colour bleed, tracking noise, camcorder text and those titles everyone had.
const TT = ['#ffe34d', '#7ef0ff', '#ff8ad0', '#a6ff7a'];
export default {
  name: 'vhs',
  title: 'Home video',
  about: 'A worn 90s tape with camcorder titles. Nostalgia, family, "remember when".',
  goodFor: ['nostalgia', 'family', 'storytelling', 'music', 'comedy', 'events'],
  aka: ['home video', 'vhs', '90s', 'retro'],
  voiceStyle: 'storyteller',
  captionAt: { y: 1430, size: 0.7 },
  step: 15,
  music: 'tape',
  sounds: { scene: 'tape', number: 'beep', item: 'click', picture: 'click', total: 'beep', yes: 'click', cross: 'click' },
  draw(s, K) {
    const { x } = s,
      c = s.keep('v', () => K.make(s.W / 2, s.H / 2)),
      q = c.getContext('2d'),
      w = s.W / 2,
      h = s.H / 2;
    q.reset();
    const img = s.footage;
    if (img) K.cover(q, img, 0, 0, w, h, 1.05);
    else
      q.drawImage(
        s.keep('vb' + (s.i % 4), () => {
          const b = K.make(w, h),
            a = b.getContext('2d'),
            g = a.createLinearGradient(0, 0, w, h),
            P = [
              ['#22307a', '#9a3d8f'],
              ['#0f5f63', '#2e2a72'],
              ['#8a3a22', '#4d1f5c'],
              ['#1d5a34', '#17325f'],
            ][s.i % 4];
          g.addColorStop(0, P[0]);
          g.addColorStop(1, P[1]);
          a.fillStyle = g;
          a.fillRect(0, 0, w, h);
          const r = K.rng('vb' + s.i);
          for (let i = 0; i < 16; i++) {
            a.save();
            a.translate(r() * w, r() * h);
            a.rotate(r() * 3);
            a.globalAlpha = 0.4;
            a.fillStyle = TT[i % 4];
            if (i % 3 === 0) {
              a.beginPath();
              a.moveTo(0, -36);
              a.lineTo(34, 28);
              a.lineTo(-34, 28);
              a.fill();
            } else if (i % 3 === 1) {
              a.fillRect(-46, -5, 92, 10);
            } else {
              a.strokeStyle = TT[i % 4];
              a.lineWidth = 9;
              a.beginPath();
              a.arc(0, 0, 24, 0, 7);
              a.stroke();
            }
            a.restore();
          }
          return b;
        }),
        0,
        0,
      );
    const real = s.x;
    s.x = q;
    K.shadow(q, 'rgba(0,0,0,.85)', 0, 5, 5);
    K.drawBlocks(
      s,
      { x: 44, y: 135, w: 452, h: 500 },
      {
        name: 'vhs',
        font: 'BarlowItalic',
        upper: true,
        ink: '#fff',
        hot: TT[s.i % 4],
        title: TT[1],
        number: TT[0],
        small: TT[2],
        amount: TT[0],
        yes: TT[3],
        max: 112,
        itemMax: 60,
        minorMax: 48,
        numberMax: 190,
        gap: 10,
        leading: 0.98,
        enter: 'cut',
        picture: (e, z) => K.pictogram(e, z),
      },
    );
    K.noShadow(q);
    q.font = '24px "PressStart"';
    q.fillStyle = '#fff';
    q.textAlign = 'left';
    q.fillText('PLAY', 44, 104);
    q.beginPath();
    q.moveTo(152, 80);
    q.lineTo(172, 92);
    q.lineTo(152, 104);
    q.fill();
    const sec = Math.floor(s.time);
    q.font = '18px "PressStart"';
    q.fillText(`0:00:${String(sec).padStart(2, '0')}`, 330, 102);
    K.drawCaption(s, {
      font: 'BarlowItalic',
      y: 692,
      x: w / 2,
      w: 460,
      h: 60,
      max: 52,
      upper: true,
      color: '#fff',
      hot: TT[0],
      outline: '#000',
      outlineWidth: 8,
    });
    s.x = real;
    // tape damage: colour shifted sideways, wobbly lines, noise at the bottom
    x.fillStyle = '#000';
    x.fillRect(0, 0, s.W, s.H);
    const n = Math.floor(s.time * 15),
      r = K.rng('tr' + n),
      warp = (y) =>
        Math.sin(y * 0.02 + n * 0.7) * 1.4 +
        (y > h - 96 ? Math.sin(y * 0.5 + n) * 9 : 0) +
        (Math.abs(y - ((n * 23) % (h + 400))) < 9 ? 14 : 0);
    const red = s.keep('vr', () => K.make(w, h)),
      a = red.getContext('2d');
    a.globalCompositeOperation = 'source-over';
    a.drawImage(c, 0, 0);
    a.globalCompositeOperation = 'multiply';
    a.fillStyle = '#f00';
    a.fillRect(0, 0, w, h);
    const cy = s.keep('vc', () => K.make(w, h)),
      b = cy.getContext('2d');
    b.globalCompositeOperation = 'source-over';
    b.drawImage(c, 0, 0);
    b.globalCompositeOperation = 'multiply';
    b.fillStyle = '#0ff';
    b.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'lighter';
    for (let y = 0; y < h; y += 3) {
      const d = warp(y);
      x.drawImage(cy, 0, y, w, 3, d * 2, y * 2, s.W, 6);
      x.drawImage(red, 0, y, w, 3, d * 2 + 7, y * 2, s.W, 6);
    }
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 0.55;
    x.drawImage(
      s.keep('vn' + (n % 4), () => K.noise(s.W, s.H, 'vn' + (n % 4), { alpha: 70, scale: 3 })),
      0,
      0,
    );
    x.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {
      x.fillStyle = `rgba(255,255,255,${r() * 0.7})`;
      x.fillRect(r() * s.W, s.H - 150 + r() * 130, 30 + r() * 180, 3);
    }
    x.fillStyle = 'rgba(0,0,0,.16)';
    for (let i = 0; i < s.H; i += 4) x.fillRect(0, i, s.W, 1.6);
  },
};
