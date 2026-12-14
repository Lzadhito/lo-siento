import { describe, expect, it, vi } from 'vitest';
import { requestPersistence } from './storage';

describe('requestPersistence', () => {
  it('returns true when granted', async () => {
    expect(await requestPersistence({ persist: vi.fn().mockResolvedValue(true) })).toBe(true);
  });
  it('returns false when refused, without throwing', async () => {
    expect(await requestPersistence({ persist: vi.fn().mockResolvedValue(false) })).toBe(false);
  });
  it('returns false when persist throws', async () => {
    expect(await requestPersistence({ persist: vi.fn().mockRejectedValue(new Error('nope')) })).toBe(false);
  });
  it('returns false when the API is missing', async () => {
    expect(await requestPersistence(undefined)).toBe(false);
    expect(await requestPersistence({} as StorageManager)).toBe(false);
  });
});
