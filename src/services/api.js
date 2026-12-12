import axios from "axios";
import { Capacitor } from "@capacitor/core";

// API Configuration
const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    (Capacitor.isNativePlatform()
        ? "http://10.0.2.2:8080/api"
        : "http://localhost:8080/api"
    );

// Main API instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Separate API instance for refreshing tokens
const refreshApi = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Identify public authentication endpoints
function isPublicAuthRequest(url = "") {
    const cleanUrl = url.split("?")[0];
    return cleanUrl.startsWith("/auth/");
}

// Attach access token only to protected requests
api.interceptors.request.use((config) => {

    if (isPublicAuthRequest(config.url)) {
        delete config.headers.Authorization;
        return config;
    }

    const token = localStorage.getItem("token");

    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Shared refresh request
let refreshPromise = null;

// Handle expired access tokens
api.interceptors.response.use(

    (response) => response,

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            !originalRequest
        ) {
            return Promise.reject(error);
        }

        // Never refresh public authentication requests
        if (isPublicAuthRequest(originalRequest.url)) {
            return Promise.reject(error);
        }

        // Prevent infinite retry
        if (originalRequest._retry) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const refreshToken = localStorage.getItem("refreshToken");

        if (!refreshToken) {
            clearSession();
            return Promise.reject(error);
        }

        try {

            // Create one refresh request for simultaneous 401 errors
            if (!refreshPromise) {

                refreshPromise = refreshApi.post(
                    "/auth/refresh",
                    { refreshToken }
                )
                .then((response) => {

                    const newAccessToken =
                        response.data.accessToken;

                    const newRefreshToken =
                        response.data.refreshToken;

                    if (!newAccessToken || !newRefreshToken) {
                        throw new Error("Invalid refresh response.");
                    }

                    localStorage.setItem("token", newAccessToken);
                    localStorage.setItem("refreshToken", newRefreshToken);

                    return newAccessToken;

                })
                .finally(() => {
                    refreshPromise = null;
                });
            }

            const newAccessToken = await refreshPromise;

            // Retry original request with new access token
            originalRequest.headers = originalRequest.headers || {};

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return api(originalRequest);

        } catch (refreshError) {

            clearSession();

            return Promise.reject(refreshError);
        }
    }
);

// Clear invalid session
function clearSession() {

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("student");

    if (window.location.pathname !== "/login") {
        window.location.href = "/login";
    }
}

export default api;