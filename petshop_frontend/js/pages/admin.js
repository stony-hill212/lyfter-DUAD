import { getProducts, createProduct, updateProduct, deleteProduct } from "../api/productApi.js";
import { getSession, clearSession } from "../services/sessionService.js";

const session= getSession();
if (!session?.access_token || session.role !== "admin") {
    window.location.href= "login.html";
}

const productForm= document.querySelector("#productForm");
const productFormTitle= document.querySelector("#productFormTitle");
const productName= document.querySelector("#productName");
const productDescription= document.querySelector("#productDescription");
const productPrice= document.querySelector("#productPrice");
const productStock= document.querySelector("#productStock");

const saveProductButton= document.querySelector("#saveProductButton");
const cancelEditButton= document.querySelector("#cancelEditButton");
const logoutButton= document.querySelector("#logoutButton");

const productFormMessage= document.querySelector("#productFormMessage"); 
const productsMessage= document.querySelector("#productsMessage");
const productsTableBody= document.querySelector("#productsTableBody");

let products= [];
let editingProductId= null;

function ShowMessage(element, message, type= "error") {
    element.textContent= message;
    element.className= `form-message ${type}`;
    element.hidden= false; 
}

function clearMessage(element) {
    element.textContent= "";
    element.hidden= true;
}

function getErrorMessage(error) {
    return error.response?.data?.message
        || error.response?.data?.error
        || error.message
        || "Something went wrong. Please try again.";
}

function renderProducts() {
    productsTableBody.replaceChildren();
    if (products.length === 0) {
        const row= document.createElement("tr");
        const cell= document.createElement("td");
        cell.colSpan= 6;
        cell.textContent= "No products found."
        row.appendChild(cell);
        productsTableBody.appendChild(row);
        return;
    }
    products.forEach((product)=> {
        const row= document.createElement("tr");
        const idCell= document.createElement("td");
        idCell.textContent= product.id;
        const nameCell= document.createElement("td");
        nameCell.textContent= product.name;
        const descriptionCell= document.createElement("td");
        descriptionCell.textContent= product.description || "No description";
        const priceCell= document.createElement("td");
        priceCell.textContent= Number(product.price).toFixed(2);
        const stockCell= document.createElement("td");
        stockCell.textContent= product.stock;
        const actionsCell= document.createElement("td");
        const editButton= document.createElement("button");
        editButton.type= "button";
        editButton.textContent= "Edit";
        editButton.className= "product-action-button edit-product-button";
        editButton.dataset.action= "edit";
        editButton.dataset.productId= product.id;
        const deleteButton= document.createElement("button");
        deleteButton.type= "button";
        deleteButton.textContent= "Delete";
        deleteButton.className= "product-action-button delete-product-button";
        deleteButton.dataset.action= "delete";
        deleteButton.dataset.productId= product.id;
        actionsCell.append(editButton, deleteButton);
        row.append(
            idCell,
            nameCell,
            descriptionCell,
            priceCell,
            stockCell,
            actionsCell
        );
        productsTableBody.appendChild(row);
    });
}

async function loadProducts() {
    clearMessage(productsMessage);
    productsTableBody.textContent= "Loading products...";
    try {
        products= await getProducts();
        renderProducts();
        return true;
    } catch (error) {
        productsTableBody.replaceChildren();
        ShowMessage(productsMessage, getErrorMessage(error));
        return false;
    }
}

function resetProductForm() {
    productForm.reset();
    editingProductId= null;
    productFormTitle.textContent= "Add a New Product";
    saveProductButton.textContent=  "Add Product";
    cancelEditButton.hidden= true;
    clearMessage(productFormMessage);
}

function startEditing(productId) {
    const product= products.find(
        item=> String(item.id) === String(productId)
    );
    if (!product) {
        ShowMessage(productFormMessage, "product not found.");
        return
    }
    editingProductId= product.id;
    productName.value= product.name;
    productDescription.value= product.description || "";
    productPrice.value= product.price;
    productStock.value= product.stock;
    productFormTitle.textContent= "Edit Product";
    saveProductButton.textContent= "Save Changes";
    cancelEditButton.hidden= false;
    clearMessage(productFormMessage);
    productForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

productForm.addEventListener("submit", async(event)=> {
    event.preventDefault();
    clearMessage(productFormMessage);
    const productData= {
        name: productName.value.trim(),
        description: productDescription.value.trim(),
        price: Number(productPrice.value),
        stock: Number(productStock.value)
    };
    if (
        !productData.name ||
        !Number.isFinite(productData.price) ||
        productData.price <= 0 ||
        !Number.isInteger(productData.stock) ||
        productData.stock < 0
    ) {
        ShowMessage(productFormMessage, "Please enter a valid name, price and stock quantity.");
        return;
    }
    saveProductButton.disabled= true;
    saveProductButton.textContent= "Saving...";
    try {
        if (editingProductId !== null) {
            await updateProduct(editingProductId, productData);
            ShowMessage(
                productFormMessage,
                "Product updated successfully",
                "success"
            );
        } else {
            await createProduct(productData);
            ShowMessage(
                productFormMessage,
                "Product created successfully!",
                "success"
            );
        }
        resetProductForm();
        await loadProducts();
    } catch (error) {
        ShowMessage(productFormMessage, getErrorMessage(error));
    } finally {
        saveProductButton.disabled= false;
        saveProductButton.textContent= editingProductId !== null ? "Save Changed" : "Add Product";
    }
});

productsTableBody.addEventListener("click", async(event) => {
    const button= event.target.closest("button[data-action]");
    if (!button) return;
    const productId= button.dataset.productId;
    if (button.dataset.action === "edit") {
        startEditing(productId);
        return;
    }
    if (button.dataset.action === "delete") {
        const product= products.find(
            item => String(item.id) === String(productId)  
        );
        if (!product) return;
        const confirmed= window.confirm(`Are you sure you want to delete "${product.name}"?`);
        if (!confirmed) return;
        clearMessage(productsMessage);
        button.disabled= true;
        button.textContent= "Deleting...";
        try {
            await deleteProduct(productId);
            if (String(editingProductId)=== String(productId)) {
                resetProductForm();
            }
            const refreshed= await loadProducts();
            if (refreshed) {
                ShowMessage(
                    productsMessage,
                    "Product was deleted successfully.",
                    "success"
                );
            } else {
                ShowMessage(
                    productsMessage,
                    "Product was deleted, but the inventory could not refresh. Please reload the page.",
                    "error"
                );
            }
        } catch (error) {
            ShowMessage(
                productsMessage,
                getErrorMessage(error)
            );
            button.disabled= false;
            button.textContent= "Delete";
        }
    }
});

cancelEditButton.addEventListener("click", ()=> {
    resetProductForm();
});

logoutButton.addEventListener("click", ()=> {
    clearSession();
    window.location.href= "login.html";
});

if (session?.access_token && session.role === "admin") {
    loadProducts();
}