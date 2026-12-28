// A phone chat. The hook is a message, the points arrive as replies, and the typing dots do the comic timing.
const ME = '#3d5afe',
  THEM = '#e9e7f2',
  INK = '#17161d';
export default {
  name: 'chat',
  title: 'Group chat',
  about: 'The story told as a message thread, with typing dots and reactions.',
  goodFor: ['comedy', 'storytelling', 'customer service', 'freelancing', 'dating'],
  shots: 'full', // story shots fill the page, because this look lays out its own words
  aka: ['chat', 'text messages', 'group chat'],
  voiceStyle: 'friend',
  captionAt: { y: 1690, size: 0.5 },
  step: 30,
  music: 'none',
  sounds: {
    scene: 'none',
    big: 'send',
    item: 'send',
    number: 'send',
    picture: 'send',
    no: 'send',
    yes: 'send',
    small: 'send',
    row: 'send',
    total: 'send',
    title: 'send',
  },
  bubbles(s, K) {
    // the whole thread, in order, with the time each bubble arrives
    return s.keep('thread', () =>
      s.scenes.flatMap((z) =>
        z.blocks
          .filter((b) => b.kind !== 'shot')
          .map((b) => {
            const me = z.i % 2 === 1 || b.kind === 'yes',
              at = z.start + b.at,
              w = 640;
            let f = null,
              h = 0,
              bw = 0;
            if (b.kind === 'picture') {
              h = 250;
              bw = 250;
            } else if (b.kind === 'photo') {
              h = 520;
              bw = 420;
            } else {
              const txt = b.amount ? `${b.text}: *${b.amount}*` : b.n ? `${b.n}. ${b.text}` : b.text,
                big = b.kind === 'number';
              f = K.fit(txt, { font: big ? 'RubikBold' : 'Inter', w, h: 300, max: big ? 120 : 56, leading: 1.22 });
              bw = Math.max(...f.lines.map((l) => l.width)) + 76;
              h = f.height + 46;
            }
            return { b, me, at, f, h, bw, first: b.i === 0, z };
          }),
      ),
    );
  },
  draw(s, K) {
    const { x } = s;
    x.fillStyle = '#f7f6fb';
    x.fillRect(0, 0, s.W, s.H);
    x.drawImage(
      s.keep('wall', () => {
        const c = K.make(s.W, s.H),
          q = c.getContext('2d');
        q.globalAlpha = 0.07;
        ['☕', '💸', '🎬', '🧾', '✈️', '🍜'].forEach((e, i) => {
          const p = K.pictogram(e, 110);
          for (let j = 0; j < 9; j++) q.drawImage(p, ((i * 190 + j * 97) % 1100) - 20, 230 + j * 190 + (i % 2) * 90);
        });
        return c;
      }),
      0,
      0,
    );
    const all = this.bubbles(s, K),
      now = all.filter((m) => s.time >= m.at - 0.001),
      next = all[now.length],
      typing = next && next.at - s.time < 0.55 && next.at - s.time > 0 && !next.me;
    let bottom = 1420;
    const rows = [];
    if (typing) {
      rows.push({ dots: true, h: 84, y: bottom - 84 });
      bottom -= 84 + 18;
    }
    const last = now.at(-1),
      age = last ? s.time - last.at : 9,
      push = age < 0.12 ? 1 - age / 0.12 : 0;
    bottom += push * (last.h + 18);
    for (let i = now.length - 1; i >= 0 && bottom > 150; i--) {
      const m = now[i];
      rows.push({ ...m, y: bottom - m.h, tail: !now[i + 1] || now[i + 1].me !== m.me });
      bottom -= m.h + (now[i - 1]?.me === m.me ? 10 : 34);
    }
    for (const m of rows) {
      const left = m.dots || !m.me,
        bx = left ? 128 : s.W - 56 - m.bw;
      if (m.dots) {
        x.fillStyle = THEM;
        x.beginPath();
        x.roundRect(128, m.y, 150, 84, 42);
        x.fill();
        for (let i = 0; i < 3; i++) {
          x.fillStyle = `rgba(80,78,100,${0.35 + 0.5 * Math.max(0, Math.sin(s.time * 12 - i))})`;
          x.beginPath();
          x.arc(166 + i * 37, m.y + 42, 11, 0, 7);
          x.fill();
        }
        this.face(s, K, 66, m.y + 42);
        continue;
      }
      const { b } = m;
      if (b.kind === 'picture')
        x.drawImage(
          s.keep('cp' + b.picture, () => K.pictogram(b.picture, 250)),
          left ? 128 : s.W - 306,
          m.y,
        );
      else if (b.kind === 'photo') {
        const img = s.media[b.file]?.(s.real);
        x.save();
        x.beginPath();
        x.roundRect(bx, m.y, m.bw, m.h, 40);
        x.clip();
        x.fillStyle = '#c9c6da';
        x.fillRect(bx, m.y, m.bw, m.h);
        if (img) K.cover(x, img, bx, m.y, m.bw, m.h);
        x.restore();
      } else {
        x.fillStyle = left ? THEM : ME;
        x.beginPath();
        x.roundRect(bx, m.y, m.bw, m.h, m.tail ? (left ? [44, 44, 44, 10] : [44, 44, 10, 44]) : 44);
        x.fill();
        const col = left ? INK : '#fff';
        K.drawText(x, m.f, bx + 38, m.y + 24, { base: 0.86, cb: (o) => (o.hot ? (left ? '#d92f4b' : '#ffe27a') : col) });
        const yes = b.kind === 'no' && m.z.blocks.find((q) => q.kind === 'yes');
        if (yes && s.time >= m.z.start + yes.at + 0.15) {
          const cx = left ? bx + m.bw - 10 : bx + 10;
          x.fillStyle = '#fff';
          K.shadow(x, 'rgba(0,0,0,.2)', 8, 0, 3);
          x.beginPath();
          x.arc(cx, m.y + m.h, 34, 0, 7);
          x.fill();
          K.noShadow(x);
          x.drawImage(
            s.keep('thumb', () => K.pictogram('👎', 52)),
            cx - 26,
            m.y + m.h - 26,
          );
        }
      }
      if (left && m.tail) this.face(s, K, 66, m.y + m.h - 36);
    }
    // the bar on top and the empty text box below
    x.fillStyle = 'rgba(255,255,255,.96)';
    x.fillRect(0, 0, s.W, 236);
    x.fillStyle = 'rgba(0,0,0,.1)';
    x.fillRect(0, 234, s.W, 2);
    this.face(s, K, 150, 160, 46);
    x.fillStyle = INK;
    x.font = '44px "RubikBold"';
    x.fillText(s.reel.chatName || 'The group chat', 220, 158);
    x.fillStyle = '#7a7890';
    x.font = '30px "Inter"';
    x.fillText(typing ? 'typing...' : 'online', 220, 200);
    x.strokeStyle = ME;
    x.lineWidth = 8;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(62, 134);
    x.lineTo(38, 160);
    x.lineTo(62, 186);
    x.stroke();
    x.fillStyle = '#fff';
    x.fillRect(0, 1452, s.W, 500);
    x.fillStyle = '#efedf6';
    x.beginPath();
    x.roundRect(56, 1482, 850, 92, 46);
    x.fill();
    x.fillStyle = ME;
    x.beginPath();
    x.arc(978, 1528, 46, 0, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(962, 1506);
    x.lineTo(1004, 1528);
    x.lineTo(962, 1550);
    x.closePath();
    x.fill();
    x.save();
    x.beginPath();
    x.rect(80, 1482, 800, 92);
    x.clip();
    K.drawCaption(s, { font: 'Inter', y: 1530, max: 50, h: 60, w: 780, x: 480, color: '#8a88a0', hot: INK });
    x.restore();
  },
  face(s, K, cx, cy, r = 38) {
    const { x } = s;
    x.save();
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.fillStyle = '#ffcf5c';
    x.fill();
    x.clip();
    s.actor(s.cast[2] ?? s.cast[0], { x: cx, y: cy + r * 0.95, size: r * 1.75, talk: false, line: 16, arm: 'none' });
    x.restore();
  },
};
