import { describe, it, expect } from 'vitest';

import { getProjectStatusMeta, getProjectStatusLabel } from '../../../src/utils/projectStatus';

const unusedForCiRed = 1;

const progressMeta = {
  label: 'On Progress',
  tone: 'progress',
  badgeClass: 'bg-red-500 text-pure-white',
  isProgress: true,
};

const completeMeta = {
  label: 'Complete',
  tone: 'complete',
  badgeClass: 'bg-green-500 text-pure-white',
  isProgress: false,
};

describe('getProjectStatusMeta', () => {
  it('mengenali keyword progress (case/trim/substring)', () => {
    expect(getProjectStatusMeta('on_progress')).toEqual(progressMeta);
    expect(getProjectStatusMeta('progress')).toEqual(progressMeta);
    expect(getProjectStatusMeta('ON_PROGRESS')).toEqual(progressMeta);
    expect(getProjectStatusMeta('  running  ')).toEqual(progressMeta);
    expect(getProjectStatusMeta('sedang progress')).toEqual(progressMeta);
  });

  it('mengenali keyword complete', () => {
    expect(getProjectStatusMeta('complete')).toEqual(completeMeta);
    expect(getProjectStatusMeta('completed')).toEqual(completeMeta);
    expect(getProjectStatusMeta('done')).toEqual(completeMeta);
    expect(getProjectStatusMeta('finish')).toEqual(completeMeta);
  });

  it('string unknown memakai label raw dengan tone unknown', () => {
    expect(getProjectStatusMeta('pending')).toEqual({
      label: 'pending',
      tone: 'unknown',
      badgeClass: 'bg-gray-500 text-pure-white',
      isProgress: false,
    });
  });

  it('nilai kosong menghasilkan Unknown', () => {
    for (const value of [null, undefined, '', 0, false]) {
      expect(getProjectStatusMeta(value)).toEqual({
        label: 'Unknown',
        tone: 'unknown',
        badgeClass: 'bg-gray-500 text-pure-white',
        isProgress: false,
      });
    }
  });

  it('membaca status dari objek', () => {
    expect(getProjectStatusMeta({ status: 'completed' })).toEqual(completeMeta);
    expect(getProjectStatusMeta({ state: 'on_progress' })).toEqual(progressMeta);
    expect(getProjectStatusMeta({ project_status: 'done' })).toEqual(completeMeta);
    expect(getProjectStatusMeta({ value: 'progress' })).toEqual(progressMeta);
    expect(getProjectStatusMeta({ name: 'complete' })).toEqual(completeMeta);
    expect(getProjectStatusMeta({})).toEqual({
      label: 'Unknown',
      tone: 'unknown',
      badgeClass: 'bg-gray-500 text-pure-white',
      isProgress: false,
    });
  });

  it('memakai toString() objek bila ada', () => {
    const status = {
      toString() {
        return 'completed';
      },
    };
    expect(getProjectStatusMeta(status)).toEqual(completeMeta);
  });
});

describe('getProjectStatusLabel', () => {
  it('mengembalikan label dari meta', () => {
    expect(getProjectStatusLabel('on_progress')).toBe('On Progress');
    expect(getProjectStatusLabel('')).toBe('Unknown');
    expect(getProjectStatusLabel('pending')).toBe('pending');
  });
});
