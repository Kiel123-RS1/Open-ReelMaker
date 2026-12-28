import { places } from '../src/draw/places.js';
import { people, FEELINGS, ACTIONS } from '../src/draw/people.js';
import { things } from '../src/draw/things.js';

const HAS = (o) => Object.keys(o);
const DOES = HAS(ACTIONS).sort((a, b) => b.length - a.length);
const WHOLE = ['sits', 'stands', 'drives', 'walks', 'runs', 'sleeps'];
// "boy sad sits holds coin" -> { name: 'boy', feeling: 'sad', doing: ['sits', 'holds'], thing: 'coin' }
export function readPerson(line) {
  let rest = ` ${String(line).toLowerCase().replace(/[,.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const take = (list) => {
    const hit = list.find((q) => rest.includes(` ${q} `));
    if (hit) rest = rest.replace(` ${hit} `, ' ');
    return hit;
  };
  const speaks = Boolean(take(['speaks', 'says', 'talks'])),
    side = take(['left', 'right', 'forward']),
    doing = [];
  for (let d; (d = take(DOES));) doing.push(d);
  doing.sort((a, b) => WHOLE.includes(b) - WHOLE.includes(a)); // sit down first, then move the hands
  const name = take(HAS(people)),
    feeling = take(HAS(FEELINGS)) ?? 'calm',
    thing =
      take(HAS(things)) ??
      [...new Intl.Segmenter().segment(rest)].map((q) => q.segment).find((q) => /\p{Extended_Pictographic}/u.test(q));
  if (!name) return null;
  return {
    name,
    feeling,
    doing,
    tall: people[name].tall,
    sits: doing.includes('sits') || doing.includes('drives'),
    ...(thing ? { thing } : {}),
    ...(speaks ? { speaks } : {}),
    ...(side ? { look: { left: -0.85, right: 0.85, forward: 0 }[side] } : {}),
  };
}
export default {
  name: 'shot',
  title: 'Story shot',
  about:
    'Drawn people acting in a place, full screen, with weather and light. For stories. The voice tells it, the picture shows it.',
  fields: {
    place: {
      about: `where: ${HAS(places)
        .map((p) => `${p} (${places[p].about})`)
        .join('; ')}`,
      kind: 'word',
      need: true,
      options: HAS(places),
    },
    who: {
      about: `up to 3 people, each as "person feeling action thing". People: ${HAS(people).join(', ')}. Feelings: ${HAS(FEELINGS).join(', ')}. Actions: ${HAS(ACTIONS).join(', ')}. Things: ${HAS(things).join(', ')}, or one emoji. Add left, right or forward for where they look, and "speaks" only when the line is that person talking`,
      kind: 'list',
      max: 70,
      count: 3,
      min: 1,
      check: (v) => (readPerson(v) ? null : `"${v}" doesn't name anyone I can draw. People: ${HAS(people).join(', ')}`),
    },
    then: {
      about:
        'how the same people change during the line, written the same way. This is what makes a shot feel alive, so use it often',
      kind: 'list',
      max: 70,
      count: 3,
      check: (v) => (readPerson(v) ? null : `"${v}" doesn't name anyone I can draw`),
    },
    when: { about: 'the word in "say" on which they change', max: 24 },
    frame: {
      about: 'wide, medium, close, hands, low or high. Change it from shot to shot, and save close for a face that matters',
      kind: 'word',
      options: ['wide', 'medium', 'close', 'hands', 'low', 'high'],
    },
    time: { about: 'morning, day, sunset or night', kind: 'word', options: ['morning', 'day', 'sunset', 'night'] },
    weather: { about: 'clear, rain or wind', kind: 'word', options: ['clear', 'rain', 'wind'] },
    move: {
      about: 'how the camera moves: in, out, left, right or still. "still" also stops the jeepney',
      kind: 'word',
      options: ['in', 'out', 'left', 'right', 'still'],
    },
    crowd: { about: 'yes to fill a bench or a street with other people', kind: 'word', options: ['yes', 'no'] },
    thing: { about: 'one thing in the shot that nobody is holding: same list as above', max: 20 },
  },
  example: {
    say: 'He held out two coins, but somebody was already in the seat.',
    show: {
      place: 'jeep',
      who: ['boy calm sits offers coin'],
      then: ['boy surprised sits right'],
      when: 'somebody',
      frame: 'medium',
      time: 'morning',
    },
  },
  blocks: (show) => {
    const who = []
        .concat(show.who ?? [])
        .map(readPerson)
        .filter(Boolean),
      then = []
        .concat(show.then ?? [])
        .map(readPerson)
        .filter(Boolean);
    return [{ kind: 'shot', at: 0, shot: { ...show, who, ...(then.length ? { then } : {}) } }];
  },
};
