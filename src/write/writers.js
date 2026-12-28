// Who writes the scripts. All three are optional: you can also write or paste a script yourself.
//   claude   the Claude Code program on this computer, on your own plan
//   local    any model behind an OpenAI-style address, such as Ollama (free, runs on this computer)
//   paste    copy the instructions into any AI chat and paste its answer back
import { spawn } from 'node:child_process';
import { buildPrompt, fixPrompt } from './prompt.js';
import { readJson, checkScript } from './script.js';

function run(cmd, args, input, ms) {
  return new Promise((ok, no) => {
    const win = process.platform === 'win32',
      { CLAUDECODE, ...env } = process.env, // lets the /open-reelmaker command call the team from inside Claude Code
      p = spawn(cmd, args, { shell: win, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env });
    let out = '',
      err = '';
    const stop = setTimeout(() => {
      p.kill();
      no(new Error('The writer took too long. Try again.'));
    }, ms);
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => {
      clearTimeout(stop);
      no(e);
    });
    p.on('close', (code) => {
      clearTimeout(stop);
      ok({ code, out, err });
    });
    p.stdin.on('error', () => {});
    p.stdin.end(input);
  });
}
export const writers = {
  claude: {
    title: 'Claude Code',
    about: 'Uses the Claude Code app on this computer and your own Claude plan.',
    async ready(s) {
      try {
        return (await run(s.claudeCommand || 'claude', ['--version'], '', 8000)).code === 0;
      } catch {
        return false;
      }
    },
    // No tools, no project settings, nothing saved: it only gets the instructions and answers with text.
    // o: { model, effort, pictures }. Pictures are jpg files, shown to it with the instructions.
    async ask(prompt, s, o = {}) {
      const args = ['-p', '--tools=', '--strict-mcp-config', '--setting-sources=', '--no-session-persistence'],
        model = o.model || s.claudeModel,
        safe = (v) => v && /^[\w.[\]-]+$/.test(v);
      if (safe(model)) args.push('--model', model);
      if (safe(o.effort)) args.push('--effort', o.effort);
      let input = prompt;
      if (o.pictures?.length) {
        args.push('--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose');
        const content = o.pictures.map((data) => ({
          type: 'image',
          source: { type: 'base64', media_type: 'image/jpeg', data: data.toString('base64') },
        }));
        input =
          JSON.stringify({ type: 'user', message: { role: 'user', content: [...content, { type: 'text', text: prompt }] } }) +
          '\n';
      } else args.push('--output-format', 'json');
      let r;
      try {
        r = await run(s.claudeCommand || 'claude', args, input, 900000);
      } catch (e) {
        throw new Error(
          e.code === 'ENOENT'
            ? "Claude Code isn't installed on this computer. Install it, or pick another writer in Settings."
            : e.message,
        );
      }
      let j;
      try {
        const lines = r.out
          .trim()
          .split('\n')
          .filter((l) => l.startsWith('{'));
        j = lines.map((l) => JSON.parse(l)).findLast((l) => l.type === 'result');
        if (!j) throw 0;
      } catch {
        throw new Error('Claude Code gave no answer. Open it once and check that you are signed in.');
      }
      if (j.is_error) throw new Error(`Claude Code said: ${String(j.result ?? j.subtype).slice(0, 200)}`);
      return j.result;
    },
  },
  local: {
    title: 'A model on this computer',
    about: 'Uses Ollama, LM Studio or anything else with an OpenAI-style address. Free with Ollama.',
    async ready(s) {
      try {
        return (await fetch(new URL('models', base(s)), { headers: key(s), signal: AbortSignal.timeout(3000) })).ok;
      } catch {
        return false;
      }
    },
    async ask(prompt, s) {
      const r = await fetch(new URL('chat/completions', base(s)), {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...key(s) },
        signal: AbortSignal.timeout(900000),
        body: JSON.stringify({
          model: s.localModel || 'llama3.1',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.8,
        }),
      }).catch(() => null);
      if (!r) throw new Error(`Nothing answered at ${base(s)}. Is the model running?`);
      if (!r.ok) throw new Error(`The model answered with an error (${r.status}).`);
      return (await r.json()).choices?.[0]?.message?.content ?? '';
    },
  },
};
const base = (s) => (s.localUrl || 'http://127.0.0.1:11434/v1').replace(/\/*$/, '/'),
  key = (s) => (s.localKey ? { authorization: `Bearer ${s.localKey}` } : {});

const list = (j) => (Array.isArray(j) ? j : Array.isArray(j.reels) ? j.reels : [j]);
// Writes scripts and has them corrected once if they break a rule. Returns [{ script, problems, notes }].
export async function writeScripts(request, settings, ask = null) {
  const w = writers[settings.writer];
  ask ??= w && ((p) => w.ask(p, settings));
  if (!ask) throw new Error('Pick who writes the scripts in Settings, or paste one in yourself.');
  const got = list(readJson(await ask(buildPrompt(request)))).slice(0, request.count ?? 1),
    out = [];
  for (const raw of got) {
    let c = checkScript(raw);
    if (c.problems.length)
      try {
        const again = checkScript({
          style: raw.style,
          captionStyle: raw.captionStyle,
          voiceStyle: raw.voiceStyle,
          music: raw.music,
          ...list(readJson(await ask(fixPrompt(raw, c.problems))))[0],
        });
        if (again.problems.length < c.problems.length) c = again;
      } catch {
        /* keep the first try, with its problems listed */
      }
    out.push(c);
  }
  return out;
}
export const readPasted = (text) => list(readJson(text)).map((r) => checkScript(r));
