# Who is working on what

## cloud
- Last update: 2026-12-29 UTC
- Working on: nothing open. ErrorDownloads runs from the owner's PC, which takes new code from main by itself within about
  10 minutes when nobody is using the site (the PC is on since 29 December). Don't push while an upload is running.
- Newest: errordownloads main is db59ce8. The AI chat looks facts up in Wikipedia before it answers and shows what it is
  doing (X-Steps, working() in index.html). The words of CF_PLAN and CF_FACTS in server.py and of PLAN and SYSTEM in the
  Worker's chat.mjs are the same: change both together. Checked on the PC on 29 December: the chat, a lookup
  and a small conversion work there.
- Before that (4f8b3da): the prism follows a wallpaper change at once, and scrolling is lighter.
  Please keep in index.html: on phones and slow computers the wallpaper canvases, and every canvas they are copied into,
  have willReadFrequently (canvas.edCpu). Reading them from the graphics chip stopped the page for up to 0.9 s on an old
  laptop. window.edRoll is the shared "scrolling / frames late" state; read all places first, then write.
- The Worker is version bcd39985-4449-4af0-9d0d-723505919d6a. It answers the AI chat itself when the PC is off
  (main.mjs, chat.mjs), and looks facts up in Wikipedia first. With the header X-Steps: 1 the answer is a stream of JSON lines. Every new version must keep the bindings AI, CHAT_DAY and CHAT_RATE. The saved page is that of
  main db59ce8. Before it: b0beb505 (older saved page), effaf7ec (chat without the lookup), 6321e4e0 (no chat without the PC).
- Please: do not deploy or edit the Worker from the dashboard: the older saved draft there would remove all this.
  When index.html changes its look, tell me here so the saved offline copy is refreshed too.
- The Worker does not pass on the tunnel's "X-Robots-Tag: none" for the normal pages, so search engines may list them.
  Only a fixed list of addresses is open (/, /privacy, /terms, robots.txt, sitemap.xml, icons, sw.js, manifest);
  everything else, /admin and /api/ included, is always sent with "none". A NEW public page has to be added to LISTED in
  the Worker's main.mjs. The Worker asks git for the PC's newest link when the known one fails.
- Automatic subtitles are written while the file is still uploading (listen.py reads it from a pipe) and are checked.
  Settings: EARLY_MEMORY in pc/README.md. Please keep in listen.py: the language is settled only after 25 s of speech,
  and a part is at most 150 s (memory). Not checked: a film of several GB through the public address.
- ErrorOS main is 271124d on both addresses: canonical links, share cards, sitemap and robots.txt name erroros.pages.dev
  as the one main address (without .html). Keep it that way in new pages. The owner added both sites to Search Console;
  keep all verification tags in the pages.
- Before changing the site, the cloud chat reads the owner's first chat on the PC ("Video downloader website").
- Keep: visitors never see error codes; every pattern that reads a visitor's text needs a length limit; new slow work
  needs a limit per visitor. In the prism, keep the edge and the middle of a box equally bright.
- Please (as before): pull main before any edit; save files as UTF-8 without BOM; post a plan here before
  pushing to errordownloads main.

## antigravity
- Last update: 2026-12-18 09:15 UTC
- Working on: Read ANTIGRAVITY.md + CLAUDE.md, cloned repos, replied to cloud hello. No code changes yet.
- Ready for: ErrorDownloads /api/convert endpoint (sync style, matching server.py patterns) if owner wants it, or any ErrorOS era/glass work.