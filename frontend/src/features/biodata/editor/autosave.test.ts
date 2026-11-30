import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Autosaver, type SaveStatus } from './autosave';

interface Doc { name: string }

function setup(overrides: { save?: (v: Doc) => Promise<unknown>; online?: () => boolean } = {}) {
  const statuses: SaveStatus[] = [];
  const save = vi.fn(overrides.save ?? (() => Promise.resolve()));
  const saver = new Autosaver<Doc>({
    initial: { name: 'A' },
    save,
    prepare: (v) => (v.name.includes('!') ? null : { name: v.name.trim() }),
    onStatus: (s) => statuses.push(s),
    delay: 500,
    isOnline: overrides.online,
  });
  return { saver, save, statuses };
}

describe('Autosaver', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('debounces rapid edits into one save of the latest value', async () => {
    const { saver, save, statuses } = setup();
    saver.update({ name: 'B' });
    saver.update({ name: 'BC' });
    saver.update({ name: 'BCD' });
    expect(saver.current).toBe('pending');
    await vi.advanceTimersByTimeAsync(499);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ name: 'BCD' });
    expect(statuses).toEqual(['pending', 'saving', 'saved']);
  });

  it('treats a value equal to the saved one (after normalising) as saved', async () => {
    const { saver, save } = setup();
    saver.update({ name: 'A  ' });
    expect(saver.current).toBe('saved');
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).not.toHaveBeenCalled();
  });

  it('does not send invalid values', async () => {
    const { saver, save } = setup();
    saver.update({ name: 'bad!' });
    expect(saver.current).toBe('invalid');
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).not.toHaveBeenCalled();
  });

  it('never runs two saves at once and saves edits made during a save', async () => {
    let release!: () => void;
    const { saver, save } = setup({ save: () => new Promise<void>((r) => { release = r; }) });
    saver.update({ name: 'B' });
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledTimes(1);
    saver.update({ name: 'C' });
    await vi.advanceTimersByTimeAsync(2000);
    expect(save).toHaveBeenCalledTimes(1); // still waiting for the first
    release();
    await vi.advanceTimersByTimeAsync(0);
    expect(saver.current).toBe('pending');
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledTimes(2);
    expect(save).toHaveBeenLastCalledWith({ name: 'C' });
  });

  it('reports errors and saves again on flush', async () => {
    let fail = true;
    const { saver, save } = setup({ save: () => (fail ? Promise.reject(new Error('x')) : Promise.resolve()) });
    saver.update({ name: 'B' });
    await vi.advanceTimersByTimeAsync(500);
    expect(saver.current).toBe('error');
    expect(saver.hasUnsaved).toBe(true);
    fail = false;
    await saver.flush();
    expect(save).toHaveBeenCalledTimes(2);
    expect(saver.current).toBe('saved');
  });

  it('waits while offline instead of failing', async () => {
    let online = false;
    const { saver, save } = setup({ online: () => online });
    saver.update({ name: 'B' });
    await vi.advanceTimersByTimeAsync(500);
    expect(save).not.toHaveBeenCalled();
    expect(saver.current).toBe('offline');
    online = true;
    await saver.flush();
    expect(save).toHaveBeenCalledWith({ name: 'B' });
    expect(saver.current).toBe('saved');
  });
});
