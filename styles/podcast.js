// Two characters at the mics in a dim studio. The camera cuts between them the way a real podcast edit does.
const WARM = '#ffb25a';
export default {
  name: 'podcast',
  title: 'Podcast booth',
  about: 'A two-host podcast with drawn characters. Lines take turns, big captions, warm light.',
  goodFor: ['podcast', 'opinions', 'interviews', 'comedy', 'storytelling'],
  aka: ['podcast', 'interview'],
  voiceStyle: 'podcast',
  captionAt: { y: 1440, size: 0.85 },
  step: 15,
  music: 'none',
  host: true,
  alwaysCaption: true,
  turns: true,
  sounds: { scene: 'none', number: 'thud', item: 'pop', total: 'pop' },

  draw(s, K) {
    const { x } = s,
      side = s.i % 2,
      wide = (s.i === 0 && s.t < 1.1) || (s.last && s.t > s.d - 1.4),
      react = !wide && s.d > 3.4 && s.t > s.d * 0.52 && s.t < s.d * 0.52 + 0.9;
    this.room(s, K, wide ? 0 : side ? 1 : 2);
    const who = [s.cast[0], s.cast[1] ?? s.cast[0]],
      main = s.blocks.filter((b) => s.t >= b.at).at(-1);
    const mood =
      main?.kind === 'number' ? 'shock' : main?.kind === 'no' ? 'doubt' : s.last ? 'happy' : s.i % 3 === 2 ? 'happy' : 'flat';
    if (wide) {
      s.actor(who[0], {
        x: 270,
        y: 1180,
        size: 330,
        headphones: true,
        look: [0.8, 0],
        talk: !side,
        arm: 'none',
        mood: side ? 'flat' : mood,
      });
      s.actor(who[1], {
        x: 810,
        y: 1180,
        size: 330,
        headphones: true,
        look: [-0.8, 0],
        talk: !!side,
        arm: 'none',
        mood: side ? mood : 'doubt',
      });
      this.table(s, K);
      this.mic(x, 380, 1240, 0.62, 1);
      this.mic(x, 700, 1240, 0.62, -1);
    } else {
      const me = react ? 1 - side : side,
        dir = me ? -1 : 1,
        nod = react ? Math.sin(s.t * 9) * 8 : (s.scene.loud[Math.floor(s.t * 30)] ?? 0) * 9;
      s.actor(who[me], {
        x: me ? 610 : 470,
        y: 1190 - nod,
        size: react ? 560 : 640,
        headphones: true,
        look: [dir * 0.55, react ? 0.1 : -0.05],
        talk: !react,
        mood: react ? (main?.kind === 'number' ? 'shock' : 'doubt') : mood,
        arm: !react && s.i % 3 === 1 ? 'shrug' : 'none',
        tilt: dir * (react ? 0.07 : -0.02),
        shirt: me ? '#d9862b' : '#33507e',
        line: 11,
      });
      this.mic(x, me ? 330 : 750, 1330, 1.15, me ? 1 : -1);
    }
    x.drawImage(
      s.keep('dim', () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d'),
          g = q.createRadialGradient(540, 820, 380, 540, 900, 1250);
        g.addColorStop(0, 'rgba(18,8,4,0)');
        g.addColorStop(1, 'rgba(10,4,6,.86)');
        q.fillStyle = g;
        q.fillRect(0, 0, s.W, s.H);
        const b = q.createLinearGradient(0, 1250, 0, 1920);
        b.addColorStop(0, 'rgba(10,4,6,0)');
        b.addColorStop(0.55, 'rgba(10,4,6,.9)');
        q.fillStyle = b;
        q.fillRect(0, 1250, s.W, 700);
        return c;
      }),
      0,
      0,
    );
    this.notes(s, K);
    const c = s.caption;
    if (c) {
      const f = K.fit(c.words.map((w) => w.text).join(' '), {
          font: 'RubikBold',
          w: 920,
          h: 210,
          max: 104,
          maxLines: 2,
          leading: 1.06,
        }),
        y = 1440 - f.height / 2;
      K.shadow(x, 'rgba(0,0,0,.8)', 26, 0, 6);
      K.drawText(x, f, 80, y, {
        align: 'center',
        w: 920,
        cb: (o) => (s.real < c.words[o.i].start - 0.06 ? false : c.words[o.i] === s.wordNow ? WARM : '#fff'),
      });
      K.noShadow(x);
    }
  },

  // numbers, lists and pictures show up as a small card over the shoulder, like an editor would add
  notes(s, K) {
    const { x } = s,
      g = s.blocks.filter(
        (b) =>
          ['number', 'item', 'row', 'total', 'title', 'picture', 'no', 'yes', 'photo'].includes(b.kind) ||
          (s.i === 0 && b.kind === 'big'),
      );
    if (!g.length || s.t < g[0].at) return;
    const seen = g.filter((b) => s.t >= b.at),
      box = { x: 90, y: 225, w: 900, h: 0 },
      F = (t, w, h, o) => K.fit(t, { font: 'Rubik', w, h, max: 74, leading: 1.1, ...o });
    if (s.i === 0) {
      const f = K.fit(s.blocks.find((b) => b.kind === 'big').text, {
        font: 'RubikBold',
        w: 880,
        h: 260,
        max: 112,
        maxLines: 2,
        leading: 1.02,
      });
      K.shadow(x, 'rgba(0,0,0,.7)', 24, 0, 6);
      K.drawText(x, f, 100, 235, { align: 'center', w: 880, cb: (o) => (o.hot ? WARM : '#fff') });
      K.noShadow(x);
      return;
    }
    if (seen.every((b) => b.kind === 'picture')) {
      const side = s.i % 2 ? 90 : 760; // on the side the speaker isn't
      x.fillStyle = 'rgba(22,14,14,.88)';
      x.beginPath();
      x.roundRect(side, 235, 230, 230, 34);
      x.fill();
      x.drawImage(
        s.keep('pp' + seen[0].picture, () => K.pictogram(seen[0].picture, 190)),
        side + 20,
        255,
      );
      return;
    }
    const hs = g.map((b) => (b.kind === 'number' ? 190 : b.kind === 'picture' ? 250 : b.kind === 'photo' ? 520 : 96));
    box.h = seen.reduce((a, b) => a + hs[g.indexOf(b)], 0) + 40;
    x.fillStyle = 'rgba(22,14,14,.88)';
    x.beginPath();
    x.roundRect(box.x, box.y, box.w, box.h, 26);
    x.fill();
    x.fillStyle = WARM;
    x.beginPath();
    x.roundRect(box.x, box.y, 12, box.h, 6);
    x.fill();
    let y = box.y + 20;
    for (const b of seen) {
      const h = hs[g.indexOf(b)],
        cx = box.x + 50,
        w = box.w - 100;
      if (b.kind === 'picture')
        x.drawImage(
          s.keep('pp' + b.picture, () => K.pictogram(b.picture, 230)),
          box.x + box.w / 2 - 115,
          y + 10,
        );
      else if (b.kind === 'photo') {
        const img = s.media[b.file]?.(s.t);
        if (img) K.cover(x, img, cx - 10, y, w + 20, h - 10);
      } else {
        const num = b.kind === 'number',
          f = num
            ? K.fit(b.text, { font: 'RubikBold', w, h: 180, max: 190, maxLines: 1 })
            : F((b.n ? b.n + '. ' : '') + b.text, w * (b.amount ? 0.56 : 1), 84, {
                maxLines: 1,
                font: b.kind === 'title' || b.kind === 'total' ? 'RubikBold' : 'Rubik',
              });
        const col = num || b.kind === 'title' || b.kind === 'total' || b.kind === 'yes' ? WARM : '#fff';
        K.drawText(x, f, cx, y + (h - f.height) / 2, {
          align: num ? 'center' : 'left',
          w,
          color: col,
          cb: (o) => (o.hot ? WARM : col),
        });
        if (b.amount) {
          const a = F(b.amount, w * 0.4, 84, { font: 'RubikBold', maxLines: 1 });
          K.drawText(x, a, cx, y + (h - a.height) / 2, { align: 'right', w, color: col });
        }
        if (b.kind === 'no' && seen.some((q) => q.kind === 'yes')) {
          x.fillStyle = '#ff5a4a';
          x.fillRect(cx - 8, y + h / 2 - 4, f.lines[0].width + 16, 9);
        }
      }
      y += h;
    }
  },

  room(s, K, view) {
    const sign = s.i > 0; // the opening line sits where the sign is
    s.x.drawImage(
      s.keep('room' + view + sign, () => {
        const c = K.make(s.W, s.H),
          x = c.getContext('2d'),
          r = K.rng('room'),
          z = view ? 1.5 : 1;
        x.fillStyle = '#4b2a22';
        x.fillRect(0, 0, s.W, s.H);
        x.save();
        if (view) {
          x.translate(view === 1 ? -420 : -60, -160);
          x.scale(z, z);
        }
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 12; j++) {
            const a = i * 104,
              b = 180 + j * 104;
            x.fillStyle = (i + j) % 2 ? '#5b352a' : '#3d211b';
            x.fillRect(a, b, 104, 104);
            x.strokeStyle = 'rgba(0,0,0,.25)';
            x.lineWidth = 3;
            for (let k = 0; k < 4; k++) {
              x.beginPath();
              (i + j) % 2
                ? (x.moveTo(a + 14 + k * 26, b + 6), x.lineTo(a + 14 + k * 26, b + 98))
                : (x.moveTo(a + 6, b + 14 + k * 26), x.lineTo(a + 98, b + 14 + k * 26));
              x.stroke();
            }
          } // foam tiles
        x.fillStyle = '#2a1511';
        x.fillRect(0, 560, s.W, 26);
        const cols = ['#d9862b', '#33507e', '#a33b2f', '#e8d3a8', '#3f7d5a'];
        for (let i = 0, a = 30; a < 1050; i++) {
          const w = 26 + r() * 34,
            h = 90 + r() * 90;
          if (r() > 0.14) {
            x.fillStyle = cols[i % 5];
            x.fillRect(a, 560 - h, w, h);
            x.fillStyle = 'rgba(0,0,0,.2)';
            x.fillRect(a + w - 6, 560 - h, 6, h);
          }
          a += w + 3;
        }
        const g = x.createRadialGradient(860, 330, 10, 860, 330, 520);
        g.addColorStop(0, 'rgba(255,190,96,.8)');
        g.addColorStop(0.2, 'rgba(255,160,70,.35)');
        g.addColorStop(1, 'rgba(255,160,70,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 1080, 1000);
        x.fillStyle = '#ffe7b8';
        x.beginPath();
        x.moveTo(810, 380);
        x.lineTo(840, 290);
        x.lineTo(880, 290);
        x.lineTo(910, 380);
        x.fill();
        if (sign) {
          x.fillStyle = '#1b0d0b';
          x.beginPath();
          x.roundRect(120, 300, 250, 92, 14);
          x.fill();
          K.shadow(x, '#ff3b2e', 30, 0, 0);
          x.fillStyle = '#ff6a57';
          x.font = '52px "RubikBold"';
          x.fillText('ON AIR', 146, 365);
        }
        K.noShadow(x);
        x.restore();
        if (view) {
          const b = K.make(s.W / 6, s.H / 6),
            q = b.getContext('2d');
          q.drawImage(c, 0, 0, b.width, b.height);
          x.filter = 'blur(7px)';
          x.drawImage(b, -10, -10, s.W + 20, s.H + 20);
          x.filter = 'none';
        } // out of focus behind a close-up
        return c;
      }),
      0,
      0,
    );
  },
  table(s, K) {
    const { x } = s;
    x.fillStyle = '#7a4a2b';
    x.fillRect(0, 1370, s.W, 560);
    x.fillStyle = '#93603a';
    x.fillRect(0, 1370, s.W, 22);
  },
  mic(x, px, py, k, dir) {
    x.save();
    x.translate(px, py);
    x.scale(k * dir, k);
    x.lineCap = 'round';
    for (const [c, w] of [
      ['#0d0a0c', 30],
      ['#3b363c', 16],
    ]) {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(330, 420);
      x.lineTo(210, 60);
      x.lineTo(40, 0);
      x.stroke();
    }
    x.rotate(-0.25);
    x.fillStyle = '#17131a';
    x.strokeStyle = '#0a080a';
    x.lineWidth = 9;
    x.beginPath();
    x.roundRect(-104, -58, 176, 116, 56);
    x.fill();
    x.stroke();
    x.fillStyle = '#2b2530';
    x.beginPath();
    x.roundRect(-104, -58, 96, 116, 56);
    x.fill();
    x.stroke();
    x.fillStyle = 'rgba(255,190,110,.35)';
    x.beginPath();
    x.roundRect(-80, -42, 60, 14, 7);
    x.fill();
    x.fillStyle = '#e8432e';
    x.beginPath();
    x.arc(38, 0, 8, 0, 7);
    x.fill();
    x.restore();
  },
};
