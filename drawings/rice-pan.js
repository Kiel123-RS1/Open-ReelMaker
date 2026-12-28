const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'rice-pan',
  title: 'Rice pressed in a pan',
  about: 'Rice pressed flat in a frying pan, seen from above, crackling.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#5b3a24';
    x.save();
    x.translate(292, 292);
    x.rotate(0.785);
    box(x, 0, -20, 130, 40, 20);
    x.fill();
    x.stroke();
    x.restore();
    x.fillStyle = '#33363d';
    x.beginPath();
    x.arc(180, 180, 160, 0, 7);
    x.fill();
    x.stroke();
    x.fillStyle = '#d99a3a';
    x.beginPath();
    x.arc(180, 180, 132, 0, 7);
    x.fill();
    x.fillStyle = '#fff3d6';
    x.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283,
        r = 118 + (i % 2) * 8;
      x.lineTo(180 + Math.cos(a) * r, 180 + Math.sin(a) * r);
    }
    x.closePath();
    x.fill();
    x.strokeStyle = '#d8b778';
    x.lineWidth = 7;
    x.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        r = 16 * Math.sqrt(i),
        px = 180 + Math.cos(a) * r,
        py = 180 + Math.sin(a) * r,
        t = i * 1.7;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + Math.cos(t) * 11, py + Math.sin(t) * 11);
      x.stroke();
    }
    x.strokeStyle = '#e4312b';
    x.lineWidth = 9;
    for (const [a, b, c, d] of [
      [334, 60, 366, 36],
      [350, 104, 390, 96],
      [288, 24, 300, -8],
    ]) {
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(c, Math.max(4, d));
      x.stroke();
    }
  },
};
