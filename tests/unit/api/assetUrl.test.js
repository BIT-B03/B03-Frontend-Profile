import { describe, it, expect } from 'vitest';

import {
  getAvatarImageUrl,
  getProjectPreviewImageUrl,
  getProjectThumbnailImageUrl,
  getMemberDisplayPublicUrl,
} from '../../../src/api/assetUrl';

describe('assetUrl', () => {
  it('falsy menghasilkan null', () => {
    expect(getAvatarImageUrl('')).toBeNull();
    expect(getAvatarImageUrl(null)).toBeNull();
    expect(getAvatarImageUrl(undefined)).toBeNull();
  });

  it('passthrough absolute URL, /api, dan api/', () => {
    expect(getAvatarImageUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
    expect(getAvatarImageUrl('http://cdn.example.com/a.jpg')).toBe('http://cdn.example.com/a.jpg');
    expect(getAvatarImageUrl('/api/userPublic/avatars/a.jpg')).toBe('/api/userPublic/avatars/a.jpg');
    expect(getAvatarImageUrl('api/userPublic/avatars/a.jpg')).toBe('/api/userPublic/avatars/a.jpg');
  });

  it('memberi prefix base untuk path publik tanpa base', () => {
    expect(getAvatarImageUrl('/userPublic/avatars/a.jpg')).toBe('/api/userPublic/avatars/a.jpg');
    expect(getProjectThumbnailImageUrl('/projectPublic/thumbnails/t.jpg')).toBe(
      '/api/projectPublic/thumbnails/t.jpg'
    );
    expect(getMemberDisplayPublicUrl('/admin/members/display/d.jpg')).toBe(
      '/api/admin/members/display/d.jpg'
    );
    expect(getAvatarImageUrl('userPublic/users/a.jpg')).toBe('/api/userPublic/users/a.jpg');
  });

  it('menormalisasi path legacy dan nama file polos', () => {
    expect(getAvatarImageUrl('/static/uploads/avatars/x.jpg')).toBe('/api/userPublic/avatars/x.jpg');
    expect(getAvatarImageUrl('uploads/avatars/x.jpg')).toBe('/api/userPublic/avatars/x.jpg');
    expect(getAvatarImageUrl('21_abc.jpg')).toBe('/api/userPublic/avatars/21_abc.jpg');
    expect(getProjectThumbnailImageUrl('/static/uploads/thumbnails/t.jpg')).toBe(
      '/api/projectPublic/thumbnails/t.jpg'
    );
  });

  it('membuang query/hash dan meng-encode nama file', () => {
    expect(getAvatarImageUrl('uploads/avatars/x.jpg?v=2#top')).toBe(
      '/api/userPublic/avatars/x.jpg'
    );
    expect(getAvatarImageUrl('foto 1.jpg')).toBe('/api/userPublic/avatars/foto%201.jpg');
  });

  it('inferensi kind dari path menimpa kind default', () => {
    expect(getAvatarImageUrl('uploads/display/x.jpg')).toBe('/api/userPublic/display/x.jpg');
    expect(getProjectThumbnailImageUrl('uploads/previews/p.jpg')).toBe(
      '/api/projectPublic/previews/p.jpg'
    );
  });

  it('keempat helper memakai prefix yang benar', () => {
    expect(getAvatarImageUrl('a.jpg')).toBe('/api/userPublic/avatars/a.jpg');
    expect(getProjectPreviewImageUrl('p.jpg')).toBe('/api/projectPublic/previews/p.jpg');
    expect(getProjectThumbnailImageUrl('t.jpg')).toBe('/api/projectPublic/thumbnails/t.jpg');
    expect(getMemberDisplayPublicUrl('d.jpg')).toBe('/api/userPublic/display/d.jpg');
  });
});
