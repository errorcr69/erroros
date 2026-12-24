// raw files on GitHub can be up to 5 minutes old, so a new address of the PC was found late. When the known address
// doesn't answer, ask git itself for the newest version of the branch: that answer is never old.
let freshAt = 0, refusedAt = 0;
async function newest() {
  const m = /^https:\/\/raw\.githubusercontent\.com\/([\w.-]+\/[\w.-]+)\/([\w.-]+)\/([\w.-]+)$/.exec(SRC);
  const r = await fetch('https://github.com/' + m[1] + '.git/info/refs?service=git-upload-pack', { cf: { cacheTtl: 0 }, headers: { 'User-Agent': 'errordownloads-worker' }, signal: AbortSignal.timeout(3000) });
  const id = r.ok && new RegExp('([0-9a-f]{40}) refs/heads/' + m[2] + '\\n').exec(await r.text());
  const f = id && await fetch('https://raw.githubusercontent.com/' + m[1] + '/' + id[1] + '/' + m[3], { signal: AbortSignal.timeout(3000) });
  return f && f.ok ? await f.text() : '';
}

async function upstream(force) {
  if (!force && cached.url && Date.now() - cached.at < 60000) return cached;
  if (force && cached.url && Date.now() - freshAt < 8000) return cached;   // (just asked: many visitors, one question)
  let text = '', later = 0;
  if (force && Date.now() - refusedAt > 30000) {
    try { text = await newest(); } catch (e) {}
    if (text) { freshAt = Date.now(); later = 300000; } else refusedAt = Date.now();   // (the normal file may show the old address for 5 more minutes)
  }
  if (!text) {
    try { const r = await fetch(SRC + '?t=' + Date.now(), { cf: { cacheTtl: 0 }, signal: AbortSignal.timeout(6000) }); if (r.ok) text = await r.text(); } catch (e) {}
    // GitHub refused (keep what is known, ask again in 15 s), or it shows an older address than git gave a moment ago
    if (cached.url && cached.at > Date.now()) return cached;
    if (cached.url && !text) { cached.at = Date.now() - 45000; return cached; }
  }
  const lines = text.trim().split('\n');
  const u = (lines[0] || '').trim().replace(/\/$/, '');
  const enc = (lines[1] || '').trim();
  const key = enc === cached.enc ? cached.key : await decryptKey(enc);
  cached = { url: OK.test(u) ? u : '', key, enc, at: Date.now() + later };
  return cached;
}
