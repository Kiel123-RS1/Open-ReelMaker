// Home cinema film: a small round-cornered gate, dust, a hair, light leaking in and a picture that never sits still.
import { clip } from './_clip.js';
export default clip({
  name: 'super-eight',
  title: 'Home cinema film',
  about: 'Your clips as old cine film, with a rounded frame, dust, flicker and warm light leaks. Nostalgic.',
  goodFor: ['memories', 'family', 'weddings', 'travel', 'summer', 'fashion'],
  aka: ['super 8', '8mm', 'old film', 'film reel'],
  voiceStyle: 'storyteller',
  music: 'tape',
  step: 18,
  captionAt: { y: 1500, size: 0.66 },
  sounds: { scene: 'click', number: 'click', item: 'click', total: 'click', yes: 'click' },
  words: { font: 'SpecialElite', y: 1530, w: 860, lines: 2, h: 160, max: 72, color: '#f3dcb0', hot: '#ffffff' },
  edit({ s, x, K, clip, grade, words }) {
    const n = Math.floor(s.time * 18),
      r = K.rng('gate' + n),
      dx = (r() - 0.5) * 7,
      dy = (r() - 0.5) * 9 + (r() > 0.97 ? 40 : 0);
    x.fillStyle = '#0c0907';
    x.fillRect(0, 0, s.W, s.H);
    const G = [60, 300, 960, 1090];
    x.save();
    x.beginPath();
    x.roundRect(...G, 70);
    x.clip();
    clip(...G, { zoom: 1.08, px: dx, py: dy });
    grade(
      [
        ['saturation', '#808080', 0.3],
        ['soft-light', '#ffb35c', 0.55],
        ['screen', '#3a1f10', 0.5],
        ['multiply', '#ffe7c2', 0.6],
        ['source-over', r() > 0.5 ? '#000000' : '#ffffff', r() * 0.09],
      ],
      G,
    );
    const leak = x.createRadialGradient(s.i % 2 ? 1040 : 40, 500 + Math.sin(s.time) * 200, 10, s.i % 2 ? 1040 : 40, 600, 620);
    leak.addColorStop(0, `rgba(255,120,40,${0.55 + 0.25 * Math.sin(s.time * 1.7)})`);
    leak.addColorStop(1, 'rgba(255,120,40,0)');
    x.globalCompositeOperation = 'screen';
    x.fillStyle = leak;
    x.fillRect(...G);
    x.globalCompositeOperation = 'source-over';
    // scratches stay for a few frames, dust only for one
    const q = K.rng('scratch' + Math.floor(n / 7));
    x.strokeStyle = 'rgba(255,240,210,.35)';
    x.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const a = 80 + q() * 920;
      x.beginPath();
      x.moveTo(a, 300);
      x.lineTo(a + (q() - 0.5) * 20, 1400);
      x.stroke();
    }
    for (let i = 0; i < 9; i++) {
      x.fillStyle = r() > 0.5 ? 'rgba(20,10,5,.7)' : 'rgba(255,245,220,.7)';
      x.beginPath();
      x.ellipse(60 + r() * 960, 300 + r() * 1090, 2 + r() * 7, 2 + r() * 4, r() * 3, 0, 7);
      x.fill();
    }
    const dim = x.createLinearGradient(0, 300, 0, 1100);
    dim.addColorStop(0, 'rgba(30,12,4,.75)');
    dim.addColorStop(0.7, 'rgba(30,12,4,.45)');
    dim.addColorStop(1, 'rgba(30,12,4,0)');
    x.fillStyle = dim;
    x.fillRect(...G);
    x.restore();
    for (let y = -40; y < s.H; y += 240) {
      x.fillStyle = '#2a1d12';
      x.beginPath();
      x.roundRect(8, y + dy, 34, 120, 10);
      x.fill();
    }
    K.shadow(x, 'rgba(0,0,0,.8)', 16, 0, 3);
    words(
      { x: 130, y: 380, w: 820, h: 640 },
      { font: 'SpecialElite', ink: '#fff2d6', hot: '#ffc46b', enter: 'type', perBeat: 2, max: 130, itemMax: 84, numberMax: 230 },
    );
    K.noShadow(x);
  },
});
