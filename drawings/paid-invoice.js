const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'paid-invoice',
  title: 'Paid invoice',
  about: 'An invoice with a red PAID stamp.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(70, 10);
    x.lineTo(270, 10);
    x.lineTo(334, 74);
    x.lineTo(334, 390);
    x.lineTo(70, 390);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = '#dfe3ea';
    x.beginPath();
    x.moveTo(270, 10);
    x.lineTo(270, 74);
    x.lineTo(334, 74);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = '#b8bfca';
    for (const [y, w] of [
      [60, 130],
      [118, 210],
      [150, 180],
      [182, 210],
      [330, 120],
    ])
      x.fillRect(98, y, w, 14);
    x.save();
    x.translate(206, 262);
    x.rotate(-0.22);
    x.strokeStyle = '#d8232a';
    x.lineWidth = 13;
    box(x, -132, -54, 264, 108, 14);
    x.stroke();
    x.fillStyle = '#d8232a';
    x.font = '92px "RubikBold"';
    x.textAlign = 'center';
    x.fillText('PAID', 0, 34);
    x.restore();
  },
};
