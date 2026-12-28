// A flip book held in the hand: pencil, one red pencil, eight drawings a second, and the corner that flicks past.
export default {
  name: 'flipbook',
  title: 'Pencil flip book',
  about:
    'Pencil drawings on a small pad, flicked with a thumb. The lines shiver because every drawing is a new one. Honest and light. Good in story shots.',
  goodFor: ['storytelling', 'love', 'school', 'animation', 'comedy', 'poetry'],
  aka: ['flip book', 'flipbook', 'pencil', 'sketch'],
  story: true,
  captionAt: { y: 1420, size: 0.62 },
  step: 8,
  alwaysCaption: true,
  music: 'ukulele',
  voiceStyle: 'calm',
  sounds: { scene: 'page', number: 'pen', total: 'pen', yes: 'pen', picture: 'pen', item: 'pen', no: 'pen', cross: 'scratch' },
  draw(s, K) {
    const { x } = s,
      n = Math.floor(s.time * 8),
      r = K.rng('page' + n);
    x.drawImage(
      s.keep('desk', () => desk(K)),
      0,
      0,
    );
    // the pad moves a hair with every page that lands
    x.save();
    x.translate(540, 960);
    x.rotate(-0.012 + (r() - 0.5) * 0.004);
    x.translate(-540 + (r() - 0.5) * 5, -960 + (r() - 0.5) * 5);
    const a = { x: 66, y: 210, w: 948, h: 1330 };
    x.fillStyle = 'rgba(40,22,14,.4)';
    x.fillRect(a.x + 16, a.y + 24, a.w, a.h);
    for (let i = 7; i >= 0; i--) {
      // the pages underneath, fanned at the thumb corner
      x.fillStyle = i % 2 ? '#e4dbc6' : '#f3ecdc';
      x.beginPath();
      x.moveTo(a.x, a.y);
      x.lineTo(a.x + a.w, a.y);
      x.lineTo(a.x + a.w + i * 2, a.y + a.h - 60 + i * 5);
      x.lineTo(a.x + a.w - 70 + i * 5, a.y + a.h + i * 3);
      x.lineTo(a.x, a.y + a.h + i * 3);
      x.fill();
    }
    x.fillStyle = '#f6f0e2';
    x.fillRect(a.x, a.y, a.w, a.h - 4);
    K.drawStory(
      s,
      { pen: 'sketch', step: 8, hold: true, boil: 8, light: false, area: a },
      {
        font: 'GochiHand',
        bold: 0.03,
        ink: '#38343f',
        hot: '#d8412f',
        title: '#d8412f',
        small: '#38343f',
        amount: '#d8412f',
        yes: '#d8412f',
        max: 190,
        itemMax: 110,
        enter: 'write',
        picture: (e, z) => K.inks(K.pictogram(e, z), ['#38343f', '#8b8790', '#d8412f', '#f6f0e2'], 5),
        card(q, b) {
          q.fillStyle = '#f6f0e2';
          q.fillRect(b.x - 20, b.y - 20, b.w + 40, b.h + 40);
        },
      },
    );
    x.drawImage(
      s.keep('tooth' + (n % 4), () => K.noise(a.w, a.h, 'p' + (n % 4), { alpha: 46, scale: 1 })),
      a.x,
      a.y,
    );
    // the page that is still coming down, for one drawing after each cut
    if (s.beat(0) === 0) {
      x.fillStyle = '#efe7d4';
      x.beginPath();
      x.moveTo(a.x, a.y);
      x.lineTo(a.x + a.w, a.y);
      x.quadraticCurveTo(a.x + a.w - 30, a.y + a.h * 0.4, a.x + a.w * 0.72, a.y + a.h * 0.62);
      x.quadraticCurveTo(a.x + a.w * 0.3, a.y + a.h * 0.72, a.x, a.y + a.h * 0.56);
      x.fill();
      x.strokeStyle = 'rgba(80,50,30,.35)';
      x.lineWidth = 5;
      x.stroke();
    }
    x.restore();
    K.drawCaption(s, {
      font: 'GochiHand',
      bold: 0.03,
      max: 88,
      y: 1420,
      w: 800,
      color: '#38343f',
      hot: '#d8412f',
      back: (q, w, h) => {
        q.fillStyle = 'rgba(255,253,246,.94)';
        q.fillRect(-w / 2 - 30, -h / 2 - 14, w + 60, h + 26);
      },
    });
  },
};
const desk = (K) => {
  const c = K.make(K.W, K.H),
    q = c.getContext('2d'),
    r = K.rng('desk');
  q.fillStyle = '#7a4b2e';
  q.fillRect(0, 0, K.W, K.H);
  for (let i = 0; i < 260; i++) {
    const y = r() * K.H;
    q.strokeStyle = r() > 0.5 ? `rgba(40,18,8,${0.05 + r() * 0.16})` : `rgba(225,160,105,${0.04 + r() * 0.1})`;
    q.lineWidth = 1 + r() * 5;
    q.beginPath();
    q.moveTo(-10, y);
    q.bezierCurveTo(360, y + (r() - 0.5) * 40, 720, y + (r() - 0.5) * 40, 1090, y + (r() - 0.5) * 24);
    q.stroke();
  }
  const g = q.createRadialGradient(400, 600, 200, 540, 960, 1300);
  g.addColorStop(0, 'rgba(255,220,170,.28)');
  g.addColorStop(1, 'rgba(20,8,4,.55)');
  q.fillStyle = g;
  q.fillRect(0, 0, K.W, K.H);
  // the pencils
  for (const [x, y, a, col] of [
    [150, 1660, -0.12, '#e0a93c'],
    [250, 1760, 0.05, '#c8392b'],
  ]) {
    q.save();
    q.translate(x, y);
    q.rotate(a);
    K.shadow(q, 'rgba(20,8,4,.5)', 18, 6, 12);
    q.fillStyle = col;
    q.fillRect(0, 0, 620, 38);
    K.noShadow(q);
    q.fillStyle = 'rgba(255,255,255,.28)';
    q.fillRect(0, 6, 620, 7);
    q.fillStyle = 'rgba(40,10,5,.25)';
    q.fillRect(0, 27, 620, 11);
    q.fillStyle = '#ecc99b';
    q.beginPath();
    q.moveTo(620, 0);
    q.lineTo(700, 19);
    q.lineTo(620, 38);
    q.fill();
    q.fillStyle = col === '#c8392b' ? '#c8392b' : '#38343f';
    q.beginPath();
    q.moveTo(676, 13);
    q.lineTo(700, 19);
    q.lineTo(676, 25);
    q.fill();
    q.restore();
  }
  return c;
};
