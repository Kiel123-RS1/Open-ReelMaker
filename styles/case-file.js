// A detective's folder. Black bars cover the lines, and slide off as each one is said.
import { world } from './_world.js';
export default world({
  name: 'case-file',
  title: 'Case file',
  about:
    'A detective folder with a typed page, a paper clip and black bars that slide off each line as it is said. For mysteries and secrets.',
  goodFor: ['mysteries', 'true stories', 'history', 'secrets', 'investigations', 'business lessons'],
  aka: ['case file', 'detective', 'top secret', 'classified', 'evidence', 'redacted'],
  voiceStyle: 'suspense',
  music: 'hum',
  sounds: { scene: 'paper', number: 'stamp', item: 'wipe', total: 'stamp', yes: 'wipe', big: 'none' },
  back(q, { W, H, K, text }) {
    q.fillStyle = '#2c2420';
    q.fillRect(0, 0, W, H);
    q.drawImage(K.noise(W, H, 'desk', { alpha: 30, scale: 3 }), 0, 0);
    K.shadow(q, 'rgba(0,0,0,.6)', 34, 0, 16);
    q.fillStyle = '#d2ad6d';
    q.beginPath();
    q.moveTo(24, 250);
    q.lineTo(24, 170);
    q.lineTo(420, 170);
    q.lineTo(470, 236);
    q.lineTo(1056, 236);
    q.lineTo(1056, 1420);
    q.lineTo(24, 1420);
    q.fill();
    K.noShadow(q);
    q.fillStyle = '#c39b58';
    q.fillRect(24, 250, 1032, 6);
    text('CASE No. 0417', 190, 226, '40px "SpecialElite"', '#4a3413', 'left', q);
  },
  box: { x: 90, y: 270, w: 900, h: 1080, pad: 84, top: 150, low: 230 },
  move: 'drop',
  panel(x, a, { K, s, text, line }) {
    x.translate(540, 800);
    x.rotate([0.012, -0.014][s.i % 2]);
    x.translate(-540, -800);
    K.shadow(x, 'rgba(50,25,0,.5)', 18, 0, 8);
    x.fillStyle = '#f3ead6';
    x.fillRect(a.x, a.y, a.w, a.h);
    K.noShadow(x);
    text(`PAGE ${s.i + 1} OF ${s.scenes.length}`, a.x + a.w - 80, a.y + 84, '32px "SpecialElite"', '#6b5b45', 'right');
    line(
      x,
      [
        [a.x + 84, a.y + 110],
        [a.x + a.w - 80, a.y + 110],
      ],
      '#6b5b45',
      3,
    );
    // the clip
    x.strokeStyle = '#8d949c';
    x.lineWidth = 9;
    x.beginPath();
    x.roundRect(a.x + 110, a.y - 56, 46, 170, 23);
    x.stroke();
    x.beginPath();
    x.roundRect(a.x + 122, a.y - 20, 22, 110, 11);
    x.stroke();
  },
  skin: {
    font: 'SpecialElite',
    ink: '#221c17',
    hot: '#a01d1d',
    align: 'left',
    enter: 'cut',
    max: 132,
    itemMax: 74,
    minorMax: 56,
    numberMax: 190,
    // a bar over each line, pulled away from left to right
    strike: (q, a, y, w) => ((q.fillStyle = '#17130f'), q.fillRect(a, y - 26, w, 44)),
  },
  over({ x, s, K, beat }) {
    const list = s.blocks.filter((b) => !['picture', 'photo'].includes(b.kind)),
      hidden = s.i ? list.filter((b) => s.t < b.at) : [];
    x.fillStyle = '#17130f';
    hidden.forEach((b, i) => {
      const r = K.rng(b.text ?? i);
      x.fillRect(180, 1150 + i * 62, 380 + r() * 300, 40);
    });
    const f = Math.floor((s.t - 0.8) * 30);
    if ((s.last || s.i === 1) && f >= 0) {
      const k = beat([1.5, 1.06, 1], f);
      x.translate(760, 1230);
      x.rotate(-0.22);
      x.scale(k, k);
      x.globalAlpha = 0.85;
      x.strokeStyle = x.fillStyle = '#a01d1d';
      x.lineWidth = 9;
      x.strokeRect(-190, -60, 380, 116);
      x.font = '72px "AlfaSlab"';
      x.textAlign = 'center';
      x.fillText(s.last ? 'CLOSED' : 'PROOF', 0, 26);
    }
  },
  words: { font: 'SpecialElite', y: 1530, w: 920, max: 82, color: '#f3ead6', hot: '#ff6a55' },
});
