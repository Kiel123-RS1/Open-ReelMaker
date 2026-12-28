# Open-ReelMaker

Type an idea, or let it find its own. It writes the script, says it out loud, draws the animation, adds captions, music and sound effects, and gives you a finished reel. You watch it and press **Approve**. It posts to Instagram at the time you picked.

Once a week it can make seven of them on its own.

It's free and open source, and it runs on your own computer. There is no account, no subscription and no watermark.

It's an open-source alternative to paid reel makers like ReelFactory, written from scratch with its own code, looks and characters. It doesn't do everything they do: there are no automatic DMs, no post statistics and no competitor research. Those would make good first contributions.

![All 100 looks](docs/looks.jpg)

## What you get

- **It picks for you.** Every reel gets the look, captions, voice and music that suit its idea. Name one yourself, like "clay style, whisper voice", and it uses exactly that.
- **100 looks.** A cartoon host, a two-person podcast, recipe card, 8-bit game, newspaper, chat thread, chalkboard, receipt, train map, weather map, jeepney, sari-sari store, night drive, board game, case file, theatre, neon alley, fight poster and many more.
- **19 of them are animated stories,** where drawn people act out what the voice says: an animated film, clay stop motion, shadow puppets, a pencil flip book, embroidery, paper cut-outs, woodcut, blow-up toys, neon tubes and more. There are 11 people with 11 moods and 19 things they can do, in 10 places like a jeepney, a kitchen, a rooftop or a pier, with rain, wind and night light. They move on the word that matters.
- **17 of them edit your own clips:** documentary, hype cut, daily vlog, cinematic, split screen, before and after, cook-along, house tour, workout, product ad, street interview and more. Put your clips in the `media` folder and name them by what's in them, like `pouring-coffee.mp4`. The writer can't see your clips, so it goes by the names.
- **100 voice styles.** Calm, hyped, storyteller, whisper, documentary, movie trailer, auntie, auctioneer, late-night radio, a phone call, a stadium speaker, a robot and many more. They are all mixed from one free voice, so some are close cousins. Someone inside a story can have their own voice for one line.
- **100 caption styles.** Bus sign, karaoke, label maker, neon tube, sticky notes, typewriter, red pen and more. They work on every look except the few whose words are already part of the picture.
- **A team of five for the scripts,** if you use Claude Code. [See below](#the-weekly-team).
- **The voice runs on your computer.** Or record any line yourself.
- **15 music beds and 29 sound effects** made by code, so there is nothing to license.
- **10 drawings**, like a plane window with its hole or a pan of pressed rice, plus every emoji object, redrawn in each look's own ink, chalk, dots or pixels.
- **3 original characters** who talk in time with the voice.
- **More than one Instagram account.** Each has its own topic, looks and posting times.
- **An editor pack.** Any reel can come out in parts for Premiere Pro or After Effects: picture without captions, voice, music, effects, subtitles and a cut list.

![All 100 caption styles](docs/captions.jpg)

![A week of reels waiting for approval](docs/week.jpg)

## Start

You need a computer with Windows, macOS or Linux, about 1 GB of free space, and [Node.js](https://nodejs.org) 22 or newer (the button marked LTS).

1. Download this project and unzip it. On GitHub that's **Code**, then **Download ZIP**.
2. Double-click **Start (Windows).bat** or **Start (Mac).command**. On a Mac, right-click it and choose Open the first time.
3. Your browser opens. Set up a channel and press **Make 7 reels now**.

If you use a terminal: `npm install`, then `npm start`.

## One command in Claude Code

Open this folder in [Claude Code](https://claude.com/claude-code) and type the style you want:

```
/open-reelmaker: cartoon
```

Claude picks a topic, writes the script, looks at the pictures, makes the video and leaves it waiting for you to approve. Add a topic or a voice if you have one:

```
/open-reelmaker: animation about a boy who pays for two seats
/open-reelmaker: clay, why ice floats, whisper
```

Leave the style out and it picks the best one for the topic:

```
/open-reelmaker: why your rice sticks to the pot
```

Type `/open-reelmaker` and stop there to see every style in the menu. It never posts by itself, unless you have already switched autopilot on for that channel.

The first reel takes longer, because the voice is downloaded once (205 MB). After that a reel took about 30 to 85 seconds to make on a small 4-core cloud computer. Animated stories took up to two minutes.

## The weekly team

With Claude Code as the writer, a week goes through five jobs. Each one runs on the model that suits it, at high effort:

| Job | Model | What it does |
| --- | --- | --- |
| Planner | Opus 5.6 | finds seven different ideas and picks the look, captions, voice and music for each |
| Writer | Sonnet 5.6 | writes each script |
| Editor | Opus 5.6 | cuts it, sharpens it and corrects it |
| Voice director | Sonnet 5.6 | decides how each line is read: what to lean on and where to pause. The free voice on your computer does the talking |
| Checker | Opus 5.6 | looks through pictures of the finished video and the script for mistakes. What it can fix is fixed and looked at again. Anything else is written on the reel for you |

A week takes about 30 to 45 answers from your Claude plan, so it uses more of your limits than one writer would. You can change any model or its effort, or switch the team off, in **Settings**.

## What it costs

| | |
| --- | --- |
| Open-ReelMaker, the looks, the voice, the music | Free |
| Posting to Instagram | Free, through Meta's own API |
| Writing the scripts, pick one | **Claude Code** on your own Claude plan, or **a local model** with Ollama or LM Studio, free, or **any AI chat**: copy the instructions, paste the answer back. You can also write them yourself |

## What Approve means

You approve the finished video, not only the script. The button names the account and the time. Your approval is tied to that exact video file, cover, caption, account and time. If any of them changes afterwards, nothing is posted and it asks you again.

Before it asks you, it checks every reel: each line has to finish before its cut, no word may be missing from the captions, no scene may be empty, and the file has to play to the end. If the script makes a claim that could be wrong, it's listed for you to check.

## Autopilot

Off until you switch it on, one channel at a time. When it's on, clean reels from the weekly run are approved for you and go out at their time, never sooner than 12 hours after they were made (you can change that). Reels with facts to check, or with anything odd about them, still wait for you.

Everything it is going to post is on the Week page. You can take one back, switch autopilot off, or press **Stop all posting**.

## Connecting Instagram

Until you connect an account, everything works but nothing is really posted, so you can try the whole thing safely.

Connecting is the hard part. Meta has no simple "allow" button for tools that run on your own computer, so every person makes their own free key. You need a professional Instagram account (creator or business), a Facebook Page linked to it, and a free Meta developer account. For your own accounts you don't need Meta's app review. [The guide](docs/instagram.md) goes one click at a time.

Your key stays on your computer, in a file only you can read. It is sent to Meta and nobody else.

## Good to know

- **A checker can miss things.** It sees still pictures from the video and reads the script. It can't hear.
- **Your computer has to be on, awake and online, with Open-ReelMaker open,** when reels are made and when they go out. Instagram's API has no way to schedule a reel in advance. If a time is missed by more than an hour, it asks you for a new one instead of posting late.
- **The voices speak English.** Filipino and Taglish are there as an experiment and have a strong accent. The free Tagalog voices we found either don't allow paid work or need a big graphics card. For those languages, record your own lines.
- **Reels are marked as made with AI** on Instagram. You can change that per channel. Meta asks for the label when a video has a realistic AI voice.
- **You're responsible for what you post.** Watch it first, and check the facts it lists.

## Making it better

Every look, scene, drawing, character, music bed, caption style, voice style and language is one file in its own folder. Drop a file in and it shows up in the app, in the writer's instructions and in the tests. A caption style or a scene can be 15 lines. A simple look is about 40. [How to add one](CONTRIBUTING.md).

For coders there's a command line (`node bin/open-reelmaker.js help`), and a script is plain JSON:

```json
{
  "title": "The hole in the plane window",
  "style": "blueprint",
  "captionStyle": "videoke",
  "scenes": [
    { "type": "hook", "say": "There is a tiny hole in every airplane window.", "show": { "text": "Why is there a *hole*?", "picture": "✈️" } },
    { "type": "end", "say": "Now you can't unsee it.", "show": { "text": "Now you can't *unsee* it" } }
  ]
}
```

[How it works inside](docs/how-it-works.md).

## Licence

MIT, see [LICENSE](LICENSE). Fonts, the voice and other parts by other people are listed in [CREDITS.md](CREDITS.md). Not connected to Meta, Instagram, Anthropic or ReelFactory.
