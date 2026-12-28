// Shadow theatre: card puppets on rods in front of a lamp. Only two colours, and light where something is cut out.
export default {
  name: 'shadow',
  title: 'Shadow puppets',
  about:
    'Card puppets on rods in front of a warm lamp, like a night show on a bedsheet. Quiet and a little magical. Write it in story shots.',
  goodFor: ['storytelling', 'legends', 'history', 'horror', 'bedtime', 'animation'],
  aka: ['shadow puppets', 'shadow puppet', 'shadow', 'legend'],
  story: true,
  captionAt: { y: 1500, size: 0.7 },
  step: 12,
  alwaysCaption: true,
  music: 'lantern',
  voiceStyle: 'documentary',
  sounds: { scene: 'paper', number: 'thud', total: 'bell', yes: 'bell', picture: 'paper', item: 'tick' },
  pen: {
    pen: 'shadow',
    step: 12,
    light: false,
    ground(x, T, time) {
      const g = x.createRadialGradient(540, 820, 60, 540, 900, 1250),
        c = {
          night: ['#ffd98a', '#e08a35', '#5c2417'],
          sunset: ['#ffcf7a', '#e8713a', '#6b1f22'],
          morning: ['#fff0b8', '#efb055', '#8a4a24'],
          day: ['#fff3c9', '#f0bd68', '#94582c'],
        }[time];
      g.addColorStop(0, c[0]);
      g.addColorStop(0.45, c[1]);
      g.addColorStop(1, c[2]);
      x.fillStyle = g;
      x.fillRect(0, 0, 1080, 1920);
    },
  },
  draw(s, K) {
    const { x } = s;
    K.drawStory(s, this.pen, {
      font: 'Gloock',
      ink: '#2a0f12',
      hot: '#b3331f',
      title: '#7a2a18',
      small: '#7a2a18',
      amount: '#7a2a18',
      yes: '#b3331f',
      picture: (e, z) => K.inks(K.pictogram(e, z), ['#2a0f12', '#7a2a18']),
      card(q, a) {
        q.fillStyle = 'rgba(255,224,150,.9)';
        q.fillRect(a.x, a.y, a.w, a.h);
        q.strokeStyle = '#2a0f12';
        q.lineWidth = 16;
        q.strokeRect(a.x, a.y, a.w, a.h);
      },
    });
    // the sheet: weave, a lamp that isn't quite steady, and dark edges
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.drawImage(
      s.keep('sheet', () => cloth(K)),
      0,
      0,
    );
    x.restore();
    const f = 0.1 + 0.05 * Math.sin(s.time * 11) * Math.sin(s.time * 3.7),
      g = x.createRadialGradient(540, 820, 300, 540, 900, 1250);
    g.addColorStop(0, `rgba(30,8,6,${f * 0.3})`);
    g.addColorStop(1, `rgba(30,8,6,${0.55 + f})`);
    x.fillStyle = g;
    x.fillRect(0, 0, s.W, s.H);
    K.drawCaption(s, {
      font: 'Gloock',
      max: 84,
      y: 1500,
      w: 880,
      lines: 2,
      h: 200,
      color: '#fff0c8',
      hot: '#ffb347',
      outline: '#1d0b12',
      outlineWidth: 18,
    });
  },
};
const cloth = (K) => {
  const c = K.make(K.W, K.H),
    q = c.getContext('2d'),
    r = K.rng('cloth');
  q.fillStyle = '#fff';
  q.fillRect(0, 0, K.W, K.H);
  for (let y = 0; y < K.H; y += 5) {
    q.fillStyle = `rgba(110,50,20,${0.05 + r() * 0.06})`;
    q.fillRect(0, y, K.W, 2);
  }
  for (let i = 0; i < K.W; i += 5) {
    q.fillStyle = `rgba(110,50,20,${0.04 + r() * 0.05})`;
    q.fillRect(i, 0, 2, K.H);
  }
  for (const [a, w] of [
    [210, 90],
    [640, 130],
    [930, 70],
  ]) {
    // soft folds
    const g = q.createLinearGradient(a, 0, a + w, 0);
    g.addColorStop(0, 'rgba(90,35,15,0)');
    g.addColorStop(0.6, 'rgba(90,35,15,.2)');
    g.addColorStop(1, 'rgba(90,35,15,0)');
    q.fillStyle = g;
    q.fillRect(a, 0, w, K.H);
  }
  return c;
};
