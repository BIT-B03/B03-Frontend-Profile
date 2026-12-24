import { describe, it, expect } from 'vitest';

import { MapAuthError } from '../../../src/api/AuthErrorHandler';

const errorWith = (status, data) => ({ response: { status, data } });

describe('MapAuthError', () => {
  it('tanpa status menjadi NETWORK_ERROR dengan details dari backend', () => {
    expect(MapAuthError({})).toEqual({
      code: 'NETWORK_ERROR',
      status: 0,
      message: 'Tidak dapat terhubung ke server. Periksa koneksi Anda dan coba lagi.',
      details: null,
    });

    expect(MapAuthError(errorWith(undefined, { message: 'Offline' }))).toEqual({
      code: 'NETWORK_ERROR',
      status: 0,
      message: 'Tidak dapat terhubung ke server. Periksa koneksi Anda dan coba lagi.',
      details: 'Offline',
    });

    expect(MapAuthError(errorWith(undefined, { error: 'Err' })).details).toBe('Err');
    expect(MapAuthError(undefined).details).toBeNull();
  });

  it('memetakan 429, 503, 500, dan status lain', () => {
    expect(MapAuthError(errorWith(429, {}))).toMatchObject({
      code: 'RATE_LIMIT',
      status: 429,
      message: 'Terlalu banyak permintaan. Coba lagi nanti.',
    });
    expect(MapAuthError(errorWith(503, {}))).toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
      status: 503,
      message: 'Reset password tidak tersedia saat ini.',
    });
    expect(MapAuthError(errorWith(500, {}))).toMatchObject({
      code: 'SERVER_ERROR',
      status: 500,
      message: 'Terjadi kesalahan pada server. Coba lagi nanti.',
    });
    expect(MapAuthError(errorWith(418, {}))).toMatchObject({
      code: 'UNKNOWN_ERROR',
      status: 418,
      message: 'Terjadi kesalahan yang tidak diketahui.',
    });
  });

  it('memetakan 401 per context dan override backend', () => {
    expect(MapAuthError(errorWith(401, {}), 'Login')).toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'Username atau password salah.',
    });
    expect(MapAuthError(errorWith(401, {}), 'Logout')).toMatchObject({
      code: 'UNAUTHORIZED',
      message: 'Token tidak valid atau telah kedaluwarsa.',
    });
    expect(MapAuthError(errorWith(401, {}))).toMatchObject({
      code: 'UNAUTHORIZED',
      message: 'Akses tidak diizinkan.',
    });
    expect(MapAuthError(errorWith(401, { message: 'Backend M', error: 'Backend E' }), 'Login')).toMatchObject({
      code: 'UNAUTHORIZED',
      message: 'Backend M',
    });
    expect(MapAuthError(errorWith(401, { error: 'Backend E' }), 'Login').message).toBe('Backend E');
  });

  it('memetakan 400 per context dan override backend', () => {
    const expectedByContext = {
      VerifyResetToken: 'Token tidak valid atau telah kedaluwarsa.',
      ResetPassword:
        'Token tidak valid atau telah kedaluwarsa atau password baru tidak memenuhi syarat.',
      Login: 'Harap isi username dan password.',
      Register: 'Data pendaftaran tidak valid.',
      ForgotPassword: 'Format email tidak valid.',
    };

    for (const [context, message] of Object.entries(expectedByContext)) {
      expect(MapAuthError(errorWith(400, {}), context)).toMatchObject({
        code: 'BAD_REQUEST',
        status: 400,
        message,
      });
    }

    expect(MapAuthError(errorWith(400, {}))).toMatchObject({
      code: 'BAD_REQUEST',
      status: 400,
      message: 'Input tidak valid.',
    });
    expect(
      MapAuthError(errorWith(400, { message: 'Msg backend', error: 'Err backend' }), 'Login').message
    ).toBe('Msg backend');
  });
});
