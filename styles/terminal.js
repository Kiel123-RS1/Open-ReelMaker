// A glowing old monitor. Points are typed as commands and the answer prints back.
const G = '#7dffb0',
  D = '#2f9e66',
  A = '#ffd36b',
  R = '#ff7a6b';
export default {
  name: 'terminal',
  title: 'Old monitor',
  about: 'Typed commands on a curved green screen. For coders, and anyone explaining something nerdy.',
  goodFor: ['coding', 'tech', 'explainers', 'tips', 'gaming'],
  aka: ['coding', 'terminal', 'hacker'],
  voiceStyle: 'podcast',
  captionAt: { y: 1360, size: 0.64 },
  step: 24,
  music: 'hum',
  sounds: {
    scene: 'click',
    big: 'keys',
    item: 'keys',
    number: 'beep',
    title: 'keys',
    total: 'beep',
    row: 'keys',
    yes: 'keys',
    no: 'keys',
    small: 'keys',
    picture: 'beep',
  },
  draw(s, K) {
    const { x } = s,
      scr = s.keep('scr', () => K.make(s.W, s.H)),
      q = scr.getContext('2d');
    q.reset();
    q.fillStyle = '#06140d';
    q.fillRect(0, 0, s.W, s.H);
    let y = 330;
    const size = 60,
      F = (t, o = {}) => K.fit(t, { font: 'JetBrainsMono', w: 820, h: 420, max: size, leading: 1.28, ...o }),
      put = (f, col, px, chars = 9999, hot = A) => {
        let n = chars;
        K.drawText(q, f, px, y, {
          cb: (w, a, b) => {
            if (n <= 0) return false;
            const c = w.hot ? hot : col;
            if (n < w.text.length) {
              q.fillStyle = c;
              q.fillText([...w.text].slice(0, n).join(''), a, b);
              n = 0;
              return false;
            }
            n -= w.text.length + 1;
            return c;
          },
        });
        y += f.height;
      };
    const cmd =
      {
        hook: 'cat why.txt',
        sum: 'bc',
        number: 'count --all',
        list: 'ls -1 plan/',
        versus: 'git diff',
        line: 'echo',
        photo: 'open photo',
        end: 'exit',
      }[s.scene.type] ?? s.scene.type;
    q.font = '40px "JetBrainsMono"';
    q.fillStyle = D;
    q.fillText(`tty${s.i + 1}  ${String(s.i + 1).padStart(2, '0')}/${String(s.scenes.length).padStart(2, '0')}`, 130, 270);
    put(F(`$ ${cmd}`, { max: 52 }), D, 130, s.i ? s.beat(0) * 2 + 3 : 99);
    y += 34;
    for (const b of s.blocks) {
      const k = s.beat(b);
      if (k < 0) break;
      const ch = s.i === 0 && b.kind === 'big' ? 999 : (k + 1) * 2;
      if (b.kind === 'picture') {
        q.drawImage(
          s.keep('as' + b.picture, () => ascii(K, b.picture)),
          130,
          y,
        );
        y += 470;
      } else if (b.kind === 'photo') {
        const img = s.media[b.file]?.(s.real);
        if (img) {
          const c = K.make(820, 760);
          K.cover(c.getContext('2d'), img, 0, 0, 820, 760);
          q.drawImage(K.dither(c, { cell: 5, ink: G }), 130, y);
        }
        y += 790;
      } else if (b.kind === 'number') {
        put(F(b.text, { max: 230, maxLines: 1 }), A, 130, ch);
        y += 10;
      } else if (b.kind === 'big') {
        put(F(b.text, { max: 104, leading: 1.18 }), G, 130, ch);
        y += 24;
      } else if (b.kind === 'title') {
        put(F('# ' + b.text), D, 130, ch);
        y += 18;
      } else if (b.n) {
        put(F(`${b.n}. ${b.text}`, { max: 68 }), G, 130, ch);
        y += 20;
      } else if (b.amount) {
        const y0 = y;
        if (b.kind === 'total') {
          q.fillStyle = D;
          q.fillRect(130, y - 4, 820, 4);
          y += 18;
        }
        const y1 = y,
          col = b.kind === 'total' ? A : G;
        put(F(b.text, { w: 480, max: 60, maxLines: 1 }), col, 130, ch);
        y = y1;
        const f = F(b.amount, { w: 330, max: b.kind === 'total' ? 78 : 60, maxLines: 1 });
        if (k > 3) K.drawText(q, f, 130, y, { align: 'right', w: 820, color: col });
        y = Math.max(y1 + 100, y0 + 100);
      } else if (b.kind === 'no') {
        const yes = s.blocks.find((z) => z.kind === 'yes'),
          gone = yes && s.t >= yes.at,
          y0 = y;
        if (gone) {
          const f = F('- ' + b.text, { max: 84 });
          q.fillStyle = 'rgba(255,90,80,.22)';
          q.fillRect(110, y0 - 8, 860, f.height + 20);
        }
        put(F('- ' + b.text, { max: 84 }), gone ? R : G, 130, ch);
        y += 34;
      } else if (b.kind === 'yes') {
        const f = F('+ ' + b.text, { max: 84 });
        q.fillStyle = 'rgba(90,255,160,.18)';
        q.fillRect(110, y - 8, 860, f.height + 20);
        put(f, G, 130, ch);
        y += 30;
      } else {
        put(F('> ' + b.text), D, 130, ch, G);
        y += 20;
      }
    }
    if (Math.floor(s.real * 2.4) % 2 === 0) {
      q.fillStyle = G;
      q.fillRect(130, y + 8, 34, 58);
    }
    if (s.caption) {
      const real = s.x;
      s.x = q;
      K.drawCaption(s, { font: 'JetBrainsMono', y: 1395, max: 62, w: 820, color: D, hot: G });
      s.x = real;
    }
    // glow, scanlines, curved glass, plastic case
    x.fillStyle = '#c9bfa6';
    x.fillRect(0, 0, s.W, s.H);
    x.drawImage(
      s.keep('case', () => {
        const c = K.make(s.W, s.H),
          a = c.getContext('2d'),
          g = a.createLinearGradient(0, 0, s.W, s.H);
        g.addColorStop(0, '#d8cfb8');
        g.addColorStop(1, '#a89d84');
        a.fillStyle = g;
        a.fillRect(0, 0, s.W, s.H);
        a.drawImage(K.noise(s.W, s.H, 'case', { alpha: 26 }), 0, 0);
        a.fillStyle = '#5a5344';
        a.beginPath();
        a.roundRect(40, 150, 1000, 1360, 90);
        a.fill();
        a.fillStyle = '#8d836c';
        for (let i = 0; i < 9; i++) a.fillRect(80 + i * 46, 1620, 22, 180);
        a.fillStyle = '#3b372e';
        a.beginPath();
        a.roundRect(760, 1650, 220, 90, 14);
        a.fill();
        a.fillStyle = '#7dffb0';
        a.beginPath();
        a.arc(720, 1695, 12, 0, 7);
        a.fill();
        a.fillStyle = '#4a4437';
        a.font = '34px "JetBrainsMono"';
        a.fillText('ORM-14', 790, 1706);
        return c;
      }),
      0,
      0,
    );
    x.save();
    x.beginPath();
    x.moveTo(110, 190);
    x.quadraticCurveTo(540, 160, 970, 190);
    x.quadraticCurveTo(1030, 200, 1032, 260);
    x.quadraticCurveTo(1052, 830, 1032, 1400);
    x.quadraticCurveTo(1030, 1460, 970, 1470);
    x.quadraticCurveTo(540, 1500, 110, 1470);
    x.quadraticCurveTo(50, 1460, 48, 1400);
    x.quadraticCurveTo(28, 830, 48, 260);
    x.quadraticCurveTo(50, 200, 110, 190);
    x.clip();
    x.drawImage(scr, 0, 0);
    const sm = s.keep('glow', () => K.make(s.W / 6, s.H / 6)),
      g = sm.getContext('2d');
    g.reset();
    g.drawImage(scr, 0, 0, sm.width, sm.height);
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 0.55;
    x.filter = 'blur(9px)';
    x.drawImage(sm, 0, 0, s.W, s.H);
    x.filter = 'none';
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(0,0,0,.2)';
    for (let i = 160; i < 1500; i += 6) x.fillRect(0, i, s.W, 2.4);
    x.drawImage(
      s.keep('glass', () => {
        const c = K.make(s.W, s.H),
          a = c.getContext('2d'),
          v = a.createRadialGradient(540, 830, 420, 540, 830, 900);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(0,6,3,.8)');
        a.fillStyle = v;
        a.fillRect(0, 0, s.W, s.H);
        const h = a.createLinearGradient(100, 180, 420, 760);
        h.addColorStop(0, 'rgba(255,255,255,.14)');
        h.addColorStop(1, 'rgba(255,255,255,0)');
        a.fillStyle = h;
        a.beginPath();
        a.moveTo(60, 190);
        a.lineTo(640, 170);
        a.lineTo(300, 1100);
        a.lineTo(50, 1300);
        a.fill();
        return c;
      }),
      0,
      0,
    );
    x.restore();
  },
};
function ascii(K, e) {
  const n = 34,
    p = K.make(n, n),
    a = p.getContext('2d');
  a.imageSmoothingQuality = 'high';
  a.drawImage(K.pictogram(e, n * 6), 0, 0, n, n);
  const d = a.getImageData(0, 0, n, n).data,
    c = K.make(820, 460),
    x = c.getContext('2d');
  x.font = '21px "JetBrainsMono"';
  const S = ' .:-=+*#%@';
  let min = 1,
    max = 0;
  const l = [];
  for (let i = 0; i < n * n; i++) {
    const v = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
    l.push(v);
    if (d[i * 4 + 3] > 90) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      if (d[k * 4 + 3] < 90) continue;
      const v = (l[k] - min) / (max - min || 1);
      x.fillStyle = v > 0.6 ? G : D;
      x.fillText(S[2 + Math.floor(v * 7.99)], i * 13.4 + 170, 16 + j * 13.4);
    }
  return c;
}
