const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'many-finals',
  title: 'Files called final',
  about: 'A list of files that are all called final.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    x.fillStyle = '#fff';
    box(x, 14, 24, 372, 352, 20);
    x.fill();
    x.stroke();
    x.fillStyle = '#dfe3ea';
    box(x, 14, 24, 372, 54, 20);
    x.fill();
    x.stroke();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(46 + i * 30, 51, 9, 0, 7);
      x.fill();
    });
    ['final', 'final_final', 'final_REAL', 'final_v2_ok'].forEach((t, i) => {
      const y = 96 + i * 68;
      x.fillStyle = ['#ffd15c', '#9ad1ff', '#ffb3a7', '#b9e6a5'][i];
      x.fillRect(38, y, 38, 48);
      x.lineWidth = 6;
      x.strokeRect(38, y, 38, 48);
      x.fillStyle = INK;
      x.font = '42px "Rubik"';
      x.fillText(t, 94, y + 39);
    });
  },
};
