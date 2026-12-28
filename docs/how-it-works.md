# How it works

```
idea ─► script ─► voice ─► timing ─► frames + sound ─► checks ─► Approve ─► Instagram
      src/write  src/voice  src/timeline.js  src/draw, src/sound  src/check.js  src/approve.js  src/post
```

| File | What it does |
| --- | --- |
| `src/write/prompt.js` | builds the writer's instructions from whatever is in `scenes/` and `styles/` |
| `src/write/pick.js` | picks the look, captions, voice and music for each reel. What you chose for this reel comes first, then what you named in the idea, then what the channel is set to, then whatever suits |
| `src/write/team.js` | the team of five: planner, writer, editor, voice director and checker, each with its own model and effort |
| `src/write/script.js` | what a script may contain, and the checks on it, including the arithmetic in sums |
| `src/write/writers.js` | Claude Code, a local model, or a pasted answer |
| `src/voice/` | runs Kokoro on this computer and reads the exact start of each word out of the model, so captions and animation land on the word. `tone.js` turns one voice into the styles in `voices/`: speed, pitch, pauses, warmth and room. `through.js` sends it through a phone, a radio, a cave and so on |
| `.claude/` | the `/open-reelmaker` command for Claude Code. `src/find.js` works out the style, topic and voice from what was typed, `src/commands.js` writes one command per look |
| `src/timeline.js` | turns lines into frames: when each scene cuts, when each thing lands, where the camera cuts in |
| `src/draw/` | draws a frame. `kit.js` has tools, `blocks.js` layout, `stage.js` runs a look. `story.js`, with `people.js`, `places.js`, `things.js`, `pens.js` and `pens-more.js`, plays the animated stories. `filters.js` turns a finished picture into pixels, mosaic or print |
| `src/sound/` | instruments, effects and the mix. The voice is always on top |
| `src/make.js` | puts a reel together, and the editor pack |
| `src/check.js` | looks over the finished file |
| `src/final-check.js` | shows the finished reel to the checker, makes the fixes it asks for, and has it look again |
| `src/week.js` | the weekly run |
| `src/approve.js` | the seal on an approval, and what autopilot may approve |
| `src/post/instagram.js` | the calls to Meta |
| `src/post/sender.js` | posts one approved reel, once, and sorts out what happened after a crash |
| `src/worker.js` | the clock: weekly runs and posting times |
| `src/server.js`, `src/web/` | the app's pages, only reachable from this computer |

## Rules the code keeps

- A reel goes out only if its seal still fits. The seal covers the video's SHA-256, the cover, the caption, the account and the time.
- The last call to Instagram is never repeated by itself. If the answer gets lost, the reel is marked "Check Instagram", and Instagram is asked whether it went up.
- A reel more than an hour late is not posted.
- The Instagram key never goes to the browser page, into an address, into a log, or into the project folder.
- Other websites can't press buttons here: requests need the right origin, host and header.

## Where things are kept

`~/.open-reelmaker` holds channels, settings, the voice and the Instagram key. `reels/` holds one folder per reel: `reel.json`, `reel.mp4`, `cover.jpg`, `captions.srt`, `voice.wav`, `sound.wav`. Change these with `OPEN_REELMAKER_HOME` and `OPEN_REELMAKER_REELS`.
