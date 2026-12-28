// Takes an approved reel and posts it, once. Channels without a connected account only practise.
import path from 'node:path';
import { reel as getReel, saveReel, changeReel, channel as getChannel, key, reelDir } from '../store.js';
import { stillApproved } from '../approve.js';
import { fullCaption } from '../write/script.js';
import { publish, status } from './instagram.js';
import { LATE } from '../times.js';

export async function send(id, now = Date.now(), sleep) {
  const r = getReel(id),
    ch = getChannel(r?.channel);
  if (!r || r.state !== 'scheduled') return r;
  if (!ch) return saveReel({ ...r, state: 'ready', approval: null, error: 'Its channel was removed.' });
  const no = stillApproved(r, ch);
  if (no) return saveReel({ ...r, state: 'ready', approval: null, error: no });
  if (now - r.slot > LATE)
    return saveReel({
      ...r,
      state: 'missed',
      approval: null,
      error: 'The computer was off or the app was closed at posting time. Pick a new time.',
    });
  if (!ch.account) return saveReel({ ...r, state: 'posted', post: { practice: true, at: now } });
  const k = key(ch.id);
  if (!k?.token)
    return saveReel({ ...r, state: 'failed', approval: null, error: 'The Instagram key is missing. Connect the account again.' });
  saveReel({ ...r, state: 'posting', post: { step: 'starting' } });
  try {
    const done = await publish(
      {
        account: ch.account.id,
        token: k.token,
        file: path.join(reelDir(id), 'reel.mp4'),
        caption: fullCaption(r),
        coverAt: r.made.coverAt,
        aiLabel: ch.aiLabel !== false,
      },
      (p) => changeReel(id, { post: p }),
      sleep,
    );
    return changeReel(id, { state: 'posted', error: null, post: { ...done, at: Date.now() } });
  } catch (e) {
    return e.unsure
      ? changeReel(id, { state: 'unsure', error: e.message })
      : changeReel(id, { state: 'failed', approval: null, error: e.message });
  }
}

// After a crash or a lost answer, asks Instagram what happened instead of guessing.
export async function settle(id) {
  const r = getReel(id);
  if (!r || !['unsure', 'posting'].includes(r.state)) return r;
  const back = (error) => changeReel(id, { state: 'failed', approval: null, error });
  if (r.post?.step !== 'publishing') return back('The app closed while it was sending. Nothing was posted.'); // the last step had not started
  const ch = getChannel(r.channel),
    k = ch && key(ch.id);
  if (!k) return changeReel(id, { state: 'unsure', error: 'It may or may not be up. Look on Instagram.' });
  try {
    const s = (await status(r.post.container, k.token)).status_code;
    if (s === 'PUBLISHED') return changeReel(id, { state: 'posted', error: null, post: { ...r.post, at: Date.now() } });
    if (s === 'FINISHED' || s === 'EXPIRED' || s === 'ERROR') return back('It was not posted. Pick a time and approve it again.');
  } catch {
    /* still can't tell */
  }
  return changeReel(id, { state: 'unsure', error: 'It may or may not be up. Look on Instagram.' });
}
// For when only a person can tell.
export const answer = (id, up) => {
  const r = getReel(id);
  if (r?.state !== 'unsure') throw new Error('Nothing to answer here.');
  return changeReel(
    id,
    up
      ? { state: 'posted', error: null, post: { ...r.post, at: Date.now() } }
      : { state: 'failed', approval: null, error: "You said it isn't up. Pick a time and approve it again." },
  );
};
