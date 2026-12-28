// Posts a reel through Meta's official API: the account's own key, sent only to Meta, from this computer.
// Steps: open a post ("container"), send the video file to it, wait until Instagram has read it, publish.
import { createReadStream, statSync } from 'node:fs';

export const VERSION = 'v26.0';
export const meta = {
  graph: process.env.OPEN_REELMAKER_GRAPH ?? 'https://graph.facebook.com',
  upload: process.env.OPEN_REELMAKER_UPLOAD ?? 'https://rupload.facebook.com',
  wait: 60000,
  tries: 15,
};
export const NEEDS = ['instagram_basic', 'instagram_content_publish', 'pages_show_list', 'pages_read_engagement'];

const PLAIN = {
  190: 'Instagram no longer accepts this key. Connect the account again.',
  10: 'The key is missing a permission. Connect the account again and tick everything it asks for.',
  200: 'The key is missing a permission. Connect the account again and tick everything it asks for.',
  9007: "Instagram wasn't ready to publish this yet.",
  4: 'Meta says the app made too many requests. It will work again later.',
  9: 'This account has posted as much as Instagram allows for today.',
  100: "Meta didn't accept part of the request.",
};
export class MetaError extends Error {
  constructor(e, sent) {
    super(
      `${PLAIN[e?.code] ?? 'Meta answered with an error.'}${e?.message ? ` (${String(e.error_user_msg ?? e.message).slice(0, 220)})` : ''}`,
    );
    this.code = e?.code ?? 0;
    this.sent = sent;
  }
}

// `lost` marks a call that may have arrived although no answer came back.
async function call(method, route, params, token) {
  const url = new URL(`/${VERSION}/${route}`, meta.graph),
    body = method === 'GET' ? undefined : new URLSearchParams(params);
  if (method === 'GET') url.search = new URLSearchParams(params);
  let res, json;
  try {
    res = await fetch(url, {
      method,
      body,
      headers: token ? { authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(60000),
      redirect: 'error',
    });
    json = await res.json();
  } catch {
    throw Object.assign(new Error("Couldn't reach Meta. Check the internet connection."), { lost: true });
  }
  if (!res.ok || json.error) {
    const e = new MetaError(json.error, true);
    if (res.status >= 500 || [1, 2].includes(json.error?.code)) e.lost = true;
    throw e;
  }
  return json;
}
export const get = (route, params, token) => call('GET', route, params, token);
export const post = (route, params, token) => call('POST', route, params, token);

// Turns the short key from Meta's page into one that keeps working, and lists the accounts it can post to.
export async function findAccounts({ appId, appSecret, token }) {
  let long = token;
  if (appId && appSecret)
    long = (
      await get('oauth/access_token', {
        grant_type: 'fb_exchange_token',
        client_id: appId,
        client_secret: appSecret,
        fb_exchange_token: token,
      })
    ).access_token;
  const { data = [] } = await get(
      'me/accounts',
      { fields: 'name,access_token,instagram_business_account{id,username}', limit: '100' },
      long,
    ),
    found = data
      .filter((p) => p.instagram_business_account)
      .map((p) => ({
        id: p.instagram_business_account.id,
        username: p.instagram_business_account.username,
        page: p.name,
        token: p.access_token,
      }));
  if (!found.length)
    throw new Error(
      data.length
        ? "Your Facebook Page isn't linked to a professional Instagram account yet."
        : "This key can't see any Facebook Page. Tick your Page when Meta asks, then copy the key again.",
    );
  return { accounts: found, lasts: Boolean(appId && appSecret) };
}
export const postsLeft = async (account, token) => {
  const { data } = await get(`${account}/content_publishing_limit`, { fields: 'quota_usage,config' }, token),
    q = data?.[0];
  return q ? (q.config?.quota_total ?? 100) - (q.quota_usage ?? 0) : null;
};

export const status = async (container, token) => await get(container, { fields: 'status_code,status' }, token);

// Sends a reel. `save` is called before every step that can't be taken back, so a crash can be sorted out later.
export async function publish(
  { account, token, file, caption, coverAt, aiLabel },
  save = () => {},
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
) {
  const left = await postsLeft(account, token);
  if (left != null && left < 1) throw new Error('This account has posted as much as Instagram allows for today.');
  const { id: container } = await post(
    `${account}/media`,
    {
      media_type: 'REELS',
      upload_type: 'resumable',
      caption,
      thumb_offset: String(Math.round((coverAt ?? 0) * 1000)),
      ...(aiLabel ? { is_ai_generated: 'true' } : {}),
    },
    token,
  );
  save({ step: 'sending', container });
  const size = statSync(file).size;
  let sent;
  try {
    sent = await fetch(new URL(`/ig-api-upload/${VERSION}/${container}`, meta.upload), {
      method: 'POST',
      duplex: 'half',
      redirect: 'error',
      headers: { authorization: `OAuth ${token}`, offset: '0', file_size: String(size), 'content-length': String(size) },
      body: createReadStream(file),
    });
  } catch {
    throw new Error("The video didn't arrive at Instagram. Nothing was posted.");
  }
  const said = await sent.json().catch(() => ({}));
  if (!sent.ok || said.success === false)
    throw new Error(
      `Instagram didn't take the video. Nothing was posted. ${said.debug_info?.message ?? said.message ?? ''}`.trim(),
    );
  save({ step: 'waiting', container });
  for (let i = 0; ; i++) {
    const s = await status(container, token).catch((e) => {
      if (e.lost) return {};
      throw e;
    });
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED')
      throw new Error(`Instagram couldn't read the video. Nothing was posted. ${s.status ?? ''}`.trim());
    if (i >= meta.tries) throw new Error('Instagram took too long to read the video. Nothing was posted.');
    await sleep(i < 3 ? meta.wait / 6 : meta.wait);
  }
  // From here on it may be public. If no answer comes back, never just try again: that could post it twice.
  save({ step: 'publishing', container });
  let id;
  try {
    id = (await post(`${account}/media_publish`, { creation_id: container }, token)).id;
  } catch (e) {
    if (e.lost)
      throw Object.assign(new Error("Instagram didn't answer after the last step, so it may or may not be up."), {
        unsure: true,
        container,
      });
    throw e;
  }
  const link = await get(id, { fields: 'permalink' }, token)
    .then((r) => r.permalink)
    .catch(() => null);
  return { id, container, link };
}
