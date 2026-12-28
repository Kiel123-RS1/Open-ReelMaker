// The reel as a file being written: line numbers, coloured words, a cursor, and a small build that passes at the end.
import { world } from './_world.js';
export default world({
  name: 'code-editor',
  title: 'Code editor',
  about:
    'Words typed into a dark code editor with line numbers and coloured syntax. The build passes on the last scene. For coders.',
  goodFor: ['coding', 'tech', 'ai', 'productivity', 'tutorials', 'startups'],
  aka: ['code editor', 'programmer', 'dev'],
  voiceStyle: 'deadpan',
  music: 'garage',
  sounds: { scene: 'keys', number: 'keys', item: 'keys', total: 'beep', yes: 'keys', big: 'keys' },
  back(q, { W, H, text, dot }) {
    q.fillStyle = '#14161d';
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#1b1e28';
    q.fillRect(0, 190, W, 92);
    q.fillStyle = '#14161d';
    q.fillRect(110, 190, 390, 92);
    q.fillStyle = '#ff8f5a';
    q.fillRect(110, 190, 390, 6);
    dot(q, 46, 236, 13, '#3a3f50');
    text('reel.js', 160, 252, '42px "JetBrainsMono"', '#e6e9f2', 'left', q);
    text('voice.js', 550, 252, '42px "JetBrainsMono"', '#6b7186', 'left', q);
    q.fillStyle = '#191c25';
    q.fillRect(0, 282, 96, 1090);
    q.fillStyle = '#0e1015';
    q.fillRect(0, 1372, W, 548);
    q.fillStyle = '#2a2e3c';
    q.fillRect(0, 1372, W, 4);
    for (let i = 0; i < 17; i++) text(i + 1, 76, 344 + i * 62, '32px "JetBrainsMono"', '#4b5166', 'right', q);
  },
  live({ x, text, f, s }) {
    text(`// scene ${s.i + 1} of ${s.scenes.length}`, 130, 344, '38px "JetBrainsMono"', '#6b7186');
    text('say(`', 130, 412, '46px "JetBrainsMono"', '#7cc4ff');
    text('`);', 130, 1330, '46px "JetBrainsMono"', '#7cc4ff');
    x.fillStyle = 'rgba(255,255,255,.035)';
    x.fillRect(96, 436 + Math.min(12, Math.floor(f / 8)) * 62, 984, 62);
  },
  box: { x: 150, y: 460, w: 860, h: 790 },
  skin: {
    font: 'JetBrainsMono',
    bold: 0.012,
    ink: '#e6e9f2',
    hot: '#ffcb6b',
    number: '#c3e88d',
    amount: '#c3e88d',
    title: '#c792ea',
    align: 'left',
    enter: 'type',
    perBeat: 2,
    max: 128,
    itemMax: 76,
    minorMax: 56,
    numberMax: 220,
    bullet: (q, n, cx, cy, r) => (
      (q.font = `${r * 1.5}px "JetBrainsMono"`),
      (q.fillStyle = '#c792ea'),
      (q.textAlign = 'center'),
      q.fillText('-', cx, cy + r * 0.5),
      (q.textAlign = 'left')
    ),
  },
  over({ x, text, s, t }) {
    text(`$ node reel.js`, 60, 1440, '36px "JetBrainsMono"', '#6b7186');
    if (s.last && s.t > 0.9) text('✓ build passed', 60, 1770, '40px "JetBrainsMono"', '#c3e88d');
    else if (Math.floor(t * 2) % 2) ((x.fillStyle = '#ff8f5a'), x.fillRect(60, 1740, 22, 40));
  },
  words: { font: 'JetBrainsMono', bold: 0.02, y: 1590, w: 960, lines: 2, h: 200, max: 72, color: '#e6e9f2', hot: '#ff8f5a' },
});
