import { apiClient } from "./apiClient.js";
import { getSession } from "../services/sessionService.js";

function getAuthConfig() {
    const session= getSession();
    return {
        headers: {
            Authorization: `Bearer ${session.access_token}`
        }
    };
}

export async function getAddresses() {
    const response= await apiClient.get("/addresses/", getAuthConfig());
    return response.data;
}

export async function createAddress(addressData) {
    const response= await apiClient.post("/addresses/", addressData, getAuthConfig());
    return response.data;
}