const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'street-sign',
  title: 'Street sign',
  about: 'Two street signs on a pole at a corner.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#8d949c';
    x.fillRect(188, 40, 24, 356);
    x.strokeRect(188, 40, 24, 356);
    x.fillStyle = '#1f7a4d';
    box(x, 30, 62, 300, 78, 10);
    x.fill();
    x.stroke();
    x.fillStyle = '#2f63b8';
    box(x, 92, 162, 288, 78, 10);
    x.fill();
    x.stroke();
    x.fillStyle = '#fff';
    x.font = '46px "RubikBold"';
    x.textAlign = 'center';
    x.fillText('SMALL ST', 180, 118);
    x.fillText('SAME ST', 236, 218);
  },
};
