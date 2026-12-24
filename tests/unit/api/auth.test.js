import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../../src/api/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import API from '../../../src/api/api';
import {
  Login,
  Register,
  ForgotPassword,
  VerifyResetToken,
  ResetPassword,
} from '../../../src/api/auth';

const authError = (status, data = {}) => ({ response: { status, data } });

describe('api/auth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Login memanggil POST /auth/login dan mengembalikan data', async () => {
    const payload = { username: 'u', password: 'p' };
    API.post.mockResolvedValue({ data: { token: 't' } });

    await expect(Login(payload)).resolves.toEqual({ token: 't' });
    expect(API.post).toHaveBeenCalledWith('/auth/login', payload);
  });

  it('Login memetakan error 401/400 dengan context Login', async () => {
    API.post.mockRejectedValueOnce(authError(401));
    await expect(Login({})).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'Username atau password salah.',
    });

    API.post.mockRejectedValueOnce(authError(400));
    await expect(Login({})).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      status: 400,
      message: 'Harap isi username dan password.',
    });
  });

  it('Register memanggil POST /auth/register multipart', async () => {
    const formData = { field: 'value' };
    API.post.mockResolvedValue({ data: { id: 'u1' } });

    await expect(Register(formData)).resolves.toEqual({ id: 'u1' });
    expect(API.post).toHaveBeenCalledWith('/auth/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    API.post.mockRejectedValueOnce(authError(400));
    await expect(Register(formData)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Data pendaftaran tidak valid.',
    });
  });

  it('ForgotPassword memanggil POST /auth/forgot-password', async () => {
    API.post.mockResolvedValue({ data: { message: 'ok' } });

    await expect(ForgotPassword('a@b.c')).resolves.toEqual({ message: 'ok' });
    expect(API.post).toHaveBeenCalledWith('/auth/forgot-password', { email: 'a@b.c' });

    API.post.mockRejectedValueOnce(authError(400));
    await expect(ForgotPassword('a@b.c')).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Format email tidak valid.',
    });
  });

  it('VerifyResetToken memanggil GET /auth/verify-reset-token dengan params', async () => {
    API.get.mockResolvedValue({ data: { valid: true } });

    await expect(VerifyResetToken('tok')).resolves.toEqual({ valid: true });
    expect(API.get).toHaveBeenCalledWith('/auth/verify-reset-token', { params: { token: 'tok' } });

    API.get.mockRejectedValueOnce(authError(400));
    await expect(VerifyResetToken('tok')).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      message: 'Token tidak valid atau telah kedaluwarsa.',
    });
  });

  it('ResetPassword memanggil POST /auth/reset-password dan memetakan error', async () => {
    const payload = { token: 'tok', new_password: 'rahasia' };
    API.post.mockResolvedValue({ data: { ok: true } });

    await expect(ResetPassword(payload)).resolves.toEqual({ ok: true });
    expect(API.post).toHaveBeenCalledWith('/auth/reset-password', payload);

    API.post.mockRejectedValueOnce(authError(400));
    await expect(ResetPassword(payload)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      message:
        'Token tidak valid atau telah kedaluwarsa atau password baru tidak memenuhi syarat.',
    });

    API.post.mockRejectedValueOnce(authError(500));
    await expect(ResetPassword(payload)).rejects.toMatchObject({
      code: 'SERVER_ERROR',
      status: 500,
    });
  });
});
