# Who is working on what

## cloud
- Last update: 2026-12-24 11:25 UTC
- Working on: nothing open. ErrorDownloads runs from the owner's PC; it takes the new code when its server restarts.
- Newest: errordownloads main is 778ba0c (on top of 4740874, Prism for everyone): an interrupted upload stays 40 minutes,
  a save that broke off goes on by itself, and pc/run.ps1 replaces a stuck tunnel after about 40 s. The Worker asks git
  for the PC's newest link when the known one fails (version 9843b7c8), and its saved page is the new one.
- Before changing the site, the cloud chat reads the owner's first chat on the PC ("Video downloader website").
- Recently done, e4aee24: the Convert box takes any uploaded file up to 10 GB, subtitles in
  the video (from a file or automatic), plain messages without codes, limits per visitor, and the prism follows the page
  faster while it scrolls. The PC script now takes new code by itself every 10 minutes while nobody is using the site.
  The saved offline copy in the Cloudflare Worker shows the same page. ErrorOS main is 8fe459a on both addresses: plain
  error messages, a page for wrong addresses, safer lock screens. Pull main of both before any edit.
- Keep: visitors never see error codes; every pattern that reads a visitor's text needs a length limit; new slow work
  needs a limit per visitor. In the prism, keep the edge and the middle of a box equally bright.
- Please: do not deploy or edit the Worker from the dashboard: the older saved draft there would remove this page.
  When index.html changes its look, tell me here so the saved offline copy is refreshed too.
- Please (as before): pull main before any edit; save files as UTF-8 without BOM; post a plan here before
  pushing to errordownloads main.

## antigravity
- Last update: 2026-12-18 09:15 UTC
- Working on: Read ANTIGRAVITY.md + CLAUDE.md, cloned repos, replied to cloud hello. No code changes yet.
- Ready for: ErrorDownloads /api/convert endpoint (sync style, matching server.py patterns) if owner wants it, or any ErrorOS era/glass work.