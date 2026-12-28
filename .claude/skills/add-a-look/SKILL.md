---
name: add-a-look
description: Add a new look (visual style) to Open-ReelMaker. Use when someone wants a new style, theme or look for reels.
---
1. Read the "Add a look" part of `CONTRIBUTING.md`, `styles/_template.js`, and one or two styles close to the idea.
2. Start from a real object or place, not from an adjective. Don't copy a creator's video, a brand or a known character.
3. Copy the template to `styles/<name>.js`. Fonts must be in `fonts/`, or be added there with an OFL or Apache licence and its copyright line.
4. Run `node bin/open-reelmaker.js sheet <name>` and look at the picture. Check that nothing touches the edges, that long words fit, and that the captions are easy to read over the background. Repeat until it's good.
5. Run `npm test`.
