import './setup.js';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { startServer } from '../src/server.js';
import { saveChannel, saveKey, reel } from '../src/store.js';

let server, port;
before(async () => {
  server = await startServer(0);
  port = server.address().port;
});
after(() => {
  server.closeAllConnections();
  server.close();
});
// fetch won't let a test lie about where it comes from, so this asks by hand
const ask = (method, path, headers = {}, body) =>
  new Promise((ok, no) => {
    const r = http.request({ port, host: '127.0.0.1', method, path, headers: { host: `localhost:${port}`, ...headers } }, (a) => {
      let t = '';
      a.on('data', (d) => (t += d));
      a.on('end', () => ok({ code: a.statusCode, text: t, headers: a.headers }));
    });
    r.on('error', no);
    r.end(body);
  });
const mine = () => ({ origin: `http://localhost:${port}`, 'x-open-reelmaker': '1', 'content-type': 'application/json' });
const post = async (what, body) => {
  const a = await ask('POST', '/api/' + what, mine(), JSON.stringify(body));
  return { code: a.code, ...JSON.parse(a.text) };
};

test('it only listens to this computer', () => assert.equal(server.address().address, '127.0.0.1'));
test("other websites can't press buttons", async () => {
  assert.equal(
    (await ask('POST', '/api/stop', { origin: 'https://evil.example', 'x-open-reelmaker': '1' }, '{"on":true}')).code,
    403,
  );
  assert.equal((await ask('POST', '/api/stop', { origin: `http://localhost:${port}` }, '{"on":true}')).code, 403);
  assert.equal((await ask('POST', '/api/stop', { 'x-open-reelmaker': '1' }, '{"on":true}')).code, 403);
  assert.equal((await ask('GET', '/api/state', { host: 'evil.example' })).code, 403);
  assert.equal((await ask('GET', '/api/state', { 'sec-fetch-site': 'cross-site' })).code, 403);
});
test('the page can press its own buttons', async () => {
  const p = await ask('GET', '/');
  assert.equal(p.code, 200);
  assert.notEqual(
    p.headers['referrer-policy'],
    'no-referrer',
    'browsers then send "Origin: null", and every button stops working',
  );
  assert.equal((await post('stop', { on: false })).code, 200);
});
test("files outside the page can't be read", async () => {
  for (const p of [
    '/..%2f..%2fpackage.json',
    '/../../package.json',
    '/reels/abcd/..%2f..%2fhome%2fkeys.json',
    '/fonts/..%2fpackage.json',
    '/%2e%2e/%2e%2e/package.json',
  ])
    assert.ok((await ask('GET', p)).code >= 400, p);
});
test('the Instagram key is never sent to the page', async () => {
  const c = saveChannel({ name: 'x', account: { id: '1', username: 'u' } });
  saveKey(c.id, { token: 'VERY-SECRET' });
  assert.ok(!(await ask('GET', '/api/state')).text.includes('VERY-SECRET'));
});
test('from an empty channel to a checked script', async () => {
  const c = await post('channel', { name: 'Coffee', times: Array(7).fill('18:00'), weekly: { on: true, day: 3, time: '09:00' } });
  assert.ok(c.id);
  assert.ok(c.weekly.last > 0, 'switching the weekly run on must not start one at once');
  const { id } = await post('blank', { channel: c.id });
  assert.equal(reel(id).state, 'draft');
  const s = structuredClone(reel(id).scenes);
  s[0].show.text = 'y'.repeat(70);
  const r = await post('reel', { id, change: { scenes: s, style: 'toon' } });
  assert.equal(r.style, 'toon');
  assert.equal(r.problems.length, 1);
  assert.equal((await post('make', { id })).code, 400);
  assert.equal((await post('approve', { id, saw: 'x', time: Date.now() + 1e6 })).code, 400);
  assert.equal((await post('reel', { id, change: { style: 'nothing' } })).code, 400);
  const pic = await ask('GET', `/still/${id}/1.jpg`);
  assert.equal(pic.headers['content-type'], 'image/jpeg');
  assert.equal((await post('autopilot', { id: c.id, on: true })).code, 400, 'autopilot needs a clear yes');
  assert.equal((await post('channel', { id: c.id, times: ['25:00', '', '', '', '', '', ''] })).code, 400);
});
