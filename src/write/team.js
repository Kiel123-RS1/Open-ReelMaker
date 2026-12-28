// A small studio instead of one writer. Each job goes to a model that suits it:
//   planner   decides the week: seven different ideas, each with the look, captions, voice and music that suit it
//   writer    writes one script at a time from its plan
//   editor    cuts and corrects it
//   voice     directs the reading: which voice, what to lean on, where to stop. The built-in voice does the talking
//   checker   looks at the finished video, frame by frame, and reports mistakes
// All of it runs through Claude Code on this computer. Models and effort can be changed in Settings.
import { captions, voices, music } from '../pieces.js';
import { OWN, allowedLooks, allowedCaptions, settled, choose, menu } from './pick.js';
import { buildPrompt, fixPrompt, audience } from './prompt.js';
import { readJson, checkScript, readingOf, sayAsOf } from './script.js';
import { writers } from './writers.js';

export const ROLES = {
  planner: { title: 'Planner', does: 'plans the week', model: 'claude-opus-5-6', effort: 'high' },
  writer: { title: 'Writer', does: 'writes each script', model: 'claude-sonnet-5-6', effort: 'high' },
  editor: { title: 'Editor', does: 'edits each script', model: 'claude-opus-5-6', effort: 'high' },
  voice: { title: 'Voice director', does: 'directs the voiceover', model: 'claude-sonnet-5-6', effort: 'high' },
  checker: { title: 'Checker', does: 'checks the finished video', model: 'claude-opus-5-6', effort: 'high' },
};
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
export const crew = (settings = {}) =>
  Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, { ...r, ...(settings.team?.[k] ?? {}) }]));
// The team works when Claude Code is the writer, unless it's switched off.
export const teamOn = (settings = {}) => settings.writer === 'claude' && settings.teamOn !== false;

// ask(role, prompt, pictures) -> text
export const asker = (settings) => {
  const c = crew(settings);
  return (role, prompt, pictures) =>
    writers.claude.ask(prompt, settings, { model: c[role].model, effort: c[role].effort, pictures });
};
const json = async (ask, role, prompt, pictures) => {
  try {
    return readJson(await ask(role, prompt, pictures));
  } catch (e) {
    if (!/script|cut off|JSON/i.test(e.message)) throw e; // a real failure, such as a plan limit
    return readJson(await ask(role, `${prompt}\n\nYour last answer couldn't be read. Reply with the JSON only.`, pictures));
  }
};

// ---------- 1. the plan
export function planPrompt({ count, channel = {}, past = [], ideas = [], idea = '', media = [], recent = [], ...want }) {
  const fixed = settled(channel, want, idea),
    looks = allowedLooks(fixed.style ? { styles: [fixed.style] } : channel, media),
    caps = allowedCaptions(channel),
    always = (v) => `\nThe person has chosen this: ${v}. Use it for every reel.`;
  return `You plan short vertical videos (reels) for an Instagram account. A writer, an editor and a voice director work from your plan, so be specific. Plan ${count === 1 ? 'one reel' : `${count} reels for one week`}. Reply with JSON only.

${audience(channel)}
${idea ? `\nTHE IDEA (use exactly this)\n${idea}\n` : ''}${ideas.length ? `\nIDEAS TO USE FIRST, one reel each\n${ideas.map((i) => `- ${i}`).join('\n')}\n` : ''}${
    past.length
      ? `\nALREADY MADE, so nothing close to these\n${past
          .slice(-80)
          .map((t) => `- ${t}`)
          .join('\n')}\n`
      : ''
  }
A GOOD PLAN
- One small, specific thing per reel, that this account's people would send to a friend. Not a topic: a point.
- ${count > 1 ? 'The week has range: a how-to, a small story, an opinion, something to save, something funny. No two reels share a format, a look, a caption style or a voice, and the music changes too.' : 'Pick the format that suits it: a how-to, a small story, an opinion, a list worth saving, a joke.'}
- Pick the look because the subject belongs in it: a receipt for money, a bus sign for a commute. Then the captions, the voice and the music, so that all four feel like one decision. A voice can play against the subject when that's the joke.
- Match the energy: fast cuts, heavy captions and a loud voice for something urgent; slow, small and quiet for something tender. Never pick a thing only because it's unusual.
- Anything the idea itself asks for by name (a look, captions, a voice, music) is settled. Use exactly that.
- Say what the first line does to someone who was about to scroll, and what the last line leaves them with.
- Nothing that needs a statistic, price, law, or medical or money claim you can't be sure of. ${channel.autopilot?.on ? 'These may go out without a person checking facts, so avoid topics that need any.' : 'If a claim needs checking, say so in "risk".'}
- No real private people, no lyrics, no characters or catchphrases that belong to someone else.
${recent.length ? `- Looks used lately, so prefer others: ${recent.slice(-20).join(', ')}.\n` : ''}
LOOKS
${looks.map((s) => `- ${s.name}: ${s.about} For ${s.goodFor.slice(0, 4).join(', ')}.${s.story ? ' (animated story: drawn people act it out)' : ''}${s.turns ? ' (two speakers taking turns)' : ''}`).join('\n')}

CAPTION STYLES (how the spoken words appear)${fixed.captionStyle ? always(fixed.captionStyle) : `\n${caps.length ? '' : `- ${OWN}: the captions drawn for that look, so they always match it. Often the best choice.\n`}${menu(captions, caps.length ? caps : undefined)}`}

VOICES${fixed.voiceStyle ? always(fixed.voiceStyle) : channel.voice ? always(channel.voice) : `\n${menu(voices)}`}

MUSIC${fixed.music ? always(fixed.music) : `\n- ${OWN}: the music that goes with the look\n- none: no music at all\n${menu(music)}`}

ANSWER WITH THIS SHAPE
{"plans": [{"title": "a plain name", "idea": "the one point, in a sentence", "format": "how-to / story / opinion / list / joke / ...", "style": "a look", "captionStyle": "a caption style", "voiceStyle": "a voice", "music": "a music bed", "why": "one short line on why these four suit it", "opening": "what the first line says and why it stops people", "beats": ["what each scene does, in order, 5 to 9 of them"], "ending": "the last line's job", "risk": "a claim to check, or empty"}]}
`;
}
// Whatever the planner picked, a week never repeats a look, and what a person chose always wins.
export function tidyPlans(raw, { count, channel = {}, media = [], recent = [], idea = '', ...want }) {
  const list = (Array.isArray(raw) ? raw : (raw.plans ?? [raw])).filter((p) => p && (p.idea || p.title)).slice(0, count);
  return choose(
    list.map((p) => ({ ...p, title: String(p.title ?? p.idea).slice(0, 80) })),
    { channel, media, recent, fixed: settled(channel, want, idea) },
  );
}

// ---------- 2. the script
export const planText = (p) =>
  [
    `The point: ${p.idea}`,
    p.format && `Format: ${p.format}`,
    p.opening && `Opening: ${p.opening}`,
    Array.isArray(p.beats) && p.beats.length && `Beats:\n${p.beats.map((b, i) => `${i + 1}. ${b}`).join('\n')}`,
    p.ending && `Ending: ${p.ending}`,
    p.risk && `Has to be checked: ${p.risk}`,
    p.why && `Why it looks and sounds the way it does: ${p.why}`,
  ]
    .filter(Boolean)
    .join('\n');
export const writePrompt = (plan, { channel = {}, media = [] }) =>
  buildPrompt({
    idea: `${planText(plan)}\nWorking title: ${plan.title}`,
    channel: { ...channel, styles: [plan.style] },
    settledAlready: true,
    media,
  });

// ---------- 3. the edit
export const editPrompt = (
  script,
  plan,
  { channel = {}, others = [] },
) => `You are the editor of a short vertical video. A writer worked from a plan; you make it good enough to post. Reply with JSON only.

${audience(channel)}

THE PLAN
${planText(plan)}

THE SCRIPT
${JSON.stringify(script)}
${others.length ? `\nTHE OTHER REELS THIS WEEK, so it doesn't open or end like them\n${others.map((o) => `- ${o}`).join('\n')}\n` : ''}
EDIT IT
- Read the "say" lines out loud in your head. Cut every word that isn't doing anything. Fix what nobody would say out loud.
- The first line has to stop a thumb. If a later line would do it better, open with that one.
- Each scene has to make the next one necessary. Drop or join the ones that don't. Keep 5 to 9 scenes and 60 to 110 spoken words.
- What's on screen has to match what's said at that moment: same words for list items and numbers, right picture for the thing, right people doing the right thing. In a story, use "then" and "when" so somebody acts on the word that matters.
- The last line finishes the thought. No sudden stop, no empty "follow for more".
- Check spelling, names, sums and logic. Take out anything invented: a statistic, a quote, a price, a claim you can't be sure of. Put what a person still has to check in "facts".
- Keep the writer's scene types and field names. Lengths: on-screen text stays as short as it is now, or shorter.

ANSWER WITH THIS SHAPE
{"script": {the whole corrected script, same shape as above}, "changed": ["what you changed and why, one short line each"]}
`;

// ---------- 4. the reading
export const voicePrompt = (
  script,
  { channel = {}, own = channel.voiceStyle },
) => `You direct the voiceover of a short vertical video. A voice on this computer reads the lines; you decide how. Reply with JSON only.

Language: ${channel.language === 'fil' ? 'Taglish' : 'English'}
Voice for the whole reel: ${script.voiceStyle ?? 'not chosen'}${voices[script.voiceStyle] ? ` (${voices[script.voiceStyle].about})` : ''}

THE LINES
${script.scenes.map((s, i) => (s.say ? `${i + 1}. ${s.say}${s.voiceStyle ? `  [spoken by a character, in the voice "${s.voiceStyle}"]` : ''}` : `${i + 1}. (nothing is said)`)).join('\n')}

FOR EACH LINE
- "speed": 0.85 to 1.15, where 1 is how this voice normally talks. Slow down for the line that matters, speed up through a run-up. Most lines stay between 0.95 and 1.05.
- "stress": at most two words to lean on, copied from the line. The word that changes the meaning, not every noun. Leave it empty when nothing needs it.
- "hold": at most one word to rest on for a moment before going on, copied from the line. Only where a person telling this would stop, such as right before a turn.
FOR THE WHOLE REEL
- "sayAs": words a plain English voice would get wrong (names, places, Filipino words, brands, abbreviations), spelled in simple English the way they sound: {"Quiapo": "kee ah po"}. Letters, spaces and hyphens only. Leave out words it would read correctly.
${own ? '' : `- "voiceStyle": change the voice only if this one is clearly wrong for these lines. The voices:\n${menu(voices)}\n`}
ANSWER WITH THIS SHAPE
{"voiceStyle": "a voice", "lines": [{"line": 1, "speed": 1, "stress": [], "hold": []}], "sayAs": {}}
`;
export function direct(script, d, { own = null } = {}) {
  const out = structuredClone(script);
  if (voices[d?.voiceStyle] && !own) out.voiceStyle = d.voiceStyle;
  for (const l of Array.isArray(d?.lines) ? d.lines : []) {
    const sc = out.scenes[Number(l?.line) - 1],
      read = sc && readingOf(l, sc.say);
    if (read) sc.read = read;
  }
  const say = sayAsOf(d?.sayAs);
  if (Object.keys(say).length) out.sayAs = { ...out.sayAs, ...say };
  return out;
}

// ---------- 5. the check, on the finished video
export const checkPrompt = (
  reel,
  { times = [], sheets = 1 },
) => `You are the last person to look at a short vertical video before it's offered for posting. Find mistakes. Reply with JSON only.

The ${sheets > 1 ? 'pictures are sheets' : 'picture is a sheet'} of frames from the finished video, in order, labelled with scene number and second. There are three per scene: just after the cut, the middle, and just before the next cut.

THE SCRIPT IT WAS MADE FROM
${reel.scenes.map((s, i) => `Scene ${i + 1}${times[i] ? ` (${times[i][0].toFixed(1)} to ${times[i][1].toFixed(1)} s)` : ''}, ${s.type}\n  said: ${s.say || '(nothing)'}\n  shown: ${JSON.stringify(s.show)}`).join('\n')}

UNDER THE POST
${reel.caption}
${(reel.hashtags ?? []).join(' ')}

LISTED FOR A PERSON TO CHECK
${(reel.facts ?? []).map((f) => `- ${f}`).join('\n') || '(nothing)'}

LOOK FOR
- Words: spelling, grammar, wrong names, sums that don't add up, a line that contradicts another, a sentence that stops halfway.
- Pictures: the wrong thing for what's being said, text cut off or covered, captions over something that has to be read, an empty or broken frame, a person doing something that doesn't fit.
- Claims: anything stated as fact that could be wrong and isn't on the list above.
- The post caption: mistakes, or something the video doesn't back up.
Only report real mistakes that a viewer would notice or that would embarrass the account. Matters of taste are not mistakes. The frames are stills, so a movement caught halfway isn't one either. If it's fine, say so.

ANSWER WITH THIS SHAPE
{"fine": true or false, "mistakes": [{"scene": 1, "what": "what's wrong, in plain words", "fix": {"say": "the corrected line, only if it changes", "show": {the corrected fields, only those that change}}}], "caption": "the corrected post caption, only if it has to change", "facts": ["a claim to add to the list, if one is missing"]}
Use "scene": 0 for something that isn't in one scene. Leave "fix" out when you can't fix it with words.
`;
// Puts the checker's corrections into the script. Returns what was changed and what is left for a person.
export function applyFixes(reel, found) {
  const next = structuredClone(reel),
    fixed = [],
    left = [];
  for (const m of Array.isArray(found?.mistakes) ? found.mistakes : []) {
    const what = String(m?.what ?? '')
        .trim()
        .slice(0, 240),
      sc = next.scenes[Number(m?.scene) - 1];
    if (!what) continue;
    const f = m.fix && typeof m.fix === 'object' ? m.fix : null,
      say = typeof f?.say === 'string' && f.say.trim() && f.say.trim() !== sc?.say ? f.say.trim() : null,
      show = f?.show && typeof f.show === 'object' && !Array.isArray(f.show) && Object.keys(f.show).length ? f.show : null;
    if (sc && !sc.recording && (say || show)) {
      if (say) sc.say = say;
      if (show) sc.show = { ...sc.show, ...show };
      fixed.push(`Scene ${m.scene}: ${what}`);
    } else left.push(sc ? `Scene ${m.scene}: ${what}` : what);
  }
  if (typeof found?.caption === 'string' && found.caption.trim() && found.caption.trim() !== next.caption) {
    next.caption = found.caption.trim();
    fixed.push('The post caption was corrected.');
  }
  const more = (Array.isArray(found?.facts) ? found.facts : [])
    .map(String)
    .filter((f) => f.trim() && !(next.facts ?? []).includes(f));
  if (more.length) next.facts = [...(next.facts ?? []), ...more];
  return { next, fixed, left, facts: more };
}

// ---------- all of it, up to the finished script
async function inTurns(list, atOnce, job) {
  const out = new Array(list.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(atOnce, list.length) }, async () => {
      while (i < list.length) {
        const k = i++;
        out[k] = await job(list[k], k);
      }
    }),
  );
  return out;
}
/* request: { count, channel, past, ideas, idea, media, recent, style, captionStyle, voiceStyle, music }
   Returns [{ script, problems, notes }], like writeScripts does. */
export async function teamScripts(request, settings, { ask = asker(settings), onStep = () => {} } = {}) {
  const { channel = {} } = request,
    c = crew(settings);
  onStep('planning', 0, request.count);
  const plans = tidyPlans(await json(ask, 'planner', planPrompt(request)), request);
  if (!plans.length) throw new Error("The planner's answer had no plans in it. Try again.");
  let done = 0,
    failed = null;
  onStep('writing', 0, plans.length);
  const got = await inTurns(plans, 3, async (plan, i) => {
    const log = {
        plan: planText(plan),
        edits: [],
        voice: '',
        fixed: [],
        models: Object.fromEntries(Object.entries(c).map(([k, r]) => [k, `${r.model}, ${r.effort}`])),
      },
      keep = { style: plan.style, captionStyle: plan.captionStyle, voiceStyle: plan.voiceStyle, music: plan.music },
      own = settled(channel, request, request.idea).voiceStyle || channel.voice; // the person chose the voice, so nobody here changes it
    const one = (raw) => ({ ...(Array.isArray(raw) ? raw[0] : (raw.reels?.[0] ?? raw)), ...keep });
    let r;
    try {
      r = checkScript(one(await json(ask, 'writer', writePrompt(plan, request))));
    } catch (e) {
      failed ??= e;
      return {
        script: { ...checkScript({ title: plan.title, ...keep }).script, team: log },
        problems: [`The script didn't get written: ${e.message}`],
        notes: [],
        none: true,
      };
    }
    // the editor. If its version breaks a rule it gets one chance to fix that, and the writer's version is kept otherwise
    try {
      const e = await json(
        ask,
        'editor',
        editPrompt(r.script, plan, {
          channel,
          others: plans.filter((_, k) => k !== i).map((p) => `${p.title}: ${p.opening ?? p.idea}`),
        }),
      );
      let edited = checkScript({ ...r.script, ...one(e.script ?? e) });
      if (edited.problems.length)
        edited = checkScript({ ...edited.script, ...one(await json(ask, 'editor', fixPrompt(edited.script, edited.problems))) });
      if (edited.problems.length <= r.problems.length) {
        r = edited;
        log.edits = (Array.isArray(e.changed) ? e.changed : []).map((t) => String(t).slice(0, 200)).slice(0, 8);
      }
    } catch (e) {
      r.notes.push(`The editor didn't get to this one: ${e.message}`);
    }
    try {
      const v = await json(ask, 'voice', voicePrompt(r.script, { channel, own }));
      r.script = direct(r.script, v, { own });
      log.voice = r.script.voiceStyle;
    } catch (e) {
      r.notes.push(`The voice wasn't directed: ${e.message}`);
    }
    onStep('writing', ++done, plans.length);
    return { ...r, script: { ...r.script, team: log } };
  });
  if (got.every((g) => g.none)) throw failed; // nothing at all came back, so say why
  return got.map(({ none, ...g }) => g);
}
