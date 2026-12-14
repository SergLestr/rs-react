import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('useLocalStorage', () => {
  it('reads initial value and writes updates to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
    expect(result.current[0]).toBe('default');

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('updated');
    expect(JSON.parse(window.localStorage.getItem('test_key') ?? '')).toBe('updated');
  });

  it('falls back on corrupted JSON and applies migrate function', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    window.localStorage.setItem('broken_key', '{bad-json');
    const { result: broken } = renderHook(() => useLocalStorage('broken_key', 42));
    expect(broken.current[0]).toBe(42);

    window.localStorage.setItem('migrate_key', JSON.stringify(['loading']));
    const { result: migrated } = renderHook(() =>
      useLocalStorage<string[]>('migrate_key', [], (items) => items.map(() => 'idle')),
    );
    expect(migrated.current[0]).toEqual(['idle']);
  });
});
