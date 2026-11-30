export type SaveStatus = 'saved' | 'pending' | 'saving' | 'error' | 'offline' | 'invalid';

interface Options<T> {
  /** Value already persisted on the server. */
  initial: T;
  save: (value: T) => Promise<unknown>;
  /** Returns the value to send, or null when it is not valid yet (nothing is sent). */
  prepare: (value: T) => T | null;
  onStatus: (status: SaveStatus) => void;
  delay?: number;
  isOnline?: () => boolean;
}

/**
 * Debounced, strictly sequential autosave: at most one request in flight, and the newest
 * value always wins. Framework-free so it can be unit tested with fake timers.
 */
export class Autosaver<T> {
  private lastSaved: string;
  private latest: T;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private inFlight = false;
  private dirtyWhileSaving = false;
  private status: SaveStatus = 'saved';
  private readonly delay: number;

  constructor(private readonly opts: Options<T>) {
    this.latest = opts.initial;
    // Normalise through prepare() so formatting differences (trimming, key order) are not "changes".
    this.lastSaved = JSON.stringify(opts.prepare(opts.initial) ?? opts.initial);
    this.delay = opts.delay ?? 800;
  }

  get current(): SaveStatus {
    return this.status;
  }

  /** True when there are changes the server has not confirmed yet. */
  get hasUnsaved(): boolean {
    return this.status !== 'saved';
  }

  update(value: T) {
    this.latest = value;
    const prepared = this.opts.prepare(value);
    if (prepared === null) {
      this.clearTimer();
      this.setStatus('invalid');
      return;
    }
    if (JSON.stringify(prepared) === this.lastSaved && !this.inFlight) {
      this.clearTimer();
      this.setStatus('saved');
      return;
    }
    if (this.inFlight) {
      this.dirtyWhileSaving = true;
      return;
    }
    this.setStatus('pending');
    this.clearTimer();
    this.timer = setTimeout(() => void this.flush(), this.delay);
  }

  /** Saves immediately (used on retry, on reconnect and when leaving the page). */
  async flush(): Promise<void> {
    this.clearTimer();
    if (this.inFlight) {
      this.dirtyWhileSaving = true;
      return;
    }
    const prepared = this.opts.prepare(this.latest);
    if (prepared === null) return this.setStatus('invalid');
    const json = JSON.stringify(prepared);
    if (json === this.lastSaved) return this.setStatus('saved');
    if (this.opts.isOnline && !this.opts.isOnline()) return this.setStatus('offline');

    this.inFlight = true;
    this.dirtyWhileSaving = false;
    this.setStatus('saving');
    try {
      await this.opts.save(prepared);
      this.lastSaved = json;
      this.inFlight = false;
      if (this.dirtyWhileSaving) {
        this.update(this.latest);
      } else {
        this.setStatus('saved');
      }
    } catch {
      this.inFlight = false;
      this.setStatus(this.opts.isOnline && !this.opts.isOnline() ? 'offline' : 'error');
    }
  }

  dispose() {
    this.clearTimer();
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private setStatus(s: SaveStatus) {
    if (s === this.status) return;
    this.status = s;
    this.opts.onStatus(s);
  }
}
