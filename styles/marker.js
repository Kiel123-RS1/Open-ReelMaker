// A white board that draws itself. Each line goes down in order, then the marker colours it in.
export default {
  name: 'marker',
  title: 'Self-drawing board',
  about: 'Marker lines draw themselves on a white board while the voice explains. Works for stories, lists and lessons.',
  goodFor: ['explainers', 'tutorials', 'business', 'school', 'storytelling', 'animation'],
  aka: ['whiteboard', 'marker', 'self-drawing', 'doodle', 'explainer'],
  story: true,
  captionAt: { y: 1540, size: 0.62 },
  step: 24,
  alwaysCaption: true,
  music: 'plucks',
  voiceStyle: 'teacher',
  sounds: {
    scene: 'wipe',
    shot: 'marker',
    big: 'marker',
    number: 'marker',
    total: 'marker',
    yes: 'marker',
    picture: 'marker',
    item: 'marker',
    no: 'marker',
    cross: 'scratch',
  },
  draw(s, K) {
    const { x } = s;
    x.drawImage(
      s.keep('board', () => board(K)),
      0,
      0,
    );
    const shot = s.blocks.find((b) => b.kind === 'shot');
    if (shot) {
      // the first drawing goes down fast at first, then slows for the faces, and is done well before the line ends
      const q = K.clamp(s.t / Math.min(2.1, s.d * 0.62)),
        shown = q >= 1 ? 999 : 6 + 210 * q ** 1.25;
      K.drawStory(s, {
        pen: 'marker',
        penOptions: { shown },
        step: 8,
        boil: 1,
        light: false,
        area: { x: 60, y: 190, w: 960, h: 1240 },
      });
      x.lineWidth = 9;
      x.lineCap = x.lineJoin = 'round';
      x.strokeStyle = '#23222a';
      const edge = [
        [62, 192],
        [540, 186],
        [1018, 194],
        [1022, 800],
        [1016, 1428],
        [540, 1434],
        [60, 1426],
        [57, 800],
        [62, 192],
      ];
      x.beginPath();
      edge.slice(0, Math.ceil(edge.length * K.clamp(s.t / 0.35 + 0.15))).forEach((p) => x.lineTo(...p));
      x.stroke();
    } else
      K.drawBlocks(
        s,
        { x: 100, y: 300, w: 880, h: 980 },
        {
          name: 'marker',
          font: 'PermanentMarker',
          ink: '#23222a',
          hot: '#d8362b',
          title: '#1d5fc4',
          small: '#1d5fc4',
          amount: '#1f8a4c',
          yes: '#1f8a4c',
          enter: 'write',
          perBeat: 0.34,
          max: 170,
          itemMax: 96,
          picture: (e, z) => K.inks(K.pictogram(e, z), ['#23222a', '#d8362b', '#1d5fc4', '#1f8a4c', '#fbfbf8'], 5),
        },
      );
    x.drawImage(
      s.keep('gloss', () => gloss(K)),
      0,
      0,
    );
    K.drawCaption(s, {
      font: 'PermanentMarker',
      max: 80,
      y: 1540,
      w: 860,
      color: '#23222a',
      hot: '#d8362b',
      back: (q, w, h) => {
        q.fillStyle = 'rgba(251,251,248,.95)';
        q.fillRect(-w / 2 - 26, -h / 2 - 8, w + 52, h + 22);
        q.strokeStyle = '#1d5fc4';
        q.lineWidth = 9;
        q.lineCap = 'round';
        q.beginPath();
        q.moveTo(-w / 2 - 10, h / 2 + 18);
        q.quadraticCurveTo(0, h / 2 + 8, w / 2 + 14, h / 2 + 20);
        q.stroke();
      },
    });
  },
};
const board = (K) => {
  const c = K.make(K.W, K.H),
    q = c.getContext('2d'),
    r = K.rng('board');
  q.fillStyle = '#c9ccd0';
  q.fillRect(0, 0, K.W, K.H);
  q.fillStyle = '#fbfbf8';
  q.fillRect(28, 90, K.W - 56, K.H - 320);
  // what somebody wiped off yesterday
  for (let i = 0; i < 26; i++) {
    q.strokeStyle = ['rgba(29,95,196,.035)', 'rgba(35,34,42,.03)', 'rgba(216,54,43,.028)'][i % 3];
    q.lineWidth = 40 + r() * 70;
    q.lineCap = 'round';
    q.beginPath();
    q.moveTo(r() * K.W, 120 + r() * 1400);
    q.quadraticCurveTo(r() * K.W, 120 + r() * 1400, r() * K.W, 120 + r() * 1400);
    q.stroke();
  }
  q.fillStyle = '#c9ccd0';
  q.fillRect(0, 0, 28, K.H);
  q.fillRect(K.W - 28, 0, 28, K.H);
  q.fillRect(0, 0, K.W, 90);
  q.fillStyle = 'rgba(40,40,60,.25)';
  q.fillRect(28, 90, K.W - 56, 6);
  q.fillRect(28, 90, 6, K.H - 320);
  // the tray with its markers
  q.fillStyle = '#b4b8bd';
  q.fillRect(0, K.H - 230, K.W, 230);
  q.fillStyle = '#e4e6e9';
  q.fillRect(0, K.H - 230, K.W, 16);
  [
    ['#23222a', 90],
    ['#d8362b', 330],
    ['#1d5fc4', 570],
  ].forEach(([col, a]) => {
    q.save();
    K.shadow(q, 'rgba(30,30,40,.4)', 10, 2, 7);
    q.fillStyle = '#f3f3f1';
    q.beginPath();
    q.roundRect(a, K.H - 196, 200, 42, 12);
    q.fill();
    K.noShadow(q);
    q.fillStyle = col;
    q.beginPath();
    q.roundRect(a + 132, K.H - 200, 80, 50, 12);
    q.fill();
    q.fillRect(a + 10, K.H - 184, 90, 16);
    q.restore();
  });
  q.fillStyle = '#4c5a6b';
  q.beginPath();
  q.roundRect(830, K.H - 206, 180, 62, 10);
  q.fill();
  q.fillStyle = '#2f3946';
  q.fillRect(830, K.H - 162, 180, 18);
  return c;
};
const gloss = (K) => {
  const c = K.make(K.W, K.H),
    q = c.getContext('2d'),
    g = q.createLinearGradient(0, 0, K.W, K.H * 0.7);
  g.addColorStop(0.2, 'rgba(255,255,255,0)');
  g.addColorStop(0.32, 'rgba(255,255,255,.16)');
  g.addColorStop(0.4, 'rgba(255,255,255,0)');
  q.fillStyle = g;
  q.fillRect(28, 90, K.W - 56, K.H - 320);
  return c;
};
