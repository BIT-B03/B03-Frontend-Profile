import { describe, it, expect } from 'vitest';

import { normalizeStatus, normalizeProject } from '../../../src/utils/projectTransform';

describe('normalizeStatus', () => {
  it('memetakan status progress', () => {
    expect(normalizeStatus('on_progress')).toEqual({ label: 'On Progress', filterKey: 'progress' });
    expect(normalizeStatus('progress')).toEqual({ label: 'On Progress', filterKey: 'progress' });
    expect(normalizeStatus('PROGRESS')).toEqual({ label: 'On Progress', filterKey: 'progress' });
  });

  it('memetakan status complete', () => {
    expect(normalizeStatus('completed')).toEqual({ label: 'Complete', filterKey: 'complete' });
    expect(normalizeStatus('complete')).toEqual({ label: 'Complete', filterKey: 'complete' });
    expect(normalizeStatus('COMPLETE')).toEqual({ label: 'Complete', filterKey: 'complete' });
  });

  it('default mengembalikan raw dan filterKey all', () => {
    expect(normalizeStatus()).toEqual({ label: '', filterKey: 'all' });
    expect(normalizeStatus('unknown')).toEqual({ label: 'unknown', filterKey: 'all' });
  });
});

describe('normalizeProject', () => {
  it('mengisi fallback untuk field yang kosong', () => {
    expect(normalizeProject({ status: 'on_progress' }, 3)).toEqual({
      id: 3,
      id_hash: '',
      title: 'Untitled',
      description: '',
      status: 'On Progress',
      _filterKey: 'progress',
      thumbnail_url: null,
      _thumbnailUrl: null,
      creator: null,
      contributors: [],
    });
  });

  it('memakai hashed_id, memprioritaskan short_description, dan contributors array', () => {
    const contributors = [{ id: 'c1' }];
    const creator = { id: 'u1' };
    const result = normalizeProject(
      {
        hashed_id: 'proj-1',
        title: 'Proyek A',
        short_description: 'Singkat',
        description: 'Panjang',
        status: 'completed',
        creator,
        contributors,
      },
      0
    );

    expect(result.id).toBe('proj-1');
    expect(result.id_hash).toBe('proj-1');
    expect(result.title).toBe('Proyek A');
    expect(result.description).toBe('Singkat');
    expect(result.status).toBe('Complete');
    expect(result._filterKey).toBe('complete');
    expect(result.creator).toBe(creator);
    expect(result.contributors).toBe(contributors);
  });

  it('memakai description bila short_description tidak ada dan contributors non-array jadi []', () => {
    const result = normalizeProject(
      { hashed_id: 'p2', description: 'Deskripsi', contributors: 'bukan-array' },
      0
    );

    expect(result.description).toBe('Deskripsi');
    expect(result.status).toBe('');
    expect(result.contributors).toEqual([]);
  });

  it('memprioritaskan thumbnail dan membangun URL thumbnail default /api', () => {
    const plain = normalizeProject(
      { hashed_id: 'p3', thumbnail: 'thumb.jpg', thumbnail_url: 'lain.jpg' },
      0
    );
    expect(plain.thumbnail_url).toBe('thumb.jpg');
    expect(plain._thumbnailUrl).toBe('/api/projectPublic/thumbnails/thumb.jpg');

    const routed = normalizeProject(
      { hashed_id: 'p4', thumbnail_url: '/projectPublic/thumbnails/routed.jpg' },
      0
    );
    expect(routed.thumbnail_url).toBe('/projectPublic/thumbnails/routed.jpg');
    expect(routed._thumbnailUrl).toBe('/api/projectPublic/thumbnails/routed.jpg');

    const absolute = normalizeProject(
      { hashed_id: 'p5', thumbnail: 'https://cdn.example.com/thumb.jpg' },
      0
    );
    expect(absolute._thumbnailUrl).toBe('https://cdn.example.com/thumb.jpg');
  });
});
