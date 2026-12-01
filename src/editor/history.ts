export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

const DEFAULT_MAX_HISTORY = 50;

export function createHistory<T>(initial: T): HistoryState<T> {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function pushHistory<T>(
  state: HistoryState<T>,
  nextPresent: T,
  maxHistory: number = DEFAULT_MAX_HISTORY
): HistoryState<T> {
  const nextPast = [...state.past, state.present];
  if (nextPast.length > maxHistory) {
    nextPast.shift();
  }
  return {
    past: nextPast,
    present: nextPresent,
    future: [],
  };
}

export function canUndo<T>(state: HistoryState<T>): boolean {
  return state.past.length > 0;
}

export function canRedo<T>(state: HistoryState<T>): boolean {
  return state.future.length > 0;
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (!canUndo(state)) return state;
  const previous = state.past[state.past.length - 1];
  const nextPast = state.past.slice(0, -1);
  return {
    past: nextPast,
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (!canRedo(state)) return state;
  const next = state.future[0];
  const nextFuture = state.future.slice(1);
  return {
    past: [...state.past, state.present],
    present: next,
    future: nextFuture,
  };
}

export function resetHistory<T>(nextInitial: T): HistoryState<T> {
  return createHistory(nextInitial);
}
