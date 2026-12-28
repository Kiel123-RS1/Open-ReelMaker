// Red curtains, footlights and painted scenery on ropes. The curtain opens on the hook.
import { world } from './_world.js';
export default world({
  name: 'theatre',
  title: 'Theatre stage',
  about: 'A small stage with red curtains and footlights. Scenery drops in on ropes. Good for drama, jokes and big reveals.',
  goodFor: ['comedy', 'storytelling', 'reveals', 'reviews', 'culture', 'school'],
  aka: ['theatre', 'theater', 'stage', 'curtain'],
  voiceStyle: 'storyteller',
  music: 'bounce',
  sounds: { scene: 'thud', number: 'bell', item: 'tick', total: 'bell', yes: 'bell' },
  back(q, { W, H, grad, glow }) {
    q.fillStyle = grad(q, 0, 0, 0, 1400, '#251032', '#5b2a55', '#a14a5a');
    q.fillRect(0, 0, W, 1400);
    glow(q, 540, 760, 700, '255,220,160', 0.5);
    q.fillStyle = grad(q, 0, 1380, 0, 1640, '#b5763f', '#7a4622');
    q.fillRect(0, 1380, W, 260);
    q.strokeStyle = 'rgba(50,20,8,.5)';
    q.lineWidth = 3;
    for (let i = -4; i < 15; i++)
      (q.beginPath(), q.moveTo(i * 120, 1380), q.lineTo(540 + (i * 120 - 540) * 1.4, 1640), q.stroke());
    q.fillStyle = '#2b1018';
    q.fillRect(0, 1640, W, H);
  },
  box: { x: 130, y: 360, w: 820, h: 760, pad: 70 },
  move: 'drop',
  panel(x, a, { K, s, line }) {
    for (const d of [140, a.w - 140])
      line(
        x,
        [
          [a.x + d, a.y + 10],
          [a.x + d, -200],
        ],
        '#d9c49a',
        8,
      );
    K.shadow(x, 'rgba(20,0,10,.5)', 30, 0, 20);
    const c = ['#f4e3bd', '#cfe3d6', '#f6d2c0', '#d8d5ef'][s.i % 4];
    x.fillStyle = c;
    // a painted flat with a wavy top edge
    x.beginPath();
    x.moveTo(a.x, a.y + a.h);
    x.lineTo(a.x, a.y + 50);
    for (let i = 0; i < 6; i++) x.quadraticCurveTo(a.x + (i + 0.5) * (a.w / 6), a.y - 44, a.x + (i + 1) * (a.w / 6), a.y + 50);
    x.lineTo(a.x + a.w, a.y + a.h);
    x.fill();
    K.noShadow(x);
    x.strokeStyle = '#5a2f22';
    x.lineWidth = 8;
    x.stroke();
  },
  skin: { font: 'Chewy', ink: '#3a1a22', hot: '#b3202e', enter: 'pop', max: 150, itemMax: 84, numberMax: 240 },
  over({ x, s, t, art, dot, glow }) {
    const curtain = art('curtain', 620, 1500, (q, w, h) => {
      for (let i = 0; i < 12; i++) {
        const g = q.createLinearGradient(i * 52, 0, i * 52 + 52, 0);
        g.addColorStop(0, '#5d0b18');
        g.addColorStop(0.45, '#c4212f');
        g.addColorStop(1, '#4a0712');
        q.fillStyle = g;
        q.fillRect(i * 52, 0, 53, h - 30 - Math.sin(i) * 12);
      }
      q.fillStyle = '#e0b04a';
      q.fillRect(0, h - 80, w, 18);
    });
    const open = s.i === 0 ? [0.74, 0.78, 0.84, 0.9, 0.96, 1.01, 1][Math.min(6, Math.floor(s.t * 14))] : 1,
      gap = 480 * open;
    x.drawImage(curtain, -30 - gap, 0, 620, 1500);
    x.save();
    x.translate(1080, 0);
    x.scale(-1, 1);
    x.drawImage(curtain, -30 - gap, 0, 620, 1500);
    x.restore();
    // the top drape
    x.fillStyle = '#8f1220';
    x.fillRect(0, 0, 1080, 170);
    for (let i = 0; i < 6; i++) {
      x.fillStyle = i % 2 ? '#a81626' : '#bd1f30';
      x.beginPath();
      x.ellipse(90 + i * 180, 165, 96, 72, 0, 0, Math.PI);
      x.fill();
      x.strokeStyle = '#e0b04a';
      x.lineWidth = 9;
      x.beginPath();
      x.ellipse(90 + i * 180, 165, 96, 72, 0, 0, Math.PI);
      x.stroke();
    }
    for (let i = 0; i < 8; i++) {
      glow(x, 75 + i * 133, 1620, 120, '255,214,120', 0.5 + (Math.floor(t * 6 + i * 3) % 5 === 0 ? 0.15 : 0));
      dot(x, 75 + i * 133, 1640, 30, '#ffe9ad');
      x.fillStyle = '#2b1018';
      x.fillRect(30 + i * 133, 1640, 90, 40);
    }
  },
  words: { font: 'Chewy', y: 1755, w: 940, lines: 1, h: 100, max: 86, color: '#ffeccb', hot: '#ffc23d' },
});
