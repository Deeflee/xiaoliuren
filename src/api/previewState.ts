import type { PreviewDataState } from './types';

const allowedStates: readonly PreviewDataState[] = ['data', 'loading', 'empty', 'error'];
const storageKey = 'liuren-preview-state';

function readInitialState(): PreviewDataState {
  const fromQuery = new URLSearchParams(window.location.search).get('previewState');
  if (allowedStates.includes(fromQuery as PreviewDataState)) return fromQuery as PreviewDataState;

  const fromStorage = window.localStorage.getItem(storageKey);
  if (allowedStates.includes(fromStorage as PreviewDataState)) return fromStorage as PreviewDataState;
  return 'data';
}

let currentState = readInitialState();
const listeners = new Set<(state: PreviewDataState) => void>();

export function getPreviewDataState(): PreviewDataState {
  return import.meta.env.DEV ? currentState : 'data';
}

export function setPreviewDataState(state: PreviewDataState): void {
  currentState = state;
  if (import.meta.env.DEV) window.localStorage.setItem(storageKey, state);
  listeners.forEach((listener) => listener(state));
}

export function subscribePreviewDataState(listener: (state: PreviewDataState) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
