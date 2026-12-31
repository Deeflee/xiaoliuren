import type { Reading, ReadingInput } from '../domain/liuren';

export type PreviewDataState = 'data' | 'loading' | 'empty' | 'error';

export interface ApiClient {
  getDemonstration(): Promise<Reading | null>;
  calculateReading(input: ReadingInput): Promise<Reading>;
}
