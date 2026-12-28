// A page from a plant book: ink stems that grow a leaf at a time and small careful lettering.
import { world } from './_world.js';
export default world({
  name: 'pressed-flower',
  title: 'Plant book',
  about: 'A page from an old plant book. Stems grow leaf by leaf beside the words. Gentle, for slow and thoughtful reels.',
  goodFor: ['nature', 'wellness', 'gardening', 'tea', 'skincare', 'reflections'],
  aka: ['botanical', 'plant book', 'pressed flower', 'herbarium'],
  voiceStyle: 'calm',
  music: 'piano',
  step: 12,
  back(q, { W, H, K, text }) {
    q.fillStyle = '#efe6cf';
    q.fillRect(0, 0, W, H);
    q.drawImage(K.noise(W, H, 'plant', { alpha: 24, scale: 4 }), 0, 0);
    q.strokeStyle = '#7d7350';
    q.lineWidth = 3;
    q.strokeRect(56, 180, W - 112, 1520);
    q.lineWidth = 1.5;
    q.strokeRect(70, 194, W - 140, 1492);
    text('Fig. I', 100, 250, '30px "OldStandardBold"', '#7d7350');
  },
  each: false,
  live({ x, s, line }) {
    const g = Math.min(1, 0.35 + s.t * 0.5),
      leaf = ['#5d7a4b', '#7c8f4a', '#3f6b57', '#8a7a3c'][s.i % 4],
      bloom = ['#c4574a', '#d99a2b', '#7a5aa6', '#d77a8c'][s.i % 4];
    x.lineCap = 'round';
    for (const [bx, by, lean, h, k] of [
      [250, 1620, 0.12, 620, 0],
      [540, 1640, -0.03, 520, 1],
      [840, 1620, -0.16, 660, 2],
    ]) {
      const n = 9,
        at = (i) => [bx + Math.sin(i / 3 + k) * 22 + lean * h * (i / n), by - (h * i) / n],
        m = Math.floor(g * n);
      line(
        x,
        Array.from({ length: m + 1 }, (_, i) => at(i)),
        '#4d5b34',
        7,
      );
      for (let i = 1; i <= m; i++) {
        const [px, py] = at(i),
          d = i % 2 ? 1 : -1,
          L = 96 - i * 6;
        x.save();
        x.translate(px, py);
        x.rotate(d * (0.75 - i * 0.03) + (d < 0 ? Math.PI : 0) - 0.35 * d);
        x.fillStyle = leaf;
        x.beginPath();
        x.moveTo(0, 0);
        x.quadraticCurveTo(L * 0.5, -L * 0.34, L, 0);
        x.quadraticCurveTo(L * 0.5, L * 0.34, 0, 0);
        x.fill();
        line(
          x,
          [
            [0, 0],
            [L * 0.86, 0],
          ],
          'rgba(239,230,207,.75)',
          2.5,
        );
        for (let v = 1; v < 5; v++)
          (line(
            x,
            [
              [L * v * 0.17, 0],
              [L * v * 0.17 + 12, -13],
            ],
            'rgba(239,230,207,.5)',
            1.6,
          ),
            line(
              x,
              [
                [L * v * 0.17, 0],
                [L * v * 0.17 + 12, 13],
              ],
              'rgba(239,230,207,.5)',
              1.6,
            ));
        x.restore();
      }
      if (m === n) {
        const [px, py] = at(n);
        for (let i = 0; i < 7; i++) {
          x.save();
          x.translate(px, py);
          x.rotate((i / 7) * 6.283 + k);
          x.fillStyle = bloom;
          x.globalAlpha = 0.86;
          x.beginPath();
          x.ellipse(34, 0, 34, 17, 0, 0, 7);
          x.fill();
          x.restore();
        }
        x.fillStyle = '#5a4520';
        x.beginPath();
        x.arc(px, py, 14, 0, 7);
        x.fill();
      }
    }
  },
  box: { x: 130, y: 280, w: 820, h: 600 },
  skin: {
    font: 'OldStandardBold',
    ink: '#3b3a22',
    hot: '#a63d2f',
    enter: 'write',
    perBeat: 0.4,
    max: 136,
    itemMax: 78,
    numberMax: 230,
  },
  words: { font: 'OldStandardBold', y: 1770, w: 900, lines: 1, h: 90, max: 70, color: '#3b3a22', hot: '#a63d2f' },
});
