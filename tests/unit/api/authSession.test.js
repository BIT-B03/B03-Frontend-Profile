import { describe, it, expect, vi, afterEach } from 'vitest';

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: vi.fn((key) => (data.has(key) ? data.get(key) : null)),
    setItem: vi.fn((key, value) => {
      data.set(key, String(value));
    }),
    removeItem: vi.fn((key) => {
      data.delete(key);
    }),
    clear: vi.fn(() => data.clear()),
  };
}

async function loadModule({ sessionInitial, legacyInitial, sessionStorage, localStorage } = {}) {
  const session = sessionStorage || createStorage(sessionInitial);
  const legacy = localStorage || createStorage(legacyInitial);
  vi.stubGlobal('sessionStorage', session);
  vi.stubGlobal('localStorage', legacy);
  vi.resetModules();
  const mod = await import('../../../src/api/authSession');
  return { mod, session, legacy };
}

const AUTH_KEYS = [
  'auth_access_token',
  'username',
  'hashed_id',
  'role',
  'position',
  'avatar_url',
];

describe('authSession', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('writeAuthSession', () => {
    it('memetakan 6 field ke key storage', async () => {
      const { mod, session } = await loadModule();
      mod.writeAuthSession({
        token: 'tok',
        username: 'user',
        hashedId: 'hash',
        role: 'admin',
        position: 'Mentor',
        avatarUrl: '/a.jpg',
      });

      expect(session.data.get('auth_access_token')).toBe('tok');
      expect(session.data.get('username')).toBe('user');
      expect(session.data.get('hashed_id')).toBe('hash');
      expect(session.data.get('role')).toBe('admin');
      expect(session.data.get('position')).toBe('Mentor');
      expect(session.data.get('avatar_url')).toBe('/a.jpg');
    });

    it('melewati key unknown/undefined dan mengubah nilai jadi string', async () => {
      const { mod, session } = await loadModule();
      mod.writeAuthSession({ token: 123, role: false, unknown: 'x', username: undefined });

      expect(session.data.get('auth_access_token')).toBe('123');
      expect(session.data.get('role')).toBe('false');
      expect(session.data.has('username')).toBe(false);
      expect(session.data.has('unknown')).toBe(false);
    });

    it('nilai null memanggil removeItem', async () => {
      const { mod, session } = await loadModule({
        sessionInitial: { auth_access_token: 'tok' },
      });
      mod.writeAuthSession({ token: null });

      expect(session.data.has('auth_access_token')).toBe(false);
      expect(session.removeItem).toHaveBeenCalledWith('auth_access_token');
    });
  });

  describe('readAuthSession', () => {
    it('storage kosong menghasilkan semua null', async () => {
      const { mod } = await loadModule();
      expect(mod.readAuthSession()).toEqual({
        token: null,
        username: null,
        hashedId: null,
        role: null,
        position: null,
        avatarUrl: null,
      });
    });

    it('mengembalikan nilai yang tersimpan', async () => {
      const { mod } = await loadModule({
        sessionInitial: {
          auth_access_token: 'tok',
          username: 'user',
          hashed_id: 'hash',
          role: 'admin',
          position: 'Mentor',
          avatar_url: '/a.jpg',
        },
      });
      expect(mod.readAuthSession()).toEqual({
        token: 'tok',
        username: 'user',
        hashedId: 'hash',
        role: 'admin',
        position: 'Mentor',
        avatarUrl: '/a.jpg',
      });
    });

    it('storage throw menghasilkan semua null', async () => {
      const broken = createStorage();
      broken.getItem.mockImplementation(() => {
        throw new Error('blocked');
      });
      const { mod } = await loadModule({ sessionStorage: broken });
      expect(mod.readAuthSession()).toEqual({
        token: null,
        username: null,
        hashedId: null,
        role: null,
        position: null,
        avatarUrl: null,
      });
    });
  });

  describe('clearAuthSession', () => {
    it('menghapus 6 key di kedua storage tanpa menyentuh key lain', async () => {
      const sessionInitial = Object.fromEntries(AUTH_KEYS.map((key) => [key, 'x']));
      const legacyInitial = Object.fromEntries(AUTH_KEYS.map((key) => [key, 'x']));
      sessionInitial.sidebarCollapsed = 'true';
      legacyInitial.sidebarCollapsed = 'true';

      const { mod, session, legacy } = await loadModule({ sessionInitial, legacyInitial });
      mod.clearAuthSession();

      for (const key of AUTH_KEYS) {
        expect(session.data.has(key)).toBe(false);
        expect(legacy.data.has(key)).toBe(false);
      }
      expect(session.data.get('sidebarCollapsed')).toBe('true');
      expect(legacy.data.get('sidebarCollapsed')).toBe('true');
    });
  });

  describe('getAuthToken dan setAuthExpiredMessage', () => {
    it('mengembalikan token atau null', async () => {
      const { mod } = await loadModule();
      expect(mod.getAuthToken()).toBeNull();

      const loaded = await loadModule({ sessionInitial: { auth_access_token: 'tok' } });
      expect(loaded.mod.getAuthToken()).toBe('tok');
    });

    it('aman saat storage error', async () => {
      const broken = createStorage();
      broken.getItem.mockImplementation(() => {
        throw new Error('blocked');
      });
      broken.setItem.mockImplementation(() => {
        throw new Error('blocked');
      });
      const { mod } = await loadModule({ sessionStorage: broken });

      expect(mod.getAuthToken()).toBeNull();
      expect(() => mod.setAuthExpiredMessage('Sesi habis')).not.toThrow();
    });

    it('menyimpan auth_expired_message sebagai string', async () => {
      const { mod, session } = await loadModule();
      mod.setAuthExpiredMessage(123);
      expect(session.data.get('auth_expired_message')).toBe('123');
    });
  });

  describe('migrateLegacyAuthSession', () => {
    it('memindahkan key legacy localStorage ke sessionStorage saat sesi kosong', async () => {
      const { session, legacy } = await loadModule({
        legacyInitial: {
          auth_access_token: 'legacy-token',
          username: 'legacy-user',
          sidebarCollapsed: 'true',
        },
      });

      expect(session.data.get('auth_access_token')).toBe('legacy-token');
      expect(session.data.get('username')).toBe('legacy-user');
      expect(legacy.data.has('auth_access_token')).toBe(false);
      expect(legacy.data.has('username')).toBe(false);
      expect(legacy.data.get('sidebarCollapsed')).toBe('true');
    });

    it('tidak menimpa sesi yang sudah ada tetapi tetap menghapus legacy', async () => {
      const { session, legacy } = await loadModule({
        sessionInitial: { auth_access_token: 'new-token' },
        legacyInitial: { auth_access_token: 'old-token', role: 'admin' },
      });

      expect(session.data.get('auth_access_token')).toBe('new-token');
      expect(session.data.get('role')).toBe('admin');
      expect(legacy.data.has('auth_access_token')).toBe(false);
      expect(legacy.data.has('role')).toBe(false);
    });
  });
});
