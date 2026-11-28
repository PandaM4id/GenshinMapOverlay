# Genshin Collection Assist

A personal fork of [FlavioForci/GenshinMapOverlay](https://github.com/FlavioForci/GenshinMapOverlay), adding experimental English reward hints and fixes for media previews and notifications. The original overlay's map recognition, marker data, profiles, and shortcuts form the foundation of this project.

This is an external PC overlay. It does not read game memory, modify game files, or send gameplay inputs. It is not affiliated with HoYoverse.

## What this fork adds

- **Reward hints:** local OCR recognizes English Primogem and Oculus messages near a tracked marker. Check the item and confirm with **Alt+E**. Nothing is automatically marked as collected.
- **Photos that stay open:** enlarging a photo pauses map tracking. Close it with **Close image** or by clicking the backdrop.
- **Default-browser videos:** guide thumbnails open YouTube in your normal browser, with success/error feedback.
- **Quiet hotkeys:** successful shortcut re-registration no longer produces repeated notifications.
- **Separate storage:** settings and profiles use `%APPDATA%\Genshin Collection Assist`, independently of the original overlay.
- **Startup recovery:** the profile picker retries showing itself if Windows overrides its initial display request.

## Run on Windows

Download **GenshinCollectionAssist-Setup-…exe** from this fork's [Releases page](https://github.com/PandaM4id/GenshinMapOverlay/releases) and run it. The installer offers a destination folder, language selection, and desktop/Start menu shortcuts. It installs for your Windows user and preserves the app's existing collection profiles.

A portable ZIP is also available for the initial release: extract the entire folder and run `Genshin Collection Assist.exe`, keeping its accompanying files together.

1. Exit the original overlay before starting this fork; both use the same default shortcuts.
2. Run Genshin in borderless or windowed mode and select your overlay profile.
3. Press **F8** and enable **Reward hints (English, experimental)**. This also enables minimap tracking.
4. Open the in-game map with **M**, then close it. Repeat after teleporting to refresh the position anchor.
5. When the **Nearby … Alt+E** prompt appears, confirm the item you actually collected with **Alt+E**.

Alt+E only operates when a nearby marker is available. If it does nothing, check that minimap tracking is enabled. The tray menu's **Enable hotkeys in game** starts the inherited Windows shortcut helper when needed.

| Key / action | Result |
| --- | --- |
| F7 | Pause/resume the overlay |
| F8 | Open/close the marker panel |
| F9 | Show/hide found markers |
| Alt+E | Mark the offered nearby item as found |
| Left-click a map marker | Open its photo and guide card |
| Right-click a map marker | Toggle its found state, including undoing an incorrect mark |

## Limitations

Reward text is a hint, not proof of a specific collection. Quest rewards, nearby markers, and OCR mistakes can produce misleading suggestions. Some pickups do not show recognized text. Confirm the correct item yourself.

This does not retrieve your complete past collection history or synchronize the checklist with HoYoLAB. The inherited minimap tracker is primarily designed for 16:9 layouts. Other aspect ratios, caves, and changed HUD layouts may affect accuracy.

OCR runs locally with a bundled English model. The inherited app still downloads public map data, icons, and community media. HoYoverse does not officially endorse this overlay.

## Development

Use Node.js 24 with npm:

```sh
npm ci
npm start
```

Checks and Windows packaging:

```sh
npm run test:collection
npm run test:media
npm run dist:dir
```

The runnable Windows folder is `dist/win-unpacked`. `npm run dist -- --publish never` builds the installer EXE. Windows CI checks collection/media behavior and uploads the installer as an artifact. The inherited macOS workflow is retained, but this fork's changes have been tested on Windows only.

Optional delivery packaging (requires Python):

```sh
python tools/finish-delivery.py --output-dir dist/delivery
```

`tools/startup-smoke.js` checks startup using an isolated inactive profile. Test profiles and logs are ignored by Git. Launch the actual interactive overlay normally; avoid forcing it into hidden-window mode.

## Verification and maintenance

Automated checks cover reward-text filtering, stale OCR results, cooldowns, synthetic OCR images, photo dismissal behavior, and video launch feedback. Nearby marking, persistent photos, and video guides were also tried during live PC use. Recognition accuracy across different gameplay conditions has not been measured.

This fork is the home for future requested improvements. `origin` points here and `upstream` points to the original repository; upstream updates should be reviewed before merging.

## Credits

- Original overlay: [FlavioForci/GenshinMapOverlay](https://github.com/FlavioForci/GenshinMapOverlay). See [the upstream README](README.upstream.md) for its full documentation and project links.
- Local text recognition: [Tesseract.js](https://github.com/naptha/tesseract.js) and [Tesseract language data](assets/ocr/README.md).
- Map data, community media, and recognition dependencies retain their original attribution and terms.
