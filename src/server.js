// The page you use in the browser. It only answers this computer, never the internet or the local network.
import http from 'node:http';
import { createReadStream, statSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT, HOME } from './home.js';
import * as store from './store.js';
import { styles, scenes, captions, languages, music, characters, drawings, voices } from './pieces.js';
import { writers, readPasted } from './write/writers.js';
import { buildPrompt } from './write/prompt.js';
import { ROLES, EFFORTS, crew } from './write/team.js';
import { checkScript, fullCaption } from './write/script.js';
import { listMedia, MEDIA } from './media.js';
import { haveVoice, voiceFiles } from './voice/download.js';
import { sample as voiceSample } from './voice/speak.js';
import { sceneStills, editorPack } from './make.js';
import { wav } from './sound/mix.js';
import { add, jobs, startWeek } from './worker.js';
import { writeFor, makeOne, fromChannel, giveLooks, takenSlots } from './week.js';
import { approve, takeBack, autopilotSays } from './approve.js';
import { settle, answer } from './post/sender.js';
import { findAccounts, NEEDS } from './post/instagram.js';
import { nextSlots, nextRun, isTime, HOUR } from './times.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.wav': 'audio/wav',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.srt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};
class Bad extends Error {} // a message meant for the person using the page
const need = (v, say) => {
  if (!v) throw new Bad(say);
  return v;
};
const reel = (id) => need(store.reel(id), 'That reel is gone.'),
  channel = (id) => need(store.channel(id), 'That channel is gone.');
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));
// An approval names an account, so changing the account means looking again.
const takeAllBack = (id) => {
  for (const r of store.reels()) if (r.channel === id && r.state === 'scheduled') takeBack(r.id);
};
const found = new Map(); // accounts seen while connecting, kept in memory until one is chosen

const REMAKE = [
  'title',
  'scenes',
  'style',
  'captionStyle',
  'language',
  'voice',
  'voice2',
  'voiceStyle',
  'voiceStyle2',
  'cast',
  'music',
  'handle',
  'speed',
  'sayAs',
  'musicVolume',
  'media',
];
function clean(change) {
  // only known values get in
  const out = pick(change, ['title', 'caption', 'hashtags', 'facts', 'slot', 'coverAt', ...REMAKE]);
  for (const [k, set] of [
    ['style', styles],
    ['captionStyle', captions],
    ['music', music],
    ['language', languages],
    ['voiceStyle', voices],
    ['voiceStyle2', voices],
  ])
    if (out[k] && !set[out[k]]) throw new Bad(`There is no ${k} called "${out[k]}".`);
  if ('slot' in out && !(Number(out.slot) > 0)) throw new Bad("That isn't a time.");
  return out;
}

const api = {
  'GET hello': () => ({ app: 'open-reelmaker', pid: process.pid }),
  'GET state': () => ({
    settings: {
      ...pick(store.settings(), ['writer', 'stopped', 'localUrl', 'localModel', 'claudeModel']),
      teamOn: store.settings().teamOn !== false,
      team: crew(store.settings()),
      hasLocalKey: Boolean(store.settings().localKey),
    },
    voiceReady: haveVoice(),
    jobs: jobs(),
    now: Date.now(),
    channels: store.channels().map((c) => ({ ...c, nextRun: c.weekly.on ? nextRun(c.weekly, Date.now()) : null })),
    reels: store.reels().map((r) => ({
      ...r,
      text: fullCaption(r),
      waits:
        r.state === 'ready' && store.channel(r.channel)?.autopilot.on
          ? (r.waits ?? autopilotSays(r, store.channel(r.channel)))
          : null,
    })),
  }),
  'GET pieces': () => {
    const all = (o) => Object.entries(o).map(([name, v]) => ({ name, title: v.title ?? v.name ?? name, about: v.about ?? '' }));
    return {
      styles: Object.values(styles).map((s) =>
        pick(s, ['name', 'title', 'about', 'goodFor', 'music', 'needsMedia', 'turns', 'host', 'ownCaptions']),
      ),
      captions: Object.entries(captions).map(([name, c]) => ({
        name,
        title: c.title ?? c.name ?? name,
        about: c.about ?? c.description ?? '',
      })),
      music: all(music),
      characters: all(characters),
      drawings: all(drawings),
      voices: Object.values(voices).map((v) => pick(v, ['name', 'title', 'about', 'goodFor'])),
      scenes: Object.values(scenes).map((s) => pick(s, ['name', 'title', 'about', 'fields', 'example'])),
      languages: Object.values(languages).map((l) => ({
        name: l.name,
        title: l.title,
        about: l.about,
        voices: Object.keys(l.voices),
        defaultVoice: l.defaultVoice,
      })),
      writers: Object.entries(writers).map(([name, w]) => ({ name, title: w.title, about: w.about })),
      media: listMedia(),
      mediaFolder: MEDIA,
      needs: NEEDS,
    };
  },
  'GET writer-ready': async ({ query }) => ({ ready: (await writers[query.get('name')]?.ready(store.settings())) ?? false }),
  'POST settings': ({ body }) => {
    const set = pick(body, ['writer', 'localUrl', 'localModel', 'localKey', 'claudeModel', 'teamOn']);
    if (body.team)
      set.team = Object.fromEntries(
        Object.entries(ROLES).map(([k, r]) => {
          const { model, effort } = body.team[k] ?? {},
            m = String(model ?? '').trim() || r.model;
          if (!/^[\w.[\]-]{2,60}$/.test(m)) throw new Bad(`"${m}" doesn't look like a model's name.`);
          return [k, { model: m, effort: EFFORTS.includes(effort) ? effort : r.effort }];
        }),
      );
    store.saveSettings(set);
    return {};
  },
  'POST stop': ({ body }) => {
    store.saveSettings({ stopped: Boolean(body.on) });
    return {};
  },
  'POST voice': () => {
    add('voice', (step) => voiceFiles((v) => step('voice', v, 1)));
    return {};
  },

  'POST channel': ({ body }) => {
    const c = pick(body, [
      'id',
      'name',
      'handle',
      'about',
      'audience',
      'voiceNotes',
      'language',
      'voiceStyle',
      'voice',
      'second',
      'cast',
      'styles',
      'captionStyles',
      'music',
      'ideas',
      'perRun',
      'times',
      'aiLabel',
    ]);
    need(c.id || c.name?.trim(), 'Give the channel a name.');
    if (c.times && (c.times.length !== 7 || c.times.some((t) => t && !isTime(t)))) throw new Bad('A posting time looks wrong.');
    if (c.perRun != null) c.perRun = Math.min(14, Math.max(1, Math.round(+c.perRun) || 7));
    if (body.weekly) {
      const old = c.id ? channel(c.id).weekly : {};
      need(isTime(body.weekly.time), 'The weekly time looks wrong.');
      c.weekly = {
        ...old,
        on: Boolean(body.weekly.on),
        day: ((+body.weekly.day % 7) + 7) % 7,
        time: body.weekly.time,
        last: old.on ? old.last : Date.now(),
        error: null,
      };
    } // switching it on waits for the next time, it doesn't start at once
    return store.saveChannel(c);
  },
  'POST channel-remove': ({ body }) => {
    channel(body.id);
    for (const r of store.reels()) if (r.channel === body.id && r.state === 'scheduled') takeBack(r.id);
    store.removeChannel(body.id);
    return {};
  },
  'POST autopilot': ({ body }) => {
    const c = channel(body.id);
    if (body.on) need(body.agree === true, 'Switch it on from the autopilot window, after reading what it does.');
    const hold = Math.min(72, Math.max(1, Number(body.hold ?? c.autopilot.hold) || 12));
    store.saveChannel({ id: c.id, autopilot: { on: Boolean(body.on), hold, since: body.on ? Date.now() : 0 } });
    if (!body.on)
      for (const r of store.reels())
        if (r.channel === c.id && r.state === 'scheduled' && r.approval?.by === 'autopilot') takeBack(r.id);
    return {};
  },
  'POST week': ({ body }) => {
    const c = channel(body.id);
    if (jobs().now?.what === `week:${c.id}` || jobs().next.some((j) => j.what === `week:${c.id}`))
      throw new Bad("This channel's week is already being made.");
    startWeek(c.id);
    return {};
  },

  'POST connect': async ({ body }) => {
    const c = channel(body.id);
    need(body.token, "Paste the key from Meta's page.");
    const got = await findAccounts({
      appId: String(body.appId ?? '').trim(),
      appSecret: String(body.appSecret ?? '').trim(),
      token: String(body.token).trim(),
    }).catch((e) => {
      throw new Bad(e.message);
    });
    found.set(c.id, got);
    return { lasts: got.lasts, accounts: got.accounts.map((a) => pick(a, ['id', 'username', 'page'])) };
  },
  'POST connect-choose': ({ body }) => {
    const c = channel(body.id),
      a = need(
        found.get(c.id)?.accounts.find((q) => q.id === body.account),
        'Look the accounts up again.',
      ),
      other = store.channels().find((q) => q.id !== c.id && q.account?.id === a.id);
    if (other) throw new Bad(`@${a.username} is already on the channel "${other.name}".`);
    store.saveKey(c.id, { token: a.token, since: Date.now(), lasts: found.get(c.id).lasts });
    store.saveChannel({ id: c.id, account: pick(a, ['id', 'username']), handle: c.handle || '@' + a.username });
    found.delete(c.id);
    takeAllBack(c.id);
    return {};
  },
  'POST disconnect': ({ body }) => {
    const c = channel(body.id);
    store.saveKey(c.id, null);
    store.saveChannel({ id: c.id, account: null });
    takeAllBack(c.id);
    return {};
  },

  'POST write': ({ body }) => {
    const c = channel(body.channel),
      count = Math.min(7, Math.max(1, +body.count || 1));
    add('write', async (step) => {
      step('writing', 0, count);
      const { got, recent } = await writeFor(
        c,
        {
          count,
          idea: String(body.idea ?? '').slice(0, 4000),
          ...chosen(body),
        },
        undefined,
        step,
      );
      return saveNew(c, got, recent, body);
    }).then(
      (ids) => {
        if (body.make) for (const id of ids) if (!store.reel(id).problems) queueMake(id);
      },
      () => {},
    );
    return {};
  },
  'POST paste': ({ body }) => {
    const c = channel(body.channel);
    let got;
    try {
      got = readPasted(body.text);
    } catch (e) {
      throw new Bad(e.message);
    }
    return { ids: saveNew(c, got, [], body) };
  },
  'POST prompt': ({ body }) => {
    const c = channel(body.channel),
      mine = store.reels().filter((r) => r.channel === c.id);
    return {
      prompt: buildPrompt({
        count: Math.min(7, Math.max(1, +body.count || 1)),
        idea: body.idea,
        channel: c,
        ...chosen(body),
        recent: mine.map((r) => r.style),
        past: mine.map((r) => r.title),
        ideas: body.idea ? [] : c.ideas,
        media: listMedia(),
      }),
    };
  },
  'POST blank': ({ body }) => {
    const c = channel(body.channel);
    return {
      id: store.newReel({
        ...fromChannel(c),
        title: 'New reel',
        style: styles[body.style] ? body.style : 'cartolina',
        scenes: ['hook', 'line', 'end'].map((t) => ({ type: t, ...structuredClone(scenes[t].example) })),
        caption: '',
        hashtags: [],
        facts: [],
      }).id,
    };
  },

  'POST reel': ({ body }) => {
    const r = reel(body.id);
    if (['posting', 'posted', 'unsure', 'making'].includes(r.state)) throw new Bad("This reel can't be changed right now.");
    const change = clean(body.change),
      next = { ...r, ...change },
      again =
        REMAKE.some((k) => k in change && JSON.stringify(change[k]) !== JSON.stringify(r[k])) ||
        ('coverAt' in change && change.coverAt !== r.coverAt);
    const { script, problems, notes } = checkScript(next);
    Object.assign(next, pick(script, ['title', 'scenes', 'caption', 'hashtags', 'facts']));
    if (problems.length) next.problems = problems;
    else delete next.problems;
    next.notes = notes;
    if ('facts' in change && next.made)
      next.made = {
        ...next.made,
        checks: next.made.checks.filter(
          (c) => !c.text.startsWith('Check this is true: ') || next.facts.some((f) => c.text === `Check this is true: ${f}`),
        ),
      };
    if (again && next.made) next.stale = true;
    if (again && next.team) next.team = { ...next.team, byHand: true }; // the checker reports on it, but won't rewrite your words
    if (again || r.approval) {
      next.approval = null;
      next.state = r.made && !next.stale && !problems.length ? 'ready' : 'draft';
    }
    return store.saveReel(next);
  },
  'POST make': ({ body }) => {
    const r = reel(body.id);
    if (r.problems?.length) throw new Bad("Fix what's listed first.");
    if (['posting', 'posted', 'unsure'].includes(r.state)) throw new Bad('This reel has already gone out.');
    queueMake(r.id);
    return {};
  },
  'POST approve': ({ body }) => {
    try {
      return approve(reel(body.id).id, { time: body.time, saw: need(body.saw, 'Watch the reel first.') });
    } catch (e) {
      throw new Bad(e.message);
    }
  },
  'POST take-back': ({ body }) => {
    try {
      return takeBack(body.id);
    } catch (e) {
      throw new Bad(e.message);
    }
  },
  'POST settle': ({ body }) => settle(body.id),
  'POST answer': ({ body }) => answer(body.id, Boolean(body.up)),
  'POST remove': ({ body }) => {
    const r = reel(body.id);
    if (['posting', 'making'].includes(r.state)) throw new Bad('Wait until it has finished.');
    store.removeReel(r.id);
    return {};
  },
  'POST pack': ({ body }) => {
    const r = reel(body.id);
    add('pack', (step) => editorPack(r, store.reelDir(r.id), (v) => step('picture', v, 1)), { for: r.id });
    return { folder: path.join(store.reelDir(r.id), 'editor-pack') };
  },
  'POST next-time': ({ body }) => {
    const c = channel(body.channel);
    return { slot: nextSlots(c.times, 1, Date.now() + HOUR, takenSlots(c.id))[0] ?? Date.now() + 24 * HOUR };
  },
};
const queueMake = (id) => {
  store.changeReel(id, { state: 'making', error: null, approval: null });
  add(
    'make',
    (step) =>
      makeOne(id, (s, v) => step(s, v, 1, store.reel(id)?.title)).then((r) => {
        const { stale, ...rest } = r;
        return store.saveReel(rest);
      }),
    { for: id },
  );
};
// What was picked by name on the Make page. Anything left on "whatever suits it" isn't in here.
const chosen = (b) =>
  Object.fromEntries(
    [
      ['style', styles],
      ['captionStyle', captions],
      ['voiceStyle', voices],
      ['music', music],
    ]
      .filter(
        ([k, set]) =>
          set[b[k]] || (k === 'music' && b[k] === 'none') || (['captionStyle', 'music'].includes(k) && b[k] === 'own'),
      )
      .map(([k]) => [k, b[k]]),
  );
function saveNew(c, got, recent, want) {
  const looks = giveLooks(
      got.map((g) => g.script),
      c,
      recent,
      chosen(want),
      want.idea,
    ),
    slots = nextSlots(c.times, got.length, Date.now() + HOUR, takenSlots(c.id));
  return got.map(
    (g, i) =>
      store.newReel({
        ...fromChannel(c),
        ...looks[i],
        notes: g.notes,
        ...(g.problems.length ? { problems: g.problems } : {}),
        ...(slots[i] ? { slot: slots[i] } : {}),
      }).id,
  );
}

// A finished example of each look, drawn once and kept.
const drawing = new Map();
async function lookPicture(name) {
  const [kind, id] = name.split('.'),
    set = kind === 'caption' ? captions : styles;
  need(set[id], 'There is no look with that name.');
  const f = path.join(HOME, 'cache', 'looks', `4-${kind}-${id}.jpg`);
  if (!existsSync(f)) {
    if (!drawing.has(name))
      drawing.set(
        name,
        (async () => {
          const style = kind === 'caption' ? 'cartolina' : id,
            sample = JSON.parse(
              readFileSync(path.join(ROOT, 'src', 'web', styles[style].story ? 'sample-story.json' : 'sample.json'), 'utf8'),
            ),
            b = await sceneStills(
              { ...sample, style, ...(kind === 'caption' ? { captionStyle: id } : {}) },
              path.join(HOME, 'cache'),
              kind === 'caption' ? 1 : 0,
            );
          mkdirSync(path.dirname(f), { recursive: true });
          writeFileSync(f, b[0]);
        })().finally(() => drawing.delete(name)),
      );
    await drawing.get(name);
  }
  return f;
}

function file(req, res, f, cache = 'no-cache') {
  let st;
  try {
    st = statSync(f);
    if (!st.isFile()) throw 0;
  } catch {
    res.writeHead(404);
    return res.end();
  }
  const head = {
      'content-type': TYPES[path.extname(f).toLowerCase()] ?? 'application/octet-stream',
      'cache-control': cache,
      'accept-ranges': 'bytes',
    },
    m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (m) {
    const a = +m[1],
      b = Math.min(st.size - 1, m[2] ? +m[2] : st.size - 1);
    if (a > b) {
      res.writeHead(416, { 'content-range': `bytes */${st.size}` });
      return res.end();
    }
    res.writeHead(206, { ...head, 'content-range': `bytes ${a}-${b}/${st.size}`, 'content-length': b - a + 1 });
    return createReadStream(f, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { ...head, 'content-length': st.size });
  createReadStream(f).pipe(res);
}
const inside = (dir, name) => {
  const f = path.resolve(dir, name);
  return f.startsWith(path.resolve(dir) + path.sep) ? f : path.join(dir, 'nothing-here');
};
async function read(req, max) {
  const parts = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > max) throw new Bad("That's too big.");
    parts.push(c);
  }
  return Buffer.concat(parts);
}

async function handle(req, res) {
  const port = req.socket.localPort,
    url = new URL(req.url, `http://127.0.0.1:${port}`),
    route = decodeURIComponent(url.pathname),
    ok = [`127.0.0.1:${port}`, `localhost:${port}`];
  // Other websites open in the same browser must not be able to press Approve for you.
  if (!ok.includes(req.headers.host)) {
    res.writeHead(403);
    return res.end('Open this at http://localhost:' + port);
  }
  const from = req.headers.origin,
    ours = from ? ok.some((h) => from === `http://${h}`) : req.headers['sec-fetch-site'] === 'same-origin';
  if (req.method !== 'GET' && (!ours || req.headers['x-open-reelmaker'] !== '1')) {
    res.writeHead(403);
    return res.end();
  }
  if (['cross-site', 'same-site'].includes(req.headers['sec-fetch-site']) && route !== '/') {
    res.writeHead(403);
    return res.end();
  }
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'same-origin');
  res.setHeader(
    'content-security-policy',
    "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'",
  );
  const json = (v, code = 200) => {
    res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(v));
  };
  try {
    if (route.startsWith('/api/')) {
      const name = route.slice(5),
        rec = /^record\/([\w-]+)\/(\d+)$/.exec(name);
      if (rec && req.method === 'POST')
        return json(saveRecording(rec[1], +rec[2], req.headers['content-type'], await read(req, 40e6)));
      const go = api[`${req.method} ${name}`];
      if (!go) return json({ error: 'Not found.' }, 404);
      const body = req.method === 'POST' ? JSON.parse((await read(req, 2e6)).toString('utf8') || '{}') : {};
      return json((await go({ body, query: url.searchParams })) ?? {});
    }
    if (req.method !== 'GET') return json({}, 405);
    let m;
    if ((m = /^\/look\/([\w.-]+)\.jpg$/.exec(route))) return file(req, res, await lookPicture(m[1]), 'max-age=3600');
    if ((m = /^\/voice\/([\w-]+)\.([\w-]+)\.wav$/.exec(route))) {
      need(voices[m[1]] && languages[m[2]], 'There is no voice with that name.');
      need(haveVoice(), "The voice isn't downloaded yet.");
      const l = await voiceSample(m[1], m[2], undefined, path.join(HOME, 'cache', 'say')),
        f = path.join(HOME, 'cache', 'say', `${m[1]}.${m[2]}.wav`);
      writeFileSync(f, wav([l.audio], l.rate));
      return file(req, res, f);
    }
    if ((m = /^\/still\/([\w-]+)\/(\d+)\.jpg$/.exec(route))) {
      const r = reel(m[1]),
        b = await sceneStills({ ...r, scenes: r.scenes }, store.reelDir(r.id), +m[2]);
      if (!b[0]) return json({}, 404);
      res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'no-store' });
      return res.end(b[0]);
    }
    if ((m = /^\/reels\/([\w-]+)\/([\w -]+\.(?:mp4|jpg|srt|wav))$/.exec(route)))
      return file(req, res, inside(store.reelDir(m[1]), m[2]));
    if ((m = /^\/fonts\/([\w-]+\.ttf)$/.exec(route)))
      return file(req, res, inside(path.join(ROOT, 'fonts'), m[1]), 'max-age=86400');
    if (route === '/instagram-setup.md') return file(req, res, path.join(ROOT, 'docs', 'instagram.md'));
    return file(req, res, inside(path.join(ROOT, 'src', 'web'), route === '/' ? 'index.html' : route.slice(1)));
  } catch (e) {
    if (!(e instanceof Bad) && process.env.OPEN_REELMAKER_DEBUG) console.error(e);
    if (!res.headersSent) json({ error: e.message }, 400);
    else res.end();
  }
}
function saveRecording(id, i, type, bytes) {
  const r = reel(id);
  need(r.scenes[i], 'That scene is gone.');
  if (['posting', 'posted', 'unsure', 'making'].includes(r.state)) throw new Bad("This reel can't be changed right now.");
  const name = bytes.length
    ? `line-${i + 1}-${Date.now()}.${/mp4|m4a/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : 'webm'}`
    : null;
  if (name) {
    mkdirSync(store.reelDir(id), { recursive: true });
    writeFileSync(path.join(store.reelDir(id), name), bytes);
  }
  const all = structuredClone(r.scenes);
  if (name) all[i].recording = name;
  else delete all[i].recording;
  return store.saveReel({ ...r, scenes: all, approval: null, state: 'draft', ...(r.made ? { stale: true } : {}) });
}
export const startServer = (port = 4321) =>
  new Promise((ok, no) => {
    const s = http.createServer(handle);
    s.on('error', no);
    s.listen(port, '127.0.0.1', () => ok(s));
  });
