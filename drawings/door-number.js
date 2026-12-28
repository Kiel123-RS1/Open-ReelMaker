const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'door-number',
  title: 'Hotel door',
  about: 'A hotel room door with its number.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#7b4a2c';
    box(x, 86, 8, 228, 384, 8);
    x.fill();
    x.stroke();
    x.strokeStyle = '#5a321b';
    x.lineWidth = 8;
    x.strokeRect(116, 176, 168, 182);
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.fillStyle = '#f0c75a';
    box(x, 128, 50, 144, 86, 10);
    x.fill();
    x.stroke();
    x.fillStyle = INK;
    x.font = '66px "RubikBold"';
    x.textAlign = 'center';
    x.fillText('407', 200, 117);
    x.fillStyle = '#f0c75a';
    x.beginPath();
    x.arc(280, 236, 15, 0, 7);
    x.fill();
    x.stroke();
  },
};
