import axios from "axios";
import { clearAuthSession, getAuthToken, setAuthExpiredMessage } from "./authSession";

const API = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || "/api",
});

API.interceptors.request.use((config) => {
    if (typeof window === "undefined") return config;
    const token = getAuthToken();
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
            setAuthExpiredMessage(serverMessage);
            clearAuthSession();

            if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
                window.location.replace("/login");
            }
        }

        return Promise.reject(error);
    }
);

export default API;
