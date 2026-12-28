const INK = '#1f1a17';
const box = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};

export default {
  name: 'plane-window',
  title: 'Plane window with the hole',
  about: 'The window next to an airplane seat, seen from the inside, with the small hole near the bottom.',
  // Drawn on a 400 by 400 square. Every look then turns it into its own kind of print, chalk or pixels.
  draw(x) {
    x.strokeStyle = INK;
    x.lineWidth = 9;
    x.lineJoin = 'round';
    // the wall panel, the frame, the sky
    x.fillStyle = '#e9e6df';
    box(x, 60, 10, 280, 380, 120);
    x.fill();
    x.stroke();
    x.fillStyle = '#cfcabf';
    box(x, 92, 42, 216, 316, 96);
    x.fill();
    x.stroke();
    x.save();
    box(x, 116, 66, 168, 268, 76);
    x.clip();
    x.fillStyle = '#6fb7e6';
    x.fillRect(0, 0, 400, 400);
    x.fillStyle = '#fff';
    for (const [a, b, r] of [
      [140, 250, 34],
      [180, 238, 44],
      [226, 252, 38],
      [262, 268, 30],
    ]) {
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
    }
    x.fillRect(100, 262, 200, 90);
    x.fillStyle = '#c9d3dc';
    x.beginPath();
    x.moveTo(100, 200);
    x.lineTo(240, 150);
    x.lineTo(262, 158);
    x.lineTo(150, 226);
    x.fill();
    x.stroke();
    x.restore();
    box(x, 116, 66, 168, 268, 76);
    x.stroke();
    // the hole, circled
    x.fillStyle = INK;
    x.beginPath();
    x.arc(200, 302, 9, 0, 7);
    x.fill();
    x.strokeStyle = '#e4312b';
    x.lineWidth = 11;
    x.beginPath();
    x.arc(200, 302, 32, 0.4, 6.5);
    x.stroke();
  },
};
