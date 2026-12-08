import { loginUser, getUserProfile } from "../api/authApi.js";
import { saveSession } from "../services/sessionService.js";
import { validateEmail, validatePassword } from "../utils/validators.js";

const loginForm= document.querySelector("#loginForm");
const formMessage= document.querySelector("#formMessage");
const loginButton= document.querySelector("#loginButton");

function showMessage(message) {
    formMessage.textContent= message;
    formMessage.className= "form-message error";
    formMessage.hidden= false;
}

function clearMessage() {
    formMessage.textContent= "";
    formMessage.className= "form-message";
    formMessage.hidden= true;
}

function getApiErrorMessage(error) {
    if (!error.response) {
        return "Unable to reach Farley's server. Check the backend is running.";
    }
    const data= error.response.data;
    if (typeof data=== "string" && data.trim()) {
        return data;
    }
    return data?.message
        || data?.error
        || "Login failed. Check your email and password.";
}

loginForm.addEventListener("submit", async(event)=> {
    event.preventDefault();
    clearMessage();
    const email= loginForm.elements.email.value.trim();
    const password= loginForm.elements.password.value;
    const emailError= validateEmail(email);
    if (emailError || password.length === 0) {
        showMessage(emailError || "Please enter your password.");
        if (emailError) {
            loginForm.elements.email.focus();
        } else {
            loginForm.elements.password.focus();
        }
        return;
    }
    loginButton.disabled= true;
    loginButton.textContent= "Logging in...";
    try {
        const loginData= await loginUser({ email, password });
        if (!loginData.access_token || loginData.user_id== null) {
            throw new Error("The server returned an incomplete login response.");
        }
        const profile= await getUserProfile(loginData.access_token);
        if (String(profile.user_id) !==String(loginData.user_id)) {
            throw new Error("The server returned inconsistent user information.");
        }
        saveSession({
            access_token: loginData.access_token,
            user_id: loginData.user_id,
            role: profile.role
        });
        if (profile.role=== "admin") {
            window.location.href= "admin.html";
        } else {
            window.location.href= "dashboard.html";
        }
    } catch (error) {
        showMessage(
            error.response
                ? getApiErrorMessage(error)
                : error.message || "Unable to log in. Please try again."
        );
    } finally {
        loginButton.disabled= false;
        loginButton.textContent= "Log in";
    }
});