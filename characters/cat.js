// Mingming the cat. Deadpan. Has seen your drafts.
import { mouth, hands, phones } from './tarsier.js';
export default {
  name: 'mingming',
  title: 'Mingming the cat',
  about: 'Deadpan orange cat. Good for jokes and complaints.',
  draw(x, K, p) {
    const line = p.ink ?? '#2a1210',
      fur = '#f08a2c',
      stripe = '#c55c14',
      pale = '#fbe3bd',
      L = p.line ?? 11,
      E = (cx, cy, rx, ry, a = 0) => {
        x.beginPath();
        x.ellipse(cx, cy, rx, ry, a, 0, 7);
      };
    x.lineWidth = L;
    x.strokeStyle = line;
    x.lineJoin = x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-160, 1100);
    x.lineTo(-160, 430);
    x.bezierCurveTo(-200, 140, -120, 0, 0, -20);
    x.bezierCurveTo(120, 0, 200, 140, 160, 430);
    x.lineTo(160, 1100);
    x.closePath();
    x.fillStyle = p.shirt ?? fur;
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(-70, 30);
    x.bezierCurveTo(-100, 200, -90, 600, -60, 1100);
    x.lineTo(60, 1100);
    x.bezierCurveTo(90, 600, 100, 200, 70, 30);
    x.closePath();
    x.fillStyle = pale;
    x.fill();
    hands(x, p, fur, line, L);
    x.save();
    x.rotate(p.tilt ?? 0);
    for (const s of [-1, 1]) {
      x.save();
      x.scale(s, 1);
      x.beginPath();
      x.moveTo(60, -330);
      x.quadraticCurveTo(140, -470, 196, -474);
      x.quadraticCurveTo(226, -360, 206, -230);
      x.closePath();
      x.fillStyle = fur;
      x.fill();
      x.stroke();
      x.beginPath();
      x.moveTo(110, -340);
      x.quadraticCurveTo(150, -414, 180, -424);
      x.quadraticCurveTo(196, -350, 186, -290);
      x.closePath();
      x.fillStyle = '#f3a3a0';
      x.fill();
      x.restore();
    }
    x.beginPath();
    x.moveTo(0, -372);
    x.bezierCurveTo(170, -372, 240, -270, 232, -160);
    x.bezierCurveTo(222, -40, 120, 14, 0, 14);
    x.bezierCurveTo(-120, 14, -222, -40, -232, -160);
    x.bezierCurveTo(-240, -270, -170, -372, 0, -372);
    x.fillStyle = fur;
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = stripe;
    for (const [a, w, h] of [
      [0, 34, 110],
      [-70, 28, 80],
      [70, 28, 80],
    ]) {
      x.beginPath();
      x.moveTo(a - w / 2, -390);
      x.lineTo(a + w / 2, -390);
      x.quadraticCurveTo(a + 4, -390 + h, a, -380 + h);
      x.quadraticCurveTo(a - 4, -390 + h, a - w / 2, -390);
      x.fill();
    }
    for (const s of [-1, 1])
      for (const y of [-190, -140, -90]) {
        x.beginPath();
        x.moveTo(s * 250, y - 14);
        x.lineTo(s * 168, y);
        x.lineTo(s * 250, y + 14);
        x.fill();
      }
    x.fillStyle = pale;
    E(-44, -62, 66, 54);
    x.fill();
    E(44, -62, 66, 54);
    x.fill();
    E(0, -26, 70, 40);
    x.fill();
    x.restore();
    x.beginPath();
    x.moveTo(0, -372);
    x.bezierCurveTo(170, -372, 240, -270, 232, -160);
    x.bezierCurveTo(222, -40, 120, 14, 0, 14);
    x.bezierCurveTo(-120, 14, -222, -40, -232, -160);
    x.bezierCurveTo(-240, -270, -170, -372, 0, -372);
    x.stroke();
    const [lx, ly] = p.look ?? [0, 0],
      shock = p.mood === 'shock',
      lid = p.blink ? 1 : shock ? 0 : p.mood === 'happy' ? 0.22 : 0.44;
    for (const s of [-1, 1]) {
      const cx = s * 100,
        cy = -190,
        r = 62;
      x.save();
      E(cx, cy, r, r);
      x.fillStyle = '#fffbe8';
      x.fill();
      x.clip();
      x.fillStyle = '#5a8f2e';
      E(cx + lx * 22, cy + ly * 20 + 6, 36, 38);
      x.fill();
      x.fillStyle = line;
      E(cx + lx * 22, cy + ly * 20 + 6, shock ? 10 : 17, 30);
      x.fill();
      x.fillStyle = '#fff';
      E(cx + lx * 22 - 10, cy + ly * 20 - 8, 8, 8);
      x.fill();
      x.fillStyle = stripe;
      x.fillRect(cx - r - 2, cy - r - 2, r * 2 + 4, (r * 2 + 4) * lid);
      x.fillStyle = line;
      x.fillRect(cx - r - 2, cy - r - 2 + (r * 2 + 4) * lid - 5, r * 2 + 4, 10);
      x.restore();
      E(cx, cy, r, r);
      x.stroke();
    }
    x.fillStyle = '#d4524f';
    x.beginPath();
    x.moveTo(-20, -104);
    x.lineTo(20, -104);
    x.lineTo(0, -82);
    x.closePath();
    x.fill();
    x.lineWidth = L * 0.8;
    x.stroke();
    x.lineWidth = 5;
    for (const s of [-1, 1])
      for (const [a, b] of [
        [-78, -96],
        [-62, -58],
      ]) {
        x.beginPath();
        x.moveTo(s * 100, a);
        x.lineTo(s * 250, b);
        x.stroke();
      }
    mouth(x, p, 0, -46, 52, line, L);
    x.restore();
    if (p.headphones) phones(x, 232, -200, -392, line, L, '#7446c9');
  },
};
