// A test paper marked by a strict teacher. Red ticks, a circled number, and a grade on the last page.
import { world } from './_world.js';
export default world({
  name: 'exam-paper',
  title: 'Marked test',
  about: 'A school test paper with red-pen ticks, circles and a grade at the end. Funny for opinions, reviews and lessons.',
  goodFor: ['students', 'education', 'reviews', 'comedy', 'myths', 'quizzes'],
  aka: ['exam', 'test paper', 'school', 'report card', 'red pen'],
  voiceStyle: 'deadpan',
  music: 'plucks',
  step: 15,
  sounds: { scene: 'page', number: 'pen', item: 'pen', total: 'pen', yes: 'pen', no: 'buzzer' },
  back(q, { W, H, line, text, K }) {
    q.fillStyle = '#8a6a48';
    q.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++)
      line(
        q,
        [
          [0, i * 34],
          [W, i * 34 + Math.sin(i) * 14],
        ],
        'rgba(60,35,15,.16)',
        5,
      );
    q.save();
    q.translate(540, 900);
    q.rotate(-0.012);
    q.translate(-540, -900);
    K.shadow(q, 'rgba(40,20,5,.5)', 26, 0, 12);
    q.fillStyle = '#fcfaf3';
    q.fillRect(50, 130, W - 100, 1580);
    K.noShadow(q);
    for (let y = 400; y < 1690; y += 76)
      line(
        q,
        [
          [50, y],
          [1030, y],
        ],
        '#bcd3e6',
        3,
      );
    line(
      q,
      [
        [176, 130],
        [176, 1710],
      ],
      '#e79a9a',
      4,
    );
    text('Name:', 210, 230, '42px "OldStandardBold"', '#333', 'left', q);
    text('Score:', 730, 230, '42px "OldStandardBold"', '#333', 'left', q);
    line(
      q,
      [
        [340, 238],
        [690, 238],
      ],
      '#333',
      3,
    );
    line(
      q,
      [
        [860, 238],
        [990, 238],
      ],
      '#333',
      3,
    );
    q.restore();
  },
  live({ x, s, text }) {
    text((s.handle || 'me').replace('@', ''), 356, 226, '58px "GochiHand"', '#2b3f9b');
    text(`${s.i + 1}.`, 88, 480, '72px "OldStandardBold"', '#333');
  },
  box: { x: 215, y: 330, w: 760, h: 760 },
  skin: {
    font: 'GochiHand',
    bold: 0.02,
    ink: '#2b3f9b',
    hot: '#cf1f1f',
    align: 'left',
    enter: 'write',
    perBeat: 0.8,
    max: 170,
    itemMax: 100,
    numberMax: 230,
  },
  over({ x, s, text, line }) {
    const at = 0.7,
      k = Math.min(1, Math.max(0, (s.t - at) / 0.22)),
      bad = s.blocks.some((b) => b.kind === 'no') && !s.blocks.some((b) => b.kind === 'yes' && s.t >= b.at);
    x.lineCap = x.lineJoin = 'round';
    if (k > 0 && !s.last) {
      if (bad)
        (line(
          x,
          [
            [830, 1130],
            [830 + 120 * k, 1130 + 120 * k],
          ],
          '#cf1f1f',
          15,
        ),
          line(
            x,
            [
              [950, 1130],
              [950 - 120 * k, 1130 + 120 * k],
            ],
            '#cf1f1f',
            15,
          ));
      else
        line(
          x,
          k < 0.35
            ? [
                [800, 1190],
                [800 + 150 * k, 1190 + 170 * k],
              ]
            : [
                [800, 1190],
                [852, 1250],
                [852 + 160 * ((k - 0.35) / 0.65), 1250 - 190 * ((k - 0.35) / 0.65)],
              ],
          '#cf1f1f',
          15,
        );
    }
    if (s.last && k > 0) {
      x.strokeStyle = '#cf1f1f';
      x.lineWidth = 12;
      x.beginPath();
      x.arc(830, 1190, 128, -1.8, -1.8 + 6.7 * k);
      x.stroke();
      if (k === 1) text('A+', 830, 1240, '150px "GochiHand"', '#cf1f1f', 'center');
    }
  },
  words: {
    font: 'OldStandardBold',
    y: 1500,
    w: 860,
    max: 78,
    color: '#1f1f24',
    hot: '#cf1f1f',
    back: (x, w, h) => ((x.fillStyle = 'rgba(252,250,243,.95)'), x.fillRect(-w / 2 - 20, -h / 2 - 8, w + 40, h + 16)),
  },
});
