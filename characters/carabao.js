// Ben the carabao. Calm, slow to be impressed.
import { mouth, hands, phones } from './tarsier.js';
export default {
  name: 'ben',
  title: 'Ben the carabao',
  about: 'Calm and dry. Good for the other side of a conversation.',
  draw(x, K, p) {
    const line = p.ink ?? '#17151c',
      skin = '#6f7285',
      dark = '#565969',
      pale = '#a9abb9',
      L = p.line ?? 11,
      E = (cx, cy, rx, ry, a = 0) => {
        x.beginPath();
        x.ellipse(cx, cy, rx, ry, a, 0, 7);
      };
    x.lineWidth = L;
    x.strokeStyle = line;
    x.lineJoin = x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-200, 1100);
    x.lineTo(-200, 430);
    x.bezierCurveTo(-250, 120, -170, -10, 0, -20);
    x.bezierCurveTo(170, -10, 250, 120, 200, 430);
    x.lineTo(200, 1100);
    x.closePath();
    x.fillStyle = p.shirt ?? '#f2b632';
    x.fill();
    x.stroke();
    hands(x, p, skin, line, L, '#f2b632');
    x.save();
    x.rotate(p.tilt ?? 0);
    for (const s of [-1, 1]) {
      x.save();
      x.scale(s, 1);
      x.beginPath();
      x.moveTo(84, -352);
      x.bezierCurveTo(230, -330, 340, -380, 318, -520);
      x.bezierCurveTo(300, -436, 210, -430, 70, -430);
      x.closePath();
      x.fillStyle = '#d9c9a4';
      x.fill();
      x.stroke();
      x.strokeStyle = 'rgba(80,60,30,.5)';
      x.lineWidth = L * 0.6;
      for (const [a, b] of [
        [170, -350],
        [226, -362],
        [272, -390],
      ]) {
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a - 14, b - 66);
        x.stroke();
      }
      x.strokeStyle = line;
      x.lineWidth = L;
      x.save();
      x.translate(178, -290);
      x.rotate(0.34 + (p.ear ?? 0));
      x.fillStyle = dark;
      E(58, 0, 84, 38);
      x.fill();
      x.stroke();
      x.fillStyle = '#d79a9a';
      E(64, 4, 50, 18);
      x.fill();
      x.restore();
      x.restore();
    }
    x.beginPath();
    x.moveTo(0, -420);
    x.bezierCurveTo(150, -420, 196, -330, 182, -230);
    x.bezierCurveTo(176, -170, 190, -120, 176, -60);
    x.bezierCurveTo(150, 24, -150, 24, -176, -60);
    x.bezierCurveTo(-190, -120, -176, -170, -182, -230);
    x.bezierCurveTo(-196, -330, -150, -420, 0, -420);
    x.fillStyle = skin;
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(-66, -412);
    for (const [a, b] of [
      [-40, -340],
      [-18, -400],
      [4, -326],
      [26, -400],
      [50, -346],
      [70, -410],
    ])
      x.lineTo(a, b);
    x.fillStyle = '#2c2a33';
    x.fill();
    x.fillStyle = pale;
    x.beginPath();
    x.ellipse(0, -74, 158, 88, 0, 0, 7);
    x.fill();
    x.stroke();
    x.fillStyle = line;
    E(-62, -108, 21, 14, 0.4);
    x.fill();
    E(62, -108, 21, 14, -0.4);
    x.fill();
    const [lx, ly] = p.look ?? [0, 0],
      shock = p.mood === 'shock',
      lid = p.blink ? 1 : shock ? 0 : p.mood === 'doubt' ? 0.55 : 0.36;
    for (const s of [-1, 1]) {
      const cx = s * 88,
        cy = -236,
        r = shock ? 58 : 48;
      x.save();
      E(cx, cy, r, r);
      x.fillStyle = '#fff';
      x.fill();
      x.clip();
      x.fillStyle = line;
      E(cx + lx * 20, cy + ly * 18, shock ? 12 : 23, shock ? 12 : 23);
      x.fill();
      x.fillStyle = '#fff';
      E(cx + lx * 20 - 7, cy + ly * 18 - 8, 6, 6);
      x.fill();
      x.fillStyle = dark;
      x.fillRect(cx - r - 2, cy - r - 2, r * 2 + 4, (r * 2 + 4) * lid);
      x.fillStyle = line;
      x.fillRect(cx - r - 2, cy - r - 2 + (r * 2 + 4) * lid - 5, r * 2 + 4, 9);
      x.restore();
      E(cx, cy, r, r);
      x.stroke();
    }
    mouth(x, p, 0, -46, 70, line, L);
    x.restore();
    if (p.headphones) phones(x, 186, -300, -440, line, L, '#2f9e6e');
  },
};
