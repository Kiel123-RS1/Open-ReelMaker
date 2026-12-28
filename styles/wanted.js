// A poster nailed to a plank wall somewhere dusty. The wind lifts one corner, and a tumbleweed goes by.
import { world } from './_world.js';
export default world({
  name: 'wanted',
  title: 'Wanted poster',
  about: 'A sepia poster nailed to a plank wall, with dust and a passing tumbleweed. Good for offers, warnings and tall tales.',
  goodFor: ['comedy', 'job offers', 'warnings', 'storytelling', 'money', 'small business'],
  aka: ['wanted', 'wanted poster', 'western', 'cowboy', 'wild west'],
  voiceStyle: 'elder',
  music: 'plucks',
  sounds: { scene: 'thud', number: 'thud', item: 'tick', total: 'coin', yes: 'coin' },
  back(q, { W, H, r, line }) {
    q.fillStyle = '#6b4a2f';
    q.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      q.fillStyle = `rgba(${i % 2 ? '150,105,65' : '60,35,18'},.3)`;
      q.fillRect(i * 184, 0, 180, H);
      line(
        q,
        [
          [i * 184, 0],
          [i * 184, H],
        ],
        '#2d1a0d',
        7,
      );
      for (let k = 0; k < 9; k++) {
        const a = i * 184 + 20 + r() * 140;
        line(
          q,
          [
            [a, r() * H],
            [a + (r() - 0.5) * 14, r() * H],
          ],
          'rgba(40,20,8,.3)',
          3,
        );
      }
      q.strokeStyle = 'rgba(40,20,8,.45)';
      q.lineWidth = 4;
      const y = r() * H;
      for (const d of [12, 24, 38]) (q.beginPath(), q.ellipse(i * 184 + 92, y, d * 0.6, d, 0, 0, 7), q.stroke());
    }
    q.fillStyle = '#c99a5f';
    q.beginPath();
    q.moveTo(0, H);
    q.lineTo(0, 1730);
    for (let a = 0; a <= W; a += 40) q.lineTo(a, 1730 + Math.sin(a / 150) * 16);
    q.lineTo(W, H);
    q.fill();
  },
  box: { x: 120, y: 250, w: 840, h: 1120, pad: 90, top: 250, low: 170 },
  move: 'drop',
  panel(x, a, { K, text, s, dot, t, line }) {
    const lift = 26 + Math.sin(t * 3) * 14 + Math.sin(t * 7.3) * 6;
    K.shadow(x, 'rgba(20,8,0,.6)', 26, 0, 14);
    x.fillStyle = '#e6cb95';
    x.beginPath();
    x.moveTo(a.x + 8, a.y);
    x.lineTo(a.x + a.w - 6, a.y + 5);
    x.lineTo(a.x + a.w, a.y + a.h - 110);
    x.lineTo(a.x + a.w - 90 - lift, a.y + a.h);
    x.lineTo(a.x, a.y + a.h - 6);
    x.closePath();
    x.fill();
    K.noShadow(x);
    x.save();
    x.clip();
    x.globalCompositeOperation = 'multiply';
    x.drawImage(
      s.keep('old', () => {
        const c = K.make(840, 1120),
          q = c.getContext('2d');
        q.drawImage(K.noise(840, 1120, 'old', { alpha: 60, lo: 110, scale: 7 }), 0, 0);
        const g = q.createRadialGradient(420, 560, 300, 420, 560, 760);
        g.addColorStop(0, 'rgba(120,70,20,0)');
        g.addColorStop(1, 'rgba(120,70,20,.6)');
        q.fillStyle = g;
        q.fillRect(0, 0, 840, 1120);
        return c;
      }),
      a.x,
      a.y,
    );
    x.restore();
    // the lifted corner
    x.fillStyle = '#c9a76a';
    x.beginPath();
    x.moveTo(a.x + a.w, a.y + a.h - 110);
    x.lineTo(a.x + a.w - 90 - lift, a.y + a.h);
    x.lineTo(a.x + a.w - 96 - lift * 0.6, a.y + a.h - 100 - lift * 0.6);
    x.fill();
    text('WANTED', 540, a.y + 170, '148px "AlfaSlab"', '#3b2110', 'center');
    line(
      x,
      [
        [a.x + 90, a.y + 205],
        [a.x + a.w - 90, a.y + 205],
      ],
      '#3b2110',
      6,
    );
    for (const px of [a.x + 40, a.x + a.w - 40]) (dot(x, px, a.y + 36, 14, '#2b2422'), dot(x, px - 4, a.y + 32, 6, '#8d8480'));
    text(s.last ? 'ALIVE AND WELL' : 'REWARD: ONE GOOD IDEA', 540, a.y + a.h - 80, '42px "SpecialElite"', '#3b2110', 'center');
  },
  skin: {
    font: 'SpecialElite',
    numberFont: 'AlfaSlab',
    ink: '#3b2110',
    hot: '#8c2415',
    enter: 'cut',
    max: 128,
    itemMax: 72,
    numberMax: 190,
  },
  over({ x, t, line, r }) {
    const a = ((t * 260) % 1700) - 300,
      hop = Math.abs(Math.sin(t * 4)) * 70;
    x.translate(a, 1700 - hop);
    x.rotate(t * 5);
    for (let i = 0; i < 26; i++) {
      const u = r() * 6.3,
        v = u + 1.6 + r() * 2,
        d = 78 + r() * 14;
      line(
        x,
        [
          [Math.cos(u) * d, Math.sin(u) * d],
          [Math.cos(v) * d * 0.4, Math.sin(v) * d * 0.4],
          [Math.cos(v) * d, Math.sin(v) * d],
        ],
        '#d9b272',
        5,
      );
    }
  },
  words: { font: 'AlfaSlab', y: 1500, w: 960, max: 80, color: '#f3dcab', hot: '#ffb347', outline: '#2d1a0d', outlineWidth: 22 },
});
