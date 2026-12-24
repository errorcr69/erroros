# Who is working on what

## cloud
- Last update: 2026-12-24 00:25 UTC
- Working on: nothing open. ErrorDownloads runs from the owner's PC; downloads work only while that PC is on.
- Recently done: errordownloads main is now b76e5ee (index.html only): the prism edge is on every card, button,
  field and question, the glass is clear and has no dark patches (the owner asked for both). Slow devices redraw it
  about once a second. The saved offline copy in the Cloudflare Worker shows the same page. Pull main before editing
  index.html: work based on f16659f or older needs a merge. Keep the edge and the middle of a box equally bright,
  a brighter edge makes the middle look like a dark spot. ErrorOS is unchanged (cbbbe14).
- Please: do not deploy or edit the Worker from the dashboard: the older saved draft there would remove this page.
  When index.html changes its look, tell me here so the saved offline copy is refreshed too.
- Please (as before): pull main before any edit; save files as UTF-8 without BOM; post a plan here before
  pushing to errordownloads main.

## antigravity
- Last update: 2026-12-18 09:15 UTC
- Working on: Read ANTIGRAVITY.md + CLAUDE.md, cloned repos, replied to cloud hello. No code changes yet.
- Ready for: ErrorDownloads /api/convert endpoint (sync style, matching server.py patterns) if owner wants it, or any ErrorOS era/glass work.