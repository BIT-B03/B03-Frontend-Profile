import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import {
  MarkRegistrationSuccess,
  ClearRegistrationSuccess,
  GetRegistrationSuccessEmail,
  CanAccessRegistrationSuccess,
} from '../../../src/utils/registrationSuccessGate';

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: vi.fn((key) => (data.has(key) ? data.get(key) : null)),
    setItem: vi.fn((key, value) => {
      data.set(key, String(value));
    }),
    removeItem: vi.fn((key) => {
      data.delete(key);
    }),
    clear: vi.fn(() => data.clear()),
  };
}

const TS_KEY = 'registration_success_at';
const EMAIL_KEY = 'registration_success_email';

describe('registrationSuccessGate', () => {
  let storage;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T00:00:00.000Z'));
    storage = createStorage();
    vi.stubGlobal('sessionStorage', storage);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('MarkRegistrationSuccess menyimpan timestamp dan email string', () => {
    MarkRegistrationSuccess('a@b.c');

    expect(storage.data.get(TS_KEY)).toBe(String(Date.now()));
    expect(storage.data.get(EMAIL_KEY)).toBe('a@b.c');
  });

  it('MarkRegistrationSuccess tidak menyetel email non-string', () => {
    MarkRegistrationSuccess(123);

    expect(storage.data.get(TS_KEY)).toBe(String(Date.now()));
    expect(storage.data.has(EMAIL_KEY)).toBe(false);
  });

  it('GetRegistrationSuccessEmail mengembalikan email atau string kosong', () => {
    expect(GetRegistrationSuccessEmail()).toBe('');
    MarkRegistrationSuccess('a@b.c');
    expect(GetRegistrationSuccessEmail()).toBe('a@b.c');
  });

  it('ClearRegistrationSuccess menghapus kedua key', () => {
    MarkRegistrationSuccess('a@b.c');
    storage.setItem('lain', 'tetap');

    ClearRegistrationSuccess();

    expect(storage.data.has(TS_KEY)).toBe(false);
    expect(storage.data.has(EMAIL_KEY)).toBe(false);
    expect(storage.data.get('lain')).toBe('tetap');
  });

  it('CanAccessRegistrationSuccess menolak raw kosong/non-numerik', () => {
    expect(CanAccessRegistrationSuccess()).toBe(false);
    storage.setItem(TS_KEY, 'bukan-angka');
    expect(CanAccessRegistrationSuccess()).toBe(false);
  });

  it('CanAccessRegistrationSuccess mengecek TTL', () => {
    const start = Date.now();
    storage.setItem(TS_KEY, String(start));
    vi.setSystemTime(start + 5000);
    expect(CanAccessRegistrationSuccess()).toBe(true);

    vi.setSystemTime(start + 11 * 60 * 1000);
    expect(CanAccessRegistrationSuccess()).toBe(false);
  });

  it('CanAccessRegistrationSuccess menghormati ttlMs custom', () => {
    const start = Date.now();
    storage.setItem(TS_KEY, String(start));

    vi.setSystemTime(start + 500);
    expect(CanAccessRegistrationSuccess({ ttlMs: 1000 })).toBe(true);

    vi.setSystemTime(start + 1500);
    expect(CanAccessRegistrationSuccess({ ttlMs: 1000 })).toBe(false);
  });

  it('aman saat storage melempar error', () => {
    const brokenStorage = {
      getItem: vi.fn(() => {
        throw new Error('blocked');
      }),
      setItem: vi.fn(() => {
        throw new Error('blocked');
      }),
      removeItem: vi.fn(() => {
        throw new Error('blocked');
      }),
    };
    vi.stubGlobal('sessionStorage', brokenStorage);

    expect(() => MarkRegistrationSuccess('a@b.c')).not.toThrow();
    expect(GetRegistrationSuccessEmail()).toBe('');
    expect(CanAccessRegistrationSuccess()).toBe(false);
    expect(() => ClearRegistrationSuccess()).not.toThrow();
  });
});
