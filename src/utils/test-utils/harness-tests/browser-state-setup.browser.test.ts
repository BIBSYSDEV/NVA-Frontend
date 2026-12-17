import { describe, expect, test } from 'vitest';

const key = 'a-key';
const value = 'a value';

describe('browser-state-setup', () => {
  test('lets a test write to storage', () => {
    localStorage.setItem(key, value);
    sessionStorage.setItem(key, value);

    expect(localStorage.getItem(key)).toBe(value);
    expect(sessionStorage.getItem(key)).toBe(value);
  });

  test('clears the storage the test before wrote to', () => {
    expect(localStorage.getItem(key)).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
  });
});
