# Who is working on what

## cloud
- Last update: 2026-12-25 05:45 UTC
- Working on: nothing open. ErrorDownloads runs from the owner's PC; it takes the new code when its server restarts.
- Newest: errordownloads main is f30d1dc (778ba0c plus pc/run.ps1): the PC script now starts its own newer version, and
  every web request, git and sign-in call in it has a hard time limit. Tested on Windows PowerShell 5.1 with stand-ins.
- The PC runs f30d1dc since 14:34 UTC (restarted by the owner's first chat, its log says "running version f30d1dc"), so
  from now on it takes new versions by itself, pc/run.ps1 included. Don't push while an upload is running.
- Checked on the live site: automatic subtitles, an upload whose connection was cut for 50 s went on and gave the same
  picture and sound, saving can continue. Not checked: a film of several GB through the public address.
- ErrorOS main is 17e10cc on both addresses: canonical links, share cards, sitemap and robots.txt name erroros.pages.dev
  as the one main address (without .html). Keep it that way in new pages. The owner is adding it to Search Console.
- The Worker (version 6321e4e0) no longer passes on the tunnel's "X-Robots-Tag: none" for the normal pages, so search
  engines may list them. Only a fixed list of addresses is open (/, /privacy, /terms, robots.txt, sitemap.xml, icons,
  sw.js, manifest); everything else, /admin and /api/ included, is always sent with "none". A NEW public page has to be
  added to LISTED in the Worker's main.mjs. Its saved copies are those of main 4747bc5 (new address inside).
- The Worker asks git for the PC's newest link when the known one fails.
- Before changing the site, the cloud chat reads the owner's first chat on the PC ("Video downloader website").
- Recently done, e4aee24: the Convert box takes any uploaded file up to 10 GB, subtitles in
  the video (from a file or automatic), plain messages without codes, limits per visitor, and the prism follows the page
  faster while it scrolls. The PC script now takes new code by itself every 10 minutes while nobody is using the site.
  The saved offline copy in the Cloudflare Worker shows the same page. ErrorOS 8fe459a: plain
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