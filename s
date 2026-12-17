#!/data/data/com.termux/files/usr/bin/bash
# ErrorDownloads phone server: save the GitHub token, then start the server.
echo
echo "Paste your NEW GitHub token, then press Enter."
echo "(Long-press the screen and tap Paste, or tap the clipboard button on your keyboard.)"
echo "(The token stays hidden while you paste. That is normal.)"
read -r -s GH < /dev/tty
echo
GH=$(printf '%s' "$GH" | tr -d ' \r\n')
case "$GH" in
  github_pat_*) ;;
  ghp_*) echo "That is an old-style (classic) token. It can change every repo you own, so it is not accepted."
         echo "Make a fine-grained token (it starts with github_pat_): only the errordownloads repo, Contents read and write."
         echo "Then run: bash s"; exit 1;;
  *) echo "That doesn't look like a token (it should start with github_pat_). Run: bash s   to try again."; exit 1;;
esac
echo "Got a token of ${#GH} characters."
(umask 077; printf 'GH_TOKEN=%s\nNTFY_TOPIC=\nCF_TUNNEL_TOKEN=\nPUBLIC_URL=\n' "$GH" > ~/.errordownloads.env)
chmod 600 ~/.errordownloads.env
unset GH
clear
echo "SAVED. Starting the server..."
exec ~/errordownloads/phone/run.sh
