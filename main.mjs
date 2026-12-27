// Sits in front of the existing Worker ("front") and changes nothing while the downloader answers.
// Only when it doesn't: the page still opens (a saved copy with an "offline" note), the AI chat goes on (chat.mjs), and
// starting something else says so in plain words instead of showing Cloudflare's error 530.
import front from './front.mjs';
import { chat, visitor } from './chat.mjs';
import PAGE from './page.bin';
import BANNER from './banner.bin';
import PRIVACY from './privacy.bin';
import TERMS from './terms.bin';

const OFFLINE = 'The downloader is offline right now. Please try again later.';
const PAGE_WAIT = 10000;   // the page itself: don't let a half-dead connection keep a visitor waiting longer
const DOCS = { '/': [PAGE, BANNER], '/index.html': [PAGE, BANNER], '/privacy': [PRIVACY], '/terms': [TERMS] };
const HEAD = {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin', 'Strict-Transport-Security': 'max-age=31536000',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)', 'X-ED-Offline': '1',
};

// The PC's free tunnel puts "X-Robots-Tag: none" on every answer, and that keeps the whole site out of search engines.
// Only these addresses may be listed. Everything else (/admin, /api/, /health, anything new) stays hidden, also if the
// tunnel stops sending it.
const LISTED = new Set(['/', '/privacy', '/terms', '/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/sw.js',
  '/favicon.ico', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png']);
function robots(r, path) {
  if (LISTED.has(path)) r.headers.delete('X-Robots-Tag'); else r.headers.set('X-Robots-Tag', 'none');
  return r;   // (only the headers: a running download goes through untouched)
}

// Requests that START something. Questions about a job that already runs (…?id=) are left alone: the page keeps asking
// through a short break by itself, and a clear "offline" answer would make it give up a download that is still fine.
function starts(req, url) {
  const p = url.pathname;
  if (p === '/api/start' || p === '/api/convert' || p === '/api/upload/new' || p === '/api/suggest' || p === '/api/chat') return true;
  return ['/api/info', '/api/playlist', '/api/photos', '/api/subfiles', '/api/aisubs'].includes(p)
    && url.searchParams.has('url') && !url.searchParams.has('id');
}

function reply(parts, type, status, method) {
  return new Response(method === 'HEAD' ? null : new Blob(parts).stream(), { status, headers: { ...HEAD, 'Content-Type': type } });
}

const noAnswer = r => !r || r.status === 502 || r.status === 504 || (r.status >= 520 && r.status <= 530);
const own = r => /json/i.test(r.headers.get('Content-Type') || '');   // the server's own error message, not Cloudflare's page

const json = (body, status) => reply([JSON.stringify(body)], 'application/json; charset=utf-8', status, 'POST');

// Can the owner's computer answer the chat? Asked before a question is sent there, and remembered for some seconds.
let pc = { ok: false, until: 0 };
async function pcChats(req, env, ctx) {
  if (Date.now() < pc.until) return pc.ok;
  const headers = new Headers();
  for (const k of ['CF-Connecting-IP', 'User-Agent']) if (req.headers.has(k)) headers.set(k, req.headers.get(k));
  const look = async () => {
    const r = await front.fetch(new Request(new URL('/health', req.url), { headers }), env, ctx), t = r.status === 200 ? await r.text() : '';
    return t.startsWith('ok') && !/\bchat=off\b/.test(t);
  };
  let timer;
  const ok = await Promise.race([look().catch(() => false), new Promise(res => { timer = setTimeout(res, 5000, false); })]);
  clearTimeout(timer);
  pc = { ok, until: Date.now() + (ok ? 20000 : 10000) };
  return ok;
}

// visitors whose big question just got lost on the way to the computer: for a minute theirs are answered here, if they fit
const lost = new Map();
async function chatting(req, env, ctx) {
  let kept = null, began = 0;
  const who = visitor(req), size = Number(req.headers.get('Content-Length')) || 0;
  if (!(size && size <= 8e6 && lost.get(who) > Date.now()) && await pcChats(req, env, ctx)) {
    began = Date.now();
    // a normal question is kept until it is answered, so it can still be answered here if the computer goes away right now
    const n = Number(req.headers.get('Content-Length')) || 0, small = n > 0 && n < 2e6;
    let r = null;
    if (small) try { kept = await req.arrayBuffer(); } catch (e) { return json({ error: "The message didn't arrive completely. Please press Try again." }, 400); }
    try {
      r = await front.fetch(small ? new Request(req.url, { method: 'POST', headers: req.headers, body: kept }) : req, env, ctx);
    } catch (e) {}
    if (r && kept && r.status === 200 && r.body && /ndjson/.test(r.headers.get('Content-Type') || '')) return follow(r, req, env, ctx, kept, began);
    if (r && (!noAnswer(r) || own(r))) return r;
    pc.until = 0;   // (the next question asks the computer again; one that fails alone doesn't count against it)
    if (!small) { if (lost.size > 1000) lost.clear(); lost.set(who, Date.now() + 60000); }
    if (!small) return json({ error: 'The AI lost its connection for a moment. Please press Try again.', kind: 'offline' }, 502);
  }
  const text = kept && new TextDecoder().decode(kept);
  if (req.headers.get('X-Steps') !== '1') { const a = await chat(req, env, text, kept ? began : 0); return json(a.body, a.status); }
  // The page wants to show what the AI is doing: one line of JSON for each step, the answer in the last one. The stream
  // starts with the first step, so a question that is refused right away still gets its normal answer.
  const { readable, writable } = new TransformStream(), w = writable.getWriter();
  let open;
  const started = new Promise(res => { open = res; });
  const put = x => { open(null); w.write(new TextEncoder().encode(JSON.stringify(x) + '\n')).catch(() => {}); };
  const job = chat(req, env, text, kept ? began : 0, put);
  const early = await Promise.race([started, job]);
  if (early) return json(early.body, early.status);
  ctx.waitUntil(job.then(a => { put({ ...a.body, status: a.status }); return w.close(); }).catch(() => w.close().catch(() => {})));
  return new Response(readable, { status: 200, headers: { ...HEAD, 'Content-Type': 'application/x-ndjson; charset=utf-8' } });
}

// The computer's steps go on to the page line by line. If the computer goes away before its answer, the question is answered
// here, in the same stream.
function follow(r, req, env, ctx, kept, began) {
  const { readable, writable } = new TransformStream(), w = writable.getWriter(), enc = new TextEncoder(), dec = new TextDecoder();
  let gone = false, answered = false;
  const put = l => w.write(enc.encode(l + '\n')).catch(() => { gone = true; });
  const job = async () => {
    const rd = r.body.getReader();
    let rest = '';
    try {
      while (!answered && !gone) {
        const { done, value } = await rd.read();
        if (done) break;
        const ls = (rest + dec.decode(value, { stream: true })).split('\n'); rest = ls.pop();
        for (const l of ls) if (l) { if (!l.startsWith('{"step":')) answered = true; await put(l); }
      }
    } catch (e) {}
    rd.cancel().catch(() => {});
    if (answered || gone) return;
    pc.until = 0;
    const a = await chat(req, env, new TextDecoder().decode(kept), began, x => put(JSON.stringify(x)));
    await put(JSON.stringify({ ...a.body, status: a.status }));
  };
  ctx.waitUntil(job().catch(() => {}).then(() => w.close()).catch(() => {}));
  return new Response(readable, { status: 200, headers: { ...HEAD, 'Content-Type': 'application/x-ndjson; charset=utf-8' } });
}

export default {
  ...front,
  async fetch(req, env, ctx) {
    return robots(await serve(req, env, ctx), new URL(req.url).pathname);
  },
};

async function serve(req, env, ctx) {
  const url = new URL(req.url), read = req.method === 'GET' || req.method === 'HEAD';
  const doc = read && Object.hasOwn(DOCS, url.pathname) ? DOCS[url.pathname] : null;
  const health = read && url.pathname === '/health';
  if (env.AI && req.method === 'POST' && url.pathname === '/api/chat') return chatting(req, env, ctx);
  let r = null, problem = null, timer;
  try {
    const answer = Promise.resolve(front.fetch(req, env, ctx));
    if (doc) {
      answer.catch(() => {});   // (if it fails after we stopped waiting)
      r = await Promise.race([answer, new Promise(res => { timer = setTimeout(res, PAGE_WAIT, null); })]);
    } else r = await answer;
  } catch (e) { problem = e; }
  clearTimeout(timer);
  if (r && (doc ? r.status < 500 : !noAnswer(r) || own(r))) return r;
  // 503 = "not available for now": it looks the same to visitors, while search engines and the PC's own check see the truth
  if (doc) return reply(doc, 'text/html; charset=utf-8', doc.length > 1 ? 503 : 200, req.method);
  if (health) return reply(['offline\n'], 'text/plain; charset=utf-8', 503, req.method);
  if (starts(req, url)) return reply([JSON.stringify({ error: OFFLINE, kind: 'offline' })], 'application/json; charset=utf-8', 502, req.method);
  if (problem) throw problem;
  return r;
}
