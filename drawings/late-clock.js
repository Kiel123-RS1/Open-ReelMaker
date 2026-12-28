const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'late-clock',
  title: 'Late at night',
  about: 'A clock at ten with a moon behind it.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#ffd76a';
    x.beginPath();
    x.arc(286, 112, 92, 0, 7);
    x.fill();
    x.stroke();
    x.fillStyle = '#e8b83e';
    for (const [a, b, r] of [
      [310, 70, 16],
      [336, 128, 12],
    ]) {
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
    }
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(170, 230, 152, 0, 7);
    x.fill();
    x.stroke();
    x.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      x.lineWidth = i % 3 ? 7 : 14;
      x.beginPath();
      x.moveTo(170 + Math.cos(a) * 124, 230 + Math.sin(a) * 124);
      x.lineTo(170 + Math.cos(a) * (i % 3 ? 134 : 128), 230 + Math.sin(a) * (i % 3 ? 134 : 128));
      x.stroke();
    }
    x.lineWidth = 17;
    x.beginPath();
    x.moveTo(170, 230);
    x.lineTo(170 - 62, 230 - 36);
    x.stroke();
    x.lineWidth = 12;
    x.beginPath();
    x.moveTo(170, 230);
    x.lineTo(170, 230 - 104);
    x.stroke();
    x.fillStyle = '#e4312b';
    x.beginPath();
    x.arc(170, 230, 13, 0, 7);
    x.fill();
  },
};
