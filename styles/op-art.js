// Black and white rings that swell and swim. The words sit still on a plain disc in the middle, and the eye goes there.
import { world } from './_world.js';
export default world({
  name: 'op-art',
  title: 'Swimming stripes',
  about:
    'Black and white rings and stripes that seem to swim, with the words perfectly still in the middle. A real scroll-stopper.',
  goodFor: ['hooks', 'psychology', 'music', 'fashion', 'facts', 'design'],
  aka: ['op art', 'optical illusion', 'illusion', 'hypnotic', 'stripes'],
  voiceStyle: 'secret',
  music: 'ticks',
  sounds: { scene: 'click', number: 'thud', item: 'tick', total: 'thud', yes: 'tick' },
  live({ x, s, t, W, H }) {
    const kind = s.i % 3;
    x.fillStyle = '#f7f5ef';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#101010';
    if (kind === 0) {
      // rings pushed out of round, moving outward
      const step = 74,
        off = (t * 46) % step;
      for (let R = 1300 + off; R > 20; R -= step) {
        for (const [d, c] of [
          [0, '#101010'],
          [step / 2, '#f7f5ef'],
        ]) {
          x.fillStyle = c;
          x.beginPath();
          for (let a = 0; a <= 6.3; a += 0.07) {
            const q = (R - d) * (1 + 0.05 * Math.sin(a * 6 + R / 110 - t * 1.2));
            x.lineTo(540 + Math.cos(a) * q * 0.86, 720 + Math.sin(a) * q);
          }
          x.fill();
        }
      }
    } else if (kind === 1) {
      // stripes that bulge in the middle
      for (let i = 0; i < 46; i++) {
        const y = i * 44 - 44 + ((t * 30) % 44);
        x.beginPath();
        for (let a = 0; a <= W; a += 36) x.lineTo(a, y + 90 * Math.sin(a / 170 + y / 420) * Math.exp(-(((y - 900) / 620) ** 2)));
        for (let a = W; a >= 0; a -= 36)
          x.lineTo(a, y + 20 + 90 * Math.sin(a / 170 + (y + 20) / 420) * Math.exp(-(((y - 880) / 620) ** 2)));
        x.fill();
      }
    } else {
      // squares squeezed as they near the middle
      const xs = [0],
        ys = [0];
      while (xs.at(-1) < W) xs.push(xs.at(-1) + 26 + 74 * Math.abs(Math.sin((xs.at(-1) / W) * 3.14 + Math.sin(t * 0.7) * 0.5)));
      while (ys.at(-1) < H) ys.push(ys.at(-1) + 30 + 80 * Math.abs(Math.sin((ys.at(-1) / H) * 6.28 + t * 0.5)));
      for (let i = 0; i < xs.length - 1; i++)
        for (let j = 0; j < ys.length - 1; j++) if ((i + j) % 2) x.fillRect(xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j]);
    }
  },
  box: { x: 190, y: 380, w: 700, h: 680 },
  move: 'zoom',
  panel(x, a, { s }) {
    x.fillStyle = s.i % 2 ? '#101010' : '#fff';
    x.strokeStyle = s.i % 2 ? '#fff' : '#101010';
    x.lineWidth = 18;
    x.beginPath();
    x.arc(540, 720, 486, 0, 7);
    x.fill();
    x.stroke();
  },
  skin: ({ s }) => ({
    font: 'Archivo',
    ink: s.i % 2 ? '#fff' : '#101010',
    hot: s.i % 2 ? '#ff5a4a' : '#e3170a',
    enter: 'cut',
    max: 140,
    itemMax: 74,
    numberMax: 190,
  }),
  words: {
    font: 'Archivo',
    y: 1500,
    w: 940,
    lines: 1,
    h: 110,
    max: 86,
    color: '#fff',
    hot: '#ffdf3d',
    back: (x, w, h) => (
      (x.fillStyle = '#101010'),
      x.beginPath(),
      x.roundRect(-w / 2 - 44, -h / 2 - 30, w + 88, h + 60, 60),
      x.fill(),
      (x.strokeStyle = '#fff'),
      (x.lineWidth = 8),
      x.stroke()
    ),
  },
});
