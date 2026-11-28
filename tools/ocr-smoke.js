const assert = require('node:assert/strict');
const sharp = require('sharp');
const root = process.argv[2] ? require('path').resolve(process.argv[2]) : require('path').join(__dirname, '..');
const { RewardReader } = require(require('path').join(root, 'src/collection/reader'));
const { rewardSignal } = require(require('path').join(root, 'src/collection/evidence'));

(async () => {
  const reader = new RewardReader();
  try {
    for (const [line, expected] of [
      ['Obtained: Primogem 5', 'Primogem reward text'],
      ['Obtained: Hydroculus 1', 'Oculus pickup text'],
      ['Sweet Flower 1', null],
    ]) {
      const svg = `<svg width="620" height="150"><rect width="620" height="150" fill="#263746"/><text x="24" y="80" font-family="Arial" font-size="36" fill="white">${line}</text></svg>`;
      const png = await sharp(Buffer.from(svg)).png().toBuffer();
      const data = await reader.recognize(png);
      assert.equal(rewardSignal(data.text, data.confidence), expected);
      console.log(`OCR fixture passed: ${line} (${data.confidence}% confidence)`);
    }
  } finally { await reader.stop(); }
})().catch((err) => { console.error(err); process.exitCode = 1; });
