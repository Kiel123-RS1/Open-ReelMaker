// The instructions for whichever AI writes the scripts. The lists of scenes and styles are filled in
// from the folders, so a new scene or style is offered to the writer without touching this file.
import { scenes, styles, drawings, voices, captions, music } from '../pieces.js';
import { OWN, allowedLooks, allowedCaptions, settled, shortlist, menu } from './pick.js';

const fieldLine = (k, f) =>
  `    - ${k}${f.need ? '' : ' (optional)'}: ${f.about}${f.max ? `, at most ${f.max} characters${f.kind === 'list' || f.kind === 'pairs' ? ' each' : ''}` : ''}`;

export const audience = (channel = {}) =>
  `WHO IT IS FOR
${channel.about ? `The account: ${channel.about}` : 'A general audience.'}
${channel.audience ? `The people watching: ${channel.audience}\n` : ''}${channel.voiceNotes ? `How it should sound: ${channel.voiceNotes}\n` : ''}Language: ${channel.language === 'fil' ? 'natural Taglish, the way people in the Philippines really talk' : 'English a 12-year-old could follow'}`;
// settledAlready: a planner has chosen how it looks and sounds, so the writer only writes.
export function buildPrompt({
  count = 1,
  idea = '',
  channel = {},
  past = [],
  ideas = [],
  media = [],
  recent = [],
  settledAlready = false,
  ...want
}) {
  // One writer doing everything gets the ones that suit the subject, not all of them: a small model loses the thread in a list of 300.
  const about = [idea, ...ideas, channel.about, channel.audience].filter(Boolean).join(' '),
    fixed = settledAlready ? {} : settled(channel, want, idea),
    some = (set, n) => shortlist(set, about, n),
    looks = allowedLooks(fixed.style ? { styles: [fixed.style] } : channel, media),
    near = new Set(shortlist(Object.fromEntries(looks.map((s) => [s.name, s])), about, Math.max(24, count * 3), recent)),
    allowed = looks.filter((s) => near.has(s.name)),
    caps = allowedCaptions(channel),
    pick = {
      captionStyle: !settledAlready && !fixed.captionStyle,
      voiceStyle: !settledAlready && !fixed.voiceStyle && !channel.voice,
      music: !settledAlready && !fixed.music,
    };
  const types = Object.values(scenes).filter((s) => s.name !== 'photo' || media.length);
  return `Write ${count === 1 ? 'one short vertical video (a reel)' : `${count} different short vertical videos (reels)`} for Instagram. A program turns what you write into the finished video: a voice reads each "say" line, and each scene draws what is in "show". Reply with JSON only.

${audience(channel)}
${idea ? `\nTHE IDEA\n${idea}\n` : ''}${ideas.length ? `\nIDEAS TO USE FIRST\n${ideas.map((i) => `- ${i}`).join('\n')}\n` : ''}${
    past.length
      ? `\nALREADY MADE, so don't repeat these or anything close to them\n${past
          .slice(-60)
          .map((t) => `- ${t}`)
          .join('\n')}\n`
      : ''
  }${media.length ? `\nTHEIR OWN PHOTOS AND CLIPS (only use these file names)\n${media.map((m) => `- ${m}`).join('\n')}\n` : ''}
HOW TO WRITE IT
- Pick one small, specific thing. "Why the hole in a plane window is there" beats "Amazing plane facts".
- The first line has to work on someone with their thumb already moving. Say the odd, useful or uncomfortable part first. No greetings, no "did you know", no "in this video".
- Then earn the next ten seconds, one point per scene. Each scene should make the next one necessary.
- Talk like one person to another. Short sentences. Contractions. Concrete nouns, real amounts, real situations.
- Leave out: "game-changer", "unlock", "level up", "here's the thing", "let that sink in", lists of three adjectives, and questions nobody asked.
- End by finishing the thought. The ask comes last and is one small thing.
- 5 to 8 scenes (up to 10 in a story), 60 to 110 spoken words in all. Vary the scene types. Every "say" ends in a full stop, question mark or exclamation mark.
- "show" is not a transcript. Put the few words that matter on screen, and reuse the exact words from "say" for list items and numbers, because they appear at the moment the voice says them.
- Mark one important word or phrase per scene with *stars* in "show". Never in "say".
- No dashes as punctuation. No hashtags or emoji in "say".

BE HONEST
- Never invent a statistic, study, quote, price, law, or medical or money claim. If you aren't sure, leave it out or write it as an opinion.
- Put every claim a person should check before posting into "facts", in plain words. Leave it empty if there are none.
${channel.autopilot?.on ? "- These may be posted without a person checking the facts, so pick topics that don't need any: how-tos, opinions, small stories, things anyone can see for themselves. If a claim slips in, still list it.\n" : ''}- Don't write about private people, and don't put words in a real person's mouth.
- Don't use lyrics, film lines, or characters and catchphrases that belong to someone else.

SCENES YOU CAN USE
${types
  .map(
    (s) =>
      `- "${s.name}": ${s.about}\n${Object.entries(s.fields)
        .map(([k, f]) => fieldLine(k, f))
        .join('\n')}\n    e.g. ${JSON.stringify({ type: s.name, ...s.example })}`,
  )
  .join('\n')}

DRAWINGS (use the name as a "picture", only when it is exactly the thing being talked about)
${Object.values(drawings)
  .map((d) => `- "${d.name}": ${d.about}`)
  .join('\n')}

LOOKS (pick the one the subject belongs in${count > 1 ? ', and use a different one for each reel' : ''})
${allowed.map((s) => `- "${s.name}": ${s.about} Good for ${s.goodFor.join(', ')}.${s.story ? ' (story)' : ''}${s.needsMedia ? ' (their clips)' : ''}${s.turns ? ' Scenes take turns between two speakers, so write it as a conversation.' : ''}`).join('\n')}

${
  media.length && allowed.some((s) => s.needsMedia)
    ? `THEIR CLIPS
Looks marked "their clips" are edits of the person's own footage. Any scene can have "clip": "one of the file names above" next to "say", and that clip plays behind it. You can't see the clips, so go by the file names. Leave "clip" out when a name tells you nothing, and one is picked.

`
    : ''
}${
    allowed.some((s) => s.story)
      ? `STORIES
Looks marked "story" are little animated films. For those, use mostly "shot" scenes, one per line, 7 to 10 of them. Someone wants something, something small gets in the way, and the last line changes how the first one feels. Show it, don't explain it: let people do things on the word that matters ("then" and "when"). Change the frame from shot to shot. Make up your own people and events. When a person in the story says a whole line themselves, give that scene its own "voiceStyle" next to "say", and put "speaks" after their name in "who".

`
      : ''
  }${
    pick.voiceStyle
      ? `VOICES (pick the one that fits this reel)
${some(voices, 20)
  .map((n) => `- "${n}": ${voices[n].about} Good for ${voices[n].goodFor.join(', ')}.`)
  .join('\n')}

`
      : ''
  }${
    pick.captionStyle
      ? `CAPTION STYLES (how the spoken words appear. They have to suit the look)
${caps.length ? '' : `- ${OWN}: the captions drawn for the look you picked, so they always match it. Often the best choice\n`}${menu(captions, caps.length ? caps : some(captions, 20))}

`
      : ''
  }${
    pick.music
      ? `MUSIC
- ${OWN}: the music that goes with the look
- none: no music at all
${menu(music)}

`
      : ''
  }THE POST CAPTION
Two to five short lines that add something the video didn't say, then the ask. 3 to 6 specific hashtags, not #fyp or #viral.

ANSWER WITH THIS SHAPE${count > 1 ? `, as {"reels": [ ... ${count} of these ... ]}` : ''}
{"title": "a plain name for this reel", "style": "one of the looks", ${pick.voiceStyle ? '"voiceStyle": "one of the voices", ' : ''}${pick.captionStyle ? '"captionStyle": "one of the caption styles", ' : ''}${pick.music ? '"music": "one of the music beds", ' : ''}"scenes": [{"type": "hook", "say": "...", "show": {...}}, ...], "caption": "...", "hashtags": ["..."], "facts": ["..."]}
`;
}
export const fixPrompt = (script, problems) =>
  `This reel script has mistakes that stop it from being made:\n${problems.map((p) => `- ${p}`).join('\n')}\n\nFix only those and reply with the whole corrected script as JSON, in the same shape.\n\n${JSON.stringify(script)}`;
