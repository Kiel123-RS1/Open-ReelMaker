// Embroidery in a hoop. Everything is thread, and the needle keeps going while the voice talks.
export default {
  name: 'stitch',
  title: 'Embroidery',
  about:
    'Everything is sewn: silk fillings, running stitches, linen in a wooden hoop. Soft, homely, patient. Good in story shots.',
  goodFor: ['family', 'crafts', 'love', 'poetry', 'recipes', 'animation'],
  aka: ['embroidery', 'stitch', 'sewn'],
  story: true,
  captionAt: { y: 1560, size: 0.62 },
  step: 10,
  alwaysCaption: true,
  music: 'piano',
  voiceStyle: 'elder',
  sounds: { scene: 'paper', number: 'tick', total: 'bell', yes: 'bell', picture: 'tick', item: 'tick', no: 'tick' },
  draw(s, K) {
    const { x } = s;
    x.drawImage(
      s.keep('linen', () => linen(K)),
      0,
      0,
    );
    x.save();
    x.beginPath();
    x.ellipse(540, 850, 484, 640, 0, 0, 7);
    x.clip();
    K.drawStory(
      s,
      { pen: 'stitch', step: 10, hold: true, boil: 3, light: false, area: { x: 40, y: 190, w: 1000, h: 1330 } },
      {
        font: 'Chewy',
        ink: '#4a2b3c',
        hot: '#b8402f',
        title: '#2c7d74',
        small: '#2c7d74',
        amount: '#2c7d74',
        yes: '#2c7d74',
        max: 150,
        card(q, a) {
          q.fillStyle = '#efe4cc';
          q.beginPath();
          q.ellipse(540, 540, 440, 330, 0, 0, 7);
          q.fill();
          q.setLineDash([20, 14]);
          q.lineCap = 'round';
          q.strokeStyle = '#b8402f';
          q.lineWidth = 9;
          q.stroke();
          q.setLineDash([]);
        },
      },
    );
    x.restore();
    x.drawImage(
      s.keep('hoop', () => hoop(K)),
      0,
      0,
    );
    // the needle runs round the hoop, pulling a red thread through
    const n = Math.floor(s.time * 10) / 10,
      a = n * 0.55 - 1.2,
      at = (q, k = 1) => [540 + Math.cos(q) * 505 * k, 850 + Math.sin(q) * 662 * k];
    x.strokeStyle = '#c8392b';
    x.lineWidth = 7;
    x.lineCap = 'round';
    x.setLineDash([26, 17]);
    x.beginPath();
    for (let i = 0; i <= 40; i++) x.lineTo(...at(a - 1.5 + (i / 40) * 1.5));
    x.stroke();
    x.setLineDash([]);
    const [nx, ny] = at(a),
      dip = Math.floor(n * 10) % 4 < 2;
    x.save();
    x.translate(nx, ny);
    x.rotate(a + 1.57 + (dip ? 0.16 : -0.1));
    K.shadow(x, 'rgba(40,20,20,.45)', 8, 4, dip ? 4 : 14);
    x.fillStyle = '#d5d8dc';
    x.beginPath();
    x.moveTo(-12, -6);
    x.lineTo(dip ? 84 : 122, 0);
    x.lineTo(-12, 6);
    x.closePath();
    x.fill();
    K.noShadow(x);
    x.restore();
    K.drawCaption(s, {
      font: 'Chewy',
      max: 84,
      y: 1600,
      w: 820,
      color: '#4a2b3c',
      hot: '#b8402f',
      back: (q, w, h) => {
        q.fillStyle = '#fbf4e4';
        K.shadow(q, 'rgba(60,30,20,.4)', 12, 2, 7);
        q.beginPath();
        q.roundRect(-w / 2 - 44, -h / 2 - 24, w + 88, h + 46, 10);
        q.fill();
        K.noShadow(q);
        q.setLineDash([16, 11]);
        q.strokeStyle = '#2c7d74';
        q.lineWidth = 6;
        q.lineCap = 'round';
        q.beginPath();
        q.roundRect(-w / 2 - 30, -h / 2 - 11, w + 60, h + 20, 6);
        q.stroke();
        q.setLineDash([]);
      },
    });
  },
};
const linen = (K) => {
  const c = K.make(K.W, K.H),
    q = c.getContext('2d'),
    r = K.rng('linen');
  q.fillStyle = '#d9cbb0';
  q.fillRect(0, 0, K.W, K.H);
  for (let y = 0; y < K.H; y += 6) {
    q.fillStyle = `rgba(120,96,66,${0.07 + r() * 0.16})`;
    q.fillRect(0, y, K.W, 2.4);
  }
  for (let i = 0; i < K.W; i += 6) {
    q.fillStyle = `rgba(255,250,236,${0.08 + r() * 0.2})`;
    q.fillRect(i, 0, 2.6, K.H);
  }
  const g = q.createRadialGradient(480, 700, 200, 540, 960, 1300);
  g.addColorStop(0, 'rgba(255,250,235,.25)');
  g.addColorStop(1, 'rgba(70,40,30,.4)');
  q.fillStyle = g;
  q.fillRect(0, 0, K.W, K.H);
  return c;
};
const hoop = (K) => {
  const c = K.make(K.W, K.H),
    q = c.getContext('2d');
  const ring = (rx, w, col) => {
    q.strokeStyle = col;
    q.lineWidth = w;
    q.beginPath();
    q.ellipse(540, 850, rx, rx * 1.322, 0, 0, 7);
    q.stroke();
  };
  K.shadow(q, 'rgba(50,25,15,.55)', 26, 6, 16);
  ring(496, 40, '#b37a45');
  K.noShadow(q);
  ring(507, 9, 'rgba(255,225,175,.6)');
  ring(481, 7, 'rgba(80,42,20,.6)');
  ring(494, 3, 'rgba(80,42,20,.4)');
  q.fillStyle = '#c9a34e';
  q.beginPath();
  q.roundRect(500, 150, 80, 54, 10);
  q.fill();
  q.fillStyle = '#8f6d2c';
  for (let i = 0; i < 5; i++) q.fillRect(510 + i * 14, 150, 5, 54);
  return c;
};
