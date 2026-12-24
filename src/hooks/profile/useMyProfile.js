import { useCallback, useEffect, useState } from 'react';
import { GetMyProfile } from '../../api/user';
import { useAuth } from '../../context/AuthContext';

const resolveProfilePayload = (payload) => {
  if (!payload) return null;
  if (payload.data) return payload.data;
  return payload;
};

export default function useMyProfile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await GetMyProfile();
      const data = resolveProfilePayload(resp);
      setProfile(data);
      updateUser({ avatarUrl: data?.avatar_url || null });
      return data;
    } catch (err) {
      console.error(err);
      setError('Gagal memuat profil.');
      return null;
    } finally {
      setLoading(false);
    }
  }, [updateUser]);

  useEffect(() => {
    let isMounted = true;

    const run = async () => {
      const data = await fetchProfile();
      if (!isMounted) return;
      setProfile(data);
    };

    run();

    return () => {
      isMounted = false;
    };
  }, [fetchProfile]);

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
  };
}
