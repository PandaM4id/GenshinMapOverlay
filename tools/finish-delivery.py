from pathlib import Path
import shutil
import zipfile
import subprocess
import sys
import argparse

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description='Package the Windows build and source archive.')
parser.add_argument('--output-dir', type=Path, default=root / 'dist' / 'delivery')
parser.add_argument('--source-only', action='store_true')
args = parser.parse_args()
outputs = args.output_dir.resolve()
outputs.mkdir(parents=True, exist_ok=True)
dest = outputs / 'Genshin Collection Assist'
if not args.source_only:
    shutil.copytree(root / 'dist' / 'win-unpacked', dest, dirs_exist_ok=True)

guide = '''Genshin Collection Assist — experimental build

Based on FlavioForci/GenshinMapOverlay:
https://github.com/FlavioForci/GenshinMapOverlay

START
1. Exit your existing Genshin Map Overlay from its system-tray menu first.
   Both apps use the same shortcuts; use only one at a time.
2. Run Genshin Collection Assist.exe in this folder. No installer is needed.
3. Pick your profile. Play Genshin in windowed or borderless mode.
4. Press F8 to open the overlay panel. Turn on “Reward hints (English, experimental)”.
   This also enables minimap tracking. Chests and Oculi are selected by default.
5. Open the game's map with M, then close it. Do this again after teleporting.
6. When near a marker, collect the item in the game. A recognized Primogem or
   Oculus message may produce a reward hint next to that marker.
7. Check that the nearby marker is the item you actually collected; press Alt+E
   to mark it found. Manual Alt+E marking also works without a reward hint.
8. To correct a mark, open the map and right-click that marker again. If needed,
   press F9 to show found markers. F7 pauses/resumes the overlay.

If shortcuts do not work over the game, the upstream overlay provides “Enable
hotkeys in game” in its tray menu. It may request Windows administrator approval.
You can also reach the panel using the map's Markers tab; hold Alt outside the map.

WHAT THIS BUILD ADDS
- Enlarged photos stay open until Close image or a backdrop click; tracking pauses
  during the preview so it cannot mistake the photo for a closed game map.
- Video thumbnails open YouTube in your default browser, with a launch
  confirmation or an error message if the browser could not be opened.
- Local recognition of English Primogem and Oculus reward text.
- A possible-collection hint, followed by your confirmation with the existing shortcut.
- Stale-result rejection when the nearby marker, profile, or tracking context changes.
- A 10-second hint cooldown; hints disappear after six seconds.
- Separate settings and profiles in %APPDATA%\\Genshin Collection Assist.
  Your installed overlay's files are unchanged. This build starts with its own list.

LIMITS
This is an experimental assisted checklist, not automatic account synchronization.
Reward messages do not identify a unique chest. Quest rewards and overlapping
markers can give misleading hints. Check the item before confirming.
Chests with no recognized reward text may give no hint; mark those manually.
The recognition area targets the normal desktop HUD. Unusual layouts, UI scales,
occlusion, and caves/floors may reduce accuracy. The inherited minimap tracker is
primarily designed for 16:9. Live chest collection accuracy has not been measured.
No game memory, game files, or network traffic are inspected. OCR uses bundled
English data locally; screenshots are not uploaded by the reward reader. The
base overlay still downloads public map/marker assets and community images.
No complete historical collection import or HoYoLAB progress sync is included.

VALIDATION
- Media regression tests: preview persistence, queued-close cancellation, video
  launch requests and visible launch-error handling — passed.
- Three automated tests: reward text filtering, stale/profile result rejection,
  and expiry/cooldown behavior — passed.
- Actual OCR on three synthetic images: Primogem, Hydroculus, and an ordinary
  item negative case — passed in both source and packaged copies.
- Packaged overlay and tracker startup with an isolated inactive profile — passed.
- Changed JavaScript syntax and whitespace checks — passed.
- No known production dependency vulnerabilities reported by npm audit at build time.
- Not yet validated against a live chest-opening sequence in your game.

The EPIPE error reported during development came from a test writing to a closed
console pipe. The test now logs directly to a file and the repeat startup passed.
That test launcher is not part of this runnable app.

To return to your previous setup, exit this app and start your installed overlay.
'''
(dest / 'START HERE.txt').write_text(guide, encoding='utf-8')
(outputs / 'START HERE.txt').write_text(guide, encoding='utf-8')

with zipfile.ZipFile(outputs / 'Collection Assist source.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for folder in ['src', 'assets', 'build', 'tools', '.github']:
        for file in (root / folder).rglob('*'):
            if file.is_file():
                z.write(file, 'GenshinCollectionAssist/' + file.relative_to(root).as_posix())
    for name in ['package.json', 'package-lock.json', 'README.md', 'README.upstream.md', 'AGENTS.md', '.gitignore']:
        z.write(root / name, 'GenshinCollectionAssist/' + name)
    z.writestr('GenshinCollectionAssist/START HERE.txt', guide)
    z.writestr('GenshinCollectionAssist/BUILD.txt',
        'Install Node.js with npm. Run npm ci, npm run test:collection, then '
        'npx electron-builder --win --dir --publish never.\n'
        'The app will be in dist/win-unpacked. Upstream source: '
        'https://github.com/FlavioForci/GenshinMapOverlay\n'
        'Upstream revision: ' + subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip() + '\n')
print(f'Ready: {dest}')
print(f'Source archive: {outputs / "Collection Assist source.zip"}')
