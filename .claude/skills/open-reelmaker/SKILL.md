---
name: "open-reelmaker:"
description: "Make a finished vertical video (a reel) in a given style with Open-ReelMaker, and leave it waiting for approval. Use for anything that starts with /open-reelmaker, and whenever someone asks for a reel, short or vertical video."
argument-hint: "[style] [what it's about]"
---
The person typed `/open-reelmaker: $ARGUMENTS`

Make one reel from that, start to finish. Don't hand steps back to them.

1. If there is no `node_modules` folder here, run `npm install` first.
2. Run `node bin/open-reelmaker.js find "$ARGUMENTS"`.
   - It prints JSON with `topic` and maybe `look` and `voice`: go on. No `look` means they didn't name one, so the best one gets picked for them. Don't ask.
   - It prints a list instead: they typed nothing at all. Show them the list as it is and ask what the reel is about. Stop there.
3. A look but no topic? Pick a good one yourself that suits the look and their channel, small and specific, and say in one line which one you picked. Don't ask.
4. Hand it to the team: `node bin/open-reelmaker.js reel --idea "<topic>"`, with `--style <look>` and `--voice <voice>` only if they named one, and `--captions <name>` or `--music <name>` if they asked for those (`node bin/open-reelmaker.js list` has the names). Whatever they didn't name is picked to suit the reel, so don't fill it in yourself. It plans, writes, edits, directs the voice, makes the video and checks it for mistakes, which takes several minutes, so run it in the background or with the longest time limit. If they have more than one channel, ask which one it's for (this is the only other question you may ask) and add `--channel "<name>"`. The first time it also downloads the voice, 205 MB.
   - It worked: look at the cover and tell them, as in step 9.
   - It couldn't write (Claude Code can't be started from here, the team is switched off, or a plan limit): write it yourself with steps 5 to 8.
5. Run `node bin/open-reelmaker.js prompt "<topic>"` with the same options. Follow what it prints and write the script. Save it as `out/<short-name>/script.json`.
6. Run `node bin/open-reelmaker.js check <file>` and fix everything it lists.
7. Run `node bin/open-reelmaker.js still <file> --out out/<short-name>` and look at every picture. Fix lines that are too long, pictures that don't show what is said, and shots that all look the same. Check again.
8. Run `node bin/open-reelmaker.js reel <file>`. This makes the video and puts it in the app. If it says something has to be fixed, fix it and run it again.
9. Tell them, in a few short lines: what the reel is about, which look, captions, voice and music it got, where the video is, the link or how to open the app, which facts to check, what the checker left for them, and what it said about posting.

Never post, approve or schedule anything yourself, and never switch autopilot on. Posting is the person's step, with the Approve button in the app. The one exception is a channel where the person has already switched autopilot on: then `reel` schedules it by autopilot's own rules, and you tell them when it goes out and that they can still stop it.
