import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GetMyStatistics } from '../../api/user';
import { toErrorPageState } from '../../utils/errorState';
import { useAuth } from '../../context/AuthContext';

export default function useDashboardData() {
  const { role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [statsPayload, setStatsPayload] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const stats = useMemo(() => statsPayload?.data || null, [statsPayload]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        setLoading(true);
        if (role === 'superuser') {
          if (!cancelled) setStatsPayload(null);
          return;
        }
        const res = await GetMyStatistics();
        if (!cancelled) setStatsPayload(res);
      } catch (err) {
        if (cancelled) return;

        const status = err?.response?.status;
        if (status === 403) {
          if (!cancelled) setStatsPayload(null);
          return;
        }
        navigate('/error', {
          replace: true,
          state: toErrorPageState(err, {
            context: 'Dashboard statistik',
            from: location,
            status,
          }),
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [role, location, navigate]);

  return { loading, stats };
}
