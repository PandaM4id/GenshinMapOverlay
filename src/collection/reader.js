'use strict';
const path = require('path');
const { createWorker, PSM } = require('tesseract.js');

class RewardReader {
  constructor() { this.worker = null; this.pending = null; this.closed = false; }
  async getWorker() {
    if (this.closed) throw new Error('Reader stopped');
    if (!this.pending) {
      this.pending = createWorker('eng', 1, {
        langPath: path.join(__dirname, '../../assets/ocr'),
        gzip: true,
        cacheMethod: 'none',
        errorHandler: () => {},
      }).then(async (worker) => {
        if (this.closed) { await worker.terminate(); throw new Error('Reader stopped'); }
        this.worker = worker;
        await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
        return worker;
      });
    }
    return this.pending;
  }
  async recognize(png) { return (await (await this.getWorker()).recognize(png)).data; }
  async stop() { this.closed = true; if (this.worker) await this.worker.terminate(); }
}
module.exports = { RewardReader };
