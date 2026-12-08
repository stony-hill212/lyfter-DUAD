import { apiClient } from "./apiClient.js";
import { getSession } from "../services/sessionService.js";

function getAuthConfig() {
    const session= getSession();
    if (!session?.access_token) {
        throw new Error("Your session has expired. Please log in again.");
    }
    return {
        headers: {
            Authorization: `Bearer ${session.access_token}`
        }
    };
}

export async function getCart() {
    const response= await apiClient.get("/cart/", getAuthConfig());
    return response.data;
}

export async function addToCart(productId, quantity= 1) {
    const response= await apiClient.post(
        "/cart/add",
        {
            product_id: productId,
            quantity
        },
        getAuthConfig()
    );
    return response.data;
}

export async function updateCartQuantity(productId, quantity) {
    const response= await apiClient.put(
        "/cart/update",
        {
            product_id: productId,
            quantity
        },
        getAuthConfig()
    );
    return response.data;
}

export async function removeFromCart(productId) {
    const response= await apiClient.delete(
        `/cart/remove/${productId}`,
        getAuthConfig()
    );
    return response.data;
}