// The page itself. No framework and no build step: edit, save, reload.
const $ = (q) => document.querySelector(q),
  page = $('#page'),
  box = $('#box');
// h('p', { class: 'soft' }, 'text', otherElement). Text always goes in as text, never as HTML.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (['value', 'checked', 'disabled', 'selected', 'htmlFor'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((k) => k != null && k !== false));
  return el;
}
const get = async (r) => {
  const a = await fetch('/api/' + r),
    j = await a.json();
  if (!a.ok) throw new Error(j.error);
  return j;
};
const send = async (r, body) => {
  const a = await fetch('/api/' + r, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-open-reelmaker': '1' },
      body: JSON.stringify(body ?? {}),
    }),
    j = await a.json().catch(() => ({ error: "That didn't work." }));
  if (!a.ok) throw new Error(j.error);
  return j;
};
let toastTimer;
const toast = (t, bad) => {
  const e = $('#toast');
  e.textContent = t;
  e.className = 'on' + (bad ? ' bad' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (e.className = ''), bad ? 7000 : 3500);
};
// Runs what a button does, says when it's done, and shows the reason if it can't be.
const act = (fn, done) => async (e) => {
  e?.preventDefault?.();
  const b = e?.currentTarget;
  if (b) b.disabled = true;
  try {
    await fn(e);
    if (done) toast(done);
    await refresh(true);
  } catch (x) {
    toast(x.message, true);
  } finally {
    if (b) b.disabled = false;
  }
};
const button = (text, fn, cls = '', done) => h('button', { type: 'button', class: cls, onclick: act(fn, done) }, text);
const field = (label, input, hint) => h('label', {}, label, hint && h('span', { class: 'soft' }, hint), input);
const select = (value, options, props = {}) =>
  h(
    'select',
    props,
    options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)),
  );
// Plays one line in a voice style. Only one plays at a time.
let sound;
function listen(name, lang) {
  const play = h('button', { type: 'button', class: 'plain' }, 'Listen');
  play.onclick = async () => {
    sound?.pause();
    if (!S.voiceReady) return toast('The voice downloads with your first reel. After that you can listen here.');
    play.textContent = 'One moment';
    play.disabled = true;
    try {
      sound = new Audio(`/voice/${name()}.${lang()}.wav`);
      await sound.play();
    } catch {
      toast("That voice didn't play.", true);
    }
    play.textContent = 'Listen';
    play.disabled = !name();
  };
  return play;
}
// Picks how lines are read, with a button to hear it. '' leaves it to the look.
function voicePicker(value, lang, none = 'Whatever suits the look', why = 'Each look has a voice that goes with it.') {
  const pick = select(value ?? '', [['', none], ...P.voices.map((v) => [v.name, v.title])]),
    about = h('span', { class: 'small soft' }),
    say = () => (about.textContent = P.voices.find((v) => v.name === pick.value)?.about ?? why);
  const play = listen(() => pick.value, lang);
  pick.onchange = () => {
    say();
    play.disabled = !pick.value;
  };
  play.disabled = !pick.value;
  say();
  return { pick, box: h('div', {}, h('div', { class: 'row' }, pick, play), about) };
}
const beds = (value, none, ...more) =>
  select(value ?? '', [['', none], ...more, ...P.music.map((m) => [m.name, m.title]), ['none', 'No music']]);
// A search box over a long shelf: hides what doesn't match while you type.
function finder(items, what) {
  const box = h('input', { type: 'search', placeholder: `Find one of ${items.length} ${what}`, 'aria-label': `Find ${what}` });
  box.oninput = () => {
    const q = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const [e, text] of items) e.hidden = !q.every((w) => text.toLowerCase().includes(w));
  };
  return box;
}
const plainVoices = (l, value) =>
  select(value ?? '', [['', 'The one that goes with it'], ...l.voices.map((v) => [v, v[0].toUpperCase() + v.slice(1)])]);
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const when = (t) =>
  new Date(t).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const forInput = (t) => {
  const d = new Date(t);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
const STATE = {
  draft: 'Script only',
  making: 'Being made',
  ready: 'Waiting for you',
  scheduled: 'Approved',
  posting: 'Going out now',
  posted: 'Posted',
  missed: 'Missed its time',
  failed: 'Not posted',
  unsure: 'Check Instagram',
};
const inLine = (r) => r.state === 'draft' && !r.problems && !r.error && S.jobs.now?.for === r.channel;
const stateText = (r) =>
  inLine(r)
    ? 'Up next'
    : r.state === 'posted' && r.post?.practice
      ? 'Practice: not really posted'
      : r.state === 'scheduled' && r.approval?.by === 'autopilot'
        ? 'Autopilot will post it'
        : r.state === 'draft' && r.stale
          ? 'Changed, make it again'
          : r.state === 'draft' && r.error
            ? "Couldn't be made"
            : STATE[r.state];
const where = (c) => (c?.account ? '@' + c.account.username : 'practice, nothing is really posted');

let S,
  P,
  shown = ''; // everything the server knows, the library, and what is on screen now
const chan = () => S.channels.find((c) => c.id === localStorage.channel) ?? S.channels[0];
const nice = (list, n) => list.find((x) => x.name === n)?.title ?? n;

function chooser() {
  return (
    S.channels.length > 1 &&
    field(
      'Channel',
      select(
        chan().id,
        S.channels.map((c) => [c.id, c.name]),
        {
          onchange: (e) => {
            localStorage.channel = e.target.value;
            draw(true);
          },
        },
      ),
    )
  );
}
function thumb(r) {
  return r.made
    ? h('img', { class: 'thumb', src: `/reels/${r.id}/cover.jpg?${r.made.made}`, alt: '', loading: 'lazy' })
    : h('span', { class: 'thumb' }, r.state === 'making' ? 'Being made' : 'No video yet');
}
const card = (r) =>
  h(
    'button',
    { type: 'button', class: 'reel', onclick: () => (location.hash = 'reel/' + r.id) },
    thumb(r),
    h('b', {}, r.title),
    h('span', { class: 'tag ' + r.state }, stateText(r)),
    r.slot && h('span', { class: 'small soft' }, new Date(r.slot).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })),
  );

const pages = {
  week() {
    const c = chan();
    if (!c) return welcome();
    const mine = S.reels.filter((r) => r.channel === c.id),
      start = new Date();
    start.setHours(0, 0, 0, 0);
    const today = +start;
    {
      const t = c.times[start.getDay()],
        [hh, mm] = (t || '0:0').split(':'),
        end = today + 86400000;
      if (!mine.some((r) => r.slot >= today && r.slot < end) && (!t || +new Date().setHours(hh, mm) < Date.now() + 3600000))
        start.setDate(start.getDate() + 1);
    } // once today's time has gone by, start from tomorrow
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const e = new Date(d);
      e.setDate(e.getDate() + 1);
      return { d, reels: mine.filter((r) => r.slot >= +d && r.slot < +e) };
    });
    const inWeek = new Set(week.flatMap((w) => w.reels.map((r) => r.id))),
      wait = mine.filter((r) => ['ready', 'missed', 'failed', 'unsure'].includes(r.state)),
      rest = mine.filter((r) => !inWeek.has(r.id)).reverse();
    const clean = wait.filter((r) => r.state === 'ready' && !r.stale && r.slot > Date.now() && !(r.made?.checks ?? []).length);
    const making = S.jobs.now?.for === c.id || S.jobs.next.some((j) => j.for === c.id);
    return h(
      'div',
      { class: 'stack big' },
      h(
        'div',
        { class: 'row between' },
        h(
          'div',
          { class: 'stack' },
          h(
            'h1',
            {},
            wait.length
              ? `${wait.length} ${wait.length === 1 ? 'reel is' : 'reels are'} waiting for you`
              : 'Nothing is waiting for you',
          ),
          h(
            'p',
            { class: 'soft' },
            `${c.name}, ${where(c)}. `,
            c.weekly.on ? `Next ${c.perRun} reels: ${when(c.nextRun)}.` : 'The weekly run is off.',
            c.autopilot.on
              ? ` Autopilot is on: clean reels go out by themselves, ${c.autopilot.hold} hours or more after they're made.`
              : '',
          ),
        ),
        chooser(),
      ),
      c.weekly.error && h('p', { class: 'note' }, 'Last weekly run: ', c.weekly.error),
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          {
            type: 'button',
            class: 'go',
            disabled: making,
            onclick: act(
              () => send('week', { id: c.id }),
              `Making ${c.perRun} reels. You can leave this page open and do something else.`,
            ),
          },
          making ? "Making this week's reels" : `Make ${c.perRun} reels now`,
        ),
        h('a', { class: 'button', href: '#make' }, 'Make one from an idea'),
        clean.length > 1 && button(`Approve ${clean.length} at once`, () => approveAll(c, clean, wait.length - clean.length)),
      ),
      h(
        'section',
        { class: 'week', 'aria-label': 'The next seven days' },
        week.map(({ d, reels }, i) => {
          const t = c.times[d.getDay()];
          return h(
            'div',
            { class: 'day' + (t || reels.length ? '' : ' off') },
            h('h3', {}, +d === today ? 'Today' : days[d.getDay()]),
            reels.length ? reels.map(card) : h('div', { class: 'empty' }, t ? 'No reel yet' : 'No post'),
          );
        }),
      ),
      rest.length > 0 &&
        h(
          'section',
          { class: 'stack' },
          h('h2', {}, 'Everything else'),
          h('div', { class: 'shelf' }, rest.slice(0, 60).map(card)),
        ),
    );
  },

  make() {
    const c = chan();
    if (!c) return welcome();
    const idea = h('textarea', { rows: 4, placeholder: 'Why the tiny hole in a plane window is there' }),
      style = select('', [
        ['', 'Whatever suits the idea'],
        ...P.styles.filter((s) => !s.needsMedia || P.media.length).map((s) => [s.name, s.title]),
      ]),
      cap = select('', [
        ['', 'Whatever suits it'],
        ['own', "The look's own captions"],
        ...P.captions.map((s) => [s.name, s.title]),
      ]),
      paste = h('textarea', { rows: 6, placeholder: 'Paste the whole answer here' }),
      out = h('div', { class: 'stack' });
    const reads = voicePicker('', () => c.language, 'Whatever suits it', 'Picked to fit the idea and the look.'),
      music = beds('', 'Whatever suits it', ['own', "The look's own music"]);
    const want = () => ({
      channel: c.id,
      idea: idea.value.trim(),
      style: style.value,
      captionStyle: cap.value,
      voiceStyle: reads.pick.value,
      music: music.value,
    });
    return h(
      'div',
      { class: 'stack big' },
      h('div', { class: 'row between' }, h('h1', {}, 'Make a reel'), chooser()),
      h(
        'section',
        { class: 'sheet stack' },
        field('What is it about?', idea, 'One sentence is enough. You can also paste notes or a whole post.'),
        h(
          'div',
          { class: 'two' },
          field('Look', style),
          field('Captions', cap),
          field('Voice', reads.box),
          field('Music', music),
        ),
        h(
          'p',
          { class: 'small soft' },
          'Leave these alone and the best ones are picked for you. Pick one, or name it in the idea ("clay style, whisper voice"), and it is used exactly.',
        ),
        h(
          'div',
          { class: 'row' },
          button(
            'Write it and make the video',
            () => {
              if (!idea.value.trim()) throw new Error("Write what it's about first.");
              return send('write', { ...want(), make: true }).then(() => (location.hash = 'week'));
            },
            'go',
            'Writing the script. It will appear on your week.',
          ),
          button('Only write the script', () => {
            if (!idea.value.trim()) throw new Error("Write what it's about first.");
            return send('write', want()).then(() => (location.hash = 'week'));
          }),
          button('Start from an example script', async () => {
            const r = await send('blank', want());
            location.hash = 'reel/' + r.id;
          }),
        ),
      ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Use any AI chat instead'),
        h(
          'p',
          { class: 'soft' },
          'No AI set up on this computer? Copy the instructions into any AI chat, then paste its answer here.',
        ),
        h(
          'div',
          { class: 'row' },
          button('Copy the instructions', async () => {
            const { prompt } = await send('prompt', want());
            out.replaceChildren(h('pre', {}, prompt));
            await navigator.clipboard.writeText(prompt).then(
              () => toast('Copied.'),
              () => toast('Select the text below and copy it.'),
            );
          }),
        ),
        out,
        field('The answer', paste),
        h(
          'div',
          { class: 'row' },
          button('Use this answer', async () => {
            const { ids } = await send('paste', { ...want(), text: paste.value });
            location.hash = ids.length === 1 ? 'reel/' + ids[0] : 'week';
          }),
        ),
      ),
    );
  },

  looks() {
    const pic = (kind, s) =>
      h(
        'div',
        { class: 'look' + (kind === 'caption' ? ' cap' : '') },
        h('img', { src: `/look/${kind}.${s.name}.jpg`, alt: `Example of ${s.title}`, loading: 'lazy' }),
        h('b', {}, s.title),
        s.needsMedia && h('span', { class: 'small' }, 'For your own clips'),
        h('span', { class: 'small soft' }, s.about),
      );
    const wide = 'grid-template-columns:repeat(auto-fill,minmax(220px,1fr))',
      text = (s) => `${s.title} ${s.about} ${(s.goodFor ?? []).join(' ')} ${s.needsMedia ? 'own clips footage' : ''}`,
      looks = [...P.styles].sort((a, b) => !!a.needsMedia - !!b.needsMedia).map((s) => [pic('style', s), text(s)]),
      caps = P.captions.map((s) => [pic('caption', s), text(s)]),
      reads = P.voices.map((v) => [
        h(
          'div',
          { class: 'look' },
          h('b', {}, v.title),
          h('span', { class: 'small soft' }, v.about),
          h(
            'div',
            {},
            listen(
              () => v.name,
              () => 'en',
            ),
          ),
        ),
        text(v),
      ]);
    return h(
      'div',
      { class: 'stack big' },
      h(
        'div',
        { class: 'stack' },
        h('h1', {}, 'Looks'),
        h(
          'p',
          { class: 'soft' },
          `${P.styles.length} looks, ${P.captions.length} caption styles, ${P.voices.length} voice styles, ${P.music.length} music beds and ${P.characters.length} characters. Leave them alone and the best ones are picked for each reel. A few looks have captions built in, and those keep their own.`,
        ),
      ),
      finder(looks, 'looks'),
      h(
        'section',
        { class: 'shelf' },
        looks.map(([e]) => e),
      ),
      h('h2', {}, 'Caption styles'),
      finder(caps, 'caption styles'),
      h(
        'section',
        { class: 'shelf', style: wide },
        caps.map(([e]) => e),
      ),
      h('h2', {}, 'Voice styles'),
      finder(reads, 'voice styles'),
      h(
        'section',
        { class: 'shelf', style: wide },
        reads.map(([e]) => e),
      ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Your own photos and clips'),
        h('p', {}, 'Put them in this folder and they can be used in scripts: ', h('code', {}, P.mediaFolder)),
        h('p', { class: 'soft' }, P.media.length ? P.media.join(', ') : 'The folder is empty.'),
      ),
    );
  },

  channels() {
    return h(
      'div',
      { class: 'stack big' },
      h(
        'div',
        { class: 'row between' },
        h('h1', {}, 'Channels'),
        button(
          'Add a channel',
          () => {
            location.hash = 'channel/new';
          },
          'go',
        ),
      ),
      h(
        'p',
        { class: 'soft' },
        'One channel for each Instagram account. Every channel has its own topic, looks, times and approval.',
      ),
      S.channels.map((c) =>
        h(
          'a',
          { class: 'sheet row between', href: '#channel/' + c.id, style: 'text-decoration:none' },
          h('div', {}, h('h2', {}, c.name), h('p', { class: 'soft' }, where(c))),
          h(
            'span',
            { class: 'small' },
            c.autopilot.on ? 'Autopilot on' : 'You approve each reel',
            ', ',
            c.weekly.on ? `${c.perRun} reels every ${days[c.weekly.day]}` : 'weekly run off',
          ),
        ),
      ),
    );
  },

  channel(id) {
    const c = S.channels.find((q) => q.id === id) ?? {
      name: '',
      handle: '',
      about: '',
      audience: '',
      voiceNotes: '',
      language: 'en',
      voice: '',
      styles: [],
      captionStyles: [],
      ideas: [],
      perRun: 7,
      times: Array(7).fill('18:00'),
      weekly: { on: true, day: 0, time: '09:00' },
      autopilot: { on: false, hold: 12 },
      aiLabel: true,
    };
    const f = {
      name: h('input', { value: c.name, placeholder: 'Coffee tips' }),
      handle: h('input', { value: c.handle, placeholder: '@yourname' }),
      about: h('textarea', { rows: 2, value: c.about }),
      audience: h('textarea', { rows: 2, value: c.audience }),
      voiceNotes: h('textarea', { rows: 2, value: c.voiceNotes }),
      ideas: h('textarea', { rows: 5, value: c.ideas.join('\n') }),
      perRun: h('input', { type: 'number', min: 1, max: 14, value: c.perRun }),
      day: select(
        String(c.weekly.day),
        days.map((d, i) => [String(i), d]),
      ),
      time: h('input', { type: 'time', value: c.weekly.time }),
      weekly: h('input', { type: 'checkbox', checked: c.weekly.on }),
      aiLabel: h('input', { type: 'checkbox', checked: c.aiLabel }),
    };
    const lang = select(
        c.language,
        P.languages.map((l) => [l.name, l.title]),
      ),
      voices = h('span');
    const showVoices = () => {
      const l = P.languages.find((q) => q.name === lang.value);
      voices.replaceChildren(plainVoices(l, l.voices.includes(c.voice) ? c.voice : ''));
    };
    const reads = voicePicker(
        c.voiceStyle,
        () => lang.value,
        'The best one for each reel',
        'Every reel gets the voice that suits it.',
      ),
      music = beds(c.music, 'The best one for each reel');
    lang.onchange = showVoices;
    showVoices();
    const times = c.times.map((t, i) => h('input', { type: 'time', value: t, 'aria-label': days[i] })),
      pickers = (kind, list, on) =>
        list.map((s) =>
          h(
            'label',
            { class: 'look' + (kind === 'caption' ? ' cap' : '') },
            h('input', { type: 'checkbox', value: s.name, checked: on.includes(s.name) }),
            h('img', { src: `/look/${kind}.${s.name}.jpg`, alt: '', loading: 'lazy' }),
            h('b', {}, s.title),
          ),
        );
    const looks = pickers(
        'style',
        P.styles.filter((s) => !s.needsMedia),
        c.styles,
      ),
      caps = pickers('caption', P.captions, c.captionStyles),
      ticked = (l) =>
        l
          .map((e) => e.querySelector('input'))
          .filter((i) => i.checked)
          .map((i) => i.value);
    const save = async () => {
      const r = await send('channel', {
        ...(c.id ? { id: c.id } : {}),
        name: f.name.value.trim(),
        handle: f.handle.value.trim(),
        about: f.about.value.trim(),
        audience: f.audience.value.trim(),
        voiceNotes: f.voiceNotes.value.trim(),
        language: lang.value,
        voice: voices.firstChild.value,
        voiceStyle: reads.pick.value,
        music: music.value,
        styles: ticked(looks),
        captionStyles: ticked(caps),
        ideas: f.ideas.value
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        perRun: +f.perRun.value,
        times: times.map((t) => t.value),
        aiLabel: f.aiLabel.checked,
        weekly: { on: f.weekly.checked, day: +f.day.value, time: f.time.value },
      });
      localStorage.channel = r.id;
      location.hash = 'channel/' + r.id;
    };
    return h(
      'form',
      { class: 'stack big', onsubmit: act(save, 'Saved.') },
      h('h1', {}, c.id ? c.name : 'New channel'),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, "What it's about"),
        h('div', { class: 'two' }, field('Name', f.name), field('Handle shown in the videos', f.handle)),
        field('Topic', f.about, 'Be narrow. "Coffee at home on a small budget" works better than "coffee".'),
        field('Who watches', f.audience),
        field('How it should sound', f.voiceNotes, 'Words you use, words you never use, how serious or silly.'),
        field('Ideas', f.ideas, 'One per line. These are used first, then the writer finds its own.'),
        h(
          'div',
          { class: 'two' },
          field('Language', lang),
          field('Voice style', reads.box),
          field('Who reads it', voices),
          field('Music', music),
        ),
      ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Every week'),
        h('label', { class: 'tick' }, f.weekly, 'Make a batch of reels by itself every week'),
        h('div', { class: 'two' }, field('How many', f.perRun), field('On', f.day), field('At', f.time)),
        h('p', { class: 'soft' }, 'Posting times. Leave a day empty to skip it.'),
        h(
          'div',
          { class: 'two', style: 'grid-template-columns:repeat(auto-fit,minmax(130px,1fr))' },
          times.map((t, i) => field(days[i], t)),
        ),
        h(
          'p',
          { class: 'note' },
          'This computer has to be on, awake and online with Open-ReelMaker open, both when reels are made and when they go out.',
        ),
      ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Looks'),
        h(
          'p',
          { class: 'soft' },
          'Tick none and the best one is picked for every reel, never the same one twice in a week. Tick some and only those are used.',
        ),
        finder(
          P.styles.filter((s) => !s.needsMedia).map((s, i) => [looks[i], `${s.title} ${s.about} ${s.goodFor.join(' ')}`]),
          'looks',
        ),
        h('div', { class: 'shelf', style: 'grid-template-columns:repeat(auto-fill,minmax(105px,1fr))' }, looks),
        h('h3', {}, 'Caption styles'),
        h('p', { class: 'soft' }, 'Tick none and each reel gets the ones that suit it. Tick some and only those are used.'),
        finder(
          P.captions.map((s, i) => [caps[i], `${s.title} ${s.about}`]),
          'caption styles',
        ),
        h('div', { class: 'shelf' }, caps),
      ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Posting'),
        h(
          'label',
          { class: 'tick' },
          f.aiLabel,
          'Tell Instagram these reels were made with AI. Instagram asks for this when a video has a realistic AI voice.',
        ),
      ),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'go' }, 'Save channel'),
        c.id &&
          button(
            'Remove this channel',
            async () => {
              if (
                await ask(
                  'Remove this channel?',
                  'Its approved reels will not be posted. The videos stay in the reels folder.',
                  'Remove',
                )
              ) {
                await send('channel-remove', { id: c.id });
                location.hash = 'channels';
              }
            },
            'danger',
          ),
      ),
      c.id && instagram(c),
      c.id && autopilotBox(c),
    );
  },

  reel(id) {
    const r = S.reels.find((q) => q.id === id);
    if (!r) return h('p', {}, 'That reel is gone.');
    const c = S.channels.find((q) => q.id === r.channel),
      locked = ['posting', 'posted', 'unsure', 'making'].includes(r.state),
      stops = (r.made?.checks ?? []).filter((q) => q.level === 'stop'),
      looksAt = (r.made?.checks ?? []).filter((q) => q.level === 'look');
    const time = h('input', { type: 'datetime-local', value: forInput(r.slot > Date.now() ? r.slot : Date.now() + 3600000) }),
      caption = h('textarea', { rows: 7, value: r.caption, disabled: locked }),
      tags = h('input', { value: r.hashtags.join(' '), disabled: locked });
    const go = h('button', { type: 'button', class: 'go' }),
      label = () =>
        (go.textContent = `Approve for ${c?.account ? '@' + c.account.username : 'practice'}, ${when(+new Date(time.value))}`);
    time.oninput = label;
    label();
    go.onclick = act(async () => {
      if (caption.value.trim() !== r.caption || tags.value.trim() !== r.hashtags.join(' '))
        await send('reel', { id, change: { caption: caption.value, hashtags: tags.value } });
      await send('approve', { id, time: +new Date(time.value), saw: r.made.fingerprint });
      location.hash = 'week';
    }, 'Approved.');
    const canApprove = r.made && !r.stale && ['ready', 'missed', 'failed'].includes(r.state) && !stops.length;
    const side = h(
      'div',
      { class: 'stack' },
      h('h1', {}, r.title),
      h('p', { class: 'tag ' + r.state }, stateText(r), r.state === 'scheduled' && ` for ${when(r.slot)}, ${where(c)}`),
      r.error && h('p', { class: 'error' }, r.error),
      r.waits && h('p', { class: 'note' }, 'Autopilot left this one for you: ', r.waits),
      r.problems?.length > 0 &&
        h(
          'div',
          { class: 'note stack' },
          h('b', {}, 'Fix these before it can be made'),
          r.problems.map((p) => h('span', {}, p)),
        ),
      r.state === 'posted' &&
        r.post?.link &&
        h('p', {}, h('a', { href: r.post.link, target: '_blank', rel: 'noreferrer' }, 'See it on Instagram')),
      r.state === 'unsure' &&
        h(
          'div',
          { class: 'row' },
          button('Ask Instagram again', () => send('settle', { id })),
          button('It is up', () => send('answer', { id, up: true })),
          button('It is not up', () => send('answer', { id, up: false })),
        ),
      r.made &&
        !r.stale &&
        !locked &&
        h(
          'div',
          { class: 'stack' },
          h(
            'span',
            { class: 'check fine' },
            h(
              'span',
              {},
              stops.length
                ? 'The video was checked. See what has to be fixed.'
                : 'Every line finishes before its cut, and the file plays to the end.',
            ),
          ),
          stops.map((q) => h('span', { class: 'check stop' }, h('span', {}, q.text))),
          looksAt.map((q) => h('span', { class: 'check' }, h('span', {}, q.text))),
        ),
      canApprove &&
        h(
          'section',
          { class: 'sheet stack approve' },
          field('Post it on', time),
          go,
          h(
            'p',
            { class: 'small soft' },
            c?.account
              ? 'This posts exactly this video, cover and caption to that account at that time. If anything changes before then, it stops and asks you again.'
              : 'No Instagram account is connected to this channel, so this only rehearses the steps. Nothing is posted.',
          ),
        ),
      r.state === 'scheduled' &&
        h(
          'div',
          { class: 'row' },
          button('Take it back', () => send('take-back', { id }), 'dark', "It won't be posted."),
        ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Under the reel'),
        field('Caption', caption),
        field('Hashtags', tags),
        !locked &&
          h(
            'div',
            { class: 'row' },
            button(
              'Save caption',
              () => send('reel', { id, change: { caption: caption.value, hashtags: tags.value } }),
              '',
              'Saved.',
            ),
          ),
      ),
      r.team && howMade(r),
      !locked && editor(r, c),
      h(
        'section',
        { class: 'row' },
        r.made && h('a', { class: 'button', href: `/reels/${id}/reel.mp4`, download: r.title + '.mp4' }, 'Download the video'),
        r.made &&
          button('Make an editor pack', async () => {
            const { folder } = await send('pack', { id });
            toast('Making it. Look in ' + folder);
          }),
        button(
          'Delete this reel',
          async () => {
            if (await ask('Delete this reel?', 'The video and its script are removed from this computer.', 'Delete')) {
              await send('remove', { id });
              location.hash = 'week';
            }
          },
          'danger',
        ),
      ),
    );
    return h(
      'div',
      { class: 'review' },
      h(
        'div',
        { class: 'screen' },
        r.made
          ? h('video', {
              src: `/reels/${id}/reel.mp4?${r.made.made}`,
              poster: `/reels/${id}/cover.jpg?${r.made.made}`,
              controls: true,
              playsinline: true,
              preload: 'metadata',
            })
          : h('img', { class: 'thumb', src: `/still/${id}/0.jpg?${Date.now()}`, alt: 'Preview of the first scene' }),
        h(
          'p',
          { class: 'small soft' },
          r.made
            ? `${Math.round(r.made.duration)} seconds, ${nice(P.styles, r.style)}`
            : 'A quick preview. Make the video to see it move.',
        ),
      ),
      side,
    );
  },

  settings() {
    const w = {
        url: h('input', { value: S.settings.localUrl ?? '', placeholder: 'http://127.0.0.1:11434/v1' }),
        model: h('input', { value: S.settings.localModel ?? '', placeholder: 'llama3.1' }),
      },
      ready = {},
      team = {
        on: h('input', { type: 'checkbox', checked: S.settings.teamOn }),
        rows: Object.fromEntries(
          Object.entries(S.settings.team).map(([k, r]) => [
            k,
            {
              model: h('input', { value: r.model, 'aria-label': `Model for the ${r.title.toLowerCase()}`, spellcheck: false }),
              effort: select(
                r.effort,
                ['low', 'medium', 'high', 'xhigh', 'max'].map((e) => [e, `Effort: ${e}`]),
              ),
            },
          ]),
        ),
      };
    const pick = P.writers.map((q) => {
      ready[q.name] = h('span', { class: 'soft small' }, 'Looking');
      get('writer-ready?name=' + q.name).then((a) => {
        ready[q.name].textContent = a.ready ? 'Found on this computer' : 'Not found on this computer';
      });
      return h(
        'label',
        { class: 'tick' },
        h('input', { type: 'radio', name: 'writer', value: q.name, checked: S.settings.writer === q.name }),
        h('span', {}, h('b', {}, q.title), h('br'), q.about, ' ', ready[q.name]),
      );
    });
    return h(
      'div',
      { class: 'stack big' },
      h('h1', {}, 'Settings'),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'Who writes the scripts'),
        pick,
        h(
          'p',
          { class: 'soft' },
          'Or neither: on the Make page you can copy the instructions into any AI chat and paste its answer back.',
        ),
        h(
          'div',
          { class: 'stack' },
          h('h3', {}, 'The team, for Claude Code'),
          h(
            'label',
            { class: 'tick' },
            team.on,
            h(
              'span',
              {},
              h('b', {}, 'Use a team of five'),
              h('br'),
              'One plans the week, one writes, one edits, one directs the voice, and one checks the finished video for mistakes. A week of 7 reels takes about 36 to 43 answers from your Claude plan. Switched off, it takes 1 to 8.',
            ),
          ),
          h(
            'div',
            { class: 'crew' },
            Object.entries(team.rows).map(([k, r]) => [
              h(
                'span',
                {},
                h('b', {}, S.settings.team[k].title),
                h('br'),
                h('span', { class: 'soft small' }, S.settings.team[k].does),
              ),
              r.model,
              r.effort,
            ]),
          ),
        ),
        h('div', { class: 'two' }, field('Address of the local model', w.url), field('Name of the local model', w.model)),
        h(
          'div',
          { class: 'row' },
          button(
            'Save',
            () =>
              send('settings', {
                writer: document.querySelector('[name=writer]:checked')?.value ?? 'claude',
                localUrl: w.url.value.trim(),
                localModel: w.model.value.trim(),
                teamOn: team.on.checked,
                team: Object.fromEntries(
                  Object.entries(team.rows).map(([k, r]) => [k, { model: r.model.value.trim(), effort: r.effort.value }]),
                ),
              }),
            'go',
            'Saved.',
          ),
        ),
      ),
      h(
        'section',
        { class: 'sheet stack' },
        h('h2', {}, 'The voice'),
        h(
          'p',
          {},
          S.voiceReady
            ? 'The voice is on this computer. It works offline and costs nothing.'
            : 'The voice is a free download, about 205 MB, and then works offline. It downloads by itself the first time you make a reel.',
        ),
        !S.voiceReady &&
          h(
            'div',
            { class: 'row' },
            button('Download it now', () => send('voice'), '', 'Downloading.'),
          ),
      ),
    );
  },
};

function welcome() {
  return h(
    'div',
    { class: 'sheet stack', style: 'padding:40px' },
    h('h1', {}, 'Make your first week of reels'),
    h(
      'p',
      {},
      "Start with a channel: what it's about, who watches, and which looks you like. You don't need Instagram connected to try everything. Until you connect it, nothing is really posted.",
    ),
    h('div', {}, h('a', { class: 'button', href: '#channel/new' }, 'Set up a channel')),
  );
}

function editor(r, c) {
  const scenes = structuredClone(r.scenes),
    look = select(
      r.style,
      P.styles.filter((s) => !s.needsMedia || P.media.length).map((s) => [s.name, s.title]),
    ),
    cap = select(r.captionStyle ?? '', [['', "The look's own captions"], ...P.captions.map((s) => [s.name, s.title])]),
    bed = beds(r.music, "The look's own music"),
    l = P.languages.find((q) => q.name === (r.language ?? 'en')),
    voice = plainVoices(l, r.voice),
    reads = voicePicker(r.voiceStyle, () => l.name);
  const list = h('div');
  const row = (s, i) => {
    const type = P.scenes.find((t) => t.name === s.type),
      put = (k, v) => {
        if (v === '' || (Array.isArray(v) && !v.length)) delete s.show[k];
        else s.show[k] = v;
      };
    const inputs = Object.entries(type.fields).map(([k, f]) => {
      const v = s.show[k];
      if (f.kind === 'list')
        return field(
          k,
          h('textarea', {
            rows: 3,
            value: (v ?? []).join('\n'),
            oninput: (e) =>
              put(
                k,
                e.target.value.split('\n').filter((q) => q.trim()),
              ),
          }),
          f.about + '. One per line.',
        );
      if (f.kind === 'pairs' || f.kind === 'pair')
        return field(
          k,
          h('textarea', {
            rows: f.kind === 'pair' ? 1 : 3,
            value: (f.kind === 'pair' ? [v ?? ['', '']] : (v ?? [])).map((q) => q.join(' | ')).join('\n'),
            oninput: (e) => {
              const all = e.target.value
                .split('\n')
                .filter((q) => q.trim())
                .map((q) => q.split('|').map((z) => z.trim()));
              put(k, f.kind === 'pair' ? (all[0] ?? '') : all);
            },
          }),
          f.about + '. Write it as: what | amount.',
        );
      if (f.kind === 'file')
        return field(
          k,
          select(v ?? '', [['', 'None'], ...P.media.map((m) => [m, m])], { onchange: (e) => put(k, e.target.value) }),
          f.about,
        );
      if (f.options)
        return field(
          k,
          select(v ?? '', [['', f.need ? 'Pick one' : 'Not set'], ...f.options.map((o) => [o, o])], {
            onchange: (e) => put(k, e.target.value),
          }),
          f.about.length > 90 ? null : f.about,
        );
      if (f.kind === 'emoji')
        return field(k, h('input', { value: v ?? '', list: 'drawings', oninput: (e) => put(k, e.target.value) }), f.about);
      return field(k, h('input', { value: v ?? '', oninput: (e) => put(k, e.target.value) }), f.about);
    });
    const move = (d) => () => {
      const j = i + d;
      if (j < 0 || j >= scenes.length) return;
      [scenes[i], scenes[j]] = [scenes[j], scenes[i]];
      paint();
    };
    return h(
      'div',
      { class: 'scene' },
      h('img', {
        src: `/still/${r.id}/${i}.jpg?${r.made?.made ?? ''}${JSON.stringify(r.scenes[i] ?? '').length}${r.style}`,
        alt: `Scene ${i + 1}`,
        loading: 'lazy',
      }),
      h(
        'div',
        { class: 'stack' },
        h(
          'div',
          { class: 'row between' },
          h('b', {}, `${i + 1}. ${type.title}`),
          h(
            'div',
            { class: 'row' },
            h('button', { type: 'button', class: 'plain', onclick: move(-1), disabled: !i }, 'Up'),
            h('button', { type: 'button', class: 'plain', onclick: move(1), disabled: i === scenes.length - 1 }, 'Down'),
            h(
              'button',
              {
                type: 'button',
                class: 'plain',
                onclick: () => {
                  scenes.splice(i, 1);
                  paint();
                },
              },
              'Remove',
            ),
          ),
        ),
        field('The voice says', h('textarea', { rows: 2, value: s.say, oninput: (e) => (s.say = e.target.value) })),
        h('div', { class: 'two' }, inputs),
        P.styles.find((q) => q.name === r.style)?.needsMedia &&
          P.media.length > 0 &&
          !s.show.file &&
          field(
            'Clip behind it',
            select(s.clip ?? '', [['', 'Pick one for me'], ...P.media.map((m) => [m, m])], {
              onchange: (e) => (e.target.value ? (s.clip = e.target.value) : delete s.clip),
            }),
          ),
        recorder(r, i, s),
      ),
    );
  };
  const kind = select(
      'line',
      P.scenes.filter((s) => s.name !== 'photo' || P.media.length).map((s) => [s.name, s.title]),
    ),
    paint = () => list.replaceChildren(...scenes.map(row));
  paint();
  const save = () => {
    const change = {
      scenes,
      style: look.value,
      captionStyle: cap.value || undefined,
      music: bed.value || undefined,
      voice: voice.value || null,
      voiceStyle: reads.pick.value || null,
    };
    if (!cap.value) change.captionStyle = null;
    if (!bed.value) change.music = null;
    return send('reel', { id: r.id, change });
  };
  return h(
    'details',
    { class: 'sheet', open: !r.made || r.stale },
    h('summary', {}, h('b', {}, 'Change the video')),
    h(
      'div',
      { class: 'stack', style: 'padding-top:16px' },
      h(
        'div',
        { class: 'two' },
        field('Look', look),
        field('Captions', cap),
        field('Voice style', reads.box),
        field('Who reads it', voice),
        field('Music', bed),
      ),
      h(
        'datalist',
        { id: 'drawings' },
        P.drawings.map((d) => h('option', { value: d.name }, d.title)),
      ),
      list,
      h(
        'div',
        { class: 'row' },
        h('span', {}, 'Add a scene:'),
        h('span', {}, kind),
        h(
          'button',
          {
            type: 'button',
            onclick: () => {
              const t = P.scenes.find((s) => s.name === kind.value);
              scenes.push({ type: t.name, ...structuredClone(t.example) });
              paint();
            },
          },
          'Add',
        ),
      ),
      h(
        'div',
        { class: 'row' },
        button(
          'Save and make the video',
          async () => {
            const s = await save();
            if (s.problems?.length) throw new Error(s.problems[0]);
            await send('make', { id: r.id });
          },
          'go',
          'Making it.',
        ),
        button('Only save', save, '', 'Saved.'),
      ),
    ),
  );
}
function recorder(r, i, s) {
  // your own voice for one line
  let rec,
    parts = [];
  const b = h('button', { type: 'button', class: 'plain' }, s.recording ? 'Record this line again' : 'Say this line yourself');
  const upload = async (blob) => {
    const a = await fetch(`/api/record/${r.id}/${i}`, {
        method: 'POST',
        headers: { 'x-open-reelmaker': '1', 'content-type': blob?.type ?? 'audio/webm' },
        body: blob ?? '',
      }),
      j = await a.json();
    if (!a.ok) throw new Error(j.error);
    toast(blob ? 'Kept. Make the video again to hear it.' : 'Back to the built-in voice.');
    await refresh(true);
  };
  b.onclick = async () => {
    if (rec) {
      rec.stop();
      return;
    }
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec = new MediaRecorder(mic);
      parts = [];
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        mic.getTracks().forEach((t) => t.stop());
        upload(new Blob(parts, { type: rec.mimeType })).catch((e) => toast(e.message, true));
        rec = null;
      };
      rec.start();
      b.textContent = 'Recording. Press to stop';
    } catch {
      toast("The browser didn't allow the microphone.", true);
    }
  };
  return h(
    'div',
    { class: 'row small' },
    b,
    s.recording &&
      h(
        'button',
        { type: 'button', class: 'plain', onclick: () => upload(null).catch((e) => toast(e.message, true)) },
        'Use the built-in voice',
      ),
    s.recording && h('span', { class: 'soft' }, 'Using your recording'),
  );
}

function instagram(c) {
  if (c.account)
    return h(
      'section',
      { class: 'sheet stack' },
      h('h2', {}, 'Instagram'),
      h('p', {}, `Connected to @${c.account.username}. Approved reels on this channel are really posted there.`),
      h(
        'div',
        { class: 'row' },
        button(
          'Disconnect',
          () => send('disconnect', { id: c.id }),
          'danger',
          'Disconnected. The key was deleted from this computer.',
        ),
      ),
    );
  const app = h('input', { inputmode: 'numeric', autocomplete: 'off' }),
    secret = h('input', { type: 'password', autocomplete: 'off' }),
    token = h('textarea', { rows: 3, autocomplete: 'off', spellcheck: 'false' }),
    out = h('div', { class: 'stack' });
  return h(
    'section',
    { class: 'sheet stack' },
    h('h2', {}, 'Instagram'),
    h(
      'p',
      {},
      'Not connected, so this channel only practises. Connecting is the hard part: Meta makes every person set up their own free key, once.',
    ),
    h(
      'p',
      {},
      h('a', { href: '/instagram-setup.md', target: '_blank' }, 'Open the step-by-step guide'),
      ', then fill these in. They go to Meta and are kept only on this computer.',
    ),
    h(
      'div',
      { class: 'two' },
      field('App ID', app),
      field('App secret', secret, 'Used once to get a lasting key, then forgotten.'),
    ),
    field('Access token', token),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          type: 'button',
          class: 'dark',
          onclick: async (e) => {
            e.target.disabled = true;
            try {
              const got = await send('connect', { id: c.id, appId: app.value, appSecret: secret.value, token: token.value });
              secret.value = token.value = '';
              out.replaceChildren(
                !got.lasts
                  ? h(
                      'p',
                      { class: 'note' },
                      'Without the App ID and secret this key stops working within hours. Fill them in for a lasting one.',
                    )
                  : '',
                h('b', {}, 'Which account is this channel?'),
                ...got.accounts.map((a) =>
                  button(
                    `@${a.username} (Page: ${a.page})`,
                    () => send('connect-choose', { id: c.id, account: a.id }),
                    'go',
                    'Connected.',
                  ),
                ),
              );
            } catch (x) {
              toast(x.message, true);
            }
            e.target.disabled = false;
          },
        },
        'Find my accounts',
      ),
    ),
    out,
  );
}
function autopilotBox(c) {
  const hold = h('input', { type: 'number', min: 1, max: 72, value: c.autopilot.hold, style: 'width:90px' });
  return h(
    'section',
    { class: 'sheet stack' },
    h('h2', {}, 'Autopilot'),
    c.autopilot.on
      ? h(
          'p',
          {},
          `On. Clean reels from the weekly run are approved for you and go out at their time, never sooner than ${c.autopilot.hold} hours after they're made.`,
        )
      : h('p', {}, 'Off. Every reel waits until you press Approve.'),
    c.autopilot.on
      ? h(
          'div',
          { class: 'row' },
          button(
            'Switch autopilot off',
            () => send('autopilot', { id: c.id, on: false }),
            'dark',
            'Autopilot is off. The reels it had approved are waiting for you.',
          ),
        )
      : h(
          'div',
          { class: 'row' },
          button(
            'Switch autopilot on',
            async () => {
              if (
                await ask(
                  `Let ${c.account ? '@' + c.account.username : c.name} post by itself?`,
                  h(
                    'div',
                    { class: 'stack' },
                    h(
                      'p',
                      {},
                      `Every week it will write, make and ${c.account ? `post up to ${c.perRun} reels to @${c.account.username}` : `rehearse posting up to ${c.perRun} reels`}, without asking you first.${c.account ? '' : ' Nothing is really posted until you connect an account.'}`,
                    ),
                    h(
                      'p',
                      {},
                      'It still leaves a reel for you when it has facts to check or anything looks wrong. You can see everything it will post on the Week page, and stop one or all of them at any time.',
                    ),
                    h('label', {}, 'Hours you get to look before anything goes out', hold),
                  ),
                  'Yes, let it post',
                )
              )
                await send('autopilot', { id: c.id, on: true, agree: true, hold: +hold.value });
            },
            'dark',
          ),
        ),
  );
}
const ask = (title, text, yes) =>
  new Promise((ok) => {
    const done = (v) => {
      box.close();
      ok(v);
    };
    box.replaceChildren(
      h(
        'div',
        { class: 'stack' },
        h('h2', {}, title),
        typeof text === 'string' ? h('p', {}, text) : text,
        h(
          'div',
          { class: 'row' },
          h('button', { type: 'button', class: 'dark', onclick: () => done(true) }, yes),
          h('button', { type: 'button', onclick: () => done(false) }, 'Cancel'),
        ),
      ),
    );
    box.oncancel = () => ok(false);
    box.showModal();
  });

async function approveAll(c, list, others) {
  const ticks = list.map((r) => h('input', { type: 'checkbox', checked: true, value: r.id }));
  if (
    !(await ask(
      `Approve these for ${c.account ? '@' + c.account.username : 'practice'}?`,
      h(
        'div',
        { class: 'stack' },
        h(
          'p',
          {},
          c.account
            ? "Each one is posted at its time, exactly as it is now. Watch any you haven't seen first."
            : 'No Instagram account is connected, so nothing is really posted.',
        ),
        list.map((r, i) =>
          h(
            'label',
            { class: 'tick' },
            ticks[i],
            h(
              'span',
              {},
              h('b', {}, r.title),
              h('br'),
              when(r.slot),
              ', ',
              h('a', { href: `/reels/${r.id}/reel.mp4?${r.made.made}`, target: '_blank' }, 'watch'),
            ),
          ),
        ),
        others > 0 &&
          h(
            'p',
            { class: 'soft' },
            `${others} more ${others === 1 ? 'needs' : 'need'} a closer look, so ${others === 1 ? "it isn't" : "they aren't"} on this list.`,
          ),
      ),
      'Approve them',
    ))
  )
    return;
  for (const [i, r] of list.entries())
    if (ticks[i].checked) await send('approve', { id: r.id, time: r.slot, saw: r.made.fingerprint });
  toast('Approved.');
}

// What each part of the team did with this reel, for anyone who wants to know.
function howMade(r) {
  const t = r.team,
    part = (title, list) =>
      list?.length
        ? h(
            'div',
            {},
            h('b', {}, title),
            h(
              'ul',
              {},
              list.map((q) => h('li', {}, q)),
            ),
          )
        : null;
  return h(
    'details',
    { class: 'sheet' },
    h('summary', {}, 'How the team made this'),
    h(
      'div',
      { class: 'stack' },
      t.plan && h('div', {}, h('b', {}, 'The plan'), h('p', { class: 'soft', style: 'white-space:pre-line' }, t.plan)),
      part('What the editor changed', t.edits),
      t.voice && h('p', {}, h('b', {}, 'Voice: '), nice(P.voices, t.voice)),
      part('What the checker corrected', t.fixed),
      t.checked && !t.left?.length && h('p', {}, h('b', {}, 'Last check: '), 'no mistakes left.'),
    ),
  );
}

const DOING = {
  planning: 'Planning the reels',
  writing: 'Writing the scripts',
  review: 'Checking for mistakes',
  voice: 'Recording the voice',
  sound: 'Mixing the sound',
  picture: 'Drawing the video',
  checks: 'Checking every cut',
  making: 'Making',
  idle: 'Working',
};
function strip() {
  const w = $('#work'),
    n = S.jobs.now,
    last = S.jobs.log.at(-1);
  $('#stop').textContent = S.settings.stopped ? 'Start posting again' : 'Stop all posting';
  w.className = S.settings.stopped ? 'stopped' : '';
  w.hidden = !n && !S.settings.stopped && !(last && !last.ok && Date.now() - last.at < 60000);
  w.textContent = S.settings.stopped
    ? 'All posting is stopped. Approved reels stay where they are, and any that pass their time will ask you for a new one.'
    : n
      ? `${n.what === 'voice' ? 'Downloading the voice' : (DOING[n.step] ?? DOING.idle)}${n.title ? `: ${n.title}` : ''}${n.of > 1 ? ` (${Math.min(n.of, Math.floor(n.at ?? 0) + 1)} of ${n.of})` : n.at ? `, ${Math.round(n.at * 100)}%` : ''}${S.jobs.next.length ? `. ${S.jobs.next.length} more waiting.` : ''}`
      : (last?.error ?? '');
}
function draw(force) {
  const [name, id] = (location.hash.slice(1) || 'week').split('/'),
    fn = pages[name] ?? pages.week;
  // Don't redraw under someone's hands: only when what this page shows has changed, and never while typing or watching.
  const key = JSON.stringify([
    name,
    id,
    localStorage.channel,
    name === 'reel'
      ? S.reels.find((r) => r.id === id)
      : name === 'week'
        ? [S.reels, S.channels, S.jobs.now?.for]
        : name === 'channels'
          ? S.channels
          : S.voiceReady,
  ]);
  strip();
  if (
    !force &&
    (key === shown || (page.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)))
  )
    return;
  const same = shown && JSON.parse(shown).slice(0, 2).join() === [name, id ?? null].join();
  shown = key;
  const y = scrollY;
  page.replaceChildren(fn(id));
  document
    .querySelectorAll('nav a')
    .forEach((a) =>
      a.hash === '#' + ({ reel: 'week', channel: 'channels' }[name] ?? name)
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current'),
    );
  scrollTo(0, same ? y : 0);
}
async function refresh(force) {
  S = await get('state');
  draw(force);
}
$('#stop').onclick = act(() => send('stop', { on: !S.settings.stopped }));
addEventListener('hashchange', () => {
  box.open && box.close();
  draw(true);
  page.focus({ preventScroll: true });
});
try {
  [P, S] = await Promise.all([get('pieces'), get('state')]);
  draw(true);
  setInterval(
    () =>
      refresh().catch(() => {
        $('#work').hidden = false;
        $('#work').className = 'stopped';
        $('#work').textContent = "Open-ReelMaker isn't running. Start it again to carry on. Nothing is posted while it's closed.";
      }),
    2000,
  );
} catch (e) {
  page.textContent = e.message;
}
