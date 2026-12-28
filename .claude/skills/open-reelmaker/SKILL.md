---
name: "open-reelmaker:"
description: "Make a finished vertical video (a reel) in a given style with Open-ReelMaker, and leave it waiting for approval. Use for anything that starts with /open-reelmaker, and whenever someone asks for a reel, short or vertical video."
argument-hint: "[style] [what it's about]"
---
The person typed `/open-reelmaker: $ARGUMENTS`

Make one reel from that, start to finish. Don't hand steps back to them.

1. If there is no `node_modules` folder here, run `npm install` first.
2. Run `node bin/open-reelmaker.js find "$ARGUMENTS"`.
   - It prints JSON with `look`, `topic` and maybe `voice`: go on.
   - It prints a list instead: they typed no style, or one that doesn't exist. Show them the list as it is, with the ones it says would suit, and ask which one. Stop there.
3. No topic? Pick a good one yourself that suits the look and their channel, small and specific, and say in one line which one you picked. Don't ask.
4. Run `node bin/open-reelmaker.js prompt "<topic>" --style <look>`, with `--voice <voice>` if there was one. If they have more than one channel, ask which one it's for (this is the only other question you may ask) and add `--channel "<name>"` here and in step 7. Follow what it prints and write the script. Save it as `out/<short-name>/script.json`.
5. Run `node bin/open-reelmaker.js check <file>` and fix everything it lists.
6. Run `node bin/open-reelmaker.js still <file> --out out/<short-name>` and look at every picture. Fix lines that are too long, pictures that don't show what is said, and shots that all look the same. Check again.
7. Run `node bin/open-reelmaker.js reel <file>`. This makes the video and puts it in the app. The first time it also downloads the voice, 205 MB. If it says something has to be fixed, fix it and run it again.
8. Tell them, in a few short lines: what the reel is about, where the video is, the link or how to open the app, which facts to check, and what it said about posting.

Never post, approve or schedule anything yourself, and never switch autopilot on. Posting is the person's step, with the Approve button in the app. The one exception is a channel where the person has already switched autopilot on: then `reel` schedules it by autopilot's own rules, and you tell them when it goes out and that they can still stop it.
