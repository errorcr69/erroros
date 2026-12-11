#!/data/data/com.termux/files/usr/bin/bash
# ErrorDownloads phone server: save the GitHub token, then start the server.
echo
echo "Paste your NEW GitHub token, then press Enter."
echo "(Long-press the screen and tap Paste, or tap the clipboard button on your keyboard.)"
read -r GH < /dev/tty
GH=$(printf '%s' "$GH" | tr -d ' \r\n')
case "$GH" in
  github_pat_*|ghp_*) ;;
  *) echo "That doesn't look like a token (it should start with github_pat_). Run: bash s   to try again."; exit 1;;
esac
printf 'GH_TOKEN=%s\nNTFY_TOPIC=erroros-282f7b41b5273235\nCF_TUNNEL_TOKEN=\nPUBLIC_URL=\n' "$GH" > ~/.errordownloads.env
chmod 600 ~/.errordownloads.env
unset GH
clear
echo "SAVED. Starting the server..."
exec ~/errordownloads/phone/run.sh
