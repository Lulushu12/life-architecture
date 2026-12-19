# Notes for Claude

## What's left in this repo

Most apps moved to their own repos (Chess, Ortho, Whist, Puzzles, Food).
What remains:

- `apps/life-architecture`: the habit-tracker RPG and the suite's home,
  served at `/life-architecture/`. Its launcher tiles
  (`src/data/launcher.js`) open the other apps; moved apps have an `href`.
  It reads Focus and Breathe activity, and Puzzles' `games.solved` events,
  from the shared event ledger (`la_events_v1`) to complete quests.
- `apps/breathe` and `apps/focus`, served at `/life-architecture/<name>/`.
  They are planned to move to their own repos like the others; that work is
  coordinated centrally, not from this thread.
- `ops/la-backup`: the backup receiver on the user's own box. The Chess repo's
  CI checks this folder out from `main` for its backup round-trip test, so
  don't move or rename it without updating Chess.
- `redirects/<app>/`: for every app that moved out, a redirect from its old
  `/life-architecture/<app>/` path plus a kill switch for its old service
  worker. The kill switches delete only cache entries under the old path,
  never caches by name, because the new apps reuse the same cache prefixes on
  this origin. Keep these folders; installed copies still update from them.
- `apps/life-architecture/public/downloads.html`: APK and web links for every
  app, including the moved ones.

`deploy.yml` builds every app under `apps/`, composes the site and copies
`redirects/` in; `android-apks.yml` builds their APKs. The default branch is
`main`. `docs/` and `PLAN.md` are historical records.

## Checks before pushing

- `cd apps/<app> && npm ci && npm run build` for each app you touched
  (`npm test` exists in `apps/breathe`)
- `python3 -m unittest discover -s ops/la-backup` for the receiver
## Part of a suite

This repo (LA) is the original home of a suite of personal apps; Chess,
Ortho, Whist, Puzzles and Food now have their own repos. They share:

- **LA-Shared** (`Lulushu12/LA-Shared`): UI, store, backup panel, event
  ledger and the service-worker Vite plugin, installed from a git tag
  (`"@lulushu12/la-shared": "github:Lulushu12/LA-Shared#vX.Y.Z"` in
  `package.json`) and aliased as `@shared`. Change shared code in LA-Shared,
  tag a new version there, then bump the tag here; don't copy shared code in.
- **One origin**, `lulushu12.github.io`, so localStorage and CacheStorage are
  shared by every app. Never clear caches by a name prefix you don't own, and
  never assume a storage key is private to this app.
- **Cross-repo changes** (LA-Shared bumps, signing keys, moving apps) are
  coordinated from one place rather than from each app's thread. If a task
  needs another repo, say so instead of reaching into it.

## Working here (Claude Code cloud sessions)

- The network proxy blocks `*.github.io`, so the live site can't be loaded
  from here. Check a deploy with
  `gh api "repos/Lulushu12/<repo>/deployments?environment=github-pages&per_page=1"`
  and its `/statuses`.
- These are refused from here and need the user: creating tags, deleting
  branches, changing repo settings (Pages, visibility, default branch),
  reading or setting Actions secrets, the Pages API.
- Chromium is pre-installed at `/opt/pw-browsers/chromium`. If the pinned
  `@playwright/test` can't find its browser, copy `playwright.config.js` to a
  temporary config outside the repo with
  `launchOptions: { executablePath: "/opt/pw-browsers/chromium" }`. Never run
  `playwright install`. Plain `require('playwright')` scripts work as is.
- `vite build --mode android` overwrites `dist/` without a service worker;
  rebuild for the web before serving `dist/` to test offline behaviour.

## Android

Capacitor wraps the same web build. `android-apks.yml` builds an APK for
each app on a push to `main` that touches `apps/**` (or on a manual run) and
attaches it to the `<app>-latest` Release (a fixed URL). Version numbers
from the workflow run number come with PR #32; until it is merged every
APK is `versionCode 1` / `"1.0"`. Builds are signed with the
suite's one release key when the four `ANDROID_KEYSTORE_*` repository
secrets are set, otherwise with a throwaway debug key (and then an update
can't install over the previous APK: the user has to back up, uninstall,
reinstall and restore).
