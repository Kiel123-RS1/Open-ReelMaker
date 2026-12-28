// An old matchbox label printed in three inks, slightly out of line. A match strikes in every scene.
import { world } from './_world.js';
export default world({
  name: 'matchbox',
  title: 'Matchbox label',
  about: 'An old matchbox label in three printed inks, with sunrays and a match that strikes. Small, bold and charming.',
  goodFor: ['small business', 'food', 'tips', 'comedy', 'culture', 'facts'],
  aka: ['matchbox', 'matchbox label', 'vintage label', 'old packaging'],
  voiceStyle: 'friend',
  music: 'plucks',
  step: 15,
  sounds: { scene: 'scratch', number: 'stamp', item: 'stamp', total: 'stamp', yes: 'stamp' },
  back(q, { W, H, K }) {
    q.fillStyle = '#33251f';
    q.fillRect(0, 0, W, H);
    // the rough strip down the side
    q.drawImage(K.noise(W, H, 'mb', { alpha: 70, scale: 2, hi: 140 }), 0, 0);
  },
  box: { x: 90, y: 230, w: 900, h: 1130, pad: 130, top: 190, low: 400 },
  move: 'slap',
  panel(x, a, { rays, K, s, star }) {
    const [red, blue] = [
      ['#d3382a', '#1d3f6b'],
      ['#1f6b52', '#c8452c'],
      ['#2b4f9b', '#d3382a'],
    ][s.i % 3];
    x.fillStyle = '#f0dfb4';
    x.fillRect(a.x, a.y, a.w, a.h);
    x.save();
    x.beginPath();
    x.rect(a.x + 30, a.y + 30, a.w - 60, a.h - 60);
    x.clip();
    rays(x, 540 + 5, a.y + 900 - 4, 1300, 18, red, 0.09);
    x.restore();
    for (const [d, w, c] of [
      [30, 14, blue],
      [52, 5, blue],
    ])
      ((x.strokeStyle = c), (x.lineWidth = w), x.strokeRect(a.x + d + 3, a.y + d + 3, a.w - d * 2, a.h - d * 2));
    x.fillStyle = '#f0dfb4';
    x.beginPath();
    x.roundRect(a.x + 86, a.y + 130, a.w - 172, a.h - 420, 60);
    x.fill();
    x.strokeStyle = blue;
    x.lineWidth = 7;
    x.stroke();
    x.beginPath();
    x.roundRect(a.x + 90, a.y + 134, a.w - 172, a.h - 420, 60);
    x.strokeStyle = blue;
    x.stroke();
    for (const d of [-1, 1]) star(x, 540 + d * 330, a.y + 92, 28, 12, 5, blue);
    x.fillStyle = '#f0dfb4';
    x.fillRect(420, a.y + 62, 240, 62);
    x.font = '54px "AlfaSlab"';
    x.fillStyle = blue;
    x.textAlign = 'center';
    x.fillText(`No. ${s.i + 1}`, 540, a.y + 112);
    x.textAlign = 'left';
    // the match
    const lit = s.t > 0.35,
      f = Math.floor(s.time * 12);
    x.save();
    x.translate(540, a.y + a.h - 70);
    x.fillStyle = '#c79a5b';
    x.fillRect(-13, -150, 26, 170);
    x.fillStyle = red === '#d3382a' ? '#1d3f6b' : '#d3382a';
    x.beginPath();
    x.ellipse(0, -152, 24, 32, 0, 0, 7);
    x.fill();
    if (lit)
      for (const [k, c] of [
        [1, '#f29a2e'],
        [0.55, '#fff2c4'],
      ]) {
        const h = (120 + (f % 3) * 16) * k,
          w = 46 * k;
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(-w, -160);
        x.quadraticCurveTo(-w * 1.1, -160 - h * 0.6, ((f % 2) - 0.5) * 24, -160 - h);
        x.quadraticCurveTo(w * 1.1, -160 - h * 0.6, w, -160);
        x.quadraticCurveTo(0, -124, -w, -160);
        x.fill();
      }
    x.restore();
    x.globalCompositeOperation = 'multiply';
    x.drawImage(
      s.keep('worn', () => K.noise(900, 1130, 'mbl', { alpha: 40, lo: 130, scale: 3 })),
      a.x,
      a.y,
    );
    x.globalCompositeOperation = 'source-over';
  },
  skin: ({ s }) => ({
    font: 'AlfaSlab',
    ink: ['#1d3f6b', '#7a2a1c', '#7a1f18'][s.i % 3],
    hot: ['#d3382a', '#1f6b52', '#2b4f9b'][s.i % 3],
    enter: 'cut',
    max: 124,
    itemMax: 62,
    minorMax: 48,
    numberMax: 170,
    gap: 14,
  }),
  words: { font: 'AlfaSlab', y: 1500, color: '#f0dfb4', hot: '#ff9b3d', max: 74 },
});
