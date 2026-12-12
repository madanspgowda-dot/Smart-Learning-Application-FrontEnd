import axios from "axios";
import { Capacitor } from "@capacitor/core";

const RAW_API_URL =
    import.meta.env.VITE_API_URL ||
    (Capacitor.isNativePlatform()
        ? "http://10.0.2.2:8080"
        : "http://localhost:8080"
    );

const API_BASE_URL = `${RAW_API_URL.replace(/\/+$/, "")}`
    .replace(/\/api$/, "") + "/api";

console.log("API BASE URL:", API_BASE_URL);

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

const refreshApi = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});