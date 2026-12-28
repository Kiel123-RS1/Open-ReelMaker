// A boxing bill: two colours split down the middle, stars, wood type, and a bell on every round.
import { world } from './_world.js';
export default world({
  name: 'fight-poster',
  title: 'Fight night poster',
  about: 'A boxing poster in red and blue with stars and heavy wooden type. Each scene is a round. Made for this-versus-that.',
  goodFor: ['comparisons', 'sports', 'debates', 'reviews', 'comedy', 'rankings'],
  aka: ['boxing poster', 'fight night', 'versus', 'fight', 'main event'],
  voiceStyle: 'hyped',
  music: 'drums',
  sounds: { scene: 'bell', number: 'thud', item: 'slap', total: 'bell', yes: 'bell' },
  back(q, { W, H, star, K }) {
    q.fillStyle = '#efe0bd';
    q.fillRect(0, 0, W, H);
    q.fillStyle = '#c3262b';
    q.beginPath();
    q.moveTo(0, 1130);
    q.lineTo(600, 1130);
    q.lineTo(480, H);
    q.lineTo(0, H);
    q.fill();
    q.fillStyle = '#1f3f7d';
    q.beginPath();
    q.moveTo(600, 1130);
    q.lineTo(W, 1130);
    q.lineTo(W, H);
    q.lineTo(480, H);
    q.fill();
    q.fillStyle = '#1b1713';
    q.fillRect(0, 150, W, 96);
    q.fillRect(0, 1100, W, 14);
    for (let i = 0; i < 5; i++) for (const d of [-1, 1]) star(q, 540 + d * (320 + i * 56), 198, 20, 9, 5, '#efe0bd');
    q.globalCompositeOperation = 'multiply';
    q.drawImage(K.noise(W, H, 'fp', { alpha: 46, lo: 120, scale: 3 }), 0, 0);
  },
  live({ x, s, t, K, beat, f, rays }) {
    const hit = Math.floor(t * 2) % 2,
      jab = s.i ? beat([90, 40, -14, -4, 0]) : 0;
    x.beginPath();
    x.rect(0, 1130, 1080, 790);
    x.clip();
    x.globalAlpha = 0.16;
    rays(x, 540, 1480, 900, 14, '#fff', 0.1);
    x.globalAlpha = 1;
    // two gloves that touch on the bell
    const glove = s.keep('glove', () => K.pictogram('🥊', 420));
    for (const d of [-1, 1]) {
      x.save();
      x.translate(540 + d * (238 + jab + hit * 5), 1410);
      x.scale(d, 1);
      x.rotate(-0.12);
      x.drawImage(glove, -210, -210);
      x.restore();
    }
    if (f < 7) {
      x.strokeStyle = '#ffe14a';
      x.lineWidth = 14;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        x.beginPath();
        x.moveTo(540 + Math.cos(a) * (50 + f * 14), 1400 + Math.sin(a) * (50 + f * 14));
        x.lineTo(540 + Math.cos(a) * (90 + f * 24), 1400 + Math.sin(a) * (90 + f * 24));
        x.stroke();
      }
    }
  },
  box: { x: 70, y: 280, w: 940, h: 790 },
  move: 'slap',
  panel(x, a, { text, s }) {
    text(s.last ? 'LAST ROUND' : `ROUND ${s.i + 1}`, 540, 222, '64px "AlfaSlab"', '#efe0bd', 'center');
  },
  skin: ({ s }) => ({
    font: 'AlfaSlab',
    numberFont: 'AlfaSlab',
    ink: '#1b1713',
    hot: s.i % 2 ? '#1f3f7d' : '#c3262b',
    upper: true,
    enter: 'cut',
    max: 150,
    itemMax: 78,
    numberMax: 220,
  }),
  words: { font: 'LeagueGothic', upper: true, y: 1740, w: 980, lines: 1, h: 130, max: 128, color: '#efe0bd', hot: '#ffe14a' },
});
