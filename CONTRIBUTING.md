# Adding to Open-ReelMaker

The easiest and most useful thing to add is a piece for the library. One file, one pull request.

| Folder | What a file is | How big |
| --- | --- | --- |
| `styles/` | a look | 40 lines for a simple one, up to 300 |
| `captions/` | a caption style, start from `_template.js` | 15 to 60 lines |
| `drawings/` | a picture of one thing, drawn in code | 15 to 60 lines |
| `scenes/` | a kind of scene, like "list" or "number" | about 20 lines |
| `voices/` | a way of reading: which voices to mix, how fast, how high, how much air. Start from `_template.js` | 15 lines |
| `music/` | a music bed, written as notes | 15 to 60 lines |
| `characters/` | someone who can host | 100 to 200 lines |
| `languages/` | how a language is read out | depends |

There's nothing to register. The app, the writer's instructions and the tests all read the folders. After adding a look, run `node src/commands.js` so it gets its own `/open-reelmaker:` command.

## Set up

```
npm install
npm test
```

The code is formatted with Prettier (`npx prettier --write yourfile.js`).

Drawing doesn't need the voice, so you can work on a look without downloading it.

## Add a look

Copy `styles/_template.js` to `styles/yourname.js` and change the name. Then draw a sheet:

```
node bin/open-reelmaker.js sheet yourname
```

That writes `yourname.png`: every kind of scene, at its start, middle and end. Change the file, run it again.

A look is an object with a `draw(s, K)` function that paints one frame on a 1080 by 1920 canvas. `s` tells you what is going on, `K` has the tools.

| | |
| --- | --- |
| `s.x` | the canvas, a normal 2D context |
| `s.t`, `s.d`, `s.i` | seconds into this scene, its length, its number |
| `s.blocks` | what to show: `{ kind, text, at }`. `at` is the second the voice says it |
| `s.beat(b)` | how many drawings ago block `b` landed: 0, 1, 2 and so on |
| `s.keep(key, make)` | makes something once and remembers it. Use it for paper, textures and shadows |
| `s.actor(name, {...})` | draws a character whose mouth follows the voice |
| `K.drawBlocks(s, box, skin)` | lays out all the blocks with your fonts and colours |
| `K.drawCaption(s, {...})` | your captions |
| `K.camera(s)` | cuts in on what matters. Draw after it, then `s.x.restore()` |
| `K.pictogram`, `K.halftone`, `K.dither`, `K.sticker` | an emoji as ink dots, pixels or a sticker |

The kinds of block are `big`, `small`, `title`, `item`, `row`, `total`, `number`, `picture`, `no`, `yes` and `photo`. `drawBlocks` handles them all, so a first version can be very short.

What makes a look good here:

- **It comes from something real.** A receipt, a blackboard, a bus sign. Not "modern" or "gradient".
- **Things land and stay.** Hard cuts, a few held drawings, no words gliding or floating in. Smooth easing on everything is what makes a video look machine-made.
- **It moves on the word.** Use `at`. Don't make up your own timing.
- **It reads on a phone,** with the bottom fifth left clear for Instagram's own buttons.
- **It's yours.** Don't copy a creator's video, a brand or a known character.

### Shorter ways to a look

Files in `styles/` that start with `_` aren't looks. They are helpers that do most of the work:

| Helper | For |
| --- | --- |
| `styles/_world.js` | a place or an object with the words on it. You draw the back, say where the words go, and what moves |
| `styles/_clip.js` | a way to edit the person's own clips. See `styles/hype-cut.js` |
| `styles/_film.js` | an animated story in a new material. See `styles/woodcut.js` |

Give every look a `goodFor` list. That's how it gets picked for the right idea. Voices and music take one too, and captions are picked by their `about` line.

## Add to the stories

Nineteen looks play little animated films. They share one set of people, places and things, so whatever you add works in all of them.

| File | What's in it |
| --- | --- |
| `src/draw/places.js` | rooms and streets, drawn in layers from far to near |
| `src/draw/people.js` | who there is, their moods (`FEELINGS`) and what they can do (`ACTIONS`) |
| `src/draw/things.js` | what they can hold |
| `src/draw/pens.js`, `src/draw/pens-more.js` | the materials: ink, clay, shadow, pencil, thread, marker, paper, woodcut and others |
| `src/draw/filters.js` | what can be done to the whole picture afterwards: pixels, mosaic, two inks, comic dots |

Everything is made of `pen.shape`, `pen.stroke`, `pen.limb` and `pen.mark`, never drawn straight on the canvas. That's how one kitchen can be clay in one reel and embroidery in the next. An action is one line: where the hands go, measured from the chest.

People don't slide from pose to pose. They pull back a little, swing past, and settle, with the body first and the hands last. If you change that, look at it frame by frame.

## Add a voice style

Copy `voices/_template.js`, then listen:

```
node bin/open-reelmaker.js say yourname
```

To send a voice through something, like a phone, a radio or a cave, set `through`. The list is in `src/voice/through.js`.

## Add a drawing

The quickest way to help. Copy a file in `drawings/`, change the name, and draw one thing on a 400 by 400 square with flat colours and a dark outline. Pick things emoji don't have: a rice cooker, a jeepney, a contract, a broken charger. Every look then turns it into its own print, chalk or pixels. Say in `about` exactly what it shows, because the AI picks by that line.

## Add a scene

See `scenes/list.js`. Give the fields a short description, because the AI reads it to decide how to fill them in. Return blocks, and every look can draw it.

## Add music

See `music/plucks.js`. You get instruments (`k.pluck`, `k.bass`, `k.kick` and others in `src/sound/instruments.js`) and `b(n)`, which turns beats into seconds. Write something that sits under a voice. Don't write a tune people would recognise.

## Everything else

Bugs, posting, the app's pages: the code is in `src/`, with no build step. [How it works](docs/how-it-works.md) says what is where. Changes to anything that posts need a test in `test/posting.test.js`, which runs against a pretend Instagram and never the real one.

## Licence and AI

By sending something in, you agree it's published under the MIT licence. Using AI to help is fine. You need to have looked at the result, and it needs to be yours to give.

Add yourself to the `author` line in your file.
