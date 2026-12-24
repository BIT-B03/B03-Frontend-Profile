import { describe, it, expect } from 'vitest';

import { sortMembers } from '../../../src/utils/members';
import membersDefault from '../../../src/utils/members';

const members = [
  { name: 'B', position: 'Member', generation: '2' },
  { name: 'Mentor', position: 'Mentor', generation: '5' },
  { name: 'A', position: 'Member', generation: '1' },
  { name: 'C', position: 'Member', generation: undefined },
  { name: 'D', position: 'Member', generation: 'abc' },
];

describe('sortMembers', () => {
  it('mengembalikan [] untuk input non-array/null/undefined', () => {
    expect(sortMembers(null)).toEqual([]);
    expect(sortMembers(undefined)).toEqual([]);
    expect(sortMembers('bukan-array')).toEqual([]);
    expect(sortMembers({})).toEqual([]);
    expect(sortMembers()).toEqual([]);
  });

  it('menaruh mentor di depan dan mengurutkan generation numerik ascending', () => {
    const result = sortMembers(members);
    expect(result.map((m) => m.name)).toEqual(['Mentor', 'C', 'D', 'A', 'B']);
  });

  it('generationFilter hanya memfilter non-mentor', () => {
    const result = sortMembers(members, { generationFilter: '2' });
    expect(result.map((m) => m.name)).toEqual(['Mentor', 'B']);
  });

  it('excludeMentors membuang mentor', () => {
    const result = sortMembers(members, { excludeMentors: true });
    expect(result.map((m) => m.name)).toEqual(['C', 'D', 'A', 'B']);
  });

  it('tidak memutasi array input', () => {
    const original = [...members];
    sortMembers(members);
    expect(members).toEqual(original);
  });

  it('default export menyediakan sortMembers', () => {
    expect(membersDefault.sortMembers).toBe(sortMembers);
    expect(membersDefault.sortMembers([{ position: 'Mentor', generation: 1 }])).toHaveLength(1);
  });
});
