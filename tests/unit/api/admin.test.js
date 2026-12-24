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
  getApplicantRetention,
  updateApplicantRetention,
  getDefaultGeneration,
  updateDefaultGeneration,
  getKickRequests,
  createKickRequest,
  getAdminMembers,
  getAdminMemberDetail,
  updateAdminMember,
  approveKickRequest,
  rejectKickRequest,
  uploadMemberDisplay,
  editMemberDisplay,
  deleteMemberDisplay,
  getAdminPelamar,
  getAdminPelamarDetail,
  getAdminPelamarCV,
  confirmPelamar,
  rejectPelamar,
} from '../../../src/api/admin';

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

describe('api/admin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    API.get.mockResolvedValue({ data: { ok: 'get' } });
    API.post.mockResolvedValue({ data: { ok: 'post' } });
    API.put.mockResolvedValue({ data: { ok: 'put' } });
    API.delete.mockResolvedValue({ data: { ok: 'delete' } });
  });

  it('settings retention GET/PUT', async () => {
    await expect(getApplicantRetention()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/settings/pelamar-retention');

    await expect(updateApplicantRetention(30)).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/settings/pelamar-retention', { days: 30 });
  });

  it('settings default generation GET/PUT', async () => {
    await expect(getDefaultGeneration()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/settings/default-generation');

    await expect(updateDefaultGeneration(5)).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/settings/default-generation', { generation: 5 });
  });

  it('kick requests GET/POST', async () => {
    await expect(getKickRequests()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/kick-requests');

    await expect(createKickRequest('u1', 'alasan')).resolves.toEqual({ ok: 'post' });
    expect(API.post).toHaveBeenCalledWith('/admin/kick-requests/u1', { reason: 'alasan' });
  });

  it('admin members: list/config, detail, update', async () => {
    await expect(getAdminMembers()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/members', {});

    const params = { page: 2 };
    const config = { headers: { 'X-Test': '1' } };
    await getAdminMembers(params, config);
    expect(API.get).toHaveBeenCalledWith('/admin/members', { ...config, params });

    await expect(getAdminMemberDetail('u1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/members/u1');

    const payload = { role: 'Member' };
    await expect(updateAdminMember('u1', payload)).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/updateMember/u1', payload);
  });

  it('approve/reject kick request memakai body kosong', async () => {
    await expect(approveKickRequest('k1')).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/kick-requests/approve/k1', {});

    await expect(rejectKickRequest('k1')).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/kick-requests/reject/k1', {});
  });

  it('uploadMemberDisplay mengirim FormData field display + multipart', async () => {
    await expect(uploadMemberDisplay('u1', 'file-bytes')).resolves.toEqual({ ok: 'post' });

    expect(API.post).toHaveBeenCalledWith(
      '/admin/members/display/u1',
      expect.any(FormData),
      multipart
    );
    const formData = API.post.mock.calls[0][1];
    expect(formData.get('display')).toBe('file-bytes');
  });

  it('editMemberDisplay mengirim FormData field display + multipart', async () => {
    const file = new Blob(['konten'], { type: 'image/png' });
    await expect(editMemberDisplay('u1', file)).resolves.toEqual({ ok: 'put' });

    expect(API.put).toHaveBeenCalledWith(
      '/admin/members/display/u1',
      expect.any(FormData),
      multipart
    );
    const formData = API.put.mock.calls[0][1];
    const display = formData.get('display');
    expect(display).toBeInstanceOf(Blob);
    expect(display.size).toBe(6);
  });

  it('deleteMemberDisplay memanggil DELETE', async () => {
    await expect(deleteMemberDisplay('u1')).resolves.toEqual({ ok: 'delete' });
    expect(API.delete).toHaveBeenCalledWith('/admin/members/display/u1');
  });

  it('pelamar list dan detail GET', async () => {
    await expect(getAdminPelamar()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/pelamar');

    await expect(getAdminPelamarDetail('p1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/pelamar/p1');
  });

  it('getAdminPelamarCV meminta responseType blob', async () => {
    await expect(getAdminPelamarCV('p1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/admin/pelamar/p1/cv', { responseType: 'blob' });
  });

  it('confirm/reject pelamar PUT dengan body kosong', async () => {
    await expect(confirmPelamar('p1')).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/pelamar/confirm/p1', {});

    await expect(rejectPelamar('p1')).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/admin/pelamar/reject/p1', {});
  });
});
