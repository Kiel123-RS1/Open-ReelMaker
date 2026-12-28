// Tala the tarsier. Huge eyes, tiny patience.
export default {
  name: 'tala',
  title: 'Tala the tarsier',
  about: 'Curious, easily shocked. The usual host.',
  // Drawn with the chin at 0,0 and the head about 420 wide.
  draw(x, K, p) {
    const line = p.ink ?? '#20140f',
      fur = '#b98a5a',
      dark = '#8f6540',
      pale = '#f0d9b4',
      L = p.line ?? 11,
      R = (cx, cy, rx, ry, a = 0) => {
        x.beginPath();
        x.ellipse(cx, cy, rx, ry, a, 0, 7);
      };
    x.lineWidth = L;
    x.strokeStyle = line;
    x.lineJoin = x.lineCap = 'round';
    // body
    x.beginPath();
    x.moveTo(-150, 1100);
    x.lineTo(-150, 430);
    x.bezierCurveTo(-190, 150, -130, 10, 0, -10);
    x.bezierCurveTo(130, 10, 190, 150, 150, 430);
    x.lineTo(150, 1100);
    x.closePath();
    x.fillStyle = p.shirt ?? '#2f6fd0';
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(-58, 18);
    x.quadraticCurveTo(0, 100, 58, 18);
    x.fillStyle = pale;
    x.fill();
    x.stroke();
    hands(x, p, fur, line, L, '#2f6fd0');
    x.save();
    x.rotate(p.tilt ?? 0);
    for (const s of [-1, 1]) {
      // ears first, so the head overlaps them
      x.save();
      x.scale(s, 1);
      x.translate(148, -330);
      x.rotate(0.5 + (p.mood === 'shock' ? -0.2 : 0) + (p.ear ?? 0));
      x.fillStyle = fur;
      R(0, -30, 62, 104);
      x.fill();
      x.stroke();
      x.fillStyle = '#e8a58c';
      R(-4, -22, 32, 70);
      x.fill();
      x.restore();
    }
    x.fillStyle = fur;
    x.beginPath();
    x.moveTo(0, -392);
    x.bezierCurveTo(190, -392, 236, -250, 214, -150);
    x.bezierCurveTo(196, -52, 96, 12, 0, 12);
    x.bezierCurveTo(-96, 12, -196, -52, -214, -150);
    x.bezierCurveTo(-236, -250, -190, -392, 0, -392);
    x.fill();
    x.stroke();
    x.fillStyle = pale;
    x.beginPath();
    x.moveTo(0, -210);
    x.bezierCurveTo(60, -120, 124, -70, 84, -26);
    x.bezierCurveTo(50, 6, -50, 6, -84, -26);
    x.bezierCurveTo(-124, -70, -60, -120, 0, -210);
    x.fill();
    x.strokeStyle = dark;
    x.lineWidth = L * 0.8;
    for (const d of [-26, 0, 26]) {
      x.beginPath();
      x.moveTo(d, -376 + Math.abs(d) * 0.3);
      x.lineTo(d * 0.7, -330);
      x.stroke();
    }
    const eye = p.mood === 'shock' ? 104 : 94,
      pup = p.mood === 'shock' ? 20 : p.mood === 'happy' ? 60 : 50,
      [lx, ly] = p.look ?? [0, 0],
      lid = p.blink ? 1 : p.mood === 'doubt' ? 0.46 : p.mood === 'flat' ? 0.34 : 0;
    x.strokeStyle = line;
    x.lineWidth = L;
    for (const s of [-1, 1]) {
      const cx = s * 102,
        cy = -212;
      x.save();
      R(cx, cy, eye, eye * 1.04);
      x.fillStyle = '#f7a51c';
      x.fill();
      x.clip();
      x.fillStyle = '#ffd35c';
      R(cx, cy + eye * 0.5, eye, eye * 0.62);
      x.fill();
      x.fillStyle = '#120b08';
      R(cx + lx * 28, cy + ly * 26, pup, pup * 1.08);
      x.fill();
      x.fillStyle = '#fff';
      R(cx + lx * 28 - pup * 0.34, cy + ly * 26 - pup * 0.42, pup * 0.3, pup * 0.3);
      x.fill();
      if (lid) {
        x.fillStyle = dark;
        x.fillRect(cx - eye - 4, cy - eye * 1.1, eye * 2 + 8, eye * 2.2 * (s < 0 && p.mood === 'doubt' ? lid * 0.5 : lid));
        x.fillStyle = line;
        x.fillRect(
          cx - eye - 4,
          cy - eye * 1.1 + eye * 2.2 * (s < 0 && p.mood === 'doubt' ? lid * 0.5 : lid) - 6,
          eye * 2 + 8,
          10,
        );
      }
      x.restore();
      R(cx, cy, eye, eye * 1.04);
      x.stroke();
    }
    x.fillStyle = '#4a2a1d';
    x.beginPath();
    x.moveTo(-24, -118);
    x.quadraticCurveTo(0, -132, 24, -118);
    x.quadraticCurveTo(8, -92, 0, -92);
    x.quadraticCurveTo(-8, -92, -24, -118);
    x.fill();
    mouth(x, p, 0, -50, 54, line, L);
    x.restore();
    if (p.headphones) phones(x, 214, -230, -404, line, L);
  },
};
// A mouth that opens as wide as the voice is loud.
export function mouth(x, p, cx, cy, w, line, L) {
  const o = Math.max(0, Math.min(1, p.mouth ?? 0));
  x.strokeStyle = line;
  x.lineWidth = L * 0.9;
  if (o < 0.12) {
    x.beginPath();
    const c = p.mood === 'happy' ? 22 : p.mood === 'doubt' ? -12 : p.mood === 'shock' ? 0 : 6;
    if (p.mood === 'shock') {
      x.ellipse(cx, cy, 15, 18, 0, 0, 7);
      x.fillStyle = '#5a1420';
      x.fill();
    } else {
      x.moveTo(cx - w * 0.7, cy - c * 0.4);
      x.quadraticCurveTo(cx, cy + c, cx + w * 0.7, cy - c * 0.4);
    }
    x.stroke();
    return;
  }
  const h = 14 + o * 52,
    ww = w * (0.72 + 0.3 * (1 - o));
  const lips = () => {
    x.beginPath();
    x.moveTo(cx - ww, cy - 12);
    x.quadraticCurveTo(cx, cy - 22, cx + ww, cy - 12);
    x.bezierCurveTo(cx + ww * 0.9, cy + h, cx - ww * 0.9, cy + h, cx - ww, cy - 12);
    x.closePath();
  };
  lips();
  x.fillStyle = '#5a1420';
  x.fill();
  x.save();
  x.clip();
  x.fillStyle = '#f0607a';
  x.beginPath();
  x.ellipse(cx, cy + h * 0.8, ww * 0.6, h * 0.4, 0, 0, 7);
  x.fill();
  x.fillStyle = '#fff';
  x.fillRect(cx - ww * 0.6, cy - 24, ww * 1.2, 14);
  x.restore();
  lips();
  x.stroke();
}
// Two rubbery arms. Poses: rest, point (up at something), shrug, up (both).
export function hands(x, p, fur, line, L, shirt = fur) {
  const pose = p.arm ?? 'rest',
    arm = (s, ax, ay, bx, by, point) => {
      for (const [c, w] of [
        [line, 58],
        [fur, 58 - L * 2],
      ]) {
        x.strokeStyle = c;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(s * 128, 120);
        x.quadraticCurveTo(s * ax, ay, s * bx, by);
        x.stroke();
      }
      // the sleeve covers the top third of the arm
      const q = (t) => [
          (1 - t) ** 2 * 128 + 2 * t * (1 - t) * ax + t * t * bx,
          (1 - t) ** 2 * 120 + 2 * t * (1 - t) * ay + t * t * by,
        ],
        [mx, my] = q(0.17),
        [ex, ey] = q(0.36);
      x.lineCap = 'butt';
      for (const [c, w, e] of [
        [line, 82, 1],
        [p.sleeve ?? p.shirt ?? shirt, 82 - L * 2, 0],
      ]) {
        x.strokeStyle = c;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(s * 112, 112);
        x.quadraticCurveTo(s * mx, my, s * ex, ey);
        x.stroke();
        if (e) {
          const d = Math.hypot(ex - mx, ey - my);
          x.beginPath();
          x.moveTo(s * ex, ey);
          x.lineTo(s * (ex + ((ex - mx) / d) * L), ey + ((ey - my) / d) * L);
          x.stroke();
        }
      }
      x.fillStyle = p.sleeve ?? p.shirt ?? shirt;
      x.beginPath();
      x.arc(s * 108, 122, 34, 0, 7);
      x.fill();
      x.lineCap = 'round';
      x.fillStyle = fur;
      x.strokeStyle = line;
      x.lineWidth = L;
      x.beginPath();
      x.arc(s * bx, by, 42, 0, 7);
      x.fill();
      x.stroke();
      if (point) {
        for (const [c, w] of [
          [line, 40],
          [fur, 40 - L * 2],
        ]) {
          x.strokeStyle = c;
          x.lineWidth = w;
          x.beginPath();
          x.moveTo(s * bx, by - 22);
          x.lineTo(s * (bx + 14), by - 108);
          x.stroke();
        }
      }
    };
  if (pose === 'none') return;
  if (pose === 'point') {
    arm(-1, 230, 300, 120, 340);
    arm(1, 330, 60, 300, -120, true);
  } else if (pose === 'shrug') {
    arm(-1, 300, 210, 330, 30);
    arm(1, 300, 210, 330, 30);
  } else if (pose === 'up') {
    arm(-1, 330, 60, 300, -150);
    arm(1, 330, 60, 300, -150);
  } else {
    arm(-1, 230, 300, 110, 350);
    arm(1, 230, 300, 110, 350);
  }
  x.strokeStyle = line;
  x.lineWidth = L;
}
export function phones(x, hx, hy, top, line, L, color = '#e8432e') {
  for (const [c, w] of [
    [line, 44],
    ['#3a3440', 44 - L * 2],
  ]) {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(-hx, hy);
    x.bezierCurveTo(-hx * 0.98, top - 40, hx * 0.98, top - 40, hx, hy);
    x.stroke();
  }
  x.lineWidth = L;
  x.strokeStyle = line;
  for (const s of [-1, 1]) {
    x.fillStyle = color;
    x.beginPath();
    x.roundRect(s * hx - 42, hy - 72, 84, 144, 38);
    x.fill();
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,.3)';
    x.beginPath();
    x.roundRect(s * hx - 24, hy - 52, 14, 70, 7);
    x.fill();
  }
}
