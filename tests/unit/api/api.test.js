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

function createWindow(pathname = '/dashboard') {
  return {
    location: {
      pathname,
      replace: vi.fn(),
    },
  };
}

async function loadApi({ windowStub, sessionInitial, legacyInitial } = {}) {
  const session = createStorage(sessionInitial);
  const legacy = createStorage(legacyInitial);
  vi.stubGlobal('sessionStorage', session);
  vi.stubGlobal('localStorage', legacy);
  if (windowStub) vi.stubGlobal('window', windowStub);
  vi.resetModules();
  const mod = await import('../../../src/api/api');
  return { API: mod.default, session, legacy };
}

function makeError(status, data = {}) {
  const error = new Error('Request failed');
  error.response = {
    status,
    statusText: 'Error',
    data,
    headers: {},
    config: {},
  };
  return error;
}

function getHeader(headers, name) {
  if (!headers) return undefined;
  if (typeof headers.get === 'function') {
    return headers.get(name) ?? headers.get(name.toLowerCase());
  }
  return headers[name] ?? headers[name.toLowerCase()];
}

const AUTH_KEYS = [
  'auth_access_token',
  'username',
  'hashed_id',
  'role',
  'position',
  'avatar_url',
];

function seedAuth(session, legacy) {
  for (const key of AUTH_KEYS) {
    session.data.set(key, 'x');
    legacy.data.set(key, 'x');
  }
}

describe('API instance', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('request interceptor', () => {
    it('tanpa window tidak memasang Authorization', async () => {
      const { API, session } = await loadApi();
      session.data.set('auth_access_token', 'tok123');
      let captured;

      await API.get('/tes', {
        adapter: async (config) => {
          captured = config;
          return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
        },
      });

      expect(captured).toBeDefined();
      expect(getHeader(captured.headers, 'Authorization')).toBeUndefined();
    });

    it('dengan window dan token memasang Bearer', async () => {
      const { API, session } = await loadApi({ windowStub: createWindow() });
      session.data.set('auth_access_token', 'tok123');
      let captured;

      await API.get('/tes', {
        adapter: async (config) => {
          captured = config;
          return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
        },
      });

      expect(getHeader(captured.headers, 'Authorization')).toBe('Bearer tok123');
    });

    it('dengan window tanpa token tidak memasang Authorization', async () => {
      const { API } = await loadApi({ windowStub: createWindow() });
      let captured;

      await API.get('/tes', {
        adapter: async (config) => {
          captured = config;
          return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
        },
      });

      expect(getHeader(captured.headers, 'Authorization')).toBeUndefined();
    });
  });

  describe('response interceptor', () => {
    it('meneruskan respons sukses', async () => {
      const { API } = await loadApi();

      const response = await API.get('/ok', {
        adapter: async (config) => ({
          data: { ok: true },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        }),
      });

      expect(response.data).toEqual({ ok: true });
    });

    it('error non-401 reject apa adanya tanpa efek samping', async () => {
      const windowStub = createWindow('/dashboard');
      const { API, session, legacy } = await loadApi({ windowStub });
      session.data.set('auth_access_token', 'tok');
      legacy.data.set('auth_access_token', 'tok');
      const error = makeError(500, { message: 'Server error' });
      const adapter = async () => {
        throw error;
      };

      await expect(API.get('/gagal', { adapter })).rejects.toBe(error);

      expect(session.data.get('auth_access_token')).toBe('tok');
      expect(legacy.data.get('auth_access_token')).toBe('tok');
      expect(session.data.has('auth_expired_message')).toBe(false);
      expect(windowStub.location.replace).not.toHaveBeenCalled();
    });

    it('401 menyimpan pesan server, membersihkan sesi, dan redirect ke /login', async () => {
      const windowStub = createWindow('/dashboard');
      const { API, session, legacy } = await loadApi({ windowStub });
      seedAuth(session, legacy);
      const error = makeError(401, { message: 'Sesi habis' });
      const adapter = async () => {
        throw error;
      };

      await expect(API.get('/rahasia', { adapter })).rejects.toBe(error);

      expect(session.data.get('auth_expired_message')).toBe('Sesi habis');
      for (const key of AUTH_KEYS) {
        expect(session.data.has(key)).toBe(false);
        expect(legacy.data.has(key)).toBe(false);
      }
      expect(windowStub.location.replace).toHaveBeenCalledWith('/login');
    });

    it('401 tanpa data.message memakai pesan default', async () => {
      const windowStub = createWindow('/dashboard');
      const { API, session } = await loadApi({ windowStub });
      const error = makeError(401, {});
      const adapter = async () => {
        throw error;
      };

      await expect(API.get('/rahasia', { adapter })).rejects.toBe(error);

      expect(session.data.get('auth_expired_message')).toBe(
        'Sesi Anda mungkin telah berakhir. Silakan login kembali.'
      );
    });

    it('401 di /login tidak redirect tetapi tetap membersihkan sesi', async () => {
      const windowStub = createWindow('/login');
      const { API, session, legacy } = await loadApi({ windowStub });
      seedAuth(session, legacy);
      const error = makeError(401, { message: 'Kredensial salah' });
      const adapter = async () => {
        throw error;
      };

      await expect(API.get('/rahasia', { adapter })).rejects.toBe(error);

      expect(session.data.get('auth_expired_message')).toBe('Kredensial salah');
      for (const key of AUTH_KEYS) {
        expect(session.data.has(key)).toBe(false);
        expect(legacy.data.has(key)).toBe(false);
      }
      expect(windowStub.location.replace).not.toHaveBeenCalled();
    });

    it('401 tanpa window tetap menyimpan pesan dan membersihkan sesi tanpa throw', async () => {
      const { API, session, legacy } = await loadApi();
      seedAuth(session, legacy);
      const error = makeError(401, { message: 'Node 401' });
      const adapter = async () => {
        throw error;
      };

      await expect(API.get('/rahasia', { adapter })).rejects.toBe(error);

      expect(session.data.get('auth_expired_message')).toBe('Node 401');
      for (const key of AUTH_KEYS) {
        expect(session.data.has(key)).toBe(false);
        expect(legacy.data.has(key)).toBe(false);
      }
    });
  });
});
