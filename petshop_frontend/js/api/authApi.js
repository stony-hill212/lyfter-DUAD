import { apiClient } from "./apiClient.js";

export async function registerUser(userData) {
    const response= await apiClient.post("/auth/register", userData);
    return response.data;
}

export async function loginUser(credentials) {
    const response= await apiClient.post("/auth/login", credentials);
    return response.data;
}

export async function getUserProfile(accessToken) {
    const response= await apiClient.get("/auth/profile", {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });
    return response.data;
}