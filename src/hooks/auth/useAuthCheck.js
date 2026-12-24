import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Hook untuk mengecek dan redirect jika user sudah login
 * Gunakan di halaman login/register untuk redirect user yang sudah authenticated
 */
export default function useAuthCheck(redirectTo = '/dashboard') {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);
}
