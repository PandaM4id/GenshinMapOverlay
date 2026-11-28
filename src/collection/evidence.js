'use strict';

// Reward text is evidence of a possible pickup, never proof of a particular marker.
function rewardSignal(text, confidence) {
  if (!Number.isFinite(confidence) || confidence < 65 || typeof text !== 'string') return null;
  const normalized = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ');
  const oculus = normalized.match(/\b(anemoculus|geoculus|electroculus|dendroculus|hydroculus|pyroculus|cryoculus|lunoculus)\b/);
  if (oculus) return 'Oculus pickup text';
  if (/\bprimogems?\b/.test(normalized)) return 'Primogem reward text';
  return null;
}

class EvidenceGate {
  constructor() { this.reset(); }
  reset() { this.marker = null; this.epoch = (this.epoch || 0) + 1; this.lastAt = -Infinity; }
  setMarker(id) { if (id !== this.marker) { this.marker = id; this.epoch++; } }
  snapshot(now) { return this.marker === null ? null : { id: this.marker, epoch: this.epoch, at: now }; }
  accept(snapshot, now) {
    if (!snapshot || snapshot.id !== this.marker || snapshot.epoch !== this.epoch
      || now - snapshot.at > 5000 || now - snapshot.at < 0 || now - this.lastAt < 10000) return false;
    this.lastAt = now;
    return true;
  }
}

module.exports = { rewardSignal, EvidenceGate };
