// Your own clips, edited: hard punch-ins, a two-line hook, big word-by-word captions and lower-third labels.
const HOT = '#ffe03a';
export default {
  name: 'footage',
  title: 'Your footage',
  about:
    'For real video: your clips fill the screen, with punch-in cuts, captions and labels on top. Add files to the media folder first.',
  goodFor: ['podcast', 'food', 'travel', 'talking head', 'vlogs', 'fitness', 'real estate', 'events'],
  shots: 'full', // story shots fill the page, because this look lays out its own words
  aka: ['my clips', 'footage', 'vlog'],
  voiceStyle: 'podcast',
  captionAt: { y: 1330, size: 0.95 },
  step: 30,
  music: 'none',
  alwaysCaption: true,
  needsMedia: true,
  sounds: { scene: 'none', number: 'thud', item: 'pop', total: 'pop', yes: 'pop' },
  draw(s, K) {
    const { x } = s,
      img = s.footage,
      c = s.scene.chunks.indexOf(s.scene.chunks.findLast((q, i) => s.real >= (i ? q.start - 0.05 : 0))),
      zoom = [1, 1.16, 1.05, 1.24][(c + s.i) % 4]; // a new framing with each phrase, held still in between
    if (img) K.cover(x, img, 0, 0, s.W, s.H, zoom);
    else {
      const col = ['#2d4a3e', '#5a2e2e', '#2b3a5c', '#5a4420'][s.i % 4],
        pic =
          s.scenes
            .slice(0, s.i + 1)
            .flatMap((z) => z.blocks)
            .findLast((b) => b.kind === 'picture')?.picture ?? '🎬';
      x.fillStyle = col;
      x.fillRect(0, 0, s.W, s.H);
      const z = 1300 * zoom;
      x.drawImage(
        s.keep('fb' + pic, () => K.halftone(K.pictogram(pic, 1000), { dot: 13, ink: [255, 244, 220], gamma: 0.6 })),
        540 - z / 2,
        860 - z / 2,
        z,
        z,
      );
      x.fillStyle = 'rgba(0,0,0,.25)';
      x.fillRect(0, 0, s.W, s.H);
    }
    x.drawImage(
      s.keep('fade', () => {
        const q = K.make(s.W, s.H),
          a = q.getContext('2d');
        for (const [y0, y1, v] of [
          [0, 620, 0.55],
          [1920, 1050, 0.72],
        ]) {
          const g = a.createLinearGradient(0, y0, 0, y1);
          g.addColorStop(0, `rgba(0,0,0,${v})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          a.fillStyle = g;
          a.fillRect(0, Math.min(y0, y1), s.W, Math.abs(y1 - y0));
        }
        return q;
      }),
      0,
      0,
    );
    const hook = s.i === 0 && s.blocks.find((b) => b.kind === 'big'),
      box = (f, bx, by, bg, col) => {
        f.lines.forEach((l, i) => {
          x.fillStyle = bg;
          x.beginPath();
          x.roundRect(bx - 22, by + i * f.leading - 6, l.width + 44, f.leading + 4, 12);
          x.fill();
        });
        K.drawText(x, f, bx, by, { base: 0.86, cb: (o) => (o.hot ? '#d9261c' : col) });
      };
    if (hook)
      box(K.fit(hook.text, { font: 'Archivo', w: 860, h: 300, max: 98, leading: 1.16, maxLines: 3 }), 90, 270, '#fff', '#111');
    else {
      let y = 270;
      for (const b of s.blocks) {
        if (s.t < b.at || ['photo', 'picture'].includes(b.kind)) continue;
        if (b.kind === 'big') continue;
        const num = b.kind === 'number',
          txt = b.n ? `${b.n}  ${b.text}` : b.amount ? `${b.text}  *${b.amount}*` : b.text,
          f = K.fit(txt, {
            font: num ? 'ArchivoNarrow' : 'Archivo',
            w: 840,
            h: num ? 260 : 150,
            max: num ? 250 : 66,
            leading: num ? 1 : 1.18,
            maxLines: num ? 1 : 2,
          });
        if (num) {
          K.shadow(x, 'rgba(0,0,0,.6)', 24, 0, 6);
          K.drawText(x, f, 86, y, { color: HOT });
          K.noShadow(x);
        } else box(f, 100, y, b.kind === 'no' ? '#1b1b1b' : b.kind === 'title' ? HOT : '#fff', b.kind === 'no' ? '#fff' : '#111');
        if (b.kind === 'no' && s.blocks.some((q) => q.kind === 'yes' && s.t >= q.at))
          f.lines.forEach((l, i) => {
            x.fillStyle = '#ff4b3e';
            x.fillRect(90, y + (i + 0.5) * f.leading - 5, l.width + 20, 10);
          });
        y += f.height + 30;
      }
    }
    K.drawCaption(s, {
      font: 'Archivo',
      y: 1360,
      w: 900,
      h: 260,
      lines: 2,
      max: 116,
      upper: true,
      color: '#fff',
      hot: HOT,
      reveal: true,
      outline: 'rgba(0,0,0,.9)',
      outlineWidth: 16,
      glow: 'rgba(0,0,0,.55)',
    });
  },
};
