// An open planner. Today gets circled in pen, sticky notes go on, and the ribbon marks how far through we are.
import { world } from './_world.js';
const NOTE = ['#ffe36e', '#ffb3c7', '#a8e6b4', '#a9d8ff'];
export default world({
  name: 'week-planner',
  title: 'Weekly planner',
  about: 'An open planner with the days circled in pen and sticky notes stuck on for each point. Organised and friendly.',
  goodFor: ['planning', 'productivity', 'habits', 'students', 'how-to', 'work'],
  aka: ['planner', 'calendar', 'agenda', 'sticky notes', 'schedule'],
  voiceStyle: 'cheerful',
  music: 'plucks',
  sounds: { scene: 'page', number: 'pen', item: 'tape', total: 'pen', yes: 'pen' },
  back(q, { W, H, text, line }) {
    q.fillStyle = '#6d8f86';
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#38584f';
    q.fillRect(34, 130, W - 68, 1680);
    q.fillStyle = '#fdfaf2';
    q.fillRect(60, 150, W - 120, 1640);
    for (let y = 1130; y < 1780; y += 54)
      line(
        q,
        [
          [60, y],
          [1020, y],
        ],
        '#d8e3e4',
        3,
      );
    for (let i = 0; i < 7; i++) {
      q.fillStyle = i > 4 ? '#f3e6d8' : '#eef3ee';
      q.fillRect(80 + i * 133, 176, 124, 128);
      text('MTWTFSS'[i], 142 + i * 133, 222, '34px "Rubik"', '#7a8a86', 'center', q);
      text(12 + i, 142 + i * 133, 286, '54px "RubikBold"', '#2f3f3b', 'center', q);
    }
    for (let i = 0; i < 16; i++) {
      q.fillStyle = '#2f3f3b';
      q.beginPath();
      q.arc(60, 220 + i * 100, 13, 0, 7);
      q.fill();
      q.strokeStyle = '#d2d6d8';
      q.lineWidth = 9;
      q.beginPath();
      q.arc(36, 220 + i * 100, 24, -2.4, 0.4);
      q.stroke();
    }
  },
  live({ x, s, line, go }) {
    const k = Math.min(1, s.i ? s.t / 0.35 : 1),
      cx = 142 + (s.i % 7) * 133;
    for (let i = 0; i < s.i % 7; i++)
      (line(
        x,
        [
          [96 + i * 133, 196],
          [188 + i * 133, 288],
        ],
        'rgba(200,50,40,.75)',
        8,
      ),
        line(
          x,
          [
            [188 + i * 133, 196],
            [96 + i * 133, 288],
          ],
          'rgba(200,50,40,.75)',
          8,
        ));
    x.strokeStyle = '#d2402f';
    x.lineWidth = 9;
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i <= 40 * k; i++) {
      const a = -1.9 + (i / 40) * 7.1;
      x.lineTo(cx + Math.cos(a) * (76 + i * 0.25), 240 + Math.sin(a) * (72 - i * 0.12));
    }
    x.stroke();
    x.fillStyle = '#d2402f';
    x.fillRect(900, 1700, 44, 60 + go * 130);
  },
  box: { x: 130, y: 370, w: 820, h: 720, pad: 60 },
  move: 'slap',
  panel(x, a, { K, s }) {
    x.save();
    x.translate(540, a.y + a.h / 2);
    x.rotate([0.02, -0.018, 0.012, -0.02][s.i % 4]);
    x.translate(-540, -a.y - a.h / 2);
    K.shadow(x, 'rgba(50,60,50,.4)', 26, 4, 18);
    x.fillStyle = NOTE[s.i % 4];
    x.beginPath();
    x.moveTo(a.x, a.y);
    x.lineTo(a.x + a.w, a.y);
    x.lineTo(a.x + a.w, a.y + a.h - 90);
    x.lineTo(a.x + a.w - 90, a.y + a.h);
    x.lineTo(a.x, a.y + a.h);
    x.fill();
    K.noShadow(x);
    x.fillStyle = 'rgba(0,0,0,.13)';
    x.beginPath();
    x.moveTo(a.x + a.w, a.y + a.h - 90);
    x.lineTo(a.x + a.w - 90, a.y + a.h);
    x.lineTo(a.x + a.w - 80, a.y + a.h - 80);
    x.fill();
    x.fillStyle = 'rgba(0,0,0,.06)';
    x.fillRect(a.x, a.y, a.w, 70);
    x.restore();
  },
  skin: {
    font: 'GochiHand',
    bold: 0.022,
    ink: '#23322f',
    hot: '#c5301f',
    align: 'left',
    enter: 'write',
    perBeat: 0.6,
    max: 170,
    itemMax: 104,
    numberMax: 240,
  },
  words: {
    font: 'RubikBold',
    y: 1430,
    w: 860,
    max: 78,
    color: '#23322f',
    hot: '#c5301f',
    back: (x, w, h) => ((x.fillStyle = 'rgba(253,250,242,.94)'), x.fillRect(-w / 2 - 20, -h / 2 - 12, w + 40, h + 24)),
  },
});
