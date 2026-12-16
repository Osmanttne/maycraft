# MayQuest app (iPhone, iPad and Android)

The game itself is the web app in `www/` (copied from the game's `mobile` branch), wrapped with Capacitor 8.

## Build for iPhone and iPad on a Mac

You need: a Mac with **Xcode 16 or newer** (from the App Store), **Node.js 22 or newer** (nodejs.org) and an Apple Developer account.

```bash
git clone -b ios https://github.com/Osmanttne/maycraft.git mayquest-app
cd mayquest-app
npm install
npx cap sync ios
npx cap open ios        # opens the project in Xcode
```

In Xcode:
1. Click **App** in the left sidebar, then the **App** target, then **Signing & Capabilities**.
2. Tick **Automatically manage signing** and pick your team (sign in under Xcode → Settings → Accounts first).
3. To try it: plug in an iPhone or iPad (or pick a simulator) at the top and press **Run** (▶).
4. To upload to the App Store: choose **Any iOS Device (arm64)** at the top, then **Product → Archive**, then **Distribute App → App Store Connect → Upload**.

The bundle ID is `io.github.osmanttne.mayquest` and the version is 1.2.1. Raise the **Build** number (General tab) for every new upload.

## Build for Android (Windows PC)

`bash scripts/build.sh debug --install` for a test APK, `bash scripts/build.sh release` for the Google Play bundle.
