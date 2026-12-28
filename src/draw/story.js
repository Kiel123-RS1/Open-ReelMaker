// Plays one story scene: builds the place, frames it, lets the people act, then adds light and weather.
import * as Kit from './kit.js';
import { drawBlocks, sticker } from './blocks.js';
import { pens, oval, box, tint } from './pens.js';
import { places, TIMES } from './places.js';
import { drawPerson, MOVE } from './people.js';
import { things } from './things.js';

const K = { ...Kit, sticker };
const X0 = -210,
  Y0 = -60,
  LW = 1500,
  LH = 2100;

// How each kind of shot sits: how close, where the face goes on the page (0 top, 1 bottom), and the slow move with it.
const SHOTS = {
  wide: { z: 1.2, push: 0.04, drift: 22 },
  medium: { z: 2.05, face: 0.4, push: 0.05, drift: 16 },
  close: { z: 3.1, face: 0.43, push: 0.08, drift: 8 },
  hands: { z: 2.5, face: 0.12, push: 0.05, drift: 6 },
  low: { z: 1.22, face: 0.3, push: 0.05, drift: 0 },
  high: { z: 1.12, face: 0.55, push: 0.03, drift: 0 },
};
const ease = (t) => t * t * (3 - 2 * t);

/* s: the stage. o: {
     pen          which pen, see pens.js and pens-more.js
     penOptions   passed on to the pen
     step         drawings per second for people (the camera moves on every frame unless `hold` is set)
     hold         true: the camera moves with the drawings too, like stop motion
     area         where on the page to play it: { x, y, w, h }. The whole page if left out
     light        false to leave the light alone, for pens that make their own
   } */
export function playShot(s, shot, o = {}) {
  const { x } = s,
    kind = o.pen ?? 'ink',
    place = places[shot.place] ?? places.street,
    time = TIMES[shot.time] ? shot.time : 'day',
    T = TIMES[time],
    step = o.step ?? 15,
    now = Math.floor(s.real * step + 1e-6) / step + (s.scene.start ?? 0),
    turn = Math.floor(now * step + 0.5) % (o.boil ?? 4);
  const wind = shot.weather === 'wind' ? 1 : shot.weather === 'rain' ? 0.35 : 0.1,
    opt = { turn, thread: s.keep('thread', threadCloth), ...o.penOptions },
    area = o.area ?? { x: 0, y: 0, w: K.W, h: K.H };
  // ---- who is where
  const cast = (shot.who ?? []).slice(0, 3),
    order = cast.length === 1 ? [cast[0].spot ?? shot.at ?? 'middle'] : [];
  const spots = cast.map((w, i) =>
    cast.length === 1
      ? order[0] === 'left'
        ? place.spots[0]
        : order[0] === 'right'
          ? place.spots[1]
          : (place.spots[0] + place.spots[1]) / 2
      : place.spots[i],
  );
  const main = Math.max(
    0,
    cast.findIndex((w) => w.main),
  );
  // ---- camera
  const f = SHOTS[shot.frame] ?? SHOTS.wide,
    rt = o.hold ? now - (s.scene.start ?? 0) : s.real,
    k = ease(K.clamp(rt / Math.max(1.2, s.d))),
    close = f.z > 2.2,
    lens =
      shot.frame === 'medium' ? [2.05, 1.38, 1.16][Math.max(0, cast.length - 1)] : f.z * (cast.length > 2 && !close ? 0.93 : 1), // two people need more room than one
    near = close && cast.length ? (0.95 / (cast[main].tall ?? 0.9)) ** 0.9 : 1, // a child needs a closer camera
    z = lens * near * (1 + f.push * (shot.move === 'out' ? 1 - k : k)),
    group = close || cast.length < 2 ? [main] : cast.map((_, i) => i),
    mean = (g) => group.reduce((a, i) => a + g(i), 0) / group.length,
    focusX = (f.face || cast.length > 2) && cast.length ? mean((i) => spots[i]) : 540,
    faceY =
      f.face && cast.length
        ? mean(
            (i) => place.floor - (cast[i].sits ? (place.seat ?? 200) + 285 * (cast[i].tall ?? 0.9) : 440 * (cast[i].tall ?? 0.9)),
          )
        : 0;
  const bump = place.rides && shot.move !== 'still' ? Math.sin(rt * 9.1) * 2.6 + Math.sin(rt * 14.7) * 1.7 : 0;
  const cx =
      focusX +
      (shot.move === 'left' ? 1 : shot.move === 'right' ? -1 : s.i % 2 ? 1 : -1) *
        f.drift *
        (k - 0.5) *
        (shot.move === 'left' || shot.move === 'right' ? 5 : 1.4),
    cy = faceY ? faceY + ((0.5 - f.face) * K.H) / (lens * near) : place.floor - 385;
  const view = (depth) => {
    // far layers move and grow less
    const zz = 1 + (z - 1) * (depth < 1 ? 0.35 + depth * 0.65 : depth),
      q = zz * Math.max(area.h / K.H, area.w / K.W);
    x.translate(area.x + area.w / 2, area.y + area.h / 2);
    x.scale(q, q);
    x.translate(-(540 + (cx - 540) * depth), -(1050 + (cy - 1050) * (depth < 1 ? 0.3 + depth * 0.7 : depth)) + bump * depth);
  };
  // ---- drawing one layer: still things are drawn once per wobble and kept
  const boil = ['sketch', 'clay', 'stitch', 'marker', 'chalkline', 'brush', 'watercolour'].includes(kind) && o.boil !== 1;
  const env = (ctx, r) => ({
    time,
    t: now,
    weather: shot.weather,
    wind,
    r,
    x: ctx,
    moving: shot.move !== 'still',
    sky() {
      const g = ctx.createLinearGradient(0, Y0, 0, 1300);
      if (kind === 'shadow') return;
      if (['sketch', 'marker', 'chalkline', 'brush', 'woodcut', 'neon'].includes(kind)) return;
      g.addColorStop(0, T.sky[0]);
      g.addColorStop(1, T.sky[1]);
      ctx.fillStyle = g;
      ctx.fillRect(X0, Y0, LW, LH);
    },
    hole(pen, wall, [a, b, w, h]) {
      // a wall with a window cut into it
      pen.shape(box(X0, Y0, LW, b - Y0), wall, { smooth: false, line: 0 });
      pen.shape(box(X0, b, a - X0, h), wall, { smooth: false, line: 0 });
      pen.shape(box(a + w, b, X0 + LW - a - w, h), wall, { smooth: false, line: 0 });
      pen.shape(box(X0, b + h, LW, 1420 - b - h), wall, { smooth: false, line: 0 });
    },
  });
  // in a shadow show the things further from the sheet are paler
  const leather = (depth) =>
      depth < 0.45
        ? ['#8a4322', '#ffcf80']
        : depth < 0.8
          ? ['#6a2c1a', '#f0a858']
          : depth > 1
            ? ['#1d0b12', '#5c2618']
            : ['#4a1d16', '#e2934a'],
    penOn = (ctx, depth, extra) =>
      pens[kind](ctx, { ...opt, ...(kind === 'shadow' && depth !== 'people' ? { leather: leather(depth) } : {}), ...extra });
  const drawn = kind === 'marker' ? (o.penOptions?.shown ?? Infinity) : Infinity;
  const still = (l, i) => {
    if (kind === 'marker' && drawn < 900) {
      x.save();
      view(l.depth);
      l.draw(penOn(x, l.depth), env(x, K.rng(shot.place + i)));
      x.restore();
      return;
    }
    const v = boil ? turn % 3 : 0,
      c = s.keep(`place/${kind}/${shot.place}/${time}/${i}/${v}`, () => {
        const q = K.make(LW, LH),
          g = q.getContext('2d');
        g.translate(-X0, -Y0);
        l.draw(penOn(g, l.depth, { turn: v }), env(g, K.rng(shot.place + i)));
        return q;
      });
    x.save();
    view(l.depth);
    x.drawImage(c, X0, Y0);
    x.restore();
  };
  const live = (l) => {
    x.save();
    view(l.depth);
    l.draw(penOn(x, l.depth), env(x, K.rng('live')));
    x.restore();
  };
  x.save();
  x.beginPath();
  x.rect(area.x, area.y, area.w, area.h);
  x.clip();
  o.ground?.(x, T, time);
  // ---- back to front
  const moving = place.live ?? [];
  place.layers.forEach((l, i) => {
    moving.filter((m) => m.under === i && !m.over).forEach(live);
    if (i && l.depth >= 0.8 && shot.weather === 'rain' && place.inside && i === 1) rain(x, now, area, T, kind, 1);
    still(l, i);
  });
  moving.filter((m) => !m.over && (m.under == null || m.under >= place.layers.length)).forEach(live);
  // ---- people
  const since = shot.then ? rt - (shot.thenAt ?? s.d * 0.45) : -1,
    held = Math.floor(since * step) / step,
    loud = s.scene.loud?.[Math.min(Math.floor(s.t * 30), (s.scene.loud?.length ?? 1) - 1)] ?? 0;
  // Nobody holds still while someone is talking about them: on each new phrase they glance, tilt or shift a little.
  const starts = s.scene.chunks?.map((c) => c.start) ?? [],
    nth = starts.findLastIndex((q) => q <= s.t),
    little = (i) => {
      const at = (n) => {
          const r = K.rng(`${s.seed}/${i}/${n}`);
          if (n < 0) return [0, 0, 0, 0, 0, 0];
          const busy = r();
          // eyes, tilt of the head, a small nod, weight on one foot, and a hand that lifts now and then
          return [(r() - 0.5) * 0.7, (r() - 0.5) * 0.2, r() * 12, (r() - 0.5) * 1.9, busy < 0.34 ? r() : 0, busy > 0.6 ? r() : 0];
        },
        a = at(nth - 1),
        b = at(nth),
        k = nth < 0 ? 0 : K.clamp((Math.floor((s.t - starts[nth]) * step) / step - i * 0.14) / 0.42),
        q = k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-5 * k) * Math.cos(k * 6);
      return a.map((v, j) => K.mix(v, b[j], q));
    };
  x.save();
  view(1);
  const pen = penOn(x, 'people');
  // other passengers on the bench, everywhere but beside the people in the story
  if (shot.crowd === 'yes' && place.seat && place.spots.length)
    [90, 215, 470, 770, 905, 1030]
      .filter((q) => spots.every((p) => Math.abs(p - q) > 165))
      .filter((q, i, all) => !i || q - all[i - 1] > 118)
      .forEach((q, i) => {
        x.save();
        x.translate(q, place.floor - bump * 0.6);
        const free = ['lola', 'student', 'woman', 'lolo', 'girl', 'father'].filter((n) => !cast.some((w) => w.name === n)),
          name = free[i % free.length];
        drawPerson(x, pen, {
          who: { name, feeling: i % 2 ? 'tired' : 'calm', doing: ['sits'], tall: 0.84 },
          t: now + i * 2.1,
          look: i % 2 ? -0.5 : 0.4,
          seat: place.seat,
          nod: place.rides ? Math.sin(now * 9.1 + i) * 0.012 : 0,
        });
        x.restore();
      });
  cast.forEach((w, i) => {
    const next = shot.then?.find((q) => q.name === w.name) ?? null,
      seated = (q) => q?.doing?.some((d) => d === 'sits' || d === 'drives'),
      sits = seated(w),
      walks = (q) => (q?.doing?.includes('runs') ? 300 : q?.doing?.includes('walks') ? 150 : 0),
      look = w.look ?? (cast.length > 1 ? (i === 0 ? 0.8 : -0.8) : shot.place === 'driver' ? -0.35 : i % 2 ? -0.4 : 0.4);
    const v0 = walks(w),
      v1 = next ? walks(next) : v0,
      after = Math.max(0, since - 0.12);
    // Someone who stops walking arrives on their spot as they stop. Someone who starts, starts slowly.
    const go = !next
      ? v0 * (rt - s.d / 2) * Math.sign(look)
      : v0 * Math.min(0, since) * Math.sign(look) +
        v1 * (after < 0.4 ? (after * after) / 0.8 : after - 0.2) * Math.sign(next.look ?? look);
    const calm = Math.max(w.speaks ? 0.3 : 1, 0) * (['proud', 'angry'].includes((since > 0 ? next : w)?.feeling) ? 0.35 : 1),
      [glance0, tilt, dip, shift, ...talk] = little(i),
      glance = glance0 * calm,
      free =
        !(since > 0 ? next : w)?.thing && !next?.thing && !w.doing?.some((d) => ['drives', 'holds', 'covers face'].includes(d)),
      facing = next && since > 0 ? (next.look ?? look) : look;
    const swap = next && since > 0 && next.thing !== w.thing,
      tall = w.tall ?? 0.9;
    let down = null;
    if (swap && w.thing) {
      // what they were holding is put down beside them, by hand, and stays there
      const q = ease(K.clamp(held / 0.42)),
        seat = sits ? (place.seat ?? 200) : 0,
        x1 = -Math.sign(facing || 1) * 172;
      down = [x1 * q, K.mix(-seat / tall - 90, -seat / tall + 4 - bottom(w.thing), q) - Math.sin(q * Math.PI) * 56];
    }
    x.save();
    x.translate(spots[i] + go, place.floor - bump * 0.6);
    if (!['shadow', 'marker', 'neon', 'woodcut'].includes(kind)) {
      x.fillStyle = 'rgba(48,20,44,.28)';
      x.beginPath();
      x.ellipse(0, sits ? 6 - (place.seat ?? 200) : 4, 118 * (w.tall ?? 0.9), 18, 0, 0, 7);
      x.fill();
    }
    if (kind === 'shadow') {
      // the rods that hold a puppet up
      x.strokeStyle = 'rgba(29,11,18,.75)';
      x.lineWidth = 6;
      for (const d of [-26, 34]) {
        x.beginPath();
        x.moveTo(d, -120);
        x.lineTo(d * 2.4 + Math.sin(now * 2 + d) * 6, 620);
        x.stroke();
      }
    }
    drawPerson(x, pen, {
      who: w,
      then: next,
      since: held,
      t: now,
      look:
        Math.abs(facing) > 0.05 ? Math.sign(facing) * Math.max(0.12, Math.min(1, Math.abs(facing) + glance * 0.5)) : glance * 0.1,
      eyes: glance,
      dip,
      fresh: swap && held < MOVE + 0.15 && !next.doing?.includes('holds'),
      carry: down && held < 0.75 ? [down[0] * 0.86, down[1] - 34, ease(K.clamp((0.75 - held) / 0.3))] : null,
      shift: walks(since > 0 ? next : w) ? 0 : shift,
      talk: free ? talk : [0, 0],
      seat: place.seat,
      wind: wind * (place.inside ? 0.2 : 1),
      nod: tilt + (place.rides ? Math.sin(now * 9.1 + i) * 0.008 : 0),
      says: w.speaks ? loud : 0,
      holding: (swap ? (held > 0.2 ? next.thing : null) : w.thing)
        ? (g, hx, hy, dir) => hold(s, g, pen, swap ? next.thing : w.thing, hx, hy, dir, kind)
        : null,
    });
    if (down) {
      x.scale(tall, tall);
      hold(s, x, pen, w.thing, down[0], down[1], 1, kind);
      x.scale(1 / tall, 1 / tall);
    }
    x.restore();
  });
  if (shot.thing && !cast.some((w) => w.thing))
    hold(
      s,
      x,
      pen,
      shot.thing,
      cast.length ? spots[main] + 190 : 540,
      place.floor - (cast.length ? 10 : 60),
      1,
      kind,
      cast.length ? 1.2 : 3.4,
    );
  x.restore();
  moving.filter((m) => m.over).forEach(live);
  // ---- weather and light
  if (shot.weather === 'rain' && !place.inside) rain(x, now, area, T, kind, 1);
  if (o.light !== false) light(s, x, T, time, place, view, now, area, shot);
  x.restore();
}

// How far a thing reaches below the hand that holds it, so it can be put down on its own bottom.
const bottoms = {};
function bottom(thing) {
  if (!things[thing]) return 34;
  if (bottoms[thing] == null) {
    let low = 0;
    const see = (pts) => pts.forEach((q) => (low = Math.max(low, q[1])));
    things[thing]({ shape: see, stroke: see, limb: see, mark: see }, 0, 0);
    bottoms[thing] = low;
  }
  return bottoms[thing];
}
function hold(s, x, pen, thing, hx, hy, side, kind, size = 1) {
  x.save();
  x.translate(hx, hy);
  x.scale(size, size);
  if (things[thing]) things[thing](pen, 0, 0);
  else {
    const z = 170,
      p = s.keep(`thing/${kind}/${thing}`, () => {
        const q = K.sticker(thing, z, null, kind === 'ink' ? '#3a1f30' : null);
        if (kind !== 'shadow') return q;
        const g = q.getContext('2d');
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = '#1d0b12';
        g.fillRect(0, 0, q.width, q.height);
        return q;
      });
    x.drawImage(p, -p.width / 2, -p.height * 0.8);
  }
  x.restore();
}
function rain(x, t, area, T, kind, much) {
  const r = K.rng('rain'),
    n = Math.round(170 * much),
    c =
      {
        shadow: 'rgba(255,214,140,.55)',
        sketch: 'rgba(56,52,63,.45)',
        marker: 'rgba(29,95,196,.5)',
        woodcut: '#171310',
        brush: 'rgba(27,26,31,.5)',
      }[kind] ?? 'rgba(232,244,248,.78)';
  x.save();
  x.strokeStyle = c;
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const deep = 0.4 + r() * 0.6,
      v = 1500 * deep,
      a = area.x + ((((r() * 1300 - t * v * 0.16) % 1300) + 1300) % 1300) - 100,
      b = area.y + ((r() * 2100 + t * v) % 2100) - 100;
    x.lineWidth = 2 + deep * 3;
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(a - 10 * deep, b + 62 * deep);
    x.stroke();
  }
  x.restore();
}
// Late sun, lamps and dust. The whole picture takes the colour of the hour, except where the lamp reaches.
function light(s, x, T, time, place, view, t, area, shot) {
  const [lx, ly, r] = place.lamp ?? [540, 500, 700],
    flick = 1 + Math.sin(t * 13) * 0.01 + Math.sin(t * 5.1) * 0.014,
    pool = (stops) => {
      const q = x.createRadialGradient(lx, ly, 10, lx, ly, r * 1.9 * flick);
      stops.forEach(([a, c]) => q.addColorStop(a, c));
      x.fillStyle = q;
      x.fillRect(-1200, -1200, 3600, 4400);
    };
  x.save();
  x.globalCompositeOperation = 'multiply';
  if (shot.weather === 'rain') {
    x.fillStyle = '#d3dce8';
    x.fillRect(area.x, area.y, area.w, area.h);
  }
  x.save();
  view(1);
  if (time === 'night')
    pool([
      [0, '#fff0cf'],
      [0.3, '#f3cfa4'],
      [0.62, '#a893ba'],
      [1, T.mul[0]],
    ]);
  else
    pool([
      [0, '#ffffff'],
      [0.4, T.mul[0]],
      [1, T.mul[1]],
    ]);
  x.globalCompositeOperation = 'screen';
  x.globalAlpha = T.glow * 0.3;
  pool([
    [0, T.light],
    [0.25, tint(T.light, -0.55)],
    [0.8, '#000000'],
  ]);
  x.restore();
  x.restore();
  // dust in the light
  x.save();
  const d = K.rng('dust' + s.i);
  for (let i = 0; i < 26; i++) {
    const deep = 0.4 + d() * 0.9,
      a = area.x + ((d() * area.w + Math.sin(t * 0.5 + i) * 34 * deep + t * 9 * deep) % area.w),
      b = area.y + ((((d() * area.h - t * 20 * deep) % area.h) + area.h) % area.h);
    x.globalAlpha = (0.25 + 0.3 * Math.sin(t * 1.3 + i * 2) ** 2) * T.glow;
    x.fillStyle = T.light;
    x.beginPath();
    x.arc(a, b, 1.8 + deep * 2.8, 0, 7);
    x.fill();
  }
  x.restore();
  // darker corners
  x.save();
  const v = x.createRadialGradient(
    area.x + area.w / 2,
    area.y + area.h * 0.45,
    area.h * 0.3,
    area.x + area.w / 2,
    area.y + area.h * 0.5,
    area.h * 0.72,
  );
  v.addColorStop(0, 'rgba(40,14,40,0)');
  v.addColorStop(1, time === 'night' ? 'rgba(24,10,44,.6)' : 'rgba(60,20,44,.34)');
  x.fillStyle = v;
  x.fillRect(area.x, area.y, area.w, area.h);
  x.restore();
}
// Slanted silk threads, laid over a flat colour to make it look sewn.
function threadCloth() {
  const c = K.make(1520, 2120),
    x = c.getContext('2d'),
    r = K.rng('thread');
  x.lineWidth = 3;
  for (let k = -2200; k < 1540; k += 6) {
    x.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.1 + r() * 0.24})` : `rgba(40,16,30,${0.08 + r() * 0.2})`;
    x.beginPath();
    x.moveTo(k, 2130);
    x.lineTo(k + 2200, -10);
    x.stroke();
  }
  return c;
}

// Draws a whole scene for a story look: a story shot full screen, or, for any other kind of scene,
// the words on a card in a quiet corner of the same world.
const REST = ['street', 'rooftop', 'store', 'field', 'shore'];
export function drawStory(s, o = {}, skin = {}) {
  const b = s.blocks.find((q) => q.kind === 'shot');
  if (b) return playShot(s, b.shot, o);
  const near = [...s.scenes.slice(0, s.i)].reverse().find((q) => q.type === 'shot')?.blocks[0].shot,
    lead = s.blocks.find((q) => ['number', 'yes', 'no', 'total'].includes(q.kind) && s.t >= q.at),
    who = near?.who[0]?.name ?? ['woman', 'boy', 'lola', 'man', 'girl'][s.i % 5];
  playShot(
    s,
    {
      place: near?.place ?? REST[(s.reel.title?.length ?? 0) % REST.length],
      time: near?.time ?? ['sunset', 'day', 'night'][(s.reel.title?.length ?? 0) % 3],
      weather: near?.weather,
      frame: 'wide',
      who: [
        {
          name: who,
          feeling: lead ? (lead.kind === 'no' ? 'worried' : 'happy') : 'calm',
          doing: [s.i % 2 ? 'points' : 'shrugs'],
          look: 0.7,
          tall: 0.9,
          spot: 'left',
        },
      ],
      move: 'still',
    },
    o,
  );
  const { x } = s,
    area = { x: 90, y: 215, w: 900, h: 570 };
  skin.card?.(x, area, s);
  if (!skin.card) {
    x.save();
    K.shadow(x, 'rgba(40,14,40,.4)', 30, 0, 14);
    x.fillStyle = '#fff3dc';
    x.beginPath();
    x.roundRect(area.x, area.y, area.w, area.h, 26);
    x.fill();
    K.noShadow(x);
    x.lineWidth = 9;
    x.strokeStyle = '#3a1f30';
    x.stroke();
    x.restore();
  }
  drawBlocks(
    s,
    { x: area.x + 50, y: area.y + 44, w: area.w - 100, h: area.h - 88 },
    {
      name: 'story',
      font: 'RubikBold',
      ink: '#3a1f30',
      hot: '#c4402f',
      title: '#2f7f79',
      small: '#2f7f79',
      amount: '#2f7f79',
      yes: '#2f7f79',
      max: 150,
      itemMax: 84,
      minorMax: 70,
      picture: (e, z) => K.sticker(e, z, null, '#3a1f30'),
      ...skin,
    },
  );
}
