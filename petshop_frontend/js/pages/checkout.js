import { getCart } from "../api/cartApi.js";
import { getAddresses, createAddress } from "../api/addressApi.js";
import { clearSession, getSession } from "../services/sessionService.js";
import { checkoutPurchase } from "../api/purchaseApi.js";

const addressList= document.querySelector("#address-list");
const addressForm= document.querySelector("#address-form");
const showAddressFormButton= document.querySelector("#show-address-form");

const cartItems= document.querySelector("#checkout-cart-items");
const cartTotal= document.querySelector("#checkout-total");

const placeOrderButton= document.querySelector("#place-order-button");
const checkoutMessage= document.querySelector("#checkout-message");
const invoiceConfirmation= document.querySelector("#invoice-confirmation");

const checkoutLayout= document.querySelector(".checkout-layout");
const checkoutIntro= document.querySelector(".checkout-intro");

let cart= null;
let addresses= [];
let selectedAddressId= null;
let selectedPaymentMethod= null;

const currencyFormatter= new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC"
});

function formatPrice(amount) {
    return currencyFormatter.format(Number(amount) || 0);
}

function showMessage(message, type= "error") {
    checkoutMessage.textContent= message;
    checkoutMessage.className= `form-message ${type}`;
    checkoutMessage.hidden= false;
}

function clearMessage(error, fallback) {
    checkoutMessage.textContent= "";
    checkoutMessage.hidden= true;
}

function handleUnauthorized(error) {
    if (error.response?.status === 401) {
        clearSession();
        window.location.replace("login.html");
        return true;
    }
    return false;
}

function getErrorMessage(error, fallback) {
    if (error.response?.data) {
        const data= error.response.data;
        if (typeof data === "string" && data.trim()) {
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

function renderCart() {
    cartItems.replaceChildren();
    const items= cart?.items ?? [];
    if (items.length === 0) {
        const emptyState= document.createElement("p");
        emptyState.className= "empty-state";
        emptyState.textContent= "Your cart is empty. Head back to the shop to find something your pet will love!";
        cartItems.appendChild(emptyState);
        cartTotal.textContent= formatPrice(0);
        placeOrderButton.disabled= true;
        return;
    }
    items.forEach((item)=> {
        const article= document.createElement("article");
        article.className= "checkout-item";
        const productInfo= document.createElement("div");
        const title= document.createElement("h3");
        title.textContent= item.product?.name || "Product";
        const quantity= document.createElement("p");
        quantity.textContent= `Quantity: ${item.quantity}`;
        productInfo.append(title, quantity);
        const subtotal= document.createElement("strong");
        subtotal.textContent= formatPrice(item.subtotal);
        article.append(productInfo, subtotal);
        cartItems.appendChild(article);
    });
    const total= items.reduce((sum, item)=> {
        return sum + (Number(item.subtotal) || 0);
    }, 0);
    cartTotal.textContent= formatPrice(total);
    placeOrderButton.disabled= false;
}

function renderAddresses() {
    addressList.replaceChildren();
    if (addresses.length === 0) {
        const emptyState= document.createElement("p");
        emptyState.className= "empty-state";
        emptyState.textContent= "You haven't saved any billing address yet. Add one to continue.";
        addressList.appendChild(emptyState);
        selectedAddressId=null;
        return;
    }
    if ( selectedAddressId === null) {
        selectedAddressId = addresses[0].id;
    }
    addresses.forEach((address)=> {
        const label= document.createElement("label");
        label.className= "address-option";
        const radio= document.createElement("input");
        radio.type= "radio";
        radio.name= "billing_address";
        radio.value= address.id;
        radio.checked= address.id === selectedAddressId;
        const details= document.createElement("div");
        const street= document.createElement("strong");
        street.textContent= address.street;
        const location= document.createElement("p");
        location.textContent= [
            address.city,
            address.state,
            address.postal_code,
            address.country
        ].filter(Boolean).join(", ");
        details.append(street, location);
        label.append(radio, details);
        addressList.appendChild(label);
    });
}

async function loadAddresses() {
    try {
        addresses= await getAddresses();
        renderAddresses();
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        console.error("ADDRESS LOADING ERROR:", error);
        addressList.textContent= "Unable to load your saved addresses.";
        showMessage(getErrorMessage(error, "Unable to load addresses."));
    }
}

async function handleAddressSubmit(event) {
    event.preventDefault();
    clearMessage();
    const formData= new FormData(addressForm);
    const addressData= {
        street: formData.get("street").trim(),
        city: formData.get("city").trim(),
        state: formData.get("state").trim(),
        country: formData.get("country").trim(),
        postal_code: formData.get("postal_code").trim()
    };
    try {
        const saveButton= addressForm.querySelector('button[type="submit"]');
        saveButton.disabled= true;
        saveButton.textContent= "Saving...";
        await createAddress(addressData);
        addresses= await getAddresses();
        selectedAddressId= addresses[addresses.length - 1].id;
        renderAddresses();
        addressForm.reset();
        addressForm.hidden= true;
        showMessage(getErrorMessage(error, "Unable to save your address."));
    } finally {
        const saveButton= addressForm.querySelector('button[type="submit"]');
        saveButton.disabled= false;
        saveButton.textContent= "Save Address";
    }
}

addressForm.addEventListener("submit", handleAddressSubmit);

async function loadCart() {
    cartItems.textContent= "Loading your order...";
    try {
        cart= await getCart();
        renderCart();
    } catch (error) {
        console.error("CHECKOUT CART ERROR:", error);
        if (handleUnauthorized(error)) {
            return;
        }
        if (error.response?.status === 404) {
            cart= { items: [] };
            renderCart();
            return;
        }
        showMessage(
            getErrorMessage(error, "Unable to load your cart.")
        );
        cartItems.textContent= "We couldn't load your order. Please try again.";
        placeOrderButton.disabled= true;
    }
}

async function initializeCheckout() {
    const session= getSession();
    if (!session?.access_token) {
        window.location.replace("login.html");
        return;
    }
    if (session.role == "admin") {
        window.location.replace("admin.html");
        return;
    }
    await loadCart();
    await loadAddresses();
}

addressList.addEventListener("change", (event)=> {
    if (event.target.matches('input[name="billing_address"]')) {
        selectedAddressId= Number(event.target.value);
    }
});

showAddressFormButton.addEventListener("click", ()=> {
    addressForm.hidden= !addressForm.hidden;
    if (!addressForm.hidden) {
        addressForm.querySelector("#street").focus();
    }
});

const paymentOptions= document.querySelectorAll('input[name="payment_method"]');
paymentOptions.forEach((option)=> {
    option.addEventListener("change", (event)=> {
        selectedPaymentMethod= event.target.value;
        clearMessage();
    });
});

function validateCheckout() {
    if (!cart?.items?.length) {
        showMessage("Your cart is empty. Add products before checking out.");
        return false;
    }
    if (!selectedAddressId) {
        showMessage("Please select a billing address.");
        return false;
    }
    if (!selectedPaymentMethod) {
        showMessage("Please select a payment method.");
        return false;
    }
    return true;
}

function renderInvoice(invoice) {
    invoiceConfirmation.replaceChildren();
    const billingAddress= invoice.billing_address;
    const heading= document.createElement("h2");
    heading.textContent= "Thank you for your order! 🐾";
    const message= document.createElement("p");
    message.textContent= "Your purchase was completed successfully. Here are your invoice details.";
    const invoiceNumber= document.createElement("h3");
    invoiceNumber.textContent= invoice.invoice_number;
    const invoiceDetails= document.createElement("div");
    invoiceDetails.className= "invoice-details";
    const invoiceId= document.createElement("p");
    invoiceId.textContent= `Invoice ID: ${invoice.id}`;
    const purchaseId= document.createElement("p");
    purchaseId.textContent= `Purchase ID: ${invoice.purchase_id}`;
    const invoiceDate= document.createElement("p");
    const formattedDate= new Date(invoice.created_at).toLocaleString("es-CR");
    invoiceDate.textContent= `Date: ${formattedDate}`;
    invoiceDetails.append(invoiceId, purchaseId, invoiceDate);
    const addressHeading= document.createElement("h3");
    addressHeading.textContent= "Billing Address";
    const addressDetails= document.createElement("p");
    addressDetails.textContent= [
        billingAddress?.street,
        billingAddress?.city,
        billingAddress?.state,
        billingAddress?.postal_code,
        billingAddress?.country
    ].filter(Boolean).join(", ");
    const total= document.createElement("p");
    total.className= "invoice-total";
    total.textContent= `Total: ${formatPrice(invoice.total_amount)}`;
    const shopButton= document.createElement("a");
    shopButton.href= "dashboard.html";
    shopButton.className= "primary-button";
    shopButton.textContent= "Continue Shopping";
    invoiceConfirmation.append(
        heading,
        message,
        invoiceNumber,
        invoiceDetails,
        addressHeading,
        addressDetails,
        total,
        shopButton
    );
    checkoutLayout.hidden= true;
    checkoutIntro.hidden= true;
    invoiceConfirmation.hidden- false;
}

async function handlePlaceOrder() {
    clearMessage();
    if (!validateCheckout()) {
        return;
    }
    placeOrderButton.disabled= true;
    placeOrderButton.textContent= "Processing Order...";
    try {
        const checkoutData= {
            billing_address: selectedAddressId,
            payment_method: selectedPaymentMethod
        };
        const invoice = await checkoutPurchase(checkoutData);
        console.log("PURCHASE INVOICE RESPONSE:", invoice);
        renderInvoice(invoice);
    } catch (error) {
        if (handleUnauthorized(error)) {
            return;
        }
        console.error("PURCHASE CHECKOUT ERROR:", error);
        showMessage(getErrorMessage(error, "Unable to complete your purchase."));
        placeOrderButton.disabled= false;
        placeOrderButton.textContent= "Place Order";
    }
}

placeOrderButton.addEventListener("click", handlePlaceOrder);

initializeCheckout();