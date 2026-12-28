// A stand-in for Meta's servers that follows the documented steps, so posting can be tested without posting.
import http from 'node:http';
import { meta } from '../src/post/instagram.js';

export async function pretendInstagram(behave = {}) {
  const seen = [],
    boxes = new Map(),
    live = [];
  let n = 0;
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x'),
      body = [];
    for await (const c of req) body.push(c);
    const raw = Buffer.concat(body),
      p = Object.fromEntries(
        req.method === 'GET' ? url.searchParams : new URLSearchParams(raw.toString('latin1').slice(0, 20000)),
      );
    const send = (v, code = 200) => {
        res.writeHead(code, { 'content-type': 'application/json' });
        res.end(JSON.stringify(v));
      },
      fail = (code, message, http = 400) => send({ error: { code, message } }, http);
    const route = url.pathname.replace(/^\/v[\d.]+\//, '');
    seen.push({ method: req.method, route, p, auth: req.headers.authorization, host: server.address().port });
    if (url.pathname.startsWith('/ig-api-upload/')) {
      const b = boxes.get(route.split('/').pop());
      if (behave.upload === 'refuse') return send({ success: false, message: 'ProcessingFailedError' }, 400);
      b.bytes = raw;
      b.size = +req.headers.file_size;
      return send({ success: true });
    }
    if (route === 'oauth/access_token')
      return p.client_secret === 'right' ? send({ access_token: 'long-' + p.fb_exchange_token }) : fail(1, 'bad secret');
    if (route === 'me/accounts')
      return send({
        data: behave.pages ?? [
          { name: 'My Page', access_token: 'page-key', instagram_business_account: { id: '1784', username: 'test.account' } },
          { name: 'Other', access_token: 'k2' },
        ],
      });
    if (!/^(Bearer|OAuth) page-key/.test(req.headers.authorization ?? '')) return fail(190, 'Invalid OAuth access token');
    if (route.endsWith('/content_publishing_limit'))
      return send({ data: [{ quota_usage: behave.used ?? 3, config: { quota_total: 100 } }] });
    if (route.endsWith('/media') && req.method === 'POST') {
      const id = `box${++n}`;
      boxes.set(id, { ...p, id, looks: 0 });
      return send({ id, uri: 'x' });
    }
    if (route.endsWith('/media_publish')) {
      const b = boxes.get(p.creation_id);
      if (!b?.bytes) return fail(9007, 'Media not ready');
      if (behave.publish === 'refuse') return fail(10, 'no permission');
      if (behave.publish !== 'lost-before') {
        b.up = true;
        live.push(b);
      }
      if (behave.publish?.startsWith('lost')) return req.socket.destroy();
      return send({ id: `post${live.length}` });
    }
    if (boxes.has(route)) {
      const b = boxes.get(route);
      b.looks++;
      return send({
        status_code: b.up ? 'PUBLISHED' : behave.read === 'error' ? 'ERROR' : b.looks > 1 ? 'FINISHED' : 'IN_PROGRESS',
        id: route,
      });
    }
    if (route.startsWith('post')) return send({ permalink: `https://www.instagram.com/reel/${route}/`, id: route });
    fail(100, 'unknown');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  meta.graph = meta.upload = `http://127.0.0.1:${server.address().port}`;
  meta.wait = 6;
  return {
    seen,
    live,
    boxes,
    behave,
    close: () =>
      new Promise((r) => {
        server.closeAllConnections();
        server.close(r);
      }),
  };
}
