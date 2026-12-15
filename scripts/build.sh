#!/bin/bash
# build the Android app: scripts/build.sh [debug|release] [--install]
# debug   -> android/app/build/outputs/apk/debug/app-debug.apk (install on a phone or emulator to test)
# release -> android/app/build/outputs/bundle/release/app-release.aab (upload to Google Play; needs keystore.properties)
set -e; cd "$(dirname "$0")/.."
KIND=${1:-debug}
bash scripts/sync-web.sh
TASK=$([ "$KIND" = release ] && echo bundleRelease || echo assembleDebug)
cmd.exe /c "set \"JAVA_HOME=C:\Program Files\Android\Android Studio\jbr\" && cd /d C:\Users\osman\maycraft-android\android && gradlew.bat $TASK --console=plain -q" 2>&1 | grep -v "unchecked\|^Note:\|^$" || true
if [ "$KIND" = release ]; then ls -la android/app/build/outputs/bundle/release/*.aab; else ls -la android/app/build/outputs/apk/debug/*.apk; fi
if [ "$2" = --install ] && [ "$KIND" = debug ]; then
  /mnt/c/Users/osman/AppData/Local/Android/Sdk/platform-tools/adb.exe install -r 'C:\Users\osman\maycraft-android\android\app\build\outputs\apk\debug\app-debug.apk' | tr -d '\r' | tail -1
fi
