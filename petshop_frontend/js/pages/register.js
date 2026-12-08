import { registerUser } from "../api/authApi.js";
import { validateUsername, validateEmail, validatePassword } from "../utils/validators.js";

const registerForm= document.querySelector("#registerForm");
const formMessage= document.querySelector("#formMessage");
const registerButton= document.querySelector("#registerButton");

function showMessage(message, type= "error") {
    formMessage.textContent= message;
    formMessage.className= `form-message ${type}`;
    formMessage.hidden= false;
}
function clearMessage() {
    formMessage.textContent= "";
    formMessage.className= "form-message";
    formMessage.hidden= true;
}
function setFieldError(field, message) {
    field.setAttribute("aria-invalid", String(Boolean(message)));
}
function getApiErrorMessage(error) {
    if (!error.response) {
        return "Unable to reach Farley's server. Check that the backend is running.";
    }
    const data= error.response.data;
    if (typeof data==="string" && data.trim()) {
        return data;
    }
    return data?.message
        || data?.error
        || "Registration failed. Please check your information and try again.";
}
registerForm.addEventListener("submit", async(event)=> {
    event.preventDefault();
    clearMessage();
    const username= registerForm.elements.username.value.trim();
    const email= registerForm.elements.email.value.trim();
    const password= registerForm.elements.password.value;
    const fields= [
        {
            element: registerForm.elements.username,
            error: validateUsername(username)
        },
        {
            element: registerForm.elements.email,
            error: validateEmail(email)
        },
        {
            element: registerForm.elements.password,
            error: validatePassword(password)
        }
    ];
    let firstInvalidField= null;
    for (const field of fields) {
        setFieldError(field.element, field.error);
        if (field.error && !firstInvalidField) {
            firstInvalidField= field.element;
        }
    }
    if (firstInvalidField) {
        const invalidField= fields.find(
            (field)=> field.element=== firstInvalidField
        );
        showMessage(invalidField.error);
        firstInvalidField.focus();
        return;
    }
    registerButton.disabled= true;
    registerButton.textContent= "Creating your account...";
    try {
        await registerUser({ username, email, password });
        showMessage(
            "Account creating successfully! You can log in now.",
            "success"
        );
        registerForm.reset();
        window.setTimeout(()=> {
            window.location.href= "login.html";
        }, 1500);
    } catch (error) {
        showMessage(getApiErrorMessage(error));
    } finally {
        registerButton.disabled= false;
        registerButton.textContent= "Create my account";
    }
});