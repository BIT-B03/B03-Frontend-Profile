import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import {
  sanitizeSearch,
  sanitizeText,
  inferKind,
  defaultTitleFor,
  defaultMessageFor,
  toErrorPageState,
} from '../../../src/utils/errorState';

describe('sanitizeSearch', () => {
  it('kosong/null menghasilkan string kosong', () => {
    expect(sanitizeSearch()).toBe('');
    expect(sanitizeSearch(null)).toBe('');
    expect(sanitizeSearch('')).toBe('');
  });

  it('menormalkan tanda ? di depan dan mempertahankan key non-sensitif', () => {
    expect(sanitizeSearch('page=2&sort=asc')).toBe('?page=2&sort=asc');
    expect(sanitizeSearch('?page=2&token=abc')).toBe('?page=2');
  });

  it('menghapus semua key sensitif tanpa peduli case', () => {
    const input =
      'token=a&access_token=b&refresh_token=c&id_token=d&password=e&new_password=f&confirm_password=g&keep=1';
    expect(sanitizeSearch(`?${input}`)).toBe('?keep=1');
  });

  it('menghapus key sensitif case-insensitive', () => {
    expect(sanitizeSearch('Token=a&Access_Token=b&PassWord=c&foo=bar')).toBe('?foo=bar');
  });

  it('hasil tanpa parameter menjadi string kosong', () => {
    expect(sanitizeSearch('?token=abc&password=secret')).toBe('');
  });
});

describe('sanitizeText', () => {
  it('null/string kosong menghasilkan string kosong', () => {
    expect(sanitizeText(null)).toBe('');
    expect(sanitizeText('')).toBe('');
  });

  it('meredaksi JWT, Bearer, Authorization, dan Cookie', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abc123def456';
    expect(sanitizeText(`error ${jwt}`)).toBe('error [REDACTED_JWT]');
    expect(sanitizeText('Bearer abc123-token')).toBe('Bearer [REDACTED]');
    expect(sanitizeText('Authorization: secret123')).toBe('Authorization: [REDACTED]');
    expect(sanitizeText('Cookie: session=abc')).toBe('Cookie: [REDACTED]');
  });

  it('meredaksi token=, password:, dan query token', () => {
    expect(sanitizeText('token=abc123')).toBe('token=[REDACTED]');
    expect(sanitizeText('password: secret')).toBe('password=[REDACTED]');
    expect(sanitizeText('gagal ?token=abc&page=2')).toBe('gagal ?token=[REDACTED]&page=2');
  });

  it('trim dan clamp maxLen dengan elipsis', () => {
    expect(sanitizeText('  hello  ')).toBe('hello');
    expect(sanitizeText('abcdefghij', { maxLen: 5 })).toBe('abcd…');
  });
});

describe('inferKind', () => {
  it('mengklasifikasikan jenis error berdasarkan status/code', () => {
    expect(inferKind()).toBe('network');
    expect(inferKind({ status: 0 })).toBe('network');
    expect(inferKind({ status: 404 })).toBe('not-found');
    expect(inferKind({ status: 401 })).toBe('auth');
    expect(inferKind({ status: 403 })).toBe('auth');
    expect(inferKind({ status: 400, code: 'UNAUTHORIZED' })).toBe('auth');
    expect(inferKind({ status: 422 })).toBe('http');
  });
});

describe('defaultTitleFor', () => {
  it('mengembalikan judul untuk setiap cabang', () => {
    expect(defaultTitleFor({ status: 0, kind: 'network' })).toBe('Koneksi bermasalah');
    expect(defaultTitleFor({ status: 404 })).toBe('Halaman tidak ditemukan');
    expect(defaultTitleFor({ status: 403 })).toBe('Akses ditolak');
    expect(defaultTitleFor({ status: 401 })).toBe('Perlu login');
    expect(defaultTitleFor({ status: 500 })).toBe('Server sedang bermasalah');
    expect(defaultTitleFor({ status: 422 })).toBe('Terjadi kesalahan');
  });
});

describe('defaultMessageFor', () => {
  it('mengembalikan pesan untuk setiap cabang', () => {
    expect(defaultMessageFor({ status: 0, kind: 'network' })).toBe(
      'Tidak dapat terhubung ke server. Periksa koneksi Anda dan coba lagi.'
    );
    expect(defaultMessageFor({ status: 404 })).toBe(
      'Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.'
    );
    expect(defaultMessageFor({ status: 403 })).toBe(
      'Anda tidak memiliki izin untuk mengakses halaman ini.'
    );
    expect(defaultMessageFor({ status: 401 })).toBe(
      'Sesi Anda mungkin telah berakhir. Silakan login kembali.'
    );
    expect(defaultMessageFor({ status: 500 })).toBe(
      'Terjadi kesalahan pada server. Silakan coba lagi nanti.'
    );
    expect(defaultMessageFor({ status: 422 })).toBe(
      'Silakan coba lagi atau kembali ke beranda.'
    );
  });
});

describe('toErrorPageState', () => {
  const now = new Date('2026-12-24T00:00:00.000Z').getTime();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('memetakan error mapped dan memakai fallback default', () => {
    const state = toErrorPageState({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Tidak ada',
      details: 'Detail',
    });

    expect(state.kind).toBe('not-found');
    expect(state.title).toBe('Halaman tidak ditemukan');
    expect(state.message).toBe('Tidak ada');
    expect(state.code).toBe('NOT_FOUND');
    expect(state.status).toBe(404);
    expect(state.details).toBe('Detail');
    expect(state.timestamp).toBe(now);
    expect(state.allowGoBack).toBe(true);
    expect(state.primaryCta).toEqual({ label: 'Ke Beranda', to: '/', replace: true });
    expect(state.secondaryCta).toBeUndefined();
    expect(state.meta).toEqual({
      status: 404,
      code: 'NOT_FOUND',
      timestamp: now,
      requestId: undefined,
    });
  });

  it('memetakan error raw axios-style', () => {
    const state = toErrorPageState({
      response: {
        status: 500,
        data: { message: 'Boom', error: 'E', request_id: 'req-1' },
      },
    });

    expect(state.kind).toBe('http');
    expect(state.title).toBe('Server sedang bermasalah');
    expect(state.message).toBe('Terjadi kesalahan pada server. Silakan coba lagi nanti.');
    expect(state.code).toBe('UNKNOWN_ERROR');
    expect(state.status).toBe(500);
    expect(state.details).toBe('Boom');
    expect(state.requestId).toBe('req-1');
    expect(state.meta.requestId).toBe('req-1');
  });

  it('menghormati opt override opts yang disanitasi', () => {
    const state = toErrorPageState(null, {
      status: 401,
      code: 'UNAUTHORIZED',
      context: '  Login  ',
      title: 'Judul',
      message: 'Pesan',
      details: 'Detail override',
    });

    expect(state.kind).toBe('auth');
    expect(state.title).toBe('Judul');
    expect(state.message).toBe('Pesan');
    expect(state.details).toBe('Detail override');
    expect(state.status).toBe(401);
    expect(state.code).toBe('UNAUTHORIZED');
    expect(state.context).toBe('Login');
  });

  it('menyaring from dan search', () => {
    const state = toErrorPageState(null, {
      status: 0,
      from: { pathname: '  /secret  ', search: '?token=abc&page=2', hash: '  #frag  ' },
    });

    expect(state.from).toEqual({ pathname: '/secret', search: '?page=2', hash: '#frag' });
  });

  it('mendukung CTA custom, label clamp 32, to String, replace boolean', () => {
    const state = toErrorPageState(null, {
      status: 404,
      allowGoBack: false,
      primaryCta: { label: 'x'.repeat(40), to: 123, replace: 1 },
      secondaryCta: { label: 'Bantuan', to: '/help', replace: 0 },
    });

    expect(state.allowGoBack).toBe(false);
    expect(state.primaryCta.label).toBe(`${'x'.repeat(31)}…`);
    expect(state.primaryCta.label.length).toBe(32);
    expect(state.primaryCta.to).toBe('123');
    expect(state.primaryCta.replace).toBe(true);
    expect(state.secondaryCta).toEqual({ label: 'Bantuan', to: '/help', replace: false });
  });
});
