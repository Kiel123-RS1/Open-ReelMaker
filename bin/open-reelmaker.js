#!/usr/bin/env node
// open-reelmaker            open the app
// open-reelmaker help       everything else it can do
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

if (+process.versions.node.split('.')[0] < 22) {
  console.error(`Open-ReelMaker needs Node 22 or newer. This is ${process.versions.node}. Get it from nodejs.org.`);
  process.exit(1);
}
const words = [],
  flags = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) {
    const [k, v] = a.slice(2).split('=');
    flags[k] = v ?? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true);
  } else words.push(a);
}
const [what = 'start', ...rest] = words,
  say = (s) => console.log(s);
let shownStep = '';
const step = (s, v = 0) => {
    const t = `${s} ${Math.round(v * 10) * 10}%`;
    if (t !== shownStep) {
      shownStep = t;
      if (process.stdout.isTTY) process.stdout.write(`\r${t.padEnd(30)}`);
    }
  },
  endStep = () => process.stdout.isTTY && process.stdout.write('\n');
const HELP = `Open-ReelMaker

  open-reelmaker                         open the app in your browser
  open-reelmaker make script.json        make a reel from a script file
      --out folder   --style cartolina   --captions videoke   --voice storyteller
  open-reelmaker make --idea "..."       write the script too
  open-reelmaker reel script.json        make it inside the app, where it waits for your Approve
      --channel "name"
  open-reelmaker reel --idea "..."       write it too: plan, script, edit, voice, and a check of the finished video
      the best look, captions, voice and music are picked for you. To choose one yourself:
      --style kwento   --captions neon   --voice whisper   --music funk
  open-reelmaker find "cartoon cats"     which look, voice and topic those words mean
  open-reelmaker say storyteller "..."   hear a voice (writes a .wav)
  open-reelmaker still script.json       pictures of each scene, without the voice (quick)
  open-reelmaker sheet <look>            one picture of a look with every kind of scene
  open-reelmaker prompt "..."            print the writing instructions for any AI chat
      --style kwento   --voice calm   --channel "name"
  open-reelmaker pack script.json        the reel in parts, for Premiere Pro or After Effects
  open-reelmaker check script.json       check a script file
  open-reelmaker list                    looks, captions, voices, music, scenes`;

// What was named on the command line. Everything else is picked to suit the reel.
async function wants() {
  const { styles, captions, voices, music } = await import('../src/pieces.js'),
    out = {};
  for (const [flag, k, set, what, ...also] of [
    ['style', 'style', styles, 'look'],
    ['captions', 'captionStyle', captions, 'caption style', 'own'],
    ['voice', 'voiceStyle', voices, 'voice'],
    ['music', 'music', music, 'music', 'own', 'none'],
  ]) {
    const v = flags[flag];
    if (!v || v === true) continue;
    if (set[v] || also.includes(v)) out[k] = v;
    else if (flag === 'voice')
      await voiceFlag(); // one plain voice, or an error that lists them
    else throw new Error(`There is no ${what} called "${v}". Try: ${[...also, ...Object.keys(set)].join(', ')}`);
  }
  return out;
}
async function written(ch, writeFor) {
  const { giveLooks } = await import('../src/week.js'),
    want = await wants(),
    plain = want.voiceStyle ? {} : await voiceFlag(),
    c = { ...ch, ...(plain.voice ? { voice: plain.voice } : {}) },
    { got, recent } = await writeFor(c, { idea: flags.idea, ...want }, undefined, step),
    [g] = got;
  endStep();
  if (g.problems.length) throw new Error(g.problems.join('\n'));
  return { ...giveLooks([g.script], c, recent, want, flags.idea)[0], ...plain };
}
async function script(f) {
  const { checkScript } = await import('../src/write/script.js'),
    raw = JSON.parse(readFileSync(f, 'utf8')),
    { script: s, problems, notes } = checkScript(raw);
  if (problems.length) {
    console.error(problems.map((p) => '- ' + p).join('\n'));
    process.exit(1);
  }
  notes.forEach((n) => say('Note: ' + n));
  return {
    ...raw,
    ...s,
    id: path.basename(f, '.json'),
    ...(flags.style ? { style: flags.style } : {}),
    ...(flags.captions ? { captionStyle: flags.captions === 'own' ? undefined : flags.captions } : {}),
    ...(flags.music ? { music: flags.music === 'own' ? undefined : flags.music } : {}),
    ...(await voiceFlag()),
  };
}
// --voice takes a way of speaking (storyteller) or one plain voice (michael)
async function voiceFlag() {
  if (!flags.voice || flags.voice === true) return {};
  const { voices, languages } = await import('../src/pieces.js');
  if (voices[flags.voice]) return { voiceStyle: flags.voice, voice: undefined };
  if (Object.values(languages).some((l) => l.voices[flags.voice])) return { voice: flags.voice, voiceStyle: undefined };
  throw new Error(`There is no voice called "${flags.voice}". Try: ${Object.keys(voices).join(', ')}`);
}
async function whichChannel() {
  const { channels, saveChannel } = await import('../src/store.js'),
    all = channels(),
    want = flags.channel && flags.channel !== true ? String(flags.channel).toLowerCase() : null;
  if (want) {
    const c = all.find((q) => q.name.toLowerCase() === want || q.id === want);
    if (!c)
      throw new Error(
        `There is no channel called "${flags.channel}". ${all.length ? 'Yours: ' + all.map((q) => q.name).join(', ') : 'You have none yet.'}`,
      );
    return c;
  }
  if (all.length > 1) throw new Error(`Which channel is it for? Add --channel and one of: ${all.map((q) => q.name).join(', ')}`);
  return all[0] ?? saveChannel({ name: 'My reels' }); // practises only, until an Instagram account is connected
}
const outFor = (r) => path.resolve(flags.out && flags.out !== true ? flags.out : path.join('out', r.id));

const commands = {
  help: () => say(HELP),
  async start() {
    const { startServer } = await import('../src/server.js'),
      { claim, startWorker } = await import('../src/worker.js');
    let s,
      port = +(flags.port ?? 4321);
    for (let i = 0; i < 20 && !s; i++)
      s = await startServer(port).catch((e) => {
        if (e.code !== 'EADDRINUSE') throw e;
        port++;
      });
    const c = await claim(port);
    if (!c.ok) {
      say(`Open-ReelMaker is already open at http://localhost:${c.port}`);
      open(`http://localhost:${c.port}`);
      return s.close();
    }
    await startWorker();
    say(
      `Open-ReelMaker is open at http://localhost:${port}\nKeep this window open. Reels are made and posted only while it runs.`,
    );
    if (!flags['no-open']) open(`http://localhost:${port}`);
  },
  async make() {
    const { makeReel } = await import('../src/make.js');
    let r;
    if (flags.idea) {
      const { writeScripts } = await import('../src/write/writers.js'),
        { teamOn, teamScripts } = await import('../src/write/team.js'),
        { settings } = await import('../src/store.js'),
        { choose, settled } = await import('../src/write/pick.js'),
        own = { ...settings(), ...(flags.writer ? { writer: flags.writer } : {}) },
        ask = { count: 1, idea: flags.idea, ...(await wants()) };
      say('Writing the script');
      const [g] = teamOn(own) ? await teamScripts(ask, own) : await writeScripts(ask, own);
      if (g.problems.length) throw new Error(g.problems.join('\n'));
      r = {
        ...choose([g.script], { fixed: settled({}, ask, flags.idea) })[0],
        id: g.script.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .slice(0, 40),
        ...(ask.voiceStyle ? {} : await voiceFlag()),
      };
    } else {
      if (!rest[0]) return say(HELP);
      r = await script(rest[0]);
    }
    const dir = outFor(r),
      m = await makeReel(r, dir, step);
    endStep();
    writeFileSync(path.join(dir, 'script.json'), JSON.stringify(r, null, 2));
    m.checks.forEach((c) => say(`${c.level === 'stop' ? 'Has to be fixed' : 'Have a look'}: ${c.text}`));
    say(`${m.duration.toFixed(1)} seconds, made in ${m.took} seconds: ${path.join(dir, 'reel.mp4')}`);
    if (m.checks.some((c) => c.level === 'stop')) process.exitCode = 1;
  },
  async still() {
    const { sceneStills } = await import('../src/make.js'),
      r = await script(rest[0]),
      dir = outFor(r),
      b = await sceneStills(r, dir);
    mkdirSync(dir, { recursive: true });
    b.forEach((x, i) => writeFileSync(path.join(dir, `scene-${i + 1}.jpg`), x));
    say(`${b.length} pictures in ${dir}`);
  },
  async sheet() {
    const { sheet } = await import('../src/sheet.js'),
      name = rest[0],
      f = path.resolve(flags.out && flags.out !== true ? flags.out : `${name}.png`);
    writeFileSync(f, await sheet(name, { captions: flags.captions }));
    say(f);
  },
  // The same as pressing "make" in the app: the finished reel waits there for a person.
  // It's only approved without one when that channel's autopilot is on, and then by autopilot's own rules.
  // With --idea it's written first, by the team when Claude Code is the writer.
  async reel() {
    if (!rest[0] && !flags.idea) return say(HELP);
    const { newReel, reelDir } = await import('../src/store.js'),
      { fromChannel, makeOne, takenSlots, writeFor } = await import('../src/week.js'),
      { nextSlots, HOUR } = await import('../src/times.js'),
      { autopilot } = await import('../src/approve.js'),
      { readJson, HOME } = await import('../src/home.js'),
      ch = await whichChannel(),
      { id, ...r } = flags.idea ? await written(ch, writeFor) : await script(rest[0]),
      [slot] = nextSlots(ch.times, 1, Date.now() + (ch.autopilot.on ? ch.autopilot.hold : 1) * HOUR, takenSlots(ch.id));
    let made = await makeOne(newReel({ ...fromChannel(ch), ...r, ...(slot ? { slot } : {}) }).id, step);
    endStep();
    if (made.state !== 'ready') throw new Error(made.error ?? "It couldn't be made.");
    if (ch.autopilot.on) made = autopilot(made.id);
    const running = readJson(path.join(HOME, 'running.json')),
      up =
        running &&
        (await fetch(`http://127.0.0.1:${running.port}/api/hello`, { signal: AbortSignal.timeout(1500) }).then(
          (q) => q.json(),
          () => null,
        )),
      at = path.join(reelDir(made.id), 'reel.mp4');
    made.made.checks.forEach((c) => say(`${c.level === 'stop' ? 'Has to be fixed' : 'Have a look'}: ${c.text}`));
    say(`${made.made.duration.toFixed(1)} seconds: ${at}`);
    say(
      made.state === 'scheduled'
        ? `Autopilot is on for "${ch.name}", so it will post this ${new Date(made.slot).toLocaleString()} unless you stop it${ch.account ? '' : ' (practice: no Instagram account is connected, so nothing is really posted)'}.`
        : `It is waiting for you on the channel "${ch.name}". Nothing is posted until you press Approve.`,
    );
    say(
      up?.app === 'open-reelmaker'
        ? `Watch it: http://localhost:${running.port}/#reel/${made.id}`
        : 'To watch and approve it, open the app: npm start',
    );
  },
  async find() {
    const { understand, lookList } = await import('../src/find.js'),
      got = understand(rest.join(' '));
    if (got.look) return say(JSON.stringify(got));
    // no look named, but something to talk about: the best look gets picked with everything else
    if (got.topic) return say(JSON.stringify({ topic: got.topic, ...(got.voice ? { voice: got.voice } : {}) }));
    const list = lookList(),
      w = Math.max(...list.map((l) => l.type.length)) + 2;
    say(`Pick a look, or just say what it's about.\n\n${list.map((l) => `  ${l.type.padEnd(w)}${l.title}`).join('\n')}`);
    process.exitCode = 2;
  },
  async say() {
    const [name, ...words] = rest,
      { voices } = await import('../src/pieces.js'),
      { sample } = await import('../src/voice/speak.js'),
      { wav } = await import('../src/sound/mix.js'),
      { HOME } = await import('../src/home.js');
    if (!voices[name]) throw new Error(`There is no voice called "${name ?? ''}". Try: ${Object.keys(voices).join(', ')}`);
    const l = await sample(name, flags.language ?? 'en', words.join(' ') || undefined, path.join(HOME, 'cache', 'say')),
      f = path.resolve(flags.out && flags.out !== true ? flags.out : `${name}.wav`);
    writeFileSync(f, wav([l.audio], l.rate));
    say(f);
  },
  async prompt() {
    const { buildPrompt } = await import('../src/write/prompt.js'),
      { reels } = await import('../src/store.js'),
      ch = flags.channel ? await whichChannel() : {},
      want = await wants(),
      plain = want.voiceStyle ? {} : await voiceFlag();
    say(
      buildPrompt({
        idea: rest.join(' '),
        count: +(flags.count ?? 1),
        channel: { ...ch, ...plain },
        ...want,
        past: reels()
          .filter((r) => !ch.id || r.channel === ch.id)
          .map((r) => r.title),
      }),
    );
  },
  async pack() {
    const { editorPack } = await import('../src/make.js'),
      r = await script(rest[0]);
    say(await editorPack(r, outFor(r), (v) => step('picture', v)));
  },
  async check() {
    const r = await script(rest[0]);
    say(`"${r.title}" is fine: ${r.scenes.length} scenes.`);
  },
  async list() {
    const p = await import('../src/pieces.js');
    for (const [t, o] of Object.entries({
      Looks: p.styles,
      Captions: p.captions,
      Music: p.music,
      Characters: p.characters,
      'Ways of speaking': p.voices,
      Scenes: p.scenes,
    }))
      say(
        `\n${t} (${Object.keys(o).length})\n` +
          Object.entries(o)
            .map(([k, v]) => `  ${k.padEnd(14)} ${v.about ?? v.title ?? ''}`)
            .join('\n'),
      );
    say(
      '\nPlain voices\n' +
        Object.values(p.languages)
          .map((l) => `  ${l.title}: ${Object.keys(l.voices).join(', ')}`)
          .join('\n'),
    );
  },
};
function open(url) {
  const [c, a] =
    process.platform === 'darwin'
      ? ['open', [url]]
      : process.platform === 'win32'
        ? ['cmd', ['/c', 'start', '', url]]
        : ['xdg-open', [url]];
  const p = spawn(c, a, { stdio: 'ignore', detached: true });
  p.on('error', () => {});
  p.unref();
}
if (!existsSync(new URL('../node_modules/@napi-rs/canvas', import.meta.url)) && !process.env.npm_config_user_agent) {
  try {
    await import('@napi-rs/canvas');
  } catch {
    console.error('Run "npm install" in this folder first.');
    process.exit(1);
  }
}
try {
  await (commands[what] ?? commands.help)();
} catch (e) {
  endStep();
  console.error(process.env.OPEN_REELMAKER_DEBUG ? e : e.message);
  process.exit(1);
}
