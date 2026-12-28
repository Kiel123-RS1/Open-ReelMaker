import './setup.js';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, statSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  reels,
  removeReel,
  saveChannel,
  saveKey,
  newReel,
  reel,
  saveReel,
  reelDir,
  changeReel,
  channel,
  settings,
  saveSettings,
} from '../src/store.js';
import { approve, takeBack, autopilot } from '../src/approve.js';
import { fingerprint } from '../src/make.js';
import { send, settle } from '../src/post/sender.js';
import { findAccounts } from '../src/post/instagram.js';
import { tick } from '../src/worker.js';
import { HOUR } from '../src/times.js';
import { pretendInstagram } from './pretend-instagram.js';

beforeEach(() => reels().forEach((r) => removeReel(r.id))); // each test starts with no reels
const quick = async () => {};
// A reel that looks finished, with stand-in bytes for the video.
function finished(ch, extra = {}) {
  const r = newReel({
    title: 'Test reel',
    channel: ch.id,
    scenes: [{ type: 'line', say: 'Hello.', show: { text: 'Hello' } }],
    caption: 'A caption with ₱ and "quotes" & more',
    hashtags: ['#one', '#two'],
    slot: Date.now() + HOUR,
    ...extra,
  });
  mkdirSync(reelDir(r.id), { recursive: true });
  const f = path.join(reelDir(r.id), 'reel.mp4');
  writeFileSync(f, Buffer.from(`video ${r.id}`.repeat(5000)));
  return saveReel({
    ...r,
    state: 'ready',
    made: { checks: extra.checks ?? [], coverAt: 1.25, fingerprint: fingerprint(f), duration: 20 },
  });
}
const live = (name) => {
  const c = saveChannel({ name, account: { id: '1784', username: 'test.account' } });
  saveKey(c.id, { token: 'page-key' });
  return c;
};

test('an approved reel is posted once, exactly as approved', async () => {
  const ig = await pretendInstagram(),
    ch = live('a'),
    r = finished(ch),
    t = r.slot;
  approve(r.id);
  await tick(t - 1000);
  assert.equal(reel(r.id).state, 'scheduled');
  assert.equal(ig.live.length, 0);
  await tick(t + 1000);
  await tick(t + 2000);
  await send(r.id, t + 3000, quick);
  assert.equal(reel(r.id).state, 'posted');
  assert.equal(ig.live.length, 1);
  const up = ig.live[0];
  assert.equal(up.media_type, 'REELS');
  assert.equal(up.is_ai_generated, 'true');
  assert.equal(up.thumb_offset, '1250');
  assert.equal(up.upload_type, 'resumable');
  assert.deepEqual(up.bytes, readFileSync(path.join(reelDir(r.id), 'reel.mp4')));
  assert.equal(reel(r.id).post.link, 'https://www.instagram.com/reel/post1/');
  await ig.close();
  assert.ok(
    ig.seen.every((s) => !('access_token' in s.p)),
    'the key never goes in an address',
  );
});
test('the caption arrives letter for letter', async () => {
  const ig = await pretendInstagram(),
    ch = live('cap'),
    r = finished(ch);
  approve(r.id);
  await send(r.id, r.slot, quick);
  assert.equal(Buffer.from(ig.live[0].caption, 'latin1').toString('utf8').length > 0, true);
  assert.equal(ig.live[0].caption, 'A caption with ₱ and "quotes" & more\n\n#one #two');
  await ig.close();
});
test('nothing is posted without an approval', async () => {
  const ig = await pretendInstagram(),
    ch = live('b'),
    r = finished(ch);
  await tick(r.slot + 1000);
  assert.equal(ig.live.length, 0);
  assert.equal(reel(r.id).state, 'ready');
  await ig.close();
});
for (const [what, change] of Object.entries({
  caption: (r) => changeReel(r.id, { caption: 'Something else' }),
  time: (r) => changeReel(r.id, { slot: r.slot - 5000 }),
  cover: (r) => changeReel(r.id, { made: { ...r.made, coverAt: 3 } }),
  video: (r) => writeFileSync(path.join(reelDir(r.id), 'reel.mp4'), 'another video'),
  account: (r) => saveChannel({ id: r.channel, account: { id: '999', username: 'someone' } }),
}))
  test(`changing the ${what} after approving stops the post`, async () => {
    const ig = await pretendInstagram(),
      ch = live('c' + what),
      r = finished(ch);
    approve(r.id);
    change(reel(r.id));
    const s = await send(r.id, r.slot + 1000, quick);
    assert.equal(s.state, 'ready');
    assert.equal(s.approval, null);
    assert.equal(ig.live.length, 0);
    await ig.close();
  });
test("a reel that was made again can't be approved from an old look", () => {
  const r = finished(live('d'));
  assert.throws(() => approve(r.id, { saw: 'old' }), /made again/);
});
test("a reel with a problem can't be approved", () => {
  const r = finished(live('e'), { checks: [{ level: 'stop', text: 'The line runs into the cut.' }] });
  assert.throws(() => approve(r.id), /problem/);
});
test('too late means it asks for a new time', async () => {
  const ig = await pretendInstagram(),
    r = finished(live('f'));
  approve(r.id);
  const s = await send(r.id, r.slot + 2 * HOUR, quick);
  assert.equal(s.state, 'missed');
  assert.equal(ig.live.length, 0);
  approve(r.id, { time: Date.now() + HOUR });
  assert.equal(reel(r.id).state, 'scheduled');
  await ig.close();
});
test('when the last answer is lost it never tries again by itself, and Instagram settles it', async () => {
  for (const [publish, end] of [
    ['lost-after', 'posted'],
    ['lost-before', 'failed'],
  ]) {
    const ig = await pretendInstagram({ publish }),
      r = finished(live('g' + publish));
    approve(r.id);
    let s = await send(r.id, r.slot, quick);
    assert.equal(s.state, 'unsure');
    await tick(r.slot + 1000);
    assert.equal(ig.seen.filter((q) => q.route.endsWith('media_publish')).length, 1);
    s = await settle(r.id);
    assert.equal(s.state, end);
    assert.equal(ig.live.length, publish === 'lost-after' ? 1 : 0);
    await ig.close();
  }
});
test('a crash while sending is told apart from a crash while publishing', async () => {
  const ig = await pretendInstagram(),
    r = finished(live('h'));
  changeReel(r.id, { state: 'posting', post: { step: 'sending', container: 'box9' } });
  assert.equal((await settle(r.id)).state, 'failed');
  changeReel(r.id, { state: 'posting', post: { step: 'publishing', container: 'gone' } });
  assert.equal((await settle(r.id)).state, 'unsure');
  await ig.close();
});
test('refusals are explained and nothing is posted', async () => {
  for (const [b, say] of [
    [{ upload: 'refuse' }, /Nothing was posted/],
    [{ read: 'error' }, /couldn't read/],
    [{ used: 100 }, /for today/],
    [{ publish: 'refuse' }, /permission/],
  ]) {
    const ig = await pretendInstagram(b),
      r = finished(live('i'));
    approve(r.id);
    const s = await send(r.id, r.slot, quick);
    assert.equal(s.state, 'failed');
    assert.match(s.error, say);
    assert.equal(ig.live.length, 0);
    await ig.close();
  }
});
test('a channel without an account only practises', async () => {
  const ig = await pretendInstagram(),
    ch = saveChannel({ name: 'practice' }),
    r = finished(ch);
  approve(r.id);
  const s = await send(r.id, r.slot, quick);
  assert.equal(s.state, 'posted');
  assert.equal(s.post.practice, true);
  assert.equal(ig.seen.length, 0);
  await ig.close();
});
test('connecting an account after approving needs a new approval', async () => {
  const ig = await pretendInstagram(),
    ch = saveChannel({ name: 'later' }),
    r = finished(ch);
  approve(r.id);
  saveChannel({ id: ch.id, account: { id: '1784', username: 'test.account' } });
  saveKey(ch.id, { token: 'page-key' });
  assert.equal((await send(r.id, r.slot, quick)).state, 'ready');
  assert.equal(ig.live.length, 0);
  await ig.close();
});
test('two accounts each get their own reel with their own key', async () => {
  const ig = await pretendInstagram(),
    a = live('one'),
    b = saveChannel({ name: 'two', account: { id: '555', username: 'second' } });
  saveKey(b.id, { token: 'page-key-two' });
  const ra = finished(a),
    rb = finished(b, { slot: ra.slot });
  approve(ra.id);
  approve(rb.id);
  await tick(ra.slot + 10);
  const p = ig.seen.filter((s) => s.route.endsWith('media_publish'));
  assert.deepEqual(p.map((s) => [s.route.split('/')[0], s.auth]).sort(), [
    ['1784', 'Bearer page-key'],
    ['555', 'Bearer page-key-two'],
  ]);
  await ig.close();
});
test('autopilot is off until it is switched on, waits, and leaves anything doubtful to you', async () => {
  const ch = live('auto'),
    r = finished(ch);
  assert.equal(autopilot(r.id).state, 'ready');
  saveChannel({ id: ch.id, autopilot: { on: true, hold: 12 } });
  const s = autopilot(r.id);
  assert.equal(s.state, 'scheduled');
  assert.equal(s.approval.by, 'autopilot');
  assert.ok(s.slot >= Date.now() + 12 * HOUR - 1000);
  for (const extra of [
    { facts: ['Water boils at 100 C'] },
    { checks: [{ level: 'stop', text: 'x' }] },
    { checks: [{ level: 'look', text: 'y' }] },
  ]) {
    const q = autopilot(finished(ch, extra).id);
    assert.equal(q.state, 'ready');
    assert.ok(q.waits);
  }
  assert.equal(takeBack(s.id).state, 'ready');
});
test('the stop button holds everything', async () => {
  const ig = await pretendInstagram(),
    r = finished(live('j'));
  approve(r.id);
  saveSettings({ stopped: true });
  await tick(r.slot + 1000);
  assert.equal(reel(r.id).state, 'scheduled');
  assert.equal(ig.live.length, 0);
  saveSettings({ stopped: false });
  assert.equal(settings().stopped, false);
  await tick(r.slot + 2000);
  assert.equal(ig.live.length, 1);
  await ig.close();
});
test('finding accounts swaps the short key for a lasting one', async () => {
  const ig = await pretendInstagram(),
    got = await findAccounts({ appId: '1', appSecret: 'right', token: 'short' });
  assert.deepEqual(got.accounts, [{ id: '1784', username: 'test.account', page: 'My Page', token: 'page-key' }]);
  assert.equal(ig.seen[1].auth, 'Bearer long-short');
  ig.behave.pages = [];
  await assert.rejects(findAccounts({ token: 'x' }), /can't see any Facebook Page/);
  ig.behave.pages = [{ name: 'P' }];
  await assert.rejects(findAccounts({ token: 'x' }), /isn't linked/);
  await ig.close();
});
test('keys are kept in a file only this user can read', { skip: process.platform === 'win32' }, () => {
  live('k');
  assert.equal(statSync(path.join(process.env.OPEN_REELMAKER_HOME, 'keys.json')).mode & 0o777, 0o600);
  assert.equal(JSON.stringify(channel(live('l').id)).includes('page-key'), false);
});
