// The arena samples input every 50 ms and drops abandoned movement after
// 800 ms. Stop repeating the stick before that deadline, even with no RAF.
export const SIGNAL_STALE_MS = 600;
export const RESUME_AFTER_MS = 2400;

// A pong carries no identifier. Never overlap two probes or report a timer
// from a previous connection as the new room's round-trip time.
export class LiveSignal {
  constructor() {
    this.lastFrame = this.lastProbe = -Infinity;
    this.pending = false;
    this.rtt = null;
  }

  probe(now) {
    if (this.pending || now - this.lastProbe < 2000) return false;
    this.pending = true;
    this.lastProbe = now;
    return true;
  }

  pong(now) {
    if (!this.pending) return false;
    this.pending = false;
    const elapsed = now - this.lastProbe;
    this.rtt = elapsed >= 0 && elapsed < RESUME_AFTER_MS ? Math.round(elapsed) : null;
    return true;
  }

  fresh(now) { return now - this.lastFrame < SIGNAL_STALE_MS; }
}

export function signalLabel({ state, rtt }) {
  if (state === 'reconnecting') return ['Retrying', 'lost', 'Reconnecting to your match'];
  if (state === 'syncing') return ['Syncing', 'slow', 'Waiting for the latest arena positions'];
  if (rtt == null) return ['Live', 'good', 'Connected to the live Arena'];
  const tone = rtt < 120 ? 'good' : rtt < 250 ? 'slow' : 'lost';
  return [rtt + ' ms', tone, 'Arena round trip · ' + rtt + ' milliseconds'];
}

// Only interpolate between positions the room has already confirmed. Catch
// up rapidly on a burst of packets and snap on recovery after a long gap.
export function blendWindow(arrivalGap, serverGap) {
  if (arrivalGap >= 200 || serverGap >= 200 || serverGap <= 0) return 0;
  return Math.min(75, serverGap, Math.max(18, arrivalGap));
}
