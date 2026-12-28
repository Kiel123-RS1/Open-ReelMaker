// A videoke screen: soft scenery, lyrics that fill with colour as they are said, and a score at the end.
import { world } from './_world.js';
export default world({
  name: 'videoke',
  title: 'Videoke screen',
  about:
    'A sing-along screen where the words fill with colour as they are spoken, and the last scene gives a score. Silly and familiar.',
  goodFor: ['comedy', 'filipino life', 'music', 'relationships', 'parties', 'quotes'],
  aka: ['videoke', 'karaoke', 'sing along', 'lyrics'],
  voiceStyle: 'cheerful',
  music: 'cafe',
  ownCaptions: true,
  alwaysCaption: true,
  sounds: { scene: 'none', number: 'coin', item: 'bell', total: 'crowd', yes: 'bell' },
  each: true,
  back(q, { W, H, grad, s, glow, r, dot }) {
    const [a, b, c] = [
      ['#1b2a78', '#c2559a', '#ffb36b'],
      ['#0c4a6e', '#2ba6a8', '#f8e3a1'],
      ['#3a1c6b', '#e0588a', '#ffd1a1'],
      ['#14532d', '#7fae4a', '#f7ecb0'],
    ][s.i % 4];
    q.fillStyle = grad(q, 0, 0, 0, 1300, a, b, c);
    q.fillRect(0, 0, W, H);
    glow(q, 760, 1040, 340, '255,250,220', 0.95);
    dot(q, 760, 1040, 92, '#fffbe6');
    for (const [k, col] of [
      [0, 'rgba(20,16,50,.45)'],
      [1, 'rgba(14,10,36,.75)'],
    ]) {
      q.fillStyle = col;
      q.beginPath();
      q.moveTo(0, 1920);
      for (let x = 0; x <= W; x += 12)
        q.lineTo(x, 1130 + k * 120 - Math.abs(Math.sin(x / (190 - k * 40) + s.i + k)) * (150 - k * 60) - Math.sin(x / 31) * 8);
      q.lineTo(W, 1920);
      q.fill();
    }
  },
  live({ x, t, dot }) {
    for (let i = 0; i < 12; i++)
      dot(
        x,
        ((i * 137 + t * 22) % 1200) - 60,
        300 + ((i * 211) % 700) + Math.sin(t + i) * 30,
        24 + (i % 4) * 16,
        'rgba(255,255,255,.07)',
      );
  },
  box: { x: 90, y: 250, w: 900, h: 720, pad: 30 },
  move: 'cut',
  skin: {
    font: 'RubikBold',
    ink: '#fff',
    hot: '#ffe14a',
    enter: 'cut',
    max: 140,
    itemMax: 82,
    numberMax: 230,
    paper: (x) => ((x.shadowColor = '#17104a'), (x.shadowBlur = 0), (x.shadowOffsetX = 7), (x.shadowOffsetY = 7)),
  },
  over({ x, s, K, text, t }) {
    x.fillStyle = '#0a0a4a';
    x.fillRect(0, 1290, 1080, 330);
    x.fillStyle = '#ffe14a';
    x.fillRect(0, 1290, 1080, 6);
    x.fillRect(0, 1614, 1080, 6);
    const c = s.caption;
    if (c) {
      const f = K.fit(c.words.map((w) => w.text).join(' '), {
        font: 'RubikBold',
        w: 940,
        h: 210,
        max: 104,
        maxLines: 2,
        leading: 1.1,
      });
      x.font = f.font;
      x.lineJoin = 'round';
      f.lines.forEach((l, li) => {
        let px = 540 - l.width / 2;
        const py = 1455 - f.height / 2 + li * f.leading + f.size * 0.8;
        for (const w of l) {
          const q = c.words[w.i],
            k = K.clamp((s.real - q.start) / Math.max(0.08, q.end - q.start));
          x.strokeStyle = '#000';
          x.lineWidth = 14;
          x.strokeText(w.text, px, py);
          x.fillStyle = '#fff';
          x.fillText(w.text, px, py);
          if (k > 0) {
            // the colour runs through the letters as the word is said
            x.save();
            x.beginPath();
            x.rect(px - 10, py - f.size, (w.w + 20) * k, f.size * 1.4);
            x.clip();
            x.strokeStyle = '#fff';
            x.strokeText(w.text, px, py);
            x.fillStyle = '#e0218a';
            x.fillText(w.text, px, py);
            x.restore();
          }
          px += w.w + f.space;
        }
      });
    }
    if (s.last && s.t > 0.5) {
      const n = s.t < 1.3 ? 60 + ((Math.floor(t * 20) * 37) % 40) : 98;
      x.fillStyle = 'rgba(10,10,74,.9)';
      x.beginPath();
      x.roundRect(320, 990, 440, 230, 30);
      x.fill();
      text('YOUR SCORE', 540, 1050, '40px "RubikBold"', '#fff', 'center');
      text(String(n), 540, 1190, '150px "RubikBold"', '#ffe14a', 'center');
    }
    text(`♪ ${s.reel.title ?? ''}`.slice(0, 34), 60, 1700, '36px "Rubik"', 'rgba(255,255,255,.85)');
    text(
      `${String(s.i + 1).padStart(2, '0')}/${String(s.scenes.length).padStart(2, '0')}`,
      1020,
      1700,
      '36px "Rubik"',
      'rgba(255,255,255,.85)',
      'right',
    );
  },
});
