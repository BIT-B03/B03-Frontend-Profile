import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { clearAuthSession, readAuthSession, writeAuthSession } from '../api/authSession';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readAuthSession);

  const login = useCallback(({ token, username, hashedId, role, position }) => {
    writeAuthSession({
      token: token || null,
      username,
      hashedId,
      role,
      position,
    });
    setSession(readAuthSession());
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    window.location.replace('/login');
  }, []);

  const updateUser = useCallback((patch) => {
    if (!patch) return;
    const next = {};
    if ('username' in patch) next.username = patch.username;
    if ('hashedId' in patch) next.hashedId = patch.hashedId;
    if ('role' in patch) next.role = patch.role;
    if ('position' in patch) next.position = patch.position;
    if ('avatarUrl' in patch) next.avatarUrl = patch.avatarUrl;
    writeAuthSession(next);
    setSession(readAuthSession());
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(session.token),
      role: (session.role || '').toLowerCase(),
      user: {
        username: session.username,
        hashedId: session.hashedId,
        role: session.role,
        position: session.position,
        avatarUrl: session.avatarUrl,
      },
      login,
      logout,
      updateUser,
    }),
    [session, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- provider + hook sengaja satu modul (plan P2.2)
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return context;
}
