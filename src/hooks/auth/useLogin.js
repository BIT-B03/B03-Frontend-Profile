import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Login } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

export default function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const stateMessage = location?.state?.message;
    let storedMessage = '';
    try {
      storedMessage = sessionStorage.getItem('auth_expired_message') || '';
      if (storedMessage) sessionStorage.removeItem('auth_expired_message');
    } catch {
      // ignore storage errors
    }

    const nextMessage = stateMessage || storedMessage;
    if (nextMessage) {
      setErrorMessage(String(nextMessage));
    }
  }, [location?.state]);

  const validate = () => {
    if (!username.trim()) return 'Username wajib diisi.';
    if (!password) return 'Password wajib diisi.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const msg = validate();
    if (msg) {
      setErrorMessage(msg);
      return;
    }

    try {
      setSubmitting(true);
      const res = await Login({ username: username.trim(), password });

      const token = res?.access_token;
      const role = res?.role;
      const position = res?.position;
      const loginUsername = res?.data?.username ?? res?.username ?? username.trim();
      const loginHashedId = res?.data?.hashed_id ?? res?.hashed_id ?? null;
      if (token) {
        login({
          token,
          username: loginUsername,
          hashedId: loginHashedId,
          role,
          position,
        });
      }

      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err?.message || 'Gagal login.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    username,
    setUsername,
    password,
    setPassword,
    submitting,
    errorMessage,
    handleSubmit,
  };
}
