// Fashion-magazine restraint: one serif, one accent, a lot of air, and hard cuts between pages.
const PAGES = [
  ['#efe9e1', '#1c1816', '#b4402c'],
  ['#2b1d1a', '#f3e6d6', '#e79a6d'],
  ['#d9c3b0', '#2b1d1a', '#8a2f22'],
  ['#e9ece6', '#1f2a24', '#3f6b4f'],
];
export default {
  name: 'editorial',
  title: 'Magazine',
  about: 'Quiet, expensive-looking pages with one big serif. For beauty, fashion, brands and slow storytelling.',
  goodFor: ['beauty', 'fashion', 'skincare', 'jewelry', 'brands', 'wellness', 'weddings'],
  aka: ['magazine', 'editorial', 'fashion'],
  voiceStyle: 'calm',
  captionAt: { y: 1420, size: 0.72 },
  step: 30,
  music: 'piano',
  sounds: { scene: 'page', number: 'none', item: 'tick', picture: 'none', total: 'tick', yes: 'tick' },
  draw(s, K) {
    const { x } = s,
      [bg, ink, hot] = PAGES[s.i % 4],
      right = s.i % 2;
    x.fillStyle = bg;
    x.fillRect(0, 0, s.W, s.H);
    K.camera(s, null, 1.05);
    const img = s.footage;
    if (img && !s.blocks.some((b) => b.kind === 'photo')) {
      K.cover(x, img, 0, 0, s.W, s.H);
      x.fillStyle = 'rgba(20,12,8,.38)';
      x.fillRect(0, 0, s.W, s.H);
    }
    const col = img ? '#fff' : ink,
      ac = img ? '#ffd9b8' : hot;
    x.drawImage(
      s.keep('grain', () => K.noise(s.W, s.H, 'ed', { alpha: 16 })),
      0,
      0,
    );
    x.fillStyle = col;
    x.fillRect(80, 236, 920, 2);
    x.font = '30px "Inter"';
    x.fillText(s.handle || (s.reel.title ?? ''), 80, 218);
    x.textAlign = 'right';
    x.fillText(`${s.i + 1} / ${s.scenes.length}`, 1000, 218);
    x.textAlign = 'left';
    const pic = s.blocks.find((b) => b.kind === 'picture'),
      rest = s.blocks.filter((b) => b !== pic);
    if (pic) {
      // one object, very large, cropped by the page edge, on a disc of the accent colour
      const z = 760,
        p = s.keep('ed' + pic.picture + s.i, () =>
          K.halftone(K.pictogram(pic.picture, z), {
            dot: 5,
            ink: s.i % 4 === 1 ? [243, 230, 214] : [28, 24, 22],
            gamma: 0.8,
            angle: 0.3,
          }),
        );
      x.fillStyle = ac;
      x.globalAlpha = 0.9;
      x.beginPath();
      x.arc(right ? 250 : 830, 950, 320, 0, 7);
      x.fill();
      x.globalAlpha = 1;
      x.drawImage(p, right ? -130 : 450, 555);
    }
    const skin = {
      name: 'ed',
      font: 'Gloock',
      titleFont: 'SerifItalic',
      numberFont: 'Gloock',
      ink: col,
      hot: ac,
      title: ac,
      number: col,
      small: col,
      amount: ac,
      yes: col,
      no: col,
      align: 'left',
      max: 176,
      itemMax: 92,
      minorMax: 66,
      numberMax: 330,
      leading: 1.02,
      enter: 'write',
      perBeat: 0.34,
      room: { small: 0.7 },
      bullet: (g, n, cx, cy, r) => {
        g.fillStyle = ac;
        g.font = `${r * 1.5}px "SerifItalic"`;
        g.fillText(n, cx - r, cy + r * 0.5);
      },
      strike: (g, a, y, w) => {
        g.fillStyle = ac;
        g.fillRect(a - 8, y - 2, w + 16, 5);
      },
      rule: (g, a, y, w) => {
        g.fillStyle = col;
        g.fillRect(a, y, w, 2);
      },
    };
    K.drawBlocks(
      s,
      pic ? { x: 80, y: 290, w: right ? 920 : 860, h: 420 } : { x: 80, y: 300, w: 920, h: 940 },
      { ...skin, max: pic ? 150 : 200 },
      rest,
    );
    x.restore();
    K.drawCaption(s, { font: 'SerifItalic', y: 1420, max: 78, color: col, hot: ac, glow: img ? 'rgba(0,0,0,.6)' : null });
  },
};
