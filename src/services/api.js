
import axios from "axios";
import { Capacitor } from "@capacitor/core";

// API URL configuration
const RAW_API_URL =
    import.meta.env.VITE_API_URL ||
    (Capacitor.isNativePlatform()
        ? "http://10.0.2.2:8080"
        : "http://localhost:8080"
    );

// Ensure the URL always ends with /api
const API_BASE_URL =
    RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/, "") + "/api";

console.log("API BASE URL:", API_BASE_URL);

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

// Identify authentication endpoints
function isAuthEndpoint(url = "") {
    return (
        url.includes("/auth/register") ||
        url.includes("/auth/login") ||
        url.includes("/auth/refresh")
    );
}

// Attach access token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle expired access tokens
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((promise) => {
        if (error) {
            promise.reject(error);
        } else {
            promise.resolve(token);
        }
    });

    failedQueue = [];
};

// Response interceptor
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !isAuthEndpoint(originalRequest.url || "")
        ) {
            originalRequest._retry = true;

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((token) => {
                    originalRequest.headers.Authorization =
                        `Bearer ${token}`;

                    return api(originalRequest);
                });
            }

            isRefreshing = true;

            try {
                const refreshToken =
                    localStorage.getItem("refreshToken");

                if (!refreshToken) {
                    throw new Error("Refresh token not found");
                }

                // Use the configured production API URL
                const response = await refreshApi.post(
                    "/auth/refresh",
                    { refreshToken }
                );

                const newAccessToken = response.data.accessToken;
                const newRefreshToken = response.data.refreshToken;

                localStorage.setItem("token", newAccessToken);
                localStorage.setItem("refreshToken", newRefreshToken);

                processQueue(null, newAccessToken);

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`;

                return api(originalRequest);

            } catch (refreshError) {
                processQueue(refreshError, null);

                localStorage.removeItem("token");
                localStorage.removeItem("refreshToken");
                localStorage.removeItem("student");

                window.location.href = "/login";

                return Promise.reject(refreshError);

            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;
