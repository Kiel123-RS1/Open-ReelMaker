// A gym timer runs down in the corner, words lean forward, and every new move wipes in on a slash.
import { clip, lift } from './_clip.js';
const GO = '#c6ff2e';
export default clip({
  name: 'workout',
  title: 'Workout timer',
  about: 'Your training clips with a running timer ring, slanted type and slash wipes between moves.',
  goodFor: ['fitness', 'gym', 'running', 'sports', 'health', 'challenges'],
  aka: ['workout', 'gym edit', 'fitness', 'exercise'],
  voiceStyle: 'hyped',
  music: 'drums',
  captionAt: { y: 1420, size: 0.86 },
  sounds: { scene: 'wipe', number: 'beep', item: 'beep', total: 'buzzer', yes: 'beep' },
  words: {
    font: 'BarlowItalic',
    y: 1430,
    w: 940,
    lines: 2,
    h: 250,
    max: 130,
    upper: true,
    color: '#fff',
    hot: GO,
    reveal: true,
    outline: '#0d0f12',
    outlineWidth: 18,
  },
  edit({ s, x, clip, grade, fade, words, n, beat }) {
    clip(0, 0, s.W, s.H, { zoom: [1.04, 1.3, 1.14, 1.42][(n + s.i) % 4] * beat([1.08, 1.02, 1]), px: beat([18, -8, 0]) });
    grade([
      ['saturation', '#808080', 0.45],
      ['overlay', '#2a3440', 0.45],
    ]);
    fade(0.72, 0.65);
    // the slash
    const f = Math.floor(s.t * 30);
    if (f < 7) {
      const a = -500 + f * 330;
      for (const [d, c] of [
        [0, GO],
        [170, '#0d0f12'],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(a - d, 0);
        x.lineTo(a - d + 300, 0);
        x.lineTo(a - d - 60, s.H);
        x.lineTo(a - d - 360, s.H);
        x.fill();
      }
    }
    // time left in this scene
    const left = Math.max(0, 1 - s.t / s.d),
      cx = 880,
      cy = 330;
    x.lineWidth = 20;
    x.strokeStyle = 'rgba(255,255,255,.22)';
    x.beginPath();
    x.arc(cx, cy, 96, 0, 7);
    x.stroke();
    x.strokeStyle = GO;
    x.beginPath();
    x.arc(cx, cy, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
    x.stroke();
    x.fillStyle = '#fff';
    x.font = '92px "BarlowItalic"';
    x.textAlign = 'center';
    x.fillText(Math.ceil(s.d - s.t), cx, cy + 32);
    x.textAlign = 'left';
    words(
      { x: 80, y: 230, w: 660, h: 640 },
      {
        ...lift(),
        font: 'BarlowItalic',
        ink: '#fff',
        hot: GO,
        number: GO,
        upper: true,
        align: 'left',
        enter: 'cut',
        max: 170,
        itemMax: 104,
        minorMax: 70,
        numberMax: 380,
        gap: 14,
      },
    );
  },
});
