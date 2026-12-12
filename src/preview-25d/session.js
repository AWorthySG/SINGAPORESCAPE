// The standalone preview shares the main game's login but never reads a save.
// Verify the bearer with the server before starting or resuming the scene.
export const ACCOUNT_KEY = 'singaporescape:account';

export class PreviewSession {
  constructor({ read = () => localStorage.getItem(ACCOUNT_KEY), request = globalThis.fetch?.bind(globalThis),
    leave = () => location.replace('../') } = {}) {
    this.read = read;
    this.request = request;
    this.leave = leave;
    this.ready = false;
  }

  pause() {
    this.ready = false;
    this.pending?.abort();
    this.pending = null;
  }

  async verify() {
    this.pause();
    const check = this.pending = new AbortController();
    const timeout = setTimeout(() => check.abort(), 12000);
    try {
      const { username, token } = JSON.parse(this.read()) || {};
      if (typeof username === 'string' && username && typeof token === 'string' && token &&
          (!this.username || this.username === username)) {
        const response = await this.request('../api/auth', {
          method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: check.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ action: 'me' }),
        });
        const user = response.ok && await response.json();
        const current = JSON.parse(this.read());
        if (!check.signal.aborted && user?.username === username &&
            current?.username === username && current?.token === token) {
          this.username = username;
          this.ready = true;
        }
      }
    } catch { /* The main sign-in screen handles offline and unavailable accounts. */ }
    finally { clearTimeout(timeout); }
    // A newer check or pause owns the scene if this request finished late.
    if (this.pending !== check) return false;
    this.pending = null;
    if (!this.ready) this.leave();
    return this.ready;
  }
}
