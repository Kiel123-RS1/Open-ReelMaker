const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'frost-ring',
  title: 'Frost around the hole',
  about: 'The ring of frost that grows around the small hole in an airplane window.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#5d9fd0';
    x.beginPath();
    x.arc(200, 200, 180, 0, 7);
    x.fill();
    x.stroke();
    x.strokeStyle = '#fff';
    x.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      x.save();
      x.translate(200, 200);
      x.rotate((i / 10) * 6.283);
      const far = 118 + (i % 3) * 16;
      x.lineWidth = 9;
      x.beginPath();
      x.moveTo(44, 0);
      x.lineTo(far, 0);
      x.stroke();
      x.lineWidth = 6;
      for (const d of [62, 90]) {
        x.beginPath();
        x.moveTo(d + 13, -13);
        x.lineTo(d, 0);
        x.lineTo(d + 13, 13);
        x.stroke();
      }
      x.restore();
    }
    x.fillStyle = INK;
    x.beginPath();
    x.arc(200, 200, 22, 0, 7);
    x.fill();
  },
};
