// The people in story scenes: who they are, how they stand, what they feel, and how they get from one to the other.
// A person is drawn with the feet at 0,0. A grown-up is about 640 tall.
import { oval, box } from './pens.js';
import { clamp, mix } from './maths.js';

const SKIN = ['#c68a5c', '#a86d46', '#dba67a', '#8b5839'],
  HAIR = '#33222b';
// hair: one of the shapes below. tall: 1 is a grown-up.
export const people = {
  boy: { about: 'a boy of about ten', tall: 0.74, skin: 1, hair: 'mop', top: '#e8673c', legs: '#35506b', stripe: '#ffd9a0' },
  girl: {
    about: 'a girl of about ten',
    tall: 0.72,
    skin: 0,
    hair: 'bob',
    top: '#3f9c8c',
    legs: '#8c3b52',
    skirt: true,
    dots: '#f6e3b8',
  },
  man: {
    about: 'a young man, an older brother, a friend',
    tall: 0.98,
    skin: 1,
    hair: 'short',
    top: '#4a6fa5',
    legs: '#3b3440',
    open: '#f1e6d2',
  },
  woman: {
    about: 'a young woman, an older sister, a friend',
    tall: 0.93,
    skin: 2,
    hair: 'long',
    top: '#d9a02f',
    legs: '#4c4a78',
  },
  mother: {
    about: 'a mother in a house dress',
    tall: 0.92,
    skin: 0,
    hair: 'bun',
    top: '#b8506a',
    legs: '#b8506a',
    skirt: true,
    dots: '#f3c9b0',
  },
  father: {
    about: 'a father, a bit round, with a moustache',
    tall: 0.98,
    skin: 3,
    hair: 'thin',
    top: '#6f8f56',
    legs: '#4a4038',
    wide: 1.2,
    moustache: true,
  },
  lola: {
    about: 'a grandmother',
    tall: 0.8,
    skin: 0,
    hair: 'bun',
    grey: true,
    top: '#7c6bb0',
    legs: '#7c6bb0',
    skirt: true,
    dots: '#e6dcf5',
    glasses: true,
  },
  lolo: {
    about: 'a grandfather',
    tall: 0.88,
    skin: 3,
    hair: 'thin',
    grey: true,
    top: '#e9dfc8',
    legs: '#6d5b4b',
    moustache: true,
  },
  driver: {
    about: 'a driver with a towel on his shoulder and a cap',
    tall: 0.98,
    skin: 3,
    hair: 'cap',
    cap: '#2f7f79',
    top: '#d8c9a4',
    legs: '#4a4038',
    wide: 1.12,
    towel: '#f3efe6',
    moustache: true,
  },
  worker: {
    about: 'someone in work clothes with a helmet',
    tall: 0.97,
    skin: 1,
    hair: 'cap',
    cap: '#eab02c',
    top: '#e07b34',
    legs: '#35506b',
  },
  student: {
    about: 'a student in a uniform with a bag',
    tall: 0.86,
    skin: 2,
    hair: 'bob',
    top: '#f3efe6',
    legs: '#35506b',
    bag: '#c14a4a',
    tie: '#c14a4a',
  },
};
export const FEELINGS = {
  calm: {},
  happy: { smile: 1, brow: 0.2, lid: 0.12 },
  laughing: { smile: 1, open: 0.8, brow: 0.5, lid: 1, arc: 1 },
  proud: { smile: 0.9, brow: 0.4, lid: 0.08, chin: -0.12 },
  sad: { smile: -0.8, sad: 1.25, lid: 0.14, chin: 0.14, slump: 0.6 },
  crying: { smile: -1, sad: 1.25, lid: 0.3, tears: 1, chin: 0.14, slump: 0.8, open: 0.14 },
  worried: { smile: -0.45, sad: 0.8, brow: 0.3 },
  angry: { smile: -0.8, sad: -1, lid: 0.2 },
  surprised: { open: 0.62, brow: 1, wide: 1, smile: 0 },
  tired: { smile: -0.2, lid: 0.62, slump: 0.8, chin: 0.2 },
  shy: { smile: 0.5, lid: 0.3, chin: 0.18, blush: 1 },
};
// Hands are measured from the middle of the chest: [across, down]. Feet from between the hips.
const REST = { L: [-112, 150], R: [112, 150], fL: [-42, 0], fR: [42, 0], sit: 0, lean: 0 };
export const ACTIONS = {
  stands: {},
  sits: { sit: 1, L: [-80, 146], R: [80, 146] },
  walks: { walk: 1 },
  runs: { walk: 1.7, lean: 0.14 },
  waves: { R: [160, -150], wave: 1 },
  offers: { R: [205, 34], lean: 0.05 },
  holds: { L: [-44, 78], R: [44, 78] },
  hugs: { L: [-20, 40], R: [214, 20], lean: 0.1 },
  points: { R: [218, -34] },
  reaches: { R: [200, -110], lean: 0.08 },
  'covers face': { L: [-45, -110], R: [45, -104], chin: 0.16, lid: 1, cover: 1 },
  shrugs: { L: [-190, 40], R: [190, 40], up: 1 },
  'looks up': { chin: -0.26, eyes: -1 },
  'looks down': { chin: 0.24, eyes: 1 },
  sleeps: { sleep: 1, chin: 0.2, lid: 1 },
  eats: { R: [38, -58], L: [-60, 84], chew: 1 },
  works: { L: [-70, 96], R: [70, 96], busy: 1, eyes: 1, chin: 0.12 },
  drives: { sit: 1, L: [-122, 160], R: [122, 160], busy: 0.35 },
  stops: { R: [214, 0], L: [-90, 120] },
};
const NUM = [
  'sit',
  'lean',
  'walk',
  'wave',
  'up',
  'chin',
  'eyes',
  'sleep',
  'chew',
  'busy',
  'smile',
  'open',
  'brow',
  'lid',
  'arc',
  'sad',
  'tears',
  'slump',
  'wide',
  'blush',
  'cover',
];
const poseOf = (who) => {
  const p = { ...REST };
  for (const n of NUM) p[n] = 0;
  for (const part of [FEELINGS[who.feeling], ...(who.doing ?? []).map((d) => ACTIONS[d])])
    for (const [k, v] of Object.entries(part ?? {}))
      p[k] = typeof v === 'number' && ['chin', 'lid'].includes(k) ? Math.max(-0.4, Math.min(1, p[k] + v)) : v;
  return p;
};
// From one pose to the next: back a little first, then across in five or six drawings, past the mark, and settle.
// The move is long enough to see. A quick snap between two still poses is what makes a drawing look like a puppet.
export const MOVE = 0.86;
const swing = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.2) return -0.13 * Math.sin(((t / 0.2) * Math.PI) / 2);
  if (t < 0.66) {
    const q = (t - 0.2) / 0.46;
    return mix(-0.13, 1.08, q * q * (3 - 2 * q));
  }
  const q = (t - 0.66) / 0.34;
  return mix(1.08, 1, q * q * (3 - 2 * q));
};
const FACE = ['smile', 'open', 'brow', 'lid', 'arc', 'sad', 'tears', 'wide', 'blush', 'eyes'];
export function between(a, b, t) {
  const A = poseOf(a);
  if (!b) return A;
  const B = poseOf(b),
    body = swing(t / MOVE), // the body leads, the head follows it, the hands come last. The face changes before any of them.
    chin = swing((t - 0.05) / MOVE),
    hand = swing((t - 0.11) / MOVE),
    face = clamp(t / 0.2),
    out = {};
  for (const n of Object.keys(A)) {
    if (n === 'L' || n === 'R') {
      // hands swing in a curve, like anything on the end of an arm
      const [x0, y0] = A[n],
        [x1, y1] = B[n],
        far = Math.hypot(x1 - x0, y1 - y0),
        out1 = far > 30 ? Math.sin(Math.PI * clamp(hand)) * 0.2 * far : 0,
        s = n === 'R' ? 1 : -1,
        nx = -(y1 - y0) / (far || 1),
        ny = (x1 - x0) / (far || 1),
        side = nx * s + ny * 0.4 >= 0 ? 1 : -1; // the way round that goes out and down, not through the chest
      out[n] = [mix(x0, x1, hand) + nx * side * out1, mix(y0, y1, hand) + ny * side * out1];
    } else if (Array.isArray(A[n])) out[n] = A[n].map((v, i) => mix(v, B[n][i], body));
    else out[n] = mix(A[n], B[n], FACE.includes(n) ? face : n === 'chin' ? chin : body);
  }
  out.travel = clamp(hand); // how far the hands have got
  return out;
}

// Two bones from a hip or shoulder to a foot or hand. side says which way the joint in the middle goes.
function bend([ax, ay], [bx, by], l1, l2, side) {
  const d = Math.min(l1 + l2 - 1, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(bx - ax, by - ay))),
    a = Math.atan2(by - ay, bx - ax),
    c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * side,
    ex = ax + Math.cos(a + c) * l1,
    ey = ay + Math.sin(a + c) * l1;
  return [
    [ax, ay],
    [mix(ax, ex, 0.55), mix(ay, ey, 0.55)],
    [ex, ey],
    [ax + Math.cos(a) * d, ay + Math.sin(a) * d],
  ];
}
// Elbows point out when a hand hangs down or is held in, and drop down when the arm is held out or up.
// In between the arm passes through straight, so an elbow never jumps from one side to the other.
function elbow(from, to, s) {
  const a = (Math.atan2(to[1] - from[1], (to[0] - from[0]) * s) * 180) / Math.PI,
    out = a > 0 ? clamp((a - 32) / 26) : a < -150 ? 1 : 0;
  return bend(from, to, 82, 84, mix(1, -1, out) * s);
}

/* draws one person. o: { who, then, since, t, look: -1..1 (which way they face), seat: height of the seat, wind, says, holding(pen, x, y) } */
export function drawPerson(x, pen, o) {
  const P = { ...people[o.who.name], ...o.who.wear },
    p = between(o.who, o.then, o.since ?? -1),
    t = o.t + ((o.who.name.length * 1.37) % 3),
    skin = SKIN[P.skin],
    hair = P.grey ? '#cfc6c4' : HAIR,
    wide = P.wide ?? 1,
    face = o.look ?? 0,
    side = face < -0.05 ? -1 : 1;
  const step = p.walk ? o.t * 6.4 * Math.min(1.5, p.walk) : 0,
    breath = Math.sin(t * 2.1) * (p.tears ? 2.6 : 2.2) + (p.tears ? Math.max(0, Math.sin(t * 9)) * 2.2 : 0),
    hop = p.walk ? -Math.abs(Math.sin(step)) * 15 * p.walk : 0;
  const sit = p.sit,
    seat = o.seat ?? 210,
    hipY = mix(-150, -seat / P.tall - 16, sit) + hop,
    lean = p.lean * side + p.slump * 0.03 * side + (p.walk ? Math.sin(step) * 0.025 : 0) + (o.shift ?? 0) * 0.035;
  x.save();
  x.scale(P.tall * (o.size ?? 1), P.tall * (o.size ?? 1));
  // legs. Standing, they go behind the clothes. Sitting, the knees come towards us and go in front.
  const legs = P.skirt ? skin : P.legs,
    shoe = P.skirt ? '#8c3b52' : '#5a3a34',
    thin = P.skirt ? 0.74 : 1;
  const standing = () => {
    for (const s of [-1, 1]) {
      const a = p.walk ? Math.sin(step + (s > 0 ? 0 : Math.PI)) : 0,
        lift = p.walk ? Math.max(0, Math.cos(step + (s > 0 ? 0 : Math.PI))) : 0,
        foot = [s * 40 * wide + a * 62 * side * p.walk, -lift * 34 * p.walk - 14],
        hip = [s * 34 * wide, hipY - 6];
      const far = Math.hypot(foot[0] - hip[0], foot[1] - hip[1]),
        long = p.walk ? 75 : far / 2 + 0.6; // knees only bend when they have a reason to
      pen.limb(bend(hip, foot, long, long, -side), legs, 44 * thin);
      pen.shape(oval(foot[0] + side * 12, foot[1] + 8, 36, 17), shoe);
    }
  };
  const sitting = () => {
    for (const s of [-1, 1]) {
      const kick = Math.sin(o.t * 1.7 + s) * 5 * (P.tall < 0.8 ? 1.6 : 0.3),
        knee = [s * 54 * wide + face * 16, hipY + 24],
        foot = [s * 50 * wide + face * 22 + kick, hipY + 24 + 122];
      pen.limb([knee, [(knee[0] + foot[0]) / 2 + s * 2, (knee[1] + foot[1]) / 2], foot], legs, 42 * thin);
      pen.shape(oval(foot[0] + side * 10, foot[1] + 18, 36, 20), shoe);
      pen.shape(oval(knee[0], knee[1] - 4, 41 * (P.skirt ? 1.06 : 1), 34), P.skirt ? P.top : legs);
    }
  };
  pen.part = 'legs';
  if (sit < 0.5) standing();
  x.translate((o.shift ?? 0) * (sit > 0.5 ? 4 : 11), hipY);
  x.rotate(lean);
  const chest = [0, -176 + p.slump * 10 + (o.dip ?? 0) - breath * 1.6],
    shoulder = (s) => [s * 62 * wide, chest[1] - 2 - (p.up ?? 0) * 18];
  const hand = (s) => {
    const h = side > 0 || !o.mirror ? (s > 0 ? p.R : p.L) : s > 0 ? [-p.L[0], p.L[1]] : [-p.R[0], p.R[1]];
    let [hx, hy] = h;
    if (side < 0) [hx, hy] = s > 0 ? [-p.L[0], p.L[1]] : [-p.R[0], p.R[1]];
    const front = side > 0 === s > 0; // the hand on the side they face does the work
    if (p.walk && Math.abs(hy - 150) < 30) hx += Math.sin(step + (s > 0 ? Math.PI : 0)) * 58 * side * p.walk;
    if (p.wave && front) hx += Math.sin(o.t * 11) * 24;
    hx += Math.sin(t * 1.3 + s) * 4 + (o.shift ?? 0) * 9 + (o.talk?.[s > 0 ? 1 : 0] ?? 0) * 12 * s; // hands are never quite still
    hy += Math.sin(t * 1.7 + s * 2) * 4 + (o.dip ?? 0) * 0.8 - (o.talk?.[s > 0 ? 1 : 0] ?? 0) * 18;
    if (p.busy) hy += Math.sin(o.t * 7 + s) * 11 * p.busy;
    if (p.chew && front) hy += Math.max(0, Math.sin(o.t * 3.2)) * 90;
    hy += chest[1] + breath;
    if (o.carry && !front) {
      // the other hand carries something to the side and lets go
      hx = mix(hx, o.carry[0], o.carry[2]);
      hy = mix(hy, o.carry[1] - hipY, o.carry[2]);
    }
    return [hx, hy];
  };
  const arm = (s) => {
    pen.part = 'arms';
    const pts = elbow(shoulder(s), hand(s), s);
    pen.limb(pts, skin, 32);
    pen.limb([pts[0], pts[1], [mix(pts[1][0], pts[2][0], 0.7), mix(pts[1][1], pts[2][1], 0.7)]], P.top, 45, { cap: 'round' });
    pen.shape(oval(...pts[3], 25 + 11 * (p.cover ?? 0), 24 + 15 * (p.cover ?? 0), -0.25 * s * (p.cover ?? 0)), skin);
    return pts[3];
  };
  const back = -side;
  if (P.bag) pen.shape(box(-86 * wide, chest[1] + 10, 172 * wide, 150, 40), P.bag);
  const both = Math.abs(hand(back)[0]) < 64; // both hands in front: holding something, or over the face
  if (!both) arm(back);
  const chin = p.chin,
    hx = face * 13 + (p.sleep ? side * 26 : 0),
    hy = chest[1] - 30 + p.slump * 14 + Math.max(0, chin) * 24 + breath * 0.8;
  pen.part = 'body';
  pen.limb(
    [
      [0, chest[1] - 6],
      [hx, hy - 14],
    ],
    skin,
    40,
  );
  // body
  const w = 74 * wide,
    b = 92 * wide + (P.skirt ? 26 : 0),
    low = P.skirt ? mix(74, 20, sit) : 16;
  pen.shape(
    [
      [-w * 0.55, chest[1] - 26],
      [w * 0.55, chest[1] - 26],
      [w + 6, chest[1] - 6],
      [w + 6, chest[1] + 60],
      [b * 0.92, -30],
      [b, low],
      [b * 0.6, low + 6],
      [0, low + 8],
      [-b * 0.6, low + 6],
      [-b, low],
      [-b * 0.92, -30],
      [-w - 6, chest[1] + 60],
      [-w - 6, chest[1] - 6],
    ],
    P.top,
  );
  if (P.stripe)
    for (const y of [0.32, 0.55, 0.78])
      pen.stroke(
        [
          [-w + 12, chest[1] * (1 - y) - 8],
          [0, chest[1] * (1 - y)],
          [w - 14, chest[1] * (1 - y) - 8],
        ],
        P.stripe,
        11,
      );
  if (P.dots)
    for (const [dx, dy] of [
      [-40, 0.72],
      [22, 0.84],
      [48, 0.5],
      [-14, 0.42],
      [-58, 0.24],
      [30, 0.16],
    ])
      pen.mark(oval(dx * wide, chest[1] * dy, 7, 7, 0, 8), P.dots);
  if (P.open)
    pen.shape(
      [
        [-20, chest[1] - 26],
        [20, chest[1] - 26],
        [15, 10],
        [-15, 10],
      ],
      P.open,
      { smooth: false, line: 5 },
    );
  if (P.tie)
    pen.shape(
      [
        [-13, chest[1] - 18],
        [13, chest[1] - 18],
        [17, chest[1] + 66],
        [0, chest[1] + 88],
        [-17, chest[1] + 66],
      ],
      P.tie,
      { smooth: false, line: 5 },
    );
  if (P.towel) {
    pen.shape(
      [
        [side * -72, chest[1] - 26],
        [side * -30, chest[1] - 34],
        [side * -26, chest[1] + 92],
        [side * -76, chest[1] + 96],
      ],
      P.towel,
      { smooth: false, line: 6 },
    );
  }
  if (sit >= 0.5) {
    x.save();
    x.rotate(-lean);
    x.translate(0, -hipY);
    pen.part = 'legs';
    sitting();
    x.restore();
  }
  // An arm goes in front of the face only when the hand is up there. Otherwise the sleeve would cover the chin.
  const high = (q) => hand(q)[1] < chest[1] - 24,
    first = [both && back, side].filter((q) => q && !high(q)),
    at = hand(side);
  first.forEach(arm);
  x.save();
  x.translate(hx, hy);
  x.rotate(chin * 0.32 * side + (p.sleep ? 0.3 * side : 0) + Math.sin(t * 1.1) * 0.012 + (o.nod ?? 0));
  pen.part = 'head';
  head(x, pen, { P, p, t, face, skin, hair, says: o.says ?? 0, wind: o.wind ?? 0, side, eyes: o.eyes ?? 0 });
  x.restore();
  [both && back, side].filter((q) => q && high(q)).forEach(arm);
  pen.part = 'arms';
  if (o.holding) {
    // In one hand, or between both when they meet. It slides from one to the other, never jumps.
    const [l, r] = [hand(-1), hand(1)],
      k = o.fresh || (l[1] + r[1]) / 2 < chest[1] - 20 ? 0 : clamp((142 - Math.hypot(l[0] - r[0], l[1] - r[1])) / 40);
    o.holding(x, mix(at[0], (l[0] + r[0]) / 2, k), mix(at[1], (l[1] + r[1]) / 2 + 26, k), side);
    if (k > 0.6) for (const q of [l, r]) pen.shape(oval(q[0], q[1] + 12, 21, 19), skin); // fingers over the edge
  }
  pen.part = null;
  x.restore();
}

function head(x, pen, { P, p, t, face, skin, hair, says, wind, side, eyes }) {
  // chin at 0,0. The features slide across the face as it turns.
  const fx = face * 34,
    sway = Math.sin(t * 2.3) * (3 + wind * 14) + wind * 12;
  const cap = P.hair === 'cap';
  // hair behind
  if (P.hair === 'long')
    pen.shape(
      [
        [-112, -190],
        [-60, -236],
        [60, -236],
        [112, -190],
        [124 + sway * 0.4, -60],
        [118 + sway, 66],
        [66 + sway, 52],
        [40, -40],
        [-40, -40],
        [-70 + sway, 58],
        [-122 + sway, 64],
        [-124 + sway * 0.4, -60],
      ],
      hair,
    );
  if (P.hair === 'bob')
    pen.shape(
      [
        [-114, -170],
        [-70, -232],
        [70, -232],
        [114, -170],
        [128 + sway * 0.3, -40],
        [96 + sway * 0.5, 4],
        [40, -30],
        [-40, -30],
        [-100 + sway * 0.5, 4],
        [-128 + sway * 0.3, -40],
      ],
      hair,
    );
  if (P.hair === 'bun') pen.shape(oval(-side * 26 - fx * 0.5, -246, 50, 42), hair);
  // ears
  for (const s of [-1, 1]) if (P.hair !== 'long' && P.hair !== 'bob') pen.shape(oval(s * 106 - fx * 0.45, -92, 20, 27), skin);
  pen.shape(
    [
      [-60, -4],
      [-108, -46],
      [-112, -120],
      [-92, -196],
      [-34, -222],
      [34, -222],
      [92, -196],
      [112, -120],
      [108, -46],
      [60, -4],
      [0, 6],
    ],
    skin,
  );
  // face
  const blink = p.sleep > 0.5 || t % 3.7 < 0.11,
    lid = blink ? 1 : clamp(p.lid),
    ey = -104 + p.eyes * 9,
    look = face * 5 + eyes * 15;
  for (const s of [-1, 1]) {
    const cx = s * 47 + fx,
      sq = s === Math.sign(face) ? 1 - Math.abs(face) * 0.16 : 1;
    if (P.blush !== 0)
      pen.shape(
        oval(
          clamp(cx + s * 22, -84, 84),
          -60,
          (Math.sign(face) === s ? 21 - Math.abs(face) * 9 : 21) + p.blush * 6,
          11 + p.blush * 3,
          0,
          12,
        ),
        '#e0785c',
        { flat: true },
      );
    if (p.arc > 0.5)
      pen.stroke(
        [
          [cx - 19, ey + 6],
          [cx, ey - 14],
          [cx + 19, ey + 6],
        ],
        '#3a1f30',
        9,
      );
    else if (lid > 0.9)
      pen.stroke(
        [
          [cx - 18, ey],
          [cx, ey + 9],
          [cx + 18, ey],
        ],
        '#3a1f30',
        8,
      );
    else {
      const r = 14 * sq + p.wide * 3,
        h = (21 + p.wide * 5) * (1 - lid * 0.55);
      pen.mark(oval(cx + look, ey + lid * 7, r, h, 0, 14));
      if (pen.look === 'ink' || pen.look === 'stitch') {
        pen.shape(oval(cx + look - 4, ey + lid * 7 - h * 0.36, 4.6, 5.4, 0, 8), '#fff6e6', { flat: true });
      }
      if (lid > 0.3)
        pen.stroke(
          [
            [cx - 22, ey - 12 + lid * 10],
            [cx, ey - 20 + lid * 12],
            [cx + 22, ey - 12 + lid * 10],
          ],
          '#3a1f30',
          6,
        );
    }
    const by = ey - 42 - p.brow * 15;
    pen.stroke(
      [
        [cx - s * 22, by - p.sad * 13],
        [cx, by - 5],
        [cx + s * 24, by + p.sad * 9],
      ],
      P.grey ? '#a99f9d' : '#3a1f30',
      9,
    );
    if (P.glasses) pen.stroke([...oval(cx, ey + 1, 35, 33, 0, 16), [cx + 35, ey + 1]], '#8a5a3c', 6);
  }
  pen.stroke(
    [
      [fx + face * 6 - 7, -78],
      [fx + face * 14 + 4, -68],
      [fx + face * 6 - 4, -62],
    ],
    '#7a4636',
    6,
  );
  // mouth: their own words if they speak, a feeling if they don't
  const my = -36 + (P.moustache ? 6 : 0),
    open = Math.max(says, p.open + (p.chew ? Math.max(0, Math.sin(t * 9)) * 0.3 : 0)),
    mw = 22 + p.smile * 7;
  if (open > 0.12) {
    pen.mark(
      [
        [fx - mw, my - 6 - p.smile * 4],
        [fx, my - 9],
        [fx + mw, my - 6 - p.smile * 4],
        [fx + mw * 0.7, my + 6 + open * 22],
        [fx, my + 10 + open * 27],
        [fx - mw * 0.7, my + 6 + open * 22],
      ],
      '#5a1b28',
    );
  } else
    pen.stroke(
      [
        [fx - mw, my - p.smile * 7],
        [fx, my + p.smile * 9],
        [fx + mw, my - p.smile * 7],
      ],
      '#3a1f30',
      7,
    );
  if (P.moustache)
    pen.shape(
      [
        [fx - 34, my - 10],
        [fx - 16, my - 24],
        [fx, my - 19],
        [fx + 16, my - 24],
        [fx + 34, my - 10],
        [fx + 14, my - 8],
        [fx, my - 11],
        [fx - 14, my - 8],
      ],
      hair,
      { line: 0 },
    );
  // tears swell at the eye, then run
  if (p.tears > 0.4)
    for (const s of [-1, 1]) {
      const q = (t * 0.62 + (s > 0 ? 0.45 : 0)) % 1,
        cx = s * 52 + fx,
        fall = Math.max(0, q - 0.3) / 0.7,
        y = ey + 20 + fall ** 1.6 * 96,
        r = q < 0.3 ? q * 36 : 11;
      if (fall)
        pen.stroke(
          [
            [cx, ey + 24],
            [cx + s * 3, (ey + 24 + y) / 2],
            [cx + s * 2, y],
          ],
          '#a9dbe6',
          5,
        );
      pen.shape(
        [
          [cx, y - r * 1.4],
          [cx + r, y + r * 0.2],
          [cx, y + r * 1.2],
          [cx - r, y + r * 0.2],
        ],
        '#a9dbe6',
        { line: 4 },
      );
    }
  // hair in front
  const f = fx * 0.55;
  if (P.hair === 'mop')
    pen.shape(
      [
        [-118, -128],
        [-122 + sway * 0.2, -206],
        [-70, -262],
        [-14 + sway * 0.4, -276],
        [22, -254],
        [78 + sway * 0.3, -258],
        [122, -196],
        [116, -126],
        [92, -164],
        [62 + f, -146],
        [40 + f, -178],
        [8 + f, -148],
        [-24 + f, -180],
        [-58 + f, -150],
        [-86, -172],
      ],
      hair,
    );
  if (P.hair === 'short')
    pen.shape(
      [
        [-114, -130],
        [-120, -200],
        [-70, -252],
        [10, -262],
        [80, -246],
        [122, -196],
        [114, -130],
        [98, -176],
        [50 + f, -192],
        [-40 + f, -184],
        [-96, -172],
      ],
      hair,
    );
  if (P.hair === 'long' || P.hair === 'bob')
    pen.shape(
      [
        [-116, -104],
        [-122, -190],
        [-66, -246],
        [10, -252],
        [78, -240],
        [122, -186],
        [116, -104],
        [96, -158],
        [60 + f, -188],
        [10 + f, -204],
        [-34 + f, -176],
        [-84, -150],
      ],
      hair,
    );
  if (P.hair === 'bun')
    pen.shape(
      [
        [-114, -120],
        [-118, -196],
        [-62, -244],
        [0, -250],
        [62, -244],
        [118, -196],
        [114, -120],
        [92, -172],
        [30 + f, -206],
        [-10 + f, -206],
        [-92, -172],
      ],
      hair,
    );
  if (P.hair === 'thin') {
    for (const q of [-1, 1])
      pen.shape(
        [
          [q * 105, -90],
          [q * 111, -136],
          [q * 100, -178],
          [q * 78 + fx * 0.1, -186],
          [q * 86, -150],
          [q * 93, -104],
        ],
        hair,
        { line: 5 },
      );
    // three brave hairs, combed over
    for (const q of [0, 1, 2])
      pen.stroke(
        [
          [-44 + f + q * 10, -212 - q * 5],
          [0 + f + q * 8, -228 - q * 7],
          [44 + f + q * 8, -216 - q * 4],
        ],
        hair,
        4,
        { solid: true },
      );
  }
  if (cap) {
    pen.shape(
      [
        [-116, -160],
        [-112, -226],
        [-50, -268],
        [50, -268],
        [112, -226],
        [116, -160],
        [0, -172],
      ],
      P.cap,
    );
    pen.shape(
      [
        [side * 10, -176],
        [side * 90, -186],
        [side * 172, -160],
        [side * 160, -142],
        [side * 80, -152],
        [side * 8, -152],
      ],
      P.cap,
    );
  }
}
