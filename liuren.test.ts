import { describe, expect, it } from 'vitest';
import { createReading, palaceFor, validateInput } from '../src/domain/liuren';

describe('simplified palace mapping', () => {
  it('maps 1–6 to the six palaces in order', () => {
    expect([1, 2, 3, 4, 5, 6].map((value) => palaceFor(value).name)).toEqual([
      '大安', '留連', '速喜', '赤口', '小吉', '空亡',
    ]);
  });

  it('wraps values from 00 through 99 and maps zero to 空亡', () => {
    expect(palaceFor(0).name).toBe('空亡');
    expect(palaceFor(8).name).toBe('留連');
    expect(palaceFor(99).name).toBe('速喜');
  });

  it('requires exactly three integer values from 00 to 99', () => {
    expect(validateInput([8, 23, 47])).toBeNull();
    expect(validateInput([1, 2])).not.toBeNull();
    expect(validateInput([1, 2, 100])).not.toBeNull();
    expect(validateInput([1, 2, 3.5])).not.toBeNull();
  });

  it('builds a three-palace reading from the input', () => {
    const reading = createReading([8, 23, 47], new Date('2026-12-31T00:00:00.000Z'));
    expect(reading.palaces.map(({ palace }) => palace.name)).toEqual(['留連', '小吉', '小吉']);
    expect(reading.input).toEqual([8, 23, 47]);
    expect(reading.createdAt).toBe('2026-12-31T00:00:00.000Z');
  });
});
