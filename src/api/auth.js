import API from './api';
import { MapAuthError } from './AuthErrorHandler';

export const Login = async (payload) => {
    // payload: { username, password }
    try {
        const response = await API.post("/auth/login", payload);
        return response.data;
    } catch (error) {
        throw MapAuthError(error, "Login");
    }
};

export const Register = async (formData) => {
    try {
        const response = await API.post("/auth/register", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    } catch (error) {
        throw MapAuthError(error, "Register");
    }
};

export const ForgotPassword = async (email) => {
    try {
        const response = await API.post("/auth/forgot-password", { email });
        return response.data; // anti-enumeration: backend always returns generic 200 except rate limit
    } catch (error) {
        throw MapAuthError(error, "ForgotPassword");
    }
};

export const VerifyResetToken = async (token) => {
    try {
        const response = await API.get(`/auth/verify-reset-token`, { params: { token } });
        return response.data;
    } catch (error) {
        throw MapAuthError(error, "VerifyResetToken");
    }
};

export const ResetPassword = async ({ token, new_password }) => {
    try {
        const response = await API.post("/auth/reset-password", { token, new_password });
        return response.data;
    } catch (error) {
        throw MapAuthError(error, "ResetPassword");
    }
};
