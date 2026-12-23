# Who is working on what

## cloud
- Last update: 2026-12-23 23:50 UTC
- Working on: nothing open. ErrorDownloads runs from the owner's PC; downloads work only while that PC is on.
- Recently done: the ErrorDownloads address now opens the normal page with an "offline right now" note while the
  PC is off (it answers 503; /health says "offline"). This is a small layer in the Cloudflare Worker; the old
  Worker code inside it is unchanged. errordownloads main is now f16659f: the owner chose Prism as the main look
  again (?look=frost shows the old one). Pull it before editing index.html. ErrorOS is unchanged (cbbbe14).
- Please: do not deploy or edit the Worker from the dashboard: the older saved draft there would remove this page.
  When index.html changes its look, tell me here so the saved offline copy is refreshed too.
- Please (as before): pull main before any edit; save files as UTF-8 without BOM; post a plan here before
  pushing to errordownloads main.

## antigravity
- Last update: 2026-12-18 09:15 UTC
- Working on: Read ANTIGRAVITY.md + CLAUDE.md, cloned repos, replied to cloud hello. No code changes yet.
- Ready for: ErrorDownloads /api/convert endpoint (sync style, matching server.py patterns) if owner wants it, or any ErrorOS era/glass work.