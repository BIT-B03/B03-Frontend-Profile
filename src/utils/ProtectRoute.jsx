import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { toErrorPageState } from './errorState';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
    const location = useLocation();
    const { isAuthenticated, role } = useAuth();

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/error"
                replace
                state={toErrorPageState(null, {
                    context: 'ProtectedRoute',
                    status: 401,
                    code: 'UNAUTHORIZED',
                    title: 'Perlu login',
                    message: 'Silakan login untuk mengakses halaman ini',
                    from: {
                        pathname: location?.pathname || '',
                        search: location?.search || '',
                        hash: location?.hash || '',
                    },
                    primaryCta: { label: 'Login', to: '/login', replace: true },
                    allowGoBack: true,
                })}
            />
        );
    }

    if (Array.isArray(roles) && roles.length > 0 && !roles.includes(role)) {
        return (
            <Navigate
                to="/error"
                replace
                state={toErrorPageState(null, {
                    status: 403,
                    code: 'FORBIDDEN',
                    context: 'RoleGuard',
                    title: 'Akses ditolak',
                    message: 'Anda tidak memiliki izin untuk mengakses halaman ini.',
                    from: location,
                    primaryCta: { label: 'Ke Dashboard', to: '/dashboard', replace: true },
                    allowGoBack: true,
                })}
            />
        );
    }

    return children;
};

export default ProtectedRoute;
