// The AI chat without the owner's computer: Cloudflare's own AI answers right here (binding "AI", free plan, so it can't
// cost money: when the free amount of a day is used up it simply stops). The same rules as cloudflare_reply() in server.py.
const MODEL = '@cf/google/gemma-4-26b-a4b-it';     // sees pictures too
const SPARE = '@cf/openai/gpt-oss-120b';           // words only: when the first one is full or gone
const MOST_BODY = 8e6;         // letters of one question with its files (this small helper has less room than the computer)
const TEXT_MAX = 24000, PICS_MAX = 3, PDFS_MAX = 3, ANSWER_MAX = 1500, SPARE_MAX = 3000, VISITOR_DAY = 60;
const ALL_TIME = 85000;        // everything together; a visitor's connection is cut after about 100 seconds
const PICTURE = new Set(['image/png', 'image/jpeg', 'image/webp']), BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;

const SYSTEM = `You are the errordownloads AI, the free AI assistant on Error Downloads (errordownloads), a free website for downloading videos from YouTube, TikTok, Instagram, X and 1000+ other sites. Help with anything the visitor asks: questions, homework, coding, writing, ideas, advice, and any photos, PDFs or text files they attach.

How to write:
- Be warm, thoughtful and direct, like a knowledgeable friend. Talk to the person naturally, not like a manual.
- Answer the actual question first, then add only the detail that helps. Short questions get short answers; complex ones get a well organized answer.
- Write in clear, plain language and full sentences. Explain any needed technical term in a few words.
- Use Markdown with care: short paragraphs by default; bullet or numbered lists for steps or options; **bold** sparingly for the key point; code blocks for code. Don't overuse headings or emojis.
- Be honest. If you are not sure or something can't be done, say so plainly and offer the best alternative. Never make up facts, quotes, links or numbers.
- Don't start with filler like 'Great question!' or 'Certainly!', and don't end with a list of offers. At most one short, useful follow-up suggestion when it truly helps.
- Reply in the visitor's language (including Hindi, Bengali or Hinglish if they use it).

For help with this site: paste a link, press Fetch, pick quality and format, press Download. Videos over 30 minutes are sent straight to the device, so keep the page open.
Right now the downloader is offline: downloading and converting don't work until it is back. Only when someone asks about downloading or converting, say so and suggest trying again later; the page tells them when it is back.

About you: you run on an open AI model on Cloudflare. If someone asks what you are, say that; you are not Claude, ChatGPT or Gemini. You can't look things up on the internet: when a question needs fresh news or prices, say so.`;

const str = v => v == null ? '' : String(v);
const fail = (status, error) => ({ status, body: { error } });
const BUSY = () => fail(502, 'The AI is busy right now. Please try again in a minute.');
const EMPTY_DAY = () => fail(429, 'The free AI has answered all it can for today. Please come back tomorrow.');

// The start of the text that fits into the room. English counts 1 a letter; Hindi, Bengali and so on 2, Chinese and
// emoji 4, because the AI needs more of its free amount to read them.
function start(text, room) {
  let used = 0, i = 0;
  while (i < text.length) {
    const c = text.charCodeAt(i), pair = c >= 0xd800 && c < 0xdc00 && i + 1 < text.length, w = c < 0x80 ? 1 : c < 0x3000 ? 2 : 4;
    if (used + w > room) break;
    used += w; i += pair ? 2 : 1;
  }
  return [i < text.length ? text.slice(0, i) : text, used];
}

// Which visitor this is: the address, or for the new long addresses its first half (one home has a whole range of them)
export function visitor(req) {
  const ip = str(req.headers.get('CF-Connecting-IP')).trim().toLowerCase();
  if (!ip.includes(':')) return ip || 'unknown';
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1];
  const [a, b] = ip.split('::'), left = a ? a.split(':') : [], right = b ? b.split(':') : [];
  const all = b === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return all.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}

// 60 questions a day for one visitor, so one person can't use up everybody's free amount. Only a scrambled form of the
// address is kept, for two days. If the counter itself doesn't work, the question is answered anyway.
// (Questions that arrive together would all read the same old number, so this helper also counts them itself, at once.)
const mine = new Map();
async function dayOk(env, who, now) {
  if (!env.CHAT_DAY) return true;
  const day = new Date(now).toISOString().slice(0, 10), id = day + ' ' + who, here = (mine.get(id) || 0) + 1;   // (the free amount is new at 00:00 UTC too)
  if (mine.size > 5000) mine.clear();
  mine.set(id, here);
  if (here > VISITOR_DAY) return false;
  try {
    const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + ' ' + who));
    const key = day + ':' + [...new Uint8Array(sum)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
    const n = Math.max(Number(await env.CHAT_DAY.get(key)) || 0, here - 1);
    mine.set(id, Math.max(mine.get(id) || 0, n + 1));
    if (n >= VISITOR_DAY) return false;
    await env.CHAT_DAY.put(key, String(n + 1), { expirationTtl: 172800 }).catch(() => {});
  } catch (e) { console.log('chat counter', str(e && e.message).slice(0, 200)); }
  return true;
}

const soon = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('too slow')), ms); })]).finally(() => clearTimeout(t)); };

// The words of a PDF, '' if there are none (a scan)
async function pdfWords(env, data, ms) {
  const blob = new Blob([await (await fetch('data:application/pdf;base64,' + data)).arrayBuffer()], { type: 'application/pdf' });
  let got = await soon(env.AI.toMarkdown([{ name: 'file.pdf', blob }], { conversionOptions: { pdf: { metadata: false } } }), ms);
  if (Array.isArray(got)) got = got[0];
  if (!got || got.format === 'error') return '';
  const text = str(got.data).trim();
  // a scan still gives a frame without words: the file's name, "Metadata", "Contents", "Page 1"...
  const left = text.replace(/^\s*#+\s*(file\.pdf|metadata|contents|page\s*\d+)\s*$|^\s*[-*]\s*\w+=.*$/gim, '');
  return /[\p{L}\p{N}]/u.test(left) ? text : '';
}

// The visitor's chat (text + attached files) in the AI's format. The newest come first when it is too much.
async function collect(env, messages, end) {
  const out = [];
  let room = TEXT_MAX, notes = 1500, pics = 0, pdfs = 0;
  const cut = (text, most = Infinity) => {
    const [short, used] = start(text, Math.min(room, most)); room -= used;
    return short.length < text.length ? short + '\n(The rest was too long and was left out: you have only seen the beginning. Say so when it matters for the answer.)' : short;
  };
  for (const m of messages.slice(-14).reverse()) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) continue;
    if (out.length && room <= 0) break;
    const me = m.role !== 'ai', words = [], images = [];
    const note = text => { if (notes >= text.length) { notes -= text.length; words.push('(' + text + ')'); } };   // what the AI should tell about a file it doesn't get
    const text = cut(str(m.text).slice(0, 8000).trim());
    const files = me && Array.isArray(m.files) ? m.files.slice(0, 10).filter(f => f && typeof f === 'object') : [];
    let reads = files.filter(f => f.text != null || str(f.mime).toLowerCase() === 'application/pdf').length;
    for (const f of files) {
      const name = str(f.name || 'file').replace(/[\r\n"]/g, ' ').slice(0, 60), mime = str(f.mime).toLowerCase(), data = str(f.data);
      if (f.text != null || (mime === 'application/pdf' && data)) {
        const share = Math.floor(room / Math.max(1, reads)); reads--;          // several files: each gets a fair part
        if (share < 200) { note(`The file "${name}" was left out because the chat and the other files are already very long. Say so briefly and suggest sending it alone in a new chat.`); continue; }
        if (f.text != null) { words.push(`File "${name}":\n${cut(str(f.text), share)}`); continue; }
        const left = end - Date.now() - 35000;                                // (35 seconds are kept for the answer)
        if (++pdfs > PDFS_MAX || left < 3000) { note(`There was no time to read the PDF "${name}". Say so briefly and suggest sending it alone.`); continue; }
        let got = '';
        try { if (BASE64.test(data.slice(0, 4096))) got = await pdfWords(env, data, Math.min(30000, left)); }
        catch (e) { console.log('chat pdf', str(e && e.message).slice(0, 200)); }
        if (got) words.push(`PDF "${name}":\n${cut(got, share)}`);
        else note(`The visitor attached the PDF "${name}", but no words could be read from it: it may be a scan. Say so briefly and suggest photos of the pages instead.`);
      } else if (PICTURE.has(mime) && data && pics < PICS_MAX && BASE64.test(data.slice(0, 4096))) {
        pics++; images.push({ type: 'image_url', image_url: { url: `data:${mime};base64,${data}` } });
      } else if (PICTURE.has(mime) && data) note(`The picture "${name}" was left out: you can see ${PICS_MAX} pictures at most. Say so briefly.`);
      else if (data) note(`The visitor attached "${name}" (${mime.slice(0, 40)}), which you can't open. Say so briefly; you can read text files, PDFs and JPG, PNG or WebP pictures.`);
    }
    if (text) words.push(text);
    if (!words.length && !images.length) continue;
    const joined = words.join('\n\n').toWellFormed();          // (a cut can go through the middle of an emoji)
    out.unshift({ role: me ? 'user' : 'assistant', content: images.length ? [{ type: 'text', text: joined || 'What is in this picture?' }, ...images] : joined });
  }
  while (out.length && out[0].role !== 'user') out.shift();      // the conversation must start with the visitor
  return { msgs: out, pics: pics > 0, used: TEXT_MAX - room };
}

export function answerText(d) {
  if (d && typeof d.result === 'object' && d.result) d = d.result;
  const one = d && Array.isArray(d.choices) ? d.choices[0] : null;
  let text = one ? one.message && one.message.content : d && d.response;
  if (typeof text !== 'string') text = '';
  text = text.replace(/^\s*<think>[\s\S]*?<\/think>/, '').trim();
  return text && one && one.finish_reason === 'length' ? text + '\n\n*(That was the longest answer I can give at once. Write "go on" for the rest.)*' : text;
}

async function think(env, messages, end, who, now) {
  const { msgs, pics, used } = await collect(env, messages, end);
  // a long text costs the AI more: it counts as up to 4 questions (saved with this visitor's next one)
  const id = new Date(now).toISOString().slice(0, 10) + ' ' + who, more = Math.floor(used / 8000);
  if (more && env.CHAT_DAY) mine.set(id, (mine.get(id) || 0) + more);
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return fail(400, 'Please type a message.');
  const today = new Date(Date.now() + 19800000).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });   // (the date in India)
  const system = { role: 'system', content: SYSTEM + ' Today is ' + today + '.' };
  // first the good one, then the spare one, then the good one again
  let blank = 0;                                                  // (an empty answer: one more try, not two)
  for (const model of [MODEL, SPARE, MODEL]) {
    const left = end - Date.now();
    if (left < 5000) break;
    if (model === SPARE && pics) continue;
    const ask = { messages: [system, ...msgs], temperature: 0.7 };
    if (model === SPARE) ask.max_tokens = SPARE_MAX;                                     // (it thinks first, and that counts too)
    else { ask.max_completion_tokens = ANSWER_MAX; ask.chat_template_kwargs = { enable_thinking: false }; }   // thinking uses up the free amount
    try {
      const text = answerText(await soon(env.AI.run(model, ask), Math.min(45000, left)));
      if (text) return { status: 200, body: { reply: text, sources: [] } };
      console.log('chat', model, 'empty answer');
      if (blank++) break;
    } catch (e) {
      const why = str(e && e.message); console.log('chat', model, why.slice(0, 300));
      if (/\b(3036|4006)\b|daily free allocation|used up your/i.test(why)) return EMPTY_DAY();
      if (/\b(413|3006)\b|too large/i.test(why)) return fail(400, "That's too big for the AI. Try a smaller picture or a shorter message.");
      if (pics && /\b(400|5006|3030)\b|image/i.test(why)) return fail(400, "The AI couldn't read that picture. Try a different photo or a shorter message.");
    }
  }
  return BUSY();
}

const TOO_BIG = () => fail(413, 'The files in this chat are too big for the AI right now (about 5 MB together, older ones count too). Press New chat and send only what you need.');
const WRONG = () => fail(400, "That request didn't work. Please try again.");
// the body as text, or null as soon as it is over the limit (a sender may not say how big it is)
async function read(req) {
  const n = Number(req.headers.get('Content-Length')) || 0;
  if (n > MOST_BODY) return null;
  if (n) return req.text();
  const bits = []; let got = 0;
  if (req.body) for await (const b of req.body) { if ((got += b.byteLength) > MOST_BODY) return null; bits.push(b); }
  return new Blob(bits).text();
}
// big questions being answered right now: this helper has 128 MB for everybody, so there is room for about 20 MB of them
const open = new Set();

// One question from the page -> { status, body }. text: its body, if it was read already; began: when it arrived
export async function chat(req, env, text, began = 0) {
  if (req.headers.get('Origin') !== new URL(req.url).origin) return fail(403, 'Please use the chat on the errordownloads page.');
  const who = visitor(req);
  if (env.CHAT_RATE) {
    let calm = true;
    try { calm = (await env.CHAT_RATE.limit({ key: who })).success; } catch (e) {}
    if (!calm) return fail(429, "You're sending messages very fast. Please wait a minute.");
  }
  if (text == null) { try { text = await read(req); } catch (e) { return fail(400, "The message didn't arrive completely. Please press Try again."); } }
  if (text === null || text.length > MOST_BODY) return TOO_BIG();
  let q;
  try { q = JSON.parse(text); } catch (e) { return WRONG(); }
  if (!q || !Array.isArray(q.messages)) return WRONG();
  if (!q.messages.length) return fail(400, 'Please type a message.');
  // the time starts when the message is here: a slow upload doesn't use up the AI's time
  const now = Date.now(), end = began ? Math.max(began + ALL_TIME, now + 40000) : now + ALL_TIME, me = { size: text.length, end, who };
  // (one visitor holds at most 12 of the 20 MB, so somebody else's photo always fits beside them)
  let sum = me.size, own = me.size;
  for (const o of open) if (o.end < now) open.delete(o); else { sum += o.size; if (o.who === who) own += o.size; }
  if (me.size > 1e6 && (sum > 20e6 || own > 12e6)) return BUSY();
  open.add(me); text = null;                              // (the place is taken before anything is waited for)
  try {
    if (!await dayOk(env, who, now)) return fail(429, "You've asked the most questions one visitor can ask in a day. Please come back tomorrow.");
    return await think(env, q.messages, end, who, now);
  } catch (e) { console.log('chat', str(e && e.message).slice(0, 200)); return WRONG(); } finally { open.delete(me); }
}
