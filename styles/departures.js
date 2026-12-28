// An airport board made of little flaps. Every letter clatters through a few wrong ones before it settles.
import { world } from './_world.js';
const COLS = 13,
  CW = 70,
  CH = 104,
  ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const wrap = (str) => {
  const rows = [''];
  for (const w of str.toUpperCase().split(/\s+/)) {
    for (let k = w; k; k = k.slice(COLS)) {
      const part = k.slice(0, COLS),
        last = rows.at(-1);
      if (!last) rows[rows.length - 1] = part;
      else if (last.length + 1 + part.length <= COLS) rows[rows.length - 1] += ' ' + part;
      else rows.push(part);
    }
  }
  return rows;
};
export default world({
  name: 'departures',
  title: 'Departure board',
  about: 'An airport flap board. Letters clatter round until each line reads right. Good for lists, prices and countdowns.',
  goodFor: ['travel', 'news', 'prices', 'countdowns', 'announcements', 'facts'],
  aka: ['departure board', 'flap board', 'airport', 'split flap'],
  voiceStyle: 'newsreader',
  music: 'ticks',
  sounds: {
    scene: 'typewriter',
    number: 'typewriter',
    item: 'typewriter',
    total: 'typewriter',
    yes: 'typewriter',
    big: 'typewriter',
  },
  back(q, { W, H, grad }) {
    q.fillStyle = grad(q, 0, 0, 0, H, '#2a2d31', '#16181b', '#0c0d0f');
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#0a0b0c';
    q.beginPath();
    q.roundRect(50, 220, 980, 1130, 24);
    q.fill();
    q.strokeStyle = '#44484e';
    q.lineWidth = 6;
    q.stroke();
  },
  box: { x: 0, y: -400, w: 10, h: 10 },
  skin: { font: 'ArchivoNarrow', ink: 'rgba(0,0,0,0)', enter: 'cut' },
  over({ x, s, K, text, r, t }) {
    text('✈', 84, 312, '60px "Pictures"', '#f5c518');
    text(s.handle || 'TODAY', 160, 310, '46px "ArchivoNarrow"', '#f5c518');
    text(
      `${String(s.i + 1).padStart(2, '0')} / ${String(s.scenes.length).padStart(2, '0')}`,
      996,
      310,
      '46px "ArchivoNarrow"',
      '#f5c518',
      'right',
    );
    const rows = [];
    for (const b of s.blocks) {
      if (['picture', 'photo', 'shot'].includes(b.kind)) continue;
      const str = K.plain(`${b.n ? b.n + ' ' : ''}${b.text ?? ''}${b.amount ? ' ' + b.amount : ''}`),
        hot = new Set((b.text ?? '').match(/\*[^*]+\*/g)?.flatMap((q) => q.replace(/\*/g, '').toUpperCase().split(/\s+/)) ?? []);
      for (const l of wrap(str))
        rows.push({ l, b, hot: b.kind === 'number' || b.kind === 'total' || b.kind === 'yes' ? null : hot, no: b.kind === 'no' });
    }
    const rs = rows.slice(0, 8),
      top = 370 + Math.max(0, 8 - rs.length) * 0;
    for (let i = 0; i < 8; i++) {
      const row = rs[i],
        word = [];
      row?.l
        .split(' ')
        .forEach((w, k) =>
          word.push(
            ...(k ? [0] : []),
            ...[...w].map(() => (row.hot ? row.hot.has(w.replace(/[.,!?]/g, '')) || row.hot.has(w) : true)),
          ),
        );
      for (let k = 0; k < COLS; k++) {
        const px = 85 + k * CW,
          py = top + i * (CH + 14),
          ch = row?.l[k] ?? ' ',
          age = row ? Math.floor((s.t - row.b.at) * 24) - k : -1,
          spin =
            row &&
            ch !== ' ' &&
            s.i + age >= 0 &&
            !(s.i === 0 && s.t > 0.8 && row.b.at === 0) &&
            age < 6 &&
            !(s.i === 0 && s.t < 0.04),
          show =
            !row || (age < 0 && !(s.i === 0 && row.b.at <= 0.01))
              ? ' '
              : spin && s.i
                ? ABC[(k * 7 + i * 5 + Math.floor(t * 24) * 11) % 36]
                : ch;
        x.fillStyle = '#1d2023';
        x.beginPath();
        x.roundRect(px, py, CW - 6, CH, 8);
        x.fill();
        x.fillStyle = '#26292d';
        x.fillRect(px, py + 6, CW - 6, CH / 2 - 7);
        if (show.trim())
          text(
            show,
            px + (CW - 6) / 2,
            py + 80,
            '82px "ArchivoNarrow"',
            row.no ? '#d9534a' : word[k] ? '#f5c518' : '#f4f2ea',
            'center',
          );
        x.fillStyle = '#0a0b0c';
        x.fillRect(px, py + CH / 2 - 2, CW - 6, 4);
      }
    }
  },
  words: { font: 'ArchivoNarrow', y: 1490, color: '#f4f2ea', hot: '#f5c518', upper: true, max: 88 },
});
