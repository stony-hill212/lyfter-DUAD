import axios from "https://cdn.jsdelivr.net/npm/axios@1.7.9/+esm";

const API_BASE_URL= "http://127.0.0.1:5000";

export const apiClient= axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 10000
});