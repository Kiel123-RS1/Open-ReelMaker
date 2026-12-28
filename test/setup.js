// Every test file gets its own empty home, reels and media folders, so nothing of yours is touched.
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
export const tmp = mkdtempSync(path.join(os.tmpdir(), 'open-reelmaker-test-'));
process.env.OPEN_REELMAKER_HOME = path.join(tmp, 'home');
process.env.OPEN_REELMAKER_REELS = path.join(tmp, 'reels');
process.env.OPEN_REELMAKER_MEDIA = path.join(tmp, 'media');
process.env.OPEN_REELMAKER_PRESET = 'ultrafast';
// Nothing in the tests may ever reach the real Instagram.
process.env.OPEN_REELMAKER_GRAPH = 'http://127.0.0.1:9';
process.env.OPEN_REELMAKER_UPLOAD = 'http://127.0.0.1:9';
