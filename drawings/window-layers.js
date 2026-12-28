const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'window-layers',
  title: 'Plane window from the side',
  about: 'The three layers of an airplane window cut open. The middle one has the hole, with air going through.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    for (const [a, col] of [
      [70, '#8fcbec'],
      [178, '#c9e6f5'],
      [292, '#eef7fb'],
    ]) {
      x.fillStyle = col;
      box(x, a, 20, 38, 360, 10);
      x.fill();
      x.stroke();
    }
    x.clearRect(172, 268, 50, 34);
    x.beginPath();
    x.moveTo(178, 268);
    x.lineTo(216, 268);
    x.moveTo(178, 302);
    x.lineTo(216, 302);
    x.stroke(); // the hole
    x.strokeStyle = '#e4312b';
    x.fillStyle = '#e4312b';
    x.lineWidth = 12;
    x.beginPath();
    x.moveTo(272, 285);
    x.lineTo(146, 285);
    x.stroke();
    x.beginPath();
    x.moveTo(118, 285);
    x.lineTo(152, 264);
    x.lineTo(152, 306);
    x.fill();
    x.lineWidth = 9;
    for (const y of [80, 140, 200]) {
      x.beginPath();
      x.moveTo(160, y);
      x.lineTo(134, y);
      x.stroke();
      x.beginPath();
      x.moveTo(114, y);
      x.lineTo(138, y - 13);
      x.lineTo(138, y + 13);
      x.fill();
    }
  },
};
