const STORAGE_KEYS = {
  token: 'auth_access_token',
  username: 'username',
  hashedId: 'hashed_id',
  role: 'role',
  position: 'position',
  avatarUrl: 'avatar_url',
};

const EXPIRED_MESSAGE_KEY = 'auth_expired_message';

const storage = () => localStorage;

export const readAuthSession = () => {
  try {
    const store = storage();
    return {
      token: store.getItem(STORAGE_KEYS.token) || null,
      username: store.getItem(STORAGE_KEYS.username) || null,
      hashedId: store.getItem(STORAGE_KEYS.hashedId) || null,
      role: store.getItem(STORAGE_KEYS.role) || null,
      position: store.getItem(STORAGE_KEYS.position) || null,
      avatarUrl: store.getItem(STORAGE_KEYS.avatarUrl) || null,
    };
  } catch {
    return {
      token: null,
      username: null,
      hashedId: null,
      role: null,
      position: null,
      avatarUrl: null,
    };
  }
};

export const writeAuthSession = (patch = {}) => {
  try {
    const store = storage();
    Object.entries(patch).forEach(([field, value]) => {
      const key = STORAGE_KEYS[field];
      if (!key || value === undefined) return;
      if (value === null) {
        store.removeItem(key);
      } else {
        store.setItem(key, String(value));
      }
    });
  } catch {
    // ignore storage errors
  }
};

export const clearAuthSession = () => {
  try {
    const store = storage();
    Object.values(STORAGE_KEYS).forEach((key) => store.removeItem(key));
  } catch {
    // ignore storage errors
  }
};

export const getAuthToken = () => {
  try {
    return storage().getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
};

export const setAuthExpiredMessage = (message) => {
  try {
    sessionStorage.setItem(EXPIRED_MESSAGE_KEY, String(message));
  } catch {
    // ignore storage errors
  }
};
