#!/bin/bash
# copy the game from the mobile branch worktree into www/ and into the Android project
set -e; cd "$(dirname "$0")/.."
SRC=~/blockwise-mobile/app
rm -rf www && mkdir www && cp -r $SRC/{fonts,icon.png,index.html,js,lib,logo.png,style.css} www/
rm -f www/js/touchtest.js www/js/setup.js
npx cap copy >/dev/null  # android and ios
echo "web files synced from $(cd ~/blockwise-mobile && git log --oneline -1)"
