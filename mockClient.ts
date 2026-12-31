import { createReading } from '../domain/liuren';
import type { ApiClient } from './types';
import { getPreviewDataState } from './previewState';

const wait = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export const mockClient: ApiClient = {
  async getDemonstration() {
    const state = getPreviewDataState();
    if (state === 'loading') return new Promise<never>(() => undefined);
    if (state === 'error') throw new Error('目前無法載入示範解讀，請稍後重試。');
    await wait(180);
    if (state === 'empty') return null;
    return createReading([8, 23, 47]);
  },
  async calculateReading(input) {
    await wait(120);
    return createReading(input);
  },
};
