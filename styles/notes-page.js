// A notes page on a phone, being written as you talk. Lists get ticked, mistakes get crossed out.
import { world } from './_world.js';
export default world({
  name: 'notes-page',
  title: 'Phone note',
  about: 'A note on a phone that types itself as you talk, with ticks and a blinking cursor. Honest and personal.',
  goodFor: ['lists', 'confessions', 'advice', 'relationships', 'planning', 'apologies'],
  aka: ['notes app', 'phone notes', 'note', 'notes'],
  voiceStyle: 'late-night',
  music: 'hum',
  sounds: { scene: 'none', number: 'keys', item: 'keys', total: 'keys', yes: 'keys', big: 'keys', no: 'keys' },
  back(q, { W, H, line }) {
    q.fillStyle = '#fffef8';
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#f3efdf';
    q.fillRect(0, 0, W, 214);
    q.lineCap = q.lineJoin = 'round';
    line(
      q,
      [
        [84, 150],
        [62, 172],
        [84, 194],
      ],
      '#d99200',
      8,
    );
    q.fillStyle = '#d99200';
    for (const a of [930, 960, 990]) (q.beginPath(), q.arc(a, 172, 7, 0, 7), q.fill());
    // the keyboard
    q.fillStyle = '#d5d7dd';
    q.fillRect(0, 1360, W, H);
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((row, j) => {
      const w = 96,
        x0 = (W - row.length * (w + 10)) / 2 + 5;
      [...row].forEach((ch, i) => {
        q.fillStyle = '#9a9ca3';
        q.beginPath();
        q.roundRect(x0 + i * (w + 10), 1396 + j * 134, w, 112, 14);
        q.fill();
        q.fillStyle = '#fff';
        q.beginPath();
        q.roundRect(x0 + i * (w + 10), 1392 + j * 134, w, 110, 14);
        q.fill();
        q.fillStyle = '#222';
        q.font = '52px "Rubik"';
        q.textAlign = 'center';
        q.fillText(ch, x0 + i * (w + 10) + w / 2, 1464 + j * 134);
      });
    });
    q.fillStyle = '#fff';
    q.beginPath();
    q.roundRect(270, 1794, 540, 104, 14);
    q.fill();
  },
  live({ x, s, text }) {
    text((s.reel.title ?? 'Note').slice(0, 24), 540, 188, '42px "RubikBold"', '#222', 'center');
    // whichever key is down follows the word being said
    const w = s.wordNow?.text.toLowerCase().replace(/[^a-z]/g, ''),
      ch = w && w[Math.floor(((s.real - s.wordNow.start) / Math.max(0.1, s.wordNow.end - s.wordNow.start)) * w.length)];
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((row, j) => {
      const i = ch ? row.indexOf(ch) : -1;
      if (i < 0) return;
      const x0 = (1080 - row.length * 106) / 2 + 5;
      x.fillStyle = 'rgba(60,65,80,.35)';
      x.beginPath();
      x.roundRect(x0 + i * 106, 1392 + j * 134, 96, 110, 14);
      x.fill();
    });
  },
  box: { x: 90, y: 270, w: 900, h: 780 },
  skin: {
    font: 'Rubik',
    bold: 0.012,
    numberFont: 'RubikBold',
    titleFont: 'RubikBold',
    ink: '#1f1f22',
    hot: '#c97b00',
    align: 'left',
    enter: 'type',
    perBeat: 2,
    max: 140,
    itemMax: 84,
    minorMax: 60,
    numberMax: 230,
    bullet: (q, n, cx, cy, r) => (
      (q.strokeStyle = '#c97b00'),
      (q.lineWidth = 6),
      q.beginPath(),
      q.arc(cx, cy, r * 0.75, 0, 7),
      q.stroke(),
      q.beginPath(),
      q.moveTo(cx - r * 0.34, cy),
      q.lineTo(cx - r * 0.05, cy + r * 0.32),
      q.lineTo(cx + r * 0.42, cy - r * 0.34),
      q.stroke()
    ),
  },
  over({ x, s, f }) {
    if (Math.floor(f / 14) % 2 && !s.talking) return;
    x.fillStyle = '#c97b00';
    x.fillRect(90, 1080, 7, 74);
  },
  words: {
    font: 'RubikBold',
    y: 1215,
    w: 860,
    lines: 1,
    h: 100,
    max: 74,
    color: '#1f1f22',
    hot: '#c97b00',
    back: (x, w, h) => (
      (x.fillStyle = '#fff3c4'),
      x.beginPath(),
      x.roundRect(-w / 2 - 34, -h / 2 - 22, w + 68, h + 44, 24),
      x.fill()
    ),
  },
});
