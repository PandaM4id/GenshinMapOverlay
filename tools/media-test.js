const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

function setup() {
  const root = path.join(__dirname, '..');
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'src/overlay/index.html'), 'utf8'), { runScripts: 'outside-only' });
  const w = dom.window;
  const handlers = new Map();
  const modes = [];
  const links = [];
  w.HTMLCanvasElement.prototype.getContext = () => ({ setTransform() {} });
  w.requestAnimationFrame = () => 0;
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.overlayApi = {
    on: (name, fn) => handlers.set(name, fn),
    mediaMode: (active) => modes.push(active),
    mouse() {}, keyboard() {}, captureKeys() {},
    icon: async () => null,
    videoThumb: async () => null,
    openLink: async (url) => { links.push(url); return { ok: true }; },
  };
  for (const file of ['shared/i18n.js', 'shared/media.js', 'shared/hud.js', 'overlay/overlay.js']) {
    const testHook = file === 'overlay/overlay.js'
      ? '\nwindow.scheduleMediaDismissal = () => { spotCloseTimer = setTimeout(closeLightbox, 10); };' : '';
    w.eval(fs.readFileSync(path.join(root, 'src', file), 'utf8') + testHook);
  }
  return { dom, w, handlers, modes, links };
}

test('photo survives map loss and closes only through explicit dismissal', () => {
  const { dom, w, handlers, modes } = setup();
  try {
    w.openLightbox('data:image/png;base64,aGVsbG8=');
    handlers.get('view')({ locked: false, closed: true });
    assert.equal(w.document.getElementById('lightbox').hidden, false);
    w.document.getElementById('lightbox-img').click();
    assert.equal(w.document.getElementById('lightbox').hidden, false);
    w.document.getElementById('lightbox-close').click();
    assert.equal(w.document.getElementById('lightbox').hidden, true);
    assert.deepEqual(modes, [true, false]);
  } finally { dom.window.close(); }
});

test('photo clears an already scheduled map-loss dismissal', async () => {
  const { dom, w } = setup();
  try {
    w.scheduleMediaDismissal();
    w.openLightbox('data:image/png;base64,aGVsbG8=');
    await new Promise(resolve => setTimeout(resolve, 25));
    assert.equal(w.document.getElementById('lightbox').hidden, false);
    w.document.getElementById('lightbox').click();
    assert.equal(w.document.getElementById('lightbox').hidden, true);
  } finally { dom.window.close(); }
});

test('video click requests playback and reports launch failure', async () => {
  const { dom, w, links } = setup();
  try {
    const url = 'https://www.youtube.com/watch?v=abcdefghijk&t=45';
    const tile = w.mediaTile({ videoId: 'abcdefghijk', url });
    tile.click();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(links, [url]);
    assert.equal(tile.disabled, false);
    assert.match(w.document.getElementById('toast').textContent, /default browser/);
    w.overlayApi.openLink = async () => { throw new Error('test failure'); };
    tile.click();
    await new Promise(resolve => setImmediate(resolve));
    assert.match(w.document.getElementById('toast').textContent, /Could not open the video/);
    assert.equal(tile.disabled, false);
  } finally { dom.window.close(); }
});
