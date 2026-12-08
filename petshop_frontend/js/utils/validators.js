const USERNAME_REGEX= /^[a-zA-Z0-9_]{3,30}$/;
const EMAIL_REGEX= /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_MIN_LENGTH= 8;

export function validateUsername(username) {
    if (typeof username!== "string") {
        return "Username must be text.";
    }
    if (!USERNAME_REGEX.test(username)) {
        return "Username must contain 3-30 letters, number, or underscores.";
    }
    return "";
}

export function validateEmail(email) {
    if (typeof email!== "string" || !EMAIL_REGEX.test(email.trim())) {
        return "Enter a valid email address.";
    }
    return "";
}

export function validatePassword(password) {
    if (typeof password!== "string") {
        return "Password must be text.";
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
        return "Password must contain at least 8 characters.";
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        return "Password must contain at least one letter and one number.";
    }
    return "";
}