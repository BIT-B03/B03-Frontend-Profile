import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || "/api",
});

API.interceptors.request.use((config) => {
    if (typeof window === "undefined") return config;
    const token = localStorage.getItem("auth_access_token");
    if (token) {
        config.headers = {
            ...config.headers,
            Authorization: `Bearer ${token}`,
        };
    }
    return config;
});

API.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;

        if (status === 401) {
            const serverMessage =
                error?.response?.data?.message ||
                'Sesi Anda mungkin telah berakhir. Silakan login kembali.';
            try {
                sessionStorage.setItem('auth_expired_message', String(serverMessage));
            } catch {
                // ignore storage errors
            }
            localStorage.removeItem("auth_access_token");
            localStorage.removeItem("username");
            localStorage.removeItem("hashed_id");
            localStorage.removeItem("position");
            localStorage.removeItem("role");
            localStorage.removeItem("avatar_url");

            if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
                window.location.replace("/login");
            }
        }

        return Promise.reject(error);
    }
);

export default API;
