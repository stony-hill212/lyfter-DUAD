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

export async function checkoutPurchase(checkoutData) {
    const response= await apiClient.post("/purchases/checkout", checkoutData, getAuthConfig());
    return response.data;
}