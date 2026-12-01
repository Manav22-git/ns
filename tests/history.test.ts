import { describe, expect, it } from 'vitest';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  resetHistory,
  undoHistory,
} from '../src/editor/history';

describe('history', () => {
  it('supports push, undo, redo, and clears future on new push', () => {
    let state = createHistory(1);
    expect(canUndo(state)).toBe(false);
    expect(canRedo(state)).toBe(false);

    state = pushHistory(state, 2);
    state = pushHistory(state, 3);
    expect(state.present).toBe(3);
    expect(canUndo(state)).toBe(true);

    state = undoHistory(state);
    expect(state.present).toBe(2);
    expect(canRedo(state)).toBe(true);

    state = redoHistory(state);
    expect(state.present).toBe(3);

    state = undoHistory(state);
    state = pushHistory(state, 99);
    expect(state.present).toBe(99);
    expect(canRedo(state)).toBe(false);
  });

  it('bounds past history to maxHistory', () => {
    let state = createHistory(0);
    for (let i = 1; i <= 5; i += 1) {
      state = pushHistory(state, i, 3);
    }
    expect(state.past).toEqual([2, 3, 4]);
    expect(state.present).toBe(5);

    state = resetHistory(0);
    expect(state.past).toEqual([]);
    expect(state.future).toEqual([]);
    expect(state.present).toBe(0);
  });
});
