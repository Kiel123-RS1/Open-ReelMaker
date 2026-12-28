const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'phone-low',
  title: 'Phone about to die',
  about: 'A phone with a red battery at five percent.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#23262e';
    box(x, 100, 10, 200, 380, 34);
    x.fill();
    x.stroke();
    x.fillStyle = '#0c0e13';
    box(x, 116, 34, 168, 332, 16);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 9;
    box(x, 146, 150, 100, 56, 10);
    x.stroke();
    x.fillStyle = '#fff';
    x.fillRect(250, 166, 10, 24);
    x.fillStyle = '#ff4438';
    x.fillRect(156, 160, 14, 36);
    x.fillStyle = '#ff4438';
    x.font = '74px "RubikBold"';
    x.textAlign = 'center';
    x.fillText('5%', 200, 292);
  },
};
