import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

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
  getAllUsers,
  getUserPublicData,
  GetMyProfile,
  UpdateMyProfile,
  GetMyStatistics,
} from '../../../src/api/user';

describe('api/user', () => {
  let errorSpy;

  beforeEach(() => {
    vi.clearAllMocks();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    API.get.mockResolvedValue({ data: { ok: 'get' } });
    API.put.mockResolvedValue({ data: { ok: 'put' } });
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('getAllUsers tanpa arg memanggil endpoint dengan config kosong', async () => {
    await expect(getAllUsers()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/userPublic/users', {});
  });

  it('getAllUsers dengan params dan config menggabungkan keduanya', async () => {
    const params = { page: 2 };
    const config = { headers: { 'X-Test': '1' } };

    await getAllUsers(params, config);
    expect(API.get).toHaveBeenCalledWith('/userPublic/users', { ...config, params });
  });

  it('getUserPublicData memanggil endpoint detail dan rethrow + log saat error', async () => {
    await expect(getUserPublicData('u1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/userPublic/users/u1');

    const error = new Error('gagal');
    API.get.mockRejectedValueOnce(error);
    await expect(getUserPublicData('u1')).rejects.toBe(error);
    expect(errorSpy).toHaveBeenCalledWith('Error fetching user data:', error);
  });

  it('getAllUsers mencatat error non-cancel lalu rethrow', async () => {
    const error = new Error('gagal');
    API.get.mockRejectedValueOnce(error);

    await expect(getAllUsers()).rejects.toBe(error);
    expect(errorSpy).toHaveBeenCalledWith('Error fetching users data:', error);
  });

  it('getAllUsers tidak mencatat error cancel (ERR_CANCELED/CanceledError)', async () => {
    const cancelled = { code: 'ERR_CANCELED' };
    API.get.mockRejectedValueOnce(cancelled);
    await expect(getAllUsers()).rejects.toBe(cancelled);
    expect(errorSpy).not.toHaveBeenCalled();

    const canceledError = { name: 'CanceledError' };
    API.get.mockRejectedValueOnce(canceledError);
    await expect(getAllUsers()).rejects.toBe(canceledError);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('GetMyProfile, UpdateMyProfile, GetMyStatistics memanggil endpoint yang benar', async () => {
    await expect(GetMyProfile()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/user/me');

    const formData = { name: 'Nama' };
    API.put.mockResolvedValueOnce({ data: { ok: 'put' } });
    await expect(UpdateMyProfile(formData)).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/user/me', formData);

    await expect(GetMyStatistics()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/statistik/me');
  });

  it('fungsi profil/statistik rethrow error apa adanya', async () => {
    const error = new Error('gagal');
    API.get.mockRejectedValue(error);
    API.put.mockRejectedValue(error);

    await expect(GetMyProfile()).rejects.toBe(error);
    await expect(UpdateMyProfile({})).rejects.toBe(error);
    await expect(GetMyStatistics()).rejects.toBe(error);
  });
});
