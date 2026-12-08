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

export async function getProducts() {
    const response= await apiClient.get("/products/", getAuthConfig());
    return response.data;
}

export async function getProduct(productId) {
    const response= await apiClient.get(
        `/products/${productId}`,
        getAuthConfig()
    );
    return response.data;
}

export async function createProduct(productData) {
    const response= await apiClient.post(
        "/products/",
        productData,
        getAuthConfig()
    );
    return response.data;
}

export async function updateProduct(productId, productData) {
    const response= await apiClient.put(
        `/products/${productId}`,
        productData,
        getAuthConfig()
    );
    return response.data;
}

export async function deleteProduct(productId) {
    const response= await apiClient.delete(`/products/${productId}`, getAuthConfig());
    return response.data;
}
