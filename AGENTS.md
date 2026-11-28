# Working on this fork

This repository is the maintained home of Genshin Collection Assist, a fork of
FlavioForci/GenshinMapOverlay. Keep upstream attribution and history intact.

- `origin` is the user's fork; `upstream` is the original project. Never push to upstream.
- The user requested that future requested improvements be maintained here. After
  implementing and checking a change, commit and push it to origin unless the user
  explicitly asks for a local-only change. Do not force-push or merge upstream
  changes without inspecting them. This is not a request for unattended monitoring.
- Keep local profiles, collection progress, cookies, logs, screenshots, caches,
  credentials, test-runtime folders, and compiled binaries out of Git history.
- Keep screen recognition external to the game. Do not inspect or modify game memory.
- Recognition provides hints; collection marking requires explicit confirmation.
- Photos remain open until dismissed. Video links use the user's default browser.
- Successful hotkey registration must remain silent. Preserve actual error notices.
- Launch the interactive overlay normally, not with Windows hidden-window startup
  flags; those can leave the profile picker blank. Only background test processes
  should use hidden-window launch flags.
- For collection changes, run `npm run test:collection`. For media changes, run
  `npm run test:media`. Check modified JavaScript syntax and run `git diff --check`.
- Releases should offer the installer EXE, built with `npm run dist -- --publish never`.
  Use `npm run dist:dir` when a portable Windows folder is needed. Never overwrite user profiles
  when updating an installed copy. Use releases/artifacts for compiled downloads.
- Document what was verified on live gameplay separately from synthetic checks.
