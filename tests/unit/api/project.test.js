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
  getProjectPublicData,
  getProjectsByCreator,
  getPublicProjects,
  getPublicProjectStats,
  getInvitedProjects,
  getProjectDetail,
  createProject,
  editProject,
  deleteProject,
} from '../../../src/api/project';

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

describe('api/project', () => {
  let errorSpy;

  beforeEach(() => {
    vi.clearAllMocks();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    API.get.mockResolvedValue({ data: { ok: 'get' } });
    API.post.mockResolvedValue({ data: { ok: 'post' } });
    API.put.mockResolvedValue({ data: { ok: 'put' } });
    API.delete.mockResolvedValue({ data: { ok: 'delete' } });
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('getProjectPublicData memanggil endpoint detail, log + rethrow saat error', async () => {
    await expect(getProjectPublicData('p1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/projectPublic/projects/p1');

    const error = new Error('gagal');
    API.get.mockRejectedValueOnce(error);
    await expect(getProjectPublicData('p1')).rejects.toBe(error);
    expect(errorSpy).toHaveBeenCalledWith('Error fetching project data:', error);
  });

  it('getProjectsByCreator memakai params created_by', async () => {
    await expect(getProjectsByCreator('creator-1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/projectPublic/projects', {
      params: { created_by: 'creator-1' },
    });
  });

  it('getPublicProjects tanpa dan dengan params', async () => {
    await expect(getPublicProjects()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/projectPublic/projects', undefined);

    const params = { page: 1 };
    await getPublicProjects(params);
    expect(API.get).toHaveBeenCalledWith('/projectPublic/projects', { params });
  });

  it('getPublicProjectStats memanggil endpoint stats', async () => {
    await expect(getPublicProjectStats()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/projectPublic/projects/stats');
  });

  it('getInvitedProjects dan getProjectDetail memanggil endpoint privat', async () => {
    await expect(getInvitedProjects()).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/project/projects/invited');

    await expect(getProjectDetail('h1')).resolves.toEqual({ ok: 'get' });
    expect(API.get).toHaveBeenCalledWith('/project/projects/h1');
  });

  it('createProject dan editProject memakai multipart', async () => {
    const formData = { field: 'value' };

    await expect(createProject(formData)).resolves.toEqual({ ok: 'post' });
    expect(API.post).toHaveBeenCalledWith('/project/projects', formData, multipart);

    await expect(editProject('h1', formData)).resolves.toEqual({ ok: 'put' });
    expect(API.put).toHaveBeenCalledWith('/project/projects/h1', formData, multipart);
  });

  it('deleteProject memanggil DELETE endpoint detail', async () => {
    await expect(deleteProject('h1')).resolves.toEqual({ ok: 'delete' });
    expect(API.delete).toHaveBeenCalledWith('/project/projects/h1');
  });
});
