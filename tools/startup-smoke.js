// Start the packaged code with an isolated, inactive profile: no capture or game hotkeys.
const fs = require('fs');
const path = require('path');
const { app, Tray } = require('electron');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const testDir = path.join(__dirname, `../test-runtime/run-${process.pid}`);
fs.mkdirSync(testDir, { recursive: true });
const resultFile = path.join(__dirname, '../startup-result.log');
fs.writeFileSync(resultFile, '');
const report = (line) => fs.appendFileSync(resultFile, `${line}\n`);
fs.writeFileSync(path.join(testDir, 'settings.json'), JSON.stringify({
  active: false, hotkeysEnabled: false, askProfile: false, language: 'en',
}));
const originalSetPath = app.setPath.bind(app);
originalSetPath('userData', testDir);
originalSetPath('sessionData', testDir);
app.setPath = (key, value) => originalSetPath(key, key === 'userData' ? testDir : value);
Tray.prototype.displayBalloon = () => {};
let failed = false;
let loaded = 0;
app.on('web-contents-created', (_event, contents) => {
  contents.on('console-message', (details) => {
    if (details.level === 'error') { failed = true; report(details.message); }
  });
  contents.on('render-process-gone', () => { failed = true; });
  contents.on('did-fail-load', () => { failed = true; });
  contents.on('did-finish-load', () => {
    report(`Loaded: ${path.basename(path.dirname(new URL(contents.getURL()).pathname))}`);
    if (++loaded === 2) setTimeout(() => {
      report(failed ? 'Startup FAILED' : 'Startup passed: overlay and tracker loaded without renderer errors');
      app.exit(failed ? 1 : 0);
    }, 3000);
  });
});
setTimeout(() => { report('Startup timeout'); app.exit(1); }, 25000);
require(path.join(root, 'src/main.js'));
