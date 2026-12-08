import { getProducts } from "../api/productApi.js";
import { getCart,addToCart,updateCartQuantity,removeFromCart } from "../api/cartApi.js";
import { getSession,clearSession } from "../services/sessionService.js";

const productGrid= document.querySelector("#productGrid");
const productMessage= document.querySelector("#productMessage");
const catalogSearch= document.querySelector("#catalogSearch");
const productSearchInput= document.querySelector("#productSearch");
const clearProductSearchButton= document.querySelector("#clearProductSearch");
const refreshProductsButton= document.querySelector("#refreshProducts");
const cartItems= document.querySelector("#cartItems");
const cartMessage= document.querySelector("#cartMessage");
const cartTotal= document.querySelector("#cartTotal");
const logoutButton= document.querySelector("#logoutButton");
const checkoutButton= document.querySelector("#checkout-button");

const catalogPagination= document.querySelector("#catalogPagination");
const previousPageButton= document.querySelector("#previousPage");
const nextPageButton= document.querySelector("#nextPage");
const pageIndicator= document.querySelector("#pageIndicator");

const productHeading= document.querySelector("#productHeading");
const showAllProductsButton= document.querySelector("#showAllProducts");
const dogBanners= document.querySelector(".dog-banners");
const productDetails= document.querySelector("#productDetails");
const backToProductsButton= document.querySelector("#backToProducts");
const detailsTitle= document.querySelector("#detailsTitle");
const detailsDescription= document.querySelector("#detailsDescription");
const detailsPrice= document.querySelector("#detailsPrice");
const detailsStock= document.querySelector("#detailsStock");
const detailsMainImage= document.querySelector("#detailsMainImage");
const productThumbnails= document.querySelector("#productThumbnails");
const detailsAddToCartButton= document.querySelector("#detailsAddToCart");
const previousProductButton= document.querySelector("#previousProduct");
const nextProductButton= document.querySelector("#nextProduct");
const previousImageButton= document.querySelector("#previousImage");
const nextImageButton= document.querySelector("#nextImage");

let products= [];
let cart= null;

let currentPage= 1;
const productsPerPage= 6;

let visibleProducts= [];
let activeDogFilter= null;

let selectedProductsIndex= 0;
let selectedImageIndex= 0;

const dogFavorites= {
    skip: [3, 10, 12, 16],
    mika: [5, 11, 14, 22, 28],
    carlos: [1, 6, 8, 9, 15, 27]
};

const currencyFormatter= new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC"
});

async function initializeDashboard() {
    const session= getSession();
    if (!session?.access_token) {
        window.location.replace("login.html");
        return;
    }
    await Promise.all([
        loadProducts(),
        loadCart()
    ]);
}

function getProductImagePath(productId, imageNumber= 1) {
    return `assets/images/products/product-${productId}-${imageNumber}.jpg`;
}

function openProductDetails(productId) {
    const productIndex= visibleProducts.findIndex(product=>
        Number(product.id)=== Number(productId)
    );
    if (productIndex=== -1) {
        return;
    }
    selectedProductsIndex= productIndex;
    selectedImageIndex= 0;
    renderProductDetails();
    productGrid.hidden= true;
    catalogSearch.hidden= true;
    catalogPagination.hidden= true;
    productHeading.hidden= true;
    dogBanners.hidden= true;
    showAllProductsButton.hidden= true;
    productDetails.hidden= false;
    productDetails.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function renderProductDetails() {
    const product= visibleProducts[selectedProductsIndex];
    if (!product) {
        return;
    }
    detailsTitle.textContent= product.name;
    detailsDescription.textContent= product.description;
    detailsPrice.textContent= formatPrice(product.price);
    const stock= Number(product.stock);
    detailsStock.textContent= stock > 0
        ? `${stock} available`
        : "Out of stock";
    detailsAddToCartButton.dataset.productId= product.id;
    detailsAddToCartButton.disabled= stock<= 0;
    detailsAddToCartButton.textContent= stock> 0
        ? "Add to cart"
        : "Out of stock";
    renderProductsGallery(product);
}

function renderProductsGallery(product) {
    const imagePath= getProductImagePath(product.id, selectedImageIndex+ 1);
    detailsMainImage.src= imagePath;
    detailsMainImage.alt= `${product.name} - Image ${selectedImageIndex+ 1}`;
    productThumbnails.replaceChildren();
    for (let i= 0; i < 3; i++) {
        const thumbnail= createElement("button", "product-thumbnail");
        thumbnail.type= "button";
        thumbnail.dataset.action= "select-image";
        thumbnail.dataset.imageIndex= i;
        const image= createElement("img");
        image.src= getProductImagePath(product.id, i + 1);
        image.alt= `${product.name} - View ${i + 1}`;
        image.loading= "lazy"
        thumbnail.append(image);
        if (i==selectedImageIndex) {
            thumbnail.classList.add("active");
        }
        productThumbnails.append(thumbnail);
    }
}

function changeProduct(direction) {
    if (visibleProducts.length=== 0) {
        return;
    }
    selectedProductsIndex =
        (selectedProductsIndex + direction + visibleProducts.length)% visibleProducts.length;
    selectedImageIndex = 0;
    renderProductDetails();
}

function changeProductImage(direction) {
    selectedImageIndex = (selectedImageIndex + direction + 3) % 3;
    renderProductDetails();
}

function formatPrice(amount) {
    return currencyFormatter.format(Number(amount) || 0);
}

function showMessage(element, message, type= "error") {
    element.textContent= message;
    element.className= `form-message ${type}`;
    element.hidden= false;
}

function clearMessage(element) {
    element.textContent= "";
    element.hidden= true;
}

function filterProductsByDog(dog) {
    if (!dogFavorites[dog]) {
        return;
    }
    activeDogFilter= dog;
    updateVisibleProducts();
}

function updateVisibleProducts() {
    const favoriteIds= activeDogFilter
        ? dogFavorites[activeDogFilter]
        : null;
    const searchTerm= productSearchInput.value.trim().toLocaleLowerCase();
    visibleProducts= products.filter(product=> {
        const matchesDog= !favoriteIds ||
            favoriteIds.includes(Number(product.id));
        const searchableText= `
            ${product.name ?? ""}
            ${product.description ?? ""}
        `.toLocaleLowerCase();
        const matchesSearch= searchableText.includes(searchTerm);
        return matchesDog && matchesSearch;
    });
    currentPage= 1;
    const dogName= activeDogFilter
        ? activeDogFilter.charAt(0).toUpperCase() + activeDogFilter.slice(1)
        : null;
    productHeading.textContent= dogName
        ? `${dogName}'s favorites`
        : "Shop the essentials";
    showAllProductsButton.hidden= !activeDogFilter;
    renderProducts();
}

function handleUnauthorized(error) {
    if (error.response?.status=== 401) {
        clearSession();
        window.location.replace("login.html");
        return true;
    }
    return false;
}
function getErrorMessage(error, fallback) {
    if (error.response?.data) {
        const data= error.response.data;
        if (typeof data=== "string" && data.trim()) {
            return data;
        }
        if (data.message) {
            return data.message;
        }
        if (data.error) {
            return data.error;
        }
    }
    if (error.message && !error.response) {
        return error.message;
    }
    return fallback;
}

function createElement(tag, className, text) {
    const element= document.createElement(tag);
    if (className) {
        element.className= className;
    }
    if (text !==undefined) {
        element.textContent= text;
    }
    return element;
}

function createProductCard(product) {
    const article= createElement("article", "product-card");
    const artwork= createElement("button", "product-art");
    artwork.type= "button";
    artwork.dataset.action= "details";
    artwork.dataset.productId= product.id;
    artwork.setAttribute("aria-label", `View ${product.name} details`);
    const productImage= createElement("img", "product-card-image");
    productImage.src= getProductImagePath(product.id);
    productImage.alt= product.name;
    productImage.loading= "lazy";
    artwork.append(productImage);
    const title= createElement("h3");
    title.textContent= product.name || "Product";
    const description= createElement("p", "product-description");
    description.textContent= product.description || "A little something for your pet.";
    const price= createElement("p", "product-price");
    price.textContent= formatPrice(product.price);
    const stock= createElement("p", "product-stock");
    const outOfStock= Number(product.stock)<=0;
    stock.textContent= outOfStock
        ? "Out of stock"
        : `${Number(product.stock)} available`;
    const button= createElement("button", "button button-primary");
    button.type= "button";
    button.dataset.action= "add";
    button.dataset.productId= Number(product.id);
    button.disabled= outOfStock;
    button.textContent= outOfStock
        ? "Out of stock"
        : "Add to cart";
    article.append(
        artwork,
        title,
        description,
        price,
        stock,
        button
    );
    return article;
}

function renderProducts() {
    productGrid.replaceChildren();
    if (visibleProducts.length=== 0) {
        const searchTerm= productSearchInput.value.trim();
        const dogName= activeDogFilter
            ? activeDogFilter.charAt(0).toUpperCase() + activeDogFilter.slice(1)
            : null;
        let emptyMessage;
        if (searchTerm && dogName) {
            emptyMessage= `No ${dogName}'s favorites match "${searchTerm}. Try another search.`;
        } else if (searchTerm) {
            emptyMessage= `No products match "${searchTerm}. Try another search.`;
        } else if (dogName) {
            emptyMessage= `No ${dogName}'s favorite products available right now.`;
        } else {
            emptyMessage= "No products are available right now. Please check back soon.";
        }
        const emptyState= createElement(
            "div",
            "empty-state",
            emptyMessage
        );
        productGrid.appendChild(emptyState);
        catalogPagination.hidden= true;
        return;
    }
    const totalPages= Math.ceil(visibleProducts.length / productsPerPage);
    currentPage= Math.min(currentPage, totalPages);
    const startIndex= (currentPage - 1) * productsPerPage;
    const endIndex= startIndex + productsPerPage;
    const currentProducts= visibleProducts.slice(startIndex, endIndex);
    currentProducts.forEach(product=> {
        const productCard= createProductCard(product);
        productGrid.appendChild(productCard);
    });
    catalogPagination.hidden= totalPages<= 1;
    pageIndicator.textContent= `Page ${currentPage} of ${totalPages}`;
    previousPageButton.disabled= currentPage === 1;
    nextPageButton.disabled= currentPage === totalPages;
}

async function loadProducts() {
    clearMessage(productMessage);
    const loadingMessage= createElement(
        "p",
        "empty-state",
        "Loading products..."
    );
    productGrid.replaceChildren(loadingMessage);
    refreshProductsButton.disabled= true;
    try {
        products= await getProducts();
        updateVisibleProducts();
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        showMessage(
            productMessage,
            getErrorMessage(
                error,
                "Unable to load products. Please try again."
            )
        );
        const errorMessage= createElement(
            "p",
            "empty-state",
            "We couldn't load the catalog. Try refreshing our products."
        );
        productGrid.replaceChildren(errorMessage);
    } finally {refreshProductsButton.disabled= false;}
}

function createCartItem(item) {
    const article= createElement("article", "cart-item");
    const product= item.product ?? {};
    const quantity= Number(item.quantity);
    const subtotal= Number(item.subtotal) || 0;
    const productInfo= createElement("div");
    const title= createElement("h3");
    title.textContent= product.name ||"Product";
    const price= createElement("p");
    price.textContent= `${formatPrice(product.price)} each`;
    productInfo.append(title, price);
    const itemSubtotal= createElement("strong");
    itemSubtotal.textContent= formatPrice(subtotal);
    const actions= createElement("div", "cart-item-actions");
    const label= createElement("label");
    const labelText= createElement(
        "span",
        "visually-hidden",
        `Quantity for ${product.name || "product"}`
    );
    const quantityInput= createElement("input", "quantity-input");
    quantityInput.type= "number";
    quantityInput.min= "1";
    quantityInput.max= String(Math.max(1, Number(product.stock || 0)+ quantity));
    quantityInput.value= String(quantity);
    quantityInput.dataset.action= "quantity";
    quantityInput.dataset.productId= Number(item.product_id);
    label.append(labelText, quantityInput);
    const removeButton= createElement("button", "remove-item", "Remove");
    removeButton.type= "button";
    removeButton.dataset.action= "remove";
    removeButton.dataset.productId= Number(item.product_id);
    actions.append(label, removeButton);
    article.append(
        productInfo,
        itemSubtotal,
        actions
    );
    return article;
}


function renderCart() {
    cartItems.replaceChildren();
    const items= cart?.items ?? [];
    if (items.length=== 0) {
        const emptyState= createElement(
            "div",
            "empty-state",
            "Your cart is empty. Find something your pet will love!"
        );
        cartItems.appendChild(emptyState);
        cartTotal.textContent= formatPrice(0);
        checkoutButton.disabled= true;
        return;
    }
    items.forEach((item)=> {
        const cartItem= createCartItem(item);
        cartItems.appendChild(cartItem);
    });
    const total= items.reduce((sum, item)=> {
        return sum + (Number(item.subtotal) || 0);
    }, 0);
    cartTotal.textContent= formatPrice(total);
    checkoutButton.disabled= false;
}

async function loadCart() {
    clearMessage(cartMessage);
    const loadingMessage= createElement(
        "p",
        "empty-state",
        "Loading your cart..."
    );
    cartItems.replaceChildren(loadingMessage);
    try {
        cart= await getCart();
        renderCart();
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        showMessage(
            cartMessage,
            getErrorMessage(
                error,
                "Unable to load your cart."
            )
        );
        const errorMessage= createElement(
            "p",
            "empty-state",
            "We couldn't load your cart. Please try again."
        );
        cartItems.replaceChildren(errorMessage);
        checkoutButton.disabled= true;
    }
}

async function handleAddToCart(productId, button) {
    clearMessage(cartMessage);
    button.disabled= true;
    button.textContent= "Adding...";
    try {
        cart= await addToCart(productId, 1);
        renderCart();
        showMessage(
            cartMessage,
            "Products added to your cart.",
            "success"
        );
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        showMessage(
            cartMessage,
            getErrorMessage(
                error,
                "Unable to add this product."
            )
        );
    } finally {
        button.disabled= false;
        button.textContent= "Add to cart";
    }
}

async function handleQuantityChange(input) {
    const productId= Number(input.dataset.productId);
    const quantity= Number(input.value);
    if (!Number.isInteger(quantity) || quantity< 1) {
        showMessage(
            cartMessage,
            "Quantity must be greater than zero."
        );
        await loadCart();
        return;
    }
    input.disabled= true;
    clearMessage(cartMessage);
    try {
        cart= await updateCartQuantity(productId, quantity);
        renderCart();
        showMessage(
            cartMessage,
            "Cart quantity updated.",
            "success"
        );
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        showMessage(
            cartMessage,
            getErrorMessage(
                error,
                "Unable to update the quantity."
            )
        );
        await loadCart();
    }
}

async function handleRemoveFromCart(productId, button) {
    button.disabled= true;
    clearMessage(cartMessage);
    try {
        await removeFromCart(productId);
        await loadCart();
        showMessage(
            cartMessage,
            "Product removed from your cart.",
            "success"
        );
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        showMessage(
            cartMessage,
            getErrorMessage(
                error,
                "Unable to remove this product."
            )
        );
    }
}

productGrid.addEventListener("click", async(event)=> {
    const detailsButton= event.target.closest('[data-action="details"]');
    if (detailsButton) {
        openProductDetails(detailsButton.dataset.productId);
        return;
    }
    const addButton= event.target.closest('[data-action="add"]');
    if (!addButton || addButton.disabled) {
        return;
    }
    const productId= Number(addButton.dataset.productId);
    if (!Number.isInteger(productId) || productId <1) {
        showMessage(productMessage, "Invalid product ID.");
        return;
    }
    await handleAddToCart(productId, addButton);
});

previousPageButton.addEventListener("click",()=> {
    if (currentPage > 1) {
        currentPage--;
        renderProducts();
    }
});

nextPageButton.addEventListener("click", ()=> {
    const totalPages= Math.ceil(visibleProducts.length / productsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderProducts();
    }
});

backToProductsButton.addEventListener("click", ()=> {
    productDetails.hidden= true;
    productGrid.hidden= false;
    productHeading.hidden= false;
    dogBanners.hidden= false;
    catalogSearch.hidden= false;
    showAllProductsButton.hidden= !activeDogFilter;
    renderProducts();
    productGrid.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

checkoutButton.addEventListener("click", ()=> {
    window.location.href= "checkout.html";
});

previousProductButton.addEventListener("click", ()=> {
    changeProduct(-1);
});

nextProductButton.addEventListener("click", ()=> {
    changeProduct(1);
});

previousImageButton.addEventListener("click", ()=> {
    changeProductImage(-1);
});

nextImageButton.addEventListener("click", ()=> {
    changeProductImage(1);
});

productThumbnails.addEventListener("click", event => {
    const thumbnail= event.target.closest('[data-action="select-image"]');
    if (!thumbnail) {
        return;
    }
    selectedImageIndex = Number(thumbnail.dataset.imageIndex);
    renderProductDetails();
});

detailsAddToCartButton.addEventListener("click", async()=> {
    if (detailsAddToCartButton.disabled) {
        return;
    }
    const productId= Number(detailsAddToCartButton.dataset.productId);
    await handleAddToCart(productId, detailsAddToCartButton);
});

cartItems.addEventListener("change", async(event)=> {
    const input= event.target.closest('[data-action="quantity"]');
    if (input) {
        await handleQuantityChange(input);
    }
});

dogBanners.addEventListener("click", event=> {
    const banner= event.target.closest("[data-dog-filter]");
    if (!banner) {
        return;
    }
    const selectedDog= banner.dataset.dogFilter;
    filterProductsByDog(selectedDog);
});

showAllProductsButton.addEventListener("click", ()=> {
    activeDogFilter= null;
    updateVisibleProducts();
});

cartItems.addEventListener("click", async(event)=> {
    const button= event.target.closest('[data-action="remove"]');
    if (!button || button.disabled) {
        return;
    }
    const productId= Number(button.dataset.productId);
    if (!Number.isInteger(productId) || productId< 1) {
        showMessage(cartMessage, "Invalid product.");
        return;
    }
    await handleRemoveFromCart(productId, button);
});

productSearchInput.addEventListener("input", ()=> {
    updateVisibleProducts();
});

clearProductSearchButton.addEventListener("click", ()=> {
    productSearchInput.value= "";
    updateVisibleProducts();
    productSearchInput.focus();
});

refreshProductsButton.addEventListener("click", loadProducts);

logoutButton.addEventListener("click", ()=> {
    clearSession();
    window.location.replace("login.html");
});

initializeDashboard();