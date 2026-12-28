// Rooms at walking pace: a slow sideways glide, thin gold rules, the room's name and a tidy card of facts.
import { clip, lift } from './_clip.js';
const GOLD = '#f0c878';
export default clip({
  name: 'house-tour',
  title: 'House tour',
  about: 'Your room clips glide past slowly with thin rules, room names and a neat fact card. Calm and expensive-looking.',
  goodFor: ['real estate', 'hotels', 'interiors', 'architecture', 'rentals', 'restaurants'],
  aka: ['house tour', 'real estate', 'property tour', 'room tour'],
  voiceStyle: 'calm',
  music: 'piano',
  captionAt: { y: 1480, size: 0.62 },
  sounds: { scene: 'page', number: 'tick', item: 'tick', total: 'tick', yes: 'tick' },
  words: { font: 'Inter', y: 1500, w: 820, lines: 2, h: 130, max: 54, color: '#fff', hot: GOLD, glow: 'rgba(0,0,0,.8)' },
  edit({ s, x, K, clip, grade, fade, words, text, go }) {
    const ease = go * go * (3 - 2 * go);
    clip(0, 0, s.W, s.H, { zoom: 1.16, px: (s.i % 2 ? -1 : 1) * (0.5 - ease) * 130 });
    grade([['soft-light', '#fff1d9', 0.4]]);
    fade(0.82, 0.7, '14,12,10');
    const k = K.clamp(s.t / 0.6),
      e = 1 - (1 - k) ** 3;
    x.strokeStyle = GOLD;
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(540 - 470 * e, 190);
    x.lineTo(540 + 470 * e, 190);
    x.moveTo(540 - 470 * e, 1730);
    x.lineTo(540 + 470 * e, 1730);
    x.moveTo(70, 190);
    x.lineTo(70, 190 + 1540 * e);
    x.moveTo(1010, 1730);
    x.lineTo(1010, 1730 - 1540 * e);
    x.stroke();
    x.save();
    x.letterSpacing = '10px';
    text(String(s.i + 1).padStart(2, '0'), 110, 1690, '500 34px "Inter"', GOLD);
    x.restore();
    if (s.handle) text(s.handle, 970, 1690, '32px "Inter"', 'rgba(255,255,255,.8)', 'right');
    words(
      { x: 130, y: 260, w: 820, h: 520 },
      {
        ...lift(),
        font: 'Yeseva',
        titleFont: 'Inter',
        ink: '#fff',
        hot: GOLD,
        title: GOLD,
        amount: GOLD,
        align: 'left',
        enter: 'write',
        perBeat: 0.4,
        max: 132,
        itemMax: 72,
        minorMax: 46,
        numberMax: 230,
        gap: 14,
        bullet: (q, i, cx, cy, r) => ((q.fillStyle = GOLD), q.fillRect(cx - r * 0.5, cy - 2, r, 4)),
        rule: (q, a, y, w) => ((q.fillStyle = GOLD), q.fillRect(a, y, w, 3)),
        strike: (q, a, y, w) => ((q.fillStyle = GOLD), q.fillRect(a, y, w, 4)),
      },
    );
  },
});
